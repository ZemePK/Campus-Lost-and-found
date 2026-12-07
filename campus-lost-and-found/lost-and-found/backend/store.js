// store.js
// Data logic only (no Express). Items are kept in memory and saved to data.json.

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');

const TYPES = ['lost', 'found'];
const CATEGORIES = [
  'Phone',
  'Laptop',
  'ID Card',
  'Keys',
  'Wallet',
  'Bag',
  'Books',
  'Clothing',
  'Headphones',
  'Watch',
  'Glasses',
  'Umbrella',
  'Bottle',
  'Other',
];

const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();

// Sample reports so the app is not empty on first run.
function seed() {
  return [
    {
      type: 'lost', category: 'Phone', postedBy: 'Tolu',
      title: 'Black iPhone 13 with cracked case',
      description: 'Dropped somewhere between the library and the cafeteria. The lock screen is a beach photo.',
      location: 'Laz Otti Library, 2nd floor', contact: '0800 000 0001', age: 25,
    },
    {
      type: 'found', category: 'ID Card', postedBy: 'Amaka',
      title: 'Student ID card',
      description: 'Found on a table near the window. Bring your matric number to claim it.',
      location: 'EAH, Room 105', contact: '0800 000 0002', age: 90,
    },
    {
      type: 'lost', category: 'Keys', postedBy: 'David',
      title: 'Keys on a red lanyard',
      description: 'Three keys and a small football keychain.',
      location: 'Lecture room A102', contact: '0800 000 0003', age: 180,
    },
    {
      type: 'found', category: 'Wallet', postedBy: 'Fatima',
      title: 'Brown leather wallet',
      description: 'Has some cards inside. Describe what is in it to claim.',
      location: 'New Horizon 2, Room 8', contact: '0800 000 0004', age: 300,
    },
    {
      type: 'lost', category: 'Laptop', postedBy: 'Emeka',
      title: 'Silver HP laptop in a grey sleeve',
      description: 'Has a sticker of a blue bird on the lid. Needed urgently for project work.',
      location: 'Computer lab', contact: '0800 000 0005', age: 420,
    },
    {
      type: 'found', category: 'Headphones', postedBy: 'Grace',
      title: 'White wireless headphones',
      description: 'Left on a bench after the evening service.',
      location: 'Pioneer Church', contact: '0800 000 0006', age: 600,
    },
    {
      type: 'lost', category: 'Bag', postedBy: 'Samuel',
      title: 'Navy blue backpack',
      description: 'Has a laptop charger and two notebooks inside.',
      location: 'Samuel Akande Hall, Room 214', contact: '0800 000 0007', age: 60 * 26,
    },
    {
      type: 'found', category: 'Umbrella', postedBy: 'Ife',
      title: 'Black folding umbrella',
      description: 'Left in the corridor after the 8am class.',
      location: 'SAT, Room 110', contact: '0800 000 0008', age: 60 * 30,
    },
    {
      type: 'lost', category: 'Glasses', postedBy: 'Daniel',
      title: 'Round glasses in a brown case',
      description: 'Prescription lenses, thin gold frame.',
      location: 'BUCODeL, Room 4', contact: '0800 000 0009', age: 60 * 50,
    },
    {
      type: 'found', category: 'Books', postedBy: 'Bola',
      title: 'Calculus textbook',
      description: 'Lots of sticky notes inside.',
      location: 'Laz Otti Library, ground floor', contact: '0800 000 0010', age: 60 * 48, claimedAge: 60 * 20,
    },
    {
      type: 'found', category: 'Bottle', postedBy: 'Kemi',
      title: 'Green insulated water bottle',
      description: 'Has a small dent near the bottom.',
      location: 'University Stadium', contact: '0800 000 0011', age: 60 * 72, claimedAge: 60 * 40,
    },
  ].map(({ age, claimedAge, ...item }) => ({
    id: randomUUID(),
    ...item,
    claimed: claimedAge !== undefined,
    ...(claimedAge !== undefined ? { claimedAt: minutesAgo(claimedAge) } : {}),
    createdAt: minutesAgo(age),
  }));
}

function save(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err; // a real problem (e.g. broken JSON): do not hide it
    const items = seed(); // first run: no file yet
    save(items);
    return items;
  }
}

let items = load();

// ---------- validation ----------

const clean = (v) => (typeof v === 'string' ? v.trim() : '');

function validate(body = {}) {
  const title = clean(body.title);
  const description = clean(body.description);
  const location = clean(body.location);
  const contact = clean(body.contact);
  const postedBy = clean(body.postedBy);
  const type = clean(body.type).toLowerCase();
  const category = CATEGORIES.includes(body.category) ? body.category : 'Other';

  if (!TYPES.includes(type)) return { error: 'Type must be "lost" or "found".' };
  if (title.length < 3 || title.length > 60) return { error: 'Title must be 3 to 60 characters.' };
  if (description.length > 300) return { error: 'Description must be 300 characters or less.' };
  if (location.length < 2 || location.length > 80) return { error: 'Please say where it was lost or found.' };
  if (postedBy.length < 2 || postedBy.length > 40) return { error: 'Please enter your name (2 to 40 characters).' };
  if (!/^[0-9+\-()\s]{7,20}$/.test(contact)) return { error: 'Please enter a valid contact number.' };

  return { value: { title, description, location, contact, postedBy, type, category } };
}

// ---------- operations ----------

function listItems({ type, q } = {}) {
  let result = [...items];
  if (TYPES.includes(type)) result = result.filter((i) => i.type === type);
  if (q) {
    const needle = String(q).toLowerCase();
    result = result.filter((i) =>
      [i.title, i.description, i.location, i.category, i.postedBy].some((f) =>
        (f || '').toLowerCase().includes(needle)
      )
    );
  }
  return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function addItem(body) {
  const { error, value } = validate(body);
  if (error) return { error };
  const item = { id: randomUUID(), ...value, claimed: false, createdAt: new Date().toISOString() };
  items.push(item);
  save(items);
  return { item };
}

function claimItem(id) {
  const item = items.find((i) => i.id === id);
  if (!item) return null;
  if (!item.claimed) {
    item.claimed = true;
    item.claimedAt = new Date().toISOString();
    save(items);
  }
  return item;
}

module.exports = { listItems, addItem, claimItem, TYPES, CATEGORIES };
