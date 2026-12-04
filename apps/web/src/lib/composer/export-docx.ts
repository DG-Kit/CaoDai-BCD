import { AlignmentType, Document, Packer, Paragraph, TextRun } from 'docx';
import { classifySoVanLine } from './so-van-placeholders';

const FONT_NAME = 'Times New Roman';
const COLOR_BLACK = '000000';

export async function exportSoVanDocx(title: string, resolvedLines: string[]) {
  const isLongSo = resolvedLines.length > 32 || resolvedLines.join('').length > 1800;
  const fontSize = isLongSo ? 20 : 22; // 10pt cho sớ dài, 11pt cho sớ chuẩn để vừa 1 mặt A4
  const lineSpacing = isLongSo ? 230 : 250;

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

    return new Paragraph({
      alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
      indent: kind === 'deityList' ? { left: 480 } : undefined,
      spacing: {
        before: topSpace ? (isLongSo ? 60 : 90) : 0,
        after: kind === 'topHeaderDuy' ? 60 : isLongSo ? 15 : 25,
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
              top: 567, // 10mm
              right: 720, // ~12.7mm
              bottom: 567, // 10mm
              left: 720, // ~12.7mm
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
