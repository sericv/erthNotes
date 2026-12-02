import React, { useState } from 'react';
import {
  SaeerLogo,
  CheckSquare,
  FileText,
  History,
  BarChart3,
  Sparkles,
  ArrowLeft,
  Feather,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Bookmark
} from '../common/Icons';
import AuthModal from '../auth/AuthModal';

export default function LandingView({ onAuthSuccess }) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="h-full h-[100dvh] overflow-y-auto bg-canvas text-brown-espresso selection:bg-accent-soft selection:text-accent font-sans antialiased flex flex-col justify-between" dir="rtl">
      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b border-sand-200/70 px-4 sm:px-8 py-4 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <SaeerLogo className="w-8 h-8 sm:w-9 sm:h-9 text-accent" />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display font-medium text-lg sm:text-xl text-brown-deep tracking-tight">
                  سير
                </span>
                <span className="text-[10px] sm:text-[11px] font-sans font-medium text-accent/80 tracking-[0.2em] uppercase" dir="ltr">
                  SAEER
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] text-brown-muted tracking-wider font-light block">
                المساحة الهادئة للتدوين والإنجاز
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-brown-deep hover:bg-sand-100 transition-colors"
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="px-4 sm:px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium transition-all shadow-soft"
            >
              ابدأ الآن
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 sm:px-8 pt-16 sm:pt-24 pb-16 max-w-4xl mx-auto text-center space-y-6 animate-fade-in">
          {/* Subtle Tag Ribbon */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sand-100 border border-sand-200/80 text-xs text-brown-muted">
            <Feather className="w-3.5 h-3.5 text-accent" />
            <span className="font-light">مساحة شخصية تحريرية، بلا ضجيج وبلا تشتيت</span>
          </div>

          {/* Main Title */}
          <h1 className="font-display font-medium text-3xl sm:text-5xl lg:text-6xl text-brown-deep tracking-tight leading-tight sm:leading-snug">
            كل فكرة تدونها اليوم،
            <br />
            <span className="text-accent font-semibold">ترسم سيرك الواضح نحو الغد.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-brown-muted max-w-2xl mx-auto leading-relaxed font-light pt-2">
            «سير» (Saeer) تطبيق شخصي مصمم بهدوء تام وأناقة مستوحاة من دفاتر اليوميات الفاخرة؛ يجمع خطواتك اليومية، أفكارك الصامتة، وخطك الزمني في مكان آمن وخاص بك وحدك.
          </p>

          {/* Call to Actions */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-all shadow-soft hover:shadow-soft-md"
            >
              <span>ابدأ رحلتك مجانًا</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-sand-200 bg-canvas-elevated hover:bg-sand-100 text-sm font-medium text-brown-deep transition-all shadow-soft"
            >
              <span>لديك حساب بالفعل؟ سجل الدخول</span>
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-brown-muted font-light">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span>خصوصية سحابية مستقلة لكل مستخدم</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-sage" />
              <span>خالٍ تماماً من الإعلانات والإيموجيات</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sand-500" />
              <span>مزامنة فورية وتحديثات لحظية</span>
            </span>
          </div>
        </section>

        {/* 3. Core Pillars / Features Section */}
        <section className="px-4 sm:px-8 py-16 bg-canvas-subtle/50 border-y border-sand-200/60">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <span className="text-xs uppercase tracking-widest text-brown-muted font-medium">
                أركان المساحة
              </span>
              <h2 className="font-display font-medium text-2xl sm:text-3xl text-brown-deep tracking-tight">
                أدوات مصممة لصفاء الذهن وجودة التفكير
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Feature 1: Tasks */}
              <div className="p-6 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sand-100 flex items-center justify-center text-brown-deep">
                  <CheckSquare className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-display font-medium text-base text-brown-deep">
                  المهام والخطوات
                </h3>
                <p className="text-xs text-brown-muted leading-relaxed font-light">
                  تنظيم هادئ وواضح لكافة خطواتك، مع تصنيف المواعيد والأولويات دون الشعور بالضغط أو التراكم.
                </p>
              </div>

              {/* Feature 2: Notes */}
              <div className="p-6 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sand-100 flex items-center justify-center text-brown-deep">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-display font-medium text-base text-brown-deep">
                  دفتر الملاحظات
                </h3>
                <p className="text-xs text-brown-muted leading-relaxed font-light">
                  مساحة نقية لتدوين الخواطر والقوائم والتأملات مع إمكانية التثبيت والتصنيف بأسلوب الورق الفاخر.
                </p>
              </div>

              {/* Feature 3: Timeline */}
              <div className="p-6 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sand-100 flex items-center justify-center text-brown-deep">
                  <History className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-display font-medium text-base text-brown-deep">
                  الخط الزمني
                </h3>
                <p className="text-xs text-brown-muted leading-relaxed font-light">
                  سجل حي يوثق كل مهمة أنجزتها بالتاريخ والوقت الفعلي، لترى مسارك يتراكم أمام عينيك بوضوح.
                </p>
              </div>

              {/* Feature 4: Insights */}
              <div className="p-6 rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-soft hover:shadow-soft-md transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-sand-100 flex items-center justify-center text-brown-deep">
                  <BarChart3 className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-display font-medium text-base text-brown-deep">
                  سيرُك وإحصاءاتك
                </h3>
                <p className="text-xs text-brown-muted leading-relaxed font-light">
                  تأملات أسبوعية هادئة ونظرة على إيقاع إنجازك وتوازنك بين العمل والتأمل دون أرقام مزعجة.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Philosophy & Warm Quote Section */}
        <section className="px-4 sm:px-8 py-20 max-w-3xl mx-auto text-center space-y-5">
          <div className="w-10 h-0.5 bg-accent/40 mx-auto" />
          <blockquote className="font-display font-normal text-xl sm:text-2xl text-brown-deep leading-relaxed">
            «في زحام الحياة اليومية، يحتاج المرء إلى ركنٍ ساكن يستعيد فيه صوته الداخلي، ويوثق ما يعنيه حقًا.»
          </blockquote>
          <p className="text-xs text-brown-muted font-light">
            — فلسفة سير
          </p>

          <div className="pt-6">
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brown-deep hover:bg-brown-espresso text-white text-xs sm:text-sm font-medium transition-all shadow-soft"
            >
              <span>انضم إلى سير الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      {/* 5. Minimal Footer */}
      <footer className="border-t border-sand-200/80 px-4 sm:px-8 py-8 bg-canvas text-xs text-brown-muted">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SaeerLogo className="w-5 h-5 text-accent" />
            <span className="font-display font-medium text-brown-deep">سير</span>
            <span className="text-[10px] font-sans text-accent/80 tracking-widest uppercase" dir="ltr">SAEER</span>
            <span className="text-sand-400">|</span>
            <span className="font-light">مساحتك الخاصة للتدوين والمهام</span>
          </div>

          <div className="flex items-center gap-4 font-light">
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="hover:text-brown-deep transition-colors"
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="hover:text-brown-deep transition-colors"
            >
              إنشاء حساب
            </button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onSuccess={onAuthSuccess}
      />
    </div>
  );
}
