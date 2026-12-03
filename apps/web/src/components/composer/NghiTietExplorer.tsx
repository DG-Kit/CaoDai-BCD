'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  ScrollText,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { NGHI_TIET_ITEMS, NghiTietGroup, NghiTietItem } from '@/lib/data/nghi-tiet-data';

const FONT_SIZES = [
  { label: 'Nhỏ', textClass: 'text-sm leading-relaxed' },
  { label: 'Vừa', textClass: 'text-base leading-relaxed' },
  { label: 'Lớn', textClass: 'text-lg leading-relaxed' },
  { label: 'Rất lớn', textClass: 'text-xl leading-loose' },
];

function renderNghiTietLines(lines: string[], textClass: string) {
  return (
    <div className={`space-y-2 font-serif text-heritage-ink dark:text-heritage-dark-ink ${textClass}`}>
      {lines.map((line, idx) => {
        // Bỏ qua dòng lặp lại tiêu đề đầu tiên nếu trùng với heading
        if (idx === 0 && /^(NGHI TIẾT|NGHI CÚNG|BẢNG XƯỚNG|LỄ THƯỢNG PHƯỚN)/i.test(line)) {
          return null;
        }

        // Bước xướng đánh số: "1./ ...", "48/ ..."
        const stepMatch = line.match(/^(\d+)\s*\.?\/\s*(.+)$/);
        if (stepMatch) {
          const [, num, body] = stepMatch;
          return (
            <div
              key={idx}
              className="flex items-start gap-3 border-b border-heritage-border/50 py-2 last:border-b-0 dark:border-heritage-dark-border/50"
            >
              <span className="mt-0.5 flex h-7 min-w-[2rem] shrink-0 items-center justify-center border border-heritage-border bg-heritage-parchment/70 px-1.5 font-sans text-xs font-bold text-caodai-vermilion dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-caodai-yellow">
                {num}
              </span>
              <span className="flex-1">{body}</span>
            </div>
          );
        }

        // Ghi chú
        if (/^(Ghi chú|Lưu ý|\*)/i.test(line)) {
          return (
            <div
              key={idx}
              className="my-2 border-l-2 border-caodai-ochre bg-heritage-parchment/50 px-3.5 py-2 text-sm italic text-heritage-wood dark:border-caodai-yellow dark:bg-heritage-dark-surface/50 dark:text-heritage-dark-ink/90"
            >
              {line}
            </div>
          );
        }

        // Tiêu đề phân đoạn in hoa (ví dụ: TRIÊU TỊCH, CÚNG CÁO MINH SANH, LỄ TIỄN BIỆT...)
        const isSectionHeader =
          line.length <= 70 &&
          line === line.toUpperCase() &&
          /[A-ZÀ-Ỹ]/.test(line);
        if (isSectionHeader) {
          return (
            <h4
              key={idx}
              className="mt-6 border-b border-caodai-ochre/40 pb-1.5 pt-2 font-serif text-base font-bold uppercase tracking-wide text-caodai-ochre dark:border-caodai-yellow/40 dark:text-caodai-yellow"
            >
              {line}
            </h4>
          );
        }

        return (
          <p key={idx} className="py-0.5 text-heritage-muted dark:text-heritage-dark-muted">
            {line}
          </p>
        );
      })}
    </div>
  );
}

