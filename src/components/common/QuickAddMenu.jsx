import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, CheckSquare, FileText } from './Icons';
import { useAthar } from '../../context/AtharContext';

export default function QuickAddMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, openAbove: false });
  const { openModal, t, dir, isRTL } = useAthar();

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 230;
    const menuHeight = 150;
    const padding = 12;

    // Check vertical space
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openAbove = spaceBelow < menuHeight && spaceAbove > menuHeight;

    let top = openAbove ? rect.top - menuHeight - 8 : rect.bottom + 8;

    // In RTL, align right edge with button right edge; in LTR, align left edge with button left edge
    let left = isRTL ? rect.right - menuWidth : rect.left;
    if (left < padding) {
      left = padding;
    }
    if (left + menuWidth > window.innerWidth - padding) {
      left = window.innerWidth - menuWidth - padding;
    }

    setCoords({
      top: Math.round(top),
      left: Math.round(left),
      openAbove,
    });
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      const handleScrollOrResize = () => {
        updatePosition();
      };
      const handleOutsideClick = (e) => {
        if (
          menuRef.current &&
          !menuRef.current.contains(e.target) &&
          buttonRef.current &&
          !buttonRef.current.contains(e.target)
        ) {
          setIsOpen(false);
        }
      };

      window.addEventListener('resize', handleScrollOrResize);
      window.addEventListener('scroll', handleScrollOrResize, true);
      document.addEventListener('mousedown', handleOutsideClick);

      return () => {
        window.removeEventListener('resize', handleScrollOrResize);
        window.removeEventListener('scroll', handleScrollOrResize, true);
        document.removeEventListener('mousedown', handleOutsideClick);
      };
    }
  }, [isOpen]);

  const handleSelect = (type) => {
    setIsOpen(false);
    openModal(type);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
        }}
        className={`group relative inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-xs sm:text-sm tracking-wide transition-all duration-200 shadow-soft hover:shadow-soft-md ${
          isOpen
            ? 'bg-brown-deep text-white scale-[0.98]'
            : 'bg-accent hover:bg-accent-hover text-white'
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={t('header.quickAdd')}
      >
        <span className={`transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}>
          <Plus className="w-4 h-4 stroke-[2.2]" />
        </span>
        <span className="font-medium">{t('header.quickAdd')}</span>
      </button>

      {/* Portal to body so no overflow:hidden can clip it */}
      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: '230px',
              zIndex: 99999,
            }}
            className="rounded-sheet bg-canvas-elevated border border-sand-200/90 shadow-editorial p-1.5 animate-scale-in select-none"
            dir={dir}
          >
            <div className="px-3 py-2 border-b border-sand-100">
              <span className="text-[11px] font-medium text-brown-muted tracking-wide block">
                {t('header.quickAdd')}
              </span>
            </div>

            <div className="py-1 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleSelect('task')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-brown-deep hover:bg-sand-100 hover:text-accent transition-colors ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-sand-100 flex items-center justify-center text-brown-muted flex-shrink-0">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div className={`flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
                  <span className="font-medium">{t('tasks.newTask')}</span>
                  <span className="text-[10px] text-brown-muted font-light">
                    {t('tasks.columns.pending')}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('note')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-brown-deep hover:bg-sand-100 hover:text-accent transition-colors ${
                  isRTL ? 'text-right' : 'text-left'
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-sand-100 flex items-center justify-center text-brown-muted flex-shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className={`flex flex-col ${isRTL ? 'text-right' : 'text-left'}`}>
                  <span className="font-medium">{t('notes.newNote')}</span>
                  <span className="text-[10px] text-brown-muted font-light">
                    {t('notes.title')}
                  </span>
                </div>
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
