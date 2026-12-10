export type DefaultFieldKey =
  | 'namDao'
  | 'namCanChi'
  | 'tinh'
  | 'tinhUnit'
  | 'xaPhuong'
  | 'xaUnit'
  | 'thanhThat';

export interface SoVanPlaceholderSlot {
  id: string;
  lineIdx: number;
  label: string;
  placeholder: string;
  rawDots: string;
  defaultKey?: DefaultFieldKey;
}

export type SoVanLineKind =
  | 'topHeader'
  | 'topHeaderDuy'
  | 'centeredSacred'
  | 'centeredGroupHeading'
  | 'closing'
  | 'closingStart'
  | 'deityList'
  | 'body';

export const DEFAULT_FIELD_KEYS: DefaultFieldKey[] = [
  'namDao',
  'namCanChi',
  'tinh',
  'tinhUnit',
  'xaPhuong',
  'xaUnit',
  'thanhThat',
];

const PLACEHOLDER_REGEX = /[….]{3,}/g;
const CHOICE_REGEX = /(Tỉnh\/Thành Phố|Xã\/Phường)/g;

const HAN_VIET_MONTHS: Record<number, string> = {
  1: 'Chánh',
  2: 'Nhị',
  3: 'Tam',
  4: 'Tứ',
  5: 'Ngũ',
  6: 'Lục',
  7: 'Thất',
  8: 'Bát',
  9: 'Cửu',
  10: 'Thập',
  11: 'Thập nhứt',
  12: 'Chạp',
};

function toHanVietDay(day: number): string {
  const units = ['', 'nhứt', 'nhị', 'tam', 'tứ', 'ngũ', 'lục', 'thất', 'bát', 'cửu'];
  if (day <= 10) return day === 10 ? 'Thập' : `Sơ ${units[day]}`;
  if (day < 20) return `Thập ${units[day - 10]}`;
  if (day === 20) return 'Nhị thập';
  if (day < 30) return `Nhị thập ${units[day - 20]}`;
  return 'Tam thập';
}

function parseTitleDateHint(title?: string): {
  monthSample?: string;
  daySample?: string;
  timeSample?: string;
} {
  if (!title) return {};
  const dm = title.match(/(\d{1,2})\/(\d{1,2})\s*ÂL/i);
  const timeMatch = title.match(/\((?:Thời\s+)?(Tý|Ngọ|Dậu|Mẹo)\)/i);
  return {
    daySample: dm ? toHanVietDay(Number(dm[1])) : undefined,
    monthSample: dm ? HAN_VIET_MONTHS[Number(dm[2])] : undefined,
    timeSample: timeMatch ? timeMatch[1] : undefined,
  };
}

