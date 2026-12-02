import { webcrypto } from 'node:crypto';
const crypto = webcrypto;

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function uint8ArrayToBase64Url(array) {
  let binary = '';
  for (let i = 0; i < array.byteLength; i++) {
    binary += String.fromCharCode(array[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function generateVapidHeader(audienceOrigin, subject, vapidPubB64, vapidPrivB64) {
  const pubBytes = urlBase64ToUint8Array(vapidPubB64);
  // In uncompressed P-256 (65 bytes): 0x04 || X (32 bytes) || Y (32 bytes)
  const xBytes = pubBytes.slice(1, 33);
  const yBytes = pubBytes.slice(33, 65);

  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    x: uint8ArrayToBase64Url(xBytes),
    y: uint8ArrayToBase64Url(yBytes),
    d: vapidPrivB64,
  };

  const privKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const header = { alg: 'ES256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    aud: audienceOrigin,
    exp: now + 43200, // 12 hours
    sub: subject,
  };

  const enc = new TextEncoder();
  const headerB64 = uint8ArrayToBase64Url(enc.encode(JSON.stringify(header)));
  const payloadB64 = uint8ArrayToBase64Url(enc.encode(JSON.stringify(payload)));
  const unsignedToken = `${headerB64}.${payloadB64}`;

  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: { name: 'SHA-256' } },
    privKey,
    enc.encode(unsignedToken)
  );

  // In Web Crypto, ECDSA signature is IEEE P1363 (r || s, 64 bytes)
  const sigB64 = uint8ArrayToBase64Url(new Uint8Array(sig));
  const jwt = `${unsignedToken}.${sigB64}`;

  return {
    Authorization: `vapid t=${jwt}, k=${vapidPubB64}`,
  };
}

async function testVapid() {
  console.log('Testing VAPID Header Generation...');
  // Generate a keypair
  const ecdsaPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign']
  );
  const jwkPub = await crypto.subtle.exportKey('jwk', ecdsaPair.publicKey);
  const jwkPriv = await crypto.subtle.exportKey('jwk', ecdsaPair.privateKey);

  const pubRaw = new Uint8Array(65);
  pubRaw[0] = 0x04;
  pubRaw.set(urlBase64ToUint8Array(jwkPub.x), 1);
  pubRaw.set(urlBase64ToUint8Array(jwkPub.y), 33);

  const vapidHeaders = await generateVapidHeader(
    'https://fcm.googleapis.com',
    'mailto:contact@athar.app',
    uint8ArrayToBase64Url(pubRaw),
    jwkPriv.d
  );

  console.log('VAPID Auth Header:', vapidHeaders.Authorization.slice(0, 60) + '...');
  console.log('VAPID Test PASSED!');
}

testVapid().catch(console.error);
