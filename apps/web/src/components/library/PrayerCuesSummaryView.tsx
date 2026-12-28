'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { LibrarySection } from '@/lib/library-data';

export interface PrayerCueItem {
  section: LibrarySection;
  part: 'PHAN_1' | 'PHAN_2';
  partLabel: string;
  layText: string;
  niemIntro?: string;
  niemVerse?: string;
}

export function extractPrayerCueFromMarkdown(markdown?: string): {
  layText: string;
  niemIntro?: string;
  niemVerse?: string;
} | null {
  if (!markdown) return null;
  const headingMatch = markdown.match(
    /###\s*❖\s*(?:Cách lạy và câu niệm|Khi dứt bài kinh|Lạy và câu niệm)[^\n]*\n([\s\S]*?)(?:\n---|$)/i,
  );
  if (!headingMatch) return null;

  const block = headingMatch[1] ?? '';
  const lines = block
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let layText = '';
  let niemIntro = '';
  const niemVerses: string[] = [];

  for (const line of lines) {
    if (/^-\s*\*\*Cách lạy:\*\*/i.test(line)) {
      layText = line.replace(/^-\s*\*\*Cách lạy:\*\*\s*/i, '').trim();
    } else if (/^-\s*Không có lạy/i.test(line) && !layText) {
      layText = line.replace(/^-\s*/, '').trim();
    } else if (/^-\s*\*\*Câu niệm:\*\*/i.test(line)) {
      niemIntro = line.replace(/^-\s*\*\*Câu niệm:\*\*\s*/i, '').trim();
    } else if (line.startsWith('>')) {
      const cleaned = line
        .replace(/^>\s*/, '')
        .replace(/\*\*/g, '')
        .trim();
      if (cleaned) niemVerses.push(cleaned);
    }
  }

  if (!layText && !niemIntro && niemVerses.length === 0) return null;

  return {
    layText: layText || 'Không có lạy',
    niemIntro: niemIntro || undefined,
    niemVerse: niemVerses.length > 0 ? niemVerses.join(' ') : undefined,
  };
}

function getPartInfo(
  sec: LibrarySection,
  allSections: LibrarySection[],
): { part: 'PHAN_1' | 'PHAN_2'; partLabel: string } {
  let cursor: LibrarySection | undefined = sec;
  while (cursor) {
    if (cursor.slug.includes('phan-1') || /Cúng Tứ Thời/i.test(cursor.title)) {
      return { part: 'PHAN_1', partLabel: 'Kinh Cúng Tứ Thời' };
    }
    if (cursor.slug.includes('phan-2') || /Quan.*Hôn.*Tang.*Tế/i.test(cursor.title)) {
      return { part: 'PHAN_2', partLabel: 'Quan - Hôn - Tang - Tế' };
    }
    cursor = cursor.parentId ? allSections.find((s) => s.id === cursor!.parentId) : undefined;
  }
  return { part: 'PHAN_1', partLabel: 'Kinh Cúng Tứ Thời' };
}

interface PrayerCuesSummaryViewProps {
  sections: LibrarySection[];
  onSelectSection: (sectionId: string) => void;
  onClose: () => void;
}

