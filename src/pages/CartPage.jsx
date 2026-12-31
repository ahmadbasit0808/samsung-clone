import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import {
  CART_SERVICES,
  CART_PAYMENT_LOGOS,
  SMARTPHONES_NOTIFICATION,
} from "../data/tier1Data";
import { useCart } from "../context/CartContext";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";
import { CloseIcon } from "../components/Icons";

const TRADE_IN_MODELS = [
  {
    id: "s24-ultra",
    label: "Galaxy S24 Ultra (256GB / Good Condition)",
    discount: 115000,
  },
  { id: "s23", label: "Galaxy S23 / S23 FE (Good Condition)", discount: 55000 },
  { id: "a55", label: "Galaxy A55 / A54 5G (Good Condition)", discount: 42000 },
  {
    id: "iphone14",
    label: "Apple iPhone 14 / 15 (Good Condition)",
    discount: 85000,
  },
];

const VOUCHER_HINTS = [
  { code: "SAMSUNG10", desc: "10% off your order" },
  { code: "BLESSED5", desc: "5% Blessed Friday discount" },
  { code: "WELCOME5K", desc: "Rs. 5,000 flat off" },
];

function formatBasketCurrency(amount) {
  const safe = Number(amount || 0);
  return `₨. ${safe.toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    totalCount,
    subtotal,
    tradeIn,
    setTradeIn,
    tradeInDiscount,
    voucher,
    setVoucher,
    voucherDiscount,
    grandTotal,
    updateQty,
    removeItem,
    clearCart,
    resetSampleCart,
  } = useCart();
  const { vouchers, settings, recordOrder } = useAdmin();
  const { user, defaultAddress, addAddress, updateProfile } = useAuth();

  const [showNotif, setShowNotif] = useState(true);
  const [voucherInput, setVoucherInput] = useState(voucher?.code || "");
  const [voucherError, setVoucherError] = useState("");

  const [tradeInModalOpen, setTradeInModalOpen] = useState(false);
  const [selectedTradeId, setSelectedTradeId] = useState(TRADE_IN_MODELS[0].id);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedAddrId, setSelectedAddrId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("Lahore");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Credit / Debit Card");
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);
  const [orderPlacedRef, setOrderPlacedRef] = useState("");
  const [lastOrderCity, setLastOrderCity] = useState("Lahore");
  const [orderSubmitError, setOrderSubmitError] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Auto-fill checkout fields from saved Samsung Profile & default address when modal opens
  useEffect(() => {
    if (!checkoutOpen) return;
    if (defaultAddress) {
      setSelectedAddrId(defaultAddress.id);
      setCustomerName(defaultAddress.fullName || user?.name || "");
      setCustomerPhone(defaultAddress.phone || user?.phone || "");
      setCustomerCity(defaultAddress.city || "Lahore");
      setCustomerAddress(defaultAddress.street || "");
      setSaveAddressToProfile(false);
    } else if (user) {
      setSelectedAddrId("new");
      setCustomerName(user.name || "");
      setCustomerPhone(user.phone || "");
      setCustomerCity("Lahore");
      setCustomerAddress("");
      setSaveAddressToProfile(true);
    }
    if (user?.defaultPayment) {
      setPaymentMethod(user.defaultPayment);
    }
  }, [checkoutOpen, user, defaultAddress]);

  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddrId(addrId);
    if (addrId === "new") {
      setCustomerName(user?.name || "");
      setCustomerPhone(user?.phone || "");
      setCustomerCity("Lahore");
      setCustomerAddress("");
      setSaveAddressToProfile(true);
      return;
    }
    const found = (user?.addresses || []).find((a) => a.id === addrId);
    if (found) {
      setCustomerName(found.fullName || user?.name || "");
      setCustomerPhone(found.phone || user?.phone || "");
      setCustomerCity(found.city || "Lahore");
      setCustomerAddress(found.street || "");
      setSaveAddressToProfile(false);
    }
  };

  // Freeze background page scroll while any basket modal is open
  useEffect(() => {
    if (!checkoutOpen && !tradeInModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [checkoutOpen, tradeInModalOpen]);

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    setVoucherError("");
    if (!code) return;

    const matched = (vouchers || []).find(
      (v) => v.active && v.code.toUpperCase() === code,
    );
    if (matched) {
      setVoucher(matched);
    } else {
      setVoucherError(
        "Invalid or inactive voucher code. Check Admin Console Promotions for active codes.",
      );
    }
  };

  const handleConfirmTradeIn = () => {
    const model =
      TRADE_IN_MODELS.find((m) => m.id === selectedTradeId) ||
      TRADE_IN_MODELS[0];
    setTradeIn({ device: model.label, discount: model.discount });
    setTradeInModalOpen(false);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (isSubmittingOrder) return;
    setIsSubmittingOrder(true);
    setOrderSubmitError("");
    const refId = `PK-SAM-${Math.floor(100000 + Math.random() * 900000)}`;
    const cleanName = customerName.trim() || user?.name || "Online Guest";
    const cleanPhone = customerPhone.trim() || user?.phone || "+92 300 0000000";
    const cleanAddress = customerAddress.trim();

    try {
      await recordOrder({
        id: refId,
        userId: user?.id || null,
        customerName: cleanName,
        customerEmail: user?.email || "",
        phone: cleanPhone,
        city: customerCity,
        address: cleanAddress,
        paymentMethod,
        items,
        itemsSummary:
          items.map((i) => `${i.name} (x${i.qty})`).join(", ") || "Galaxy Device",
        itemCount: totalCount || 1,
        total: grandTotal,
        tradeIn: tradeIn
          ? `${tradeIn.device} (-Rs. ${tradeInDiscount.toLocaleString()})`
          : null,
        status: "Processing",
      });
    } catch (error) {
      setOrderSubmitError(
        error.message || "We could not save your order. Please try again.",
      );
      setIsSubmittingOrder(false);
      return;
    }

    // Save address & phone to profile if user opted in so they don't re-enter next time
    if (user && saveAddressToProfile && cleanAddress) {
      addAddress({
        label: user.addresses.length === 0 ? "Home" : "Delivery",
        fullName: cleanName,
        phone: cleanPhone,
        city: customerCity,
        street: cleanAddress,
        isDefault: user.addresses.length === 0,
      });
    } else if (user && cleanPhone && !user.phone) {
      updateProfile({ phone: cleanPhone });
    }

    setLastOrderCity(customerCity);
    setOrderPlacedRef(refId);
    setCheckoutOpen(false);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    clearCart();
    setIsSubmittingOrder(false);
  };

  return (
    <main id="content" className="inner-page cart-page" role="main">
      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <SmartLink href="/pk/offer/">Shop</SmartLink>
          <span>/</span>
          <span className="is-current">Shopping Basket</span>
        </div>
      </nav>

      <section className="cart-section">
        <div className="pk-container">
          {orderPlacedRef ? (
            <div className="cart-order-success">
              <span className="cart-order-success__badge">Order Confirmed</span>
              <h1>Thank you for shopping with Samsung Pakistan</h1>
              <p>
                Your order reference is <strong>{orderPlacedRef}</strong>.
                Delivery to <strong>{lastOrderCity}</strong> will be dispatched
                with free official courier tracking.
              </p>
              <div className="cart-order-success__actions">
                {user && (
                  <button
                    type="button"
                    className="cta cta--contained cta--blue"
                    onClick={() => {
                      setOrderPlacedRef("");
                      navigate("/pk/orders");
                    }}
                  >
                    View My Orders
                  </button>
                )}
                <button
                  type="button"
                  className="cta cta--contained"
                  onClick={() => {
                    setOrderPlacedRef("");
                    navigate("/pk/smartphones/all-smartphones/");
                  }}
                >
                  Continue Shopping
                </button>
                <button
                  type="button"
                  className="cta cta--outlined cta--black"
                  onClick={() => {
                    setOrderPlacedRef("");
                    navigate("/");
                  }}
                >
                  Back to Home
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty-state">
              <h1>Your shopping basket is empty</h1>
              <p>
                Explore the latest Galaxy AI smartphones, QLED TVs, and home
                appliances on Samsung Pakistan Shop.
              </p>
              <div className="cart-empty-state__actions">
                <SmartLink
                  href="/pk/smartphones/all-smartphones/"
                  className="cta cta--contained"
                >
                  Browse Smartphones
                </SmartLink>
                <SmartLink
                  href="/pk/offer/"
                  className="cta cta--outlined cta--black"
                >
                  View Current Offers
                </SmartLink>
              </div>
            </div>
          ) : (
            <div className="cart-layout">
              {/* Left Column: Basket Items & Trade-In */}
              <div className="cart-items-col">
                <div className="cart-items-header">
                  <h1>
                    Your Shopping Basket{" "}
                    <span>
                      ({totalCount} {totalCount === 1 ? "item" : "items"})
                    </span>
                  </h1>
                  <SmartLink
                    href="/pk/smartphones/all-smartphones/"
                    className="cart-continue-link"
                  >
                    &larr; Continue shopping
                  </SmartLink>
                </div>

                <div className="cart-item-list">
                  {items.map((item) => (
                    <article key={item.sku} className="cart-item-card">
                      <SmartLink
                        href={item.href || "/pk/offer/"}
                        className="cart-item-card__thumb"
                      >
                        <img src={item.img} alt={item.name} />
                      </SmartLink>

                      <div className="cart-item-card__info">
                        <div className="cart-item-card__top">
                          <div>
                            <h2>
                              <SmartLink href={item.href || "/pk/offer/"}>
                                {item.name}
                              </SmartLink>
                            </h2>
                            <p className="cart-item-card__variant">
                              {item.variant}
                            </p>
                            <p className="cart-item-card__sku">{item.sku}</p>
                          </div>

                          <p className="cart-item-card__price">
                            {formatBasketCurrency(item.price * item.qty)}
                          </p>
                        </div>

                        <div className="cart-item-card__meta-row">
                          <span className="cart-stock-badge">
                            {item.inStock === false ? "Backorder" : "In stock"}
                          </span>
                          <span className="cart-delivery-note">
                            Free nationwide delivery
                          </span>
                        </div>

                        <div className="cart-item-card__controls">
                          <div
                            className="cart-qty-stepper"
                            aria-label={`Quantity for ${item.name}`}
                          >
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQty(item.sku, -1)}
                            >
                              &minus;
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQty(item.sku, 1)}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => removeItem(item.sku)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Samsung Trade-In Card */}
                <div className="cart-tradein-box">
                  <img
                    src="/assets/cart/tradein-product-logo_b_nb.png"
                    alt="Samsung Trade-In"
                    className="cart-tradein-box__logo"
                  />
                  <div className="cart-tradein-box__text">
                    <h3>Samsung Trade-In</h3>
                    {tradeIn ? (
                      <p>
                        Applied: <strong>{tradeIn.device}</strong> (&minus;
                        {formatBasketCurrency(tradeInDiscount)})
                      </p>
                    ) : (
                      <p>
                        Trade in your eligible device for an instant discount on
                        your Samsung order.
                      </p>
                    )}
                  </div>
                  <div className="cart-tradein-box__action">
                    {tradeIn ? (
                      <button
                        type="button"
                        className="cta cta--outlined cta--black cta--sm"
                        onClick={() => setTradeIn(null)}
                      >
                        Remove Trade-In
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="cta cta--outlined cta--black cta--sm"
                        onClick={() => setTradeInModalOpen(true)}
                      >
                        Apply Trade-In
                      </button>
                    )}
                  </div>
                </div>

                {/* 5 Official Store Service Guarantees */}
                <div
                  className="cart-services-grid"
                  aria-label="Samsung Official Store Benefits"
                >
                  {CART_SERVICES.map((srv) => (
                    <div key={srv.label} className="cart-service-pill">
                      <img src={srv.icon} alt="" loading="lazy" />
                      <span>{srv.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Sticky Order Summary */}
              <aside className="cart-summary-col" aria-label="Order Summary">
                <div className="cart-summary-card">
                  <h2>Order Summary</h2>

                  {/* Vouchers */}
                  <form
                    className="cart-voucher-form"
                    onSubmit={handleApplyVoucher}
                  >
                    <label htmlFor="voucher-code-input">Vouchers</label>
                    <div className="cart-voucher-input-row">
                      <input
                        id="voucher-code-input"
                        type="text"
                        placeholder="Enter Voucher Code"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="cta cta--outlined cta--black cta--sm"
                      >
                        Apply
                      </button>
                    </div>
                    {voucherError && (
                      <p className="cart-voucher-error">{voucherError}</p>
                    )}
                    {voucher ? (
                      <div className="cart-voucher-applied">
                        <span>
                          Code <strong>{voucher.code}</strong> applied (&minus;
                          {formatBasketCurrency(voucherDiscount)})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setVoucher(null);
                            setVoucherInput("");
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <p className="cart-voucher-hint">
                        Promo codes:{" "}
                        {(vouchers || [])
                          .filter((v) => v.active)
                          .map((v) => v.code)
                          .join(" · ") || "None active"}
                      </p>
                    )}
                  </form>

                  <div className="cart-summary-rows">
                    <div className="cart-summary-row">
                      <span>Original Price</span>
                      <span>{formatBasketCurrency(subtotal)}</span>
                    </div>
                    <div className="cart-summary-row">
                      <span>Delivery</span>
                      <span className="is-free">FREE</span>
                    </div>
                    {tradeInDiscount > 0 && (
                      <div className="cart-summary-row is-discount">
                        <span>Trade-In Savings</span>
                        <span>
                          &minus; {formatBasketCurrency(tradeInDiscount)}
                        </span>
                      </div>
                    )}
                    {voucherDiscount > 0 && (
                      <div className="cart-summary-row is-discount">
                        <span>Voucher ({voucher?.code})</span>
                        <span>
                          &minus; {formatBasketCurrency(voucherDiscount)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="cart-summary-total">
                    <div>
                      <strong>Total</strong>
                      <span>Incl. GST</span>
                    </div>
                    <strong>{formatBasketCurrency(grandTotal)}</strong>
                  </div>

                  <button
                    type="button"
                    className="cta cta--contained cta--blue cart-checkout-btn"
                    onClick={() => setCheckoutOpen(true)}
                  >
                    Continue to checkout
                  </button>

                  {/* Accepted Payment Method Logos */}
                  <div className="cart-payment-logos">
                    <p>Accepted payment options</p>
                    <div className="cart-payment-logos__grid">
                      {CART_PAYMENT_LOGOS.map((pm) => (
                        <img
                          key={pm.name}
                          src={pm.icon}
                          alt={pm.name}
                          title={pm.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Official Helpline */}
                  <div className="cart-helpline">
                    <strong>Need Help?</strong>
                    <p>Call toll-free helpline: 0800 72678 (0800 SAMSU)</p>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Trade-In Selection Modal (portaled to body for true viewport centering) */}
      {tradeInModalOpen &&
        createPortal(
          <div
            className="cart-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Samsung Trade-In"
          >
            <div className="cart-modal__backdrop" />
            <div className="cart-modal__dialog">
              <div className="cart-modal__header">
                <h2>Select Trade-In Device</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setTradeInModalOpen(false)}
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <div className="cart-modal__body">
                <p>
                  Choose your current device for an instant Trade-In valuation:
                </p>
                <div className="cart-tradein-options">
                  {TRADE_IN_MODELS.map((m) => (
                    <label
                      key={m.id}
                      className={`cart-tradein-option ${selectedTradeId === m.id ? "is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="tradein-model"
                        checked={selectedTradeId === m.id}
                        onChange={() => setSelectedTradeId(m.id)}
                      />
                      <span>{m.label}</span>
                      <strong>
                        &minus; {formatBasketCurrency(m.discount)}
                      </strong>
                    </label>
                  ))}
                </div>
                <div className="cart-modal__footer">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setTradeInModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="cta cta--contained cta--blue"
                    onClick={handleConfirmTradeIn}
                  >
                    Apply Trade-In Valuation
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Express Checkout Modal (portaled to body, locked until Place Order or Cancel) */}
      {checkoutOpen &&
        createPortal(
          <div
            className="cart-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Checkout"
          >
            <div className="cart-modal__backdrop" />
            <div className="cart-modal__dialog">
              <div className="cart-modal__header">
                <h2>Samsung Express Checkout</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setCheckoutOpen(false)}
                >
                  <CloseIcon className="icon" />
                </button>
              </div>
              <form
                className="cart-modal__body cart-checkout-form"
                onSubmit={handleSubmitOrder}
              >
                {user && user.addresses.length > 0 && (
                  <label>
                    Saved Delivery Address
                    <select
                      value={selectedAddrId}
                      onChange={(e) => handleSelectSavedAddress(e.target.value)}
                    >
                      {user.addresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.label} — {addr.street}, {addr.city}
                          {addr.isDefault ? " (Default)" : ""}
                        </option>
                      ))}
                      <option value="new">+ Enter a different address</option>
                    </select>
                  </label>
                )}
                <label>
                  Full Name
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </label>
                <label>
                  Mobile Number
                  <input
                    type="tel"
                    required
                    placeholder="03XX-XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </label>
                <label>
                  City
                  <select
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                  >
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                    <option value="Quetta">Quetta</option>
                  </select>
                </label>
                <label>
                  Street Address
                  <input
                    type="text"
                    required
                    placeholder="House / Street / Sector / Area"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                  />
                </label>
                {user && selectedAddrId === "new" && (
                  <label className="cart-checkout-save-addr">
                    <input
                      type="checkbox"
                      checked={saveAddressToProfile}
                      onChange={(e) =>
                        setSaveAddressToProfile(e.target.checked)
                      }
                    />
                    <span>
                      Save this address to my profile for faster checkout
                    </span>
                  </label>
                )}
                <label>
                  Payment Method
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Credit / Debit Card">
                      Credit / Debit Card (Visa / Mastercard)
                    </option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Easypaisa / JazzCash">
                      Easypaisa / JazzCash
                    </option>
                    <option value="0% Markup Bank Installment">
                      0% Markup Bank Installment
                    </option>
                  </select>
                </label>
                <div className="cart-checkout-summary-line">
                  <span>Payable Total:</span>
                  <strong>{formatBasketCurrency(grandTotal)}</strong>
                </div>
                {orderSubmitError && (
                  <p className="cart-voucher-error" role="alert">
                    {orderSubmitError}
                  </p>
                )}
                <div className="cart-checkout-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setCheckoutOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cta cta--contained cta--blue"
                    disabled={isSubmittingOrder}
                  >
                    {isSubmittingOrder ? "Saving Order..." : "Place Order"}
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
