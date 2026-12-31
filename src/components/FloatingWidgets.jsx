import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SmartLink from "./SmartLink";
import { UpHighestIcon, CloseIcon } from "./Icons";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";
import { useCart, formatPKR } from "../context/CartContext";
import { askSamsungAI, isGeminiConfigured } from "../lib/aiService";
import { getEffectivePrice } from "../utils/productLookup";

const QUICK_MENU_OPTIONS = [
  "Galaxy S26 | S26 Ultra : Speak with Expert",
  "Promotion & Discount",
  "Online Shop Support",
  "Repair & Service",
];

function formatTimeNow() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDatePill() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function ExpertAvatarSvg() {
  return (
    <svg viewBox="0 0 80 80" className="sam-ai-avatar-svg" aria-hidden="true">
      <defs>
        <linearGradient id="samExpBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef2f9" />
          <stop offset="100%" stopColor="#dbe4f3" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="40" fill="url(#samExpBg)" />
      {/* Hair back */}
      <path
        d="M20 42 C20 20 60 20 60 42 L62 66 C56 72 24 72 18 66 Z"
        fill="#1f1b24"
      />
      {/* Shoulders / blazer */}
      <path d="M14 78 C16 61 28 56 40 56 C52 56 64 61 66 78 Z" fill="#b7b29c" />
      <path d="M33 56 L40 68 L47 56 Z" fill="#ffffff" />
      {/* Neck */}
      <rect x="35" y="47" width="10" height="11" rx="4" fill="#e6b89c" />
      {/* Face */}
      <ellipse cx="40" cy="36" rx="13.5" ry="15.5" fill="#f1c5a8" />
      {/* Hair bangs */}
      <path
        d="M26 35 C27 22 36 20 42 21 C50 22 54 27 54 35 C51 28 45 26 39 27 C33 27 29 30 26 35 Z"
        fill="#1f1b24"
      />
      {/* Eyes & brows */}
      <path
        d="M32 32.5 Q35 31 37.5 32.5"
        stroke="#2a2126"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M42.5 32.5 Q45 31 48 32.5"
        stroke="#2a2126"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="35" cy="35.5" r="1.5" fill="#1f1b24" />
      <circle cx="45" cy="35.5" r="1.5" fill="#1f1b24" />
      {/* Warm smile */}
      <path
        d="M35.5 42.5 Q40 46 44.5 42.5"
        stroke="#a64b4b"
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
      />
      {/* Headset mic accent */}
      <circle cx="26.5" cy="39" r="2.2" fill="#1428a0" />
      <path
        d="M26.5 41 Q29 45 34 44.5"
        stroke="#1428a0"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function FloatingWidgets() {
  const navigate = useNavigate();
  const { catalog, vouchers, orders, stores, settings, recordSupportTicket } =
    useAdmin();
  const { user } = useAuth();
  const { addItem } = useCart();

  const MIN_LAUNCHER_BOTTOM = 92;
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [showGreetingBubble, setShowGreetingBubble] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [launcherBottom, setLauncherBottom] = useState(MIN_LAUNCHER_BOTTOM);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef({
    active: false,
    startY: 0,
    startBottom: MIN_LAUNCHER_BOTTOM,
    moved: false,
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState([]);
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Lahore",
    topic: "Online Shop Support",
    notes: "",
  });
  const [regSubmittedMap, setRegSubmittedMap] = useState({});

  const bodyEndRef = useRef(null);
  const wrapperRef = useRef(null);

  // Close chat window when clicking outside or pressing Escape
  useEffect(() => {
    if (!chatOpen) return undefined;
    const onPointerDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setMenuOpen(false);
        setChatOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setChatOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [chatOpen]);

  const getMaxLauncherBottom = () => {
    const headerHeight =
      document.getElementById("header")?.getBoundingClientRect().height || 96;
    const avatarHeight = 64;
    const topMarginGap = 28;
    return Math.max(
      MIN_LAUNCHER_BOTTOM,
      window.innerHeight - (headerHeight + avatarHeight + topMarginGap),
    );
  };

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 320);
    const onResize = () => {
      const maxBottom = getMaxLauncherBottom();
      setLauncherBottom((prev) =>
        Math.min(Math.max(prev, MIN_LAUNCHER_BOTTOM), maxBottom),
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const handleAvatarPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startBottom: launcherBottom,
      moved: false,
    };

    const onPointerMove = (moveEvent) => {
      if (!dragStateRef.current.active) return;
      const deltaY = dragStateRef.current.startY - moveEvent.clientY;
      if (Math.abs(deltaY) > 4) {
        dragStateRef.current.moved = true;
        setIsDragging(true);
      }
      const maxBottom = getMaxLauncherBottom();
      const nextBottom = Math.min(
        Math.max(
          dragStateRef.current.startBottom + deltaY,
          MIN_LAUNCHER_BOTTOM,
        ),
        maxBottom,
      );
      setLauncherBottom(nextBottom);
    };

    const onPointerUp = () => {
      const wasMoved = dragStateRef.current.moved;
      dragStateRef.current.active = false;
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      if (!wasMoved) {
        setChatOpen(true);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  };

  // Pre-fill inline registration form from signed-in user
  useEffect(() => {
    if (user) {
      setRegForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (chatOpen) {
      setTimeout(() => {
        bodyEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  }, [messages, isTyping, chatOpen]);

  // Featured carousel items pulled live from Supabase DB catalog
  const featuredProducts = useMemo(() => {
    const list = (catalog || [])
      .filter((p) => p.img && p.price != null)
      .slice()
      .sort((a, b) => (b.popularScore || 0) - (a.popularScore || 0))
      .slice(0, 6);
    return list;
  }, [catalog]);

  const activeCarouselItem =
    featuredProducts[carouselIdx] || featuredProducts[0] || null;

  const pushBotReply = (replyPayload) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random()}`,
          sender: "bot",
          time: formatTimeNow(),
          ...replyPayload,
        },
      ]);
    }, 420);
  };

  const generateSmartResponse = (rawQuery) => {
    const q = rawQuery.trim().toLowerCase();

    // 1. Exact Order Reference lookup (e.g., PK-SAM-842105)
    const orderMatch = rawQuery.match(/PK-SAM-\d+/i);
    if (orderMatch) {
      const ref = orderMatch[0].toUpperCase();
      const found = user?.id
        ? (orders || []).find(
            (o) => o.id.toUpperCase() === ref && o.userId === user.id,
          )
        : null;
      if (found) {
        return {
          text: `Order ${found.id} is currently "${found.status}".\nItems: ${found.itemsSummary}`,
          actionLink: { label: "Open My Orders", href: "/pk/orders" },
        };
      }
      return {
        text: `I could not find an order matching ${ref}. Please verify the reference number or check your My Orders page.`,
        actionLink: { label: "View My Orders", href: "/pk/orders" },
      };
    }

    // 2. Quick menu: Promotion & Discount / vouchers
    if (
      q.includes("promotion") ||
      q.includes("discount") ||
      q.includes("voucher") ||
      q.includes("promo") ||
      q.includes("coupon") ||
      q.includes("offer") ||
      q.includes("deal") ||
      q.includes("code")
    ) {
      const activeVouchers = (vouchers || []).filter((v) => v.active);
      const voucherText =
        activeVouchers.length > 0
          ? activeVouchers
              .map(
                (v) =>
                  `• ${v.code} — ${
                    v.type === "percent"
                      ? `${v.value}% OFF`
                      : `${formatPKR(v.value)} OFF`
                  } (${v.desc})`,
              )
              .join("\n")
          : "Check our Offers page for the latest Blessed Friday bundles!";
      return {
        text: `Here are today's active Samsung Pakistan promo codes:\n${voucherText}${
          settings?.promoBannerText ? `\n\n${settings.promoBannerText}` : ""
        }`,
        actionLink: { label: "View All Offers", href: "/pk/offer/" },
        showForm: q === "promotion & discount",
        formTopic: "Promotion & Discount",
      };
    }

    // 3. Online Shop Support / Repair & Service / Expert Registration Form
    if (
      q.includes("online shop support") ||
      q.includes("repair") ||
      q.includes("service") ||
      q.includes("speak with expert") ||
      q.includes("agent") ||
      q.includes("complaint") ||
      q.includes("warranty")
    ) {
      const topic = q.includes("repair")
        ? "Repair & Service"
        : q.includes("s26")
          ? "Galaxy S26 Expert Consultation"
          : "Online Shop Support";
      return {
        text: "Please input your details in the registration form below so that we can provide you with a more customized service. Fields marked with (*) are mandatory.",
        showForm: true,
        formTopic: topic,
      };
    }

    // 4. Order tracking / status / delivery
    if (
      q.includes("track") ||
      q.includes("order") ||
      q.includes("delivery") ||
      q.includes("shipping")
    ) {
      const userOrders = user
        ? (orders || []).filter(
            (o) =>
              o.customerEmail?.toLowerCase() === user.email?.toLowerCase() ||
              o.customerName?.toLowerCase() === user.name?.toLowerCase(),
          )
        : [];
      if (userOrders.length > 0) {
        const latest = userOrders[0];
        return {
          text: `Your latest order ${latest.id} (${latest.itemsSummary}) is currently "${latest.status}". You can also paste any order ID like PK-SAM-842105 here to track it!`,
          actionLink: { label: "Track in My Orders", href: "/pk/orders" },
        };
      }
      return {
        text: "Samsung Pakistan offers FREE nationwide delivery & 1-day Self Pickup. Paste your order reference (e.g. PK-SAM-842105) here to check live status, or visit My Orders.",
        actionLink: { label: "Go to My Orders", href: "/pk/orders" },
      };
    }

    // 5. Stores / Experience centers
    if (
      q.includes("store") ||
      q.includes("branch") ||
      q.includes("lahore") ||
      q.includes("karachi") ||
      q.includes("islamabad") ||
      q.includes("location")
    ) {
      const activeStores = (stores || []).filter((s) => s.active !== false);
      const listTxt = activeStores
        .slice(0, 4)
        .map((s) => `• ${s.city}: ${s.name}`)
        .join("\n");
      return {
        text: `Authorized Samsung Experience Stores in Pakistan:\n${listTxt || "Available across Lahore, Karachi, Islamabad & Rawalpindi."}`,
        actionLink: { label: "Visit Support Hub", href: "/pk/support/" },
      };
    }

    // 6. Trade-in / Installments / BNPL
    if (q.includes("trade") || q.includes("exchange")) {
      return {
        text: "With Samsung Trade-In, you can exchange your old Galaxy or iPhone for up to Rs. 115,000 instant credit toward a new Galaxy device.",
        actionLink: { label: "Explore Trade-In", href: "/pk/trade-in/" },
      };
    }
    if (
      q.includes("installment") ||
      q.includes("emi") ||
      q.includes("bnpl") ||
      q.includes("qist")
    ) {
      return {
        text: "We offer 0% Markup Credit Card Installments (up to 12 months) and Qist Bazaar Buy Now Pay Later across Pakistan.",
        actionLink: {
          label: "View Installment Plans",
          href: "/pk/installment-program/",
        },
      };
    }

    // 7. Live Product Search against Supabase DB catalog (supports English & Roman Urdu)
    const categoryAliases = [
      { keys: ["watch", "ghari", "wearable"], cat: "watches" },
      {
        keys: ["buds", "earbud", "earphone", "audio", "headphone"],
        cat: "buds",
      },
      { keys: ["tab", "tablet", "ipad"], cat: "tablets" },
      { keys: ["tv", "oled", "qled", "frame", "uhd"], cat: "tvs" },
      { keys: ["monitor", "odyssey", "viewfinity", "screen"], cat: "monitors" },
      {
        keys: [
          "phone",
          "mobile",
          "smartphone",
          "galaxy s",
          "galaxy a",
          "galaxy z",
          "flip",
          "fold",
        ],
        cat: "smartphones",
      },
    ];

    const tokens = q
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(
        (t) =>
          t.length >= 2 &&
          ![
            "price",
            "kitny",
            "kitne",
            "hai",
            "ka",
            "ki",
            "show",
            "me",
            "best",
            "buy",
            "want",
            "dikhao",
            "batao",
            "please",
            "samsung",
          ].includes(t),
      );

    let matches = [];
    if (tokens.length > 0) {
      matches = (catalog || []).filter((p) => {
        const hay =
          `${p.name} ${p.series} ${p.category} ${p.sku} ${p.description}`.toLowerCase();
        return tokens.some((tok) => hay.includes(tok));
      });
    }

    if (matches.length === 0) {
      const catHit = categoryAliases.find((c) =>
        c.keys.some((k) => q.includes(k)),
      );
      if (catHit) {
        matches = (catalog || []).filter((p) => p.category === catHit.cat);
      }
    }

    if (q.includes("cheap") || q.includes("sasta") || q.includes("budget")) {
      matches = (matches.length > 0 ? matches : catalog || [])
        .filter((p) => p.price != null)
        .slice()
        .sort((a, b) => a.price - b.price);
    }

    if (matches.length > 0) {
      const top = matches.slice(0, 3);
      return {
        text: `I found ${matches.length} matching Samsung product${matches.length > 1 ? "s" : ""} in our live store:`,
        products: top,
      };
    }

    // 8. Friendly fallback
    return {
      text: "I'm your Samsung Pakistan AI Expert! Ask me about any product price (e.g., Galaxy S26 Ultra, Watch9, Buds4 Pro, OLED TV), active promo codes, order tracking (PK-SAM-...), or tap an option below to register a support request.",
      showQuickMenu: true,
    };
  };

  const handleSendText = async (textToSend) => {
    const clean = String(textToSend || "").trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: clean,
      time: formatTimeNow(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText("");

    // For explicit registration-form quick buttons, open form instantly without burning an AI call
    const lower = clean.toLowerCase();
    if (
      lower === "online shop support" ||
      lower === "repair & service" ||
      lower === "galaxy s26 | s26 ultra : speak with expert"
    ) {
      pushBotReply(generateSmartResponse(clean));
      return;
    }

    if (isGeminiConfigured) {
      setIsTyping(true);
      try {
        const aiReply = await askSamsungAI({
          query: clean,
          history: messages,
          catalog,
          vouchers,
          orders,
          stores,
          settings,
          user,
        });
        setIsTyping(false);
        if (aiReply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `bot-${Date.now()}-${Math.random()}`,
              sender: "bot",
              time: formatTimeNow(),
              ...aiReply,
            },
          ]);
          return;
        }
      } catch {
        setIsTyping(false);
        // Seamlessly fall back to built-in live DB engine if network/quota fails
      }
    }

    const fallbackReply = generateSmartResponse(clean);
    pushBotReply(fallbackReply);
  };

  const handleSubmitRegForm = async (msgId, topic, e) => {
    e.preventDefault();
    try {
      const ticket = await recordSupportTicket({
        type: topic === "Repair & Service" ? "Repair Job" : "Live Chat Expert",
        customer: regForm.name.trim() || user?.name || "Chat Visitor",
        email: regForm.email.trim() || user?.email || "",
        city: regForm.city,
        subject: `${topic}: Live Chat Inquiry`,
        message:
          regForm.notes.trim() ||
          `Requested assistance via Samsung Live Chat (${topic}).`,
      });
      setRegSubmittedMap((prev) => ({ ...prev, [msgId]: ticket.id }));
      pushBotReply({
        text: `Thank you, ${regForm.name.trim() || "valued customer"}! Your request has been logged with Reference ID ${ticket.id}. A Samsung Pakistan specialist will reach out shortly, or you can track it in our Support Hub.`,
        actionLink: { label: "Track in Support Hub", href: "/pk/support/" },
      });
    } catch {
      pushBotReply({
        text: "I could not save your support request. Please try again or contact Samsung Support directly.",
        actionLink: { label: "Open Support Hub", href: "/pk/support/" },
      });
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setRegSubmittedMap({});
    setMenuOpen(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {showTopBtn && !chatOpen && (
        <button
          type="button"
          className="fab"
          onClick={scrollToTop}
          title="Go to Top"
          aria-label="Go to Top"
        >
          <UpHighestIcon className="fab__icon" />
        </button>
      )}

      <div
        ref={wrapperRef}
        className={`sam-ai-wrapper ${chatOpen ? "is-open" : ""} ${
          isDragging ? "is-dragging" : ""
        }`}
        style={!chatOpen ? { bottom: `${launcherBottom}px` } : undefined}
      >
        {/* Expanded Live Chat Window */}
        {chatOpen && (
          <section
            className="sam-ai-window"
            role="dialog"
            aria-label="Live Chat with Samsung Expert"
          >
            {/* Solid Black Samsung Header */}
            <header className="sam-ai-header">
              <div className="sam-ai-header__title">
                Live Chat with Samsung AI
              </div>
              <div className="sam-ai-header__actions">
                <div className="sam-ai-menu-wrap">
                  <button
                    type="button"
                    className="sam-ai-header__btn"
                    aria-label="Chat options"
                    onClick={() => setMenuOpen((p) => !p)}
                  >
                    &#8942;
                  </button>
                  {menuOpen && (
                    <div className="sam-ai-menu-drop">
                      <button type="button" onClick={handleResetChat}>
                        Start New Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setChatOpen(false);
                          navigate("/pk/support/");
                        }}
                      >
                        Open Support Hub
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="sam-ai-header__btn"
                  aria-label="Close chat"
                  onClick={() => {
                    setMenuOpen(false);
                    setChatOpen(false);
                  }}
                >
                  <CloseIcon className="sam-ai-close-icon" />
                </button>
              </div>
            </header>

            {/* Scrollable Chat Conversation Body */}
            <div className="sam-ai-body">
              <div className="sam-ai-date-pill">{formatDatePill()}</div>

              {/* Welcome Bot Bubble */}
              <div className="sam-ai-row sam-ai-row--bot">
                <span className="sam-ai-s-badge" aria-hidden="true">
                  S
                </span>
                <div className="sam-ai-bubble sam-ai-bubble--bot">
                  Hello. I am your Samsung sales agent and happy to assist you
                  on any inquiries. How can I help you today?
                </div>
              </div>

              {/* Interactive Featured Product Carousel (Live from Supabase DB) */}
              {activeCarouselItem && (
                <div className="sam-ai-carousel">
                  <button
                    type="button"
                    className="sam-ai-carousel__arrow is-prev"
                    aria-label="Previous product"
                    onClick={() =>
                      setCarouselIdx((i) =>
                        i === 0 ? featuredProducts.length - 1 : i - 1,
                      )
                    }
                  >
                    &#8249;
                  </button>

                  <div className="sam-ai-carousel__card">
                    <div className="sam-ai-carousel__img">
                      <img
                        src={activeCarouselItem.img}
                        alt={activeCarouselItem.name}
                      />
                    </div>
                    <h3 className="sam-ai-carousel__title">
                      {activeCarouselItem.name}
                    </h3>
                    <p className="sam-ai-carousel__desc">
                      Introducing the new {activeCarouselItem.name} &middot;{" "}
                      <strong>
                        {formatPKR(getEffectivePrice(activeCarouselItem))}
                      </strong>
                    </p>
                    <SmartLink
                      href={
                        activeCarouselItem.learnMoreHref ||
                        `/pk/product/${activeCarouselItem.slug}?modelCode=${activeCarouselItem.sku}`
                      }
                      className="sam-ai-carousel__cta"
                      onClick={() => setChatOpen(false)}
                    >
                      Learn More
                    </SmartLink>
                  </div>

                  <button
                    type="button"
                    className="sam-ai-carousel__arrow is-next"
                    aria-label="Next product"
                    onClick={() =>
                      setCarouselIdx((i) => (i + 1) % featuredProducts.length)
                    }
                  >
                    &#8250;
                  </button>

                  <div className="sam-ai-carousel__dots" aria-hidden="true">
                    {featuredProducts.map((p, idx) => (
                      <span
                        key={p.sku}
                        className={idx === carouselIdx ? "is-active" : ""}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Select Menu Card */}
              <div className="sam-ai-quick-card">
                <p className="sam-ai-quick-card__title">
                  Please select one of the following
                </p>
                <div className="sam-ai-quick-card__list">
                  {QUICK_MENU_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="sam-ai-quick-btn"
                      onClick={() => handleSendText(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Conversation Messages */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`sam-ai-row ${
                    msg.sender === "user"
                      ? "sam-ai-row--user"
                      : "sam-ai-row--bot"
                  }`}
                >
                  {msg.sender === "bot" && (
                    <span className="sam-ai-s-badge" aria-hidden="true">
                      S
                    </span>
                  )}

                  <div className="sam-ai-msg-col">
                    <div
                      className={`sam-ai-bubble ${
                        msg.sender === "user"
                          ? "sam-ai-bubble--user"
                          : "sam-ai-bubble--bot"
                      }`}
                    >
                      {msg.text.split("\n").map((line, i) => (
                        <React.Fragment key={i}>
                          {line}
                          {i < msg.text.split("\n").length - 1 && <br />}
                        </React.Fragment>
                      ))}

                      {/* Inline Matched Products (with direct Add to Cart) */}
                      {msg.products && msg.products.length > 0 && (
                        <div className="sam-ai-inline-prods">
                          {msg.products.map((p) => (
                            <div key={p.sku} className="sam-ai-inline-prod">
                              <SmartLink
                                href={
                                  p.learnMoreHref ||
                                  `/pk/product/${p.slug}?modelCode=${p.sku}`
                                }
                                className="sam-ai-inline-prod__link"
                                onClick={() => setChatOpen(false)}
                              >
                                <img src={p.img} alt={p.name} />
                                <div>
                                  <strong>{p.name}</strong>
                                  <span>
                                    {p.price != null
                                      ? formatPKR(getEffectivePrice(p))
                                      : "Available at Stores"}
                                  </span>
                                </div>
                              </SmartLink>
                              {p.price != null && p.inStock !== false && (
                                <button
                                  type="button"
                                  className="sam-ai-inline-add"
                                  onClick={() =>
                                    addItem({
                                      sku: p.sku,
                                      name: p.name,
                                      variant:
                                        p.storageOptions?.[0] ||
                                        p.series ||
                                        "Standard",
                                      price: getEffectivePrice(p),
                                      img: p.img,
                                      href:
                                        p.learnMoreHref ||
                                        `/pk/product/${p.slug}?modelCode=${p.sku}`,
                                    })
                                  }
                                >
                                  + Cart
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Inline Action CTA */}
                      {msg.actionLink && (
                        <SmartLink
                          href={msg.actionLink.href}
                          className="sam-ai-inline-cta"
                          onClick={() => setChatOpen(false)}
                        >
                          {msg.actionLink.label} &rarr;
                        </SmartLink>
                      )}

                      {/* Inline Registration / Support Form (Syncs Live to Supabase) */}
                      {msg.showForm && !regSubmittedMap[msg.id] && (
                        <form
                          className="sam-ai-reg-form"
                          onSubmit={(e) =>
                            handleSubmitRegForm(
                              msg.id,
                              msg.formTopic || "Support",
                              e,
                            )
                          }
                        >
                          <input
                            type="text"
                            required
                            placeholder="Full Name *"
                            value={regForm.name}
                            onChange={(e) =>
                              setRegForm({ ...regForm, name: e.target.value })
                            }
                          />
                          <input
                            type="email"
                            required
                            placeholder="Email Address *"
                            value={regForm.email}
                            onChange={(e) =>
                              setRegForm({ ...regForm, email: e.target.value })
                            }
                          />
                          <input
                            type="tel"
                            required
                            placeholder="Mobile Number *"
                            value={regForm.phone}
                            onChange={(e) =>
                              setRegForm({ ...regForm, phone: e.target.value })
                            }
                          />
                          <textarea
                            rows={2}
                            placeholder="How can our expert assist you?"
                            value={regForm.notes}
                            onChange={(e) =>
                              setRegForm({ ...regForm, notes: e.target.value })
                            }
                          />
                          <button type="submit" className="sam-ai-reg-submit">
                            Submit to Samsung Expert
                          </button>
                        </form>
                      )}

                      {msg.showForm && regSubmittedMap[msg.id] && (
                        <p className="sam-ai-reg-done">
                          Submitted &middot; Ticket {regSubmittedMap[msg.id]}
                        </p>
                      )}
                    </div>
                    <span className="sam-ai-time">{msg.time}</span>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="sam-ai-row sam-ai-row--bot">
                  <span className="sam-ai-s-badge" aria-hidden="true">
                    S
                  </span>
                  <div className="sam-ai-bubble sam-ai-bubble--bot sam-ai-typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={bodyEndRef} />
            </div>

            {/* Message Input Bar */}
            <form
              className="sam-ai-composer"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendText(inputText);
              }}
            >
              <input
                type="text"
                placeholder="Ask about phones, prices, offers, or order ID..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                aria-label="Type your message to Samsung Expert"
              />
              <button
                type="submit"
                className="sam-ai-send-btn"
                disabled={!inputText.trim()}
                aria-label="Send message"
              >
                &#10148;
              </button>
            </form>
          </section>
        )}

        {/* Floating Green-Ring Expert Avatar Launcher */}
        {!chatOpen && (
          <div className="sam-ai-launcher-row">
            <button
              type="button"
              className="sam-ai-trigger-avatar"
              aria-label="Open Live Chat with Samsung Expert (drag vertically to reposition)"
              title="Click to chat or drag vertically to move"
              onPointerDown={handleAvatarPointerDown}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setChatOpen(true);
                }
              }}
            >
              <ExpertAvatarSvg />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
