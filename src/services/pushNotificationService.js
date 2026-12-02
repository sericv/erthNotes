import { auth, database } from '../config/firebase.js';
import { ref, set, remove } from 'firebase/database';

export const WORKER_BASE_URL =
  import.meta.env?.VITE_WORKER_BASE_URL || 'https://athar-mcp-server.2falilh2.workers.dev';

export const FALLBACK_VAPID_PUBLIC_KEY =
  'BJV5N_pb4FXuQPebMd842yG0G-rhVTGopwSiwL46uKEG4nu6pl9DkkZHvx1iML1KooOhNT9r42nW6mDkvtFa0FA';

/**
 * Convert base64 url-safe string to Uint8Array for Web Push registration.
 */
export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const atobFn = typeof window !== 'undefined' ? window.atob : globalThis.atob;
  const rawData = atobFn(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Check if Web Push and Service Workers are supported in current browser.
 */
export function isPushSupported() {
  if (typeof window === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/**
 * Get current notification permission state.
 */
export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission; // 'granted', 'denied', 'default'
}

/**
 * Request notification permission from user.
 */
export async function requestNotificationPermission() {
  if (!isPushSupported()) {
    throw new Error('المتصفح لا يدعم نظام إشعارات الويب.');
  }
  const permission = await Notification.requestPermission();
  return permission;
}

/**
 * Register Service Worker for Athar push notifications.
 */
export async function registerServiceWorker() {
  if (!isPushSupported()) return null;

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.error('[WebPush] Error registering service worker:', err);
    throw err;
  }
}

/**
 * Get VAPID Public Key from Athar Cloudflare Worker.
 */
export async function getVapidPublicKey() {
  try {
    const res = await fetch(`${WORKER_BASE_URL}/api/push/vapid-public-key`);
    if (res.ok) {
      const data = await res.json();
      if (data.publicKey) return data.publicKey;
    }
  } catch (err) {
    console.warn('[WebPush] Could not fetch VAPID key from server, using fallback:', err);
  }
  return FALLBACK_VAPID_PUBLIC_KEY;
}

/**
 * Safely serialize a PushSubscription into standard format with p256dh and auth keys.
 */
export function serializeSubscription(sub) {
  if (!sub) return null;
  const json = typeof sub.toJSON === 'function' ? sub.toJSON() : {};
  let p256dh = json.keys?.p256dh;
  let auth = json.keys?.auth;

  const btoaFn = typeof window !== 'undefined' ? window.btoa : globalThis.btoa;

  if (!p256dh && sub.getKey) {
    try {
      const raw = sub.getKey('p256dh');
      if (raw && btoaFn) {
        p256dh = btoaFn(String.fromCharCode.apply(null, new Uint8Array(raw)))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '');
      }
    } catch {}
  }

  if (!auth && sub.getKey) {
    try {
      const raw = sub.getKey('auth');
      if (raw && btoaFn) {
        auth = btoaFn(String.fromCharCode.apply(null, new Uint8Array(raw)))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '');
      }
    } catch {}
  }

  return {
    endpoint: sub.endpoint,
    expirationTime: sub.expirationTime || null,
    keys: {
      p256dh: p256dh || '',
      auth: auth || '',
    },
  };
}

/**
 * Get existing push subscription if any.
 */
