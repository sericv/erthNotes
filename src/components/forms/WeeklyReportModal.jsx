import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useAthar } from '../../context/AtharContext';
import { Calendar, AlertCircle, FileText } from '../common/Icons';
import { buildReportRows } from '../../utils/weeklyReportData';
import { generateWeeklyReportDocx } from '../../utils/weeklyReportDocx';

const DEPARTMENTS = ['التطوع – التقنية'];

export default function WeeklyReportModal({ isOpen, onClose }) {
  const { tasks, t, dir } = useAthar();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 6);
      setStartDate(weekAgo.toISOString().slice(0, 10));
      setEndDate(today.toISOString().slice(0, 10));
      setDepartment(DEPARTMENTS[0]);
      setError('');
      setInfo('');
      setIsGenerating(false);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    setError('');
    setInfo('');

    if (!startDate || !endDate) {
      setError(t('common.error'));
      return;
    }
    if (startDate > endDate) {
      setError(t('common.warning'));
      return;
    }

    try {
      setIsGenerating(true);
      const rows = buildReportRows(tasks, startDate, endDate);

      if (rows.length === 0) {
        setError(t('tasks.reportNoTasks'));
        setIsGenerating(false);
        return;
      }

      await generateWeeklyReportDocx({ startDate, endDate, department, tasks: rows });
      setInfo(t('tasks.reportSuccess'));
      setIsGenerating(false);
    } catch (e) {
      console.error('Weekly report generation failed:', e);
      setError(t('common.error'));
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('tasks.wordReportTitle')}
      subtitle={t('tasks.weeklyReportSubtitle')}
      maxWidth="max-w-lg"
    >
      <div dir={dir} className="space-y-4">
        {/* Date range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('tasks.startDate')}</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brown-deep mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('tasks.endDate')}</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-sm focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Department (configurable) */}
        <div>
          <label className="block text-xs font-medium text-brown-deep mb-1.5">
            {t('tasks.department')}
          </label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-sand-50/50 text-brown-deep text-sm focus:outline-none focus:border-accent"
          />
        </div>

        {/* Error / info messages */}
        {error && (
          <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {info && (
          <div className="flex items-start gap-2 text-xs text-sage bg-sage-soft border border-sage/30 rounded-xl px-3 py-2.5">
            <FileText className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 flex items-center justify-end gap-2 border-t border-sand-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="px-4 py-2 rounded-xl text-xs font-medium text-brown-muted hover:bg-sand-100 transition-colors disabled:opacity-50"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-medium bg-accent hover:bg-accent-hover text-white transition-all shadow-soft disabled:opacity-60"
          >
            <FileText className="w-4 h-4" />
            <span>{isGenerating ? t('common.loading') : t('tasks.generateReport')}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
