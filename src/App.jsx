import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Link,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import SearchModal from "./components/SearchModal";
import LayerDialog from "./components/LayerDialog";
import Footer from "./components/Footer";
import FloatingWidgets from "./components/FloatingWidgets";
import HomePage from "./pages/HomePage";
import OfferPage from "./pages/OfferPage";
import SmartphonesPage from "./pages/SmartphonesPage";
import CategoryFinderPage from "./pages/CategoryFinderPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductBuyPage from "./pages/ProductBuyPage";
import CartPage from "./pages/CartPage";
import SupportPage from "./pages/SupportPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import InfoProgramPage from "./pages/InfoProgramPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import { useCart } from "./context/CartContext";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useCart();

  const isAuthRoute =
    location.pathname.startsWith("/pk/signin") ||
    location.pathname.startsWith("/pk/signup") ||
    location.pathname.startsWith("/pk/account/");
  const isAdminRoute = location.pathname.startsWith("/pk/admin");
  const hideStoreChrome = isAuthRoute || isAdminRoute;

  return (
    <div className="samsung-app">
      <ScrollToTop />

      {!hideStoreChrome && (
        <Navbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCart={() => navigate("/pk/cart")}
          onOpenAuth={() => setDialogMode("auth")}
        />
      )}

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <LayerDialog mode={dialogMode} onClose={() => setDialogMode(null)} />

      <div key={location.pathname} className="page-transition-wrap">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pk" element={<HomePage />} />
          <Route path="/pk/" element={<HomePage />} />

          <Route path="/pk/offer" element={<OfferPage />} />
          <Route path="/pk/offer/" element={<OfferPage />} />

          <Route path="/pk/smartphones" element={<SmartphonesPage />} />
          <Route
            path="/pk/smartphones/all-smartphones"
            element={<SmartphonesPage />}
          />
          <Route
            path="/pk/smartphones/all-smartphones/"
            element={<SmartphonesPage />}
          />

          {/* Priority 1 Category Finders (TVs, Monitors, Watches, Buds, Tablets) */}
          <Route
            path="/pk/tvs"
            element={<CategoryFinderPage categoryId="tvs" />}
          />
          <Route
            path="/pk/tvs/all-tvs"
            element={<CategoryFinderPage categoryId="tvs" />}
          />
          <Route
            path="/pk/tvs/all-tvs/"
            element={<CategoryFinderPage categoryId="tvs" />}
          />

          <Route
            path="/pk/monitors"
            element={<CategoryFinderPage categoryId="monitors" />}
          />
          <Route
            path="/pk/monitors/all-monitors"
            element={<CategoryFinderPage categoryId="monitors" />}
          />
          <Route
            path="/pk/monitors/all-monitors/"
            element={<CategoryFinderPage categoryId="monitors" />}
          />

          <Route
            path="/pk/watches"
            element={<CategoryFinderPage categoryId="watches" />}
          />
          <Route
            path="/pk/watches/all-watches"
            element={<CategoryFinderPage categoryId="watches" />}
          />
          <Route
            path="/pk/watches/all-watches/"
            element={<CategoryFinderPage categoryId="watches" />}
          />

          <Route
            path="/pk/audio-sound"
            element={<CategoryFinderPage categoryId="buds" />}
          />
          <Route
            path="/pk/audio-sound/all-audio-sound"
            element={<CategoryFinderPage categoryId="buds" />}
          />
          <Route
            path="/pk/audio-sound/all-audio-sound/"
            element={<CategoryFinderPage categoryId="buds" />}
          />

          <Route
            path="/pk/tablets"
            element={<CategoryFinderPage categoryId="tablets" />}
          />
          <Route
            path="/pk/tablets/all-tablets"
            element={<CategoryFinderPage categoryId="tablets" />}
          />
          <Route
            path="/pk/tablets/all-tablets/"
            element={<CategoryFinderPage categoryId="tablets" />}
          />

          <Route
            path="/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd"
            element={<ProductDetailPage />}
          />
          <Route
            path="/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/"
            element={<ProductDetailPage />}
          />
          <Route
            path="/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy"
            element={<ProductBuyPage />}
          />
          <Route
            path="/pk/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdpkd/buy/"
            element={<ProductBuyPage />}
          />

          <Route path="/pk/product/:slug" element={<ProductDetailPage />} />
          <Route path="/pk/product/:slug/" element={<ProductDetailPage />} />
          <Route path="/pk/buy/:slug" element={<ProductBuyPage />} />
          <Route path="/pk/buy/:slug/" element={<ProductBuyPage />} />

          <Route path="/pk/cart" element={<CartPage />} />
          <Route path="/pk/cart/" element={<CartPage />} />

          <Route path="/pk/support" element={<SupportPage />} />
          <Route path="/pk/support/*" element={<SupportPage />} />

          <Route
            path="/pk/signin"
            element={<AuthPage initialMode="signin" />}
          />
          <Route
            path="/pk/account/signin"
            element={<AuthPage initialMode="signin" />}
          />
          <Route
            path="/pk/signup"
            element={<AuthPage initialMode="signup" />}
          />
          <Route
            path="/pk/account/signup"
            element={<AuthPage initialMode="signup" />}
          />

          {/* User Profile, My Orders & Saved Addresses */}
          <Route
            path="/pk/profile"
            element={<ProfilePage initialTab="profile" />}
          />
          <Route
            path="/pk/profile/"
            element={<ProfilePage initialTab="profile" />}
          />
          <Route
            path="/pk/mypage"
            element={<ProfilePage initialTab="profile" />}
          />
          <Route
            path="/pk/orders"
            element={<ProfilePage initialTab="orders" />}
          />
          <Route
            path="/pk/orders/"
            element={<ProfilePage initialTab="orders" />}
          />
          <Route
            path="/pk/addresses"
            element={<ProfilePage initialTab="addresses" />}
          />
          <Route
            path="/pk/addresses/"
            element={<ProfilePage initialTab="addresses" />}
          />

          {/* Legal & Privacy (Footer + Auth links) */}
          <Route
            path="/pk/info/privacy"
            element={<InfoProgramPage pageKey="privacy" />}
          />
          <Route
            path="/pk/info/privacy/"
            element={<InfoProgramPage pageKey="privacy" />}
          />
          <Route
            path="/pk/privacy"
            element={<InfoProgramPage pageKey="privacy" />}
          />
          <Route
            path="/pk/privacy/"
            element={<InfoProgramPage pageKey="privacy" />}
          />

          <Route
            path="/pk/info/legal"
            element={<InfoProgramPage pageKey="legal" />}
          />
          <Route
            path="/pk/info/legal/"
            element={<InfoProgramPage pageKey="legal" />}
          />
          <Route
            path="/pk/terms"
            element={<InfoProgramPage pageKey="legal" />}
          />
          <Route
            path="/pk/terms/"
            element={<InfoProgramPage pageKey="legal" />}
          />
          <Route
            path="/pk/terms-and-conditions"
            element={<InfoProgramPage pageKey="legal" />}
          />
          <Route
            path="/pk/terms-and-conditions/"
            element={<InfoProgramPage pageKey="legal" />}
          />

          {/* Programs, Offers & Shop FAQs */}
          <Route
            path="/pk/trade-in"
            element={<InfoProgramPage pageKey="trade-in" />}
          />
          <Route
            path="/pk/trade-in/"
            element={<InfoProgramPage pageKey="trade-in" />}
          />
          <Route
            path="/pk/installment-program"
            element={<InfoProgramPage pageKey="installment-program" />}
          />
          <Route
            path="/pk/installment-program/"
            element={<InfoProgramPage pageKey="installment-program" />}
          />
          <Route
            path="/pk/offer/buy-now-pay-later"
            element={<InfoProgramPage pageKey="buy-now-pay-later" />}
          />
          <Route
            path="/pk/offer/buy-now-pay-later/"
            element={<InfoProgramPage pageKey="buy-now-pay-later" />}
          />
          <Route
            path="/pk/offer/samsung-extended-warranty"
            element={<InfoProgramPage pageKey="samsung-extended-warranty" />}
          />
          <Route
            path="/pk/offer/samsung-extended-warranty/"
            element={<InfoProgramPage pageKey="samsung-extended-warranty" />}
          />
          <Route
            path="/pk/shop-faq/delivery-and-installations"
            element={<InfoProgramPage pageKey="delivery-faq" />}
          />
          <Route
            path="/pk/shop-faq/delivery-and-installations/*"
            element={<InfoProgramPage pageKey="delivery-faq" />}
          />

          <Route path="/pk/admin" element={<AdminDashboardPage />} />
          <Route path="/pk/admin/*" element={<AdminDashboardPage />} />

          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      {toast && (
        <div className="pk-cart-toast" role="status" aria-live="polite">
          <span>{toast}</span>
          <Link to="/pk/cart" className="pk-cart-toast__link">
            View Basket
          </Link>
        </div>
      )}

      {!hideStoreChrome && <Footer />}

      {!hideStoreChrome && <FloatingWidgets />}
    </div>
  );
}
