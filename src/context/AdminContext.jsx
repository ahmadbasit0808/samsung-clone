import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { SMARTPHONES_CATALOG, SMARTPHONES_NOTIFICATION } from '../data/tier1Data';
import { ALL_PRIORITY1_PRODUCTS } from '../data/priority1Data';
import {
  S26_SERIES_BUY_DATA,
  S26_ULTRA_BUY_DATA,
} from '../data/s26AndSupportData';
import {
  BUDS4_BUY_DATA,
  TAB_S12_BUY_DATA,
  WATCH9_BUY_DATA,
  PAKISTAN_AUTHORIZED_STORES,
} from '../data/newPagesData';

const STORAGE_KEY = 'samsung_pk_admin_store_v1';

const DEFAULT_ORDERS = [
  {
    id: 'PK-SAM-842105',
    date: '2026-12-02 18:40',
    customerName: 'Zainab Tariq',
    phone: '+92 300 8421190',
    city: 'Lahore',
    paymentMethod: 'Credit Card (0% EMI - Bank Alfalah)',
    itemsSummary: 'Galaxy S26 Ultra (512 GB, Cobalt Violet)',
    itemCount: 1,
    total: 524999,
    tradeIn: 'Galaxy S24+ (-Rs. 85,000)',
    status: 'Processing',
  },
  {
    id: 'PK-SAM-841990',
    date: '2026-12-02 14:15',
    customerName: 'Hamza Raza',
    phone: '+92 321 9904412',
    city: 'Karachi',
    paymentMethod: 'Qist Bazaar BNPL (30% Down)',
    itemsSummary: 'Galaxy Watch9 (40mm, Graphite) + Buds4 Pro',
    itemCount: 2,
    total: 202500,
    tradeIn: null,
    status: 'Dispatched',
  },
  {
    id: 'PK-SAM-841512',
    date: '2026-12-01 20:05',
    customerName: 'Usman Farooq',
    phone: '+92 333 5120089',
    city: 'Islamabad',
    paymentMethod: 'Bank Transfer / IBFT',
    itemsSummary: '65" The Frame LS03F 4K QLED TV',
    itemCount: 1,
    total: 549000,
    tradeIn: null,
    status: 'Delivered',
  },
  {
    id: 'PK-SAM-840874',
    date: '2026-11-30 11:30',
    customerName: 'Ayesha Kamran',
    phone: '+92 345 8741203',
    city: 'Multan',
    paymentMethod: 'Cash on Delivery',
    itemsSummary: 'Galaxy S26 FE (Pistachio, 256 GB)',
    itemCount: 1,
    total: 249999,
    tradeIn: null,
    status: 'Delivered',
  },
  {
    id: 'PK-SAM-840310',
    date: '2026-11-29 16:50',
    customerName: 'Bilal Siddiqui',
    phone: '+92 312 3109944',
    city: 'Rawalpindi',
    paymentMethod: 'Credit / Debit Card',
    itemsSummary: 'Galaxy Tab S12 Ultra (Gray, 256 GB)',
    itemCount: 1,
    total: 443000,
    tradeIn: null,
    status: 'Dispatched',
  },
];

const DEFAULT_TICKETS = [
  {
    id: 'PK42081930',
    type: 'Repair Job',
    customer: 'Saad Mahmood',
    email: 'saad.mahmood@example.pk',
    modelCode: 'SM-S948BZVIPKD',
    city: 'Lahore (Gulberg III Hub)',
    subject: 'Display Calibration & Care+ Check',
    message: 'Submitted device for routine camera calibration under Samsung Care+.',
    status: 'Diagnostics Verified',
    reply: 'Ready for customer pickup at Gulberg III Experience Store.',
    createdAt: '2026-12-02 10:20',
  },
  {
    id: 'PK-SUP-84920',
    type: 'Online Support',
    customer: 'Fatima Noor',
    email: 'fatima.noor@example.pk',
    modelCode: 'QA65LS03FAUSMM',
    city: 'Karachi',
    subject: 'Requesting Free Wall-Mount Installation Slot',
    message: 'Delivered today via courier, please schedule technician installation.',
    status: 'Open',
    reply: '',
    createdAt: '2026-12-02 16:05',
  },
  {
    id: 'PK-TRD-55102',
    type: 'Trade-In Audit',
    customer: 'Zainab Tariq',
    email: 'zainab.t@example.pk',
    modelCode: 'SM-S926B -> SM-S948B',
    city: 'Lahore',
    subject: 'Galaxy S24+ IMEI Trade-In Verification',
    message: 'Trade-In credit Rs. 85,000 applied on S26 Ultra order PK-SAM-842105.',
    status: 'Resolved',
    reply: 'IMEI verified clean & PTA approved. Credit approved.',
    createdAt: '2026-12-01 13:45',
  },
];

