import {
  CATALOG_CACHE_TTL_MS,
  USE_WOOCOMMERCE,
  WC_BASE_URL,
  WC_CONSUMER_KEY,
  WC_CONSUMER_SECRET,
} from '@/config/dataSource';
import { fallbackCatalog } from '@/data/fallbackCatalog';
import { kv, STORAGE_KEYS } from '@/lib/kv';
import type { Catalog, CatalogBrand, DeviceType, PriceEstimate, RepairTypeKey } from '@/types';

export interface CatalogRepository {
  getCatalog(): Promise<Catalog>;
}

/** Bundled, always-available catalog. */
export class FallbackCatalogRepository implements CatalogRepository {
  async getCatalog(): Promise<Catalog> {
    return fallbackCatalog;
  }
}

// ---- WooCommerce adapter ----

interface WcCategory {
  id: number;
  name: string;
  parent: number;
}
interface WcProduct {
  id: number;
  name: string;
  price: string;
  categories: { id: number; name: string }[];
}

const DEVICE_KEYWORDS: [DeviceType, string[]][] = [
  ['tablet', ['tablet', 'ipad']],
  ['smartwatch', ['reloj', 'watch', 'smartwatch']],
  ['laptop', ['portátil', 'portatil', 'laptop', 'macbook', 'ordenador']],
  ['console', ['consola', 'console', 'playstation', 'xbox', 'nintendo', 'ps4', 'ps5']],
  ['controller', ['mando', 'controller', 'joy-con', 'dualsense']],
  ['tv', ['tv', 'televisor', 'televisión', 'television']],
  ['scooter', ['patinete', 'scooter']],
  ['phone', ['móvil', 'movil', 'phone', 'iphone', 'smartphone']],
];

const REPAIR_KEYWORDS: [RepairTypeKey, string[]][] = [
  ['screen', ['pantalla', 'screen', 'display', 'lcd']],
  ['battery', ['batería', 'bateria', 'battery']],
  ['charging_port', ['carga', 'conector', 'charging', 'puerto']],
  ['camera', ['cámara', 'camara', 'camera']],
  ['back_cover', ['tapa', 'trasera', 'back cover', 'cristal trasero']],
  ['water_damage', ['agua', 'líquido', 'liquido', 'water', 'humedad']],
  ['motherboard', ['placa', 'motherboard', 'logic board']],
];

function matchByKeyword<T>(text: string, table: [T, string[]][], fallback: T): T {
  const lower = text.toLowerCase();
  for (const [value, words] of table) {
    if (words.some((w) => lower.includes(w))) return value;
  }
  return fallback;
}

function priceFromWc(raw: string): PriceEstimate {
  const amount = Number.parseFloat(raw);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { amount: null, amountMax: null, currency: 'EUR', isDiagnosisRequired: true };
  }
  return { amount, amountMax: null, currency: 'EUR', isDiagnosisRequired: false };
}

/**
 * Live WooCommerce catalog. Maps products to the app's device → brand → model
 * → repair shape via name/category heuristics. The real store schema can be
 * refined here once keys are available; failures bubble up so callers fall back.
 */
export class WooCommerceCatalogRepository implements CatalogRepository {
  private async fetchJson<T>(path: string): Promise<T> {
    const sep = path.includes('?') ? '&' : '?';
    const url = `${WC_BASE_URL}/wp-json/wc/v3${path}${sep}consumer_key=${encodeURIComponent(
      WC_CONSUMER_KEY,
    )}&consumer_secret=${encodeURIComponent(WC_CONSUMER_SECRET)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`WooCommerce ${path} → ${res.status}`);
    return (await res.json()) as T;
  }

  async getCatalog(): Promise<Catalog> {
    if (!WC_CONSUMER_KEY || !WC_CONSUMER_SECRET) {
      throw new Error('WooCommerce keys missing');
    }
    const products = await this.fetchJson<WcProduct[]>('/products?per_page=100&status=publish');
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error('WooCommerce returned no products');
    }

    // Group products into device → brand → model(one repair each).
    const byDevice = new Map<DeviceType, Map<string, CatalogBrand>>();

    for (const product of products) {
      const categoryText = product.categories.map((c) => c.name).join(' ');
      const deviceType = matchByKeyword<DeviceType>(`${categoryText} ${product.name}`, DEVICE_KEYWORDS, 'phone');
      const repairKey = matchByKeyword<RepairTypeKey>(product.name, REPAIR_KEYWORDS, 'screen');
      const brandName = product.categories.find((c) => !/(reparaci|repair)/i.test(c.name))?.name ?? 'CoboPhone';

      const brands = byDevice.get(deviceType) ?? new Map<string, CatalogBrand>();
      const brand =
        brands.get(brandName) ?? ({ id: `wc-${deviceType}-${brandName}`, name: brandName, models: [] } as CatalogBrand);
      brand.models.push({
        id: `wc-${product.id}`,
        name: product.name,
        repairs: [{ key: repairKey, price: priceFromWc(product.price) }],
      });
      brands.set(brandName, brand);
      byDevice.set(deviceType, brands);
    }

    return {
      source: 'woocommerce',
      categories: Array.from(byDevice.entries()).map(([deviceType, brands]) => ({
        deviceType,
        brands: Array.from(brands.values()),
      })),
    };
  }
}

export function getCatalogRepository(): CatalogRepository {
  return USE_WOOCOMMERCE ? new WooCommerceCatalogRepository() : new FallbackCatalogRepository();
}

interface CachedCatalog {
  at: number;
  catalog: Catalog;
}

/**
 * Load the catalog from the configured source with an automatic fallback to
 * the bundled catalog on any error. Results are cached (TTL) so repeat reads
 * are instant and offline-friendly.
 */
export async function loadCatalog(options?: { force?: boolean }): Promise<Catalog> {
  if (!options?.force) {
    const cached = await kv.getJSON<CachedCatalog>(STORAGE_KEYS.catalogCache);
    if (cached && Date.now() - cached.at < CATALOG_CACHE_TTL_MS) {
      return cached.catalog;
    }
  }

  try {
    const catalog = await getCatalogRepository().getCatalog();
    await kv.setJSON<CachedCatalog>(STORAGE_KEYS.catalogCache, { at: Date.now(), catalog });
    return catalog;
  } catch {
    // Network/source failure → always render with the bundled catalog.
    return fallbackCatalog;
  }
}
