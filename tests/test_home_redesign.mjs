import fs from 'fs';
import path from 'path';

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

console.log('--- 1. Testing HomeView.jsx Dynamic Layouts & Localization ---');
const homePath = path.resolve('src/components/views/HomeView.jsx');
const homeContent = fs.readFileSync(homePath, 'utf8');

// Greeting & Date
assert(homeContent.includes('todayFormattedDate') || homeContent.includes('formatDate'), 'HomeView displays dynamically formatted localized date');
assert(homeContent.includes("t('home.welcome')") && homeContent.includes('{displayName}'), 'HomeView displays localized user greeting with name');
assert(homeContent.includes('{currentQuote}'), 'HomeView preserves welcoming quote');

// Case 1: hasTasks && hasNotes
assert(homeContent.includes('hasTasks && hasNotes'), 'HomeView checks hasTasks && hasNotes condition');
assert(homeContent.includes('grid-cols-1 lg:grid-cols-2'), 'HomeView renders 2 balanced columns when both exist');

// Case 2: !hasTasks && hasNotes
assert(homeContent.includes('!hasTasks && hasNotes'), 'HomeView checks !hasTasks && hasNotes condition');
assert(homeContent.includes("t('home.summaryEmpty')"), 'HomeView shows localized calm banner instead of huge empty state');
assert(homeContent.includes('lg:grid-cols-3'), 'HomeView gives notes full width spacious grid when no tasks exist');

// Case 3: hasTasks && !hasNotes
assert(homeContent.includes('hasTasks && !hasNotes'), 'HomeView checks hasTasks && !hasNotes condition');
assert(homeContent.includes("t('home.notesWaitingEncouragement')"), 'HomeView displays calm note encouragement when only tasks exist');

// Case 4: !hasTasks && !hasNotes
assert(homeContent.includes('!hasTasks && !hasNotes'), 'HomeView checks empty state condition');
assert(homeContent.includes("t('home.emptyHomeTitle')"), 'HomeView provides central elegant empty state title');
assert(homeContent.includes("openModal('task')") && homeContent.includes("openModal('note')"), 'Empty state provides both action buttons');

console.log('--- 2. Testing Header.jsx Cleanup & Mobile Settings ---');
const headerPath = path.resolve('src/components/layout/Header.jsx');
const headerContent = fs.readFileSync(headerPath, 'utf8');

assert(!headerContent.includes('SmartRemindersModal'), 'Header does NOT import or render removed SmartRemindersModal');
assert(!headerContent.includes('تذكيراتي الذكية'), 'Header does not have removed Smart Reminders button');
assert(headerContent.includes("setActiveTab('settings')"), 'Header contains Settings navigation for mobile access');
assert(headerContent.includes('Settings') || headerContent.includes('SlidersHorizontal'), 'Header uses Settings icon');

console.log('--- 3. Testing Sidebar.jsx Cleanup ---');
const sidebarPath = path.resolve('src/components/layout/Sidebar.jsx');
const sidebarContent = fs.readFileSync(sidebarPath, 'utf8');

assert(!sidebarContent.includes('smart_reminders'), 'Sidebar does NOT have smart_reminders tab');
assert(!sidebarContent.includes('تذكيراتي الذكية'), 'Sidebar does NOT have Smart Reminders button');
assert(sidebarContent.includes("setActiveTab('settings')"), 'Sidebar has direct Settings tab button');

console.log('\n🎉 ALL HOME REDESIGN & CLEANUP TESTS PASSED!');
