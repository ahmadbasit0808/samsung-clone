import { supabase, isSupabaseConfigured } from "./supabase";

async function throwOnDbError(request) {
  const { error } = await request;
  if (error) {
    throw new Error(error.message || "Supabase write failed");
  }
}

// ============================================================================
// ROW MAPPERS (Postgres snake_case <-> React camelCase)
// ============================================================================
export function mapAddressFromDb(row) {
  return {
    id: row.id,
    label: row.label || "Home",
    fullName: row.full_name || "",
    phone: row.phone || "",
    city: row.city || "Lahore",
    street: row.street || "",
    postalCode: row.postal_code || "",
    isDefault: Boolean(row.is_default),
  };
}

export function mapPaymentFromDb(row) {
  return {
    id: row.id,
    type: row.type || "Credit / Debit Card",
    label: row.label || "Card",
    detail: row.detail || "",
    expiry: row.expiry || "",
    holderName: row.holder_name || "",
    isDefault: Boolean(row.is_default),
  };
}

export function mapOrderFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id || null,
    date: row.created_at
      ? String(row.created_at).slice(0, 16).replace("T", " ")
      : "",
    customerName: row.customer_name || "Online Guest",
    customerEmail: row.customer_email || "",
    phone: row.phone || "",
    city: row.city || "Lahore",
    address: row.address || "",
    paymentMethod: row.payment_method || "Credit / Debit Card",
    itemsSummary: row.items_summary || "",
    items: Array.isArray(row.items) ? row.items : [],
    itemCount: Number(row.item_count || 1),
    total: Number(row.total || 0),
    tradeIn: row.trade_in || null,
    status: row.status || "Processing",
    review: row.review || null,
    returnRequest: row.return_request || null,
  };
}

export function mapTicketFromDb(row) {
  return {
    id: row.id,
    type: row.type || "Online Support",
    customer: row.customer_name || "Customer",
    email: row.email || "",
    modelCode: row.model_code || "",
    city: row.city || "Pakistan",
    subject: row.subject || "",
    message: row.message || "",
    status: row.status || "Open",
    reply: row.reply || "",
    createdAt: row.created_at
      ? String(row.created_at).slice(0, 16).replace("T", " ")
      : "",
  };
}

export function mapVoucherFromDb(row) {
  return {
    code: row.code,
    type: row.type || "percent",
    value: Number(row.value || 0),
    desc: row.description || "",
    active: row.active !== false,
  };
}

export function mapStoreFromDb(row) {
  return {
    id: row.id,
    city: row.city,
    name: row.name,
    address: row.address || row.name,
    phone: row.phone || "0800-72678",
    hours: row.hours || "11:00 AM - 10:00 PM",
    active: row.active !== false,
  };
}

export function mapProductFromDb(row) {
  const basePrice = row.price == null ? null : Number(row.price);
  const salePercent = Math.max(0, Math.min(90, Number(row.sale_percent || 0)));
  return {
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    category: row.category,
    series: row.series || "",
    price: basePrice,
    salePercent,
    inStock: row.in_stock !== false,
    retailOnly: Boolean(row.retail_only),
    isNew: Boolean(row.is_new),
    popularScore: Number(row.popular_score || 80),
    rating: Number(row.rating || 4.5),
    reviewCount: Number(row.review_count || 0),
    description: row.description || "",
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    storageOptions: Array.isArray(row.storage_options)
      ? row.storage_options
      : [],
    sizeLabel: row.size_label || "",
    img: row.img || "",
    buyHref: row.buy_href || `/pk/buy/${row.slug}?modelCode=${row.sku}`,
    learnMoreHref:
      row.learn_more_href || `/pk/product/${row.slug}?modelCode=${row.sku}`,
    isCustom: Boolean(row.is_custom),
  };
}

const SAFE_PROFILE_COLS =
  "id, email, full_name, phone, default_payment, provider, role, email_preferences, created_at";

