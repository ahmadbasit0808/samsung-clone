import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  fetchStorefrontBootstrap,
  insertOrderDb,
  updateOrderStatusDb,
  updateOrderReviewDb,
  updateOrderReturnDb,
  insertSupportTicketDb,
  updateSupportTicketDb,
  updateProductOverrideDb,
  insertCustomProductDb,
  updateStoreSettingsDb,
  insertVoucherDb,
  toggleVoucherDb,
  deleteVoucherDb,
  toggleStoreActiveDb,
} from "../lib/dbService";

const EMPTY_STORE_STATE = {
  orders: [],
  tickets: [],
  vouchers: [],
  stores: [],
  products: [],
  settings: {
    promoBannerEnabled: true,
    promoBannerText: "",
    freeShippingEnabled: true,
    helplineNumber: "0800 72678",
  },
  customers: [],
};

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { authLoading, isAdmin, user } = useAuth();
  const [state, setState] = useState(EMPTY_STORE_STATE);
  const [dbProfiles, setDbProfiles] = useState([]);
  const [productConfigurators, setProductConfigurators] = useState({});
  const [productRichDetails, setProductRichDetails] = useState({});
  const [dbSyncStatus, setDbSyncStatus] = useState(
    isSupabaseConfigured ? "connecting" : "unconfigured",
  );

  const refreshFromDb = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setDbSyncStatus("unconfigured");
      return;
    }
    if (authLoading) return;
    setDbSyncStatus("connecting");
    try {
      const boot = await fetchStorefrontBootstrap({
        isAdmin,
        userId: isAdmin ? null : user?.id,
      });
      if (!boot) return;
      setState((prev) => ({
        ...prev,
        orders: Array.isArray(boot.orders) ? boot.orders : [],
        tickets: Array.isArray(boot.tickets) ? boot.tickets : [],
        vouchers: Array.isArray(boot.vouchers) ? boot.vouchers : [],
        stores: Array.isArray(boot.stores) ? boot.stores : [],
        products: Array.isArray(boot.products) ? boot.products : [],
        settings: boot.settings
          ? { ...prev.settings, ...boot.settings }
          : prev.settings,
      }));
      setDbProfiles(Array.isArray(boot.profiles) ? boot.profiles : []);
      if (boot.productConfigurators)
        setProductConfigurators(boot.productConfigurators);
      if (boot.productRichDetails)
        setProductRichDetails(boot.productRichDetails);
      setDbSyncStatus("connected");
    } catch {
      setDbSyncStatus("error");
    }
  }, [authLoading, isAdmin, user?.id]);

  const persistAdminWrite = async (write) => {
    try {
      await write();
      return true;
    } catch (error) {
      console.error("[AdminContext] Database write failed", error);
      await refreshFromDb();
      setDbSyncStatus("error");
      return false;
    }
  };

  useEffect(() => {
    refreshFromDb();
  }, [refreshFromDb]);

  // Actions exposed to Admin Dashboard & live storefront (100% Supabase-backed)
  const recordOrder = async (order) => {
    const newOrder = {
      id: order.id || `PK-SAM-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "Processing",
      ...order,
    };
    try {
      await insertOrderDb(newOrder);
    } catch (error) {
      console.error("[AdminContext] Order could not be saved", error);
      await refreshFromDb();
      setDbSyncStatus("error");
      throw new Error("We could not save your order. Please try again.");
    }
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
    }));
    return newOrder;
  };

  const updateOrderStatus = (orderId, status) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    persistAdminWrite(() => updateOrderStatusDb(orderId, status));
  };

  const submitOrderReview = (orderId, { rating, comment }) => {
    const review = {
      rating: Number(rating) || 5,
      comment: String(comment || "").trim(),
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, review } : o)),
    }));
    persistAdminWrite(() => updateOrderReviewDb(orderId, review));
  };

  const requestOrderReturn = (
    orderId,
    { reason, notes, customerName, customerEmail, city },
  ) => {
    const reqId = `PK-RET-${Math.floor(10000 + Math.random() * 89999)}`;
    const returnRequest = {
      id: reqId,
      reason: reason || "Product issue / return requested",
      notes: String(notes || "").trim(),
      requestedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "Return Requested",
    };
    let createdTicket = null;
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      createdTicket = {
        id: reqId,
        type: "Return Request",
        customer: customerName || targetOrder?.customerName || "Customer",
        email: customerEmail || targetOrder?.customerEmail || "",
        modelCode: orderId,
        city: city || targetOrder?.city || "Pakistan",
        subject: `Return Request for ${orderId}: ${returnRequest.reason}`,
        message:
          returnRequest.notes ||
          `Customer requested a return for order ${orderId} (${targetOrder?.itemsSummary || "Samsung Order"}).`,
        status: "Open",
        reply: "",
        createdAt: returnRequest.requestedAt,
      };
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: "Return Requested", returnRequest }
            : o,
        ),
        tickets: [createdTicket, ...prev.tickets],
      };
    });
    persistAdminWrite(() =>
      updateOrderReturnDb(orderId, returnRequest, createdTicket),
    );
    return returnRequest;
  };

  const recordSupportTicket = async (ticket) => {
    const nextTicket = {
      id: ticket.id || `PK-SUP-${Math.floor(10000 + Math.random() * 89999)}`,
      type: ticket.type || "Online Support",
      status: "Open",
      reply: "",
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      ...ticket,
    };
    const saved = await persistAdminWrite(() =>
      insertSupportTicketDb(nextTicket),
    );
    if (!saved) {
      throw new Error("We could not save your support request. Please retry.");
    }
    setState((prev) => ({
      ...prev,
      tickets: [nextTicket, ...prev.tickets],
    }));
    return nextTicket;
  };

  const updateTicket = (ticketId, patch) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, ...patch } : t,
      ),
    }));
    persistAdminWrite(() => updateSupportTicketDb(ticketId, patch));
  };

  const updateProductOverride = (sku, patch) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.sku === sku ? { ...p, ...patch } : p,
      ),
    }));
    persistAdminWrite(() => updateProductOverrideDb(sku, patch));
  };

  const addCustomProduct = (product) => {
    const formatted = {
      ...product,
      slug: product.sku.toLowerCase(),
      buyHref: `/pk/buy/galaxy-s26?modelCode=${product.sku}`,
      learnMoreHref: `/pk/product/${product.sku.toLowerCase()}`,
      inStock: product.inStock !== false,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      products: [
        formatted,
        ...prev.products.filter((p) => p.sku !== formatted.sku),
      ],
    }));
    persistAdminWrite(() => insertCustomProductDb(formatted));
  };

  const updateSettings = (patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    persistAdminWrite(() => updateStoreSettingsDb(patch));
  };

  const addVoucher = (voucher) => {
    const cleanCode = String(voucher.code || "")
      .trim()
      .toUpperCase();
    if (!cleanCode) return;
    const nextVoucher = { ...voucher, code: cleanCode, active: true };
    setState((prev) => ({
      ...prev,
      vouchers: [
        nextVoucher,
        ...prev.vouchers.filter((v) => v.code !== cleanCode),
      ],
    }));
    persistAdminWrite(() => insertVoucherDb(nextVoucher));
  };

  const toggleVoucher = (code) => {
    const current = state.vouchers.find((v) => v.code === code);
    const nextActive = current ? !current.active : true;
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) =>
        v.code === code ? { ...v, active: !v.active } : v,
      ),
    }));
    persistAdminWrite(() => toggleVoucherDb(code, nextActive));
  };

  const removeVoucher = (code) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.filter((v) => v.code !== code),
    }));
    persistAdminWrite(() => deleteVoucherDb(code));
  };

  const toggleStoreActive = (storeId) => {
    const current = state.stores.find((s) => s.id === storeId);
    const nextActive = current ? !current.active : true;
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId ? { ...s, active: !s.active } : s,
      ),
    }));
    persistAdminWrite(() => toggleStoreActiveDb(storeId, nextActive));
  };

  return (
    <AdminContext.Provider
      value={{
        ...state,
        catalog: state.products,
        productConfigurators,
        productRichDetails,
        dbProfiles,
        dbSyncStatus,
        isSupabaseConfigured,
        refreshFromDb,
        resetAdminStore: refreshFromDb,
        recordOrder,
        updateOrderStatus,
        submitOrderReview,
        requestOrderReturn,
        recordSupportTicket,
        updateTicket,
        updateProductOverride,
        addCustomProduct,
        updateSettings,
        addVoucher,
        toggleVoucher,
        removeVoucher,
        toggleStoreActive,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }
  return ctx;
}
