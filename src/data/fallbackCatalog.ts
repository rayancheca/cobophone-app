import type {
  Catalog,
  CatalogBrand,
  CatalogModel,
  CatalogRepair,
  DeviceType,
  PriceEstimate,
  RepairTypeKey,
} from '@/types';

/**
 * Curated offline catalog covering the popular brands from cobophone.es with
 * sensible EUR price *ranges*. Used by default and as the automatic fallback
 * when WooCommerce is unavailable. Prices are estimates shown as "from X";
 * water damage / motherboard / TV / scooter are diagnosis-required.
 */

const EUR = 'EUR' as const;
const range = (amount: number, amountMax: number): PriceEstimate => ({
  amount,
  amountMax,
  currency: EUR,
  isDiagnosisRequired: false,
});
const diag = (): PriceEstimate => ({ amount: null, amountMax: null, currency: EUR, isDiagnosisRequired: true });

type PhoneTier = 'budget' | 'mid' | 'flagship';

const phonePrice: Record<PhoneTier, Partial<Record<RepairTypeKey, [number, number]>>> = {
  budget: { screen: [49, 79], battery: [35, 49], charging_port: [39, 55], camera: [39, 69], back_cover: [35, 59] },
  mid: { screen: [79, 139], battery: [45, 65], charging_port: [45, 69], camera: [55, 89], back_cover: [49, 79] },
  flagship: { screen: [149, 299], battery: [59, 99], charging_port: [55, 89], camera: [89, 159], back_cover: [69, 129] },
};

function phoneRepairs(tier: PhoneTier): CatalogRepair[] {
  const p = phonePrice[tier];
  const priced: RepairTypeKey[] = ['screen', 'battery', 'charging_port', 'camera', 'back_cover'];
  return [
    ...priced.map((key) => ({ key, price: range(p[key]![0], p[key]![1]) })),
    { key: 'water_damage', price: diag() },
    { key: 'motherboard', price: diag() },
  ];
}

let modelSeq = 0;
const model = (name: string, repairs: CatalogRepair[]): CatalogModel => ({
  id: `m${++modelSeq}`,
  name,
  repairs,
});

const phoneModel = (name: string, tier: PhoneTier) => model(name, phoneRepairs(tier));

let brandSeq = 0;
const brand = (name: string, models: CatalogModel[]): CatalogBrand => ({ id: `b${++brandSeq}`, name, models });

const phoneCategory: CatalogBrand[] = [
  brand('Apple iPhone', [
    phoneModel('iPhone 15 Pro Max', 'flagship'),
    phoneModel('iPhone 15 / 15 Pro', 'flagship'),
    phoneModel('iPhone 14 / 13', 'flagship'),
    phoneModel('iPhone 12 / 11', 'mid'),
    phoneModel('iPhone SE / XR', 'mid'),
  ]),
  brand('Samsung', [
    phoneModel('Galaxy S24 / S23 Ultra', 'flagship'),
    phoneModel('Galaxy S23 / S22', 'flagship'),
    phoneModel('Galaxy A55 / A54', 'mid'),
    phoneModel('Galaxy A15 / A14', 'budget'),
  ]),
  brand('Xiaomi', [
    phoneModel('Xiaomi 14 / 13', 'flagship'),
    phoneModel('Redmi Note 13 Pro', 'mid'),
    phoneModel('Redmi Note 12 / 11', 'budget'),
    phoneModel('Poco X6 / X5', 'mid'),
  ]),
  brand('Oppo', [phoneModel('Oppo Reno 11', 'mid'), phoneModel('Oppo A78 / A58', 'budget')]),
  brand('Realme', [phoneModel('Realme 12 Pro', 'mid'), phoneModel('Realme C67 / C55', 'budget')]),
  brand('Huawei', [phoneModel('Huawei P60 / P50', 'flagship'), phoneModel('Huawei Nova 12', 'mid')]),
  brand('Google', [phoneModel('Pixel 8 / 8 Pro', 'flagship'), phoneModel('Pixel 7 / 7a', 'mid')]),
];

const tabletRepairs = (screen: [number, number]): CatalogRepair[] => [
  { key: 'tablet_screen', price: range(screen[0], screen[1]) },
  { key: 'battery', price: range(49, 79) },
  { key: 'charging_port', price: range(45, 75) },
  { key: 'water_damage', price: diag() },
];

