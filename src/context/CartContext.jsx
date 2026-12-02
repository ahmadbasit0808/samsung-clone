import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

const DEFAULT_CART = [
  {
    sku: 'SM-S741BLGGPKD',
    name: 'Galaxy S26 FE',
    variant: 'Pistachio, 256 GB',
    price: 249999,
    qty: 1,
    inStock: true,
    img: '/assets/cart/pk-galaxy-s26-fe-sm-s741-605636-sm-s741blggpkd-5544889_b_nb.avif',
    href: 'https://www.samsung.com/pk/smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blggpkd/',
  },
];

export function formatPKR(amount, symbol = 'Rs.') {
  const num = Number(amount) || 0;
  return `${symbol} ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('samsung_pk_cart_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CART;
  });

  const [tradeIn, setTradeIn] = useState(null);
  const [voucher, setVoucher] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('samsung_pk_cart_v1', JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  const addItem = (product) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.sku === product.sku);
      if (idx > -1) {
        return prev.map((item, k) =>
          k === idx ? { ...item, qty: item.qty + (product.qty || 1) } : item
        );
      }
      return [...prev, { ...product, qty: product.qty || 1, inStock: product.inStock !== false }];
    });
    showToast(`${product.name} added to your shopping basket.`);
  };

  const updateQty = (sku, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.sku === sku ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (sku) => {
    setItems((prev) => prev.filter((item) => item.sku !== sku));
  };

  const clearCart = () => {
    setItems([]);
    setTradeIn(null);
    setVoucher(null);
  };

  const resetSampleCart = () => {
    setItems(DEFAULT_CART);
    setTradeIn(null);
    setVoucher(null);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const tradeInDiscount = tradeIn ? Math.min(tradeIn.discount, subtotal) : 0;
  const rawVoucher = !voucher
    ? 0
    : voucher.type === 'flat'
    ? Number(voucher.value || 0)
    : Math.round(subtotal * (voucher.percent ?? (Number(voucher.value || 0) / 100)));
  const voucherDiscount = Math.min(rawVoucher, Math.max(0, subtotal - tradeInDiscount));
  const grandTotal = Math.max(0, subtotal - tradeInDiscount - voucherDiscount);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        tradeIn,
        setTradeIn,
        tradeInDiscount,
        voucher,
        setVoucher,
        voucherDiscount,
        grandTotal,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        resetSampleCart,
        toast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
