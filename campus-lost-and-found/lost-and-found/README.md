# Campus Lost & Found

A mobile app for Babcock students to post lost and found items, contact each other by call or WhatsApp, and mark items as resolved.

**Stack:** Expo (React Native) + Node.js/Express. Data is saved in a JSON file, so there is no database to set up.

## Run it

You need Node.js, and the **Expo Go** app on your phone. Your phone and laptop must be on the same Wi-Fi.

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

Open http://localhost:3000 in a browser. You should see `{"name":"Campus Lost & Found API","status":"ok"}`.

### 2. Start the mobile app

```bash
npx create-expo-app@latest LostAndFound --template blank
cd LostAndFound
npx expo install expo-linear-gradient expo-haptics expo-constants
```

Now copy `App.js` and the whole `src/` folder from this project's `mobile/` folder into `LostAndFound/` (replace the existing `App.js`). Then:

```bash
npx expo start
```

Scan the QR code with Expo Go. The app finds your computer automatically, so there is no IP address to type.

If the app says "Can't connect", check that the backend is running and both devices are on the same Wi-Fi.

## What's inside

```
backend/
  server.js       3 Express routes
  store.js        data logic, validation, JSON file saving
mobile/
  App.js
  src/
    api.js        all calls to the backend
    theme.js      colours and sizes (change the look here)
    utils.js      categories, time-ago, call/WhatsApp links
    components/   Hero, ItemCard, PressableScale, Toast, Skeleton, States
    screens/      FeedScreen, AddItemScreen
```

## API

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/items` | All items, newest first (optional `?type=lost` or `?type=found`, and `?q=keys`) |
| POST | `/items` | Add an item: `type`, `title`, `location`, `contact`, plus optional `category`, `description` |
| PATCH | `/items/:id` | Mark an item as claimed/resolved |

## Features

- Live stats (lost, found, resolved), search, and Lost / Found filters
- Animated cards, pull-to-refresh, loading skeletons, empty and error screens
- One-tap Call and WhatsApp buttons on every post
- Report form with Lost/Found toggle, categories, location shortcuts, and validation
- Haptic feedback and toast messages

## Suggested team split

1. **Backend:** `server.js` and `store.js`
2. **Feed screen:** `FeedScreen.js`, `ItemCard.js`, `Hero.js`
3. **Add Item screen:** `AddItemScreen.js`
4. **Design, testing, presentation:** `theme.js`, testing on real phones, demo

## Ideas to add later

Image upload (Multer + expo-image-picker), user login (JWT), push notifications, deploying the API to Render and setting `EXPO_PUBLIC_API_URL`.
