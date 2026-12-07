// utils.js
// Small helper functions and shared lists.

// These names must match the categories in backend/store.js
export const CATEGORIES = [
  { name: 'Phone', emoji: '📱' },
  { name: 'ID Card', emoji: '💳' },
  { name: 'Keys', emoji: '🔑' },
  { name: 'Wallet', emoji: '👛' },
  { name: 'Bag', emoji: '🎒' },
  { name: 'Books', emoji: '📚' },
  { name: 'Clothing', emoji: '🧥' },
  { name: 'Other', emoji: '📦' },
];

export const LOCATION_SUGGESTIONS = [
  'Library',
  'Cafeteria',
  'Lecture hall',
  'Hostel',
  'Chapel',
  'Sports complex',
];

export const emojiFor = (category) =>
  CATEGORIES.find((c) => c.name === category)?.emoji ?? '📦';

// "2026-11-15T10:00:00Z" -> "5m ago", "3h ago", "2d ago"
export function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

// "0803 123 4567" -> "tel:08031234567"
export const telUrl = (number) => `tel:${number.replace(/[^\d+]/g, '')}`;

// WhatsApp needs the country code. Numbers starting with 0 are treated as Nigerian (+234).
export function whatsappUrl(number, text) {
  let digits = number.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  else if (digits.startsWith('0')) digits = '234' + digits.slice(1);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
