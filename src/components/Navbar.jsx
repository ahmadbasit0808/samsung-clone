import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SmartLink from "./SmartLink";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  SamsungLogo,
  SearchIcon,
  CartIcon,
  UserIcon,
  MenuIcon,
  CloseIcon,
  OutlinkIcon,
  PrevChevronIcon,
  NextChevronIcon,
  OpenDownIcon,
} from "./Icons";
import { NAV_LEFT_ITEMS, NAV_RIGHT_ITEMS } from "../data/samsungData";

export default function Navbar({
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
  cartCount = 0,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount } = useCart();
  const { user, isAdmin, signOut } = useAuth();

  const [activeDesktopMenu, setActiveDesktopMenu] = useState(null);
  const [renderedMenuId, setRenderedMenuId] = useState(null);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileActiveCategory, setMobileActiveCategory] = useState(null);
  const [mobileOpenGroups, setMobileOpenGroups] = useState({});
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [navHovered, setNavHovered] = useState(false);

  const headerRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const accountTimeoutRef = useRef(null);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setActiveDesktopMenu(null);
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileActiveCategory(null);
  }, [location.pathname, location.search]);

  const allMegamenus = [
    ...NAV_LEFT_ITEMS,
    ...NAV_RIGHT_ITEMS.filter((item) => item.groups.length > 0),
  ];
  const isDesktopMenuOpen = Boolean(activeDesktopMenu);
  const userInitials = user?.name
    ? user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("")
    : "S";
  const displayMenu =
    allMegamenus.find((m) => m.id === (activeDesktopMenu || renderedMenuId)) ||
    null;

  useEffect(() => {
    if (activeDesktopMenu) {
      setRenderedMenuId(activeDesktopMenu);
    }
  }, [activeDesktopMenu]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      const delta = y - lastScrollYRef.current;
      if (y <= 20) {
        setHiddenOnScroll(false);
        lastScrollYRef.current = y;
      } else if (delta > 8 && y > 100) {
        setHiddenOnScroll(true);
        lastScrollYRef.current = y;
      } else if (delta < -8) {
        setHiddenOnScroll(false);
        lastScrollYRef.current = y;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveDesktopMenu(null);
        setAccountDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveDesktopMenu(null);
        setAccountDropdownOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const cancelMenuClose = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  const handleMenuEnter = (id) => {
    cancelMenuClose();
    setAccountDropdownOpen(false);
    setActiveDesktopMenu(id);
  };

  const handleNavMouseEnter = () => {
    cancelMenuClose();
    setNavHovered(true);
  };

  const handleNavMouseLeave = () => {
    setNavHovered(false);
    cancelMenuClose();
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveDesktopMenu(null);
    }, 180);
  };

  const handleAccountEnter = () => {
    if (accountTimeoutRef.current) clearTimeout(accountTimeoutRef.current);
    cancelMenuClose();
    setActiveDesktopMenu(null);
    setAccountDropdownOpen(true);
  };

  const handleAccountLeave = () => {
    if (accountTimeoutRef.current) clearTimeout(accountTimeoutRef.current);
    accountTimeoutRef.current = setTimeout(() => {
      setAccountDropdownOpen(false);
    }, 180);
  };

  const toggleMobileGroup = (groupKey) => {
    setMobileOpenGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const activeMobileItem =
    allMegamenus.find((m) => m.id === mobileActiveCategory) || null;

  const isHomePage =
    location.pathname === "/" ||
    location.pathname === "/pk" ||
    location.pathname === "/pk/";
  const isSolid =
    !isHomePage ||
    scrolled ||
    navHovered ||
    Boolean(activeDesktopMenu) ||
    accountDropdownOpen;
  const isHeaderHidden =
    hiddenOnScroll &&
    !activeDesktopMenu &&
    !accountDropdownOpen &&
    !mobileMenuOpen;
  const badgeCount = totalCount ?? cartCount;

  return (
    <>
      <header
        id="header"
        role="banner"
        ref={headerRef}
        className={isHeaderHidden ? "header--shy-hidden" : ""}
      >
        <nav
          className={`nv00-gnb-v5 nv00-gnb-v5--shy-light ${
            isSolid ? "nv00-gnb-v5--solid" : ""
          }`}
          role="navigation"
          aria-label="main navigation"
          onMouseEnter={handleNavMouseEnter}
          onMouseLeave={handleNavMouseLeave}
        >
          {/* Top Utility Strip (Desktop: Support) */}
          <div className="nv00-gnb-v5__top-utility">
            <div className="nv00-gnb-v5__inner-max">
              <ul
                className="nv00-gnb-v5__l0-menu-list--right"
                aria-label="utility menu"
              >
                <li
                  className="nv00-gnb-v5__right-item"
                  onMouseEnter={() => handleMenuEnter(null)}
                >
                  <SmartLink
                    href="/pk/support/"
                    className="nv00-gnb-v5__right-btn"
                    onClick={() => setActiveDesktopMenu(null)}
                  >
                    Support
                  </SmartLink>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Header Bar */}
          <div className="nv00-gnb-v5__bar">
            <div className="nv00-gnb-v5__inner-max nv00-gnb-v5__bar-inner">
              <SmartLink
                href="/"
                className="nv00-gnb-v5__logo"
                aria-label="Samsung"
                onMouseEnter={() => handleMenuEnter(null)}
              >
                <SamsungLogo className="nv00-gnb-v5__logo-svg" />
              </SmartLink>

              {/* Desktop L0 Navigation */}
              <ul
                className="nv00-gnb-v5__l0-menu-list--left"
                aria-label="main menu"
              >
                {NAV_LEFT_ITEMS.map((item) => {
                  const isActive = activeDesktopMenu === item.id;
                  return (
                    <li
                      key={item.id}
                      className={`nv00-gnb-v5__l0-menu ${isActive ? "is-active" : ""}`}
                      onMouseEnter={() => handleMenuEnter(item.id)}
                    >
                      <SmartLink
                        className="nv00-gnb-v5__l0-menu-link"
                        href={item.href}
                        aria-expanded={isActive}
                        onFocus={() => handleMenuEnter(item.id)}
                      >
                        <span className="nv00-gnb-v5__l0-menu-text">
                          {item.title}
                        </span>
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>

              {/* Right Utility Actions */}
              <ul className="nv00-gnb-v5__utility-list">
                <li
                  className="nv00-gnb-v5__utility-list-item"
                  onMouseEnter={() => handleMenuEnter(null)}
                >
                  <button
                    type="button"
                    className="nv00-gnb-v5__utility nv00-gnb-v5__utility-search"
                    onClick={() => {
                      setActiveDesktopMenu(null);
                      onOpenSearch();
                    }}
                    aria-haspopup="dialog"
                    aria-label="Search"
                    title="Search"
                  >
                    <SearchIcon className="nv00-gnb-v5__utility-icon" />
                    <span className="sr-only">Search</span>
                  </button>
                </li>

                <li
                  className="nv00-gnb-v5__utility-list-item"
                  onMouseEnter={() => handleMenuEnter(null)}
                >
                  <button
                    type="button"
                    className="nv00-gnb-v5__utility nv00-gnb-v5__utility-cart"
                    onClick={() => {
                      setActiveDesktopMenu(null);
                      if (onOpenCart) onOpenCart();
                      else navigate("/pk/cart");
                    }}
                    aria-label="Cart"
                    title="Shopping Basket"
                  >
                    <CartIcon className="nv00-gnb-v5__utility-icon" />
                    {badgeCount > 0 && (
                      <span
                        key={badgeCount}
                        className="gnb-cart-count gnb-cart-count--pop"
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                </li>

                <li
                  className="nv00-gnb-v5__utility-list-item nv00-gnb-v5__user-wrap"
                  onMouseEnter={handleAccountEnter}
                  onMouseLeave={handleAccountLeave}
                >
                  <button
                    type="button"
                    className="nv00-gnb-v5__utility nv00-gnb-v5__utility-user"
                    onClick={() => {
                      setActiveDesktopMenu(null);
                      setAccountDropdownOpen((prev) => !prev);
                    }}
                    aria-expanded={accountDropdownOpen}
                    aria-label="Manage Account"
                    title="Account"
                  >
                    <UserIcon className="nv00-gnb-v5__utility-icon" />
                  </button>

                  <div
                    className={`nv00-gnb-v5__utility-menu-list ${
                      accountDropdownOpen ? "is-open" : ""
                    }`}
                    role="menu"
                    aria-label="account"
                    aria-hidden={!accountDropdownOpen}
                  >
                    <ul className="nv00-gnb-v5__utility-menu-wrap">
                      {user ? (
                        <>
                          <li>
                            <SmartLink
                              className="nv00-gnb-v5__utility-menu nv00-gnb-v5__utility-menu--sign-in nv00-gnb-v5__utility-menu--user"
                              href="/pk/profile"
                              onClick={() => setAccountDropdownOpen(false)}
                            >
                              <span
                                className="nv00-gnb-v5__user-avatar"
                                aria-hidden="true"
                              >
                                {userInitials}
                              </span>
                              <span>{user.name}</span>
                            </SmartLink>
                          </li>
                          <li>
                            <SmartLink
                              className="nv00-gnb-v5__utility-menu"
                              href="/pk/orders"
                              onClick={() => setAccountDropdownOpen(false)}
                            >
                              My Orders
                            </SmartLink>
                          </li>
                          <li>
                            <button
                              type="button"
                              className="nv00-gnb-v5__utility-menu"
                              onClick={() => {
                                signOut();
                                setAccountDropdownOpen(false);
                              }}
                            >
                              Sign out
                            </button>
                          </li>
                        </>
                      ) : (
                        <>
                          <li>
                            <button
                              type="button"
                              className="nv00-gnb-v5__utility-menu nv00-gnb-v5__utility-menu--sign-in"
                              onClick={() => {
                                setAccountDropdownOpen(false);
                                navigate("/pk/signin");
                              }}
                            >
                              Log-In/Sign-Up
                            </button>
                          </li>
                          <li>
                            <SmartLink
                              className="nv00-gnb-v5__utility-menu"
                              href="/pk/orders"
                              onClick={() => setAccountDropdownOpen(false)}
                            >
                              My Orders &amp; Profile
                            </SmartLink>
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                </li>

                <li className="nv00-gnb-v5__utility-list-item nv00-gnb-v5--mobile-only">
                  <button
                    type="button"
                    className="nv00-gnb-v5__utility nv00-gnb-v5__utility-hamburger"
                    onClick={() => {
                      setMobileActiveCategory(null);
                      setMobileMenuOpen(true);
                    }}
                    aria-expanded={mobileMenuOpen}
                    aria-haspopup="true"
                    aria-label="Open Navigation"
                  >
                    <MenuIcon className="nv00-gnb-v5__utility-icon" />
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Desktop Megamenu Container (always mounted for silky open & close transitions) */}
          <div
            className={`nv00-gnb-v5__l1-menu-container ${isDesktopMenuOpen ? "is-open" : ""}`}
            aria-hidden={!isDesktopMenuOpen}
            onMouseEnter={cancelMenuClose}
          >
            {displayMenu && (
              <div className="nv00-gnb-v5__inner-max nv00-gnb-v5__l1-menu-inner">
                {displayMenu.highlights.length > 0 && (
                  <div className="nv00-gnb-v5__l1-highlights">
                    <p className="nv00-gnb-v5__l1-highlights-title">
                      {displayMenu.highlightsTitle}
                    </p>
                    <ul
                      className={`nv00-gnb-v5__l2-highlights-grid ${
                        displayMenu.highlights.length <= 4 ? "is-compact" : ""
                      }`}
                    >
                      {displayMenu.highlights.map((hl) => (
                        <li
                          key={hl.text}
                          className="nv00-gnb-v5__l2-highlights-item"
                        >
                          <SmartLink
                            className="nv00-gnb-v5__l2-highlights-link"
                            href={hl.href}
                          >
                            <div
                              className={`nv00-gnb-v5__l2-highlights-image ${
                                hl.fullBleed
                                  ? "nv00-gnb-v5__l2-highlights-image--full-bleed"
                                  : ""
                              }`}
                            >
                              <img src={hl.img} alt={hl.text} loading="lazy" />
                            </div>
                            <span className="nv00-gnb-v5__l2-highlights-text">
                              {hl.text}
                            </span>
                          </SmartLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div
                  className={`nv00-gnb-v5__l1-groups ${
                    displayMenu.highlights.length === 0
                      ? "nv00-gnb-v5__l1-groups--wide"
                      : ""
                  }`}
                >
                  {displayMenu.groups.map((group, idx) => (
                    <div
                      key={`${group.title}-${idx}`}
                      className="nv00-gnb-v5__l1-menu"
                    >
                      {group.title && (
                        <p className="nv00-gnb-v5__l1-menu-title">
                          {group.href ? (
                            <SmartLink href={group.href}>
                              {group.title}
                            </SmartLink>
                          ) : (
                            group.title
                          )}
                        </p>
                      )}
                      <ul className="nv00-gnb-v5__l2-menu-list">
                        {group.items.map((link) => (
                          <li
                            key={link.text}
                            className="nv00-gnb-v5__l2-menu-item"
                          >
                            <SmartLink
                              className="nv00-gnb-v5__l2-menu-link"
                              href={link.href}
                              target={link.external ? "_blank" : undefined}
                              rel={
                                link.external
                                  ? "noreferrer noopener"
                                  : undefined
                              }
                            >
                              <span>{link.text}</span>
                              {link.external && (
                                <OutlinkIcon className="nv00-gnb-v5__mini-outlink" />
                              )}
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Backdrop dim rendered outside <header> so it NEVER covers <nav> */}
      <div
        className={`nv00-gnb-v5__dim ${isDesktopMenuOpen ? "is-open" : ""}`}
        onClick={() => setActiveDesktopMenu(null)}
        aria-hidden="true"
      />

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="nv00-gnb-v5__mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="nv00-gnb-v5__mobile-backdrop"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="nv00-gnb-v5__mobile-panel">
            <div className="nv00-gnb-v5__mobile-top">
              {activeMobileItem ? (
                <button
                  type="button"
                  className="nv00-gnb-v5__backward-btn"
                  onClick={() => setMobileActiveCategory(null)}
                  aria-label="Back"
                >
                  <PrevChevronIcon className="icon" />
                  <span>{activeMobileItem.title}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="nv00-gnb-v5__mobile-search-btn"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                >
                  <SearchIcon className="icon" />
                  <span>Search</span>
                </button>
              )}
              <button
                type="button"
                className="nv00-gnb-v5__close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <CloseIcon className="icon" />
              </button>
            </div>

            <div className="nv00-gnb-v5__mobile-body">
              {!activeMobileItem ? (
                <>
                  <ul className="nv00-gnb-v5__mobile-l0-list">
                    {NAV_LEFT_ITEMS.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="nv00-gnb-v5__mobile-l0-btn"
                          onClick={() => setMobileActiveCategory(item.id)}
                        >
                          <span>{item.title}</span>
                          <NextChevronIcon className="icon" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="nv00-gnb-v5__mobile-divider" />

                  <ul className="nv00-gnb-v5__mobile-l0-list">
                    <li>
                      <SmartLink
                        href="/pk/support/"
                        className="nv00-gnb-v5__mobile-l0-btn"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span>Support</span>
                      </SmartLink>
                    </li>
                  </ul>

                  <div className="nv00-gnb-v5__mobile-divider" />

                  <div className="nv00-gnb-v5__mobile-user-links">
                    <button
                      type="button"
                      className="nv00-gnb-v5__mobile-user-link"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate(user ? "/pk/profile" : "/pk/signin");
                      }}
                    >
                      {user ? (
                        <span
                          className="nv00-gnb-v5__user-avatar"
                          aria-hidden="true"
                        >
                          {userInitials}
                        </span>
                      ) : (
                        <UserIcon className="icon" />
                      )}
                      <span>{user ? user.name : "Log-In / Sign-Up"}</span>
                    </button>
                    {user ? (
                      <>
                        <SmartLink
                          className="nv00-gnb-v5__mobile-sub-link"
                          href="/pk/orders"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          My Orders
                        </SmartLink>
                        <button
                          type="button"
                          className="nv00-gnb-v5__mobile-sub-link nv00-gnb-v5__mobile-signout-btn"
                          onClick={() => {
                            signOut();
                            setMobileMenuOpen(false);
                          }}
                        >
                          Sign out
                        </button>
                      </>
                    ) : (
                      <SmartLink
                        className="nv00-gnb-v5__mobile-sub-link"
                        href="/pk/orders"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        My Orders &amp; Profile
                      </SmartLink>
                    )}
                  </div>
                </>
              ) : (
                <div className="nv00-gnb-v5__mobile-submenu">
                  {activeMobileItem.highlights.length > 0 && (
                    <div className="nv00-gnb-v5__mobile-highlights">
                      <p className="nv00-gnb-v5__mobile-section-label">
                        {activeMobileItem.highlightsTitle}
                      </p>
                      <div className="nv00-gnb-v5__mobile-hl-grid">
                        {activeMobileItem.highlights.map((hl) => (
                          <SmartLink
                            key={hl.text}
                            href={hl.href}
                            className="nv00-gnb-v5__mobile-hl-card"
                          >
                            <img src={hl.img} alt={hl.text} loading="lazy" />
                            <span>{hl.text}</span>
                          </SmartLink>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMobileItem.groups.map((group, idx) => {
                    const key = `${activeMobileItem.id}-${idx}`;
                    const open = mobileOpenGroups[key] ?? true;
                    return (
                      <div key={key} className="nv00-gnb-v5__mobile-accordion">
                        <button
                          type="button"
                          className="nv00-gnb-v5__mobile-accordion-btn"
                          onClick={() => toggleMobileGroup(key)}
                          aria-expanded={open}
                        >
                          <span>{group.title || activeMobileItem.title}</span>
                          <OpenDownIcon
                            className={`icon ${open ? "is-rotated" : ""}`}
                          />
                        </button>
                        {open && (
                          <ul className="nv00-gnb-v5__mobile-accordion-list">
                            {group.items.map((link) => (
                              <li key={link.text}>
                                <SmartLink
                                  href={link.href}
                                  target={link.external ? "_blank" : undefined}
                                  rel={
                                    link.external
                                      ? "noreferrer noopener"
                                      : undefined
                                  }
                                >
                                  {link.text}
                                </SmartLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