// ============================================================================
// USER PROFILE, CUSTOMER BCRYPT AUTH, ADDRESSES & PAYMENT METHODS
// ============================================================================
export async function fetchProfileByIdDb(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;

  const [profileRes, addrRes, pmRes] = await Promise.all([
    supabase
      .from("profiles")
      .select(SAFE_PROFILE_COLS)
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("user_payment_methods")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const prof = profileRes.data;
  if (!prof) return null;

  return {
    id: prof.id,
    email: prof.email || "",
    name: prof.full_name || "Samsung Member",
    phone: prof.phone || "",
    defaultPayment: prof.default_payment || "Credit / Debit Card",
    provider: prof.provider || "Samsung Account",
    role: "customer",
    authSource: "db_bcrypt",
    emailPreferences: prof.email_preferences || {
      orderUpdates: true,
      promotions: true,
      productLaunches: false,
      securityAlerts: true,
    },
    signedInAt: prof.created_at || new Date().toISOString(),
    addresses: (addrRes.data || []).map(mapAddressFromDb),
    paymentMethods: (pmRes.data || []).map(mapPaymentFromDb),
  };
}

export async function customerSignUpDb({
  email,
  password,
  name,
  marketingOffers = false,
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { user: null, error: "Database is not configured." };
  }
  const { data, error } = await supabase.rpc("customer_signup", {
    p_email: email,
    p_password: password,
    p_full_name: name || "Samsung Member",
    p_marketing: Boolean(marketingOffers),
  });
  if (error) {
    return { user: null, error: error.message };
  }
  const full = await fetchProfileByIdDb(data.id);
  return { user: full, error: null };
}

export async function customerSignInDb({ email, password }) {
  if (!isSupabaseConfigured || !supabase) {
    return { user: null, error: "Database is not configured." };
  }
  const { data, error } = await supabase.rpc("customer_signin", {
    p_email: email,
    p_password: password,
  });
  if (error) {
    return { user: null, error: error.message };
  }
  const full = await fetchProfileByIdDb(data.id);
  return { user: full, error: null };
}

export async function deleteCustomerAccountDb(userId, email) {
  if (!isSupabaseConfigured || !supabase || !userId) return { error: null };
  const { error } = await supabase.rpc("delete_customer_account", {
    p_user_id: userId,
    p_email: email,
  });
  return { error };
}

export async function fetchFullUserProfile(authUser) {
  if (!isSupabaseConfigured || !supabase || !authUser?.id) return null;

  const [profileRes, addrRes, pmRes] = await Promise.all([
    supabase
      .from("profiles")
      .select(SAFE_PROFILE_COLS)
      .eq("id", authUser.id)
      .maybeSingle(),
    supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", authUser.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("user_payment_methods")
      .select("*")
      .eq("user_id", authUser.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const prof = profileRes.data;
  const fallbackName =
    authUser.user_metadata?.full_name ||
    authUser.user_metadata?.name ||
    (authUser.email || "Samsung Member").split("@")[0];

  return {
    id: authUser.id,
    email: prof?.email || authUser.email || "",
    name: prof?.full_name || fallbackName,
    phone: prof?.phone || "",
    defaultPayment: prof?.default_payment || "Credit / Debit Card",
    provider:
      prof?.provider || authUser.app_metadata?.provider || "Samsung Account",
    role: prof?.role || "customer",
    emailPreferences: prof?.email_preferences || {
      orderUpdates: true,
      promotions: true,
      productLaunches: false,
      securityAlerts: true,
    },
    signedInAt:
      prof?.created_at || authUser.created_at || new Date().toISOString(),
    addresses: (addrRes.data || []).map(mapAddressFromDb),
    paymentMethods: (pmRes.data || []).map(mapPaymentFromDb),
  };
}

export async function updateUserProfileDb(userId, patch) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const payload = {};
  if (patch.name !== undefined) payload.full_name = patch.name;
  if (patch.phone !== undefined) payload.phone = patch.phone;
  if (patch.defaultPayment !== undefined)
    payload.default_payment = patch.defaultPayment;
  if (patch.emailPreferences !== undefined)
    payload.email_preferences = patch.emailPreferences;
  if (Object.keys(payload).length === 0) return;

  await supabase.from("profiles").update(payload).eq("id", userId);
}

export async function insertUserAddressDb(userId, addr) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  if (addr.isDefault) {
    await supabase
      .from("user_addresses")
      .update({ is_default: false })
      .eq("user_id", userId);
  }
  const { data, error } = await supabase
    .from("user_addresses")
    .insert({
      user_id: userId,
      label: addr.label || "Home",
      full_name: addr.fullName || "",
      phone: addr.phone || "",
      city: addr.city || "Lahore",
      street: addr.street || "",
      postal_code: addr.postalCode || "",
      is_default: Boolean(addr.isDefault),
    })
    .select()
    .single();
  if (error) return null;
  return mapAddressFromDb(data);
}

export async function updateUserAddressDb(userId, id, patch) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  if (patch.isDefault) {
    await supabase
      .from("user_addresses")
      .update({ is_default: false })
      .eq("user_id", userId);
  }
  await supabase
    .from("user_addresses")
    .update({
      ...(patch.label !== undefined ? { label: patch.label } : {}),
      ...(patch.fullName !== undefined ? { full_name: patch.fullName } : {}),
      ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
      ...(patch.city !== undefined ? { city: patch.city } : {}),
      ...(patch.street !== undefined ? { street: patch.street } : {}),
      ...(patch.postalCode !== undefined
        ? { postal_code: patch.postalCode }
        : {}),
      ...(patch.isDefault !== undefined
        ? { is_default: Boolean(patch.isDefault) }
        : {}),
    })
    .eq("id", id)
    .eq("user_id", userId);
}

export async function deleteUserAddressDb(userId, id) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase
    .from("user_addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}

export async function setDefaultAddressDb(userId, id) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase
    .from("user_addresses")
    .update({ is_default: false })
    .eq("user_id", userId);
  await supabase
    .from("user_addresses")
    .update({ is_default: true })
    .eq("id", id)
    .eq("user_id", userId);
}

export async function insertPaymentMethodDb(userId, pm) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  if (pm.isDefault) {
    await supabase
      .from("user_payment_methods")
      .update({ is_default: false })
      .eq("user_id", userId);
  }
  const { data, error } = await supabase
    .from("user_payment_methods")
    .insert({
      user_id: userId,
      type: pm.type || "Credit / Debit Card",
      label: pm.label || "Card",
      detail: pm.detail || "",
      expiry: pm.expiry || "",
      holder_name: pm.holderName || "",
      is_default: Boolean(pm.isDefault),
    })
    .select()
    .single();
  if (error) return null;
  return mapPaymentFromDb(data);
}

export async function deletePaymentMethodDb(userId, id) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase
    .from("user_payment_methods")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}

