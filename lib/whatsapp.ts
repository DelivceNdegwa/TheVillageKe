import { site } from './site';

// A wa.me link that opens WhatsApp with the message already written; the guest only taps send.
export const waLink = (text?: string) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
