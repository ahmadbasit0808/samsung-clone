import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import {
  fetchFullUserProfile,
  fetchProfileByIdDb,
  customerSignUpDb,
  customerSignInDb,
  deleteCustomerAccountDb,
  updateUserProfileDb,
  insertUserAddressDb,
  updateUserAddressDb,
  deleteUserAddressDb,
  setDefaultAddressDb,
  insertPaymentMethodDb,
  deletePaymentMethodDb,
  setDefaultPaymentMethodDb,
  deleteAccountDb,
} from "../lib/dbService";

const ADMIN_EMAIL = "ahmadbasit.dev@gmail.com";
const STORAGE_CUSTOMER_SESSION_KEY = "samsung_pk_customer_session_v1";
const STORAGE_REMEMBER_KEY = "samsung_pk_remember_id_v1";

const AuthContext = createContext(null);

const DEFAULT_EMAIL_PREFS = {
  orderUpdates: true,
  promotions: true,
  productLaunches: false,
  securityAlerts: true,
};

function normalizeUserProfile(rawUser) {
  if (!rawUser) return null;
  return {
    phone: "",
    defaultPayment: "Credit / Debit Card",
    ...rawUser,
    addresses: Array.isArray(rawUser.addresses) ? rawUser.addresses : [],
    paymentMethods: Array.isArray(rawUser.paymentMethods)
      ? rawUser.paymentMethods
      : [],
    emailPreferences: {
      ...DEFAULT_EMAIL_PREFS,
      ...(rawUser.emailPreferences || {}),
    },
  };
}

function saveCustomerSession(userObj) {
  try {
    if (userObj?.id && userObj?.email) {
      localStorage.setItem(
        STORAGE_CUSTOMER_SESSION_KEY,
        JSON.stringify({ id: userObj.id, email: userObj.email }),
      );
    } else {
      localStorage.removeItem(STORAGE_CUSTOMER_SESSION_KEY);
    }
  } catch {
    // Storage may be unavailable in restricted browser contexts.
  }
}

