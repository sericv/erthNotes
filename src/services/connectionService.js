import { ref, onValue } from 'firebase/database';
import { database } from '../config/firebase';

/**
 * Listen to Firebase connection state
 */
export function listenToConnectionState(callback) {
  const connectedRef = ref(database, '.info/connected');
  return onValue(connectedRef, (snap) => {
    callback(Boolean(snap.val()));
  });
}
