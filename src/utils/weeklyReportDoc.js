/**
 * Weekly Task Report → editable Microsoft Word document builder (pure).
 *
 * APPROACH (per the association's requirement): the EXACT supplied blank
 * template image is placed as a fixed, full-page background on every page
 * (unchanged — not cropped, recolored or redrawn), and the report title,
 * period, department and dynamic task table are overlaid ON TOP of it as real,
 * editable Word text and table cells.
 *
 * The background is a floating, page-anchored image inside the page header with
 * behindDocument: true, so it repeats on every page and the editable content
 * flows above it. Page margins are tuned to the blank area of the template so
 * the overlay never covers the logo, header info or decorative border.
 *
 * This module is pure: it takes image bytes as input and returns a docx
 * Document, so it runs identically in the browser and under Node tests.
 * Library: docx (https://docx.js.org).
 */
import {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  VerticalAlign,
  Header,
  ImageRun,
  TextDirection,
  ShadingType,
  convertMillimetersToTwip,
} from 'docx';

// ---- Brand palette taken from the template image (overlay text only) ----
const HEADER_BG = '7A5C2E'; // dark golden-brown table header
const WHITE = 'FFFFFF';
const BLACK = '000000';
const INK = '2F261E'; // body text (warm near-black)
const LABEL = '3D342C';

const FONT = 'Arial'; // Arabic-safe, present on Word everywhere

// A4 in EMU (914400 EMU per inch; A4 = 210 x 297 mm).
const A4_W_EMU = Math.round((210 / 25.4) * 914400); // 7560000
const A4_H_EMU = Math.round((297 / 25.4) * 914400); // 10692000

/** Arabic date like ٢٥ أكتوبر ٢٠٢٦ from a yyyy-mm-dd string. */
export function formatArabicDate(isoDate) {
  if (!isoDate) return '';
  try {
    const d = new Date(isoDate + 'T00:00:00');
    return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoDate;
  }
}

function rtlText(text, opts = {}) {
  return new TextRun({
    text,
    rightToLeft: true,
    font: FONT,
    size: opts.size || 22, // half-points → 11pt
    bold: opts.bold || false,
    color: opts.color || INK,
  });
}

function rtlPara(runs, opts = {}) {
  return new Paragraph({
    bidirectional: true,
    alignment: opts.alignment || AlignmentType.RIGHT,
    spacing: { after: opts.after != null ? opts.after : 120, line: 300 },
    children: Array.isArray(runs) ? runs : [runs],
  });
}

// ---------- Full-page background = the EXACT template image ----------
// Placed as a page-anchored floating image behind the document, inside the
// header so it repeats on every page. Dimensions = full A4, no stretch.
function buildBackgroundHeader(templateBytes) {
  return new Header({
    children: [
      new Paragraph({
        spacing: { after: 0, line: 240 },
        children: [
          new ImageRun({
            type: 'png',
            data: templateBytes,
            transformation: { width: 794, height: 1123 }, // A4 @ 96dpi (px), kept at page ratio
            floating: {
              horizontalPosition: { relative: 'page', offset: 0 },
              verticalPosition: { relative: 'page', offset: 0 },
              // explicit EMU extent so Word lays it exactly over the full page
              behindDocument: true,
              allowOverlap: true,
              lockAnchor: true,
            },
          }),
        ],
      }),
    ],
  });
}

// ---------- Task table ----------
const TH_BORDER = { style: BorderStyle.SINGLE, size: 4, color: BLACK };
const cellBorders = {
  top: TH_BORDER, bottom: TH_BORDER, left: TH_BORDER, right: TH_BORDER,
};

function headerCell(text, widthPct) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: cellBorders,
    verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: HEADER_BG, color: 'auto' },
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.CENTER,
        spacing: { after: 0, line: 276 },
        children: [new TextRun({ text, rightToLeft: true, font: FONT, size: 22, bold: true, color: WHITE })],
      }),
    ],
  });
}

function bodyCell(text, widthPct, align = AlignmentType.RIGHT) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: cellBorders,
    verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: WHITE, color: 'auto' },
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
    children: [
      new Paragraph({
        bidirectional: true,
        alignment: align,
        spacing: { after: 0, line: 288 },
        children: [new TextRun({ text: text || '', rightToLeft: true, font: FONT, size: 22, color: INK })],
      }),
    ],
  });
}

/** Arabic-Indic numerals for the task number column. */
function toArabicNumerals(n) {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).replace(/\d/g, (d) => map[+d]);
}

