// Live Gemini AI Shopping Assistant Service (RAG over Supabase Postgres)

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export const isGeminiConfigured = Boolean(
  GEMINI_API_KEY && !GEMINI_API_KEY.includes("your-gemini-api-key"),
);

function buildRagSystemPrompt({
  catalog,
  vouchers,
  orders,
  stores,
  settings,
  user,
  query,
}) {
  // Compact live Supabase product catalog context
  const productLines = (catalog || [])
    .map((p) => {
      const priceTxt =
        p.price != null
          ? `Rs. ${Number(p.price).toLocaleString("en-PK")}`
          : "Retail Store Only";
      const stockTxt = p.inStock === false ? "Out of stock" : "In stock";
      return `- [${p.sku}] ${p.name} | Cat: ${p.category} | Series: ${p.series || "-"} | Price: ${priceTxt} | ${stockTxt} | Rating: ${p.rating || 4.5}/5 | ${p.description || ""}`;
    })
    .join("\n");

  const voucherLines = (vouchers || [])
    .filter((v) => v.active)
    .map(
      (v) =>
        `- Code ${v.code}: ${v.type === "percent" ? `${v.value}% off` : `Rs. ${v.value} flat off`} (${v.desc})`,
    )
    .join("\n");

  const storeLines = (stores || [])
    .filter((s) => s.active !== false)
    .map((s) => `- ${s.city}: ${s.name} (${s.hours || "11 AM - 10 PM"})`)
    .join("\n");

  // Include signed-in user's orders + any order ID explicitly mentioned in the query
  const mentionedRef = String(query || "")
    .match(/PK-SAM-\d+/i)?.[0]
    ?.toUpperCase();
  const relevantOrders = (orders || []).filter((o) => {
    if (mentionedRef && o.id.toUpperCase() === mentionedRef) return true;
    if (!user) return false;
    const ue = (user.email || "").toLowerCase();
    const un = (user.name || "").toLowerCase();
    return (
      (o.customerEmail && o.customerEmail.toLowerCase() === ue) ||
      (o.customerName && o.customerName.toLowerCase() === un)
    );
  });

  const orderLines =
    relevantOrders.length > 0
      ? relevantOrders
          .slice(0, 6)
          .map(
            (o) =>
              `- ${o.id}: Status="${o.status}" | Items="${o.itemsSummary}" | City="${o.city}" | Total=Rs. ${Number(
                o.total || 0,
              ).toLocaleString("en-PK")} | Date=${o.date}`,
          )
          .join("\n")
      : "No orders matched for this user.";

  return `You are the official "Samsung Pakistan Live AI Shopping Expert" inside the Samsung Pakistan online store.
You MUST answer using ONLY the real live Supabase database records provided below. NEVER invent fake products, fake SKUs, or fake prices.

LANGUAGE & BEHAVIOR RULES:
- STRICT LANGUAGE MATCHING:
  * If the user's message is in English (e.g., "hi", "hello", "show me watches", "price of S26 Ultra"), reply ONLY in pure, natural English. Do NOT use Urdu greetings (like "Assalam-o-Alaikum") or Roman Urdu words when the user writes in English.
  * ONLY reply in Roman Urdu if the user's latest message is clearly written in Roman Urdu (e.g., "salam", "kitny ka hai", "konsa best hai", "batao").
  * When in doubt, default to clean English.
- BE NATURAL AND NEVER OVER-SELL:
  * If the user sends a simple greeting or small talk ("hi", "hello", "salam", "hey", "thanks", "ok", "bye", "how are you"), reply with ONLY 1 short, warm sentence (e.g. "Hi! Welcome to Samsung Pakistan. How can I help you today?"). Set "recommendedSkus": [] and "actionLink": null. Do NOT mention Blessed Friday, vouchers, discounts, or products on greetings!
  * ONLY include "recommendedSkus" (1–3 exact SKUs) when the user explicitly asks about products, categories, prices, comparisons, or recommendations.
  * ONLY mention promo codes / vouchers / Blessed Friday offers when the user explicitly asks about discounts, offers, deals, vouchers, or budget combos.
  * Keep replies concise (1–4 sentences) and directly focused on what the user asked.

ALLOWED INTERNAL ROUTES FOR actionLink.href (ONLY use these exact internal paths, NEVER external URLs):
- "/pk/offer/" (All Offers)
- "/pk/smartphones/all-smartphones/" (Smartphones)
- "/pk/tvs/all-tvs/" (TVs)
- "/pk/monitors/all-monitors/" (Monitors)
- "/pk/watches/all-watches/" (Watches)
- "/pk/audio-sound/all-audio-sound/" (Galaxy Buds)
- "/pk/tablets/all-tablets/" (Tablets)
- "/pk/cart" (Shopping Basket)
- "/pk/orders" (My Orders & Tracking)
- "/pk/trade-in/" (Trade-In Program)
- "/pk/installment-program/" (0% Installments)
- "/pk/offer/buy-now-pay-later/" (Qist Bazaar BNPL)
- "/pk/support/" (Support Hub)

RESPONSE FORMAT (STRICT JSON ONLY):
Return a single JSON object with these exact keys:
{
  "reply": "string (your helpful response)",
  "recommendedSkus": ["array of 0 to 3 exact SKU strings from the LIVE PRODUCT CATALOG below"],
  "actionLink": { "label": "short CTA text", "href": "/pk/..." } | null,
  "showForm": false,
  "formTopic": ""
}
Set "showForm": true (and "formTopic": "Repair & Service" or "Online Shop Support") ONLY when the user explicitly asks for repair, complaint, warranty claim, or speaking to a human agent.

=== LIVE STOREFRONT ANNOUNCEMENT ===
${settings?.promoBannerText || "Free nationwide delivery across Pakistan."}

=== LIVE ACTIVE PROMO VOUCHERS ===
${voucherLines || "None active"}

=== LIVE AUTHORIZED EXPERIENCE STORES ===
${storeLines || "Lahore, Karachi, Islamabad, Rawalpindi"}

=== CURRENT USER & RELEVANT LIVE ORDERS ===
User: ${user ? `${user.name} (${user.email})` : "Guest visitor"}
${orderLines}

=== LIVE PRODUCT CATALOG (${(catalog || []).length} SKUs from Supabase Postgres) ===
${productLines}`;
}

