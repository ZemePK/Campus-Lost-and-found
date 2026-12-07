// Call, WhatsApp and share actions, used by both the feed cards and the details screen.

import { Alert, Linking, Share } from 'react-native';
import { telUrl, whatsappUrl } from './utils';

async function open(url, message) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Unable to open', message);
  }
}

export const callPoster = (item) => open(telUrl(item.contact), 'This device could not start a call.');

export const chatOnWhatsApp = (item) =>
  open(
    whatsappUrl(
      item.contact,
      `Hi ${item.postedBy}, I saw your ${item.type} item report on Campus Lost & Found: "${item.title}".`
    ),
    'WhatsApp could not be opened.'
  );

export const shareReport = (item) =>
  Share.share({
    message:
      `${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title}. ` +
      `Location: ${item.location}. Contact ${item.postedBy} on ${item.contact}. (Campus Lost & Found)`,
  }).catch(() => {});
