import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import { useAuth } from "../context/AuthContext";
import { useAdmin } from "../context/AdminContext";
import { formatPKR } from "../context/CartContext";
import { CloseIcon } from "../components/Icons";

const PK_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
];

const PAYMENT_OPTIONS = [
  {
    value: "Credit / Debit Card",
    label: "Credit / Debit Card (Visa / Mastercard)",
  },
  { value: "Cash on Delivery", label: "Cash on Delivery" },
  { value: "Easypaisa / JazzCash", label: "Easypaisa / JazzCash" },
  { value: "0% Markup Bank Installment", label: "0% Markup Bank Installment" },
];

const RETURN_REASONS = [
  "Item arrived damaged or defective",
  "Received wrong model or color",
  "Missing accessory or inbox item",
  "Changed my mind (sealed box within 7 days)",
  "Other reason",
];

const TRACKING_STEPS = [
  "Order Placed",
  "Processing",
  "Dispatched",
  "Delivered",
];

const EMPTY_ADDR = {
  label: "Home",
  fullName: "",
  phone: "",
  city: "Lahore",
  street: "",
  postalCode: "",
  isDefault: false,
};

const EMPTY_PM = {
  type: "Credit / Debit Card",
  label: "Visa Card",
  detail: "",
  expiry: "",
  holderName: "",
  isDefault: false,
};

function statusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("deliver") || s.includes("complet")) return "is-delivered";
  if (s.includes("dispatch") || s.includes("ship")) return "is-dispatched";
  if (s.includes("return")) return "is-return";
  if (s.includes("cancel")) return "is-cancelled";
  return "is-processing";
}

function getTrackingStepIndex(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("deliver") || s.includes("complet") || s.includes("return"))
    return 3;
  if (s.includes("dispatch") || s.includes("ship")) return 2;
  if (s.includes("process")) return 1;
  return 0;
}

