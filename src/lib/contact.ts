import { Linking } from 'react-native';

import { BUSINESS, MAPS_URL } from '@/config/business';

/** Best-effort external link open; never throws. */
async function open(url: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    // ignore — link target may be unavailable on this device
  }
}

export const contact = {
  whatsapp: () => open(BUSINESS.whatsappUrl),
  call: () => open(`tel:${BUSINESS.phone}`),
  email: () => open(`mailto:${BUSINESS.email}`),
  directions: () => open(MAPS_URL),
  website: () => open(BUSINESS.websiteUrl),
  store: () => open(BUSINESS.storeUrl),
  privacy: () => open(BUSINESS.privacyUrl),
  instagram: () => open(BUSINESS.instagram),
  facebook: () => open(BUSINESS.facebook),
} as const;
