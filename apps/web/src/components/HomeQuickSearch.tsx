'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, FileText, MapPin, ScrollText, X } from 'lucide-react';
import { FALLBACK_DOCUMENTS } from '@/lib/library-data';
import { RITUAL_SETS } from '@/lib/data/ritual-sets';
import { SO_VAN_ITEMS } from '@/lib/data/so-van-data';
import { NGHI_TIET_ITEMS } from '@/lib/data/nghi-tiet-data';
import { FALLBACK_COMPACT_SITES, FALLBACK_FEATURED_SITES } from '@/lib/sites-data';

type SearchCategory = 'Kinh Sách' | 'Bộ Kinh Dịp Lễ' | 'Sớ Văn' | 'Nghi Tiết' | 'Thánh Sở';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: SearchCategory;
  href: string;
  searchKey: string;
}

function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

const CATEGORY_ICONS: Record<SearchCategory, React.ComponentType<{ className?: string }>> = {
  'Kinh Sách': BookOpen,
  'Bộ Kinh Dịp Lễ': Calendar,
  'Sớ Văn': ScrollText,
  'Nghi Tiết': FileText,
  'Thánh Sở': MapPin,
};

export function HomeQuickSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];

    for (const doc of FALLBACK_DOCUMENTS) {
      entries.push({
        id: `doc-${doc.id}`,
        title: doc.title,
        subtitle: doc.summary ?? 'Tài liệu thư viện',
        category: 'Kinh Sách',
        href: `/library/${doc.slug}`,
        searchKey: normalizeVi(`${doc.title} ${doc.summary ?? ''}`),
      });
      const sections = doc.editions[0]?.sections ?? [];
      for (const sec of sections) {
        entries.push({
          id: `sec-${doc.id}-${sec.id}`,
          title: sec.title,
          subtitle: doc.title,
          category: 'Kinh Sách',
          href: `/library/${doc.slug}?section=${sec.slug}`,
          searchKey: normalizeVi(`${sec.title} ${doc.title}`),
        });
      }
    }

    for (const ritual of RITUAL_SETS) {
      entries.push({
        id: `ritual-${ritual.id}`,
        title: ritual.title,
        subtitle: ritual.subtitle ?? ritual.sourceRef,
        category: 'Bộ Kinh Dịp Lễ',
        href: '/library',
        searchKey: normalizeVi(`${ritual.title} ${ritual.subtitle ?? ''} ${ritual.sourceRef}`),
      });
    }

    for (const sovan of SO_VAN_ITEMS) {
      entries.push({
        id: `sovan-${sovan.id}`,
        title: sovan.title,
        subtitle: sovan.subGroup,
        category: 'Sớ Văn',
        href: `/composer/so-van/${sovan.id}`,
        searchKey: normalizeVi(`${sovan.title} ${sovan.subGroup}`),
      });
    }

    for (const nt of NGHI_TIET_ITEMS) {
      entries.push({
        id: `nghitiet-${nt.id}`,
        title: nt.title,
        subtitle: 'Bảng xướng nghi tiết hành lễ',
        category: 'Nghi Tiết',
        href: '/composer/nghi-tiet',
        searchKey: normalizeVi(`${nt.title} nghi tiet bang xuong`),
      });
    }

    for (const site of FALLBACK_FEATURED_SITES) {
      entries.push({
        id: `site-${site.id}`,
        title: site.name,
        subtitle: site.currentAddress,
        category: 'Thánh Sở',
        href: '/to-dinh',
        searchKey: normalizeVi(`${site.name} ${site.otherNames.join(' ')} ${site.currentAddress}`),
      });
    }

    for (const site of FALLBACK_COMPACT_SITES) {
      entries.push({
        id: `csite-${site.id}`,
        title: site.name,
        subtitle: site.currentAddress,
        category: 'Thánh Sở',
        href: '/to-dinh',
        searchKey: normalizeVi(`${site.name} ${site.currentAddress} ${site.province ?? ''}`),
      });
    }

    return entries;
  }, []);

  const results = useMemo(() => {
    const q = normalizeVi(query);
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => tokens.every((t) => item.searchKey.includes(t)))
      .slice(0, 12);
  }, [index, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      inputRef.current?.focus();
      return;
    }
    setIsOpen(true);
  };

  return (
    <div className="relative pt-2 max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="uiverse-search-group flex-1 relative">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="uiverse-search-icon">
            <g>
              <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
            </g>
          </svg>
          <input
            ref={inputRef}
            className="uiverse-search-input pr-8"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (query.trim()) setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setIsOpen(false);
            }}
            placeholder="Tìm bài kinh, sớ văn (15/1, cầu an...), nghi tiết, Thánh sở..."
            aria-label="Tìm kiếm nhanh trên thư viện"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-wood"
              aria-label="Xóa từ khóa"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="submit" className="uiverse-shine-button shrink-0">
          Tra cứu
        </button>
      </form>

      {isOpen && query.trim().length > 0 && (
        <div className="mt-2 border border-heritage-border bg-heritage-paper shadow-lg">
          <div className="flex items-center justify-between border-b border-heritage-border bg-heritage-parchment px-4 py-2 text-xs">
            <span className="font-semibold text-heritage-wood">
              {results.length > 0
                ? `Tìm thấy ${results.length}${results.length === 12 ? '+' : ''} kết quả cho "${query.trim()}"`
                : `Không tìm thấy kết quả cho "${query.trim()}"`}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-heritage-muted hover:text-heritage-wood"
            >
              Đóng
            </button>
          </div>

          {results.length > 0 ? (
            <ul className="max-h-80 divide-y divide-heritage-border/70 overflow-y-auto">
              {results.map((item) => {
                const Icon = CATEGORY_ICONS[item.category];
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="group flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-heritage-parchment"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-caodai-ochre" />
                        <div className="min-w-0">
                          <p className="truncate font-serif text-sm font-bold text-heritage-wood group-hover:text-caodai-vermilion">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-heritage-muted">
                            {item.category} • {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-heritage-muted transition-transform group-hover:translate-x-0.5 group-hover:text-caodai-vermilion" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-4 text-xs text-heritage-muted">
              Thử nhập từ khóa ngắn hơn như: <em>Ngọc Hoàng, Sóc Vọng, Cầu An, Bến Tre, Đại Đàn...</em>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