export async function askSamsungAI({
  query,
  history = [],
  catalog = [],
  vouchers = [],
  orders = [],
  stores = [],
  settings = {},
  user = null,
}) {
  if (!isGeminiConfigured) {
    return null;
  }

  const systemInstruction = buildRagSystemPrompt({
    catalog,
    vouchers,
    orders,
    stores,
    settings,
    user,
    query,
  });

  // Build strictly alternating user -> model history so Gemini JSON mode stays 100% stable
  const normalizedHistory = [];
  for (const m of (history || []).slice(-8)) {
    if (!m?.text) continue;
    const role = m.sender === "user" ? "user" : "model";
    if (normalizedHistory.length === 0 && role !== "user") continue;
    const prev = normalizedHistory[normalizedHistory.length - 1];
    const partText =
      role === "model"
        ? JSON.stringify({
            reply: m.text,
            recommendedSkus: (m.products || []).map((p) => p.sku),
            actionLink: m.actionLink || null,
            showForm: Boolean(m.showForm),
            formTopic: m.formTopic || "",
          })
        : String(m.text);

    if (prev && prev.role === role) {
      prev.parts[0].text += `\n${partText}`;
    } else {
      normalizedHistory.push({ role, parts: [{ text: partText }] });
    }
  }
  // Ensure the last history item before our new 'user' message is 'model'
  if (
    normalizedHistory.length > 0 &&
    normalizedHistory[normalizedHistory.length - 1].role === "user"
  ) {
    normalizedHistory.pop();
  }

  const contents = [
    ...normalizedHistory,
    { role: "user", parts: [{ text: String(query || "") }] },
  ];

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 800,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    console.warn(
      "[Samsung AI] HTTP error:",
      response.status,
      errBody.slice(0, 200),
    );
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!rawText) {
    throw new Error("Empty Gemini response");
  }

  // Safely parse JSON (handles code fences or extra text without discarding Gemini's reply)
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        parsed = { reply: cleaned, recommendedSkus: [] };
      }
    } else {
      parsed = { reply: cleaned, recommendedSkus: [] };
    }
  }
  const skuSet = new Set(
    (Array.isArray(parsed.recommendedSkus) ? parsed.recommendedSkus : []).map(
      (s) => String(s).trim().toUpperCase(),
    ),
  );
  const matchedProducts = (catalog || [])
    .filter((p) => skuSet.has(String(p.sku || "").toUpperCase()))
    .slice(0, 3);

  return {
    text:
      parsed.reply ||
      "How can I assist you with Samsung Pakistan products today?",
    products: matchedProducts.length > 0 ? matchedProducts : undefined,
    actionLink:
      parsed.actionLink &&
      parsed.actionLink.label &&
      parsed.actionLink.href?.startsWith("/")
        ? parsed.actionLink
        : undefined,
    showForm: Boolean(parsed.showForm),
    formTopic: parsed.formTopic || "Online Shop Support",
    poweredByAi: true,
  };
}

