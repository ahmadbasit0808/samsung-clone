import React, { useEffect } from "react";
import { CloseIcon } from "./Icons";
import { useAdmin } from "../context/AdminContext";
import SmartLink from "./SmartLink";

export default function StoreLocatorModal({ productName, onClose }) {
  const { stores } = useAdmin();
  const activeStores = (stores || []).filter((s) => s.active !== false);
  useEffect(() => {
    if (!productName) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [productName, onClose]);

  if (!productName) return null;

  return (
    <div
      className="samsung-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Where to buy ${productName}`}
      onClick={onClose}
    >
      <div
        className="layer-popup buy-compare-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="layer-popup__close"
          aria-label="Close store locator"
          onClick={onClose}
        >
          <CloseIcon className="icon" />
        </button>

        <p className="layer-popup__title">Where to buy {productName}</p>
        <p className="layer-popup__desc">
          Available at Authorized Samsung Experience Stores and retail partners
          across Pakistan with Official 1-Year Warranty.
        </p>

        <div className="store-locator-grid">
          {activeStores.map((st) => (
            <div key={st.city} className="store-locator-card">
              <strong>{st.city}</strong>
              <p>{st.name}</p>
              <span>{st.hours}</span>
              <em>Helpline: {st.phone}</em>
            </div>
          ))}
        </div>

        <div className="layer-popup__cta-wrap">
          <SmartLink
            href="/pk/support/"
            className="cta cta--contained cta--black"
            onClick={onClose}
          >
            Visit Support Center
          </SmartLink>
          <button
            type="button"
            className="cta cta--outlined cta--black"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