const tabletCategory: CatalogBrand[] = [
  brand('Apple iPad', [
    model('iPad Pro 12.9"', tabletRepairs([199, 349])),
    model('iPad Air / iPad', tabletRepairs([129, 249])),
    model('iPad mini', tabletRepairs([119, 219])),
  ]),
  brand('Samsung Galaxy Tab', [
    model('Galaxy Tab S9 / S8', tabletRepairs([159, 299])),
    model('Galaxy Tab A9 / A8', tabletRepairs([99, 169])),
  ]),
];

const watchRepairs: CatalogRepair[] = [
  { key: 'smartwatch_repair', price: range(49, 149) },
  { key: 'battery', price: range(39, 69) },
];

const smartwatchCategory: CatalogBrand[] = [
  brand('Apple Watch', [model('Apple Watch Series / Ultra', watchRepairs), model('Apple Watch SE', watchRepairs)]),
  brand('Samsung Galaxy Watch', [model('Galaxy Watch 6 / 5', watchRepairs)]),
  brand('Xiaomi', [model('Xiaomi Watch / Band', watchRepairs)]),
];

const laptopRepairs = (screen: [number, number]): CatalogRepair[] => [
  { key: 'laptop_screen', price: range(screen[0], screen[1]) },
  { key: 'battery', price: range(59, 119) },
  { key: 'charging_port', price: range(49, 89) },
  { key: 'water_damage', price: diag() },
  { key: 'motherboard', price: diag() },
];

const laptopCategory: CatalogBrand[] = [
  brand('Apple MacBook', [model('MacBook Air / Pro', laptopRepairs([249, 499]))]),
  brand('HP', [model('HP Pavilion / EliteBook', laptopRepairs([129, 279]))]),
  brand('Lenovo', [model('Lenovo IdeaPad / ThinkPad', laptopRepairs([129, 279]))]),
  brand('Asus', [model('Asus VivoBook / ZenBook', laptopRepairs([139, 289]))]),
];

const consoleCategory: CatalogBrand[] = [
  brand('PlayStation', [
    model('PlayStation 5', [{ key: 'console_repair', price: range(59, 159) }, { key: 'water_damage', price: diag() }]),
    model('PlayStation 4', [{ key: 'console_repair', price: range(49, 129) }]),
  ]),
  brand('Xbox', [
    model('Xbox Series X / S', [{ key: 'console_repair', price: range(59, 159) }]),
    model('Xbox One', [{ key: 'console_repair', price: range(49, 129) }]),
  ]),
  brand('Nintendo', [
    model('Nintendo Switch / OLED', [{ key: 'console_repair', price: range(49, 119) }]),
  ]),
];

const controllerCategory: CatalogBrand[] = [
  brand('PlayStation', [model('DualSense / DualShock 4', [{ key: 'controller_repair', price: range(29, 69) }])]),
  brand('Xbox', [model('Xbox Wireless Controller', [{ key: 'controller_repair', price: range(29, 69) }])]),
  brand('Nintendo', [model('Joy-Con (drift fix)', [{ key: 'controller_repair', price: range(25, 49) }])]),
];

const tvCategory: CatalogBrand[] = [
  brand('Samsung', [model('Samsung LED / QLED', [{ key: 'tv_repair', price: diag() }])]),
  brand('LG', [model('LG LED / OLED', [{ key: 'tv_repair', price: diag() }])]),
  brand('Sony', [model('Sony Bravia', [{ key: 'tv_repair', price: diag() }])]),
  brand('Otros / Other', [model('Other brand', [{ key: 'tv_repair', price: diag() }])]),
];

const scooterCategory: CatalogBrand[] = [
  brand('Xiaomi', [model('Xiaomi M365 / Pro / 4', [{ key: 'scooter_repair', price: diag() }])]),
  brand('Cecotec', [model('Cecotec Bongo', [{ key: 'scooter_repair', price: diag() }])]),
  brand('Otros / Other', [model('Other brand', [{ key: 'scooter_repair', price: diag() }])]),
];

const categoryMap: Record<DeviceType, CatalogBrand[]> = {
  phone: phoneCategory,
  tablet: tabletCategory,
  smartwatch: smartwatchCategory,
  laptop: laptopCategory,
  console: consoleCategory,
  controller: controllerCategory,
  tv: tvCategory,
  scooter: scooterCategory,
};

const DEVICE_ORDER: DeviceType[] = [
  'phone',
  'tablet',
  'smartwatch',
  'laptop',
  'console',
  'controller',
  'tv',
  'scooter',
];

export const fallbackCatalog: Catalog = {
  source: 'fallback',
  categories: DEVICE_ORDER.map((deviceType) => ({ deviceType, brands: categoryMap[deviceType] })),
};