// ============================================================================
// ADMIN AI COPILOT (Agentic Action Planner for Supabase Store Management)
// ============================================================================
function buildAdminSystemPrompt({
  catalog,
  orders,
  tickets,
  vouchers,
  settings,
}) {
  const prodSummary = (catalog || [])
    .map(
      (p) =>
        `- [${p.sku}] ${p.name} | cat=${p.category} | price=${
          p.price != null ? p.price : "null"
        } | sale=${p.salePercent || 0}% | inStock=${p.inStock !== false}`,
    )
    .join("\n");

  const ordSummary = (orders || [])
    .slice(0, 15)
    .map(
      (o) =>
        `- ${o.id} | ${o.customerName} | ${o.city} | status=${o.status} | total=${o.total} | items=${o.itemsSummary}`,
    )
    .join("\n");

  const ticketSummary = (tickets || [])
    .slice(0, 12)
    .map(
      (t) =>
        `- ${t.id} | ${t.type} | ${t.customer} | status=${t.status} | subject=${t.subject}`,
    )
    .join("\n");

  const voucherSummary = (vouchers || [])
    .map(
      (v) =>
        `- ${v.code} | ${v.type}=${v.value} | active=${v.active} | ${v.desc}`,
    )
    .join("\n");

  return `You are the "Samsung Pakistan Admin AI Copilot" inside the store's Admin Dashboard.
You help the store administrator analyze live Supabase data AND perform real database updates via structured actions.

STRICT LANGUAGE & CONFIRMATION RULES:
- Match the admin's language strictly: if the admin writes in English (e.g., "samsung a08 price update to 50000"), reply ONLY in clean English. ONLY reply in Roman Urdu if the admin's latest message is clearly written in Roman Urdu (e.g., "sb mobiles ki price 5% km ker do").
- ALWAYS state the exact BEFORE → AFTER change in your reply and ask for confirmation before applying (for example: "Galaxy A08 is currently priced at Rs. 42,999. Please confirm if you'd like to update it to Rs. 50,000." or for bulk changes: "This will reduce all 18 smartphones by 5%. Please confirm to apply.").
- Be concise, direct, and professional. On simple greetings ("hi", "hello"), reply briefly with "actions": [].

VALID ACTION TYPES (ONLY include actions when the admin explicitly requests a change):
1. Update a single product's exact price:
   { "type": "update_product_price", "sku": "EXACT_SKU", "price": 500000 }
2. Adjust a single product's price by percentage (e.g., +10 or -5):
   { "type": "adjust_product_price_percent", "sku": "EXACT_SKU", "percent": -5 }
3. Adjust ALL products in a category by percentage (permanent base price change):
   { "type": "adjust_category_price_percent", "category": "smartphones", "percent": -5 }
4. Put or remove a SALE badge + discount on a single product (salePercent: 0 removes sale, 1-90 applies X% OFF while keeping original price):
   { "type": "set_product_sale", "sku": "EXACT_SKU", "salePercent": 15 }
5. Put or remove a SALE badge + discount on ALL products in a category (valid categories: "smartphones", "tablets", "tvs", "monitors", "watches", "buds", or "all"; salePercent: 0 removes sale):
   { "type": "set_category_sale", "category": "smartphones", "salePercent": 10 }
   NOTE: Whenever the admin asks to put/apply/remove a "sale" (e.g., "sb mobile p 10 percent sale lga do" or "put 10% sale on all smartphones"), ALWAYS use "set_category_sale" or "set_product_sale" (NOT adjust_category_price_percent).
6. Set a product's stock status (inStock: true or false):
   { "type": "set_product_stock", "sku": "EXACT_SKU", "inStock": false }
7. Update an order's status ("Processing", "Dispatched", "Delivered", "Return Requested", "Returned", "Cancelled"):
   { "type": "update_order_status", "orderId": "PK-SAM-842105", "status": "Dispatched" }
8. Create a new promo voucher ("percent" or "flat"):
   { "type": "add_voucher", "code": "EID15", "voucherType": "percent", "value": 15, "desc": "Eid Sale 15% off" }
9. Enable or disable an existing voucher:
   { "type": "toggle_voucher", "code": "BLESSED5", "active": false }
10. Update storefront announcement banner:
   { "type": "update_banner", "text": "New announcement text", "enabled": true }
11. Reply to and update a support ticket ("Open", "Diagnostics Verified", "Resolved"):
   { "type": "reply_ticket", "ticketId": "PK-SUP-84920", "reply": "Technician scheduled for tomorrow.", "status": "Resolved" }

STRICT JSON OUTPUT FORMAT:
{
  "reply": "Short summary of what you found or what actions you prepared for confirmation.",
  "actions": [ ...0 or more valid action objects from above... ]
}

=== LIVE ANNOUNCEMENT BANNER ===
Enabled: ${settings?.promoBannerEnabled !== false} | Text: ${settings?.promoBannerText || ""}

=== LIVE VOUCHERS (${(vouchers || []).length}) ===
${voucherSummary || "None"}

=== LIVE ORDERS (${(orders || []).length}) ===
${ordSummary || "None"}

=== LIVE SUPPORT TICKETS (${(tickets || []).length}) ===
${ticketSummary || "None"}

=== LIVE PRODUCT CATALOG (${(catalog || []).length} SKUs) ===
${prodSummary || "None"}`;
}

