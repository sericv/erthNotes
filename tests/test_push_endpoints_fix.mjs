import assert from 'node:assert';
import { FALLBACK_VAPID_PUBLIC_KEY } from '../src/services/pushNotificationService.js';

console.log('--- Testing Push Notifications & Reminders Fixes ---');

const WORKER_URL = 'https://athar-mcp-server.2falilh2.workers.dev';

// 1. Test VAPID Public Key endpoint
console.log('1. Testing GET /api/push/vapid-public-key...');
const vapidRes = await fetch(`${WORKER_URL}/api/push/vapid-public-key`);
assert.strictEqual(vapidRes.status, 200, 'Should return 200 OK');
const vapidData = await vapidRes.json();
assert.strictEqual(vapidData.publicKey, FALLBACK_VAPID_PUBLIC_KEY, 'Public keys must match');
console.log('  [PASS] Public key matches and responds with 200 OK.');

// 2. Test POST /api/push/test without Authorization
console.log('2. Testing POST /api/push/test without Auth...');
const unauthRes = await fetch(`${WORKER_URL}/api/push/test`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({}),
});
assert.strictEqual(unauthRes.status, 401, 'Should return 401 Unauthorized');
const unauthData = await unauthRes.json();
assert.ok(unauthData.error, 'Must have error object');
console.log('  [PASS] Strictly protected with 401 Unauthorized.');

// 3. Test CORS preflight on /api/push/test
console.log('3. Testing OPTIONS CORS on /api/push/test...');
const corsRes = await fetch(`${WORKER_URL}/api/push/test`, {
  method: 'OPTIONS',
  headers: {
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'Authorization, Content-Type',
    Origin: 'http://localhost:3000',
  },
});
assert.strictEqual(corsRes.status, 204, 'OPTIONS should return 204');
assert.strictEqual(corsRes.headers.get('Access-Control-Allow-Origin'), '*', 'Allow-Origin must be *');
console.log('  [PASS] CORS Preflight OPTIONS returns 204 with correct headers.');

// 4. Test CORS preflight on /api/push/subscribe
console.log('4. Testing OPTIONS CORS on /api/push/subscribe...');
const corsSubRes = await fetch(`${WORKER_URL}/api/push/subscribe`, {
  method: 'OPTIONS',
  headers: {
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'Authorization, Content-Type',
    Origin: 'http://localhost:3000',
  },
});
assert.strictEqual(corsSubRes.status, 204, 'OPTIONS should return 204');
console.log('  [PASS] CORS Preflight on /api/push/subscribe returns 204.');

console.log('\n--- ALL PUSH ENDPOINT INTEGRATION TESTS PASSED! ---');