function buildTaskTable(tasks) {
  // RTL table: first TableCell renders on the RIGHT.
  // Order → [رقم المهمة (narrow, right)] [المهام الأسبوعية الرئيسية (wide)] [الملاحظات (left)]
  const WIDTH_NUM = 12;
  const WIDTH_MAIN = 58;
  const WIDTH_NOTES = 30;

  const headerRow = new TableRow({
    tableHeader: true, // repeats on every page
    children: [
      headerCell('رقم المهمة', WIDTH_NUM),
      headerCell('المهام الأسبوعية الرئيسية', WIDTH_MAIN),
      headerCell('الملاحظات', WIDTH_NOTES),
    ],
  });

  const bodyRows = tasks.map((t, i) =>
    new TableRow({
      cantSplit: true, // keep a row together across page breaks
      children: [
        bodyCell(toArabicNumerals(i + 1), WIDTH_NUM, AlignmentType.CENTER),
        bodyCell(t.main, WIDTH_MAIN, AlignmentType.RIGHT),
        bodyCell(t.notes, WIDTH_NOTES, AlignmentType.RIGHT),
      ],
    })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    visuallyRightToLeft: true, // critical: right-to-left column order
    columnWidths: [WIDTH_NUM, WIDTH_MAIN, WIDTH_NOTES],
    rows: [headerRow, ...bodyRows],
  });
}

/**
 * Builds the docx Document object. Image bytes are injected so this is testable
 * in Node (no bundler asset URLs / no fetch).
 *
 * @param {Object} p
 * @param {string} p.startDate  yyyy-mm-dd
 * @param {string} p.endDate    yyyy-mm-dd
 * @param {string} p.department
 * @param {Array<{main:string, notes:string}>} p.tasks
 * @param {Uint8Array} p.templateBytes  the EXACT blank template image
 */
export function buildReportDocument({ startDate, endDate, department, tasks, templateBytes }) {
  const titlePara = new Paragraph({
    bidirectional: true,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 0, after: 160, line: 320 },
    children: [
      new TextRun({ text: 'تقرير إنجاز المهام الأسبوعية', rightToLeft: true, font: FONT, size: 30, bold: true, color: HEADER_BG }),
    ],
  });

  const periodPara = rtlPara(
    [
      rtlText('الفترة من: ', { bold: true, color: LABEL }),
      rtlText(formatArabicDate(startDate), { color: INK }),
      rtlText('   إلى: ', { bold: true, color: LABEL }),
      rtlText(formatArabicDate(endDate), { color: INK }),
    ],
    { after: 80 }
  );

  const deptPara = rtlPara(
    [
      rtlText('القسم: ', { bold: true, color: LABEL }),
      rtlText(department || 'التطوع – التقنية', { color: INK }),
    ],
    { after: 120 }
  );

  const doneLabel = rtlPara(rtlText('المهام المنجزة:', { bold: true, color: LABEL, size: 24 }), { after: 120 });

  const children = [
    titlePara,
    periodPara,
    deptPara,
    doneLabel,
    buildTaskTable(tasks),
    rtlPara(
      rtlText(
        tasks.length === 0
          ? 'لا توجد مهام منجزة ضمن الفترة المحددة.'
          : `إجمالي المهام المنجزة: ${toArabicNumerals(tasks.length)}`,
        { color: LABEL, size: 20 }
      ),
      { alignment: AlignmentType.LEFT, after: 0 }
    ),
  ];

  return new Document({
    styles: {
      default: { document: { run: { font: FONT, size: 22, color: INK } } },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: convertMillimetersToTwip(210), height: convertMillimetersToTwip(297) }, // A4
            // Margins tuned to the blank area of the template image:
            //  - top clears the printed header band (logo + info)
            //  - left clears the decorative diamond column
            //  - right/bottom stay inside the decorative border
            margin: {
              top: convertMillimetersToTwip(44),
              bottom: convertMillimetersToTwip(24),
              left: convertMillimetersToTwip(24),
              right: convertMillimetersToTwip(16),
              header: 0,
              footer: convertMillimetersToTwip(10),
            },
          },
          textDirection: TextDirection.RIGHT_TO_LEFT_TOP_TO_BOTTOM,
        },
        headers: {
          default: buildBackgroundHeader(templateBytes),
        },
        children,
      },
    ],
  });
}

export function reportFileName(startDate, endDate) {
  return `تقرير_المهام_الأسبوعية_${startDate}_إلى_${endDate}.docx`;
}
