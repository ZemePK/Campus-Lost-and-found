// api.js
// Every call to our Node.js backend goes through this file.

import Constants from 'expo-constants';

// While developing, Expo already knows your computer's address (the one your phone connects to),
// so we reuse it and point at port 3000. No manual IP address needed.
// Deployed the backend? Set EXPO_PUBLIC_API_URL=https://your-api.onrender.com and it takes over.
const devHost = (
  Constants.expoConfig?.hostUri ??
  Constants.expoGoConfig?.debuggerHost ??
  'localhost:8081'
).split(':')[0];

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:3000`;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000); // give up after 8 seconds

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
  } catch (err) {
    throw new Error('Cannot reach the server. Is it running, and is your phone on the same Wi-Fi?');
  } finally {
    clearTimeout(timer);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'Something went wrong. Please try again.');
  return data;
}

export const getItems = () => request('/items');

export const createItem = (item) =>
  request('/items', { method: 'POST', body: JSON.stringify(item) });

export const claimItem = (id) => request(`/items/${id}`, { method: 'PATCH' });