export function PrayerCuesSummaryView({
  sections,
  onSelectSection,
  onClose,
}: PrayerCuesSummaryViewProps) {
  const [partFilter, setPartFilter] = useState<'ALL' | 'PHAN_1' | 'PHAN_2'>('ALL');
  const [query, setQuery] = useState('');

  const items = useMemo<PrayerCueItem[]>(() => {
    const result: PrayerCueItem[] = [];
    for (const sec of sections) {
      const cue = extractPrayerCueFromMarkdown(sec.content?.contentMarkdown);
      if (!cue) continue;
      const { part, partLabel } = getPartInfo(sec, sections);
      result.push({
        section: sec,
        part,
        partLabel,
        ...cue,
      });
    }
    return result;
  }, [sections]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (partFilter !== 'ALL' && item.part !== partFilter) return false;
      if (!q) return true;
      return (
        item.section.title.toLowerCase().includes(q) ||
        item.layText.toLowerCase().includes(q) ||
        (item.niemVerse?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, partFilter, query]);

  const phan1Count = useMemo(() => items.filter((i) => i.part === 'PHAN_1').length, [items]);
  const phan2Count = useMemo(() => items.filter((i) => i.part === 'PHAN_2').length, [items]);

  return (
    <section className="border border-heritage-border bg-heritage-paper p-5 sm:p-8 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
      <div className="border-b border-heritage-border pb-4 dark:border-heritage-dark-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-heritage-ink sm:text-2xl dark:text-heritage-dark-ink">
              Tóm Tắt Tên Bài Kinh, Cách Lạy & Câu Niệm
            </h2>
            <p className="mt-1 text-xs text-heritage-muted dark:text-heritage-dark-muted">
              Tra cứu nhanh thứ tự bài kinh kèm số lạy, số gật và câu niệm cho Kinh Cúng Tứ Thời và Quan - Hôn - Tang - Tế.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 border border-caodai-vermilion bg-caodai-vermilion px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-caodai-vermilion/90"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Quay lại đọc toàn văn</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPartFilter('ALL')}
              className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                partFilter === 'ALL'
                  ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                  : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
              }`}
            >
              Tất cả ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setPartFilter('PHAN_1')}
              className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                partFilter === 'PHAN_1'
                  ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                  : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
              }`}
            >
              Kinh Cúng Tứ Thời ({phan1Count})
            </button>
            <button
              type="button"
              onClick={() => setPartFilter('PHAN_2')}
              className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                partFilter === 'PHAN_2'
                  ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                  : 'border-heritage-border bg-heritage-parchment/50 text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink'
              }`}
            >
              Quan - Hôn - Tang - Tế ({phan2Count})
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-heritage-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên bài kinh, câu niệm..."
              className="w-full border border-heritage-border bg-heritage-parchment/40 py-1.5 pl-9 pr-8 text-xs text-heritage-ink placeholder:text-heritage-muted/70 focus:border-caodai-ochre focus:outline-none dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-ink"
                aria-label="Xóa từ khóa"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-heritage-muted dark:text-heritage-dark-muted">
          Không tìm thấy bài kinh phù hợp với &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="mt-5 divide-y divide-heritage-border border border-heritage-border dark:divide-heritage-dark-border dark:border-heritage-dark-border">
          {filtered.map((item) => (
            <div
              key={item.section.id}
              className="flex flex-col gap-3 p-4 transition-colors hover:bg-heritage-parchment/40 sm:flex-row sm:items-start sm:justify-between dark:hover:bg-heritage-dark-surface/40"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-caodai-ochre/40 bg-heritage-parchment/60 px-2 py-0.5 text-[11px] font-semibold text-caodai-ochre dark:border-caodai-yellow/40 dark:bg-heritage-dark-surface dark:text-caodai-yellow">
                    {item.partLabel}
                  </span>
                  <h3 className="font-serif text-base font-bold text-heritage-ink dark:text-heritage-dark-ink">
                    {item.section.title}
                  </h3>
                </div>

                <p className="text-sm text-heritage-wood dark:text-heritage-dark-ink/90">
                  <span className="font-semibold text-caodai-vermilion dark:text-caodai-yellow">
                    Cách lạy:
                  </span>{' '}
                  {item.layText}
                </p>

                {(item.niemIntro || item.niemVerse) && (
                  <div className="text-sm text-heritage-wood dark:text-heritage-dark-ink/90">
                    {item.niemIntro && (
                      <p>
                        <span className="font-semibold text-caodai-ochre dark:text-caodai-yellow">
                          Câu niệm:
                        </span>{' '}
                        {item.niemIntro}
                      </p>
                    )}
                    {item.niemVerse && (
                      <p className="mt-1 border-l-2 border-caodai-ochre pl-3 font-serif font-bold text-heritage-ink dark:border-caodai-yellow dark:text-heritage-dark-ink">
                        {item.niemVerse}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectSection(item.section.id)}
                className="inline-flex shrink-0 items-center gap-1.5 self-start border border-heritage-border bg-heritage-paper px-3 py-1.5 text-xs font-semibold text-heritage-ink transition-colors hover:border-caodai-vermilion hover:text-caodai-vermilion dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink dark:hover:border-caodai-yellow dark:hover:text-caodai-yellow"
              >
                <span>Đọc bài kinh</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
