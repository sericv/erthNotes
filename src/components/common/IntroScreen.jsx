import React, { useState, useEffect } from 'react';
import { SaeerLogo } from './Icons';

/**
 * Saeer Tranquil Opening / Intro Screen
 * A serene, editorial entry experience reflecting the calm identity of Saeer.
 * Designed with pure CSS/SVG transitions, smooth typography reveal, and subtle micro-interactions.
 * Respects authentication state and session persistence so it never annoys on subsequent navigations.
 */
export default function IntroScreen({ authLoading, onFinished }) {
  const [stage, setStage] = useState('initial'); // 'initial' | 'revealed' | 'exiting' | 'done'

  useEffect(() => {
    // Check if intro was already displayed during this browser session
    const hasSeenIntro = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('athar_intro_seen');

    if (hasSeenIntro) {
      // If already seen in this session, skip the multi-second animation
      if (!authLoading) {
        setStage('done');
        if (onFinished) onFinished();
      }
      return;
    }

    // First visit in this session: gracefully sequence the serene intro
    // Stage 1: Reveal logo and title after a tiny breath (100ms)
    const t1 = setTimeout(() => {
      setStage('revealed');
    }, 120);

    // Stage 2: Wait for minimum tranquil reading duration (1300ms)
    const minTranquilDuration = 1350;
    const startTime = Date.now();

    const checkExit = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minTranquilDuration - elapsed);

      setTimeout(() => {
        setStage('exiting');
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('athar_intro_seen', 'true');
        }

        // Stage 3: Smooth fade-out duration (600ms)
        setTimeout(() => {
          setStage('done');
          if (onFinished) onFinished();
        }, 600);
      }, remaining);
    };

    if (!authLoading) {
      checkExit();
    }

    return () => {
      clearTimeout(t1);
    };
  }, [authLoading]);

  // When authLoading changes from true to false while in revealed stage
  useEffect(() => {
    const hasSeenIntro = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('athar_intro_seen');
    if (!authLoading && stage === 'revealed' && !hasSeenIntro) {
      const t = setTimeout(() => {
        setStage('exiting');
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('athar_intro_seen', 'true');
        }
        setTimeout(() => {
          setStage('done');
          if (onFinished) onFinished();
        }, 600);
      }, 1000);
      return () => clearTimeout(t);
    } else if (!authLoading && hasSeenIntro && stage !== 'done') {
      setStage('done');
      if (onFinished) onFinished();
    }
  }, [authLoading, stage]);

  if (stage === 'done') return null;

  const isRevealed = stage === 'revealed' || stage === 'exiting';
  const isExiting = stage === 'exiting';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#FAF8F5] select-none overflow-hidden transition-all duration-700 ease-out ${
        isExiting ? 'opacity-0 scale-[0.98] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      dir="rtl"
    >
      {/* Subtle ambient warm glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(163,104,78,0.06)_0%,_transparent_70%)] pointer-events-none" />

      {/* Main Brand Assembly */}
      <div className="relative flex flex-col items-center text-center max-w-sm mx-auto space-y-6">
        {/* Animated Concentric Saeer Logo */}
        <div className="relative flex items-center justify-center">
          {/* Subtle breathing ripple */}
          <div
            className={`absolute -inset-4 rounded-full bg-accent/5 blur-xl transition-all duration-1000 ${
              isRevealed ? 'scale-125 opacity-100' : 'scale-75 opacity-0'
            }`}
          />

          <div
            className={`relative transition-all duration-1000 ease-out transform ${
              isRevealed ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-2'
            }`}
          >
            <SaeerLogo className="w-16 h-16 sm:w-20 sm:h-20 text-accent transition-transform duration-1000" />
          </div>
        </div>

        {/* Typography Reveal */}
        <div className="space-y-2.5">
          {/* Brand Name */}
          <h1
            className={`font-display font-medium text-3xl sm:text-4xl text-brown-deep tracking-wider transition-all duration-1000 delay-150 transform ${
              isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            سير
          </h1>
          <span
            className={`block text-[11px] font-sans font-medium text-accent/80 tracking-[0.3em] uppercase transition-all duration-1000 delay-200 ${
              isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
            dir="ltr"
          >
            SAEER
          </span>

          {/* Minimal dividing hairline */}
          <div className="flex items-center justify-center">
            <span
              className={`h-[1px] bg-sand-300 transition-all duration-1000 delay-300 ${
                isRevealed ? 'w-16 opacity-100' : 'w-0 opacity-0'
              }`}
            />
          </div>

          {/* Tagline */}
          <p
            className={`text-xs sm:text-sm text-brown-muted font-light tracking-wide transition-all duration-1000 delay-400 transform ${
              isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            المساحة الهادئة للتدوين والإنجاز
          </p>
        </div>

        {/* Subtle breathing dots */}
        <div
          className={`flex items-center gap-1.5 pt-4 transition-all duration-700 delay-500 ${
            isRevealed ? 'opacity-70' : 'opacity-0'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent/60 animate-pulse" />
          <span className="w-1.5 h-1.5 rounded-full bg-accent/40 animate-pulse delay-150" />
          <span className="w-1.5 h-1.5 rounded-full bg-accent/20 animate-pulse delay-300" />
        </div>
      </div>
    </div>
  );
}