const DEFAULT_VOUCHERS = [
  { code: 'SAMSUNG10', type: 'percent', value: 10, desc: '10% off eligible store orders', active: true },
  { code: 'BLESSED5', type: 'percent', value: 5, desc: '5% Blessed Friday instant savings', active: true },
  { code: 'WELCOME5K', type: 'flat', value: 5000, desc: 'Rs. 5,000 flat off first order', active: true },
];

const DEFAULT_SETTINGS = {
  promoBannerEnabled: true,
  promoBannerText: SMARTPHONES_NOTIFICATION,
  freeShippingEnabled: true,
  maintenanceModeNotice: '',
  helplineNumber: '0800 72678',
};

const DEFAULT_CUSTOMERS = [
  { id: 'c1', name: 'Zainab Tariq', email: 'zainab.t@example.pk', city: 'Lahore', tier: 'Galaxy Club VIP', orders: 3, spent: 749999 },
  { id: 'c2', name: 'Usman Farooq', email: 'usman.f@example.pk', city: 'Islamabad', tier: 'Gold Member', orders: 2, spent: 699000 },
  { id: 'c3', name: 'Bilal Siddiqui', email: 'bilal.s@example.pk', city: 'Rawalpindi', tier: 'Standard', orders: 1, spent: 443000 },
  { id: 'c4', name: 'Hamza Raza', email: 'hamza.r@example.pk', city: 'Karachi', tier: 'Gold Member', orders: 2, spent: 289000 },
  { id: 'c5', name: 'Ayesha Kamran', email: 'ayesha.k@example.pk', city: 'Multan', tier: 'Standard', orders: 1, spent: 249999 },
];

const BASE_STORE_STATE = {
  orders: DEFAULT_ORDERS,
  tickets: DEFAULT_TICKETS,
  vouchers: DEFAULT_VOUCHERS,
  settings: DEFAULT_SETTINGS,
  productOverrides: {},
  customProducts: [],
  stores: PAKISTAN_AUTHORIZED_STORES.map((s, idx) => ({ ...s, id: `st-${idx}`, active: true })),
  customers: DEFAULT_CUSTOMERS,
};

