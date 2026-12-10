'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SO_VAN_ITEMS, SoVanGroup, SoVanItem } from '@/lib/data/so-van-data';
import {
  classifySoVanLine,
  DEFAULT_FIELD_KEYS,
  DefaultFieldKey,
  extractSoVanChoices,
  extractSoVanSlots,
  resolveSoVanLines,
  SoVanPlaceholderSlot,
  splitLineIntoSegments,
} from '@/lib/composer/so-van-placeholders';
import { exportSoVanDocx } from '@/lib/composer/export-docx';

const DEFAULTS_STORAGE_KEY = 'caodai_sovan_defaults_v1';

const FONT_SIZES = [
  { label: 'Nhỏ', textClass: 'text-sm leading-relaxed' },
  { label: 'Vừa', textClass: 'text-base leading-loose' },
  { label: 'Lớn', textClass: 'text-lg leading-loose' },
  { label: 'Rất lớn', textClass: 'text-xl leading-loose' },
];

const GROUP_LABELS: Record<SoVanGroup, string> = {
  THIEN_DAO: 'Sớ Văn Thiên Đạo',
  NHON_DAO_CAU: 'Nhơn Đạo — Cầu Nguyện',
  NHON_DAO_TE: 'Nhơn Đạo — Văn Tế',
  NHON_DAO_VAN: 'Nhơn Đạo — Văn Cúng',
};