export async function setDefaultPaymentMethodDb(userId, id) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  await supabase
    .from("user_payment_methods")
    .update({ is_default: false })
    .eq("user_id", userId);
  await supabase
    .from("user_payment_methods")
    .update({ is_default: true })
    .eq("id", id)
    .eq("user_id", userId);
}

export async function deleteAccountDb() {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase.rpc("delete_my_account");
  await supabase.auth.signOut();
  return { error };
}

// ============================================================================
// STOREFRONT & ADMIN DATA (Orders, Tickets, Products, Vouchers, Stores, CMS)
// ============================================================================
export async function fetchStorefrontBootstrap({
  isAdmin = false,
  userId = null,
} = {}) {
  if (!isSupabaseConfigured || !supabase) return null;

  const emptyResult = { data: [], error: null };
  const ordersQuery = isAdmin
    ? supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
    : userId
      ? supabase
          .from("orders")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
      : Promise.resolve(emptyResult);
  const ticketsQuery = isAdmin
    ? supabase
        .from("support_tickets")
        .select("*")
        .order("created_at", { ascending: false })
    : Promise.resolve(emptyResult);
  const profilesQuery = isAdmin
    ? supabase
        .from("profiles")
        .select(
          "id, email, full_name, phone, provider, email_preferences, created_at",
        )
    : Promise.resolve(emptyResult);

  const [
    ordersRes,
    ticketsRes,
    vouchersRes,
    storesRes,
    settingsRes,
    productsRes,
    profilesRes,
    configRes,
    richRes,
  ] = await Promise.all([
    ordersQuery,
    ticketsQuery,
    supabase
      .from("vouchers")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("stores").select("*").order("city", { ascending: true }),
    supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("products").select("*"),
    profilesQuery,
    supabase.from("product_configurators").select("id, payload"),
    supabase.from("product_rich_details").select("id, payload"),
  ]);

  const firstErr =
    ordersRes.error ||
    ticketsRes.error ||
    vouchersRes.error ||
    storesRes.error ||
    settingsRes.error ||
    productsRes.error ||
    profilesRes.error;
  if (firstErr) {
    throw new Error(firstErr.message || "Supabase query failed");
  }

  const productConfigurators = {};
  (configRes.data || []).forEach((row) => {
    productConfigurators[row.id] = row.payload;
  });

  const productRichDetails = {};
  (richRes.data || []).forEach((row) => {
    productRichDetails[row.id] = row.payload;
  });

  return {
    orders: ordersRes.data ? ordersRes.data.map(mapOrderFromDb) : null,
    tickets: ticketsRes.data ? ticketsRes.data.map(mapTicketFromDb) : null,
    vouchers: vouchersRes.data ? vouchersRes.data.map(mapVoucherFromDb) : null,
    stores: storesRes.data ? storesRes.data.map(mapStoreFromDb) : null,
    settings: settingsRes.data
      ? {
          promoBannerEnabled: settingsRes.data.promo_banner_enabled !== false,
          promoBannerText: settingsRes.data.promo_banner_text || "",
        }
      : null,
    products: productsRes.data ? productsRes.data.map(mapProductFromDb) : null,
    profiles: profilesRes.data || null,
    productConfigurators,
    productRichDetails,
  };
}

