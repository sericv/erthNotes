import React, { useState } from 'react';
import Modal from './Modal';
import { useAthar } from '../../context/AtharContext';
import { Check, Copy, ShieldCheck, Sparkles, AlertCircle, ExternalLink, ChevronDown, CheckCircle2 } from './Icons';

export default function ClaudeConnectModal() {
  const { modalState, closeModal, userId } = useAthar();
  const isOpen = modalState.type === 'claude';

  const [copied, setCopied] = useState(false);
  const [showDesktop, setShowDesktop] = useState(false);

  // Persistent connection status for this user
  const storageKey = `athar_claude_connected_${userId || 'guest'}`;
  const [isConnected, setIsConnected] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });
  const [toastMessage, setToastMessage] = useState(null);

  if (!isOpen) return null;

  const mcpServerUrl = 'https://athar-mcp-server.2falilh2.workers.dev/mcp';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(mcpServerUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    try {
      localStorage.setItem(storageKey, 'false');
    } catch (e) {
      console.warn(e);
    }
    setToastMessage('تم إلغاء الربط مع مساعد Claude بنجاح.');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleMarkConnected = () => {
    setIsConnected(true);
    try {
      localStorage.setItem(storageKey, 'true');
    } catch (e) {
      console.warn(e);
    }
    setToastMessage('تم تأكيد حالة الاتصال بنجاح.');
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title="طريقة ربط مساعد Claude الذكي"
      subtitle="اتبع هذه الخطوات البسيطة لإدارة مهامك وملاحظاتك مباشرة عبر محادثة Claude."
      maxWidth="max-w-lg"
    >
      <div className="space-y-5 text-xs" dir="rtl">
        {/* Status Toast */}
        {toastMessage && (
          <div className="p-3 rounded-xl bg-sand-800 text-white flex items-center gap-2 shadow-editorial animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
            <span className="font-medium text-xs">{toastMessage}</span>
          </div>
        )}

        {/* Connection Status Card */}
        <div className="p-4 rounded-xl bg-canvas-subtle border border-sand-200/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-medium text-brown-deep text-sm flex items-center gap-2">
                <span>حالة الاتصال:</span>
                {isConnected ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sage-soft text-sage border border-sage/20">
                    <span className="w-2 h-2 rounded-full bg-sage animate-pulse" />
                    <span>متصل</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sand-200/70 text-brown-muted">
                    <span className="w-2 h-2 rounded-full bg-sand-400" />
                    <span>غير متصل</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-brown-muted mt-0.5 font-light">
                {isConnected
                  ? 'حسابك في سير متصل حالياً بمساعد Claude الذكي.'
                  : 'لم يتم ربط حسابك بعد. اتبع الخطوات أدناه للربط.'}
              </p>
            </div>
          </div>

          <div>
            {isConnected ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium transition-colors"
              >
                إلغاء الربط
              </button>
            ) : (
              <button
                type="button"
                onClick={handleMarkConnected}
                className="px-3 py-1.5 rounded-lg border border-sand-200 bg-sand-50 hover:bg-sand-100 text-brown-deep text-xs font-medium transition-colors"
                title="تأكيد اكتمال خطوات الربط بنجاح"
              >
                تم الربط
              </button>
            )}
          </div>
        </div>

        {/* 1. MCP Server Link Box */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-brown-deep">
            رابط خادم سير (MCP Server URL)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={mcpServerUrl}
              dir="ltr"
              className="flex-1 px-3 py-2 rounded-xl border border-sand-200 bg-white font-mono text-xs text-brown-deep select-all focus:outline-none"
            />
            <button
              type="button"
              onClick={copyToClipboard}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-medium flex items-center gap-1.5 transition-all shadow-soft shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
            </button>
          </div>
        </div>

        {/* 2. Connection Steps */}
        <div className="p-4 rounded-xl bg-canvas-subtle border border-sand-200/90 space-y-3">
          <h4 className="font-medium text-brown-deep text-xs">
            خطوات الربط داخل Claude:
          </h4>
          <ol className="space-y-2 text-xs text-brown-deep/85 leading-relaxed pr-1 font-light">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-sand-200 text-brown-deep text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>افتح <strong>Claude</strong> (على المتصفح أو التطبيق).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-sand-200 text-brown-deep text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>ادخل إلى <strong>Settings</strong> ثم اختر <strong>Connectors</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-sand-200 text-brown-deep text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>اختر <strong>Add custom connector</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-sand-200 text-brown-deep text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                4
              </span>
              <span>الصق <strong>رابط خادم سير</strong> المنسوخ أعلاه.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-sand-200 text-brown-deep text-[11px] font-medium flex items-center justify-center shrink-0 mt-0.5">
                5
              </span>
              <span>أكمل عملية التفويض وتسجيل الدخول بحسابك في سير.</span>
            </li>
          </ol>
        </div>

        {/* Security & Privacy Assurance */}
        <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200/80 flex items-start gap-2.5 text-[11px] text-brown-muted">
          <ShieldCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" />
          <p className="leading-relaxed font-light">
            التفويض محصور بحسابك الشخصي فقط. لا يمكن للمساعد الذكي الوصول لأي بيانات خاصة بمستخدمين آخرين، ويمكنك إلغاء الربط في أي وقت.
          </p>
        </div>

        {/* Advanced: Optional Hidden section for Claude Desktop */}
        <div className="pt-1 border-t border-sand-100">
          <button
            type="button"
            onClick={() => setShowDesktop(!showDesktop)}
            className="w-full flex items-center justify-between text-[11px] text-brown-muted hover:text-brown-deep py-1"
          >
            <span>إعدادات متقدمة لتطبيق Claude Desktop (اختياري)</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDesktop ? 'rotate-180' : ''}`} />
          </button>

          {showDesktop && (
            <div className="mt-2.5 p-3 rounded-xl bg-canvas-subtle border border-sand-200 space-y-2 text-[11px] animate-fade-in font-light">
              <p className="text-brown-muted leading-relaxed">
                لمستخدمي تطبيق سطح المكتب (Desktop App)، يمكن إضافة خادم سير بالرابط نفسه عبر ملف الإعدادات:
              </p>
              <code className="block p-2 rounded-lg bg-white border border-sand-200 text-[10px] font-mono text-brown-deep text-left" dir="ltr">
                %APPDATA%\Claude\claude_desktop_config.json
              </code>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
