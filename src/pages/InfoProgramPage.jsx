import React, { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import { LEGAL_AND_INFO_PAGES } from "../data/newPagesData";
import { formatPKR } from "../context/CartContext";
import { OpenDownIcon } from "../components/Icons";

const INSTALLMENT_PRESETS = [
  { label: "Galaxy S26 Ultra (512 GB)", price: 524999 },
  { label: "Galaxy S26+ (256 GB)", price: 399999 },
  { label: "Galaxy Tab S12 Ultra", price: 443000 },
  { label: '65" The Frame LS03F', price: 549000 },
  { label: "Galaxy Watch9 (40mm)", price: 126000 },
];

const TRADEIN_MODELS = [
  { id: "s25", name: "Galaxy S25 / S24 Ultra", good: 115000, cracked: 68000 },
  { id: "s24", name: "Galaxy S24 / S24+", good: 85000, cracked: 48000 },
  { id: "a55", name: "Galaxy A55 / A54 5G", good: 45000, cracked: 24000 },
  { id: "iphone", name: "iPhone 13 / 14 Pro", good: 80000, cracked: 42000 },
];

export default function InfoProgramPage({ pageKey }) {
  const location = useLocation();
  const pageData =
    LEGAL_AND_INFO_PAGES[pageKey] || LEGAL_AND_INFO_PAGES.privacy;

  const isSelfPickupRoute = location.pathname.includes("self-pick-up");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Trade-In interactive estimator
  const [tradeModelId, setTradeModelId] = useState(TRADEIN_MODELS[0].id);
  const [tradeCracked, setTradeCracked] = useState(false);

  // Installment & BNPL interactive calculator
  const [calcPrice, setCalcPrice] = useState(399999);
  const [tenureMonths, setTenureMonths] = useState(12);

  // Extended Warranty IMEI checker
  const [imeiInput, setImeiInput] = useState("");
  const [imeiResult, setImeiResult] = useState("");

  useEffect(() => {
    if (pageKey === "delivery-faq" && isSelfPickupRoute) {
      setOpenFaqIdx(0);
    } else {
      setOpenFaqIdx(0);
    }
    setImeiResult("");
  }, [pageKey, isSelfPickupRoute]);

  const activeTradeModel =
    TRADEIN_MODELS.find((m) => m.id === tradeModelId) || TRADEIN_MODELS[0];
  const tradeValue = tradeCracked
    ? activeTradeModel.cracked
    : activeTradeModel.good;

  const monthlyInstallment = useMemo(
    () => Math.round(calcPrice / Math.max(1, tenureMonths)),
    [calcPrice, tenureMonths],
  );

  const bnplDownPayment = Math.round(calcPrice * 0.3);
  const bnplMonthly = Math.round(
    (calcPrice - bnplDownPayment) / Math.max(1, tenureMonths),
  );

  const handleCheckImei = (e) => {
    e.preventDefault();
    const cleaned = imeiInput.replace(/\D/g, "");
    if (cleaned.length < 8) {
      setImeiResult(
        "Enter at least 8 digits of your device IMEI / Serial Number (dial *#06# to view).",
      );
      return;
    }
    setImeiResult(
      `Device IMEI ${cleaned.slice(0, 15)} is eligible for Samsung Pakistan Extended Warranty (+12 Months Protection). Select Extended Warranty inside the Buy Configurator.`,
    );
  };

  return (
    <main id="content" className="inner-page info-program-page" role="main">
      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <SmartLink href="/pk/offer/">Offers &amp; Services</SmartLink>
          <span>/</span>
          <span className="is-current">{pageData.title}</span>
        </div>
      </nav>

      {/* Hero Header */}
      <section className="info-hero">
        <div className="pk-container info-hero__inner">
          <div className="info-hero__text">
            <p className="info-hero__eyebrow">{pageData.eyebrow}</p>
            <h1>{pageData.title}</h1>
            <p className="info-hero__subtitle">{pageData.subtitle}</p>
            <div className="info-hero__actions">
              <SmartLink
                href="/pk/smartphones/all-smartphones/"
                className="cta cta--contained cta--blue"
              >
                Shop Galaxy Devices
              </SmartLink>
              <SmartLink
                href="/pk/support/"
                className="cta cta--outlined cta--black"
              >
                Contact Support
              </SmartLink>
            </div>
          </div>

          {pageData.heroImg && (
            <div className="info-hero__visual">
              <img src={pageData.heroImg} alt={pageData.title} />
            </div>
          )}
        </div>
      </section>

      {/* Core Information Cards */}
      <section className="info-sections">
        <div className="pk-container">
          <div className="info-cards-grid">
            {pageData.sections.map((sec) => (
              <article key={sec.title} className="info-card">
                <h2>{sec.title}</h2>
                <p>{sec.body}</p>
              </article>
            ))}
          </div>

          {pageData.partnerBadges && (
            <div className="info-banks-strip">
              <strong>Partner Pakistani Banks:</strong>
              <div className="info-banks-strip__items">
                {pageData.partnerBadges.map((b) =>
                  b.img ? (
                    <img key={b.name} src={b.img} alt={b.name} title={b.name} />
                  ) : (
                    <span key={b.name} className="support-model-chip">
                      {b.name}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Calculator / Checker Modules */}
      {pageData.interactiveType === "trade-in" && (
        <section className="info-interactive">
          <div className="pk-container">
            <div className="info-calc-box">
              <h2>Interactive Trade-In Value Estimator</h2>
              <p>
                Estimate your instant exchange discount toward a new Galaxy S26
                or Galaxy smartphone.
              </p>
              <div className="info-calc-grid">
                <div>
                  <label htmlFor="ti-model">Current Smartphone</label>
                  <select
                    id="ti-model"
                    value={tradeModelId}
                    onChange={(e) => setTradeModelId(e.target.value)}
                  >
                    {TRADEIN_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Screen &amp; Body Condition</label>
                  <div className="info-calc-pills">
                    <button
                      type="button"
                      className={`pd21-tab ${!tradeCracked ? "is-active" : ""}`}
                      onClick={() => setTradeCracked(false)}
                    >
                      Good Working Condition
                    </button>
                    <button
                      type="button"
                      className={`pd21-tab ${tradeCracked ? "is-active" : ""}`}
                      onClick={() => setTradeCracked(true)}
                    >
                      Cracked Screen
                    </button>
                  </div>
                </div>
              </div>
              <div className="info-calc-result">
                <span>Estimated Instant Trade-In Credit:</span>
                <strong>{formatPKR(tradeValue)}</strong>
                <SmartLink
                  href="/pk/buy/galaxy-s26-ultra"
                  className="cta cta--contained cta--blue"
                >
                  Apply on Galaxy S26 Ultra
                </SmartLink>
              </div>
            </div>
          </div>
        </section>
      )}

      {(pageData.interactiveType === "installment" ||
        pageData.interactiveType === "bnpl") && (
        <section className="info-interactive">
          <div className="pk-container">
            <div className="info-calc-box">
              <h2>
                {pageData.interactiveType === "installment"
                  ? "0% Markup Credit Card EMI Calculator"
                  : "Buy Now Pay Later (30% Down Payment) Calculator"}
              </h2>
              <div className="info-calc-presets">
                {INSTALLMENT_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`pd21-tab ${calcPrice === p.price ? "is-active" : ""}`}
                    onClick={() => setCalcPrice(p.price)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="info-calc-grid">
                <div>
                  <label htmlFor="calc-price-input">Product Price (PKR)</label>
                  <input
                    id="calc-price-input"
                    type="number"
                    min="20000"
                    step="1000"
                    value={calcPrice}
                    onChange={(e) => setCalcPrice(Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label>Installment Tenure</label>
                  <div className="info-calc-pills">
                    {[3, 6, 9, 12].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`pd21-tab ${tenureMonths === m ? "is-active" : ""}`}
                        onClick={() => setTenureMonths(m)}
                      >
                        {m} Months
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="info-calc-result">
                {pageData.interactiveType === "installment" ? (
                  <>
                    <span>Estimated Monthly Credit Card EMI (0% Markup):</span>
                    <strong>{formatPKR(monthlyInstallment)} / month</strong>
                  </>
                ) : (
                  <>
                    <span>
                      30% Cash Down Payment: <b>{formatPKR(bnplDownPayment)}</b>{" "}
                      · Remaining {tenureMonths} Months:
                    </span>
                    <strong>{formatPKR(bnplMonthly)} / month</strong>
                  </>
                )}
                <SmartLink
                  href="/pk/buy/galaxy-s26"
                  className="cta cta--contained cta--blue"
                >
                  Configure &amp; Buy
                </SmartLink>
              </div>
            </div>
          </div>
        </section>
      )}

      {pageData.interactiveType === "warranty" && (
        <section className="info-interactive">
          <div className="pk-container">
            <div className="info-calc-box">
              <h2>Check Your Device IMEI Eligibility</h2>
              <p>
                Dial *#06# on your Galaxy phone and enter your IMEI below to
                verify Extended Warranty eligibility.
              </p>
              <form className="support-track-form" onSubmit={handleCheckImei}>
                <input
                  type="text"
                  placeholder="Enter 15-digit IMEI (e.g. 358912041122334)"
                  value={imeiInput}
                  onChange={(e) => setImeiInput(e.target.value)}
                />
                <button type="submit" className="cta cta--contained cta--black">
                  Check Eligibility
                </button>
              </form>
              {imeiResult && <p className="support-track-msg">{imeiResult}</p>}
            </div>
          </div>
        </section>
      )}

      {/* Privacy Highlights (if any) */}
      {pageData.highlights && pageData.highlights.length > 0 && (
        <section className="info-highlights">
          <div className="pk-container">
            <h2>Official Policy Highlights</h2>
            <ul className="info-highlights-list">
              {pageData.highlights.map((h, i) => (
                <li key={i}>{h.text}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQs Accordion */}
      {pageData.faqs && pageData.faqs.length > 0 && (
        <section className="pdp-faq-section">
          <div className="pk-container">
            <h2 className="pdp-faq-section__title">
              Frequently Asked Questions
            </h2>
            <div className="pdp-faq-list">
              {pageData.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className={`pdp-faq-item ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="pdp-faq-item__q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    >
                      <span>{faq.q}</span>
                      <OpenDownIcon className="pdp-chevron" />
                    </button>
                    {isOpen && <div className="pdp-faq-item__a">{faq.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