function inferSlotMeta(
  before: string,
  after: string,
  slotNumber: number,
  titleHint: { monthSample?: string; daySample?: string; timeSample?: string },
): { label: string; placeholder: string; defaultKey?: DefaultFieldKey } {
  const b = before.trim();
  const a = after.trim();

  if (/Đệ\s*Nhứt\s*Bá$/i.test(b) && /^Niên/i.test(a)) {
    return {
      label: 'Năm Đạo (Đệ Nhứt Bá ... Niên)',
      placeholder: 'Mẫu: Nhị',
      defaultKey: 'namDao',
    };
  }
  if (/Thiên\s*vận\s*:?$/i.test(b) && /^niên/i.test(a)) {
    return {
      label: 'Năm Can Chi',
      placeholder: 'Mẫu: Bính Ngọ',
      defaultKey: 'namCanChi',
    };
  }
  if (/^(Ngọat|ngoạt|tháng)/i.test(a)) {
    return {
      label: 'Tháng Âm lịch',
      placeholder: titleHint.monthSample ? `Mẫu: ${titleHint.monthSample}` : 'Mẫu: Thập nhứt / Chánh',
    };
  }
  if (/Kim\s*vì\s*thời\s*tế\s*:?$/i.test(b) && /^nhựt/i.test(a)) {
    return { label: 'Kỳ cúng (Sóc / Vọng)', placeholder: 'Mẫu: Sóc / Vọng' };
  }
  if (/^(nhựt|Nhựt|ngày)/i.test(a)) {
    return {
      label: 'Ngày Âm lịch',
      placeholder: titleHint.daySample ? `Mẫu: ${titleHint.daySample}` : 'Mẫu: Sơ nhứt / Thập ngũ',
    };
  }
  if (/^(thời|Thời)/i.test(a)) {
    return {
      label: 'Giờ cúng (Thời)',
      placeholder: titleHint.timeSample ? `Mẫu: ${titleHint.timeSample}` : 'Mẫu: Tý / Ngọ',
    };
  }
  if (/^Tỉnh/i.test(a)) {
    return {
      label: 'Tỉnh / Thành Phố',
      placeholder: '',
      defaultKey: 'tinh',
    };
  }
  if (/^(Xã\/Phường|Xã|Phường|Huyện|Quận)/i.test(a)) {
    return {
      label: 'Xã / Phường',
      placeholder: '',
      defaultKey: 'xaPhuong',
    };
  }
  if (/^Thánh\s*Thất/i.test(a) || /Cư\s*trụ$/i.test(b)) {
    return {
      label: 'Tên Thánh Thất / Cơ sở',
      placeholder: '',
      defaultKey: 'thanhThat',
    };
  }
  if (/thọ\s*Thiên\s*ân\s*:?$/i.test(b)) {
    return {
      label: 'Thánh danh / Chức sắc chứng đàn',
      placeholder: '',
    };
  }
  if (/(chơn\s*linh|Chơn\s*Linh|Chính\s*tiến|tín\s*chủ|đệ\s*tử|tên|họ\s*tên)\s*:?$/i.test(b)) {
    return { label: 'Họ tên / Thánh danh', placeholder: '' };
  }
  if (/^(tuổi|nhuận|niên)/i.test(a)) {
    return { label: 'Tuổi / Số năm', placeholder: 'Mẫu: 65' };
  }

  const tailWords = b.split(/\s+/).slice(-4).join(' ');
  const headWords = a.split(/\s+/).slice(0, 3).join(' ');
  const contextHint = [tailWords, '…', headWords].filter(Boolean).join(' ');

  return {
    label: contextHint ? `Chỗ điền #${slotNumber} (${contextHint})` : `Chỗ điền #${slotNumber}`,
    placeholder: '',
  };
}

export function extractSoVanSlots(lines: string[], title?: string): SoVanPlaceholderSlot[] {
  const slots: SoVanPlaceholderSlot[] = [];
  const titleHint = parseTitleDateHint(title);
  let counter = 0;

  lines.forEach((line, lineIdx) => {
    PLACEHOLDER_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = PLACEHOLDER_REGEX.exec(line)) !== null) {
      counter++;
      const rawDots = match[0];
      const before = line.slice(Math.max(0, match.index - 45), match.index);
      const after = line.slice(match.index + rawDots.length, match.index + rawDots.length + 35);
      const meta = inferSlotMeta(before, after, counter, titleHint);
      slots.push({
        id: `slot-${lineIdx}-${match.index}`,
        lineIdx,
        rawDots,
        ...meta,
      });
    }
  });

  return slots;
}

export interface SoVanChoiceSlot {
  id: string;
  defaultKey: DefaultFieldKey;
  options: [string, string];
}

