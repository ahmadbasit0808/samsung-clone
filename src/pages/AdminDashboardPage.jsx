import React, { useState, useMemo } from "react";
import SmartLink from "../components/SmartLink";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";
import { formatPKR } from "../context/CartContext";
import { SamsungLogo, CloseIcon } from "../components/Icons";
import AdminAiCopilot from "../components/AdminAiCopilot";
import { draftSupportTicketReply, isGeminiConfigured } from "../lib/aiService";
import "../styles/adminAuth.css";

const SIDEBAR_GROUPS = [
  {
    group: "DASHBOARD",
    items: [{ id: "overview", label: "Overview", icon: "grid" }],
  },
  {
    group: "COMMERCE",
    items: [
      { id: "products", label: "Products & SKUs", icon: "box" },
      { id: "orders", label: "Orders", icon: "bag" },
      { id: "customers", label: "Customers", icon: "users" },
    ],
  },
  {
    group: "OPERATIONS",
    items: [
      { id: "support", label: "Support & Repairs", icon: "lifebuoy" },
      { id: "promotions", label: "Promotions & CMS", icon: "tag" },
    ],
  },
  {
    group: "WEBSITE",
    items: [{ id: "pages", label: "Pages & Sitemap", icon: "globe" }],
  },
];

const SITE_ROUTE_INVENTORY = [
  {
    section: "Storefront Core",
    name: "Homepage (Galaxy S26 Showcase)",
    route: "/",
    status: "Live",
  },
  {
    section: "Storefront Core",
    name: "Samsung Offers & Deals",
    route: "/pk/offer/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "All Smartphones Finder",
    route: "/pk/smartphones/all-smartphones/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "All TVs & The Frame Finder",
    route: "/pk/tvs/all-tvs/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "Odyssey & ViewFinity Monitors",
    route: "/pk/monitors/all-monitors/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "Galaxy Watch9 & Wearables",
    route: "/pk/watches/all-watches/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "Galaxy Buds & Audio Sound",
    route: "/pk/audio-sound/all-audio-sound/",
    status: "Live",
  },
  {
    section: "Category Finders",
    name: "Galaxy Tab S & Tab A Series",
    route: "/pk/tablets/all-tablets/",
    status: "Live",
  },
  {
    section: "Flagship Buy",
    name: "Buy Galaxy S26 / S26+ / S26 FE",
    route: "/pk/buy/galaxy-s26",
    status: "Live",
  },
  {
    section: "Flagship Buy",
    name: "Buy Galaxy S26 Ultra",
    route: "/pk/buy/galaxy-s26-ultra",
    status: "Live",
  },
  {
    section: "Flagship Buy",
    name: "Buy Galaxy Buds4 Pro",
    route: "/pk/buy/galaxy-buds4-pro",
    status: "Live",
  },
  {
    section: "Flagship Buy",
    name: "Buy Galaxy Tab S12 Ultra",
    route:
      "/pk/buy/galaxy-tab-s12-ultra-gray-256gb-sm-x940nzaamea?modelCode=SM-X940NZAAMEA",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "Shopping Basket & Checkout",
    route: "/pk/cart",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "Samsung Account Sign In",
    route: "/pk/signin",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "Create Samsung Account",
    route: "/pk/signup",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "My Profile, Payments & Privacy",
    route: "/pk/profile",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "My Orders, Tracking & Returns",
    route: "/pk/orders",
    status: "Live",
  },
  {
    section: "Commerce & Auth",
    name: "Saved Delivery Addresses",
    route: "/pk/addresses",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "Samsung Support Hub",
    route: "/pk/support/",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "Mobile Trade-In Estimator",
    route: "/pk/trade-in/",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "0% Credit Card Installments",
    route: "/pk/installment-program/",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "Qist Bazaar BNPL",
    route: "/pk/offer/buy-now-pay-later/",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "Samsung Extended Warranty",
    route: "/pk/offer/samsung-extended-warranty/",
    status: "Live",
  },
  {
    section: "Support & Programs",
    name: "Delivery & Self Pick-Up FAQs",
    route: "/pk/shop-faq/delivery-and-installations/",
    status: "Live",
  },
  {
    section: "Legal & Privacy",
    name: "Samsung Privacy Policy",
    route: "/pk/info/privacy/",
    status: "Live",
  },
  {
    section: "Legal & Privacy",
    name: "Terms & Conditions",
    route: "/pk/info/legal/",
    status: "Live",
  },
];

