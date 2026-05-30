/**
 * Single source of truth for CoboPhone business facts. Do not hardcode these
 * elsewhere. Values flagged PLACEHOLDER are tracked in CLAUDE.md open questions.
 */
export const BUSINESS = {
  name: 'CoboPhone',
  email: 'info@cobophone.es',
  // PLACEHOLDER: the real shop phone for the "Call" action was not provided.
  // WhatsApp is the confirmed primary channel. See CLAUDE.md open questions.
  phone: '+34600000000',
  phoneIsPlaceholder: true,
  whatsappUrl: 'https://wa.me/message/Y7WTOGB7WOXGP1',
  websiteUrl: 'https://cobophone.es',
  storeUrl: 'https://tienda.cobophone.es',
  privacyUrl: 'https://cobophone.es/privacidad',
  instagram: 'https://instagram.com/cobophonespain',
  facebook: 'https://facebook.com/cobophonespain',
  address: {
    line1: 'C/ Bembibre 5, Local A',
    line2: 'Pol. Ind. Cobo Calleja',
    city: '28047 Fuenlabrada, Madrid',
    full: 'C/ Bembibre 5, Local A, Pol. Ind. Cobo Calleja, 28047 Fuenlabrada, Madrid',
  },
  timezone: 'Europe/Madrid',
  warrantyMonths: 3,
} as const;

/** Maps deep link to the shop address. */
export const MAPS_URL = `https://maps.google.com/?q=${encodeURIComponent(BUSINESS.address.full)}`;
