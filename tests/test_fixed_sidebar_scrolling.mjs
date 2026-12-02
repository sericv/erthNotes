import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';

console.log('--- Testing Fixed Sidebar & Independent Content Scrolling Layout ---');

const notesDir = 'c:/Users/huawei/Desktop/Projects/Notes';

// 1. Verify index.html body classes
console.log('1. Checking index.html...');
const indexHtml = fs.readFileSync(path.join(notesDir, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('overflow-hidden'), 'index.html body must contain overflow-hidden');
assert.ok(indexHtml.includes('h-full'), 'index.html body must contain h-full');
console.log('  [PASS] index.html body is locked against full-page overflow.');

// 2. Verify index.css
console.log('2. Checking src/index.css...');
const indexCss = fs.readFileSync(path.join(notesDir, 'src/index.css'), 'utf8');
assert.ok(indexCss.includes('overflow: hidden;'), 'index.css must enforce overflow: hidden on html, body, and #root');
assert.ok(indexCss.includes('100dvh'), 'index.css must support 100dvh viewport height');
console.log('  [PASS] index.css sets root layout height to 100dvh with zero body scrolling.');

// 3. Verify App.jsx
console.log('3. Checking src/App.jsx...');
const appJsx = fs.readFileSync(path.join(notesDir, 'src/App.jsx'), 'utf8');
assert.ok(appJsx.includes('flex h-screen h-[100dvh] w-full overflow-hidden'), 'App wrapper must be h-screen h-[100dvh] overflow-hidden');
assert.ok(appJsx.includes('flex-1 flex flex-col min-w-0 h-full h-[100dvh] overflow-hidden'), 'Content container must be h-full overflow-hidden flex-col');
assert.ok(appJsx.includes('flex-1 min-h-0 overflow-y-auto'), 'Main area must have flex-1 min-h-0 overflow-y-auto');
console.log('  [PASS] App.jsx layout cleanly separates fixed sidebar and scrollable main area.');

// 4. Verify Sidebar.jsx
console.log('4. Checking src/components/layout/Sidebar.jsx...');
const sidebarJsx = fs.readFileSync(path.join(notesDir, 'src/components/layout/Sidebar.jsx'), 'utf8');
assert.ok(sidebarJsx.includes('h-full h-[100dvh] max-h-screen overflow-hidden'), 'Sidebar must be h-full h-[100dvh] overflow-hidden');
assert.ok(sidebarJsx.includes('mb-8 px-2 cursor-pointer shrink-0'), 'Brand logo must be shrink-0');
assert.ok(sidebarJsx.includes('flex-1 min-h-0 space-y-1.5 overflow-y-auto'), 'Nav list must be flex-1 min-h-0 overflow-y-auto');
assert.ok(sidebarJsx.includes('pt-2 pb-3 shrink-0'), 'Smart reminders button must be shrink-0');
assert.ok(sidebarJsx.includes('pt-4 border-t border-sand-200/70 shrink-0 mt-auto'), 'Profile card must be shrink-0 mt-auto');
console.log('  [PASS] Sidebar.jsx anchors brand, reminders, and profile card firmly in place.');

// 5. Verify Header.jsx
console.log('5. Checking src/components/layout/Header.jsx...');
const headerJsx = fs.readFileSync(path.join(notesDir, 'src/components/layout/Header.jsx'), 'utf8');
assert.ok(headerJsx.includes('shrink-0 z-30 bg-canvas/90'), 'Header element must have shrink-0');
console.log('  [PASS] Header.jsx is fixed to top with shrink-0.');

console.log('\n--- ALL FIXED SIDEBAR & SCROLLING TESTS PASSED (100%) ---');
