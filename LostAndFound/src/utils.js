// Each category has an icon and its own gradient, so every item gets a recognisable picture.
// Names must match the categories in backend/store.js.
export const CATEGORY_ART = {
  Phone: { icon: 'phone-portrait', colors: ['#8B6CFF', '#4F46E5'] },
  Laptop: { icon: 'laptop', colors: ['#38BDF8', '#4F6BF0'] },
  'ID Card': { icon: 'card', colors: ['#34D399', '#0E9F9A'] },
  Keys: { icon: 'key', colors: ['#FBBF24', '#E8830C'] },
  Wallet: { icon: 'wallet', colors: ['#C48A5A', '#8A5A3C'] },
  Bag: { icon: 'bag-handle', colors: ['#F472B6', '#C2418D'] },
  Books: { icon: 'book', colors: ['#FB923C', '#DC4C3C'] },
  Clothing: { icon: 'shirt', colors: ['#A78BFA', '#7C4DDB'] },
  Headphones: { icon: 'headset', colors: ['#22D3EE', '#2B7DE9'] },
  Watch: { icon: 'watch', colors: ['#94A3B8', '#566178'] },
  Glasses: { icon: 'glasses', colors: ['#2DD4BF', '#2A9D8F'] },
  Umbrella: { icon: 'umbrella', colors: ['#60A5FA', '#3B5BDB'] },
  Bottle: { icon: 'water', colors: ['#4ADE80', '#15936B'] },
  Other: { icon: 'cube', colors: ['#7C86A8', '#4B5478'] },
};

export const ALL_ART = { icon: 'apps', colors: ['#7B61FF', '#3D6BFF'] };

export const CATEGORIES = Object.keys(CATEGORY_ART);

export const artFor = (category) => CATEGORY_ART[category] ?? CATEGORY_ART.Other;

// ISO date -> "Just now", "5m ago", "3h ago", "2d ago"
export function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

// "Sun 15 Nov, 4:30 PM"
export function formatDateTime(iso) {
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${date}, ${time}`;
}

export const telUrl = (number) => `tel:${number.replace(/[^\d+]/g, '')}`;

// WhatsApp needs a country code. Numbers starting with 0 are treated as Nigerian (+234).
export function whatsappUrl(number, text) {
  let digits = number.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  else if (digits.startsWith('0')) digits = '234' + digits.slice(1);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
