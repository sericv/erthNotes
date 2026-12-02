import ar from '../src/i18n/translations/ar.js';
import en from '../src/i18n/translations/en.js';

function getKeys(obj, prefix = '') {
  let keys = [];
  for (const k of Object.keys(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
      keys = keys.concat(getKeys(obj[k], full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

const arKeys = new Set(getKeys(ar));
const enKeys = new Set(getKeys(en));

const missingInEn = [...arKeys].filter((k) => !enKeys.has(k));
const missingInAr = [...enKeys].filter((k) => !arKeys.has(k));

console.log('--- i18n Dictionary Parity Report ---');
console.log('Total keys in Arabic (ar):', arKeys.size);
console.log('Total keys in English (en):', enKeys.size);

if (missingInEn.length > 0) {
  console.error('❌ Keys in AR but missing in EN:', missingInEn);
} else {
  console.log('✅ All AR keys are present in EN.');
}

if (missingInAr.length > 0) {
  console.error('❌ Keys in EN but missing in AR:', missingInAr);
} else {
  console.log('✅ All EN keys are present in AR.');
}

// Check for Arabic characters remaining in EN values
const ARABIC_REGEX = /[\u0600-\u06FF]/;
const enKeysList = getKeys(en);

function getValue(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

const arabicInEn = [];
for (const k of enKeysList) {
  // Ignore language display native names like 'العربية'
  if (k === 'settings.languages.ar.nativeName') continue;
  const val = getValue(en, k);
  if (typeof val === 'string' && ARABIC_REGEX.test(val)) {
    arabicInEn.push({ key: k, value: val });
  }
}

if (arabicInEn.length > 0) {
  console.error('❌ Found Arabic characters in EN translations:', arabicInEn);
} else {
  console.log('✅ Zero untranslated Arabic strings in English dictionary.');
}

if (missingInEn.length === 0 && missingInAr.length === 0 && arabicInEn.length === 0) {
  console.log('🎉 100% Dictionary Integrity Achieved!');
  process.exit(0);
} else {
  process.exit(1);
}