function NavIcon({ name, className = "" }) {
  const props = {
    className: `adm-svg-icon ${className}`,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  switch (name) {
    case "grid":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "box":
      return (
        <svg {...props}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" />
        </svg>
      );
    case "bag":
      return (
        <svg {...props}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "lifebuoy":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
          <path d="m4.93 4.93 4.24 4.24m5.66 0 4.24-4.24m0 14.14-4.24-4.24m-5.66 0-4.24 4.24" />
        </svg>
      );
    case "tag":
      return (
        <svg {...props}>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

function StatusBadge({ status }) {
  const s = String(status || "").toLowerCase();
  let cls = "is-neutral";
  if (/delivered|resolved|live|active|in stock|verified|vip|gold/.test(s))
    cls = "is-success";
  else if (/dispatched|diagnostics|signed/.test(s)) cls = "is-info";
  else if (/processing|open|pending|return/.test(s)) cls = "is-warn";
  else if (/cancel|out|paused/.test(s)) cls = "is-danger";
  return <span className={`adm-badge ${cls}`}>{status}</span>;
}

export default function AdminDashboardPage() {
  const {
    orders,
    tickets,
    vouchers,
    settings,
    catalog,
    stores,
    customers,
    dbProfiles,
    dbSyncStatus,
    updateOrderStatus,
    updateTicket,
    updateProductOverride,
    addCustomProduct,
    updateSettings,
    addVoucher,
    toggleVoucher,
    removeVoucher,
    toggleStoreActive,
    resetAdminStore,
  } = useAdmin();
  const { user, isAdmin, authLoading, signIn, signOut } = useAuth();
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminAuthErr, setAdminAuthErr] = useState("");
  const [adminSigningIn, setAdminSigningIn] = useState(false);
  const [draftingAiReply, setDraftingAiReply] = useState(false);

  const handleDraftAiReply = async () => {
    if (!selectedTicket || draftingAiReply) return;
    setDraftingAiReply(true);
    try {
      const res = await draftSupportTicketReply(selectedTicket);
      if (res?.reply) setReplyDraft(res.reply);
      if (res?.suggestedStatus) setTicketStatusDraft(res.suggestedStatus);
    } catch {
      // keep existing draft if API call fails
    } finally {
      setDraftingAiReply(false);
    }
  };

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setAdminAuthErr("");
    setAdminSigningIn(true);
    const res = await signIn({
      email: adminEmail.trim(),
      password: adminPassword,
      rememberId: true,
      provider: "Samsung Account",
    });
    setAdminSigningIn(false);
    if (res?.error) {
      setAdminAuthErr(res.error);
      return;
    }
    const signedEmail = String(res?.user?.email || adminEmail).toLowerCase();
    if (
      res?.user?.role !== "admin" &&
      signedEmail !== "ahmadbasit.dev@gmail.com"
    ) {
      setAdminAuthErr("This account does not have Administrator privileges.");
    }
  };

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [chartPeriod, setChartPeriod] = useState("year");
  const [activeChartIdx, setActiveChartIdx] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedRows, setExpandedRows] = useState({});
  const toggleMobileRow = (key) =>
    setExpandedRows((prev) => ({ ...prev, [key]: !prev[key] }));

  // Products filters & editor
  const [prodCategory, setProdCategory] = useState("all");
  const [editingPriceSku, setEditingPriceSku] = useState(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newProd, setNewProd] = useState({
    name: "",
    sku: "",
    category: "smartphones",
    series: "Galaxy S",
    price: 299999,
  });

  // Orders filter & detail modal
  const [orderFilter, setOrderFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Support tickets filter & modal
  const [ticketFilter, setTicketFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [ticketStatusDraft, setTicketStatusDraft] = useState("Open");

  // CMS & Promo forms
  const [bannerDraft, setBannerDraft] = useState(
    settings.promoBannerText || "",
  );
  const [bannerSavedMsg, setBannerSavedMsg] = useState("");
  const [newVoucher, setNewVoucher] = useState({
    code: "",
    type: "percent",
    value: 15,
    desc: "Special promo discount",
  });

  const activeNavLabel = useMemo(() => {
    for (const grp of SIDEBAR_GROUPS) {
      const found = grp.items.find((it) => it.id === activeTab);
      if (found) return found.label;
    }
    return "Overview";
  }, [activeTab]);

  // Executive KPIs & Donut Breakdown
  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Cancelled");
    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + Number(o.total || 0),
      0,
    );
    const deliveredCount = orders.filter(
      (o) => o.status === "Delivered",
    ).length;
    const transitCount = orders.filter(
      (o) => o.status === "Dispatched" || o.status === "Processing",
    ).length;
    const cancelledCount = orders.filter(
      (o) => o.status === "Cancelled",
    ).length;
    const totalOrd = Math.max(1, orders.length);
    const completedOrTransitPct = Math.round(
      ((deliveredCount +
        orders.filter((o) => o.status === "Dispatched").length) /
        totalOrd) *
        100,
    );

    const openTickets = tickets.filter((t) => t.status === "Open").length;
    const outOfStockCount = catalog.filter((p) => p.inStock === false).length;

    return {
      totalRevenue,
      validOrderCount: validOrders.length,
      deliveredCount,
      transitCount,
      cancelledCount,
      completedOrTransitPct,
      openTickets,
      outOfStockCount,
      totalCatalogCount: catalog.length,
    };
  }, [orders, tickets, catalog]);

  // Live DB-Driven Revenue Series (Weekly / Monthly / Yearly)
  const revenueChartData = useMemo(() => {
    const validOrders = orders.filter(
      (o) => o.status !== "Cancelled" && o.status !== "Returned",
    );

    const parseOrderDate = (o) => {
      const raw = o.date || o.createdAt || o.created_at;
      if (!raw) return null;
      const d = new Date(raw);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    const isTradeInOrBnpl = (o) => {
      if (o.tradeIn) return true;
      const pm = String(o.paymentMethod || o.payment || "").toLowerCase();
      return (
        pm.includes("installment") ||
        pm.includes("bnpl") ||
        pm.includes("qist") ||
        pm.includes("alfa") ||
        pm.includes("baadmay")
      );
    };

    const now = new Date();
    const todayEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999,
    );
    const buckets = [];

    if (chartPeriod === "week") {
      // Last 7 days (daily buckets)
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const monthShort = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      for (let i = 6; i >= 0; i--) {
        const start = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - i,
          0,
          0,
          0,
          0,
        );
        const end = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - i,
          23,
          59,
          59,
          999,
        );
        buckets.push({
          label: dayNames[start.getDay()],
          fullLabel: `${dayNames[start.getDay()]}, ${monthShort[start.getMonth()]} ${start.getDate()}`,
          start,
          end,
          sales: 0,
          secondary: 0,
          count: 0,
        });
      }
    } else if (chartPeriod === "month") {
      // Last 30 days grouped into 6 clean 5-day intervals
      const monthShort = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      for (let i = 5; i >= 0; i--) {
        const endOffset = i * 5;
        const startOffset = endOffset + 4;
        const start = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - startOffset,
          0,
          0,
          0,
          0,
        );
        const end =
          i === 0
            ? todayEnd
            : new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - endOffset,
                23,
                59,
                59,
                999,
              );
        buckets.push({
          label: `${monthShort[end.getMonth()]} ${end.getDate()}`,
          fullLabel: `${monthShort[start.getMonth()]} ${start.getDate()} – ${monthShort[end.getMonth()]} ${end.getDate()}`,
          start,
          end,
          sales: 0,
          secondary: 0,
          count: 0,
        });
      }
    } else {
      // Yearly: last 12 calendar months ending in current month
      const monthShort = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
        const end = new Date(
          d.getFullYear(),
          d.getMonth() + 1,
          0,
          23,
          59,
          59,
          999,
        );
        buckets.push({
          label: monthShort[d.getMonth()],
          fullLabel: `${monthShort[d.getMonth()]} ${d.getFullYear()}`,
          start,
          end,
          sales: 0,
          secondary: 0,
          count: 0,
        });
      }
    }

    validOrders.forEach((o) => {
      const d = parseOrderDate(o);
      if (!d) return;
      const amt = Number(o.total || 0);
      const sec = isTradeInOrBnpl(o) ? amt : 0;
      const b = buckets.find((bk) => d >= bk.start && d <= bk.end);
      if (b) {
        b.sales += amt;
        b.secondary += sec;
        b.count += 1;
      }
    });

    const periodRevenue = buckets.reduce((s, b) => s + b.sales, 0);
    const periodOrders = buckets.reduce((s, b) => s + b.count, 0);
    const periodAvg =
      periodOrders > 0 ? Math.round(periodRevenue / periodOrders) : 0;
    const rawMax = Math.max(
      ...buckets.map((b) => Math.max(b.sales, b.secondary)),
      0,
    );
    const yMax = rawMax > 0 ? Math.ceil(rawMax * 1.15) : 100000;

    // SVG chart geometry (left margin 58px for Y-axis ticks, right 16px, top 24px, bottom 195px)
    const padL = 58;
    const padR = 18;
    const topY = 26;
    const baseY = 195;
    const plotW = 760 - padL - padR;
    const plotH = baseY - topY;
    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : 0;

    const toPts = (key) =>
      buckets.map((b, idx) => ({
        x: Math.round((padL + idx * stepX) * 10) / 10,
        y: Math.round((baseY - (b[key] / yMax) * plotH) * 10) / 10,
        val: b[key],
        bucket: b,
      }));

    const salesPts = toPts("sales");
    const secPts = toPts("secondary");

    // Monotonic smooth cubic Bezier curve (never overshoots below baseline)
    const buildSmoothLine = (pts) => {
      if (!pts.length) return "";
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midX = Math.round(((p0.x + p1.x) / 2) * 10) / 10;
        d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
      }
      return d;
    };

    const salesLine = buildSmoothLine(salesPts);
    const salesArea =
      salesPts.length > 1
        ? `${salesLine} L ${salesPts[salesPts.length - 1].x} ${baseY} L ${salesPts[0].x} ${baseY} Z`
        : "";
    const secLine = buildSmoothLine(secPts);

    const formatShortPKR = (v) => {
      if (v <= 0) return "0";
      if (v >= 1000000)
        return `${(v / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
      if (v >= 1000) return `${Math.round(v / 1000)}K`;
      return String(Math.round(v));
    };

    const yTicks = [1, 0.66, 0.33, 0].map((ratio) => ({
      y: Math.round((baseY - ratio * plotH) * 10) / 10,
      label: formatShortPKR(yMax * ratio),
    }));

    return {
      buckets,
      salesPts,
      secPts,
      salesLine,
      salesArea,
      secLine,
      yTicks,
      periodRevenue,
      periodOrders,
      periodAvg,
      hasData: rawMax > 0,
    };
  }, [orders, chartPeriod]);

  const allCustomers = useMemo(() => {
    const mappedDbProfiles = (dbProfiles || []).map((p) => ({
      email: p.email,
      name: p.full_name,
      provider: p.provider || "Supabase Auth",
      emailPreferences: p.email_preferences,
      addresses: [],
      paymentMethods: [],
    }));
    const accountList = [...(user ? [user] : []), ...mappedDbProfiles];
    const seenEmails = new Set();
    const mergedAccounts = [];

    accountList.forEach((acc) => {
      if (!acc?.email) return;
      const key = acc.email.toLowerCase();
      if (seenEmails.has(key)) return;
      seenEmails.add(key);

      const userOrders = orders.filter(
        (o) =>
          (o.customerEmail && o.customerEmail.toLowerCase() === key) ||
          (o.customerName &&
            acc.name &&
            o.customerName.toLowerCase() === acc.name.toLowerCase()),
      );
      const totalSpent = userOrders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const defAddr =
        acc.addresses?.find((a) => a.isDefault) || acc.addresses?.[0] || null;

      mergedAccounts.push({
        id: `acc-${key}`,
        name: acc.name || "Samsung Member",
        email: acc.email,
        city: defAddr?.city || userOrders[0]?.city || "Pakistan",
        tier:
          user && user.email.toLowerCase() === key
            ? `Signed in (${acc.provider || "Samsung"})`
            : "Registered Account",
        orders: userOrders.length,
        spent: totalSpent,
        addressCount: acc.addresses?.length || 0,
        paymentCount: acc.paymentMethods?.length || 0,
        promosOn: acc.emailPreferences?.promotions !== false,
      });
    });

    // Also include distinct buyers from DB orders who checked out as guests
    orders.forEach((ord) => {
      const emailKey = (
        ord.customerEmail ||
        ord.customerName ||
        ""
      ).toLowerCase();
      if (!emailKey || seenEmails.has(emailKey)) return;
      seenEmails.add(emailKey);
      const buyerOrders = orders.filter(
        (o) =>
          (o.customerEmail || o.customerName || "").toLowerCase() === emailKey,
      );
      const totalSpent = buyerOrders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      mergedAccounts.push({
        id: `ord-buyer-${emailKey}`,
        name: ord.customerName,
        email: ord.customerEmail || "Guest Checkout",
        city: ord.city || "Pakistan",
        tier: "Order Customer",
        orders: buyerOrders.length,
        spent: totalSpent,
        addressCount: ord.address ? 1 : 0,
        paymentCount: 1,
        promosOn: false,
      });
    });

    return mergedAccounts;
  }, [user, orders, dbProfiles]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((p) => {
      const catOk = prodCategory === "all" || p.category === prodCategory;
      const qOk =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.series?.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catalog, prodCategory, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = orderFilter === "All" || o.status === orderFilter;
      const qOk =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [orders, orderFilter, searchQuery]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const statusOk = ticketFilter === "All" || t.status === ticketFilter;
      const qOk =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [tickets, ticketFilter, searchQuery]);

  const handleOpenTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyDraft(ticket.reply || "");
    setTicketStatusDraft(ticket.status || "Open");
  };

  const handleSaveTicketModal = (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    updateTicket(selectedTicket.id, {
      reply: replyDraft.trim(),
      status: ticketStatusDraft,
    });
    setSelectedTicket(null);
  };

  const handleSavePrice = (sku) => {
    const num = Number(priceDraft);
    if (!Number.isNaN(num) && num >= 0) {
      updateProductOverride(sku, { price: num });
    }
    setEditingPriceSku(null);
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProd.name.trim() || !newProd.sku.trim()) return;
    addCustomProduct({
      ...newProd,
      sku: newProd.sku.trim().toUpperCase(),
      price: Number(newProd.price) || 0,
      inStock: true,
      img: "/assets/s26/thumb-s26.webp",
    });
    setNewProd({
      name: "",
      sku: "",
      category: "smartphones",
      series: "Galaxy S",
      price: 299999,
    });
    setAddModalOpen(false);
  };

  const handleSaveBanner = (e) => {
    e.preventDefault();
    updateSettings({ promoBannerText: bannerDraft });
    setBannerSavedMsg("Storefront announcement updated live.");
    setTimeout(() => setBannerSavedMsg(""), 3000);
  };

  const handleCreateVoucher = (e) => {
    e.preventDefault();
    if (!newVoucher.code.trim()) return;
    addVoucher({
      code: newVoucher.code.trim().toUpperCase(),
      type: newVoucher.type,
      value: Number(newVoucher.value) || 0,
      desc: newVoucher.desc.trim() || "Promotional Discount",
    });
    setNewVoucher({
      code: "",
      type: "percent",
      value: 10,
      desc: "Special promo discount",
    });
  };

  const deliveredDeg = Math.round(
    (metrics.deliveredCount / Math.max(1, orders.length)) * 100,
  );
  const transitDeg = Math.min(
    100,
    deliveredDeg +
      Math.round((metrics.transitCount / Math.max(1, orders.length)) * 100),
  );
  const donutGradient = `conic-gradient(#1428a0 0% ${deliveredDeg}%, #2189ff ${deliveredDeg}% ${transitDeg}%, #e5e5e5 ${transitDeg}% 100%)`;

  const initials = (user?.name || "Samsung Admin")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Strict Supabase Admin Authentication Gate
  if (authLoading) {
    return (
      <div className="adm-auth-gate">
        <div className="adm-auth-card">
          <SamsungLogo className="adm-brand-logo" />
          <p className="adm-auth-sub">
            Verifying Supabase administrator session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="adm-auth-gate">
        <div className="adm-auth-card">
          <div className="adm-auth-brand">
            <SamsungLogo className="adm-brand-logo" />
            <span>STORE ADMIN</span>
          </div>
          <h1>Admin Sign In</h1>
          <p className="adm-auth-sub">
            Sign in with your administrator credentials.
          </p>
          <form className="adm-auth-form" onSubmit={handleAdminSignIn}>
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Enter admin email"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter password"
              />
            </label>
            {adminAuthErr && <p className="adm-auth-err">{adminAuthErr}</p>}
            <button
              type="submit"
              className="adm-btn-primary adm-auth-submit"
              disabled={adminSigningIn}
            >
              {adminSigningIn ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <div className="adm-auth-links">
            <SmartLink href="/">&larr; Back to Storefront</SmartLink>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="adm-auth-gate">
        <div className="adm-auth-card">
          <div className="adm-auth-brand">
            <SamsungLogo className="adm-brand-logo" />
            <span>ACCESS RESTRICTED</span>
          </div>
          <h1>Administrator Access Required</h1>
          <p className="adm-auth-sub">
            Your account (<strong>{user.email}</strong>) does not have
            administrator permissions.
          </p>
          <div className="adm-auth-actions">
            <button
              type="button"
              className="adm-btn-primary"
              onClick={() => signOut()}
            >
              Sign Out &amp; Switch Account
            </button>
            <SmartLink href="/" className="adm-btn-outline">
              Return to Storefront
            </SmartLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`adm-shell ${darkMode ? "adm-dark" : ""}`}>
      {sidebarOpen && (
        <div
          className="adm-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Samsung Jet-Black Minimal Left Sidebar */}
      <aside
        className={`adm-sidebar ${sidebarOpen ? "is-open" : ""}`}
        aria-label="Admin Navigation"
      >
        <div className="adm-sidebar__head">
          <div className="adm-sidebar__brand-text">
            <SamsungLogo className="adm-sidebar__samsung-logo" />
            <span>PAKISTAN STORE ADMIN</span>
          </div>
          <button
            type="button"
            className="adm-sidebar__close"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <CloseIcon className="icon" />
          </button>
        </div>

        <nav className="adm-nav">
          {SIDEBAR_GROUPS.map((grp) => (
            <div key={grp.group} className="adm-nav__group">
              <div className="adm-nav__group-title">{grp.group}</div>
              <div className="adm-nav__group-list">
                {grp.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`adm-nav__item ${active ? "is-active" : ""}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                    >
                      <NavIcon name={item.icon} className="adm-nav__icon" />
                      <span>{item.label}</span>
                      {active && (
                        <span className="adm-nav__dot" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="adm-sidebar__foot">
          <div className="adm-sidebar__user-card">
            <div className="adm-sidebar__avatar">{initials}</div>
            <div className="adm-sidebar__user-meta">
              <strong>{user?.name || "Store Administrator"}</strong>
              <span>{user?.email || "System Admin"}</span>
            </div>
            <button
              type="button"
              title="Sign Out"
              aria-label="Sign Out"
              className="adm-sidebar__exit"
              onClick={async () => {
                setSidebarOpen(false);
                await signOut();
              }}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="adm-workspace">
        {/* Minimal Sticky Topbar */}
        <header className="adm-topbar">
          <div className="adm-topbar__left">
            <button
              type="button"
              className="adm-menu-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <h1>{activeNavLabel}</h1>
              <p>
                Samsung Pakistan commerce dashboard &middot;{" "}
                <strong>
                  {dbSyncStatus === "connected"
                    ? "Supabase Live DB"
                    : dbSyncStatus === "connecting"
                      ? "Connecting to Supabase..."
                      : dbSyncStatus === "error"
                        ? "Supabase Sync Error (Local Fallback)"
                        : "Local Mode (Configure .env for Supabase)"}
                </strong>
              </p>
            </div>
          </div>

          <div className="adm-topbar__right">
            <button
              type="button"
              className="adm-icon-btn"
              title="Toggle Light / Dark Theme"
              aria-label="Toggle theme"
              onClick={() => setDarkMode((d) => !d)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" />
              </svg>
            </button>

            <SmartLink href="/" className="adm-store-pill">
              <span className="adm-store-pill__badge">{initials}</span>
              <span>View Store</span>
            </SmartLink>
          </div>
        </header>

        <main key={activeTab} className="adm-main adm-tab-fade">
          {/* ======================== OVERVIEW ======================== */}
          {activeTab === "overview" && (
            <>
              <div className="adm-greeting">
                <span className="adm-greeting__date">
                  Wednesday, December 2, 2026
                </span>
                <h2>Administration overview</h2>
                <p>
                  Here&apos;s what&apos;s happening across Samsung Pakistan
                  today.
                </p>
              </div>

              {/* 4 Clean KPI Cards */}
              <section className="adm-kpi-grid" aria-label="Store metrics">
                <article className="adm-kpi-card">
                  <div className="adm-kpi-icon is-blue">
                    <NavIcon name="bag" />
                  </div>
                  <div className="adm-kpi-val">{orders.length}</div>
                  <div className="adm-kpi-label">Orders</div>
                  <div className="adm-kpi-foot">
                    Processing &amp; fulfilled orders
                  </div>
                </article>

                <article className="adm-kpi-card">
                  <div className="adm-kpi-icon is-orange">
                    <NavIcon name="box" />
                  </div>
                  <div className="adm-kpi-val">{metrics.totalCatalogCount}</div>
                  <div className="adm-kpi-label">Catalog SKUs</div>
                  <div className="adm-kpi-foot">
                    {metrics.outOfStockCount} out of stock items
                  </div>
                </article>

                <article className="adm-kpi-card">
                  <div className="adm-kpi-icon is-violet">
                    <NavIcon name="users" />
                  </div>
                  <div className="adm-kpi-val">{allCustomers.length}</div>
                  <div className="adm-kpi-label">Members</div>
                  <div className="adm-kpi-foot">
                    Active Samsung Account buyers
                  </div>
                </article>

                <article className="adm-kpi-card">
                  <div className="adm-kpi-icon is-green">
                    <NavIcon name="lifebuoy" />
                  </div>
                  <div className="adm-kpi-val">{tickets.length}</div>
                  <div className="adm-kpi-label">Support Desk</div>
                  <div className="adm-kpi-foot">
                    {metrics.openTickets} pending inquiry
                  </div>
                </article>
              </section>

              {/* Main 2-Column Curve + Donut Charts */}
              <section className="adm-charts-grid">
                <article className="adm-panel">
                  <div className="adm-panel__head">
                    <div>
                      <h3>Revenue overview</h3>
                      <p>Gross sales and trade-in discounts across the store</p>
                    </div>
                    <select
                      className="adm-mini-select"
                      value={chartPeriod}
                      aria-label="Revenue chart timeframe"
                      onChange={(e) => {
                        setChartPeriod(e.target.value);
                        setActiveChartIdx(null);
                      }}
                    >
                      <option value="week">Weekly (7 days)</option>
                      <option value="month">Monthly (30 days)</option>
                      <option value="year">Yearly (12 months)</option>
                    </select>
                  </div>

                  <div className="adm-chart-totals">
                    <div>
                      <span>
                        {chartPeriod === "week"
                          ? "Weekly revenue"
                          : chartPeriod === "month"
                            ? "Monthly revenue"
                            : "Yearly revenue"}
                      </span>
                      <strong>
                        {formatPKR(revenueChartData.periodRevenue)}
                      </strong>
                    </div>
                    <div>
                      <span>
                        Average order ({revenueChartData.periodOrders})
                      </span>
                      <strong>{formatPKR(revenueChartData.periodAvg)}</strong>
                    </div>
                  </div>

                  {activeChartIdx != null &&
                    revenueChartData.buckets[activeChartIdx] && (
                      <div className="adm-chart-readout">
                        <strong>
                          {revenueChartData.buckets[activeChartIdx].fullLabel}
                        </strong>
                        <span>
                          Online Sales:{" "}
                          {formatPKR(
                            revenueChartData.buckets[activeChartIdx].sales,
                          )}{" "}
                          ({revenueChartData.buckets[activeChartIdx].count}{" "}
                          {revenueChartData.buckets[activeChartIdx].count === 1
                            ? "order"
                            : "orders"}
                          )
                        </span>
                      </div>
                    )}

                  <div className="adm-curve-wrap">
                    <svg
                      viewBox="0 0 760 236"
                      className="adm-curve-svg"
                      aria-label="Revenue trend chart"
                    >
                      <defs>
                        <linearGradient
                          id="sam-rev-grad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#2189ff"
                            stopOpacity="0.22"
                          />
                          <stop
                            offset="100%"
                            stopColor="#1428a0"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      {revenueChartData.yTicks.map((t, i) => (
                        <g key={i}>
                          <line
                            x1="54"
                            x2="746"
                            y1={t.y}
                            y2={t.y}
                            stroke="var(--adm-border)"
                            strokeDasharray="3 5"
                          />
                          <text
                            x="48"
                            y={t.y + 3}
                            textAnchor="end"
                            fill="var(--adm-muted)"
                            fontSize="10"
                            fontFamily="inherit"
                          >
                            {t.label}
                          </text>
                        </g>
                      ))}

                      {revenueChartData.salesArea && (
                        <path
                          d={revenueChartData.salesArea}
                          fill="url(#sam-rev-grad)"
                        />
                      )}
                      {revenueChartData.salesLine && (
                        <path
                          d={revenueChartData.salesLine}
                          fill="none"
                          stroke="#1428a0"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                      )}
                      {revenueChartData.secLine && (
                        <path
                          d={revenueChartData.secLine}
                          fill="none"
                          stroke="#8c8c8c"
                          strokeWidth="2.2"
                          strokeDasharray="6 6"
                          strokeLinecap="round"
                        />
                      )}

                      {revenueChartData.salesPts.map((pt, idx) => {
                        const isActive = activeChartIdx === idx;
                        return (
                          <g
                            key={pt.bucket.fullLabel}
                            style={{ cursor: "pointer" }}
                            onMouseEnter={() => setActiveChartIdx(idx)}
                            onClick={() =>
                              setActiveChartIdx(isActive ? null : idx)
                            }
                          >
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isActive ? 6 : pt.val > 0 ? 4 : 2.5}
                              fill={isActive ? "#2189ff" : "#1428a0"}
                              stroke="#ffffff"
                              strokeWidth="2"
                            >
                              <title>
                                {`${pt.bucket.fullLabel}: ${formatPKR(pt.val)} (${pt.bucket.count} orders)`}
                              </title>
                            </circle>
                            <text
                              x={pt.x}
                              y="222"
                              textAnchor="middle"
                              fill={
                                isActive ? "var(--adm-ink)" : "var(--adm-muted)"
                              }
                              fontWeight={isActive ? "700" : "500"}
                              fontSize="10.5"
                              fontFamily="inherit"
                            >
                              {pt.bucket.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="adm-curve-legend">
                    <span>
                      <i className="is-blue" /> Online Sales (Live DB)
                    </span>
                    <span>
                      <i className="is-amber" /> Trade-In &amp; BNPL
                    </span>
                  </div>
                </article>

                <article className="adm-panel">
                  <div className="adm-panel__head">
                    <div>
                      <h3>Order collection</h3>
                      <p>Overall checkout status</p>
                    </div>
                  </div>

                  <div className="adm-donut-wrap">
                    <div
                      className="adm-donut-ring"
                      style={{ background: donutGradient }}
                    >
                      <div className="adm-donut-hole">
                        <strong>{metrics.completedOrTransitPct}%</strong>
                        <span>Fulfilled</span>
                      </div>
                    </div>
                  </div>

                  <div className="adm-donut-legend">
                    <div>
                      <span>
                        <i style={{ background: "#1428a0" }} /> Delivered
                      </span>
                      <strong>{metrics.deliveredCount}</strong>
                    </div>
                    <div>
                      <span>
                        <i style={{ background: "#2189ff" }} /> Processing /
                        Transit
                      </span>
                      <strong>{metrics.transitCount}</strong>
                    </div>
                    <div>
                      <span>
                        <i style={{ background: "#e5e5e5" }} /> Cancelled
                      </span>
                      <strong>{metrics.cancelledCount}</strong>
                    </div>
                  </div>
                </article>
              </section>
            </>
          )}

          {/* ======================== PRODUCTS & SKUS ======================== */}
          {activeTab === "products" && (
            <section className="adm-panel">
              <div className="adm-panel__head">
                <div>
                  <h3>Products &amp; Inventory</h3>
                  <p>
                    Live catalog pricing &amp; stock control across Samsung
                    Pakistan
                  </p>
                </div>
                <div className="adm-head-actions">
                  <input
                    type="search"
                    className="adm-inline-search"
                    placeholder="Search SKU or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="button"
                    className="adm-btn-primary"
                    onClick={() => setAddModalOpen(true)}
                  >
                    + Add Product
                  </button>
                </div>
              </div>

              <div className="adm-pills-row">
                {[
                  { id: "all", label: "All" },
                  { id: "smartphones", label: "Smartphones" },
                  { id: "tvs", label: "TV & The Frame" },
                  { id: "monitors", label: "Monitors" },
                  { id: "watches", label: "Watches" },
                  { id: "buds", label: "Buds" },
                  { id: "tablets", label: "Tablets" },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`adm-pill-tab ${prodCategory === c.id ? "is-active" : ""}`}
                    onClick={() => setProdCategory(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th>Price (PKR)</th>
                      <th>Sale</th>
                      <th>Stock</th>
                      <th>Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCatalog.slice(0, 40).map((item) => {
                      const isEditing = editingPriceSku === item.sku;
                      return (
                        <tr key={item.sku}>
                          <td>
                            <div className="adm-prod-cell">
                              <img src={item.img} alt={item.name} />
                              <div>
                                <strong>{item.name}</strong>
                                <span>{item.series}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <code>{item.sku}</code>
                          </td>
                          <td className="adm-cap">{item.category}</td>
                          <td>
                            {item.price == null ? (
                              <span className="adm-muted">Retail Store</span>
                            ) : isEditing ? (
                              <div className="adm-inline-edit">
                                <input
                                  type="number"
                                  value={priceDraft}
                                  onChange={(e) =>
                                    setPriceDraft(e.target.value)
                                  }
                                />
                                <button
                                  type="button"
                                  className="adm-btn-primary"
                                  onClick={() => handleSavePrice(item.sku)}
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="adm-price-link"
                                onClick={() => {
                                  setEditingPriceSku(item.sku);
                                  setPriceDraft(String(item.price));
                                }}
                              >
                                {item.salePercent > 0 ? (
                                  <>
                                    <span
                                      style={{
                                        textDecoration: "line-through",
                                        color: "#888",
                                        fontWeight: 400,
                                        marginRight: 6,
                                        fontSize: 12,
                                      }}
                                    >
                                      {formatPKR(item.price)}
                                    </span>
                                    <span>
                                      {formatPKR(
                                        Math.round(
                                          item.price *
                                            (1 - item.salePercent / 100),
                                        ),
                                      )}
                                    </span>
                                  </>
                                ) : (
                                  formatPKR(item.price)
                                )}
                              </button>
                            )}
                          </td>
                          <td>
                            {item.price == null ? (
                              <span className="adm-muted">&mdash;</span>
                            ) : (
                              <select
                                className="adm-mini-select"
                                value={item.salePercent || 0}
                                aria-label={`Sale percent for ${item.name}`}
                                onChange={(e) =>
                                  updateProductOverride(item.sku, {
                                    salePercent: Number(e.target.value) || 0,
                                  })
                                }
                              >
                                <option value={0}>No Sale</option>
                                <option value={5}>5% OFF</option>
                                <option value={10}>10% OFF</option>
                                <option value={15}>15% OFF</option>
                                <option value={20}>20% OFF</option>
                                <option value={25}>25% OFF</option>
                                <option value={30}>30% OFF</option>
                              </select>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="adm-stock-btn"
                              onClick={() =>
                                updateProductOverride(item.sku, {
                                  inStock:
                                    item.inStock === false ? true : false,
                                })
                              }
                            >
                              <StatusBadge
                                status={
                                  item.inStock === false
                                    ? "Out of Stock"
                                    : "In Stock"
                                }
                              />
                            </button>
                          </td>
                          <td>
                            <SmartLink
                              href={item.buyHref || `/pk/product/${item.slug}`}
                              className="adm-btn-outline"
                            >
                              Open
                            </SmartLink>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Collapsible Rows: Products */}
              <div className="adm-mcard-list">
                {filteredCatalog.slice(0, 40).map((item) => {
                  const rowKey = `prod-${item.sku}`;
                  const isOpen = !!expandedRows[rowKey];
                  const isEditing = editingPriceSku === item.sku;
                  const effectivePrice =
                    item.price != null && item.salePercent > 0
                      ? Math.round(item.price * (1 - item.salePercent / 100))
                      : item.price;
                  return (
                    <div
                      key={item.sku}
                      className={`adm-mcard ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="adm-mcard__head"
                        aria-expanded={isOpen}
                        onClick={() => toggleMobileRow(rowKey)}
                      >
                        <div className="adm-mcard__lead">
                          <img
                            src={item.img}
                            alt={item.name}
                            className="adm-mcard__thumb"
                          />
                          <div className="adm-mcard__titles">
                            <strong>{item.name}</strong>
                            <span>
                              {item.series} &middot;{" "}
                              <em
                                className={
                                  item.inStock === false ? "is-out" : "is-in"
                                }
                              >
                                {item.inStock === false
                                  ? "Out of Stock"
                                  : "In Stock"}
                              </em>
                            </span>
                          </div>
                        </div>
                        <div className="adm-mcard__right">
                          <div className="adm-mcard__price-col">
                            <strong>
                              {effectivePrice != null
                                ? formatPKR(effectivePrice)
                                : "Retail"}
                            </strong>
                            {item.salePercent > 0 && (
                              <span className="adm-mcard__sale-pill">
                                -{item.salePercent}%
                              </span>
                            )}
                          </div>
                          <span className="adm-mcard__chev" aria-hidden="true">
                            ▾
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="adm-mcard__body">
                          <div className="adm-mcard__grid">
                            <div className="adm-mcard__field">
                              <label>SKU</label>
                              <code>{item.sku}</code>
                            </div>
                            <div className="adm-mcard__field">
                              <label>Category</label>
                              <span className="adm-cap">{item.category}</span>
                            </div>
                            <div className="adm-mcard__field adm-mcard__field--full">
                              <label>Price (PKR)</label>
                              {item.price == null ? (
                                <span className="adm-muted">
                                  Retail Store Only
                                </span>
                              ) : isEditing ? (
                                <div className="adm-inline-edit">
                                  <input
                                    type="number"
                                    value={priceDraft}
                                    onChange={(e) =>
                                      setPriceDraft(e.target.value)
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="adm-btn-primary"
                                    onClick={() => handleSavePrice(item.sku)}
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  className="adm-price-link"
                                  onClick={() => {
                                    setEditingPriceSku(item.sku);
                                    setPriceDraft(String(item.price));
                                  }}
                                >
                                  {formatPKR(item.price)}{" "}
                                  <small>(Tap to edit)</small>
                                </button>
                              )}
                            </div>
                            <div className="adm-mcard__field">
                              <label>Sale Discount</label>
                              {item.price == null ? (
                                <span className="adm-muted">&mdash;</span>
                              ) : (
                                <select
                                  className="adm-mini-select"
                                  value={item.salePercent || 0}
                                  onChange={(e) =>
                                    updateProductOverride(item.sku, {
                                      salePercent: Number(e.target.value) || 0,
                                    })
                                  }
                                >
                                  <option value={0}>No Sale</option>
                                  <option value={5}>5% OFF</option>
                                  <option value={10}>10% OFF</option>
                                  <option value={15}>15% OFF</option>
                                  <option value={20}>20% OFF</option>
                                  <option value={25}>25% OFF</option>
                                  <option value={30}>30% OFF</option>
                                </select>
                              )}
                            </div>
                            <div className="adm-mcard__field">
                              <label>Stock Status</label>
                              <button
                                type="button"
                                className="adm-stock-btn"
                                onClick={() =>
                                  updateProductOverride(item.sku, {
                                    inStock:
                                      item.inStock === false ? true : false,
                                  })
                                }
                              >
                                <StatusBadge
                                  status={
                                    item.inStock === false
                                      ? "Out of Stock"
                                      : "In Stock"
                                  }
                                />
                              </button>
                            </div>
                          </div>
                          <div className="adm-mcard__actions">
                            <SmartLink
                              href={item.buyHref || `/pk/product/${item.slug}`}
                              className="adm-btn-outline"
                            >
                              Open on Storefront
                            </SmartLink>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ======================== ORDERS ======================== */}
          {activeTab === "orders" && (
            <section className="adm-panel">
              <div className="adm-panel__head">
                <div>
                  <h3>Orders &amp; Fulfillment</h3>
                  <p>
                    Live orders placed in Shopping Basket sync automatically
                  </p>
                </div>
                <input
                  type="search"
                  className="adm-inline-search"
                  placeholder="Search order ref or city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="adm-pills-row">
                {[
                  "All",
                  "Processing",
                  "Dispatched",
                  "Delivered",
                  "Return Requested",
                  "Returned",
                  "Cancelled",
                ].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`adm-pill-tab ${orderFilter === st ? "is-active" : ""}`}
                    onClick={() => setOrderFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Order Ref</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Items &amp; Feedback</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <button
                            type="button"
                            className="adm-price-link"
                            onClick={() => setSelectedOrder(o)}
                          >
                            {o.id}
                          </button>
                        </td>
                        <td>{o.date}</td>
                        <td>
                          <strong>{o.customerName}</strong>
                          <br />
                          <span className="adm-muted">
                            {o.address ? `${o.address}, ${o.city}` : o.city}
                          </span>
                        </td>
                        <td>
                          <span>{o.itemsSummary}</span>
                          {o.tradeIn && (
                            <div className="adm-mini-tag">{o.tradeIn}</div>
                          )}
                          {o.review && (
                            <div className="adm-mini-tag">
                              ★ {o.review.rating}/5 Review:{" "}
                              {o.review.comment || "Verified rating"}
                            </div>
                          )}
                          {o.returnRequest && (
                            <div className="adm-mini-tag">
                              Return {o.returnRequest.id}:{" "}
                              {o.returnRequest.reason}
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>{formatPKR(o.total)}</strong>
                        </td>
                        <td>
                          <select
                            className="adm-mini-select"
                            value={o.status}
                            aria-label={`Order ${o.id} status`}
                            onChange={(e) =>
                              updateOrderStatus(o.id, e.target.value)
                            }
                          >
                            <option value="Processing">Processing</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Return Requested">
                              Return Requested
                            </option>
                            <option value="Returned">Returned</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Collapsible Rows: Orders */}
              <div className="adm-mcard-list">
                {filteredOrders.map((o) => {
                  const rowKey = `ord-${o.id}`;
                  const isOpen = !!expandedRows[rowKey];
                  return (
                    <div
                      key={o.id}
                      className={`adm-mcard ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="adm-mcard__head"
                        aria-expanded={isOpen}
                        onClick={() => toggleMobileRow(rowKey)}
                      >
                        <div className="adm-mcard__lead">
                          <div className="adm-mcard__titles">
                            <strong>{o.id}</strong>
                            <span>
                              {o.customerName} &middot; {o.city}
                            </span>
                          </div>
                        </div>
                        <div className="adm-mcard__right">
                          <div className="adm-mcard__price-col">
                            <strong>{formatPKR(o.total)}</strong>
                            <StatusBadge status={o.status} />
                          </div>
                          <span className="adm-mcard__chev" aria-hidden="true">
                            ▾
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="adm-mcard__body">
                          <div className="adm-mcard__grid">
                            <div className="adm-mcard__field">
                              <label>Order Date</label>
                              <span>{o.date}</span>
                            </div>
                            <div className="adm-mcard__field">
                              <label>City / Address</label>
                              <span>
                                {o.address ? `${o.address}, ${o.city}` : o.city}
                              </span>
                            </div>
                            <div className="adm-mcard__field adm-mcard__field--full">
                              <label>Items &amp; Feedback</label>
                              <span>{o.itemsSummary}</span>
                              {o.tradeIn && (
                                <div className="adm-mini-tag">{o.tradeIn}</div>
                              )}
                              {o.review && (
                                <div className="adm-mini-tag">
                                  ★ {o.review.rating}/5:{" "}
                                  {o.review.comment || "Verified rating"}
                                </div>
                              )}
                              {o.returnRequest && (
                                <div className="adm-mini-tag">
                                  Return {o.returnRequest.id}:{" "}
                                  {o.returnRequest.reason}
                                </div>
                              )}
                            </div>
                            <div className="adm-mcard__field adm-mcard__field--full">
                              <label>Update Fulfillment Status</label>
                              <select
                                className="adm-mini-select"
                                value={o.status}
                                onChange={(e) =>
                                  updateOrderStatus(o.id, e.target.value)
                                }
                              >
                                <option value="Processing">Processing</option>
                                <option value="Dispatched">Dispatched</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Return Requested">
                                  Return Requested
                                </option>
                                <option value="Returned">Returned</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>
                          <div className="adm-mcard__actions">
                            <button
                              type="button"
                              className="adm-btn-outline"
                              onClick={() => setSelectedOrder(o)}
                            >
                              View Full Order Details
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ======================== CUSTOMERS ======================== */}
          {activeTab === "customers" && (
            <section className="adm-panel">
              <div className="adm-panel__head">
                <div>
                  <h3>Customers &amp; Samsung Accounts</h3>
                  <p>Active authenticated accounts &amp; loyalty tiers</p>
                </div>
                <SmartLink href="/pk/profile" className="adm-btn-outline">
                  Customer Profile
                </SmartLink>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>City</th>
                      <th>Saved Profile</th>
                      <th>Tier</th>
                      <th>Orders</th>
                      <th>Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allCustomers.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.name}</strong>
                        </td>
                        <td>{c.email}</td>
                        <td>{c.city}</td>
                        <td>
                          <span className="adm-muted">
                            {c.addressCount} addr &middot; {c.paymentCount} pay
                            &middot; {c.promosOn ? "Promos On" : "Promos Off"}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={c.tier} />
                        </td>
                        <td>{c.orders}</td>
                        <td>
                          <strong>{formatPKR(c.spent)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Collapsible Rows: Customers */}
              <div className="adm-mcard-list">
                {allCustomers.map((c) => {
                  const rowKey = `cust-${c.id}`;
                  const isOpen = !!expandedRows[rowKey];
                  const initials = String(c.name || "S")
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() || "")
                    .join("");
                  return (
                    <div
                      key={c.id}
                      className={`adm-mcard ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="adm-mcard__head"
                        aria-expanded={isOpen}
                        onClick={() => toggleMobileRow(rowKey)}
                      >
                        <div className="adm-mcard__lead">
                          <span className="adm-mcard__avatar">{initials}</span>
                          <div className="adm-mcard__titles">
                            <strong>{c.name}</strong>
                            <span>{c.email}</span>
                          </div>
                        </div>
                        <div className="adm-mcard__right">
                          <div className="adm-mcard__price-col">
                            <strong>{formatPKR(c.spent)}</strong>
                            <span
                              className="adm-muted"
                              style={{ fontSize: 11 }}
                            >
                              {c.orders} {c.orders === 1 ? "order" : "orders"}
                            </span>
                          </div>
                          <span className="adm-mcard__chev" aria-hidden="true">
                            ▾
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="adm-mcard__body">
                          <div className="adm-mcard__grid">
                            <div className="adm-mcard__field">
                              <label>City</label>
                              <span>{c.city}</span>
                            </div>
                            <div className="adm-mcard__field">
                              <label>Account Tier</label>
                              <StatusBadge status={c.tier} />
                            </div>
                            <div className="adm-mcard__field adm-mcard__field--full">
                              <label>Saved Profile</label>
                              <span className="adm-muted">
                                {c.addressCount} addr &middot; {c.paymentCount}{" "}
                                pay &middot;{" "}
                                {c.promosOn ? "Promos On" : "Promos Off"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ======================== SUPPORT ======================== */}
          {activeTab === "support" && (
            <section className="adm-panel">
              <div className="adm-panel__head">
                <div>
                  <h3>Support &amp; Repair Desk</h3>
                  <p>
                    Updates sync live with customer Track Your Services lookup
                  </p>
                </div>
                <div className="adm-head-actions">
                  <input
                    type="search"
                    className="adm-inline-search"
                    placeholder="Search ticket ID or customer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <SmartLink href="/pk/support/" className="adm-btn-outline">
                    Support Hub
                  </SmartLink>
                </div>
              </div>

              <div className="adm-pills-row">
                {["All", "Open", "Diagnostics Verified", "Resolved"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      className={`adm-pill-tab ${ticketFilter === st ? "is-active" : ""}`}
                      onClick={() => setTicketFilter(st)}
                    >
                      {st}
                    </button>
                  ),
                )}
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject &amp; Customer</th>
                      <th>Type &amp; Model</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <button
                            type="button"
                            className="adm-price-link"
                            onClick={() => handleOpenTicketModal(t)}
                          >
                            {t.id}
                          </button>
                          <div className="adm-muted">{t.createdAt}</div>
                        </td>
                        <td>
                          <strong>{t.subject}</strong>
                          <div className="adm-muted">
                            {t.customer} &middot; {t.city}
                          </div>
                          {t.reply && (
                            <div className="adm-table-reply-preview">
                              Reply: {t.reply}
                            </div>
                          )}
                        </td>
                        <td>
                          <div>{t.type}</div>
                          <code className="adm-muted">
                            {t.modelCode || "General"}
                          </code>
                        </td>
                        <td>
                          <StatusBadge status={t.status} />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-btn-outline"
                            onClick={() => handleOpenTicketModal(t)}
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Collapsible Rows: Support Tickets */}
              <div className="adm-mcard-list">
                {filteredTickets.map((t) => {
                  const rowKey = `tkt-${t.id}`;
                  const isOpen = !!expandedRows[rowKey];
                  return (
                    <div
                      key={t.id}
                      className={`adm-mcard ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="adm-mcard__head"
                        aria-expanded={isOpen}
                        onClick={() => toggleMobileRow(rowKey)}
                      >
                        <div className="adm-mcard__lead">
                          <div className="adm-mcard__titles">
                            <strong>{t.subject}</strong>
                            <span>
                              {t.id} &middot; {t.customer}
                            </span>
                          </div>
                        </div>
                        <div className="adm-mcard__right">
                          <StatusBadge status={t.status} />
                          <span className="adm-mcard__chev" aria-hidden="true">
                            ▾
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="adm-mcard__body">
                          <div className="adm-mcard__grid">
                            <div className="adm-mcard__field">
                              <label>Created</label>
                              <span>{t.createdAt}</span>
                            </div>
                            <div className="adm-mcard__field">
                              <label>City</label>
                              <span>{t.city}</span>
                            </div>
                            <div className="adm-mcard__field">
                              <label>Type</label>
                              <span>{t.type}</span>
                            </div>
                            <div className="adm-mcard__field">
                              <label>Model Code</label>
                              <code>{t.modelCode || "General"}</code>
                            </div>
                            {t.reply && (
                              <div className="adm-mcard__field adm-mcard__field--full">
                                <label>Latest Reply</label>
                                <div className="adm-table-reply-preview">
                                  {t.reply}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="adm-mcard__actions">
                            <button
                              type="button"
                              className="adm-btn-primary"
                              onClick={() => handleOpenTicketModal(t)}
                            >
                              Manage &amp; Draft AI Reply
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ======================== PROMOTIONS & CMS ======================== */}
          {activeTab === "promotions" && (
            <div className="adm-cms-grid">
              <section className="adm-panel">
                <div className="adm-panel__head">
                  <div>
                    <h3>Basket Vouchers</h3>
                    <p>Active promo codes usable inside /pk/cart</p>
                  </div>
                </div>

                <form className="adm-cms-form" onSubmit={handleCreateVoucher}>
                  <input
                    type="text"
                    placeholder="Code (e.g. GALAXY15)"
                    value={newVoucher.code}
                    onChange={(e) =>
                      setNewVoucher((v) => ({ ...v, code: e.target.value }))
                    }
                  />
                  <select
                    value={newVoucher.type}
                    onChange={(e) =>
                      setNewVoucher((v) => ({ ...v, type: e.target.value }))
                    }
                  >
                    <option value="percent">% Off</option>
                    <option value="flat">Flat PKR</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Value"
                    value={newVoucher.value}
                    onChange={(e) =>
                      setNewVoucher((v) => ({ ...v, value: e.target.value }))
                    }
                  />
                  <button type="submit" className="adm-btn-primary">
                    Add
                  </button>
                </form>

                <div className="adm-stack-list">
                  {vouchers.map((v) => (
                    <div key={v.code} className="adm-list-row">
                      <div>
                        <strong>{v.code}</strong>
                        <span>
                          {v.type === "percent"
                            ? `${v.value}% off`
                            : formatPKR(v.value)}{" "}
                          &middot; {v.desc}
                        </span>
                      </div>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn-outline"
                          onClick={() => toggleVoucher(v.code)}
                        >
                          {v.active ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          className="adm-del-link"
                          onClick={() => removeVoucher(v.code)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="adm-panel">
                <div className="adm-panel__head adm-panel__head--nowrap">
                  <div>
                    <h3>Storefront Banner &amp; Stores</h3>
                    <p>Manage announcement bar and Experience Centers</p>
                  </div>
                  <button
                    type="button"
                    className="adm-btn-outline"
                    onClick={resetAdminStore}
                  >
                    Sync DB
                  </button>
                </div>

                <form className="adm-banner-form" onSubmit={handleSaveBanner}>
                  <label className="adm-check-row">
                    <input
                      type="checkbox"
                      checked={settings.promoBannerEnabled}
                      onChange={(e) =>
                        updateSettings({ promoBannerEnabled: e.target.checked })
                      }
                    />
                    <span>Show Top Announcement Banner</span>
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Enter top store announcement banner text..."
                    value={bannerDraft}
                    onChange={(e) => setBannerDraft(e.target.value)}
                  />
                  <div className="adm-banner-form__foot">
                    <button type="submit" className="adm-btn-primary">
                      Save Announcement
                    </button>
                    {bannerSavedMsg && (
                      <span className="adm-saved-msg">{bannerSavedMsg}</span>
                    )}
                  </div>
                </form>

                <div className="adm-section-label">
                  Authorized Experience Stores
                </div>
                <div className="adm-stack-list">
                  {stores.map((st) => (
                    <div key={st.id} className="adm-list-row">
                      <div>
                        <strong>{st.city}</strong>
                        <span>{st.name}</span>
                      </div>
                      <button
                        type="button"
                        className="adm-stock-btn"
                        onClick={() => toggleStoreActive(st.id)}
                      >
                        <StatusBadge status={st.active ? "Active" : "Paused"} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ======================== WEBSITE SITEMAP & AUDIT ======================== */}
          {activeTab === "pages" && (
            <section className="adm-panel">
              <div className="adm-panel__head">
                <div>
                  <h3>
                    Website Pages &amp; Sitemap ({SITE_ROUTE_INVENTORY.length}{" "}
                    Routes)
                  </h3>
                  <p>
                    100% internal routes · Zero external Samsung.com redirects
                  </p>
                </div>
                <span className="adm-badge is-success">0 External Leaks</span>
              </div>

              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Section</th>
                      <th>Page Title</th>
                      <th>Route</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SITE_ROUTE_INVENTORY.map((page) => (
                      <tr key={page.route}>
                        <td>
                          <strong>{page.section}</strong>
                        </td>
                        <td>{page.name}</td>
                        <td>
                          <code>{page.route}</code>
                        </td>
                        <td>
                          <StatusBadge status={page.status} />
                        </td>
                        <td>
                          <SmartLink
                            href={page.route}
                            className="adm-btn-outline"
                          >
                            Open
                          </SmartLink>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Collapsible Rows: Sitemap Pages */}
              <div className="adm-mcard-list">
                {SITE_ROUTE_INVENTORY.map((page) => {
                  const rowKey = `page-${page.route}`;
                  const isOpen = !!expandedRows[rowKey];
                  return (
                    <div
                      key={page.route}
                      className={`adm-mcard ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="adm-mcard__head"
                        aria-expanded={isOpen}
                        onClick={() => toggleMobileRow(rowKey)}
                      >
                        <div className="adm-mcard__lead">
                          <div className="adm-mcard__titles">
                            <strong>{page.name}</strong>
                            <span>{page.section}</span>
                          </div>
                        </div>
                        <div className="adm-mcard__right">
                          <StatusBadge status={page.status} />
                          <span className="adm-mcard__chev" aria-hidden="true">
                            ▾
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="adm-mcard__body">
                          <div className="adm-mcard__grid">
                            <div className="adm-mcard__field adm-mcard__field--full">
                              <label>Internal Route</label>
                              <code>{page.route}</code>
                            </div>
                          </div>
                          <div className="adm-mcard__actions">
                            <SmartLink
                              href={page.route}
                              className="adm-btn-outline"
                            >
                              Open Page
                            </SmartLink>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {addModalOpen && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Add Product"
          onClick={() => setAddModalOpen(false)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setAddModalOpen(false)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">Add New Product</p>
            <form className="support-modal-form" onSubmit={handleCreateProduct}>
              <input
                type="text"
                required
                placeholder="Product Name"
                value={newProd.name}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, name: e.target.value }))
                }
              />
              <input
                type="text"
                required
                placeholder="Model SKU (e.g. SM-A586BZKDPKD)"
                value={newProd.sku}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, sku: e.target.value }))
                }
              />
              <select
                value={newProd.category}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, category: e.target.value }))
                }
              >
                <option value="smartphones">Smartphones</option>
                <option value="tvs">TVs</option>
                <option value="monitors">Monitors</option>
                <option value="watches">Watches</option>
                <option value="buds">Buds</option>
                <option value="tablets">Tablets</option>
              </select>
              <input
                type="number"
                required
                placeholder="Price (PKR)"
                value={newProd.price}
                onChange={(e) =>
                  setNewProd((p) => ({ ...p, price: e.target.value }))
                }
              />
              <div className="layer-popup__cta-wrap">
                <button type="submit" className="adm-btn-primary">
                  Save Product
                </button>
                <button
                  type="button"
                  className="adm-btn-outline"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.id}`}
          onClick={() => setSelectedOrder(null)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setSelectedOrder(null)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">Order {selectedOrder.id}</p>
            <p className="layer-popup__desc">
              <strong>{selectedOrder.customerName}</strong> (
              {selectedOrder.city}) &middot; {selectedOrder.phone}
            </p>
            <div className="adm-order-summary">
              <p>
                <strong>Items:</strong> {selectedOrder.itemsSummary}
              </p>
              {selectedOrder.customerEmail && (
                <p>
                  <strong>Email:</strong> {selectedOrder.customerEmail}
                </p>
              )}
              {selectedOrder.address && (
                <p>
                  <strong>Delivery Address:</strong> {selectedOrder.address},{" "}
                  {selectedOrder.city}
                </p>
              )}
              <p>
                <strong>Payment:</strong> {selectedOrder.paymentMethod}
              </p>
              {selectedOrder.tradeIn && (
                <p>
                  <strong>Trade-In:</strong> {selectedOrder.tradeIn}
                </p>
              )}
              {selectedOrder.review && (
                <p>
                  <strong>Customer Review:</strong> ★{" "}
                  {selectedOrder.review.rating}/5 —{" "}
                  {selectedOrder.review.comment || "Verified rating"} (
                  {selectedOrder.review.submittedAt})
                </p>
              )}
              {selectedOrder.returnRequest && (
                <p>
                  <strong>
                    Return Request ({selectedOrder.returnRequest.id}):
                  </strong>{" "}
                  {selectedOrder.returnRequest.reason}
                  {selectedOrder.returnRequest.notes
                    ? ` — ${selectedOrder.returnRequest.notes}`
                    : ""}
                </p>
              )}
              <p>
                <strong>Total:</strong> {formatPKR(selectedOrder.total)}
              </p>
            </div>
            <div className="layer-popup__cta-wrap">
              <button
                type="button"
                className="adm-btn-primary"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Support Ticket Reply & Status Modal */}
      {selectedTicket && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Ticket ${selectedTicket.id}`}
          onClick={() => setSelectedTicket(null)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setSelectedTicket(null)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">
              {selectedTicket.id} &middot; {selectedTicket.type}
            </p>
            <p className="layer-popup__desc">
              <strong>{selectedTicket.customer}</strong> ({selectedTicket.email}
              ) &middot; {selectedTicket.city}
            </p>

            <div className="adm-order-summary">
              <p>
                <strong>Subject:</strong> {selectedTicket.subject}
              </p>
              <p>
                <strong>Model SKU:</strong>{" "}
                {selectedTicket.modelCode || "General"}
              </p>
              <p>
                <strong>Customer Message:</strong> {selectedTicket.message}
              </p>
            </div>

            <form
              className="support-modal-form"
              onSubmit={handleSaveTicketModal}
            >
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <select
                  style={{ flex: 1 }}
                  value={ticketStatusDraft}
                  onChange={(e) => setTicketStatusDraft(e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="Diagnostics Verified">
                    Diagnostics Verified
                  </option>
                  <option value="Resolved">Resolved</option>
                </select>
                {isGeminiConfigured && (
                  <button
                    type="button"
                    className="adm-btn-outline"
                    disabled={draftingAiReply}
                    onClick={handleDraftAiReply}
                    style={{
                      whiteSpace: "nowrap",
                      borderColor: "#1428a0",
                      color: "#1428a0",
                      fontWeight: 700,
                    }}
                  >
                    {draftingAiReply
                      ? "Drafting AI Reply..."
                      : "Draft AI Reply"}
                  </button>
                )}
              </div>
              <textarea
                rows="4"
                placeholder="Write official Samsung Support response..."
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
              />
              <div className="layer-popup__cta-wrap">
                <button type="submit" className="adm-btn-primary">
                  Save &amp; Update Ticket
                </button>
                <button
                  type="button"
                  className="adm-btn-outline"
                  onClick={() => setSelectedTicket(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminAiCopilot />
    </div>
  );
}
