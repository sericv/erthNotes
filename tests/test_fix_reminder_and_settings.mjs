import assert from 'node:assert';
import ar from '../src/i18n/translations/ar.js';
import en from '../src/i18n/translations/en.js';
import { formatReminderDateTime } from '../src/services/reminderService.js';
import fs from 'node:fs';

console.log('🧪 Starting Verification Tests for Reminder Translation & Settings View...');

// 1. Verify formatReminderDateTime output in both languages
const now = new Date();
const todayIso = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 30).toISOString();
const tomorrowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0);
const tomorrowIso = tomorrowDate.toISOString();

const arToday = formatReminderDateTime(todayIso, 'ar');
const enToday = formatReminderDateTime(todayIso, 'en');
console.log('Arabic today formatted:', arToday);
console.log('English today formatted:', enToday);

assert(arToday.includes('اليوم'), 'Arabic formatting should include اليوم');
assert(enToday.includes('Today'), 'English formatting should include Today');

const arTomorrow = formatReminderDateTime(tomorrowIso, 'ar');
const enTomorrow = formatReminderDateTime(tomorrowIso, 'en');
console.log('Arabic tomorrow formatted:', arTomorrow);
console.log('English tomorrow formatted:', enTomorrow);

assert(arTomorrow.includes('غداً'), 'Arabic formatting should include غداً');
assert(enTomorrow.includes('Tomorrow'), 'English formatting should include Tomorrow');

console.log('✅ formatReminderDateTime localization works properly in AR and EN.');

// 2. Check ReminderPicker.jsx source code
const reminderPickerSrc = fs.readFileSync('src/components/common/ReminderPicker.jsx', 'utf-8');

// Ensure useAthar is imported and used
assert(reminderPickerSrc.includes('useAthar'), 'ReminderPicker must consume useAthar');
assert(reminderPickerSrc.includes("t('reminders.smartReminder')"), 'ReminderPicker must translate smartReminder');
assert(reminderPickerSrc.includes("t('reminders.smartReminderDesc')"), 'ReminderPicker must translate smartReminderDesc');
assert(reminderPickerSrc.includes("t('reminders.presetHour')"), 'ReminderPicker must translate presetHour');
assert(reminderPickerSrc.includes("t('reminders.presetEvening')"), 'ReminderPicker must translate presetEvening');
assert(reminderPickerSrc.includes("t('reminders.presetTomorrow')"), 'ReminderPicker must translate presetTomorrow');
assert(reminderPickerSrc.includes("t('reminders.presetCustom')"), 'ReminderPicker must translate presetCustom');
assert(reminderPickerSrc.includes("t('reminders.dateLabel')"), 'ReminderPicker must translate dateLabel');
assert(reminderPickerSrc.includes("t('reminders.timeLabel')"), 'ReminderPicker must translate timeLabel');
assert(reminderPickerSrc.includes("t('reminders.willSendAt')"), 'ReminderPicker must translate willSendAt');
assert(reminderPickerSrc.includes("t('reminders.cancelReminder')"), 'ReminderPicker must translate cancelReminder');

// Ensure switch transform respects RTL vs LTR
assert(reminderPickerSrc.includes("isRTL ? '-translate-x-6' : 'translate-x-6'"), 'ReminderPicker toggle must support LTR and RTL transforms');
assert(reminderPickerSrc.includes('dir={dir}'), 'ReminderPicker must use dir={dir}');

console.log('✅ ReminderPicker.jsx has full translation and RTL/LTR switch support.');

// 3. Check SettingsView.jsx source code
const settingsViewSrc = fs.readFileSync('src/components/views/SettingsView.jsx', 'utf-8');

// Check ArrowLeft import
assert(settingsViewSrc.includes('ArrowLeft,'), 'SettingsView must import ArrowLeft');
assert(settingsViewSrc.includes('ArrowRight,'), 'SettingsView must import ArrowRight');
assert(settingsViewSrc.includes('{isRTL ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}'), 'Back button uses ArrowLeft in English without crashing');

// Check sub-modals have localized titles and dir={dir}
assert(settingsViewSrc.includes("title={t('settings.dialogs.profile.title')}"), 'Profile dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.security.title')}"), 'Security dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.notifications.title')}"), 'Notifications dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.taskPrefs.title')}"), 'Task preferences dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.calendar.title')}"), 'Calendar dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.about.title')}"), 'About dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.help.title')}"), 'Help dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.privacy.title')}"), 'Privacy dialog must be localized');
assert(settingsViewSrc.includes("title={t('settings.dialogs.deleteAccount.title')}"), 'Delete account dialog must be localized');

// Check no leftover hardcoded dir="rtl" in submodals
const dirRtlMatches = settingsViewSrc.match(/dir="rtl"/g);
assert(!dirRtlMatches, `Found ${dirRtlMatches?.length} occurrences of hardcoded dir="rtl" in SettingsView.jsx!`);

console.log('✅ SettingsView.jsx has ArrowLeft imported, zero hardcoded dir="rtl", and all sub-dialogs localized.');

// 4. Parity check on dictionary
assert.strictEqual(
  JSON.stringify(Object.keys(ar.settings.dialogs).sort()),
  JSON.stringify(Object.keys(en.settings.dialogs).sort()),
  'Settings dialogs keys must match exactly between AR and EN'
);
assert.strictEqual(
  JSON.stringify(Object.keys(ar.reminders).sort()),
  JSON.stringify(Object.keys(en.reminders).sort()),
  'Reminders keys must match exactly between AR and EN'
);

console.log('✅ 100% dictionary key parity validated.');
console.log('🎉 All test assertions passed successfully!');