export async function insertOrderDb(order) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("orders").insert({
    id: order.id,
    user_id: order.userId || null,
    customer_name: order.customerName,
    customer_email: order.customerEmail || "",
    phone: order.phone || "",
    city: order.city || "Lahore",
    address: order.address || "",
    payment_method: order.paymentMethod || "Credit / Debit Card",
    items_summary: order.itemsSummary || "",
    items: order.items || [],
    item_count: order.itemCount || 1,
    total: Number(order.total || 0),
    trade_in: order.tradeIn || null,
    status: order.status || "Processing",
  }));
}

export async function updateOrderStatusDb(orderId, status) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(
    supabase.from("orders").update({ status }).eq("id", orderId),
  );
}

export async function updateOrderReviewDb(orderId, review) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(
    supabase.from("orders").update({ review }).eq("id", orderId),
  );
}

export async function updateOrderReturnDb(orderId, returnRequest, ticket) {
  if (!isSupabaseConfigured || !supabase) return;
  await Promise.all([
    throwOnDbError(
      supabase
        .from("orders")
        .update({ status: "Return Requested", return_request: returnRequest })
        .eq("id", orderId),
    ),
    ticket ? insertSupportTicketDb(ticket) : Promise.resolve(),
  ]);
}

export async function insertSupportTicketDb(ticket) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("support_tickets").insert({
    id: ticket.id,
    type: ticket.type || "Online Support",
    customer_name: ticket.customer || "Customer",
    email: ticket.email || "",
    model_code: ticket.modelCode || "",
    city: ticket.city || "Pakistan",
    subject: ticket.subject || "",
    message: ticket.message || "",
    status: ticket.status || "Open",
    reply: ticket.reply || "",
  }));
}

export async function updateSupportTicketDb(ticketId, patch) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(
    supabase
      .from("support_tickets")
      .update({
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.reply !== undefined ? { reply: patch.reply } : {}),
      })
      .eq("id", ticketId),
  );
}

export async function updateProductOverrideDb(sku, patch) {
  if (!isSupabaseConfigured || !supabase) return;
  const payload = {};
  if (patch.price !== undefined) payload.price = patch.price;
  if (patch.salePercent !== undefined) {
    payload.sale_percent = Math.max(
      0,
      Math.min(90, Math.round(Number(patch.salePercent) || 0)),
    );
  }
  if (patch.inStock !== undefined) payload.in_stock = Boolean(patch.inStock);
  if (patch.name !== undefined) payload.name = patch.name;
  if (Object.keys(payload).length === 0) return;
  await throwOnDbError(supabase.from("products").update(payload).eq("sku", sku));
}

export async function insertCustomProductDb(product) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("products").upsert({
    sku: product.sku,
    slug: product.slug || product.sku.toLowerCase(),
    name: product.name,
    category: product.category || "smartphones",
    series: product.series || "",
    price: product.price == null ? null : Number(product.price),
    in_stock: product.inStock !== false,
    img: product.img || "",
    buy_href: product.buyHref || "",
    learn_more_href: product.learnMoreHref || "",
    is_custom: true,
  }));
}

export async function updateStoreSettingsDb(patch) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("store_settings").upsert({
    id: 1,
    ...(patch.promoBannerEnabled !== undefined
      ? { promo_banner_enabled: Boolean(patch.promoBannerEnabled) }
      : {}),
    ...(patch.promoBannerText !== undefined
      ? { promo_banner_text: patch.promoBannerText }
      : {}),
  }));
}

export async function insertVoucherDb(voucher) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("vouchers").upsert({
    code: voucher.code,
    type: voucher.type,
    value: Number(voucher.value || 0),
    description: voucher.desc || "",
    active: voucher.active !== false,
  }));
}

export async function toggleVoucherDb(code, active) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(
    supabase
      .from("vouchers")
      .update({ active: Boolean(active) })
      .eq("code", code),
  );
}

export async function deleteVoucherDb(code) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(supabase.from("vouchers").delete().eq("code", code));
}

export async function toggleStoreActiveDb(storeId, active) {
  if (!isSupabaseConfigured || !supabase) return;
  await throwOnDbError(
    supabase
      .from("stores")
      .update({ active: Boolean(active) })
      .eq("id", storeId),
  );
}
