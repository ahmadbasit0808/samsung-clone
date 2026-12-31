import React, { useState, useMemo, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import StoreLocatorModal from "../components/StoreLocatorModal";
import { REASONS_TO_BUY, SMARTPHONES_NOTIFICATION } from "../data/tier1Data";
import {
  resolveProduct,
  getProductConfigOptions,
  getCategoryMeta,
  getEffectivePrice,
} from "../utils/productLookup";
import { useCart, formatPKR } from "../context/CartContext";
import { useAdmin } from "../context/AdminContext";
import {
  CloseIcon,
  PrevChevronIcon,
  NextChevronIcon,
  StarIcon,
  ShippingIcon,
  FinanceIcon,
  WarrantyIcon,
  PickupIcon,
  TradeInIcon,
  OpenDownIcon,
} from "../components/Icons";

const REASON_ICON_MAP = {
  shipping: ShippingIcon,
  finance: FinanceIcon,
  warranty: WarrantyIcon,
  pickup: PickupIcon,
  tradein: TradeInIcon,
};

const TRADE_IN_OPTIONS = [
  { id: "s24", label: "Galaxy S24 / S24+", discount: 85000 },
  { id: "a54", label: "Galaxy A54 / A55 5G", discount: 45000 },
  { id: "iphone13", label: "iPhone 13 / 14 Series", discount: 75000 },
  { id: "other-android", label: "Other Eligible Smartphone", discount: 25000 },
];

const CARE_PLANS = [
  {
    id: "none",
    name: "Standard 1-Year Official Warranty",
    desc: "Included with every official Samsung Pakistan device",
    price: 0,
  },
  {
    id: "ext-warranty",
    name: "Samsung Extended Warranty (+1 Year)",
    desc: "Extends manufacturer hardware coverage for an extra 12 months",
    price: 4999,
  },
  {
    id: "care-plus",
    name: "Samsung Care+ Screen & Accidental",
    desc: "Official accidental display & liquid protection across Pakistan",
    price: 8999,
  },
];

function splitStorageLabel(label = "") {
  const parts = String(label)
    .split(/[｜|/]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    storage: parts[0] || label,
    memory: parts[1] || "",
  };
}

export default function ProductBuyPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const modelCode = searchParams.get("modelCode") || "";
  const navigate = useNavigate();

  const { addItem, setTradeIn } = useCart();
  const { settings, catalog, productConfigurators, productRichDetails } =
    useAdmin();

  const product = useMemo(
    () =>
      resolveProduct(
        slug,
        modelCode,
        catalog,
        productConfigurators,
        productRichDetails,
      ),
    [slug, modelCode, catalog, productConfigurators, productRichDetails],
  );
  const isS26 = Boolean(
    product.s26ConfigGroup && productConfigurators?.[product.s26ConfigGroup],
  );
  const isPhoneHybris =
    product.s26ConfigGroup === "ultra" || product.s26ConfigGroup === "series";

  const s26Dataset = useMemo(() => {
    if (!product.s26ConfigGroup) return null;
    return productConfigurators?.[product.s26ConfigGroup] || null;
  }, [product.s26ConfigGroup, productConfigurators]);

  const compareGuide = productRichDetails?.["s26-compare-guide"] || {
    title: "Compare Galaxy S26 Models",
    subtitle: "",
    cards: [],
  };
  const s26Faqs = productRichDetails?.["s26-faqs"]?.items || [];
  const s26UltraFaqs = productRichDetails?.["s26-ultra-faqs"]?.items || [];

  const options = useMemo(
    () => getProductConfigOptions(product, productConfigurators),
    [product, productConfigurators],
  );

  const [showNotif, setShowNotif] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [storeLocatorOpen, setStoreLocatorOpen] = useState(false);
  const [openFaqIndices, setOpenFaqIndices] = useState([0]);

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedConfigIdx, setSelectedConfigIdx] = useState(0);
  const [s26Selection, setS26Selection] = useState({
    deviceId: "1",
    storageId: "1",
    colorId: "1",
  });

  const [tradeInChoice, setTradeInChoice] = useState("none");
  const [selectedTradeInDevice, setSelectedTradeInDevice] = useState(
    TRADE_IN_OPTIONS[1].id,
  );
  const [selectedCareId, setSelectedCareId] = useState("none");
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Sync URL slug / modelCode into standard or S26 state
  useEffect(() => {
    setActiveImgIdx(0);
    setAddedFeedback(false);

    if (s26Dataset) {
      const normCode = String(modelCode || "")
        .trim()
        .toUpperCase();
      const normSlug = String(slug || "").toLowerCase();

      const byCode = normCode
        ? s26Dataset.products.find(
            (p) => p.modelCode.toUpperCase() === normCode,
          )
        : null;

      if (byCode) {
        setS26Selection({
          deviceId: byCode.deviceId,
          storageId: byCode.storageId,
          colorId: byCode.colorId,
        });
        return;
      }

      const targetDeviceId =
        product.s26ConfigGroup === "ultra"
          ? "1"
          : normSlug.includes("s26-plus") || normSlug.includes("s947")
            ? "2"
            : normSlug.includes("s26-fe") || normSlug.includes("s741")
              ? "3"
              : "1";

      const firstForDev =
        s26Dataset.products.find(
          (p) => p.deviceId === targetDeviceId && p.inStock,
        ) ||
        s26Dataset.products.find((p) => p.deviceId === targetDeviceId) ||
        s26Dataset.products[0];

      if (firstForDev) {
        setS26Selection({
          deviceId: firstForDev.deviceId,
          storageId: firstForDev.storageId,
          colorId: firstForDev.colorId,
        });
      }
      return;
    }

    if (product.isGalaxyA08 && options.skuMap && modelCode) {
      const matchedEntry = Object.entries(options.skuMap).find(
        ([, sku]) => sku.toUpperCase() === modelCode.toUpperCase(),
      );
      if (matchedEntry) {
        const [colorName, configId] = matchedEntry[0].split("|");
        const cIdx = options.colors.findIndex((c) => c.name === colorName);
        const cfgIdx = options.configs.findIndex((cfg) => cfg.id === configId);
        if (cIdx >= 0) setSelectedColorIdx(cIdx);
        if (cfgIdx >= 0) setSelectedConfigIdx(cfgIdx);
        return;
      }
    }
    setSelectedColorIdx(0);
    setSelectedConfigIdx(0);
  }, [product, slug, modelCode, options, s26Dataset]);

  // Derived S26 options for selected Device
  const s26Derived = useMemo(() => {
    if (!s26Dataset) return null;
    const deviceProducts = s26Dataset.products.filter(
      (p) => p.deviceId === s26Selection.deviceId,
    );
    const activeSku =
      deviceProducts.find(
        (p) =>
          p.storageId === s26Selection.storageId &&
          p.colorId === s26Selection.colorId,
      ) ||
      deviceProducts.find((p) => p.storageId === s26Selection.storageId) ||
      deviceProducts[0] ||
      s26Dataset.products[0];

    const storageMap = new Map();
    deviceProducts.forEach((p) => {
      if (!storageMap.has(p.storageId)) {
        const parts = splitStorageLabel(p.storageLabel);
        storageMap.set(p.storageId, {
          id: p.storageId,
          storage: parts.storage,
          memory: parts.memory,
          sim: isPhoneHybris
            ? "Dual SIM + eSIM · PTA Approved"
            : "Official Samsung Pakistan Warranty",
          price: p.price,
        });
      } else {
        const prev = storageMap.get(p.storageId);
        if (p.price < prev.price) prev.price = p.price;
      }
    });

    const colorMap = new Map();
    deviceProducts.forEach((p) => {
      if (!colorMap.has(p.colorId)) {
        colorMap.set(p.colorId, {
          itemId: p.colorId,
          name: p.colorName,
          hex: p.colorHex,
          specialColor: p.specialColor,
        });
      }
    });

    const deviceMeta =
      s26Dataset.devicesMeta?.find((d) => d.itemId === activeSku?.deviceId) ||
      s26Dataset.devicesMeta?.[0] ||
      null;

    const pricedDevices = (s26Dataset.devices || []).filter((dev) =>
      s26Dataset.products.some((p) => p.deviceId === dev.itemId),
    );

    const faqs =
      product.richFaqs && product.richFaqs.length > 0
        ? product.richFaqs
        : product.s26ConfigGroup === "ultra"
          ? s26UltraFaqs
          : product.s26ConfigGroup === "series"
            ? s26Faqs
            : [];

    return {
      activeSku,
      pricedDevices,
      storageOptions: Array.from(storageMap.values()),
      colorOptions: Array.from(colorMap.values()),
      deviceMeta,
      faqs,
    };
  }, [
    s26Dataset,
    s26Selection,
    product.s26ConfigGroup,
    product.richFaqs,
    isPhoneHybris,
  ]);

  const handleSelectS26Device = (deviceId) => {
    if (!s26Dataset) return;
    const match =
      s26Dataset.products.find((p) => p.deviceId === deviceId && p.inStock) ||
      s26Dataset.products.find((p) => p.deviceId === deviceId);
    if (match) {
      setS26Selection({
        deviceId: match.deviceId,
        storageId: match.storageId,
        colorId: match.colorId,
      });
      setActiveImgIdx(0);
      setAddedFeedback(false);
    }
  };

  const handleSelectS26Storage = (storageId) => {
    if (!s26Dataset) return;
    const sameColorMatch = s26Dataset.products.find(
      (p) =>
        p.deviceId === s26Selection.deviceId &&
        p.storageId === storageId &&
        p.colorId === s26Selection.colorId,
    );
    const fallbackMatch = s26Dataset.products.find(
      (p) => p.deviceId === s26Selection.deviceId && p.storageId === storageId,
    );
    const next = sameColorMatch || fallbackMatch;
    if (next) {
      setS26Selection({
        deviceId: next.deviceId,
        storageId: next.storageId,
        colorId: next.colorId,
      });
      setActiveImgIdx(0);
    }
  };

  const handleSelectS26Color = (colorId) => {
    if (!s26Dataset) return;
    const sameStorageMatch = s26Dataset.products.find(
      (p) =>
        p.deviceId === s26Selection.deviceId &&
        p.storageId === s26Selection.storageId &&
        p.colorId === colorId,
    );
    const anyStorageMatch = s26Dataset.products.find(
      (p) => p.deviceId === s26Selection.deviceId && p.colorId === colorId,
    );
    const next = sameStorageMatch || anyStorageMatch;
    if (next) {
      setS26Selection({
        deviceId: next.deviceId,
        storageId: next.storageId,
        colorId: next.colorId,
      });
      setActiveImgIdx(0);
    }
  };

  const activeS26 = s26Derived?.activeSku;
  const currentColor =
    isS26 && activeS26
      ? { name: activeS26.colorName, hex: activeS26.colorHex }
      : options.colors[selectedColorIdx] || options.colors[0];

  const currentConfig =
    isS26 && activeS26
      ? {
          ...splitStorageLabel(activeS26.storageLabel),
          sim: "Dual SIM + eSIM · PTA Approved",
          price: activeS26.price,
        }
      : options.configs[selectedConfigIdx] || options.configs[0];

  const displayName = isS26 && activeS26 ? activeS26.deviceName : product.name;
  const resolvedSku = useMemo(() => {
    if (isS26 && activeS26) return activeS26.modelCode;
    if (product.isGalaxyA08 && options.skuMap) {
      const key = `${currentColor.name}|${currentConfig.id}`;
      return options.skuMap[key] || product.sku;
    }
    return product.sku;
  }, [isS26, activeS26, product, options, currentColor, currentConfig]);

  const inStock =
    isS26 && activeS26 ? activeS26.inStock : product.inStock !== false;
  const gallery =
    isS26 && activeS26
      ? [...activeS26.gallery, activeS26.fallbackImg].filter(
          (v, i, a) => v && a.indexOf(v) === i,
        )
      : options.galleryImgs && options.galleryImgs.length > 0
        ? options.galleryImgs
        : [product.img];

  const activeImgUrl = gallery[activeImgIdx] || gallery[0] || product.img;
  const selectedCare =
    CARE_PLANS.find((p) => p.id === selectedCareId) || CARE_PLANS[0];
  const activeTradeDevice =
    TRADE_IN_OPTIONS.find((t) => t.id === selectedTradeInDevice) ||
    TRADE_IN_OPTIONS[0];

  const basePrice = getEffectivePrice(
    product,
    currentConfig?.price ?? product.price,
  );
  const isRetailOnly = basePrice == null;
  const tradeInCredit =
    !isRetailOnly && tradeInChoice === "yes" ? activeTradeDevice.discount : 0;
  const totalPayable = isRetailOnly
    ? null
    : Math.max(0, basePrice + selectedCare.price - tradeInCredit);
  const categoryMeta = getCategoryMeta(product.category);

  const variantLabel = `${currentColor.name}, ${currentConfig.storage}${
    currentConfig.memory ? ` / ${currentConfig.memory}` : ""
  }`;

  const pdpRoute = product.isGalaxyA08
    ? "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/"
    : product.learnMoreHref || `/pk/product/${product.slug}`;

  const handleAddToBasket = (goToCart = false) => {
    if (isRetailOnly || !inStock) return;
    addItem({
      sku: resolvedSku,
      name: displayName,
      variant: variantLabel,
      price: basePrice,
      inStock,
      img: activeImgUrl || product.img,
      href: pdpRoute,
    });

    if (selectedCare.price > 0) {
      addItem({
        sku: `CARE-${selectedCare.id.toUpperCase()}`,
        name: selectedCare.name,
        variant: `For ${displayName}`,
        price: selectedCare.price,
        inStock: true,
        img: "/assets/cart/samsung-careplus_b_nb.png",
        href: pdpRoute,
      });
    }

    if (tradeInChoice === "yes") {
      setTradeIn({
        device: activeTradeDevice.label,
        discount: activeTradeDevice.discount,
      });
    }

    setAddedFeedback(true);
    if (goToCart) {
      navigate("/pk/cart");
    }
  };

  return (
    <main id="content" className="inner-page buy-page" role="main">
      {/* Breadcrumb */}
      <nav className="pk-breadcrumb" aria-label="Breadcrumb">
        <div className="pk-container">
          <SmartLink href="/">Home</SmartLink>
          <span>/</span>
          <SmartLink href={categoryMeta.href}>{categoryMeta.label}</SmartLink>
          <span>/</span>
          <SmartLink href={pdpRoute}>{displayName}</SmartLink>
          <span>/</span>
          <span className="is-current">Buy</span>
        </div>
      </nav>

      {/* Sticky Buying Summary Top Bar */}
      <div className="buy-summary-bar">
        <div className="pk-container buy-summary-bar__inner">
          <div className="buy-summary-bar__title">
            <strong>{displayName}</strong>
            <span>
              {variantLabel} &middot; {resolvedSku}
              {!inStock ? " (Out of Stock)" : ""}
            </span>
          </div>

          <div className="buy-summary-bar__right">
            <div className="buy-summary-bar__price">
              <span>Total</span>
              <strong>
                {isRetailOnly ? "Where to buy" : formatPKR(totalPayable)}
              </strong>
            </div>
            {isRetailOnly ? (
              <button
                type="button"
                className="cta cta--contained cta--blue"
                onClick={() => setStoreLocatorOpen(true)}
              >
                Where to buy
              </button>
            ) : (
              <button
                type="button"
                className="cta cta--contained cta--blue"
                disabled={!inStock}
                onClick={() => handleAddToBasket(true)}
              >
                {!inStock ? "Out of Stock" : "Buy now"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Column Buy Configurator */}
      <section className="buy-configurator">
        <div className="pk-container buy-layout">
          {/* Left Sticky Gallery */}
          <div className="buy-gallery">
            <div className="buy-gallery__stage">
              {gallery.length > 1 && (
                <button
                  type="button"
                  className="buy-gallery__nav is-prev"
                  aria-label="Previous gallery image"
                  onClick={() =>
                    setActiveImgIdx(
                      (idx) => (idx - 1 + gallery.length) % gallery.length,
                    )
                  }
                >
                  <PrevChevronIcon />
                </button>
              )}

              <button
                type="button"
                className="buy-gallery__preview-btn"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product image"
              >
                <img
                  src={activeImgUrl}
                  alt={`${displayName} ${currentColor.name}`}
                  onError={(e) => {
                    if (
                      activeS26?.fallbackImg &&
                      e.currentTarget.src !== activeS26.fallbackImg
                    ) {
                      e.currentTarget.src = activeS26.fallbackImg;
                    }
                  }}
                />
              </button>

              {gallery.length > 1 && (
                <button
                  type="button"
                  className="buy-gallery__nav is-next"
                  aria-label="Next gallery image"
                  onClick={() =>
                    setActiveImgIdx((idx) => (idx + 1) % gallery.length)
                  }
                >
                  <NextChevronIcon />
                </button>
              )}

              <span className="buy-gallery__zoom-hint">
                Click image to enlarge
              </span>
            </div>

            {product.isGalaxyA08 && currentColor.name !== "Dark Blue" && (
              <p className="buy-gallery__color-note">
                Showing studio product angles. Selected finish:{" "}
                <strong>{currentColor.name}</strong> ({resolvedSku}).
              </p>
            )}

            {gallery.length > 1 && (
              <div
                className="buy-gallery__thumbs"
                role="tablist"
                aria-label="Product angles"
              >
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={activeImgIdx === idx}
                    className={`buy-gallery__thumb ${activeImgIdx === idx ? "is-active" : ""}`}
                    onClick={() => setActiveImgIdx(idx)}
                  >
                    <img
                      src={imgUrl}
                      alt={`${displayName} view ${idx + 1}`}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Official S26 Top Features Strip */}
            {isS26 && s26Derived?.deviceMeta?.topFeatures?.length > 0 && (
              <div className="buy-top-features">
                {s26Derived.deviceMeta.topFeatures.map((feat) => (
                  <div key={feat.title} className="buy-top-feature">
                    <span>{feat.title}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="buy-gallery__perks">
              <span>Free Nationwide Shipping</span>
              <span>PTA Approved</span>
              <span>0% Markup Credit Card EMI</span>
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="buy-options">
            <header className="buy-options__header">
              <p className="buy-options__eyebrow">
                Official Samsung Pakistan Store
              </p>
              <h1>Buy {displayName}</h1>
              <div className="buy-options__meta">
                <span className="buy-options__sku">{resolvedSku}</span>
                <span
                  className={`buy-stock-badge ${inStock ? "is-in" : "is-out"}`}
                >
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>
                <span className="buy-options__rating">
                  <StarIcon className="pdp-star-icon" />
                  {(product.rating || 4.8).toFixed(1)} (
                  {product.reviewCount || 42} reviews)
                </span>
                <SmartLink href={pdpRoute} className="buy-options__specs-link">
                  View Full Specs
                </SmartLink>
              </div>
              <p className="buy-options__desc">{product.description}</p>
            </header>

            {/* Step 1: Device Model Selector for Hybris Series (S26 / Buds4 / Tab) */}
            {isS26 && s26Derived?.pricedDevices?.length > 1 ? (
              <div className="buy-step">
                <div className="buy-step__head-row">
                  <h2 className="buy-step__title">
                    <span>1.</span> Device &mdash;{" "}
                    {product.s26ConfigGroup === "buds4"
                      ? "Which earbuds do you want?"
                      : product.s26ConfigGroup === "tabs12"
                        ? "Select your Galaxy Tab"
                        : "What phone do you want?"}
                  </h2>
                  {isPhoneHybris && (
                    <button
                      type="button"
                      className="cta cta--underline cta--black"
                      onClick={() => setCompareOpen(true)}
                    >
                      See the difference
                    </button>
                  )}
                </div>
                <div className="buy-option-cards">
                  {s26Derived.pricedDevices.map((dev) => {
                    const selected = dev.itemId === activeS26?.deviceId;
                    const devPrices = s26Dataset.products
                      .filter((p) => p.deviceId === dev.itemId)
                      .map((p) => p.price);
                    const minDevPrice = Math.min(
                      ...devPrices.map((price) =>
                        getEffectivePrice(product, price),
                      ),
                    );
                    return (
                      <button
                        key={dev.itemId}
                        type="button"
                        className={`buy-option-card ${selected ? "is-selected" : ""}`}
                        onClick={() => handleSelectS26Device(dev.itemId)}
                      >
                        <div>
                          <strong>{dev.name}</strong>
                          <p>Official Pakistan Edition &middot; Galaxy AI</p>
                        </div>
                        <span className="buy-option-card__price">
                          From {formatPKR(minDevPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="buy-step">
                <h2 className="buy-step__title">
                  <span>1.</span> Network &amp; Edition
                </h2>
                <div className="buy-option-cards">
                  <div className="buy-option-card is-selected">
                    <div>
                      <strong>{currentConfig.sim || "Dual SIM"}</strong>
                      <p>PTA Approved &middot; Official Pakistan Warranty</p>
                    </div>
                    <span className="buy-option-card__tag">Included</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Storage & Memory */}
            <div className="buy-step">
              <h2 className="buy-step__title">
                <span>2.</span> Storage &amp; Memory
              </h2>
              <div className="buy-option-cards">
                {(isS26 && s26Derived
                  ? s26Derived.storageOptions
                  : options.configs
                ).map((cfg, idx) => {
                  const selected =
                    isS26 && activeS26
                      ? cfg.id === activeS26.storageId
                      : idx === selectedConfigIdx;
                  return (
                    <button
                      key={cfg.id}
                      type="button"
                      className={`buy-option-card ${selected ? "is-selected" : ""}`}
                      onClick={() =>
                        isS26
                          ? handleSelectS26Storage(cfg.id)
                          : setSelectedConfigIdx(idx)
                      }
                    >
                      <div>
                        <strong>
                          {cfg.storage} | {cfg.memory}
                        </strong>
                        <p>{cfg.sim || "Official Edition"}</p>
                      </div>
                      <span className="buy-option-card__price">
                        {cfg.price != null
                          ? formatPKR(getEffectivePrice(product, cfg.price))
                          : "Retail Store"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Color */}
            <div className="buy-step">
              <h2 className="buy-step__title">
                <span>3.</span> Color &mdash; <em>{currentColor.name}</em>
              </h2>
              <div className="buy-color-grid">
                {(isS26 && s26Derived
                  ? s26Derived.colorOptions
                  : options.colors
                ).map((c, idx) => {
                  const selected =
                    isS26 && activeS26
                      ? c.itemId === activeS26.colorId
                      : idx === selectedColorIdx;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      className={`buy-color-pill ${selected ? "is-selected" : ""}`}
                      onClick={() =>
                        isS26
                          ? handleSelectS26Color(c.itemId)
                          : setSelectedColorIdx(idx)
                      }
                    >
                      <span
                        className="buy-color-pill__dot"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {c.specialColor && (
                        <em className="buy-color-pill__exclusive">
                          Online Exclusive
                        </em>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Trade-In */}
            <div className="buy-step">
              <h2 className="buy-step__title">
                <span>4.</span> Samsung Trade-In
              </h2>
              <div className="buy-segmented">
                <button
                  type="button"
                  className={`buy-segmented__btn ${tradeInChoice === "none" ? "is-selected" : ""}`}
                  onClick={() => setTradeInChoice("none")}
                >
                  <strong>No Trade-In</strong>
                  <span>Pay standard retail price</span>
                </button>
                <button
                  type="button"
                  className={`buy-segmented__btn ${tradeInChoice === "yes" ? "is-selected" : ""}`}
                  onClick={() => setTradeInChoice("yes")}
                >
                  <strong>Yes, Trade in old device</strong>
                  <span>Save up to Rs. 85,000</span>
                </button>
              </div>

              {tradeInChoice === "yes" && (
                <div className="buy-tradein-panel">
                  <label htmlFor="tradein-device-select">
                    Select current smartphone condition:
                  </label>
                  <select
                    id="tradein-device-select"
                    value={selectedTradeInDevice}
                    onChange={(e) => setSelectedTradeInDevice(e.target.value)}
                  >
                    {TRADE_IN_OPTIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} (-{formatPKR(t.discount)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Step 5: Samsung Care+ / Extended Warranty */}
            <div className="buy-step">
              <h2 className="buy-step__title">
                <span>5.</span> Samsung Care+ &amp; Protection
              </h2>
              <div className="buy-option-cards">
                {CARE_PLANS.map((plan) => {
                  const selected = plan.id === selectedCareId;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      className={`buy-option-card ${selected ? "is-selected" : ""}`}
                      onClick={() => setSelectedCareId(plan.id)}
                    >
                      <div>
                        <strong>{plan.name}</strong>
                        <p>{plan.desc}</p>
                      </div>
                      <span className="buy-option-card__price">
                        {plan.price === 0
                          ? "Free"
                          : `+ ${formatPKR(plan.price)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Final Purchase Summary Box */}
            <div className="buy-checkout-box">
              <div className="buy-checkout-box__top">
                <div>
                  <h3>{displayName}</h3>
                  <p>
                    {variantLabel} &middot; {resolvedSku}
                  </p>
                  {selectedCare.price > 0 && <p>+ {selectedCare.name}</p>}
                  {tradeInCredit > 0 && (
                    <p className="buy-checkout-box__tradein">
                      Trade-In ({activeTradeDevice.label}): -
                      {formatPKR(tradeInCredit)}
                    </p>
                  )}
                </div>
                <div className="buy-checkout-box__total">
                  <span>
                    {isRetailOnly ? "Availability" : "Total Incl. GST"}
                  </span>
                  <strong>
                    {isRetailOnly
                      ? "Official Retailers"
                      : formatPKR(totalPayable)}
                  </strong>
                </div>
              </div>

              <div className="buy-checkout-box__actions">
                {isRetailOnly ? (
                  <button
                    type="button"
                    className="cta cta--contained cta--blue"
                    onClick={() => setStoreLocatorOpen(true)}
                  >
                    Find Official Retailer
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="cta cta--contained"
                      disabled={!inStock}
                      onClick={() => handleAddToBasket(false)}
                    >
                      {!inStock ? "Currently Out of Stock" : "Add to cart"}
                    </button>
                    <button
                      type="button"
                      className="cta cta--contained cta--blue"
                      disabled={!inStock}
                      onClick={() => handleAddToBasket(true)}
                    >
                      Continue to Basket
                    </button>
                  </>
                )}
              </div>

              {addedFeedback && (
                <div className="buy-checkout-box__feedback">
                  Added to your shopping basket!{" "}
                  <SmartLink href="/pk/cart">
                    View Shopping Basket &rarr;
                  </SmartLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Buy Direct Reasons Section */}
      <section className="co80-reasons-to-buy">
        <div className="pk-container">
          <h2 className="co80-reasons-to-buy__headline">
            Buy direct. Get more.
          </h2>
          <div className="co80-reasons-grid">
            {REASONS_TO_BUY.map((reason) => {
              const Icon = REASON_ICON_MAP[reason.icon] || ShippingIcon;
              return (
                <div key={reason.id} className="co80-reason-card">
                  <div className="co80-reason-card__icon-wrap">
                    <Icon className="co80-reason-card__icon" />
                  </div>
                  <h3>{reason.title}</h3>
                  <p>{reason.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* S26 / S26 Ultra Official Frequently Asked Questions */}
      {isS26 && s26Derived?.faqs?.length > 0 && (
        <section className="pdp-faq-section">
          <div className="pk-container">
            <h2 className="pdp-faq-section__title">
              Frequently Asked Questions
            </h2>
            <div className="pdp-faq-list">
              {s26Derived.faqs.map((faq, idx) => {
                const isOpen = openFaqIndices.includes(idx);
                return (
                  <div
                    key={faq.q}
                    className={`pdp-faq-item ${isOpen ? "is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="pdp-faq-item__q"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenFaqIndices((prev) =>
                          prev.includes(idx)
                            ? prev.filter((i) => i !== idx)
                            : [...prev, idx],
                        )
                      }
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

      {/* Compare Devices Modal ("See the difference") */}
      {compareOpen && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={compareGuide.title}
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="layer-popup buy-compare-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close comparison"
              onClick={() => setCompareOpen(false)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">{compareGuide.title}</p>
            <p className="layer-popup__desc">{compareGuide.subtitle}</p>
            <div className="buy-compare-grid">
              {(compareGuide.cards || []).map((card) => (
                <div key={card.name} className="buy-compare-card">
                  <img src={card.img} alt={card.name} />
                  <strong>{card.name}</strong>
                  <span>{card.display}</span>
                  <span>{card.battery}</span>
                  <p>{card.summary}</p>
                  <button
                    type="button"
                    className="cta cta--outlined cta--black cta--sm"
                    onClick={() => {
                      setCompareOpen(false);
                      navigate(
                        `/pk/buy/${card.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}?modelCode=${card.modelCode}`,
                      );
                    }}
                  >
                    Select {card.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="buy-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Product Zoom"
        >
          <div
            className="buy-lightbox__backdrop"
            onClick={() => setZoomOpen(false)}
          />
          <div className="buy-lightbox__dialog">
            <button
              type="button"
              className="buy-lightbox__close"
              aria-label="Close zoom view"
              onClick={() => setZoomOpen(false)}
            >
              <CloseIcon className="icon" />
            </button>
            <img src={activeImgUrl} alt={displayName} />
          </div>
        </div>
      )}
      <StoreLocatorModal
        productName={storeLocatorOpen ? displayName : null}
        onClose={() => setStoreLocatorOpen(false)}
      />
    </main>
  );
}