export default function ProfilePage({ initialTab = "orders" }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    user,
    defaultAddress,
    signOut,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    updateEmailPreferences,
    deleteAccount,
  } = useAuth();
  const { orders, submitOrderReview, requestOrderReturn } = useAdmin();

  const tabFromUrl = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(tabFromUrl || initialTab);

  useEffect(() => {
    if (
      tabFromUrl &&
      ["orders", "addresses", "payments", "profile"].includes(tabFromUrl)
    ) {
      setActiveTab(tabFromUrl);
    } else if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [tabFromUrl, initialTab]);

  const handleTabSwitch = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  // Profile form state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [profilePayment, setProfilePayment] = useState(
    user?.defaultPayment || "Credit / Debit Card",
  );
  const [profileSavedMsg, setProfileSavedMsg] = useState("");
  const [emailSavedMsg, setEmailSavedMsg] = useState("");

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfilePhone(user.phone || "");
      setProfilePayment(user.defaultPayment || "Credit / Debit Card");
    }
  }, [user]);

  // Address form state
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrDraft, setAddrDraft] = useState(EMPTY_ADDR);

  // Payment method form state
  const [pmFormOpen, setPmFormOpen] = useState(false);
  const [pmDraft, setPmDraft] = useState(EMPTY_PM);

  // Order tracking / review / return states
  const [expandedTrackingId, setExpandedTrackingId] = useState(null);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [returnOrder, setReturnOrder] = useState(null);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnNotes, setReturnNotes] = useState("");

  // Account deletion confirmation modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Freeze background scroll when any modal is open
  useEffect(() => {
    if (!reviewOrder && !returnOrder && !deleteModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [reviewOrder, returnOrder, deleteModalOpen]);

  const openNewAddressForm = () => {
    setEditingAddrId(null);
    setAddrDraft({
      ...EMPTY_ADDR,
      fullName: user?.name || "",
      phone: user?.phone || "",
      isDefault: !user?.addresses?.length,
    });
    setAddrFormOpen(true);
  };

  const openEditAddressForm = (addr) => {
    setEditingAddrId(addr.id);
    setAddrDraft({
      label: addr.label || "Home",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      city: addr.city || "Lahore",
      street: addr.street || "",
      postalCode: addr.postalCode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setAddrFormOpen(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addrDraft.street.trim() || !addrDraft.fullName.trim()) return;
    const payload = {
      ...addrDraft,
      fullName: addrDraft.fullName.trim(),
      phone: addrDraft.phone.trim(),
      street: addrDraft.street.trim(),
      postalCode: addrDraft.postalCode.trim(),
    };
    if (editingAddrId) updateAddress(editingAddrId, payload);
    else addAddress(payload);
    setAddrFormOpen(false);
    setEditingAddrId(null);
  };

  const handleSavePaymentMethod = (e) => {
    e.preventDefault();
    let formattedDetail = pmDraft.detail.trim();
    if (pmDraft.type === "Credit / Debit Card") {
      const digits = formattedDetail.replace(/\D/g, "");
      const last4 = digits.slice(-4) || "4242";
      formattedDetail = `•••• •••• •••• ${last4}`;
    }
    addPaymentMethod({
      type: pmDraft.type,
      label: pmDraft.label.trim() || pmDraft.type,
      detail: formattedDetail || pmDraft.type,
      expiry:
        pmDraft.type === "Credit / Debit Card" ? pmDraft.expiry.trim() : "",
      holderName: pmDraft.holderName.trim() || user?.name || "",
      isDefault: pmDraft.isDefault,
    });
    setPmFormOpen(false);
    setPmDraft({ ...EMPTY_PM, holderName: user?.name || "" });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      name: profileName.trim() || user.name,
      phone: profilePhone.trim(),
      defaultPayment: profilePayment,
    });
    setProfileSavedMsg(
      "Profile details saved! Checkout will auto-fill these preferences.",
    );
    setTimeout(() => setProfileSavedMsg(""), 3500);
  };

  const handleToggleEmailPref = (key) => {
    updateEmailPreferences({ [key]: !user.emailPreferences?.[key] });
    setEmailSavedMsg("Email & notification preferences updated.");
    setTimeout(() => setEmailSavedMsg(""), 2500);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    submitOrderReview(reviewOrder.id, {
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewOrder(null);
    setReviewRating(5);
    setReviewComment("");
  };

  const handleSubmitReturn = (e) => {
    e.preventDefault();
    if (!returnOrder) return;
    requestOrderReturn(returnOrder.id, {
      reason: returnReason,
      notes: returnNotes,
      customerName: user?.name,
      customerEmail: user?.email,
      city: returnOrder.city,
    });
    setReturnOrder(null);
    setReturnReason(RETURN_REASONS[0]);
    setReturnNotes("");
  };

  const handleConfirmDeleteAccount = (e) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") return;
    deleteAccount();
    setDeleteModalOpen(false);
    navigate("/");
  };

  // Match orders belonging to this signed-in user (by email or exact name)
  const myOrders = useMemo(() => {
    if (!user) return [];
    const userEmail = (user.email || "").toLowerCase();
    const userName = (user.name || "").trim().toLowerCase();
    return (orders || []).filter((ord) => {
      const ordEmail = String(ord.customerEmail || "").toLowerCase();
      const ordName = String(ord.customerName || "")
        .trim()
        .toLowerCase();
      if (ordEmail && userEmail && ordEmail === userEmail) return true;
      if (userName && ordName && ordName === userName) return true;
      return false;
    });
  }, [orders, user]);

  const initials = useMemo(() => {
    if (!user?.name) return "S";
    return user.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");
  }, [user]);

  if (!user) {
    return (
      <main id="content" className="inner-page profile-page" role="main">
        <nav className="pk-breadcrumb" aria-label="Breadcrumb">
          <div className="pk-container">
            <SmartLink href="/">Home</SmartLink>
            <span>/</span>
            <span className="is-current">My Profile</span>
          </div>
        </nav>

        <section className="profile-section">
          <div className="pk-container">
            <div className="profile-guest-card">
              <span className="profile-guest-card__eyebrow">
                SAMSUNG ACCOUNT
              </span>
              <h1>
                Sign in to view your Profile, Orders &amp; Saved Addresses
              </h1>
              <p>
                Track your Samsung Pakistan deliveries in real time, manage
                saved shipping addresses &amp; payment methods, write product
                reviews, and request returns.
              </p>
              <div className="profile-guest-card__actions">
                <button
                  type="button"
                  className="cta cta--contained cta--blue"
                  onClick={() => navigate("/pk/signin")}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="cta cta--outlined cta--black"
                  onClick={() => navigate("/pk/signup")}
                >
                  Create Samsung Account
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="content" className="inner-page profile-page" role="main">
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <span className="is-current">My Profile</span>
        </div>
      </nav>

      <section className="profile-section">
        <div className="pk-container">
          {/* Top Account Header */}
          <div className="profile-hero">
            <div className="profile-hero__identity">
              <div className="profile-avatar" aria-hidden="true">
                {initials}
              </div>
              <div>
                <span className="profile-hero__provider">
                  {user.provider || "Samsung Account"}
                </span>
                <h1 className="profile-hero__name">{user.name}</h1>
                <p className="profile-hero__email">
                  <span>{user.email}</span>
                  {user.phone ? (
                    <span
                      style={{ whiteSpace: "nowrap" }}
                    >{` · ${user.phone}`}</span>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="profile-hero__stats">
              <div className="profile-stat">
                <strong>{myOrders.length}</strong>
                <span>Orders</span>
              </div>
              <div className="profile-stat">
                <strong>{user.addresses.length}</strong>
                <span>Addresses</span>
              </div>
              <div className="profile-stat">
                <strong>{user.paymentMethods.length}</strong>
                <span>Cards / Wallets</span>
              </div>
              <button
                type="button"
                className="cta cta--outlined cta--black cta--sm"
                onClick={() => {
                  signOut();
                  navigate("/");
                }}
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div
            className="profile-tabs"
            role="tablist"
            aria-label="Profile Sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "orders"}
              className={`profile-tab ${activeTab === "orders" ? "is-active" : ""}`}
              onClick={() => handleTabSwitch("orders")}
            >
              My Orders ({myOrders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "addresses"}
              className={`profile-tab ${activeTab === "addresses" ? "is-active" : ""}`}
              onClick={() => handleTabSwitch("addresses")}
            >
              Saved Addresses ({user.addresses.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "payments"}
              className={`profile-tab ${activeTab === "payments" ? "is-active" : ""}`}
              onClick={() => handleTabSwitch("payments")}
            >
              Payment Methods ({user.paymentMethods.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "profile"}
              className={`profile-tab ${activeTab === "profile" ? "is-active" : ""}`}
              onClick={() => handleTabSwitch("profile")}
            >
              Settings &amp; Privacy
            </button>
          </div>

          {/* TAB 1: MY ORDERS (TRACKING, STATUS, REVIEW, RETURN) */}
          {activeTab === "orders" && (
            <div key="orders" className="profile-panel adm-tab-fade">
              <div className="profile-panel__header">
                <div>
                  <h2>My Orders &amp; Tracking</h2>
                  <p>
                    Track live delivery status, review your Samsung devices, or
                    request a 7-day return.
                  </p>
                </div>
                <SmartLink
                  href="/pk/offer/"
                  className="cta cta--outlined cta--black cta--sm"
                >
                  Shop Offers
                </SmartLink>
              </div>

              {myOrders.length === 0 ? (
                <div className="profile-empty">
                  <h3>No orders placed yet</h3>
                  <p>
                    Orders you place while signed in as{" "}
                    <strong>{user.email}</strong> will appear here automatically
                    with live delivery tracking.
                  </p>
                  <div className="profile-empty__actions">
                    <SmartLink
                      href="/pk/offer/"
                      className="cta cta--contained cta--blue"
                    >
                      Explore Samsung Offers
                    </SmartLink>
                    <SmartLink
                      href="/pk/cart"
                      className="cta cta--outlined cta--black"
                    >
                      Go to Shopping Basket
                    </SmartLink>
                  </div>
                </div>
              ) : (
                <div className="profile-orders-list">
                  {myOrders.map((ord) => {
                    const isTrackingOpen = expandedTrackingId === ord.id;
                    const stepIdx = getTrackingStepIndex(ord.status);
                    const isCancelled = String(ord.status || "")
                      .toLowerCase()
                      .includes("cancel");
                    const trackingCode = `TCS-PK-${String(ord.id).replace(/\D/g, "") || "840100"}`;

                    return (
                      <article key={ord.id} className="profile-order-card">
                        <div className="profile-order-card__top">
                          <div>
                            <span className="profile-order-card__id">
                              {ord.id}
                            </span>
                            <span className="profile-order-card__date">
                              Placed on {ord.date}
                            </span>
                          </div>
                          <span
                            className={`profile-status-pill ${statusClass(ord.status)}`}
                          >
                            {ord.status || "Processing"}
                          </span>
                        </div>

                        <div className="profile-order-card__body">
                          <p className="profile-order-card__items">
                            {ord.itemsSummary}
                          </p>
                          <div className="profile-order-card__meta">
                            <span>
                              <strong>Deliver to:</strong>{" "}
                              {ord.address
                                ? `${ord.address}, ${ord.city}`
                                : ord.city}
                            </span>
                            <span>
                              <strong>Payment:</strong> {ord.paymentMethod}
                            </span>
                            {ord.tradeIn && (
                              <span>
                                <strong>Trade-In:</strong> {ord.tradeIn}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Verified Review Display */}
                        {ord.review && (
                          <div className="profile-order-review-box">
                            <span
                              className="profile-order-stars"
                              aria-label={`${ord.review.rating} out of 5 stars`}
                            >
                              {"★".repeat(ord.review.rating)}
                              {"☆".repeat(5 - ord.review.rating)}
                            </span>
                            <span className="profile-order-review-text">
                              {ord.review.comment ||
                                "Verified purchase rating submitted."}
                            </span>
                            <span className="profile-order-review-date">
                              Reviewed {ord.review.submittedAt}
                            </span>
                          </div>
                        )}

                        {/* Return Request Banner */}
                        {ord.returnRequest && (
                          <div className="profile-order-return-box">
                            <strong>
                              Return Ticket {ord.returnRequest.id}:
                            </strong>{" "}
                            {ord.returnRequest.reason}
                            {ord.returnRequest.notes
                              ? ` — "${ord.returnRequest.notes}"`
                              : ""}
                          </div>
                        )}

                        {/* Expandable Live Order Tracking Stepper */}
                        {isTrackingOpen && (
                          <div className="profile-tracking-box">
                            <div className="profile-tracking-box__head">
                              <span>
                                Courier:{" "}
                                <strong>Samsung Official / TCS Express</strong>
                              </span>
                              <span>
                                Tracking #: <strong>{trackingCode}</strong>
                              </span>
                            </div>

                            {isCancelled ? (
                              <p className="profile-tracking-cancelled">
                                This order was cancelled and will not be
                                dispatched.
                              </p>
                            ) : (
                              <ol className="profile-stepper">
                                {TRACKING_STEPS.map((label, idx) => (
                                  <li
                                    key={label}
                                    className={`profile-stepper__step ${
                                      idx <= stepIdx ? "is-done" : ""
                                    } ${idx === stepIdx ? "is-current" : ""}`}
                                  >
                                    <span className="profile-stepper__dot">
                                      {idx + 1}
                                    </span>
                                    <span className="profile-stepper__label">
                                      {label}
                                    </span>
                                  </li>
                                ))}
                              </ol>
                            )}
                          </div>
                        )}

                        <div className="profile-order-card__footer">
                          <div className="profile-order-actions">
                            <button
                              type="button"
                              className="profile-action-chip"
                              onClick={() =>
                                setExpandedTrackingId(
                                  isTrackingOpen ? null : ord.id,
                                )
                              }
                            >
                              {isTrackingOpen ? "Hide Tracking" : "Track Order"}
                            </button>

                            {!isCancelled && (
                              <button
                                type="button"
                                className="profile-action-chip"
                                onClick={() => {
                                  setReviewOrder(ord);
                                  setReviewRating(ord.review?.rating || 5);
                                  setReviewComment(ord.review?.comment || "");
                                }}
                              >
                                {ord.review ? "Edit Review" : "Write Review"}
                              </button>
                            )}

                            {!isCancelled && !ord.returnRequest && (
                              <button
                                type="button"
                                className="profile-action-chip is-warn"
                                onClick={() => {
                                  setReturnOrder(ord);
                                  setReturnReason(RETURN_REASONS[0]);
                                  setReturnNotes("");
                                }}
                              >
                                Request Return
                              </button>
                            )}
                          </div>

                          <div className="profile-order-card__total">
                            <span>Total Paid</span>
                            <strong>{formatPKR(ord.total)}</strong>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SAVED ADDRESSES */}
          {activeTab === "addresses" && (
            <div key="addresses" className="profile-panel adm-tab-fade">
              <div className="profile-panel__header">
                <div>
                  <h2>Saved Delivery Addresses</h2>
                  <p>
                    Your default address automatically fills in during Express
                    Checkout so you never have to type it again.
                  </p>
                </div>
                {!addrFormOpen && (
                  <button
                    type="button"
                    className="cta cta--contained cta--blue cta--sm"
                    onClick={openNewAddressForm}
                  >
                    + Add New Address
                  </button>
                )}
              </div>

              {addrFormOpen && (
                <form
                  className="profile-addr-form"
                  onSubmit={handleSaveAddress}
                >
                  <h3>
                    {editingAddrId
                      ? "Edit Delivery Address"
                      : "Add New Delivery Address"}
                  </h3>
                  <div className="profile-form-grid">
                    <label>
                      Address Label
                      <select
                        value={addrDraft.label}
                        onChange={(e) =>
                          setAddrDraft({ ...addrDraft, label: e.target.value })
                        }
                      >
                        <option value="Home">Home</option>
                        <option value="Office">Office</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                    <label>
                      Recipient Full Name
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ahmad Khan"
                        value={addrDraft.fullName}
                        onChange={(e) =>
                          setAddrDraft({
                            ...addrDraft,
                            fullName: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Mobile Number
                      <input
                        type="tel"
                        required
                        placeholder="03XX-XXXXXXX"
                        value={addrDraft.phone}
                        onChange={(e) =>
                          setAddrDraft({ ...addrDraft, phone: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      City
                      <select
                        value={addrDraft.city}
                        onChange={(e) =>
                          setAddrDraft({ ...addrDraft, city: e.target.value })
                        }
                      >
                        {PK_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="is-full">
                      Complete Street Address (House / Street / Sector / Area)
                      <input
                        type="text"
                        required
                        placeholder="e.g. House 14-B, Street 7, DHA Phase 5"
                        value={addrDraft.street}
                        onChange={(e) =>
                          setAddrDraft({ ...addrDraft, street: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Postal Code (Optional)
                      <input
                        type="text"
                        placeholder="e.g. 54792"
                        value={addrDraft.postalCode}
                        onChange={(e) =>
                          setAddrDraft({
                            ...addrDraft,
                            postalCode: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={addrDraft.isDefault}
                        onChange={(e) =>
                          setAddrDraft({
                            ...addrDraft,
                            isDefault: e.target.checked,
                          })
                        }
                      />
                      <span>Set as my default checkout address</span>
                    </label>
                  </div>
                  <div className="profile-form-actions">
                    <button
                      type="button"
                      className="cta cta--outlined cta--black cta--sm"
                      onClick={() => {
                        setAddrFormOpen(false);
                        setEditingAddrId(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="cta cta--contained cta--blue cta--sm"
                    >
                      {editingAddrId ? "Update Address" : "Save Address"}
                    </button>
                  </div>
                </form>
              )}

              {user.addresses.length === 0 && !addrFormOpen ? (
                <div className="profile-empty">
                  <h3>No saved addresses yet</h3>
                  <p>
                    Add your home or office address once and Samsung Express
                    Checkout will fill it automatically on every order.
                  </p>
                  <button
                    type="button"
                    className="cta cta--contained cta--blue"
                    onClick={openNewAddressForm}
                  >
                    + Add Your First Address
                  </button>
                </div>
              ) : (
                <div className="profile-addr-grid">
                  {user.addresses.map((addr) => (
                    <article
                      key={addr.id}
                      className={`profile-addr-card ${addr.isDefault ? "is-default" : ""}`}
                    >
                      <div className="profile-addr-card__top">
                        <span className="profile-addr-card__label">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="profile-addr-card__default">
                            Default
                          </span>
                        )}
                      </div>
                      <h3>{addr.fullName}</h3>
                      <p className="profile-addr-card__street">{addr.street}</p>
                      <p className="profile-addr-card__city">
                        {addr.city}
                        {addr.postalCode ? ` — ${addr.postalCode}` : ""}
                      </p>
                      <p className="profile-addr-card__phone">{addr.phone}</p>

                      <div className="profile-addr-card__actions">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            className="profile-link-btn"
                            onClick={() => setDefaultAddress(addr.id)}
                          >
                            Set as Default
                          </button>
                        )}
                        <button
                          type="button"
                          className="profile-link-btn"
                          onClick={() => openEditAddressForm(addr)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="profile-link-btn is-danger"
                          onClick={() => deleteAddress(addr.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED PAYMENT METHODS */}
          {activeTab === "payments" && (
            <div key="payments" className="profile-panel adm-tab-fade">
              <div className="profile-panel__header">
                <div>
                  <h2>Saved Payment Methods</h2>
                  <p>
                    Manage your saved cards, mobile wallets, and installment
                    preferences for faster checkout.
                  </p>
                </div>
                {!pmFormOpen && (
                  <button
                    type="button"
                    className="cta cta--contained cta--blue cta--sm"
                    onClick={() => {
                      setPmDraft({
                        ...EMPTY_PM,
                        holderName: user?.name || "",
                        isDefault: user.paymentMethods.length === 0,
                      });
                      setPmFormOpen(true);
                    }}
                  >
                    + Add Payment Method
                  </button>
                )}
              </div>

              {pmFormOpen && (
                <form
                  className="profile-addr-form"
                  onSubmit={handleSavePaymentMethod}
                >
                  <h3>Add Payment Method</h3>
                  <div className="profile-form-grid">
                    <label>
                      Payment Type
                      <select
                        value={pmDraft.type}
                        onChange={(e) =>
                          setPmDraft({
                            ...pmDraft,
                            type: e.target.value,
                            label:
                              e.target.value === "Credit / Debit Card"
                                ? "Visa / Mastercard"
                                : e.target.value,
                            detail: "",
                          })
                        }
                      >
                        {PAYMENT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Label / Bank Name
                      <input
                        type="text"
                        required
                        placeholder={
                          pmDraft.type === "Credit / Debit Card"
                            ? "e.g. HBL Visa Platinum"
                            : pmDraft.type === "Easypaisa / JazzCash"
                              ? "e.g. My JazzCash Wallet"
                              : "e.g. Bank Alfalah 0% EMI"
                        }
                        value={pmDraft.label}
                        onChange={(e) =>
                          setPmDraft({ ...pmDraft, label: e.target.value })
                        }
                      />
                    </label>

                    {pmDraft.type !== "Cash on Delivery" && (
                      <label>
                        {pmDraft.type === "Credit / Debit Card"
                          ? "Card Number (only last 4 digits stored)"
                          : pmDraft.type === "Easypaisa / JazzCash"
                            ? "Wallet Mobile Number"
                            : "Account / Card Last 4 Digits"}
                        <input
                          type="text"
                          required
                          placeholder={
                            pmDraft.type === "Easypaisa / JazzCash"
                              ? "03XX-XXXXXXX"
                              : "XXXX XXXX XXXX 4242"
                          }
                          value={pmDraft.detail}
                          onChange={(e) =>
                            setPmDraft({ ...pmDraft, detail: e.target.value })
                          }
                        />
                      </label>
                    )}

                    {pmDraft.type === "Credit / Debit Card" && (
                      <label>
                        Expiry Date (MM/YY)
                        <input
                          type="text"
                          required
                          placeholder="08/29"
                          value={pmDraft.expiry}
                          onChange={(e) =>
                            setPmDraft({ ...pmDraft, expiry: e.target.value })
                          }
                        />
                      </label>
                    )}

                    <label>
                      Account / Cardholder Name
                      <input
                        type="text"
                        required
                        value={pmDraft.holderName}
                        onChange={(e) =>
                          setPmDraft({ ...pmDraft, holderName: e.target.value })
                        }
                      />
                    </label>

                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={pmDraft.isDefault}
                        onChange={(e) =>
                          setPmDraft({
                            ...pmDraft,
                            isDefault: e.target.checked,
                          })
                        }
                      />
                      <span>Set as my default checkout payment</span>
                    </label>
                  </div>

                  <div className="profile-form-actions">
                    <button
                      type="button"
                      className="cta cta--outlined cta--black cta--sm"
                      onClick={() => setPmFormOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="cta cta--contained cta--blue cta--sm"
                    >
                      Save Payment Method
                    </button>
                  </div>
                </form>
              )}

              {user.paymentMethods.length === 0 && !pmFormOpen ? (
                <div className="profile-empty">
                  <h3>No saved payment methods</h3>
                  <p>
                    Save a card, JazzCash / Easypaisa wallet, or preferred
                    installment bank for seamless 1-click checkout.
                  </p>
                  <button
                    type="button"
                    className="cta cta--contained cta--blue"
                    onClick={() => {
                      setPmDraft({
                        ...EMPTY_PM,
                        holderName: user?.name || "",
                        isDefault: true,
                      });
                      setPmFormOpen(true);
                    }}
                  >
                    + Add Payment Method
                  </button>
                </div>
              ) : (
                <div className="profile-addr-grid">
                  {user.paymentMethods.map((pm) => (
                    <article
                      key={pm.id}
                      className={`profile-addr-card ${pm.isDefault ? "is-default" : ""}`}
                    >
                      <div className="profile-addr-card__top">
                        <span className="profile-addr-card__label">
                          {pm.type}
                        </span>
                        {pm.isDefault && (
                          <span className="profile-addr-card__default">
                            Default
                          </span>
                        )}
                      </div>
                      <h3>{pm.label}</h3>
                      <p className="profile-addr-card__street">{pm.detail}</p>
                      <p className="profile-addr-card__city">
                        {pm.holderName}
                        {pm.expiry ? ` · Exp ${pm.expiry}` : ""}
                      </p>

                      <div className="profile-addr-card__actions">
                        {!pm.isDefault && (
                          <button
                            type="button"
                            className="profile-link-btn"
                            onClick={() => setDefaultPaymentMethod(pm.id)}
                          >
                            Set as Default
                          </button>
                        )}
                        <button
                          type="button"
                          className="profile-link-btn is-danger"
                          onClick={() => deletePaymentMethod(pm.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SETTINGS, EMAIL PREFERENCES & ACCOUNT DELETION */}
          {activeTab === "profile" && (
            <div key="profile" className="profile-panel adm-tab-fade">
              <div className="profile-panel__header">
                <div>
                  <h2>Personal Details &amp; Settings</h2>
                  <p>
                    Manage your contact info, email communication preferences,
                    and account privacy.
                  </p>
                </div>
              </div>

              <form
                className="profile-details-form"
                onSubmit={handleSaveProfile}
              >
                <h3>Personal Information</h3>
                <div className="profile-form-grid">
                  <label>
                    Full Name
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                    />
                  </label>
                  <label>
                    Samsung Account Email
                    <input type="email" value={user.email} disabled />
                  </label>
                  <label>
                    Mobile Number
                    <input
                      type="tel"
                      placeholder="03XX-XXXXXXX"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                    />
                  </label>
                  <label>
                    Preferred Payment Method
                    <select
                      value={profilePayment}
                      onChange={(e) => setProfilePayment(e.target.value)}
                    >
                      {PAYMENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {profileSavedMsg && (
                  <p className="profile-saved-msg">{profileSavedMsg}</p>
                )}

                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="cta cta--contained cta--blue"
                  >
                    Save Changes
                  </button>
                </div>
              </form>

              {/* Email & Notification Preferences */}
              <div className="profile-prefs-box">
                <h3>Email &amp; Notification Preferences</h3>

                <div className="profile-toggle-list">
                  <label className="profile-toggle-row">
                    <strong>Order &amp; Delivery Updates</strong>
                    <input
                      type="checkbox"
                      checked={Boolean(user.emailPreferences?.orderUpdates)}
                      onChange={() => handleToggleEmailPref("orderUpdates")}
                    />
                  </label>

                  <label className="profile-toggle-row">
                    <strong>Samsung Offers &amp; Promo Vouchers</strong>
                    <input
                      type="checkbox"
                      checked={Boolean(user.emailPreferences?.promotions)}
                      onChange={() => handleToggleEmailPref("promotions")}
                    />
                  </label>

                  <label className="profile-toggle-row">
                    <strong>New Galaxy Launches &amp; Galaxy AI News</strong>
                    <input
                      type="checkbox"
                      checked={Boolean(user.emailPreferences?.productLaunches)}
                      onChange={() => handleToggleEmailPref("productLaunches")}
                    />
                  </label>

                  <label className="profile-toggle-row">
                    <strong>Account Security &amp; Sign-In Alerts</strong>
                    <input
                      type="checkbox"
                      checked={Boolean(user.emailPreferences?.securityAlerts)}
                      onChange={() => handleToggleEmailPref("securityAlerts")}
                    />
                  </label>
                </div>

                {emailSavedMsg && (
                  <p className="profile-saved-msg">{emailSavedMsg}</p>
                )}
              </div>

              {/* Danger Zone: Account Deletion */}
              <div className="profile-danger-box">
                <div>
                  <h3>Delete Samsung Account</h3>
                  <p>
                    Permanently remove your profile, saved delivery addresses,
                    payment methods, and notification preferences from this
                    device.
                  </p>
                </div>
                <button
                  type="button"
                  className="profile-danger-btn"
                  onClick={() => {
                    setDeleteConfirmText("");
                    setDeleteModalOpen(true);
                  }}
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ORDER REVIEW MODAL */}
      {reviewOrder &&
        createPortal(
          <div
            className="cart-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Write Review"
          >
            <div className="cart-modal__backdrop" />
            <div className="cart-modal__dialog">
              <div className="cart-modal__header">
                <h2>Review Order {reviewOrder.id}</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setReviewOrder(null)}
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <form
                className="cart-modal__body cart-checkout-form"
                onSubmit={handleSubmitReview}
              >
                <p className="profile-modal-sub">{reviewOrder.itemsSummary}</p>
                <div
                  className="profile-star-picker"
                  role="radiogroup"
                  aria-label="Star Rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`profile-star-btn ${star <= reviewRating ? "is-filled" : ""}`}
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="profile-star-label">{reviewRating} / 5</span>
                </div>
                <label>
                  Your Review
                  <textarea
                    rows={4}
                    required
                    placeholder="Share your experience with the product quality, camera, delivery, or packaging..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                </label>
                <div className="cart-checkout-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setReviewOrder(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cta cta--contained cta--blue"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* RETURN REQUEST MODAL */}
      {returnOrder &&
        createPortal(
          <div
            className="cart-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Request Return"
          >
            <div className="cart-modal__backdrop" />
            <div className="cart-modal__dialog">
              <div className="cart-modal__header">
                <h2>Request Return — {returnOrder.id}</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setReturnOrder(null)}
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <form
                className="cart-modal__body cart-checkout-form"
                onSubmit={handleSubmitReturn}
              >
                <p className="profile-modal-sub">
                  {returnOrder.itemsSummary} · Free courier pickup within 7 days
                  of delivery.
                </p>
                <label>
                  Reason for Return
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                  >
                    {RETURN_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Additional Details (Optional)
                  <textarea
                    rows={3}
                    placeholder="Tell our support team any details about the issue or preferred pickup time..."
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                  />
                </label>
                <div className="cart-checkout-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setReturnOrder(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cta cta--contained cta--blue"
                  >
                    Submit Return Request
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* ACCOUNT DELETION CONFIRMATION MODAL */}
      {deleteModalOpen &&
        createPortal(
          <div
            className="cart-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Delete Account"
          >
            <div className="cart-modal__backdrop" />
            <div className="cart-modal__dialog">
              <div className="cart-modal__header">
                <h2>Confirm Account Deletion</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setDeleteModalOpen(false)}
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <form
                className="cart-modal__body cart-checkout-form"
                onSubmit={handleConfirmDeleteAccount}
              >
                <p className="profile-modal-sub">
                  This will permanently remove <strong>{user.email}</strong>{" "}
                  along with all saved addresses, payment methods, and
                  notification preferences. Type <strong>DELETE</strong> below
                  to confirm.
                </p>
                <label>
                  Type DELETE to confirm
                  <input
                    type="text"
                    required
                    placeholder="DELETE"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                  />
                </label>
                <div className="cart-checkout-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setDeleteModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="profile-danger-btn"
                    disabled={
                      deleteConfirmText.trim().toUpperCase() !== "DELETE"
                    }
                  >
                    Permanently Delete
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
}