export function NghiTietExplorer() {
  const [groupFilter, setGroupFilter] = useState<'ALL' | NghiTietGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(NGHI_TIET_ITEMS[0]!.id);
  const [fontSizeIdx, setFontSizeIdx] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NGHI_TIET_ITEMS.filter((item) => {
      if (groupFilter !== 'ALL' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.lines.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, searchQuery]);

  const activeItem: NghiTietItem | undefined = useMemo(
    () => filteredItems.find((i) => i.id === selectedId) ?? filteredItems[0],
    [filteredItems, selectedId],
  );

  const activeIdx = activeItem ? filteredItems.findIndex((i) => i.id === activeItem.id) : -1;
  const prevItem = activeIdx > 0 ? filteredItems[activeIdx - 1] : null;
  const nextItem =
    activeIdx >= 0 && activeIdx < filteredItems.length - 1 ? filteredItems[activeIdx + 1] : null;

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

  const danCungCount = useMemo(
    () => NGHI_TIET_ITEMS.filter((i) => i.group === 'DAN_CUNG').length,
    [],
  );
  const cungVongCount = useMemo(
    () => NGHI_TIET_ITEMS.filter((i) => i.group === 'CUNG_VONG').length,
    [],
  );

  return (
    <div className="space-y-6">
      {/* Thanh tìm kiếm & lọc nhóm */}
      <div className="border border-heritage-border bg-heritage-paper p-5 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-heritage-ink dark:text-heritage-dark-ink">
              Bảng Xướng Nghi Tiết Các Đàn Cúng
            </h2>
            <p className="mt-1 text-xs text-heritage-muted dark:text-heritage-dark-muted">
              Tổng hợp trình tự các câu xướng nghi tiết khi hành lễ Đại Đàn, Trung Đàn, Tây Thiên Điện, Thượng Phướn và các lễ Cúng Vong, Tuần Cửu.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-heritage-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên đàn cúng hoặc câu xướng..."
              className="w-full border border-heritage-border bg-heritage-parchment/40 py-2 pl-9 pr-8 text-sm text-heritage-ink placeholder:text-heritage-muted/70 focus:border-caodai-ochre focus:outline-none dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-ink"
                aria-label="Xóa từ khóa"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGroupFilter('ALL')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              groupFilter === 'ALL'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
            }`}
          >
            Tất cả ({NGHI_TIET_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('DAN_CUNG')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              groupFilter === 'DAN_CUNG'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
            }`}
          >
            Đàn Cúng & Thượng Phướn ({danCungCount})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('CUNG_VONG')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              groupFilter === 'CUNG_VONG'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
            }`}
          >
            Cúng Vong, Cửu Huyền & Tuần Tự ({cungVongCount})
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="border border-heritage-border bg-heritage-paper p-10 text-center dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
          <ScrollText className="mx-auto mb-3 h-8 w-8 text-caodai-ochre/60" />
          <p className="font-serif text-base font-semibold text-heritage-ink dark:text-heritage-dark-ink">
            Không tìm thấy nghi tiết phù hợp với &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Danh sách bên trái (Sticky trên Desktop) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-heritage-border bg-heritage-paper p-4 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
              <div className="mb-3 flex items-center gap-2 border-b border-heritage-border pb-2.5 dark:border-heritage-dark-border">
                <ListOrdered className="h-4 w-4 text-caodai-ochre dark:text-caodai-yellow" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-heritage-ink dark:text-heritage-dark-ink">
                  Danh Sách Đàn Cúng ({filteredItems.length})
                </h3>
              </div>

              <div className="max-h-[460px] lg:max-h-[calc(100vh-14rem)] space-y-1.5 overflow-y-auto pr-1">
                {filteredItems.map((item) => {
                  const isActive = activeItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full border px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'border-caodai-vermilion bg-heritage-parchment/80 dark:border-caodai-yellow dark:bg-heritage-dark-surface'
                          : 'border-heritage-border/70 bg-heritage-paper hover:border-caodai-ochre/70 hover:bg-heritage-parchment/40 dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:hover:bg-heritage-dark-surface/50'
                      }`}
                    >
                      <span
                        className={`block font-serif text-sm font-bold leading-snug ${
                          isActive
                            ? 'text-caodai-vermilion dark:text-caodai-yellow'
                            : 'text-heritage-ink dark:text-heritage-dark-ink'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 block line-clamp-1 text-xs text-heritage-muted dark:text-heritage-dark-muted">
                        {item.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Khung hiển thị nội dung Nghi tiết */}
          <section className="lg:col-span-8">
            {activeItem && (
              <div className="border border-heritage-border bg-heritage-paper p-5 sm:p-8 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-heritage-border pb-4 dark:border-heritage-dark-border">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre dark:text-caodai-yellow">
                      <Sparkles className="h-3.5 w-3.5" />
                      {activeItem.group === 'DAN_CUNG'
                        ? 'Nghi Tiết Đàn Cúng'
                        : 'Cúng Vong & Tuần Tự'}
                    </span>
                    <h3 className="mt-1.5 font-serif text-2xl font-bold text-heritage-ink dark:text-heritage-dark-ink">
                      {activeItem.title}
                    </h3>
                    <p className="mt-1 text-sm text-heritage-muted dark:text-heritage-dark-muted">
                      {activeItem.subtitle}
                    </p>
                  </div>

                  {/* Thanh điều chỉnh cỡ chữ & Toàn màn hình */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center border border-heritage-border bg-heritage-paper dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
                      <button
                        type="button"
                        onClick={() => setFontSizeIdx((p) => Math.max(0, p - 1))}
                        disabled={fontSizeIdx === 0}
                        className="px-2 py-1.5 text-xs text-heritage-ink disabled:opacity-40 dark:text-heritage-dark-ink"
                        title="Giảm cỡ chữ"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="border-x border-heritage-border px-2 py-1 text-xs font-medium text-heritage-muted dark:border-heritage-dark-border dark:text-heritage-dark-muted">
                        {FONT_SIZES[fontSizeIdx]?.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFontSizeIdx((p) => Math.min(FONT_SIZES.length - 1, p + 1))
                        }
                        disabled={fontSizeIdx === FONT_SIZES.length - 1}
                        className="px-2 py-1.5 text-xs text-heritage-ink disabled:opacity-40 dark:text-heritage-dark-ink"
                        title="Tăng cỡ chữ"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      className="inline-flex items-center gap-1.5 bg-caodai-vermilion px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-caodai-vermilion/90"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Toàn màn hình</span>
                    </button>
                  </div>
                </div>

                {/* Danh sách từng câu xướng */}
                <div className="py-5">
                  {renderNghiTietLines(
                    activeItem.lines,
                    FONT_SIZES[fontSizeIdx]?.textClass ?? 'text-base leading-relaxed',
                  )}
                </div>

                {/* Điều hướng bài trước / sau */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-heritage-border pt-5 sm:grid-cols-2 dark:border-heritage-dark-border">
                  <button
                    type="button"
                    disabled={!prevItem}
                    onClick={() => prevItem && setSelectedId(prevItem.id)}
                    className="flex items-center gap-2.5 border border-heritage-border bg-heritage-parchment/40 px-4 py-3 text-left transition-colors hover:border-caodai-ochre disabled:opacity-40 min-w-0 dark:border-heritage-dark-border dark:bg-heritage-dark-surface/40"
                  >
                    <ChevronLeft className="h-5 w-5 shrink-0 text-caodai-ochre dark:text-caodai-yellow" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-heritage-muted">
                        Bài trước
                      </span>
                      <span className="block truncate font-serif text-sm font-bold text-heritage-ink dark:text-heritage-dark-ink">
                        {prevItem ? prevItem.title : 'Đầu danh sách'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!nextItem}
                    onClick={() => nextItem && setSelectedId(nextItem.id)}
                    className="flex items-center justify-end gap-2.5 border border-caodai-ochre/70 bg-heritage-parchment/70 px-4 py-3 text-right transition-colors hover:border-caodai-vermilion hover:bg-caodai-vermilion hover:text-white disabled:border-heritage-border disabled:bg-heritage-parchment/40 disabled:opacity-40 min-w-0 dark:border-caodai-yellow/60 dark:bg-heritage-dark-surface/70"
                  >
                    <div className="min-w-0 flex-1 text-right">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-80">
                        Bài tiếp theo
                      </span>
                      <span className="block truncate font-serif text-sm font-bold">
                        {nextItem ? nextItem.title : 'Cuối danh sách'}
                      </span>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Chế độ Toàn Màn Hình để người xướng lễ dễ nhìn */}
      {isFullscreen && activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Toàn màn hình: ${activeItem.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-heritage-paper dark:bg-heritage-dark-paper"
        >
          <header className="flex items-center justify-between border-b border-heritage-border bg-heritage-parchment/80 px-4 py-2.5 sm:px-6 dark:border-heritage-dark-border dark:bg-heritage-dark-surface/90">
            <span className="truncate font-serif text-sm font-bold text-heritage-ink sm:text-base dark:text-heritage-dark-ink">
              {activeItem.title}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center border border-heritage-border bg-heritage-paper dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
                <button
                  type="button"
                  onClick={() => setFontSizeIdx((p) => Math.max(0, p - 1))}
                  disabled={fontSizeIdx === 0}
                  className="px-2 py-1 text-xs text-heritage-ink disabled:opacity-40 dark:text-heritage-dark-ink"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="border-x border-heritage-border px-2 py-1 text-xs font-medium text-heritage-muted dark:border-heritage-dark-border dark:text-heritage-dark-muted">
                  {FONT_SIZES[fontSizeIdx]?.label}
                </span>
                <button
                  type="button"
                  onClick={() => setFontSizeIdx((p) => Math.min(FONT_SIZES.length - 1, p + 1))}
                  disabled={fontSizeIdx === FONT_SIZES.length - 1}
                  className="px-2 py-1 text-xs text-heritage-ink disabled:opacity-40 dark:text-heritage-dark-ink"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-bold text-heritage-ink hover:border-caodai-vermilion hover:text-caodai-vermilion dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Thu gọn</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
            <article className="mx-auto max-w-3xl border border-heritage-border bg-heritage-paper p-6 sm:p-10 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
              <h1 className="border-b border-heritage-border pb-4 font-serif text-2xl font-bold text-heritage-ink sm:text-3xl dark:border-heritage-dark-border dark:text-heritage-dark-ink">
                {activeItem.title}
              </h1>
              <div className="py-5">
                {renderNghiTietLines(
                  activeItem.lines,
                  FONT_SIZES[fontSizeIdx]?.textClass ?? 'text-base leading-relaxed',
                )}
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
