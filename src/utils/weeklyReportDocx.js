/**
 * Browser entry point for the weekly Word report.
 *
 * Loads the EXACT supplied blank template image (unchanged) and hands its bytes
 * to the pure document builder, which places it as a fixed full-page background
 * and overlays the editable report content on top. Then packs the result and
 * triggers the .docx download.
 */
import { Packer } from 'docx';
import { saveAs } from 'file-saver';

import { buildReportDocument, reportFileName } from './weeklyReportDoc';
import templateUrl from '../assets/report/template.png';

export { formatArabicDate } from './weeklyReportDoc';

async function fetchBytes(url) {
  const res = await fetch(url);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function generateWeeklyReportDocx({ startDate, endDate, department, tasks }) {
  const templateBytes = await fetchBytes(templateUrl);
  const doc = buildReportDocument({ startDate, endDate, department, tasks, templateBytes });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, reportFileName(startDate, endDate));
}
