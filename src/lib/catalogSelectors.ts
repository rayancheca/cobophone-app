import type { Catalog, CatalogBrand, CatalogCategory, CatalogModel, RepairTypeKey } from '@/types';
import type { DeviceType } from '@/types';

export function getCategory(catalog: Catalog, deviceType: DeviceType): CatalogCategory | undefined {
  return catalog.categories.find((c) => c.deviceType === deviceType);
}

export function getBrand(category: CatalogCategory | undefined, brandId: string): CatalogBrand | undefined {
  return category?.brands.find((b) => b.id === brandId);
}

export function getModel(brand: CatalogBrand | undefined, modelId: string): CatalogModel | undefined {
  return brand?.models.find((m) => m.id === modelId);
}

export function getRepair(model: CatalogModel | undefined, key: RepairTypeKey) {
  return model?.repairs.find((r) => r.key === key);
}

/** Device types that actually have brands/models in the catalog. */
export function availableDeviceTypes(catalog: Catalog): DeviceType[] {
  return catalog.categories.filter((c) => c.brands.length > 0).map((c) => c.deviceType);
}
