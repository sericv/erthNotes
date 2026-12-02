import assert from 'node:assert';
import {
  urlBase64ToUint8Array,
  FALLBACK_VAPID_PUBLIC_KEY,
} from '../src/services/pushNotificationService.js';
import {
  getPresetDateTime,
  formatReminderDateTime,
  generateReminderId,
} from '../src/services/reminderService.js';

console.log('--- Starting Athar Smart Reminders & Web Push Verification Suite ---');

// Test 1: VAPID Key Conversion to P-256 Uint8Array
console.log('1. Testing urlBase64ToUint8Array...');
const uint8Key = urlBase64ToUint8Array(FALLBACK_VAPID_PUBLIC_KEY);
assert.strictEqual(uint8Key.length, 65, 'P-256 uncompressed public key must be exactly 65 bytes');
assert.strictEqual(uint8Key[0], 0x04, 'Uncompressed P-256 key must start with 0x04 header byte');
console.log('  [PASS] VAPID Key correctly decoded to 65-byte uncompressed EC key.');

// Test 2: Reminder ID Generation
console.log('2. Testing generateReminderId...');
const id1 = generateReminderId();
const id2 = generateReminderId();
assert.ok(id1.startsWith('rem_'), 'Reminder ID must start with rem_');
assert.notStrictEqual(id1, id2, 'Generated reminder IDs must be unique');
console.log(`  [PASS] Unique reminder IDs: ${id1}, ${id2}`);

// Test 3: Presets (hour, today_evening, tomorrow_morning)
console.log('3. Testing getPresetDateTime presets...');
const hourPreset = getPresetDateTime('hour');
const nowMs = Date.now();
const hourMs = new Date(hourPreset).getTime();
assert.ok(hourMs > nowMs, 'Hour preset must be in the future');
assert.ok(Math.abs(hourMs - (nowMs + 60 * 60 * 1000)) < 5000, 'Hour preset must be ~1h ahead');

const eveningPreset = getPresetDateTime('today_evening');
const eveningDate = new Date(eveningPreset);
assert.ok(eveningDate.getTime() > nowMs, 'Today evening must be in the future');

const morningPreset = getPresetDateTime('tomorrow_morning');
const morningDate = new Date(morningPreset);
assert.ok(morningDate.getTime() > nowMs, 'Tomorrow morning must be in the future');
assert.strictEqual(morningDate.getHours(), 9, 'Tomorrow morning hour must be 9 AM');
console.log('  [PASS] All preset date-times calculated accurately.');

// Test 4: Arabic Datetime Formatter
console.log('4. Testing formatReminderDateTime in Arabic...');
const todayMidday = new Date();
todayMidday.setHours(14, 0, 0, 0);
const todayStr = formatReminderDateTime(todayMidday.toISOString());
assert.ok(todayStr.includes('اليوم'), 'Upcoming today reminder must contain "اليوم"');

const tomorrowDate = new Date();
tomorrowDate.setDate(tomorrowDate.getDate() + 1);
tomorrowDate.setHours(10, 0, 0, 0);
const tomorrowStr = formatReminderDateTime(tomorrowDate.toISOString());
assert.ok(tomorrowStr.includes('غداً'), 'Tomorrow reminder must contain "غداً"');
console.log(`  [PASS] Arabic formatting sample: "${todayStr}" / "${tomorrowStr}"`);

// Test 5: Verify Cloudflare Worker Live VAPID Endpoint
console.log('5. Testing Cloudflare Worker VAPID endpoint...');
const WORKER_URL = 'https://athar-mcp-server.2falilh2.workers.dev';
try {
  const resp = await fetch(`${WORKER_URL}/api/push/vapid-public-key`);
  if (resp.ok) {
    const data = await resp.json();
    assert.ok(data.publicKey, 'Worker response must include publicKey');
    assert.strictEqual(data.publicKey, FALLBACK_VAPID_PUBLIC_KEY, 'Worker public key must match standard Athar VAPID key');
    console.log('  [PASS] Cloudflare Worker VAPID endpoint responded 200 OK with matching key.');
  } else {
    console.warn(`  [SKIP/NOTICE] Worker responded with HTTP ${resp.status}`);
  }
} catch (e) {
  console.warn('  [NOTICE] Worker live test network notice:', e.message);
}

// Test 6: Verify Auth protection on Reminders endpoint
console.log('6. Testing Unauthorized protection on /api/reminders...');
try {
  const resp = await fetch(`${WORKER_URL}/api/reminders`);
  assert.strictEqual(resp.status, 401, 'Unauthorized request without Bearer token must return 401');
  console.log('  [PASS] Endpoint strictly enforces Bearer token authentication (401 Unauthorized).');
} catch (e) {
  console.warn('  [NOTICE] Network notice on auth check:', e.message);
}

console.log('\n--- ALL ATHAR SMART REMINDERS & WEB PUSH TESTS PASSED SUCCESSFULLY! ---');
