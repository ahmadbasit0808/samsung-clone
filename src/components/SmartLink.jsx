import React from "react";
import { Link } from "react-router-dom";

export function resolveInternalRoute(href) {
  if (!href) return null;
  if (href === "/") return "/";

  try {
    const u = href.startsWith("http")
      ? new URL(href)
      : new URL(href, "https://www.samsung.com");
    const p = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
    const search = u.search || "";

    if (u.hostname === "shop.samsung.com" && p === "/pk/cart/") {
      return "/pk/cart";
    }
    if (p === "/pk/cart/") {
      return "/pk/cart";
    }
    if (u.hostname === "account.samsung.com") {
      if (p.includes("signup") || p.includes("create")) return "/pk/signup";
      return "/pk/signin";
    }
    if (p === "/pk/signin/" || p === "/pk/account/signin/") return "/pk/signin";
    if (p === "/pk/signup/" || p === "/pk/account/signup/") return "/pk/signup";
    if (
      p === "/pk/profile/" ||
      p === "/pk/mypage/" ||
      p === "/pk/account/profile/"
    ) {
      return `/pk/profile${search}`;
    }
    if (p === "/pk/orders/") return `/pk/orders${search}`;
    if (p === "/pk/addresses/") return `/pk/addresses${search}`;
    if (p === "/pk/admin/" || p.startsWith("/pk/admin/")) return "/pk/admin";
    if (p === "/pk/support/" || p.startsWith("/pk/support/"))
      return "/pk/support/";
    if (p === "/pk/info/privacy/" || p === "/pk/privacy/")
      return "/pk/info/privacy/";
    if (
      p === "/pk/info/legal/" ||
      p === "/pk/terms/" ||
      p === "/pk/terms-and-conditions/"
    )
      return "/pk/info/legal/";
    if (p === "/pk/trade-in/") return "/pk/trade-in/";
    if (p === "/pk/installment-program/") return "/pk/installment-program/";
    if (p === "/pk/offer/buy-now-pay-later/")
      return "/pk/offer/buy-now-pay-later/";
    if (p === "/pk/offer/samsung-extended-warranty/")
      return "/pk/offer/samsung-extended-warranty/";
    if (
      p ===
      "/pk/shop-faq/delivery-and-installations/is-there-self-pick-up-option/"
    ) {
      return "/pk/shop-faq/delivery-and-installations/is-there-self-pick-up-option/";
    }
    if (p.startsWith("/pk/shop-faq/delivery-and-installations")) {
      return "/pk/shop-faq/delivery-and-installations/";
    }
    if (u.hostname === "www.samsung.com") {
      if (p === "/pk/" || p === "/") return "/";
      if (p === "/pk/offer/") return "/pk/offer/";

      // Smartphones Finder & Series
      if (
        p === "/pk/smartphones/" ||
        p === "/pk/smartphones/all-smartphones/"
      ) {
        return `/pk/smartphones/all-smartphones/${search}`;
      }
      if (p === "/pk/smartphones/galaxy-s/")
        return "/pk/smartphones/all-smartphones/?series=Galaxy+S";
      if (p === "/pk/smartphones/galaxy-z/")
        return "/pk/smartphones/all-smartphones/?series=Galaxy+Z";
      if (p === "/pk/smartphones/galaxy-a/")
        return "/pk/smartphones/all-smartphones/?series=Galaxy+A";
      if (p === "/pk/smartphones/compare/")
        return "/pk/smartphones/all-smartphones/?compare=1";
      if (
        p ===
        "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/"
      ) {
        return "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/";
      }
      if (
        p ===
        "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy/"
      ) {
        return "/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy/";
      }
      if (p.startsWith("/pk/smartphones/") && p.endsWith("/buy/")) {
        const modelParam = u.searchParams.get("modelCode");
        const parts = p.split("/").filter(Boolean);
        const slug = parts[parts.length - 2] || "galaxy-a08";
        return `/pk/buy/${slug}${modelParam ? `?modelCode=${modelParam}` : ""}`;
      }
      if (p.startsWith("/pk/smartphones/")) {
        const slug = p.split("/").filter(Boolean).pop() || "galaxy-a08";
        return `/pk/product/${slug}`;
      }

      // TVs Finder & Filters (excluding vision-ai-tv & informational guides per user scope)
      if (p === "/pk/tvs/" || p === "/pk/tvs/all-tvs/") {
        if (search.includes("neo-qled-tv+8k"))
          return "/pk/tvs/all-tvs/?series=Neo+QLED+8K";
        if (search.includes("neo-qled-tv+4k"))
          return "/pk/tvs/all-tvs/?series=Neo+QLED+4K";
        if (search.includes("qled-tv+4k"))
          return "/pk/tvs/all-tvs/?series=QLED";
        if (search.includes("crystal-uhd"))
          return "/pk/tvs/all-tvs/?series=Crystal+UHD";
        if (search.includes("98-inch")) return "/pk/tvs/all-tvs/?sub=98";
        if (search.includes("83-85-inch") || search.includes("75-77-inch"))
          return "/pk/tvs/all-tvs/?sub=75-85";
        if (
          search.includes("65-inch") ||
          search.includes("55-inch") ||
          search.includes("48-50-inch")
        )
          return "/pk/tvs/all-tvs/?sub=55-65";
        if (search.includes("40-43-inch") || search.includes("32-inch"))
          return "/pk/tvs/all-tvs/?sub=32-43";
        return `/pk/tvs/all-tvs/${search}`;
      }
      if (p === "/pk/tvs/oled-tv/") return "/pk/tvs/all-tvs/?series=OLED";
      if (p === "/pk/tvs/neo-qled-tvs/")
        return "/pk/tvs/all-tvs/?series=Neo+QLED+4K";
      if (p === "/pk/tvs/qled-tv/") return "/pk/tvs/all-tvs/?series=QLED";
      if (p === "/pk/lifestyle-tvs/all-lifestyle-tvs/")
        return "/pk/tvs/all-tvs/?series=The+Frame";
      if (p.startsWith("/pk/lifestyle-tvs/the-frame/")) {
        return "/pk/product/ls03f-65-inch-art-store-black-qa65ls03fausmm?modelCode=QA65LS03FAUSMM";
      }

      // Monitors Finder & Filters
      if (p === "/pk/monitors/" || p === "/pk/monitors/all-monitors/") {
        if (search.includes("gaming"))
          return "/pk/monitors/all-monitors/?series=Odyssey+Gaming";
        if (search.includes("4k-uhd"))
          return "/pk/monitors/all-monitors/?sub=qhd-4k";
        return `/pk/monitors/all-monitors/${search}`;
      }
      if (p === "/pk/monitors/high-resolution/")
        return "/pk/monitors/all-monitors/?series=ViewFinity";
      if (p === "/pk/monitors/ultra-wide/")
        return "/pk/monitors/all-monitors/?sub=ultrawide";
      if (p === "/pk/monitors/curved/")
        return "/pk/monitors/all-monitors/?sub=curved";
      if (p === "/pk/monitors/full-hd-1080p/")
        return "/pk/monitors/all-monitors/?sub=full-hd";
      if (p === "/pk/monitors/oled/")
        return "/pk/monitors/all-monitors/?series=Odyssey+Gaming";

      // Watches Finder & Filters
      if (p === "/pk/watches/" || p === "/pk/watches/all-watches/") {
        if (search.includes("galaxy-watch-classic"))
          return "/pk/watches/all-watches/?series=Galaxy+Watch+Classic";
        if (search.includes("galaxy-watch-ultra"))
          return "/pk/watches/all-watches/?sub=44mm";
        if (search.includes("galaxy-watch"))
          return "/pk/watches/all-watches/?series=Galaxy+Watch";
        return `/pk/watches/all-watches/${search}`;
      }
      if (p === "/pk/watches/compare/")
        return "/pk/watches/all-watches/?compare=1";

      // Galaxy Buds / Audio Sound Finder & Filters
      if (
        p === "/pk/audio-sound/" ||
        p === "/pk/audio-sound/all-audio-sound/" ||
        p === "/pk/audio-sound/galaxy-buds/"
      ) {
        if (search.includes("galaxy-buds-pro"))
          return "/pk/audio-sound/all-audio-sound/?series=Galaxy+Buds+Pro";
        if (search.includes("galaxy-buds-fe"))
          return "/pk/audio-sound/all-audio-sound/?series=Galaxy+Buds+FE";
        if (search.includes("galaxy-buds-core"))
          return "/pk/audio-sound/all-audio-sound/?series=Galaxy+Buds+Core";
        if (search.includes("galaxy-buds"))
          return "/pk/audio-sound/all-audio-sound/?series=Galaxy+Buds";
        return `/pk/audio-sound/all-audio-sound/${search}`;
      }
      if (p === "/pk/audio-sound/compare/")
        return "/pk/audio-sound/all-audio-sound/?compare=1";

      // Galaxy Tablets Finder & Filters
      if (p === "/pk/tablets/" || p === "/pk/tablets/all-tablets/") {
        return `/pk/tablets/all-tablets/${search}`;
      }
      if (p === "/pk/tablets/galaxy-tab-s/")
        return "/pk/tablets/all-tablets/?series=Galaxy+Tab+S";
      if (p === "/pk/tablets/galaxy-tab-a/")
        return "/pk/tablets/all-tablets/?series=Galaxy+Tab+A";
      if (p === "/pk/tablets/compare/")
        return "/pk/tablets/all-tablets/?compare=1";
      if (
        p === "/pk/tablets/galaxy-tab-s12/buy/" ||
        p === "/pk/tablets/galaxy-tab-s/buy/"
      ) {
        return "/pk/buy/galaxy-tab-s12-ultra-gray-256gb-sm-x940nzaamea?modelCode=SM-X940NZAAMEA";
      }

      // Direct internal PDP / Buy / Category paths
      if (p.startsWith("/pk/product/") || p.startsWith("/pk/buy/")) {
        return u.pathname + u.search;
      }

      // Catch-all product routes within cloned categories (Watches, Buds, Tablets, TVs, Monitors)
      if (
        (p.startsWith("/pk/watches/") &&
          !p.endsWith("/all-watches/") &&
          !p.endsWith("/compare/")) ||
        (p.startsWith("/pk/audio-sound/") &&
          !p.endsWith("/all-audio-sound/") &&
          !p.endsWith("/compare/") &&
          !p.endsWith("/galaxy-buds/")) ||
        (p.startsWith("/pk/tablets/") &&
          !p.endsWith("/all-tablets/") &&
          !p.endsWith("/compare/") &&
          !p.endsWith("/galaxy-tab-s/") &&
          !p.endsWith("/galaxy-tab-a/")) ||
        (p.startsWith("/pk/monitors/") && !p.endsWith("/all-monitors/")) ||
        (p.startsWith("/pk/tvs/") && !p.endsWith("/all-tvs/"))
      ) {
        const parts = p.split("/").filter(Boolean);
        const isBuy = p.endsWith("/buy/");
        const slug = isBuy ? parts[parts.length - 2] : parts[parts.length - 1];
        const modelParam = u.searchParams.get("modelCode");
        return `/${isBuy ? "pk/buy" : "pk/product"}/${slug}${
          modelParam ? `?modelCode=${modelParam}` : ""
        }`;
      }

      // Final safety fallback: NEVER redirect any samsung.com URL off-site
      if (p.includes("/tvs/") || p.includes("/lifestyle-tvs/"))
        return "/pk/tvs/all-tvs/";
      if (p.includes("/monitors/")) return "/pk/monitors/all-monitors/";
      if (p.includes("/watches/")) return "/pk/watches/all-watches/";
      if (p.includes("/audio-sound/"))
        return "/pk/audio-sound/all-audio-sound/";
      if (p.includes("/tablets/")) return "/pk/tablets/all-tablets/";
      if (p.includes("/smartphones/"))
        return "/pk/smartphones/all-smartphones/";
      if (p.includes("/offer/")) return "/pk/offer/";
      if (p.includes("/support/")) return "/pk/support/";
      return "/";
    }

    // Any other *.samsung.com host stays inside our app
    if (u.hostname.endsWith("samsung.com")) {
      return "/pk/offer/";
    }
  } catch {
    return href.startsWith("/") ? href : null;
  }

  // Relative paths starting with '/' always stay inside our React Router app
  if (href.startsWith("/")) {
    return href;
  }
  return null;
}

export default function SmartLink({
  href,
  children,
  className,
  target,
  rel,
  onClick,
  ...rest
}) {
  const internal = resolveInternalRoute(href);
  if (internal) {
    return (
      <Link to={internal} className={className} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      target={target}
      rel={rel}
      onClick={onClick}
      {...rest}
    >
      {children}
    </a>
  );
}
