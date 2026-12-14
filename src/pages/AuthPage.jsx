import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import SmartLink from "../components/SmartLink";
import { useAuth } from "../context/AuthContext";
import { AUTH_SIGNUP_TERMS } from "../data/s26AndSupportData";
import { CloseIcon } from "../components/Icons";

export default function AuthPage({ initialMode = "signin" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, rememberedId, signIn, signUp, signOut } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(1);

  // Sign-In state
  const [email, setEmail] = useState(rememberedId || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedId));
  const [authError, setAuthError] = useState("");
  const [showFindIdModal, setShowFindIdModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [findIdPhone, setFindIdPhone] = useState("");
  const [findIdResult, setFindIdResult] = useState("");

  // Create-Account consent & profile state
  const [consents, setConsents] = useState({
    privacyNotice: false,
    termsConditions: false,
    customisationService: false,
    marketingOffers: false,
  });
  const [fullName, setFullName] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    setMode(initialMode);
    setStep(1);
    setAuthError("");
  }, [initialMode, location.pathname]);

  const allConsentsChecked =
    consents.privacyNotice &&
    consents.termsConditions &&
    consents.customisationService &&
    consents.marketingOffers;

  const requiredConsentsChecked =
    consents.privacyNotice && consents.termsConditions;

  const toggleAllConsents = (checked) => {
    setConsents({
      privacyNotice: checked,
      termsConditions: checked,
      customisationService: checked,
      marketingOffers: checked,
    });
  };

  const handleSignInNext = (e) => {
    e.preventDefault();
    setAuthError("");
    if (!email.trim() || !email.includes("@")) {
      setAuthError(
        "Enter a valid email address associated with your Samsung Account.",
      );
      return;
    }
    setStep(2);
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (password.trim().length < 6) {
      setAuthError("Please enter your password (minimum 6 characters).");
      return;
    }
    const res = await signIn({
      email,
      password,
      rememberId: rememberMe,
      provider: "Samsung Account",
    });
    if (res?.error) {
      setAuthError(res.error);
      return;
    }
    const isAdminLogin =
      res?.user?.role === "admin" ||
      String(res?.user?.email || email || "")
        .trim()
        .toLowerCase() === "ahmadbasit.dev@gmail.com";
    navigate(isAdminLogin ? "/pk/admin" : "/pk/profile");
  };

  const handleGoogleSignIn = async () => {
    const res = await signIn({
      email: "ahmad.galaxy@gmail.com",
      name: "Ahmad (Google)",
      rememberId: true,
      provider: "Google",
    });
    if (res?.error) {
      setAuthError(res.error);
      return;
    }
    if (res?.user) navigate("/pk/profile");
  };

  const handleQrComplete = async () => {
    setShowQrModal(false);
    await signIn({
      email: "galaxy.s26.owner@samsung-pk.demo",
      name: "Galaxy Mobile Session",
      rememberId: true,
      provider: "QR Code",
    });
    navigate("/pk/profile");
  };

  const handleCreateAccountConsent = (e) => {
    e.preventDefault();
    setAuthError("");
    if (!requiredConsentsChecked) {
      setAuthError(
        "Please agree to both Privacy Notice and Terms and Conditions to continue.",
      );
      return;
    }
    setStep(2);
  };

  const handleCreateAccountSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!email.trim() || !email.includes("@")) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (signupPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    if (signupPassword !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    const res = await signUp({
      email,
      password: signupPassword,
      name: fullName || undefined,
      rememberId: true,
      marketingOffers: consents.marketingOffers,
    });
    if (res?.error) {
      setAuthError(res.error);
      return;
    }
    if (res?.needsEmailConfirmation) {
      setAuthError(
        "Account created! Please check your email to confirm your Samsung Account, then sign in.",
      );
      return;
    }
    navigate("/pk/profile");
  };

  if (user) {
    return (
      <main id="content" className="auth-page" role="main">
        <div className="auth-header">
          <div className="auth-header__inner">
            <img
              src="/assets/auth/samsung-account-logo.svg"
              alt="Samsung account"
              className="auth-header__logo"
            />
          </div>
        </div>
        <div className="auth-body">
          <div className="auth-card">
            <h1 className="auth-card__title">Signed in to Samsung account</h1>
            <p className="auth-card__subtitle">
              One account. Any device. Just for you.
            </p>
            <div className="auth-signed-in-box">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <em>Signed in via {user.provider}</em>
            </div>
            <div className="auth-signed-in-actions">
              <SmartLink
                href="/pk/cart"
                className="cta cta--contained cta--blue"
              >
                View Shopping Basket
              </SmartLink>
              <SmartLink
                href="/pk/support/"
                className="cta cta--outlined cta--black"
              >
                Samsung Support Hub
              </SmartLink>
              <button
                type="button"
                className="cta cta--outlined cta--black"
                onClick={signOut}
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="content" className="auth-page" role="main">
      <div className="auth-header">
        <div className="auth-header__inner">
          <SmartLink href="/" aria-label="Return to Samsung Pakistan">
            <img
              src="/assets/auth/samsung-account-logo.svg"
              alt="Samsung account"
              className="auth-header__logo"
            />
          </SmartLink>
        </div>
      </div>

      <div className="auth-body">
        {mode === "signin" ? (
          <div className="auth-card">
            <h1 className="auth-card__title">
              One account. Any device.
              <br />
              Just for you.
            </h1>
            <p className="auth-card__subtitle">
              Sign in to your Samsung account
            </p>

            {authError && (
              <div className="auth-error" role="alert">
                {authError}
              </div>
            )}

            {step === 1 ? (
              <form className="auth-form" onSubmit={handleSignInNext}>
                <div className="auth-field">
                  <label htmlFor="sa-email">Email address</label>
                  <input
                    id="sa-email"
                    type="email"
                    autoFocus
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <label className="auth-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember my ID</span>
                </label>

                <button type="submit" className="auth-submit-btn">
                  Next
                </button>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleSignInSubmit}>
                <div className="auth-selected-id">
                  <span>{email}</span>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setStep(1);
                      setPassword("");
                    }}
                  >
                    Change
                  </button>
                </div>

                <div className="auth-field">
                  <label htmlFor="sa-password">Password</label>
                  <input
                    id="sa-password"
                    type="password"
                    autoFocus
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="auth-submit-btn">
                  Sign in
                </button>
              </form>
            )}

            <div className="auth-links-row">
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => {
                  setFindIdResult("");
                  setShowFindIdModal(true);
                }}
              >
                Find ID
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => navigate("/pk/signup")}
              >
                Create account
              </button>
            </div>

            <div className="auth-divider">
              <span>or</span>
            </div>

            <div className="auth-alt-methods">
              <button
                type="button"
                className="auth-alt-btn"
                onClick={handleGoogleSignIn}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.8c2.2-2 3.7-5 3.7-8.6z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.3 0 10.6 0 12s.6 3.7 1.6 5.6l3.7-2.8z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.8c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </button>

              <button
                type="button"
                className="auth-alt-btn"
                onClick={() => setShowQrModal(true)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm4 2h2v2h-2v-2zm-2-2h2v2h-2v-2zm-2 4h2v2h-2v-2z"
                  />
                </svg>
                <span>Sign in with QR code</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="auth-card auth-card--wide">
            <h1 className="auth-card__title">Create your Samsung account</h1>
            <p className="auth-card__subtitle">
              {step === 1
                ? "Review and accept terms to set up your Samsung account."
                : "Enter your personal details to complete registration."}
            </p>

            {authError && (
              <div className="auth-error" role="alert">
                {authError}
              </div>
            )}

            {step === 1 ? (
              <form
                className="auth-consent-form"
                onSubmit={handleCreateAccountConsent}
              >
                <label className="auth-consent-all">
                  <input
                    type="checkbox"
                    checked={allConsentsChecked}
                    onChange={(e) => toggleAllConsents(e.target.checked)}
                  />
                  <strong>I have read and agree to all of the above.</strong>
                </label>

                <div className="auth-consent-list">
                  {AUTH_SIGNUP_TERMS.map((item) => (
                    <label key={item.id} className="auth-consent-item">
                      <input
                        type="checkbox"
                        checked={Boolean(consents[item.id])}
                        onChange={(e) =>
                          setConsents((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                      />
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="auth-consent-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => navigate("/pk/signin")}
                  >
                    Back to Sign in
                  </button>
                  <button
                    type="submit"
                    className="auth-submit-btn auth-submit-btn--inline"
                  >
                    Agree
                  </button>
                </div>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleCreateAccountSubmit}>
                <div className="auth-field">
                  <label htmlFor="su-email">Email</label>
                  <input
                    id="su-email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="su-name">Full Name</label>
                  <input
                    id="su-name"
                    type="text"
                    required
                    placeholder="First and Last Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="su-pass">Password</label>
                  <input
                    id="su-pass"
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="su-pass2">Confirm Password</label>
                  <input
                    id="su-pass2"
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <div className="auth-consent-actions">
                  <button
                    type="button"
                    className="cta cta--outlined cta--black"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="auth-submit-btn auth-submit-btn--inline"
                  >
                    Create account
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <footer className="auth-footer">
        <div className="auth-footer__links">
          <SmartLink href="/pk/support/">Support Help</SmartLink>
          <span>&middot;</span>
          <SmartLink href="/pk/info/legal/">Terms and Conditions</SmartLink>
          <span>&middot;</span>
          <SmartLink href="/pk/info/privacy/">
            Samsung account Privacy Notice
          </SmartLink>
        </div>
        <p>Copyright &copy; 1995-2026 Samsung. All Rights Reserved.</p>
      </footer>

      {/* Find ID Modal */}
      {showFindIdModal && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Find ID"
          onClick={() => setShowFindIdModal(false)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setShowFindIdModal(false)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">Find your Samsung ID</p>
            <p className="layer-popup__desc">
              Enter your recovery mobile number or alternate email to look up
              your registered ID.
            </p>
            <form
              className="support-modal-form"
              onSubmit={(e) => {
                e.preventDefault();
                setFindIdResult(
                  findIdPhone.trim()
                    ? `Matched Samsung account: ${findIdPhone.trim().toLowerCase().includes("@") ? findIdPhone.trim() : "member.galaxy@samsung-pk.demo"}`
                    : "Please enter a recovery phone number or email.",
                );
              }}
            >
              <input
                type="text"
                placeholder="Recovery email or +92 mobile number"
                value={findIdPhone}
                onChange={(e) => setFindIdPhone(e.target.value)}
              />
              {findIdResult && (
                <p className="support-track-msg">{findIdResult}</p>
              )}
              <div className="layer-popup__cta-wrap">
                <button type="submit" className="cta cta--contained cta--black">
                  Search ID
                </button>
                <button
                  type="button"
                  className="cta cta--outlined cta--black"
                  onClick={() => setShowFindIdModal(false)}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div
          className="samsung-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in with QR code"
          onClick={() => setShowQrModal(false)}
        >
          <div className="layer-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="layer-popup__close"
              aria-label="Close modal"
              onClick={() => setShowQrModal(false)}
            >
              <CloseIcon className="icon" />
            </button>
            <p className="layer-popup__title">Sign in with QR code</p>
            <p className="layer-popup__desc">
              Open Camera on your signed-in Galaxy smartphone and scan this code
              to approve sign-in.
            </p>
            <div className="auth-qr-box" aria-hidden="true">
              <svg width="136" height="136" viewBox="0 0 120 120">
                <rect width="120" height="120" fill="#fff" />
                <path
                  fill="#000"
                  d="M10 10h34v34H10V10zm6 6v22h22V16H16zm6 6h10v10H22V22zm54-12h34v34H76V10zm6 6v22h22V16H82zm6 6h10v10H88V22zM10 76h34v34H10V76zm6 6v22h22V82H16zm6 6h10v10H22V88zm30-78h14v10H52V10zm0 16h8v14h-8V26zm10 18h14v10H62V44zm-46 8h16v8H16v-8zm24 0h16v14H40V52zm24 14h20v8H64v-8zm28-14h18v18H92V52zM54 78h12v14H54V78zm20 0h16v10H74V78zm22 14h14v18H96V92zm-28 6h18v12H68V98z"
                />
              </svg>
            </div>
            <div className="layer-popup__cta-wrap">
              <button
                type="button"
                className="cta cta--contained cta--blue"
                onClick={handleQrComplete}
              >
                Simulate Galaxy QR Approval
              </button>
              <button
                type="button"
                className="cta cta--outlined cta--black"
                onClick={() => setShowQrModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
