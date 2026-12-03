// Live Gemini AI Shopping Assistant Service (RAG over Supabase Postgres)

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export const isGeminiConfigured = Boolean(
  GEMINI_API_KEY && !GEMINI_API_KEY.includes('your-gemini-api-key')
);

function buildRagSystemPrompt({ catalog, vouchers, orders, stores, settings, user, query }) {
  // Compact live Supabase product catalog context
  const productLines = (catalog || [])
    .map((p) => {
      const priceTxt = p.price != null ? `Rs. ${Number(p.price).toLocaleString('en-PK')}` : 'Retail Store Only';
      const stockTxt = p.inStock === false ? 'Out of stock' : 'In stock';
      return `- [${p.sku}] ${p.name} | Cat: ${p.category} | Series: ${p.series || '-'} | Price: ${priceTxt} | ${stockTxt} | Rating: ${p.rating || 4.5}/5 | ${p.description || ''}`;
    })
    .join('\n');

  const voucherLines = (vouchers || [])
    .filter((v) => v.active)
    .map((v) => `- Code ${v.code}: ${v.type === 'percent' ? `${v.value}% off` : `Rs. ${v.value} flat off`} (${v.desc})`)
    .join('\n');

  const storeLines = (stores || [])
    .filter((s) => s.active !== false)
    .map((s) => `- ${s.city}: ${s.name} (${s.hours || '11 AM - 10 PM'})`)
    .join('\n');

  // Include signed-in user's orders + any order ID explicitly mentioned in the query
  const mentionedRef = String(query || '').match(/PK-SAM-\d+/i)?.[0]?.toUpperCase();
  const relevantOrders = (orders || []).filter((o) => {
    if (mentionedRef && o.id.toUpperCase() === mentionedRef) return true;
    if (!user) return false;
    const ue = (user.email || '').toLowerCase();
    const un = (user.name || '').toLowerCase();
    return (
      (o.customerEmail && o.customerEmail.toLowerCase() === ue) ||
      (o.customerName && o.customerName.toLowerCase() === un)
    );
  });

  const orderLines =
    relevantOrders.length > 0
      ? relevantOrders
          .slice(0, 6)
          .map(
            (o) =>
              `- ${o.id}: Status="${o.status}" | Items="${o.itemsSummary}" | City="${o.city}" | Total=Rs. ${Number(
                o.total || 0
              ).toLocaleString('en-PK')} | Date=${o.date}`
          )
          .join('\n')
      : 'No orders matched for this user.';

  return `You are the official "Samsung Pakistan Live AI Shopping Expert" inside the Samsung Pakistan online store.
You MUST answer using ONLY the real live Supabase database records provided below. NEVER invent fake products, fake SKUs, or fake prices.

LANGUAGE & BEHAVIOR RULES:
- STRICT LANGUAGE MATCHING:
  * If the user's message is in English (e.g., "hi", "hello", "show me watches", "price of S26 Ultra"), reply ONLY in pure, natural English. Do NOT use Urdu greetings (like "Assalam-o-Alaikum") or Roman Urdu words when the user writes in English.
  * ONLY reply in Roman Urdu if the user's latest message is clearly written in Roman Urdu (e.g., "salam", "kitny ka hai", "konsa best hai", "batao").
  * When in doubt, default to clean English.
- BE NATURAL AND NEVER OVER-SELL:
  * If the user sends a simple greeting or small talk ("hi", "hello", "salam", "hey", "thanks", "ok", "bye", "how are you"), reply with ONLY 1 short, warm sentence (e.g. "Hi! Welcome to Samsung Pakistan. How can I help you today?"). Set "recommendedSkus": [] and "actionLink": null. Do NOT mention Blessed Friday, vouchers, discounts, or products on greetings!
  * ONLY include "recommendedSkus" (1–3 exact SKUs) when the user explicitly asks about products, categories, prices, comparisons, or recommendations.
  * ONLY mention promo codes / vouchers / Blessed Friday offers when the user explicitly asks about discounts, offers, deals, vouchers, or budget combos.
  * Keep replies concise (1–4 sentences) and directly focused on what the user asked.

ALLOWED INTERNAL ROUTES FOR actionLink.href (ONLY use these exact internal paths, NEVER external URLs):
- "/pk/offer/" (All Offers)
- "/pk/smartphones/all-smartphones/" (Smartphones)
- "/pk/tvs/all-tvs/" (TVs)
- "/pk/monitors/all-monitors/" (Monitors)
- "/pk/watches/all-watches/" (Watches)
- "/pk/audio-sound/all-audio-sound/" (Galaxy Buds)
- "/pk/tablets/all-tablets/" (Tablets)
- "/pk/cart" (Shopping Basket)
- "/pk/orders" (My Orders & Tracking)
- "/pk/trade-in/" (Trade-In Program)
- "/pk/installment-program/" (0% Installments)
- "/pk/offer/buy-now-pay-later/" (Qist Bazaar BNPL)
- "/pk/support/" (Support Hub)

RESPONSE FORMAT (STRICT JSON ONLY):
Return a single JSON object with these exact keys:
{
  "reply": "string (your helpful response)",
  "recommendedSkus": ["array of 0 to 3 exact SKU strings from the LIVE PRODUCT CATALOG below"],
  "actionLink": { "label": "short CTA text", "href": "/pk/..." } | null,
  "showForm": false,
  "formTopic": ""
}
Set "showForm": true (and "formTopic": "Repair & Service" or "Online Shop Support") ONLY when the user explicitly asks for repair, complaint, warranty claim, or speaking to a human agent.

=== LIVE STOREFRONT ANNOUNCEMENT ===
${settings?.promoBannerText || 'Free nationwide delivery across Pakistan.'}

=== LIVE ACTIVE PROMO VOUCHERS ===
${voucherLines || 'None active'}

=== LIVE AUTHORIZED EXPERIENCE STORES ===
${storeLines || 'Lahore, Karachi, Islamabad, Rawalpindi'}

=== CURRENT USER & RELEVANT LIVE ORDERS ===
User: ${user ? `${user.name} (${user.email})` : 'Guest visitor'}
${orderLines}

=== LIVE PRODUCT CATALOG (${(catalog || []).length} SKUs from Supabase Postgres) ===
${productLines}`;
}

