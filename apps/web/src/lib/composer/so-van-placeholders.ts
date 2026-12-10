export type DefaultFieldKey = 'namDao' | 'namCanChi' | 'tinh' | 'xaPhuong' | 'thanhThat';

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
  'xaPhuong',
  'thanhThat',
];

const PLACEHOLDER_REGEX = /[….]{3,}/g;

function inferSlotMeta(
  before: string,
  after: string,
  slotNumber: number,
): { label: string; placeholder: string; defaultKey?: DefaultFieldKey } {
  const b = before.trim();
  const a = after.trim();

  if (/Đệ\s*Nhứt\s*Bá$/i.test(b) && /^Niên/i.test(a)) {
    return {
      label: 'Năm Đạo (Đệ Nhứt Bá ... Niên)',
      placeholder: 'Ví dụ: Nhị',
      defaultKey: 'namDao',
    };
  }
  if (/Thiên\s*vận\s*:?$/i.test(b) && /^niên/i.test(a)) {
    return {
      label: 'Năm Can Chi',
      placeholder: 'Ví dụ: Bính Ngọ',
      defaultKey: 'namCanChi',
    };
  }
  if (/^(Ngọat|ngoạt|tháng)/i.test(a)) {
    return { label: 'Tháng Âm lịch', placeholder: 'Ví dụ: Thập nhứt / Chánh' };
  }
  if (/Kim\s*vì\s*thời\s*tế\s*:?$/i.test(b) && /^nhựt/i.test(a)) {
    return { label: 'Kỳ cúng (Sóc / Vọng)', placeholder: 'Ví dụ: Sóc / Vọng' };
  }
  if (/^(nhựt|Nhựt|ngày)/i.test(a)) {
    return { label: 'Ngày Âm lịch', placeholder: 'Ví dụ: Sơ nhứt / Thập ngũ' };
  }
  if (/^(thời|Thời)/i.test(a)) {
    return { label: 'Giờ cúng (Thời)', placeholder: 'Ví dụ: Tý / Ngọ' };
  }
  if (/^Tỉnh/i.test(a)) {
    return {
      label: 'Tỉnh / Thành phố',
      placeholder: 'Ví dụ: Vĩnh Long',
      defaultKey: 'tinh',
    };
  }
  if (/^(Xã\/Phường|Xã|Phường|Huyện|Quận)/i.test(a)) {
    return {
      label: 'Xã / Phường',
      placeholder: 'Ví dụ: Hưng Mỹ',
      defaultKey: 'xaPhuong',
    };
  }
  if (/^Thánh\s*Thất/i.test(a) || /Cư\s*trụ$/i.test(b)) {
    return {
      label: 'Tên Thánh Thất / Cơ sở',
      placeholder: 'Ví dụ: Hưng Mỹ',
      defaultKey: 'thanhThat',
    };
  }
  if (/thọ\s*Thiên\s*ân\s*:?$/i.test(b)) {
    return {
      label: 'Thánh danh / Chức sắc chứng đàn',
      placeholder: 'Nhập Thánh danh hoặc chức sắc',
    };
  }
  if (/(chơn\s*linh|Chơn\s*Linh|Chính\s*tiến|tín\s*chủ|đệ\s*tử|tên|họ\s*tên)\s*:?$/i.test(b)) {
    return { label: 'Họ tên / Thánh danh', placeholder: 'Nhập họ tên' };
  }
  if (/^(tuổi|nhuận|niên)/i.test(a)) {
    return { label: 'Tuổi / Số năm', placeholder: 'Nhập số tuổi' };
  }

  const tailWords = b.split(/\s+/).slice(-4).join(' ');
  const headWords = a.split(/\s+/).slice(0, 3).join(' ');
  const contextHint = [tailWords, '…', headWords].filter(Boolean).join(' ');

  return {
    label: contextHint ? `Chỗ điền #${slotNumber} (${contextHint})` : `Chỗ điền #${slotNumber}`,
    placeholder: 'Nhập nội dung cần điền',
  };
}

export function extractSoVanSlots(lines: string[]): SoVanPlaceholderSlot[] {
  const slots: SoVanPlaceholderSlot[] = [];
  let counter = 0;

  lines.forEach((line, lineIdx) => {
    PLACEHOLDER_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = PLACEHOLDER_REGEX.exec(line)) !== null) {
      counter++;
      const rawDots = match[0];
      const before = line.slice(Math.max(0, match.index - 45), match.index);
      const after = line.slice(match.index + rawDots.length, match.index + rawDots.length + 35);
      const meta = inferSlotMeta(before, after, counter);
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

export type LineSegment =
  | { type: 'text'; text: string }
  | { type: 'slot'; slotId: string; rawDots: string; value: string };

export function splitLineIntoSegments(
  line: string,
  lineIdx: number,
  values: Record<string, string>,
): LineSegment[] {
  const segments: LineSegment[] = [];
  PLACEHOLDER_REGEX.lastIndex = 0;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = PLACEHOLDER_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: line.slice(lastIndex, match.index) });
    }
    const slotId = `slot-${lineIdx}-${match.index}`;
    segments.push({
      type: 'slot',
      slotId,
      rawDots: match[0],
      value: values[slotId]?.trim() ?? '',
    });
    lastIndex = match.index + match[0].length;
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
      .map((seg) => (seg.type === 'text' ? seg.text : seg.value || seg.rawDots))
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
