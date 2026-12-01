'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ListOrdered,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { RITUAL_SETS, RitualGroup, RitualSet } from '@/lib/data/ritual-sets';

const KINH_BOOK_SLUG = 'kinh-cung-tu-thoi-va-quan-hon-tang-te';

export function RitualSetsExplorer() {
  const [groupFilter, setGroupFilter] = useState<'ALL' | RitualGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(RITUAL_SETS[0]!.id);

  const filteredSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RITUAL_SETS.filter((set) => {
      if (groupFilter !== 'ALL' && set.group !== groupFilter) return false;
      if (!q) return true;
      const inTitle =
        set.title.toLowerCase().includes(q) ||
        (set.subtitle?.toLowerCase().includes(q) ?? false);
      const inSteps = set.steps.some(
        (s) =>
          (s.type === 'PRAYER' && s.title.toLowerCase().includes(q)) ||
          (s.type === 'ACTION' && s.text.toLowerCase().includes(q)),
      );
      return inTitle || inSteps;
    });
  }, [groupFilter, searchQuery]);

  const activeSet: RitualSet | undefined = useMemo(() => {
    return filteredSets.find((s) => s.id === selectedId) ?? filteredSets[0];
  }, [filteredSets, selectedId]);

  const firstPrayerSlug = useMemo(() => {
    const step = activeSet?.steps.find((s) => s.type === 'PRAYER');
    return step && step.type === 'PRAYER' ? step.sectionSlug : undefined;
  }, [activeSet]);

  const cungThayCount = useMemo(
    () => RITUAL_SETS.filter((s) => s.group === 'CUNG_THAY').length,
    [],
  );
  const dongNhiCount = useMemo(
    () => RITUAL_SETS.filter((s) => s.group === 'KHOA_DONG_NHI').length,
    [],
  );

  return (
    <div className="space-y-6">
      {/* Bộ lọc & Tìm kiếm dịp lễ */}
      <div className="border border-heritage-border bg-heritage-paper p-5 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-heritage-ink dark:text-heritage-dark-ink">
              Bộ Kinh Đọc Theo Từng Dịp Lễ & Thời Cúng
            </h2>
            <p className="mt-1 text-xs text-heritage-muted dark:text-heritage-dark-muted">
              Tổng hợp theo Mục 13–17 trong <em>Tài Liệu Nguyện Vái Lạy và Khoa Áp Dụng Kinh</em>. Chọn dịp lễ để xem đúng thứ tự bài kinh và bấm đọc trực tiếp.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-heritage-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm dịp lễ hoặc tên bài kinh..."
              className="w-full border border-heritage-border bg-heritage-parchment/40 py-2 pl-9 pr-8 text-sm text-heritage-ink placeholder:text-heritage-muted/70 focus:border-caodai-ochre focus:outline-none dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-ink"
                aria-label="Xóa tìm kiếm"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Nút lọc nhóm nghi lễ */}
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
            Tất cả ({RITUAL_SETS.length})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('CUNG_THAY')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              groupFilter === 'CUNG_THAY'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
            }`}
          >
            Cúng Thầy Tứ Thời, Sóc Vọng & Sám Hối ({cungThayCount})
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('KHOA_DONG_NHI')}
            className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
              groupFilter === 'KHOA_DONG_NHI'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
            }`}
          >
            Hành Các Lễ Theo Khoa Đồng Nhi ({dongNhiCount})
          </button>
        </div>
      </div>

      {/* Bố cục 2 cột: Danh sách dịp lễ (Trái) + Trình tự bài kinh (Phải) */}
      {filteredSets.length === 0 ? (
        <div className="border border-heritage-border bg-heritage-paper p-10 text-center dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
          <Compass className="mx-auto mb-3 h-8 w-8 text-caodai-ochre/60" />
          <p className="font-serif text-base font-semibold text-heritage-ink dark:text-heritage-dark-ink">
            Không tìm thấy dịp lễ phù hợp với &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Danh sách dịp lễ */}
          <aside className="lg:col-span-5">
            <div className="border border-heritage-border bg-heritage-paper p-4 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
              <div className="mb-3 flex items-center gap-2 border-b border-heritage-border pb-2.5 dark:border-heritage-dark-border">
                <ListOrdered className="h-4 w-4 text-caodai-ochre dark:text-caodai-yellow" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-heritage-ink dark:text-heritage-dark-ink">
                  Chọn Dịp Lễ ({filteredSets.length})
                </h3>
              </div>

              <div className="max-h-[580px] space-y-1.5 overflow-y-auto pr-1">
                {filteredSets.map((set) => {
                  const isActive = activeSet?.id === set.id;
                  const prayerCount = set.steps.filter((s) => s.type === 'PRAYER').length;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => setSelectedId(set.id)}
                      className={`w-full border px-3.5 py-2.5 text-left transition-all ${
                        isActive
                          ? 'border-caodai-vermilion bg-heritage-parchment/80 dark:border-caodai-yellow dark:bg-heritage-dark-surface'
                          : 'border-heritage-border/70 bg-heritage-paper hover:border-caodai-ochre/70 hover:bg-heritage-parchment/40 dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:hover:bg-heritage-dark-surface/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`font-serif text-sm font-bold leading-snug ${
                            isActive
                              ? 'text-caodai-vermilion dark:text-caodai-yellow'
                              : 'text-heritage-ink dark:text-heritage-dark-ink'
                          }`}
                        >
                          {set.title}
                        </span>
                        <span className="shrink-0 border border-heritage-border bg-heritage-paper px-1.5 py-0.5 text-[11px] font-semibold text-heritage-muted dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-muted">
                          {prayerCount} bài
                        </span>
                      </div>
                      {set.subtitle && (
                        <p className="mt-1 line-clamp-1 text-xs text-heritage-muted dark:text-heritage-dark-muted">
                          {set.subtitle}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Chi tiết trình tự bài kinh của dịp lễ đang chọn */}
          <section className="lg:col-span-7">
            {activeSet && (
              <div className="border border-heritage-border bg-heritage-paper p-5 sm:p-6 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
                <div className="border-b border-heritage-border pb-4 dark:border-heritage-dark-border">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre dark:text-caodai-yellow">
                      <Sparkles className="h-3.5 w-3.5" />
                      {activeSet.group === 'CUNG_THAY'
                        ? 'Cúng Thầy Hằng Ngày & Định Kỳ'
                        : 'Khoa Đồng Nhi & Quan Hôn Tang Tế'}
                    </span>
                    <span className="text-xs text-heritage-muted dark:text-heritage-dark-muted">
                      {activeSet.sourceRef}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-xl font-bold text-heritage-ink sm:text-2xl dark:text-heritage-dark-ink">
                    {activeSet.title}
                  </h3>
                  {activeSet.subtitle && (
                    <p className="mt-1 text-sm text-heritage-muted dark:text-heritage-dark-muted">
                      {activeSet.subtitle}
                    </p>
                  )}

                  {firstPrayerSlug && (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <Link
                        href={`/library/${KINH_BOOK_SLUG}?ritual=${activeSet.id}&section=${firstPrayerSlug}`}
                        className="inline-flex items-center gap-2 bg-caodai-vermilion px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-caodai-vermilion/90"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Đọc trọn bộ lễ theo thứ tự</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Danh sách tuần tự từng bài kinh & bước nghi thức */}
                <div className="mt-5 space-y-2">
                  {activeSet.steps.map((step, idx) => {
                    if (step.type === 'PHASE') {
                      return (
                        <div
                          key={`phase-${idx}`}
                          className="mt-4 first:mt-0 border-b border-caodai-ochre/40 pb-1.5 pt-2 font-serif text-sm font-bold uppercase tracking-wide text-caodai-ochre dark:border-caodai-yellow/40 dark:text-caodai-yellow"
                        >
                          {step.title}
                        </div>
                      );
                    }

                    if (step.type === 'ACTION') {
                      return (
                        <div
                          key={`action-${idx}`}
                          className="flex items-start gap-2.5 border-l-2 border-caodai-ochre bg-heritage-parchment/50 px-3.5 py-2.5 text-xs italic leading-relaxed text-heritage-wood dark:border-caodai-yellow dark:bg-heritage-dark-surface/50 dark:text-heritage-dark-ink/90"
                        >
                          {step.orderLabel && (
                            <span className="shrink-0 font-sans font-bold not-italic text-caodai-ochre dark:text-caodai-yellow">
                              {step.orderLabel}.
                            </span>
                          )}
                          <span>{step.text}</span>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={`prayer-${idx}`}
                        href={`/library/${KINH_BOOK_SLUG}?ritual=${activeSet.id}&section=${step.sectionSlug}`}
                        className="group flex items-center justify-between gap-3 border border-heritage-border bg-heritage-paper px-3.5 py-2.5 transition-colors hover:border-caodai-vermilion hover:bg-heritage-parchment/60 dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:hover:border-caodai-yellow dark:hover:bg-heritage-dark-surface"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-heritage-border bg-heritage-parchment/70 font-sans text-xs font-bold text-heritage-wood group-hover:border-caodai-vermilion group-hover:bg-caodai-vermilion group-hover:text-white dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink">
                            {step.orderLabel}
                          </span>
                          <div className="min-w-0">
                            <span className="block truncate font-serif text-sm font-bold text-heritage-ink group-hover:text-caodai-vermilion dark:text-heritage-dark-ink dark:group-hover:text-caodai-yellow">
                              {step.title}
                            </span>
                            {step.note && (
                              <span className="mt-0.5 block text-xs italic text-caodai-ochre dark:text-caodai-yellow">
                                Lưu ý: {step.note}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-heritage-muted group-hover:text-caodai-vermilion dark:text-heritage-dark-muted dark:group-hover:text-caodai-yellow">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Đọc kinh</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
