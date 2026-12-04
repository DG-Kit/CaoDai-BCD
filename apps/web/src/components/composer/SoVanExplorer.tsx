'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ScrollText, Search, X } from 'lucide-react';
import { SO_VAN_ITEMS, SoVanGroup } from '@/lib/data/so-van-data';

const GROUP_LABELS: Record<SoVanGroup, string> = {
  THIEN_DAO: 'Sớ Văn Thiên Đạo',
  NHON_DAO_CAU: 'Nhơn Đạo — Cầu Nguyện',
  NHON_DAO_TE: 'Nhơn Đạo — Văn Tế',
  NHON_DAO_VAN: 'Nhơn Đạo — Văn Cúng',
};

export function SoVanExplorer() {
  const [groupFilter, setGroupFilter] = useState<'ALL' | SoVanGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SO_VAN_ITEMS.filter((item) => {
      if (groupFilter !== 'ALL' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subGroup.toLowerCase().includes(q) ||
        item.lines.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, searchQuery]);

  const counts = useMemo(() => {
    const map: Record<SoVanGroup, number> = {
      THIEN_DAO: 0,
      NHON_DAO_CAU: 0,
      NHON_DAO_TE: 0,
      NHON_DAO_VAN: 0,
    };
    SO_VAN_ITEMS.forEach((i) => {
      map[i.group]++;
    });
    return map;
  }, []);

  return (
    <div className="space-y-6">
      {/* Thanh tìm kiếm & lọc nhóm */}
      <div className="border border-heritage-border bg-heritage-paper p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-heritage-wood">
              Kho Lòng Sớ & Văn Tế Hành Lễ
            </h2>
            <p className="mt-1 text-xs text-heritage-muted">
              Tổng hợp {SO_VAN_ITEMS.length} mẫu sớ Thiên Đạo (theo các ngày lễ Âm lịch trong năm, thời Tý & Ngọ) và Nhơn Đạo (Cầu An, Cầu Siêu, Cầu Lành Bệnh, Văn Tế, Văn Cúng). Chọn một mẫu bên dưới để xem toàn văn.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-heritage-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm ngày lễ (15/1, 8/1...), cầu an, văn tế..."
              className="w-full border border-heritage-border bg-heritage-parchment py-2 pl-9 pr-8 text-sm text-heritage-wood placeholder:text-heritage-muted focus:border-caodai-ochre focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-wood"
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
                : 'border-heritage-border bg-heritage-parchment text-heritage-wood hover:border-caodai-ochre'
            }`}
          >
            Tất cả ({SO_VAN_ITEMS.length})
          </button>
          {(Object.keys(GROUP_LABELS) as SoVanGroup[]).map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setGroupFilter(grp)}
              className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                groupFilter === grp
                  ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                  : 'border-heritage-border bg-heritage-parchment text-heritage-wood hover:border-caodai-ochre'
              }`}
            >
              {GROUP_LABELS[grp]} ({counts[grp]})
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="border border-heritage-border bg-heritage-paper p-10 text-center">
          <ScrollText className="mx-auto mb-3 h-8 w-8 text-caodai-ochre" />
          <p className="font-serif text-base font-semibold text-heritage-wood">
            Không tìm thấy mẫu sớ phù hợp với &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Link
              key={item.id}
              href={`/composer/so-van/${item.id}`}
              className="group flex flex-col justify-between border border-heritage-border bg-heritage-paper p-4 text-left transition-colors hover:border-caodai-vermilion hover:bg-heritage-parchment"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-caodai-ochre">
                  {item.subGroup}
                </span>
                <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-heritage-wood group-hover:text-caodai-vermilion">
                  {item.title}
                </h3>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-heritage-border/60 pt-2.5 text-xs text-heritage-muted">
                <span>{GROUP_LABELS[item.group]}</span>
                <span className="font-semibold text-caodai-vermilion opacity-80 group-hover:opacity-100">
                  Xem sớ →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
