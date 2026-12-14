import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SmartLink from "./SmartLink";
import { useAuth } from "../context/AuthContext";
import { CloseIcon, InfoIcon } from "./Icons";

export default function LayerDialog({ mode, onClose }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (!mode) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const isCart = mode === "cart";

  return (
    <div
      className="samsung-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="layer-popup__close"
          onClick={onClose}
          aria-label="Layer Popup Close"
        >
          <CloseIcon className="icon" />
        </button>

        <div className="layer-popup__icon-wrap">
          <InfoIcon className="icon" />
        </div>

        {isCart ? (
          <>
            <p className="layer-popup__title">Shopping Cart</p>
            <p className="layer-popup__desc">Your cart is empty.</p>
            <div className="layer-popup__cta-wrap">
              <SmartLink
                href="/pk/cart"
                className="cta cta--outlined cta--black"
                onClick={onClose}
              >
                Visit Shop Cart
              </SmartLink>
              <button
                type="button"
                className="cta cta--contained cta--black"
                onClick={onClose}
              >
                OK
              </button>
            </div>
          </>
        ) : user ? (
          <>
            <p className="layer-popup__title">{user.name}</p>
            <p className="layer-popup__desc">
              Signed in as <strong>{user.email}</strong> ({user.provider}).
            </p>
            <div className="layer-popup__cta-wrap">
              <button
                type="button"
                className="cta cta--contained cta--black"
                onClick={() => {
                  signOut();
                  onClose();
                }}
              >
                Sign out
              </button>
              <button
                type="button"
                className="cta cta--outlined cta--black"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="layer-popup__title">Samsung Account</p>
            <p className="layer-popup__desc">
              Sign in with your Samsung Account to manage your orders, wishlist,
              and registered devices.
            </p>
            <div className="layer-popup__cta-wrap">
              <button
                type="button"
                className="cta cta--contained cta--black"
                onClick={() => {
                  onClose();
                  navigate("/pk/signin");
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                className="cta cta--outlined cta--black"
                onClick={() => {
                  onClose();
                  navigate("/pk/signup");
                }}
              >
                Create account
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