function loadCustomerSession() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOMER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  const [rememberedId, setRememberedId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_REMEMBER_KEY) || "";
    } catch {
      return "";
    }
  });

  // Supabase Auth sessions are verified; legacy DB customers restore by profile ID.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;

    const hydrateFromAuthOrDb = async (authUser) => {
      if (authUser) {
        const fullProfile = await fetchFullUserProfile(authUser);
        if (active) {
          setUser(
            normalizeUserProfile({
              ...fullProfile,
              authSource: "supabase_auth",
            }),
          );
          setAuthLoading(false);
        }
        return;
      }

      const savedCustomer = loadCustomerSession();
      if (savedCustomer?.id) {
        const dbProfile = await fetchProfileByIdDb(savedCustomer.id);
        if (active) {
          const emailMatches =
            dbProfile?.email?.toLowerCase() ===
            String(savedCustomer.email || "").toLowerCase();
          if (dbProfile && emailMatches) {
            setUser(normalizeUserProfile(dbProfile));
          } else {
            saveCustomerSession(null);
            setUser(null);
          }
          setAuthLoading(false);
        }
        return;
      }

      if (active) {
        setUser(null);
        setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      hydrateFromAuthOrDb(data?.session?.user || null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        hydrateFromAuthOrDb(session.user);
      }
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const persistRememberId = (cleanEmail, rememberId) => {
    try {
      if (rememberId && cleanEmail)
        localStorage.setItem(STORAGE_REMEMBER_KEY, cleanEmail);
      else localStorage.removeItem(STORAGE_REMEMBER_KEY);
    } catch {
      // ignore
    }
    setRememberedId(rememberId ? cleanEmail : "");
  };

  const signIn = async ({
    email,
    password = "",
    rememberId = false,
    provider = "Samsung Account",
  }) => {
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    persistRememberId(cleanEmail, rememberId);

    if (!isSupabaseConfigured || !supabase) {
      return {
        user: null,
        error: "Supabase database is not configured in .env.",
      };
    }

    if (provider === "Google") {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/pk/profile` },
      });
      return { user: null, error: error?.message || null };
    }

    // 1. Admin account authenticates via Supabase Auth
    if (cleanEmail === ADMIN_EMAIL) {
      saveCustomerSession(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        return { user: null, error: error.message };
      }
      const fullProfile = await fetchFullUserProfile(data.user);
      const normalized = normalizeUserProfile({
        ...fullProfile,
        role: "admin",
        authSource: "supabase_auth",
      });
      setUser(normalized);
      return { user: normalized, error: null };
    }

    // 2. Customer accounts authenticate via Postgres bcrypt password_hash RPC
    const res = await customerSignInDb({ email: cleanEmail, password });
    if (res.error || !res.user) {
      return { user: null, error: res.error || "Invalid email or password." };
    }
    const normalized = normalizeUserProfile(res.user);
    saveCustomerSession(normalized);
    setUser(normalized);
    return { user: normalized, error: null };
  };

  const signUp = async ({
    email,
    password,
    name,
    rememberId = true,
    marketingOffers = false,
  }) => {
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    const cleanName =
      (name && name.trim()) ||
      cleanEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase()) ||
      "Samsung Member";

    persistRememberId(cleanEmail, rememberId);

    if (!isSupabaseConfigured || !supabase) {
      return {
        user: null,
        error: "Supabase database is not configured in .env.",
        needsEmailConfirmation: false,
      };
    }

    // 1. Admin email registers via Supabase Auth
    if (cleanEmail === ADMIN_EMAIL) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: cleanName } },
      });
      if (error) {
        return {
          user: null,
          error: error.message,
          needsEmailConfirmation: false,
        };
      }
      if (!data.session) {
        return { user: null, error: null, needsEmailConfirmation: true };
      }
      const fullProfile = await fetchFullUserProfile(data.user);
      const normalized = normalizeUserProfile({
        ...fullProfile,
        role: "admin",
        authSource: "supabase_auth",
      });
      setUser(normalized);
      return { user: normalized, error: null, needsEmailConfirmation: false };
    }

    // 2. Customer accounts register in Postgres with bcrypt password_hash
    const res = await customerSignUpDb({
      email: cleanEmail,
      password,
      name: cleanName,
      marketingOffers,
    });
    if (res.error || !res.user) {
      return {
        user: null,
        error: res.error || "Could not create account.",
        needsEmailConfirmation: false,
      };
    }
    const normalized = normalizeUserProfile(res.user);
    saveCustomerSession(normalized);
    setUser(normalized);
    return { user: normalized, error: null, needsEmailConfirmation: false };
  };

  const signOut = async () => {
    saveCustomerSession(null);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  const updateProfile = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (isSupabaseConfigured && prev.id) {
        updateUserProfileDb(prev.id, patch);
      }
      return normalizeUserProfile({ ...prev, ...patch });
    });
  };

  const addAddress = async (addr) => {
    if (!user) return;
    const isFirst = user.addresses.length === 0;
    const makeDefault = isFirst || Boolean(addr.isDefault);
    const optimisticId = `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newAddr = {
      id: optimisticId,
      label: addr.label || "Home",
      fullName: addr.fullName || user.name || "",
      phone: addr.phone || user.phone || "",
      city: addr.city || "Lahore",
      street: addr.street || "",
      postalCode: addr.postalCode || "",
      isDefault: makeDefault,
    };

    setUser((prev) => {
      if (!prev) return prev;
      const existing = makeDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      return {
        ...prev,
        phone: prev.phone || newAddr.phone,
        addresses: [newAddr, ...existing],
      };
    });

    if (isSupabaseConfigured && user.id) {
      const inserted = await insertUserAddressDb(user.id, newAddr);
      if (inserted) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                addresses: prev.addresses.map((a) =>
                  a.id === optimisticId ? inserted : a,
                ),
              }
            : prev,
        );
      }
      if (!user.phone && newAddr.phone) {
        updateUserProfileDb(user.id, { phone: newAddr.phone });
      }
    }
  };

  const updateAddress = (id, patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (isSupabaseConfigured && prev.id) {
        updateUserAddressDb(prev.id, id, patch);
      }
      const makeDefault = Boolean(patch.isDefault);
      return {
        ...prev,
        addresses: prev.addresses.map((a) => {
          if (a.id === id) return { ...a, ...patch };
          return makeDefault ? { ...a, isDefault: false } : a;
        }),
      };
    });
  };

  const deleteAddress = (id) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (isSupabaseConfigured && prev.id) {
        deleteUserAddressDb(prev.id, id);
      }
      const remaining = prev.addresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
        if (isSupabaseConfigured && prev.id) {
          setDefaultAddressDb(prev.id, remaining[0].id);
        }
      }
      return { ...prev, addresses: remaining };
    });
  };

  const setDefaultAddress = (id) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (isSupabaseConfigured && prev.id) {
        setDefaultAddressDb(prev.id, id);
      }
      return {
        ...prev,
        addresses: prev.addresses.map((a) => ({
          ...a,
          isDefault: a.id === id,
        })),
      };
    });
  };

  const addPaymentMethod = async (method) => {
    if (!user) return;
    const isFirst = user.paymentMethods.length === 0;
    const makeDefault = isFirst || Boolean(method.isDefault);
    const optimisticId = `pm-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newMethod = {
      id: optimisticId,
      type: method.type || "Credit / Debit Card",
      label: method.label || method.type || "Card",
      detail: method.detail || "",
      expiry: method.expiry || "",
      holderName: method.holderName || user.name || "",
      isDefault: makeDefault,
    };

    setUser((prev) => {
      if (!prev) return prev;
      const existing = makeDefault
        ? prev.paymentMethods.map((m) => ({ ...m, isDefault: false }))
        : prev.paymentMethods;
      return {
        ...prev,
        defaultPayment: makeDefault ? newMethod.type : prev.defaultPayment,
        paymentMethods: [newMethod, ...existing],
      };
    });

    if (isSupabaseConfigured && user.id) {
      const inserted = await insertPaymentMethodDb(user.id, newMethod);
      if (inserted) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                paymentMethods: prev.paymentMethods.map((m) =>
                  m.id === optimisticId ? inserted : m,
                ),
              }
            : prev,
        );
      }
      if (makeDefault) {
        updateUserProfileDb(user.id, { defaultPayment: newMethod.type });
      }
    }
  };

  const deletePaymentMethod = (id) => {
    setUser((prev) => {
      if (!prev) return prev;
      if (isSupabaseConfigured && prev.id) {
        deletePaymentMethodDb(prev.id, id);
      }
      const remaining = prev.paymentMethods.filter((m) => m.id !== id);
      if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
        if (isSupabaseConfigured && prev.id) {
          setDefaultPaymentMethodDb(prev.id, remaining[0].id);
        }
      }
      return { ...prev, paymentMethods: remaining };
    });
  };

  const setDefaultPaymentMethod = (id) => {
    setUser((prev) => {
      if (!prev) return prev;
      const target = prev.paymentMethods.find((m) => m.id === id);
      if (isSupabaseConfigured && prev.id) {
        setDefaultPaymentMethodDb(prev.id, id);
        if (target?.type) {
          updateUserProfileDb(prev.id, { defaultPayment: target.type });
        }
      }
      return {
        ...prev,
        defaultPayment: target?.type || prev.defaultPayment,
        paymentMethods: prev.paymentMethods.map((m) => ({
          ...m,
          isDefault: m.id === id,
        })),
      };
    });
  };

  const updateEmailPreferences = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const nextPrefs = {
        ...prev.emailPreferences,
        ...patch,
      };
      if (isSupabaseConfigured && prev.id) {
        updateUserProfileDb(prev.id, { emailPreferences: nextPrefs });
      }
      return {
        ...prev,
        emailPreferences: nextPrefs,
      };
    });
  };

  const deleteAccount = async () => {
    if (isSupabaseConfigured && user) {
      if (user.authSource === "supabase_auth") {
        await deleteAccountDb();
      } else {
        await deleteCustomerAccountDb(user.id, user.email);
      }
    }
    saveCustomerSession(null);
    setUser(null);
  };

  const defaultAddress = useMemo(() => {
    if (!user || !user.addresses?.length) return null;
    return user.addresses.find((a) => a.isDefault) || user.addresses[0];
  }, [user]);

  const isAdmin = Boolean(
    user &&
    user.authSource === "supabase_auth" &&
    String(user.email || "").toLowerCase() === ADMIN_EMAIL,
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        authLoading,
        rememberedId,
        defaultAddress,
        isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        addPaymentMethod,
        deletePaymentMethod,
        setDefaultPaymentMethod,
        updateEmailPreferences,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