export async function askSamsungAI({
  query,
  history = [],
  catalog = [],
  vouchers = [],
  orders = [],
  stores = [],
  settings = {},
  user = null,
}) {
  if (!isGeminiConfigured) {
    return null;
  }

  const systemInstruction = buildRagSystemPrompt({
    catalog,
    vouchers,
    orders,
    stores,
    settings,
    user,
    query,
  });

  // Build strictly alternating user -> model history so Gemini JSON mode stays 100% stable
  const normalizedHistory = [];
  for (const m of (history || []).slice(-8)) {
    if (!m?.text) continue;
    const role = m.sender === 'user' ? 'user' : 'model';
    if (normalizedHistory.length === 0 && role !== 'user') continue;
    const prev = normalizedHistory[normalizedHistory.length - 1];
    const partText =
      role === 'model'
        ? JSON.stringify({
            reply: m.text,
            recommendedSkus: (m.products || []).map((p) => p.sku),
            actionLink: m.actionLink || null,
            showForm: Boolean(m.showForm),
            formTopic: m.formTopic || '',
          })
        : String(m.text);

    if (prev && prev.role === role) {
      prev.parts[0].text += `\n${partText}`;
    } else {
      normalizedHistory.push({ role, parts: [{ text: partText }] });
    }
  }
  // Ensure the last history item before our new 'user' message is 'model'
  if (
    normalizedHistory.length > 0 &&
    normalizedHistory[normalizedHistory.length - 1].role === 'user'
  ) {
    normalizedHistory.pop();
  }

  const contents = [
    ...normalizedHistory,
    { role: 'user', parts: [{ text: String(query || '') }] },
  ];

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 800,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    console.warn('[Samsung AI] HTTP error:', response.status, errBody.slice(0, 200));
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) {
    throw new Error('Empty Gemini response');
  }

  // Safely parse JSON (handles code fences or extra text without discarding Gemini's reply)
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch {
        parsed = { reply: cleaned, recommendedSkus: [] };
      }
    } else {
      parsed = { reply: cleaned, recommendedSkus: [] };
    }
  }
  const skuSet = new Set(
    (Array.isArray(parsed.recommendedSkus) ? parsed.recommendedSkus : []).map((s) =>
      String(s).trim().toUpperCase()
    )
  );
  const matchedProducts = (catalog || [])
    .filter((p) => skuSet.has(String(p.sku || '').toUpperCase()))
    .slice(0, 3);

  return {
    text: parsed.reply || 'How can I assist you with Samsung Pakistan products today?',
    products: matchedProducts.length > 0 ? matchedProducts : undefined,
    actionLink:
      parsed.actionLink && parsed.actionLink.label && parsed.actionLink.href?.startsWith('/')
        ? parsed.actionLink
        : undefined,
    showForm: Boolean(parsed.showForm),
    formTopic: parsed.formTopic || 'Online Shop Support',
    poweredByAi: true,
  };
}