function renderSoVanLines(
  lines: string[],
  values: Record<string, string>,
  onChangeValue: (slotId: string, val: string) => void,
  slotMap: Map<string, SoVanPlaceholderSlot>,
  textClass: string,
  readOnly = false,
) {
  return (
    <div className={`so-van-print-body space-y-1.5 font-serif text-heritage-wood ${textClass}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        const { kind, topSpace } = classifySoVanLine(trimmed, idx);
        const segments = splitLineIntoSegments(trimmed, idx, values);

        const content = segments.map((seg, sIdx) => {
          if (seg.type === 'text') {
            return <React.Fragment key={sIdx}>{seg.text}</React.Fragment>;
          }

          if (seg.type === 'choice') {
            if (readOnly) {
              return <span key={seg.choiceId}>{seg.value}</span>;
            }
            return (
              <React.Fragment key={seg.choiceId}>
                <select
                  value={seg.value}
                  onChange={(e) => onChangeValue(seg.choiceId, e.target.value)}
                  aria-label={`Chọn ${seg.options.join(' hoặc ')}`}
                  className="mx-0.5 inline-block cursor-pointer border-b border-dashed border-caodai-ochre/80 bg-caodai-ochreSubtle/35 px-1 py-0 font-serif text-inherit focus:border-solid focus:border-caodai-vermilion focus:bg-caodai-ochreSubtle/70 focus:outline-none print:hidden"
                >
                  {seg.options.map((opt) => (
                    <option key={opt} value={opt} className="bg-heritage-paper text-heritage-wood">
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="hidden print:inline">{seg.value}</span>
              </React.Fragment>
            );
          }

          if (readOnly) {
            return (
              <span key={seg.slotId}>
                {seg.value || seg.rawDots}
              </span>
            );
          }

          const meta = slotMap.get(seg.slotId);
          const placeholderText = meta?.placeholder ?? '';
          const minCh = Math.min(34, Math.max(9, Math.round(seg.rawDots.length * 0.8)));
          const placeholderCh = placeholderText
            ? Math.ceil(placeholderText.length * 0.85) + 2
            : 0;
          const widthCh = Math.max(minCh, placeholderCh, (values[seg.slotId]?.length ?? 0) + 2);

          return (
            <React.Fragment key={seg.slotId}>
              <input
                type="text"
                value={values[seg.slotId] ?? ''}
                onChange={(e) => onChangeValue(seg.slotId, e.target.value)}
                placeholder={placeholderText}
                title={meta?.label}
                aria-label={meta?.label ?? 'Chỗ điền'}
                style={{ width: `${widthCh}ch` }}
                className="mx-0.5 inline-block max-w-full border-b border-dashed border-caodai-ochre/80 bg-caodai-ochreSubtle/35 px-1.5 py-0 text-center font-serif text-inherit placeholder:text-[11px] placeholder:font-sans placeholder:text-heritage-muted/75 focus:border-solid focus:border-caodai-vermilion focus:bg-caodai-ochreSubtle/70 focus:outline-none print:hidden"
              />
              <span className="hidden print:inline">
                {seg.value || seg.rawDots}
              </span>
            </React.Fragment>
          );
        });

        if (kind === 'topHeader' || kind === 'topHeaderDuy') {
          return (
            <p
              key={idx}
              className={`text-center font-bold tracking-wide text-caodai-vermilion ${
                kind === 'topHeaderDuy' ? 'pt-3 pb-1' : ''
              }`}
            >
              {content}
            </p>
          );
        }

        if (kind === 'centeredSacred' || kind === 'centeredGroupHeading') {
          return (
            <p
              key={idx}
              className={`text-center ${
                kind === 'centeredGroupHeading'
                  ? 'font-bold uppercase tracking-wide text-caodai-ochre'
                  : ''
              } ${topSpace ? 'pt-3' : ''}`}
            >
              {content}
            </p>
          );
        }

        if (kind === 'closingStart' || kind === 'closing') {
          return (
            <p
              key={idx}
              className={`text-center font-bold uppercase tracking-wider text-caodai-vermilion ${
                kind === 'closingStart' ? 'pt-3' : 'pt-1'
              }`}
            >
              {content}
            </p>
          );
        }

        if (kind === 'deityList') {
          return (
            <p
              key={idx}
              className={`pl-4 leading-relaxed sm:pl-12 ${topSpace ? 'pt-1' : ''}`}
            >
              {content}
            </p>
          );
        }

        return (
          <p
            key={idx}
            className={`leading-relaxed print:[text-indent:1.25cm] ${topSpace ? 'pt-3' : ''}`}
          >
            {content}
          </p>
        );
      })}
    </div>
  );
}

export function SoVanDetail({ item }: { item: SoVanItem }) {
  const [fontSizeIdx, setFontSizeIdx] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [defaultsSaved, setDefaultsSaved] = useState<boolean>(false);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);

  const slots = useMemo(() => extractSoVanSlots(item.lines, item.title), [item.lines, item.title]);
  const choices = useMemo(() => extractSoVanChoices(item.lines), [item.lines]);
  const slotMap = useMemo(() => {
    const map = new Map<string, SoVanPlaceholderSlot>();
    for (const s of slots) map.set(s.id, s);
    return map;
  }, [slots]);

  const resolvedLines = useMemo(
    () => resolveSoVanLines(item.lines, values),
    [item.lines, values],
  );

  // Tải thông tin Thánh Thất mặc định từ localStorage nếu có
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(DEFAULTS_STORAGE_KEY);
      const saved: Partial<Record<DefaultFieldKey, string>> = raw ? JSON.parse(raw) : {};
      const initial: Record<string, string> = {};
      for (const slot of slots) {
        if (slot.defaultKey && saved[slot.defaultKey]) {
          initial[slot.id] = saved[slot.defaultKey] as string;
        }
      }
      for (const choice of choices) {
        if (saved[choice.defaultKey]) {
          initial[choice.id] = saved[choice.defaultKey] as string;
        }
      }
      setValues(initial);
    } catch {
      setValues({});
    }
  }, [item.id, slots, choices]);

  const currentIdx = SO_VAN_ITEMS.findIndex((i) => i.id === item.id);
  const prevItem = currentIdx > 0 ? SO_VAN_ITEMS[currentIdx - 1] : null;
  const nextItem =
    currentIdx >= 0 && currentIdx < SO_VAN_ITEMS.length - 1
      ? SO_VAN_ITEMS[currentIdx + 1]
      : null;

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen]);

  const handleChangeValue = (slotId: string, val: string) => {
    setValues((prev) => ({ ...prev, [slotId]: val }));
  };

  const handleCopy = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(resolvedLines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveDefaults = () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(DEFAULTS_STORAGE_KEY);
      const current: Partial<Record<DefaultFieldKey, string>> = raw ? JSON.parse(raw) : {};
      for (const slot of slots) {
        if (slot.defaultKey && DEFAULT_FIELD_KEYS.includes(slot.defaultKey)) {
          const val = values[slot.id]?.trim();
          if (val) {
            current[slot.defaultKey] = val;
          }
        }
      }
      for (const choice of choices) {
        const val = values[choice.id] || choice.options[0];
        current[choice.defaultKey] = val;
      }
      window.localStorage.setItem(DEFAULTS_STORAGE_KEY, JSON.stringify(current));
      setDefaultsSaved(true);
      setTimeout(() => setDefaultsSaved(false), 2200);
    } catch {
      // ignore storage errors
    }
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      await exportSoVanDocx(item.title, resolvedLines);
    } finally {
      setExportingDocx(false);
    }
  };

  const hasDefaultableSlots = slots.some((s) => Boolean(s.defaultKey));
  const hasAnyValue = Object.values(values).some((v) => v.trim().length > 0);

  return (
    <div className="space-y-6">
      <section className="so-van-print-sheet border border-heritage-border bg-heritage-paper p-5 sm:p-8 lg:p-12">
        {/* Thanh công cụ & Tiêu đề (ẩn khi in A4) */}
        <div className="border-b border-heritage-border pb-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/composer/so-van"
              className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-parchment px-3 py-1.5 text-xs font-bold text-heritage-wood transition-colors hover:border-caodai-vermilion hover:text-caodai-vermilion"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại danh sách Sớ</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hasDefaultableSlots && (
                <button
                  type="button"
                  onClick={handleSaveDefaults}
                  className="inline-flex items-center gap-1.5 border border-caodai-ochre bg-heritage-parchment px-3 py-1 text-xs font-semibold text-caodai-ochre transition-colors hover:bg-caodai-ochre hover:text-white"
                  title="Lưu Năm Đạo, Năm Can Chi, Tỉnh, Xã/Phường, Thánh Thất để tự điền cho các sớ khác"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>{defaultsSaved ? 'Đã lưu mặc định!' : 'Lưu mặc định Thánh Thất'}</span>
                </button>
              )}

              {hasAnyValue && (
                <button
                  type="button"
                  onClick={() => setValues({})}
                  className="inline-flex items-center gap-1 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-semibold text-heritage-muted hover:text-heritage-wood"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Xóa trắng</span>
                </button>
              )}

              <div className="flex items-center border border-heritage-border bg-heritage-paper">
                <button
                  type="button"
                  onClick={() => setFontSizeIdx((p) => Math.max(0, p - 1))}
                  disabled={fontSizeIdx === 0}
                  className="px-2 py-1 text-xs text-heritage-wood disabled:opacity-40"
                  title="Giảm cỡ chữ"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="border-x border-heritage-border px-2 py-1 text-xs font-medium text-heritage-muted">
                  {FONT_SIZES[fontSizeIdx]?.label}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFontSizeIdx((p) => Math.min(FONT_SIZES.length - 1, p + 1))
                  }
                  disabled={fontSizeIdx === FONT_SIZES.length - 1}
                  className="px-2 py-1 text-xs text-heritage-wood disabled:opacity-40"
                  title="Tăng cỡ chữ"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 border border-caodai-ochre bg-heritage-paper px-3 py-1 text-xs font-semibold text-caodai-ochre transition-colors hover:bg-caodai-ochre hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
              </button>

              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-parchment px-3 py-1 text-xs font-semibold text-heritage-wood transition-colors hover:border-caodai-ochre"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In A4</span>
              </button>

              <button
                type="button"
                onClick={handleExportDocx}
                disabled={exportingDocx}
                className="inline-flex items-center gap-1.5 border border-caodai-indigo bg-caodai-indigo/10 px-3 py-1 text-xs font-semibold text-caodai-indigo transition-colors hover:bg-caodai-indigo hover:text-white disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exportingDocx ? 'Đang xuất...' : 'Xuất Word'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 bg-caodai-vermilion px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-caodai-vermilion/90"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Toàn màn hình</span>
              </button>
            </div>
          </div>

          <div className="mt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
              <Sparkles className="h-3.5 w-3.5" />
              {GROUP_LABELS[item.group]} • {item.subGroup}
            </span>
            <h1 className="mt-1.5 font-serif text-2xl font-bold text-heritage-wood sm:text-3xl">
              {item.title}
            </h1>
            <p className="mt-1 text-xs italic text-heritage-muted">
              Nhấp trực tiếp vào các ô gạch chân trong lòng sớ để điền thông tin. Ô nào bỏ trống sẽ giữ nguyên dấu chấm khi in hoặc xuất Word.
            </p>
          </div>
        </div>

        {/* Nội dung sớ với ô điền trực tiếp ngay tại chỗ trống */}
        <div className="w-full py-8 print:py-0">
          {renderSoVanLines(
            item.lines,
            values,
            handleChangeValue,
            slotMap,
            FONT_SIZES[fontSizeIdx]?.textClass ?? 'text-base leading-loose',
          )}
        </div>

        {/* Điều hướng bài trước / sau (ẩn khi in A4) */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-heritage-border pt-5 sm:grid-cols-2 print:hidden">
          {prevItem ? (
            <Link
              href={`/composer/so-van/${prevItem.id}`}
              className="flex items-center gap-2.5 border border-heritage-border bg-heritage-parchment px-4 py-3 text-left transition-colors hover:border-caodai-ochre min-w-0"
            >
              <ChevronLeft className="h-5 w-5 shrink-0 text-caodai-ochre" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-heritage-muted">
                  Mẫu trước
                </span>
                <span className="block truncate font-serif text-sm font-bold text-heritage-wood">
                  {prevItem.title}
                </span>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-2.5 border border-heritage-border bg-heritage-parchment/50 px-4 py-3 opacity-40 min-w-0">
              <ChevronLeft className="h-5 w-5 shrink-0 text-caodai-ochre" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-heritage-muted">
                  Mẫu trước
                </span>
                <span className="block truncate font-serif text-sm font-bold text-heritage-wood">
                  Đầu danh sách
                </span>
              </div>
            </div>
          )}

          {nextItem ? (
            <Link
              href={`/composer/so-van/${nextItem.id}`}
              className="flex items-center justify-end gap-2.5 border border-caodai-ochreBorder bg-heritage-parchment px-4 py-3 text-right transition-colors hover:border-caodai-vermilion hover:bg-caodai-vermilion hover:text-white min-w-0"
            >
              <div className="min-w-0 flex-1 text-right">
                <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-80">
                  Mẫu tiếp theo
                </span>
                <span className="block truncate font-serif text-sm font-bold">
                  {nextItem.title}
                </span>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0" />
            </Link>
          ) : (
            <div className="flex items-center justify-end gap-2.5 border border-heritage-border bg-heritage-parchment/50 px-4 py-3 text-right opacity-40 min-w-0">
              <div className="min-w-0 flex-1 text-right">
                <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-80">
                  Mẫu tiếp theo
                </span>
                <span className="block truncate font-serif text-sm font-bold">
                  Cuối danh sách
                </span>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0" />
            </div>
          )}
        </div>
      </section>

      {/* Toàn màn hình */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Toàn màn hình: ${item.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-heritage-paper print:hidden"
        >
          <header className="flex items-center justify-between border-b border-heritage-border bg-heritage-parchment px-4 py-2.5 sm:px-6">
            <span className="truncate font-serif text-sm font-bold text-heritage-wood sm:text-base">
              {item.title}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-semibold text-caodai-ochre"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
              </button>
              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="inline-flex items-center gap-1 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-semibold text-heritage-wood"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In A4</span>
              </button>
              <button
                type="button"
                onClick={handleExportDocx}
                disabled={exportingDocx}
                className="inline-flex items-center gap-1 border border-caodai-indigo bg-heritage-paper px-2.5 py-1 text-xs font-semibold text-caodai-indigo"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Word</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-bold text-heritage-wood hover:border-caodai-vermilion hover:text-caodai-vermilion"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Thu gọn</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
            <article className="mx-auto w-full max-w-screen-2xl border border-heritage-border bg-heritage-paper p-6 sm:p-10 lg:p-14">
              <h1 className="border-b border-heritage-border pb-4 font-serif text-2xl font-bold text-heritage-wood sm:text-3xl">
                {item.title}
              </h1>
              <div className="py-5">
                {renderSoVanLines(
                  item.lines,
                  values,
                  handleChangeValue,
                  slotMap,
                  FONT_SIZES[fontSizeIdx]?.textClass ?? 'text-base leading-loose',
                )}
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
