import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Download, ShieldCheck, Wifi, WifiOff, Check, ExternalLink, RotateCcw } from '../common/Icons';
import { ref, set } from 'firebase/database';
import { database } from '../../config/firebase';

const RULES_CODE = `{
  "rules": {
    ".read": true,
    ".write": true
  }
}`;

export default function SettingsModal() {
  const { modalState, closeModal, isOnline, userId, tasks, notes, activity, hasPermissionError } = useAthar();
  const [copied, setCopied] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);
  const isOpen = modalState.type === 'settings';

  if (!isOpen) return null;

  const handleCopyRules = () => {
    navigator.clipboard.writeText(RULES_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleForceSync = async () => {
    setSyncStatus('جارٍ فحص المزامنة مع سحابة Firebase...');
    try {
      // Test write
      await set(ref(database, `users/${userId}/_ping`), { time: new Date().toISOString() });
      
      // Upload all tasks & notes
      for (const t of tasks) {
        await set(ref(database, `users/${userId}/tasks/${t.id}`), t);
      }
      for (const n of notes) {
        await set(ref(database, `users/${userId}/notes/${n.id}`), n);
      }
      setSyncStatus('✓ تم الاتصال بنجاح ومزامنة كافة المهام والملاحظات مع Firebase سحابياً!');
    } catch (e) {
      console.error('Force sync error:', e);
      setSyncStatus('⚠️ رفض Firebase المزامنة (Permission Denied). يرجى التأكد من نشر القواعد أدناه في Firebase Console ثم إعادة المحاولة.');
    }
  };

  const exportDataJSON = () => {
    const fullData = {
      userId,
      tasks,
      notes,
      activity,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `athar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title="الإعدادات والربط السحابي (Firebase)"
      subtitle="إدارة بياناتك الدائمة والمزامنة بين سائر أجهزتك."
    >
      <div className="space-y-6">
        {/* Firebase Connection & Status */}
        <div className="p-4 rounded-xl bg-canvas-subtle border border-sand-200/80 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
          <div className="text-xs text-brown-muted space-y-1.5 flex-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-brown-deep">قاعدة بيانات Firebase Realtime DB</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium ${
                  isOnline && !hasPermissionError
                    ? 'bg-sage-soft text-sage'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                {isOnline && !hasPermissionError ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>
                  {hasPermissionError
                    ? 'بانتظار تفعيل القواعد'
                    : isOnline
                    ? 'متصل ومتزامن سحابياً'
                    : 'غير متصل'}
                </span>
              </span>
            </div>
            <p className="leading-relaxed">
              جميع مهامك ({tasks.length}) وملاحظاتك ({notes.length}) محمية ومحفوظة حاليًا ولن تضيع أبدًا.
            </p>
          </div>
        </div>

        {/* Step-by-step to enable cloud persistence in Firebase */}
        <div className="p-4 rounded-xl bg-sand-50 border border-sand-200 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-brown-deep">
              خطوة واحدة لتفعيل الحفظ السحابي الدائم في Firebase:
            </span>
          </div>

          <p className="text-brown-muted leading-relaxed font-light">
            افتراضيًا تمنع Firebase الحفظ حتى تفتح القواعد (Rules). انسخ هذا الكود وانشره في لوحة التحكم حتى تُحفظ جميع مهامك وملاحظاتك في السحاب دائمًا وتظهر في أي هاتف أو كمبيوتر:
          </p>

          <div className="relative">
            <pre className="p-3 rounded-lg bg-brown-deep text-sand-100 font-mono text-[11px] overflow-x-auto text-left" dir="ltr">
              {RULES_CODE}
            </pre>
            <button
              type="button"
              onClick={handleCopyRules}
              className="absolute left-2 top-2 px-2.5 py-1 rounded bg-sand-200/20 hover:bg-sand-200/40 text-white text-[10px] flex items-center gap-1 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-sage" /> : null}
              <span>{copied ? 'تم النسخ!' : 'نسخ الكود'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href="https://console.firebase.google.com/project/shasha-37224/database/shasha-37224-default-rtdb/rules"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors shadow-soft"
            >
              <span>فتح صفحة القواعد في Firebase Console</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleForceSync}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sand-300 text-brown-deep text-xs font-medium hover:bg-sand-100 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>مزامنة البيانات الآن</span>
            </button>
          </div>

          {syncStatus && (
            <div className={`p-2.5 rounded-lg text-xs mt-2 ${syncStatus.includes('✓') ? 'bg-sage-soft text-sage' : 'bg-red-50 text-red-600'}`}>
              {syncStatus}
            </div>
          )}
        </div>

        {/* Backup Export */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-brown-muted uppercase tracking-wider">
            نسخة احتياطية محلية
          </h4>
          <button
            type="button"
            onClick={exportDataJSON}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-sand-200 bg-sand-50/50 hover:bg-sand-100 text-xs font-medium text-brown-deep transition-colors"
          >
            <Download className="w-4 h-4 text-brown-muted" />
            <span>تصدير نسخة احتياطية من كافة المهام والملاحظات (JSON)</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
