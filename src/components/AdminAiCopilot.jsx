import React, { useState, useRef, useEffect } from "react";
import { CloseIcon } from "./Icons";
import { useAdmin } from "../context/AdminContext";
import { formatPKR } from "../context/CartContext";
import { askAdminCopilot, isGeminiConfigured } from "../lib/aiService";

const QUICK_ADMIN_PROMPTS = [
  "Put 10% sale on all smartphones",
  "Mark Galaxy Buds Core out of stock",
  "Create EID15 15% off voucher",
  "Give me a store summary",
];

function normalizeCategory(raw = "all") {
  const s = String(raw || "all").toLowerCase();
  if (s === "all" || s.includes("everything")) return "all";
  if (s.includes("mobile") || s.includes("phone") || s.includes("smartphone"))
    return "smartphones";
  if (s.includes("tab")) return "tablets";
  if (s.includes("tv")) return "tvs";
  if (s.includes("monitor") || s.includes("display")) return "monitors";
  if (s.includes("watch")) return "watches";
  if (s.includes("bud") || s.includes("audio") || s.includes("ear"))
    return "buds";
  return s;
}

function describeAction(action, catalog) {
  switch (action.type) {
    case "update_product_price": {
      const p = catalog.find((x) => x.sku === action.sku);
      return `Set price of ${p ? p.name : action.sku}: ${
        p?.price != null ? formatPKR(p.price) : "N/A"
      } → ${formatPKR(action.price)}`;
    }
    case "adjust_product_price_percent": {
      const p = catalog.find((x) => x.sku === action.sku);
      const pct = Number(action.percent) || 0;
      const nextPrice =
        p?.price != null
          ? Math.max(0, Math.round(p.price * (1 + pct / 100)))
          : null;
      return `Adjust ${p ? p.name : action.sku} by ${pct > 0 ? `+${pct}%` : `${pct}%`}${
        nextPrice != null ? ` (→ ${formatPKR(nextPrice)})` : ""
      }`;
    }
    case "adjust_category_price_percent": {
      const pct = Number(action.percent) || 0;
      const targetCat = normalizeCategory(action.category);
      const count = catalog.filter(
        (p) =>
          (targetCat === "all" || p.category === targetCat) && p.price != null,
      ).length;
      return `Bulk adjust ${count} ${targetCat} products by ${
        pct > 0 ? `+${pct}%` : `${pct}%`
      }`;
    }
    case "set_product_sale": {
      const p = catalog.find((x) => x.sku === action.sku);
      const sp = Math.max(
        0,
        Math.min(90, Math.round(Number(action.salePercent) || 0)),
      );
      const newSalePrice =
        p?.price != null ? Math.round(p.price * (1 - sp / 100)) : null;
      return sp > 0
        ? `Put ${sp}% OFF Sale on ${p ? p.name : action.sku}${
            newSalePrice != null
              ? ` (${formatPKR(p.price)} → ${formatPKR(newSalePrice)})`
              : ""
          }`
        : `Remove Sale from ${p ? p.name : action.sku} (restore ${
            p?.price != null ? formatPKR(p.price) : "original price"
          })`;
    }
    case "set_category_sale": {
      const sp = Math.max(
        0,
        Math.min(90, Math.round(Number(action.salePercent) || 0)),
      );
      const targetCat = normalizeCategory(action.category);
      const count = catalog.filter(
        (p) =>
          (targetCat === "all" || p.category === targetCat) && p.price != null,
      ).length;
      return sp > 0
        ? `Apply ${sp}% OFF Sale to ${count} ${targetCat} products`
        : `Remove Sale from ${count} ${targetCat} products (restore original prices)`;
    }
    case "set_product_stock": {
      const p = catalog.find((x) => x.sku === action.sku);
      return `Mark ${p ? p.name : action.sku} as ${
        action.inStock ? "In Stock" : "Out of Stock"
      }`;
    }
    case "update_order_status":
      return `Update Order ${action.orderId} → ${action.status}`;
    case "add_voucher":
      return `Create Voucher ${String(action.code || "").toUpperCase()} (${
        action.voucherType === "flat"
          ? formatPKR(action.value)
          : `${action.value}% off`
      })`;
    case "toggle_voucher":
      return `${action.active ? "Enable" : "Disable"} Voucher ${String(
        action.code || "",
      ).toUpperCase()}`;
    case "update_banner":
      return `Update Storefront Banner: "${action.text}"`;
    case "reply_ticket":
      return `Reply to Ticket ${action.ticketId} (${action.status || "Resolved"})`;
    default:
      return `Action: ${action.type}`;
  }
}

