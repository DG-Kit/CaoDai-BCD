import { AlignmentType, Document, Packer, Paragraph, TextRun } from 'docx';
import { classifySoVanLine } from './so-van-placeholders';

const FONT_NAME = 'Times New Roman';
const COLOR_BLACK = '000000';

export async function exportSoVanDocx(title: string, resolvedLines: string[]) {
  const estVisualLines = resolvedLines.reduce(
    (sum, line) => sum + Math.max(1, Math.ceil(line.trim().length / 76)),
    0,
  );

  // Tự động co giãn cỡ chữ & khoảng cách dòng để trải đều vừa 1 mặt giấy A4
  const fontSize = estVisualLines <= 28 ? 24 : estVisualLines <= 38 ? 22 : 20;
  const lineSpacing = estVisualLines <= 28 ? 300 : estVisualLines <= 38 ? 270 : 235;
  const baseAfter = estVisualLines <= 28 ? 95 : estVisualLines <= 38 ? 60 : 20;

  const paragraphs = resolvedLines.map((line, idx) => {
    const trimmed = line.trim();
    const { kind, topSpace } = classifySoVanLine(trimmed, idx);

    const isCentered =
      kind === 'topHeader' ||
      kind === 'topHeaderDuy' ||
      kind === 'centeredSacred' ||
      kind === 'centeredGroupHeading' ||
      kind === 'closingStart' ||
      kind === 'closing';

    const bold =
      kind === 'topHeader' ||
      kind === 'topHeaderDuy' ||
      kind === 'centeredGroupHeading' ||
      kind === 'closingStart' ||
      kind === 'closing';

    const indent =
      kind === 'deityList'
        ? { left: 1080 }
        : kind === 'body'
          ? { firstLine: 560 }
          : undefined;

    return new Paragraph({
      alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
      indent,
      spacing: {
        before: topSpace ? baseAfter + 40 : 0,
        after: kind === 'topHeaderDuy' ? baseAfter + 50 : baseAfter,
        line: lineSpacing,
      },
      children: [
        new TextRun({
          text: trimmed,
          font: FONT_NAME,
          size: fontSize,
          bold,
          color: COLOR_BLACK,
        }),
      ],
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width (210mm)
              height: 16838, // A4 height (297mm)
            },
            margin: {
              top: 680, // ~12mm
              right: 850, // ~15mm
              bottom: 680, // ~12mm
              left: 850, // ~15mm
            },
          },
        },
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName || 'so-van'}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