export function extractSoVanChoices(lines: string[]): SoVanChoiceSlot[] {
  const choices: SoVanChoiceSlot[] = [];
  lines.forEach((line, lineIdx) => {
    CHOICE_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = CHOICE_REGEX.exec(line)) !== null) {
      const raw = match[0];
      if (raw === 'Tỉnh/Thành Phố') {
        choices.push({
          id: `choice-${lineIdx}-${match.index}`,
          defaultKey: 'tinhUnit',
          options: ['Tỉnh', 'Thành Phố'],
        });
      } else if (raw === 'Xã/Phường') {
        choices.push({
          id: `choice-${lineIdx}-${match.index}`,
          defaultKey: 'xaUnit',
          options: ['Xã', 'Phường'],
        });
      }
    }
  });
  return choices;
}

export type LineSegment =
  | { type: 'text'; text: string }
  | { type: 'slot'; slotId: string; rawDots: string; value: string }
  | { type: 'choice'; choiceId: string; options: [string, string]; value: string };

export function splitLineIntoSegments(
  line: string,
  lineIdx: number,
  values: Record<string, string>,
): LineSegment[] {
  const tokens: Array<
    | { index: number; end: number; kind: 'slot'; raw: string }
    | { index: number; end: number; kind: 'choice'; raw: string; options: [string, string] }
  > = [];

  PLACEHOLDER_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = PLACEHOLDER_REGEX.exec(line)) !== null) {
    tokens.push({
      index: match.index,
      end: match.index + match[0].length,
      kind: 'slot',
      raw: match[0],
    });
  }

  CHOICE_REGEX.lastIndex = 0;
  while ((match = CHOICE_REGEX.exec(line)) !== null) {
    const raw = match[0];
    const options: [string, string] =
      raw === 'Tỉnh/Thành Phố' ? ['Tỉnh', 'Thành Phố'] : ['Xã', 'Phường'];
    tokens.push({
      index: match.index,
      end: match.index + raw.length,
      kind: 'choice',
      raw,
      options,
    });
  }

  tokens.sort((a, b) => a.index - b.index);

  const segments: LineSegment[] = [];
  let lastIndex = 0;

  for (const tok of tokens) {
    if (tok.index < lastIndex) continue;
    if (tok.index > lastIndex) {
      segments.push({ type: 'text', text: line.slice(lastIndex, tok.index) });
    }
    if (tok.kind === 'slot') {
      const slotId = `slot-${lineIdx}-${tok.index}`;
      segments.push({
        type: 'slot',
        slotId,
        rawDots: tok.raw,
        value: values[slotId]?.trim() ?? '',
      });
    } else {
      const choiceId = `choice-${lineIdx}-${tok.index}`;
      segments.push({
        type: 'choice',
        choiceId,
        options: tok.options,
        value: values[choiceId] || tok.options[0],
      });
    }
    lastIndex = tok.end;
  }

  if (lastIndex < line.length) {
    segments.push({ type: 'text', text: line.slice(lastIndex) });
  }

  return segments;
}

export function resolveSoVanLines(lines: string[], values: Record<string, string>): string[] {
  return lines.map((line, lineIdx) => {
    const segments = splitLineIntoSegments(line, lineIdx, values);
    return segments
      .map((seg) => {
        if (seg.type === 'text') return seg.text;
        if (seg.type === 'choice') return seg.value;
        return seg.value || seg.rawDots;
      })
      .join('');
  });
}