export default function AdminAiCopilot() {
  const {
    catalog,
    orders,
    tickets,
    vouchers,
    settings,
    updateProductOverride,
    updateOrderStatus,
    addVoucher,
    toggleVoucher,
    updateSettings,
    updateTicket,
  } = useAdmin();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "bot",
      text: "Hello Admin! Tell me what to update in your Supabase store — e.g., change a product price, bulk discount a category, mark items out of stock, update order status, or create vouchers.",
      actions: [],
    },
  ]);
  const [actionStatusMap, setActionStatusMap] = useState({});
  const endRef = useRef(null);
  const rootRef = useRef(null);

  // Close Admin AI panel when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(
        () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
        60,
      );
    }
  }, [messages, loading, open]);

  const handleSend = async (promptText) => {
    const clean = String(promptText || "").trim();
    if (!clean || loading) return;

    const userMsg = { id: `u-${Date.now()}`, sender: "user", text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await askAdminCopilot({
        query: clean,
        history: messages.filter((m) => m.id !== "welcome"),
        catalog,
        orders,
        tickets,
        vouchers,
        settings,
      });
      const actions = res.actions || [];
      // Freeze the before -> after diff summaries at proposal time so they stay accurate after DB update
      const actionSummaries = actions.map((act) =>
        describeAction(act, catalog),
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: res.text,
          actions,
          actionSummaries,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: `Could not reach Gemini AI (${err.message || "error"}). Please check VITE_GEMINI_API_KEY in .env.`,
          actions: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const executeActions = (msgId, actions) => {
    let appliedCount = 0;

    actions.forEach((act) => {
      switch (act.type) {
        case "update_product_price": {
          const num = Math.max(0, Math.round(Number(act.price)));
          if (act.sku && !Number.isNaN(num)) {
            updateProductOverride(act.sku, { price: num });
            appliedCount += 1;
          }
          break;
        }
        case "adjust_product_price_percent": {
          const p = catalog.find((x) => x.sku === act.sku);
          const pct = Number(act.percent) || 0;
          if (p && p.price != null) {
            const nextPrice = Math.max(
              0,
              Math.round(p.price * (1 + pct / 100)),
            );
            updateProductOverride(p.sku, { price: nextPrice });
            appliedCount += 1;
          }
          break;
        }
        case "adjust_category_price_percent": {
          const pct = Number(act.percent) || 0;
          const targetCat = normalizeCategory(act.category);
          catalog.forEach((p) => {
            if (
              (targetCat === "all" || p.category === targetCat) &&
              p.price != null
            ) {
              const nextPrice = Math.max(
                0,
                Math.round(p.price * (1 + pct / 100)),
              );
              updateProductOverride(p.sku, { price: nextPrice });
              appliedCount += 1;
            }
          });
          break;
        }
        case "set_product_sale": {
          const sp = Math.max(
            0,
            Math.min(90, Math.round(Number(act.salePercent) || 0)),
          );
          if (act.sku) {
            updateProductOverride(act.sku, { salePercent: sp });
            appliedCount += 1;
          }
          break;
        }
        case "set_category_sale": {
          const sp = Math.max(
            0,
            Math.min(90, Math.round(Number(act.salePercent) || 0)),
          );
          const targetCat = normalizeCategory(act.category);
          catalog.forEach((p) => {
            if (
              (targetCat === "all" || p.category === targetCat) &&
              p.price != null
            ) {
              updateProductOverride(p.sku, { salePercent: sp });
              appliedCount += 1;
            }
          });
          break;
        }
        case "set_product_stock": {
          if (act.sku) {
            updateProductOverride(act.sku, { inStock: Boolean(act.inStock) });
            appliedCount += 1;
          }
          break;
        }
        case "update_order_status": {
          if (act.orderId && act.status) {
            updateOrderStatus(act.orderId, act.status);
            appliedCount += 1;
          }
          break;
        }
        case "add_voucher": {
          if (act.code) {
            addVoucher({
              code: String(act.code).trim().toUpperCase(),
              type: act.voucherType === "flat" ? "flat" : "percent",
              value: Number(act.value) || 10,
              desc: act.desc || "AI Created Promo",
            });
            appliedCount += 1;
          }
          break;
        }
        case "toggle_voucher": {
          const existing = vouchers.find(
            (v) =>
              v.code.toUpperCase() === String(act.code || "").toUpperCase(),
          );
          if (existing && Boolean(existing.active) !== Boolean(act.active)) {
            toggleVoucher(existing.code);
            appliedCount += 1;
          }
          break;
        }
        case "update_banner": {
          updateSettings({
            ...(act.text !== undefined
              ? { promoBannerText: String(act.text) }
              : {}),
            ...(act.enabled !== undefined
              ? { promoBannerEnabled: Boolean(act.enabled) }
              : {}),
          });
          appliedCount += 1;
          break;
        }
        case "reply_ticket": {
          if (act.ticketId) {
            updateTicket(act.ticketId, {
              ...(act.reply !== undefined ? { reply: String(act.reply) } : {}),
              ...(act.status !== undefined
                ? { status: String(act.status) }
                : {}),
            });
            appliedCount += 1;
          }
          break;
        }
        default:
          break;
      }
    });

    setActionStatusMap((prev) => ({
      ...prev,
      [msgId]: { state: "applied", count: appliedCount },
    }));
  };

  if (!isGeminiConfigured) return null;

  return (
    <div ref={rootRef} className="adm-ai-root">
      {open && (
        <section
          className="adm-ai-panel"
          role="dialog"
          aria-label="Admin AI Copilot"
        >
          <header className="adm-ai-head">
            <div>
              <strong>Admin AI Copilot</strong>
              <span>Live Supabase Store Operator</span>
            </div>
            <button
              type="button"
              className="adm-ai-close"
              aria-label="Close Admin AI"
              onClick={() => setOpen(false)}
            >
              <CloseIcon className="sam-ai-close-icon" />
            </button>
          </header>

          <div className="adm-ai-body">
            {messages.length <= 1 && (
              <div className="adm-ai-chips">
                {QUICK_ADMIN_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="adm-ai-chip"
                    onClick={() => handleSend(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m) => {
              const actState = actionStatusMap[m.id];
              return (
                <div
                  key={m.id}
                  className={`adm-ai-msg ${m.sender === "user" ? "is-user" : "is-bot"}`}
                >
                  <div className="adm-ai-bubble">
                    {m.text.split("\n").map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < m.text.split("\n").length - 1 && <br />}
                      </React.Fragment>
                    ))}

                    {m.actions && m.actions.length > 0 && (
                      <div className="adm-ai-action-card">
                        <p className="adm-ai-action-card__title">
                          Proposed Database Changes
                        </p>
                        <ul>
                          {(
                            m.actionSummaries ||
                            m.actions.map((act) => describeAction(act, catalog))
                          ).map((summary, idx) => (
                            <li key={idx}>{summary}</li>
                          ))}
                        </ul>

                        {actState?.state === "applied" ? (
                          <p className="adm-ai-applied">
                            Applied {actState.count} update
                            {actState.count === 1 ? "" : "s"} live to Supabase
                            DB!
                          </p>
                        ) : actState?.state === "cancelled" ? (
                          <p className="adm-ai-cancelled">
                            Cancelled — no changes were made.
                          </p>
                        ) : (
                          <div className="adm-ai-action-btns">
                            <button
                              type="button"
                              className="adm-ai-confirm-btn"
                              onClick={() => executeActions(m.id, m.actions)}
                            >
                              Confirm &amp; Apply to DB
                            </button>
                            <button
                              type="button"
                              className="adm-ai-cancel-btn"
                              onClick={() =>
                                setActionStatusMap((prev) => ({
                                  ...prev,
                                  [m.id]: { state: "cancelled" },
                                }))
                              }
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="adm-ai-msg is-bot">
                <div className="adm-ai-bubble sam-ai-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="adm-ai-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
          >
            <input
              type="text"
              placeholder="e.g. Reduce all smartphones price by 5%..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send command"
            >
              &#10148;
            </button>
          </form>
        </section>
      )}

      {!open && (
        <button
          type="button"
          className="adm-ai-fab"
          onClick={() => setOpen(true)}
          aria-label="Open Admin AI Copilot"
        >
          <span className="adm-ai-fab__dot" aria-hidden="true" />
          <span>Admin AI</span>
        </button>
      )}
    </div>
  );
}