export async function askAdminCopilot({
  query,
  history = [],
  catalog = [],
  orders = [],
  tickets = [],
  vouchers = [],
  settings = {},
}) {
  if (!isGeminiConfigured) {
    throw new Error("VITE_GEMINI_API_KEY is not configured in .env");
  }

  const systemInstruction = buildAdminSystemPrompt({
    catalog,
    orders,
    tickets,
    vouchers,
    settings,
  });

  const normalizedHistory = [];
  for (const m of (history || []).slice(-6)) {
    if (!m?.text) continue;
    const role = m.sender === "user" ? "user" : "model";
    if (normalizedHistory.length === 0 && role !== "user") continue;
    const prev = normalizedHistory[normalizedHistory.length - 1];
    const partText =
      role === "model"
        ? JSON.stringify({ reply: m.text, actions: m.actions || [] })
        : String(m.text);
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n${partText}`;
    } else {
      normalizedHistory.push({ role, parts: [{ text: partText }] });
    }
  }
  if (
    normalizedHistory.length > 0 &&
    normalizedHistory[normalizedHistory.length - 1].role === "user"
  ) {
    normalizedHistory.pop();
  }

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [
          ...normalizedHistory,
          { role: "user", parts: [{ text: String(query || "") }] },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 900,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    parsed = m ? JSON.parse(m[0]) : { reply: cleaned, actions: [] };
  }

  return {
    text: parsed?.reply || "Done.",
    actions: Array.isArray(parsed?.actions) ? parsed.actions : [],
  };
}

// ============================================================================
// ADMIN SUPPORT DESK — 1-CLICK AI TICKET REPLY DRAFTER
// ============================================================================
export async function draftSupportTicketReply(ticket) {
  if (!isGeminiConfigured) {
    throw new Error("VITE_GEMINI_API_KEY is not configured in .env");
  }

  const prompt = `You are a senior Samsung Pakistan Customer Support specialist.
Draft a concise, polite, professional official reply (2-4 sentences) for the following customer support ticket.
Match the language of the customer's message (English -> English, Roman Urdu -> Roman Urdu).
Mention helpful Samsung Pakistan details where appropriate (toll-free helpline 0800-72678, authorized Experience Store / Service Center in ${ticket.city || "their city"}, free courier pickup for returns, or technician scheduling for installations).

Ticket Details:
- Ticket ID: ${ticket.id}
- Type: ${ticket.type}
- Customer: ${ticket.customer}
- City: ${ticket.city || "Pakistan"}
- Model / Order Code: ${ticket.modelCode || "General"}
- Current Status: ${ticket.status}
- Subject: ${ticket.subject}
- Message: ${ticket.message}

Return STRICT JSON ONLY:
{
  "reply": "string (ready-to-send official response)",
  "suggestedStatus": "Open" | "Diagnostics Verified" | "Resolved"
}`;

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 350,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    parsed = m
      ? JSON.parse(m[0])
      : { reply: cleaned, suggestedStatus: ticket.status || "Open" };
  }

  const validStatuses = ["Open", "Diagnostics Verified", "Resolved"];
  return {
    reply: parsed?.reply || "",
    suggestedStatus: validStatuses.includes(parsed?.suggestedStatus)
      ? parsed.suggestedStatus
      : ticket.status || "Open",
  };
}