export function classifySoVanLine(trimmed: string, idx: number): {
  kind: SoVanLineKind;
  topSpace: boolean;
} {
  const isTopHeader =
    idx < 5 &&
    /^(ĐẠI\s*ĐẠO|Đệ\s|TAM\s*GIÁO|THỜI\s*DUY|DUY$|VĂN\s*TẾ|BÀI\s*VĂN)/i.test(trimmed);
  if (isTopHeader) {
    const isDuy = /^(THỜI\s*DUY|DUY)$/i.test(trimmed);
    return { kind: isDuy ? 'topHeaderDuy' : 'topHeader', topSpace: isDuy };
  }

  const isCenteredSacred =
    /^(HUỲNH\s*KIM\s*KHUYẾT|Huyền\s*Khung\s*Cao|Viết\s*:?\s*Cao\s*Đài|Cao\s*Đài\s*Tiên\s*Ông|Diêu\s*Trì\s*Kim\s*Mẫu|TAM\s*TÔNG\s*CHƠN\s*GIÁO|TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|TƯ\s*TRỊ|PHỤC\s*VỌNG|PHỤC\s*NGUYỆN|NGƯỠNG\s*VỌNG|CẨN\s*THỈNH|TRÍ\s*(?:ĐIỆN|TẾ)|RẰNG\s*H[ỞỠ]I\s*ÔI|NHỚ\s*(?:TIÊN\s*)?LINH\s*XƯA|KHÁ\s*THƯƠNG\s*THAY|ÔI(?:\s*THÔI)?\s*!+|H[ỞỠ]I\s*ÔI\s*!+)/i.test(
      trimmed,
    );
  if (isCenteredSacred) {
    const isGroupHeading =
      /^(HUỲNH\s*KIM\s*KHUYẾT|TAM\s*TÔNG\s*CHƠN\s*GIÁO|TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|TƯ\s*TRỊ|PHỤC\s*VỌNG|PHỤC\s*NGUYỆN|NGƯỠNG\s*VỌNG|CẨN\s*THỈNH|TRÍ\s*(?:ĐIỆN|TẾ)|RẰNG\s*H[ỞỠ]I\s*ÔI|NHỚ\s*(?:TIÊN\s*)?LINH\s*XƯA|KHÁ\s*THƯƠNG\s*THAY|ÔI(?:\s*THÔI)?\s*!+|H[ỞỠ]I\s*ÔI\s*!+)/i.test(
        trimmed,
      );
    const isTopSpacing =
      /^(TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|TƯ\s*TRỊ|PHỤC\s*VỌNG|PHỤC\s*NGUYỆN|NGƯỠNG\s*VỌNG|CẨN\s*THỈNH|TRÍ\s*(?:ĐIỆN|TẾ)|RẰNG\s*H[ỞỠ]I\s*ÔI|NHỚ\s*(?:TIÊN\s*)?LINH\s*XƯA|KHÁ\s*THƯƠNG\s*THAY|ÔI(?:\s*THÔI)?\s*!+|H[ỞỠ]I\s*ÔI\s*!+)/i.test(
        trimmed,
      );
    return {
      kind: isGroupHeading ? 'centeredGroupHeading' : 'centeredSacred',
      topSpace: isTopSpacing,
    };
  }

  const isClosing =
    /^(THIỆT\s*TRIÊM|THƯỢNG\s*TẤU|CẨN\s*SỚ|DĨ\s*VĂN|PHỤNG\s*HÀNH)/i.test(trimmed);
  if (isClosing) {
    const isThietTriem = /^THIỆT\s*TRIÊM/i.test(trimmed);
    return { kind: isThietTriem ? 'closingStart' : 'closing', topSpace: isThietTriem };
  }

  const isDeityList =
    /^(Tây\s*Phương\s*Giáo\s*Chủ\s*Thích|Thái\s*Thượng|Khổng\s*Thánh|Thường\s*cư|Lý\s*Đại\s*Tiên|Hiệp\s*Thiên|Gia\s*Tô|Thái\s*Công|Đại\s*Đạo\s*Tam\s*Kỳ\s*Phổ\s*Độ\s*Lý|Tam\s*Châu|Chư\s*Phật)/i.test(
      trimmed,
    );
  if (isDeityList) {
    const isGroupStart = /^(Tây\s*Phương\s*Giáo\s*Chủ|Thường\s*cư)/i.test(trimmed);
    return { kind: 'deityList', topSpace: isGroupStart };
  }

  const isSectionStart = /^(Kim\s*vì|Thiên\s*Phong|Thiên\s*ân)/i.test(trimmed);
  return { kind: 'body', topSpace: isSectionStart };
}