export async function getExistingSubscription() {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

/**
 * Subscribe user device to Athar Push Notifications.
 */
export async function subscribeUserToPush(user = null) {
  if (!isPushSupported()) {
    throw new Error('متصفحك لا يدعم استقبال إشعارات الويب.');
  }

  // 1. Request permission
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    if (permission === 'denied') {
      throw new Error('تم رفض إذن الإشعارات من إعدادات المتصفح. يرجى تفعيله من أيقونة القفل في شريط العنوان.');
    }
    throw new Error('لم يتم منح إذن الإشعارات للمتابعة.');
  }

  // 2. Ensure Service Worker is registered
  const registration = await registerServiceWorker();
  if (!registration) {
    throw new Error('تعذر تفعيل خدمة استقبال الإشعارات في المتصفح.');
  }

  // 3. Get VAPID public key
  const vapidKey = await getVapidPublicKey();
  const applicationServerKey = urlBase64ToUint8Array(vapidKey);

  // 4. Subscribe with PushManager
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    } catch (subErr) {
      console.error('[WebPush] pushManager.subscribe failed:', subErr);
      throw new Error(`تعذر إنشاء اشتراك الإشعارات في المتصفح: ${subErr.message || 'يرجى إعادة المحاولة'}`);
    }
  }

  const subPayload = serializeSubscription(subscription);
  if (!subPayload || !subPayload.endpoint || !subPayload.keys?.p256dh) {
    throw new Error('بيانات اشتراك الإشعار غير مكتملة في هذا المتصفح.');
  }

  // 5. Send subscription to Cloudflare Worker with Firebase ID token
  const currentUser = user || auth.currentUser;
  let idToken = null;
  if (currentUser) {
    try {
      idToken = await currentUser.getIdToken(true);
    } catch (e) {
      console.warn('[WebPush] Could not retrieve ID token:', e);
    }
  }

  const payload = {
    subscription: subPayload,
    deviceInfo: navigator.userAgent || 'Web Browser',
    browser: getBrowserName(),
    os: getOSName(),
  };

  const headers = { 'Content-Type': 'application/json' };
  if (idToken) {
    headers['Authorization'] = `Bearer ${idToken}`;
  }

  const resp = await fetch(`${WORKER_BASE_URL}/api/push/subscribe`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    console.error('[WebPush] Server subscribe error:', errData);
    throw new Error(errData.message || errData.error || 'فشل تسجيل الجهاز على خادم الإشعارات.');
  }

  // Also save directly to user's Firebase RTDB for client synchronization
  if (currentUser && currentUser.uid) {
    try {
      const endpoint = subscription.endpoint;
      const subHash = 'sub_' + Math.abs(hashCode(endpoint));
      const subRef = ref(database, `users/${currentUser.uid}/push_subscriptions/${subHash}`);
      await set(subRef, {
        endpoint: subPayload.endpoint,
        keys: subPayload.keys,
        deviceInfo: payload.deviceInfo,
        browser: payload.browser,
        os: payload.os,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('[WebPush] Could not write subscription to RTDB directly:', e);
    }
  }

  return subscription;
}

/**
 * Unsubscribe user device from push notifications.
 */
export async function unsubscribeUserFromPush(user = null) {
  if (!isPushSupported()) return false;

  try {
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.getSubscription();
    if (!subscription) return true;

    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();

    const currentUser = user || auth.currentUser;
    let idToken = null;
    if (currentUser) {
      try {
        idToken = await currentUser.getIdToken();
      } catch {}
    }

    const headers = { 'Content-Type': 'application/json' };
    if (idToken) headers['Authorization'] = `Bearer ${idToken}`;

    await fetch(`${WORKER_BASE_URL}/api/push/unsubscribe`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ endpoint }),
    }).catch(() => null);

    if (currentUser && currentUser.uid) {
      const subHash = 'sub_' + Math.abs(hashCode(endpoint));
      const subRef = ref(database, `users/${currentUser.uid}/push_subscriptions/${subHash}`);
      await remove(subRef).catch(() => null);
    }

    return true;
  } catch (err) {
    console.error('[WebPush] Unsubscribe failed:', err);
    return false;
  }
}

/**
 * Send a test notification to verify Web Push pipeline.
 */
export async function sendTestPushNotification(user = null) {
  const currentUser = user || auth.currentUser;
  if (!currentUser) {
    throw new Error('يرجى تسجيل الدخول أولاً لتجربة الإشعار.');
  }

  // 1. Ensure service worker and subscription exist
  let subscription = await getExistingSubscription();
  if (!subscription) {
    subscription = await subscribeUserToPush(currentUser);
  }

  const subPayload = serializeSubscription(subscription);

  // 2. Call Worker test endpoint
  const idToken = await currentUser.getIdToken();
  const resp = await fetch(`${WORKER_BASE_URL}/api/push/test`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      title: 'سير | تجربة الإشعارات',
      body: 'نظام الإشعارات الحقيقية متصل بجهازك بنجاح! ستصلك التذكيرات في موعدها.',
      subscription: subPayload,
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.message || data.error || `خطأ في خادم الإشعارات (${resp.status})`);
  }

  return data;
}

function getBrowserName() {
  const ua = navigator.userAgent;
  if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Firefox')) return 'Firefox';
  return 'Browser';
}

function getOSName() {
  const ua = navigator.userAgent;
  if (ua.includes('Win')) return 'Windows';
  if (ua.includes('Mac')) return 'macOS';
  if (ua.includes('Linux')) return 'Linux';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
  return 'Unknown';
}

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
