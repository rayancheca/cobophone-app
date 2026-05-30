/**
 * Catalog data-source configuration.
 *
 * Ships with the hardcoded FallbackCatalog. To use the live WooCommerce store,
 * set EXPO_PUBLIC_USE_WOOCOMMERCE=true and the WC_* keys in `.env` (see
 * `.env.example`). A failing WooCommerce request automatically falls back to
 * the bundled catalog, so the app always renders prices.
 *
 * Note: a read-only WC consumer key shipped in a mobile client is visible to
 * anyone who inspects the bundle. Use a Read-scope key only. See CLAUDE.md.
 */
export const USE_WOOCOMMERCE = (process.env.EXPO_PUBLIC_USE_WOOCOMMERCE ?? 'false') === 'true';

export const WC_BASE_URL = process.env.EXPO_PUBLIC_WC_BASE_URL ?? 'https://tienda.cobophone.es';
export const WC_CONSUMER_KEY = process.env.EXPO_PUBLIC_WC_CONSUMER_KEY ?? '';
export const WC_CONSUMER_SECRET = process.env.EXPO_PUBLIC_WC_CONSUMER_SECRET ?? '';

/** Catalog cache time-to-live (6 hours). */
export const CATALOG_CACHE_TTL_MS = 1000 * 60 * 60 * 6;