function loadInitialAdminState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...BASE_STORE_STATE,
        ...parsed,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      };
    }
  } catch {
    // fallback to base state
  }
  return BASE_STORE_STATE;
}

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [state, setState] = useState(loadInitialAdminState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Unified master catalog merging base items + Hybris highlights + admin overrides/custom items
  const catalog = useMemo(() => {
    const seenSkus = new Set();
    const rawItems = [
      ...SMARTPHONES_CATALOG.map((p) => ({ ...p, category: 'smartphones' })),
      ...ALL_PRIORITY1_PRODUCTS,
      ...BUDS4_BUY_DATA.products.map((p) => ({
        sku: p.modelCode,
        name: p.deviceName,
        category: 'buds',
        series: 'Galaxy Buds',
        price: p.price,
        inStock: p.inStock,
        img: p.gallery?.[0] || p.fallbackImg,
        slug: 'galaxy-buds4-pro',
        buyHref: `/pk/buy/galaxy-buds4-pro?modelCode=${p.modelCode}`,
        learnMoreHref: `/pk/product/galaxy-buds4-pro?modelCode=${p.modelCode}`,
      })),
    ];

    const s26SampleSkus = [
      ...S26_ULTRA_BUY_DATA.products.slice(0, 3),
      ...S26_SERIES_BUY_DATA.products.slice(0, 3),
      ...TAB_S12_BUY_DATA.products,
      ...WATCH9_BUY_DATA.products.slice(0, 1),
    ];
    s26SampleSkus.forEach((p) => {
      if (!rawItems.some((r) => r.sku.toUpperCase() === p.modelCode.toUpperCase())) {
        rawItems.push({
          sku: p.modelCode,
          name: `${p.deviceName} (${p.colorName})`,
          category: p.modelCode.startsWith('SM-X')
            ? 'tablets'
            : p.modelCode.startsWith('SM-L')
            ? 'watches'
            : 'smartphones',
          series: p.deviceName,
          price: p.price,
          inStock: p.inStock,
          img: p.gallery?.[0] || p.fallbackImg,
          slug: p.deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          buyHref: `/pk/buy/${p.deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}?modelCode=${p.modelCode}`,
          learnMoreHref: `/pk/product/${p.deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        });
      }
    });

    const combined = [...state.customProducts, ...rawItems].filter((item) => {
      const k = String(item.sku || item.name).toUpperCase();
      if (seenSkus.has(k)) return false;
      seenSkus.add(k);
      return true;
    });

    return combined.map((item) => {
      const ov = state.productOverrides[item.sku];
      return ov ? { ...item, ...ov } : item;
    });
  }, [state.productOverrides, state.customProducts]);

  // Actions exposed to Admin Dashboard & live storefront
  const recordOrder = (order) => {
    const newOrder = {
      id: order.id || `PK-SAM-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Processing',
      ...order,
    };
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
  };

  const recordSupportTicket = (ticket) => {
    const nextTicket = {
      id: ticket.id || `PK-SUP-${Math.floor(10000 + Math.random() * 89999)}`,
      type: ticket.type || 'Online Support',
      status: 'Open',
      reply: '',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...ticket,
    };
    setState((prev) => ({
      ...prev,
      tickets: [nextTicket, ...prev.tickets],
    }));
    return nextTicket;
  };

  const updateTicket = (ticketId, patch) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, ...patch } : t)),
    }));
  };

  const updateProductOverride = (sku, patch) => {
    setState((prev) => ({
      ...prev,
      productOverrides: {
        ...prev.productOverrides,
        [sku]: { ...(prev.productOverrides[sku] || {}), ...patch },
      },
    }));
  };

  const addCustomProduct = (product) => {
    setState((prev) => ({
      ...prev,
      customProducts: [
        {
          ...product,
          slug: product.sku.toLowerCase(),
          buyHref: `/pk/buy/galaxy-s26?modelCode=${product.sku}`,
          learnMoreHref: `/pk/product/${product.sku.toLowerCase()}`,
          isCustom: true,
        },
        ...prev.customProducts,
      ],
    }));
  };

  const updateSettings = (patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const addVoucher = (voucher) => {
    const cleanCode = String(voucher.code || '').trim().toUpperCase();
    if (!cleanCode) return;
    setState((prev) => ({
      ...prev,
      vouchers: [
        { ...voucher, code: cleanCode, active: true },
        ...prev.vouchers.filter((v) => v.code !== cleanCode),
      ],
    }));
  };

  const toggleVoucher = (code) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) =>
        v.code === code ? { ...v, active: !v.active } : v
      ),
    }));
  };

  const removeVoucher = (code) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.filter((v) => v.code !== code),
    }));
  };

  const toggleStoreActive = (storeId) => {
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === storeId ? { ...s, active: !s.active } : s
      ),
    }));
  };

  const resetAdminStore = () => {
    setState(BASE_STORE_STATE);
  };

  return (
    <AdminContext.Provider
      value={{
        ...state,
        catalog,
        recordOrder,
        updateOrderStatus,
        recordSupportTicket,
        updateTicket,
        updateProductOverride,
        addCustomProduct,
        updateSettings,
        addVoucher,
        toggleVoucher,
        removeVoucher,
        toggleStoreActive,
        resetAdminStore,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAuth/useAdmin must be used inside AdminProvider');
  }
  return ctx;
}
