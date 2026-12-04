import { AlignmentType, Document, Packer, Paragraph, TextRun } from 'docx';
import { classifySoVanLine } from './so-van-placeholders';

const FONT_NAME = 'Times New Roman';
const COLOR_RED = '9E2A2B';
const COLOR_GOLD = '8B5E1A';
const COLOR_TEXT = '111111';

export async function exportSoVanDocx(title: string, resolvedLines: string[]) {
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

    const isRed =
      kind === 'topHeader' ||
      kind === 'topHeaderDuy' ||
      kind === 'closingStart' ||
      kind === 'closing';

    const isGold = kind === 'centeredGroupHeading';

    const color = isRed ? COLOR_RED : isGold ? COLOR_GOLD : COLOR_TEXT;
    const bold = isRed || isGold;

    return new Paragraph({
      alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
      indent: kind === 'deityList' ? { left: 600 } : undefined,
      spacing: {
        before: topSpace ? 160 : 40,
        after: kind === 'topHeaderDuy' ? 120 : 60,
        line: 320,
      },
      children: [
        new TextRun({
          text: trimmed,
          font: FONT_NAME,
          size: 26, // 13pt
          bold,
          color,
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
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 1020,
              right: 1134,
              bottom: 1020,
              left: 1134,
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
