'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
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
import { SO_VAN_ITEMS, SoVanGroup, SoVanItem } from '@/lib/data/so-van-data';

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

function renderSoVanLines(lines: string[], textClass: string) {
  return (
    <div className={`space-y-1.5 font-serif text-heritage-wood ${textClass}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // 1. Khối đề hiệu đầu sớ (căn giữa nửa bên phải trên desktop theo mẫu chuẩn)
        const isTopHeader =
          idx < 5 &&
          /^(ĐẠI\s*ĐẠO|Đệ\s|TAM\s*GIÁO|THỜI\s*DUY|DUY$|VĂN\s*TẾ|BÀI\s*VĂN)/i.test(trimmed);
        if (isTopHeader) {
          const isDuy = /^(THỜI\s*DUY|DUY)$/i.test(trimmed);
          return (
            <p
              key={idx}
              className={`text-center font-bold tracking-wide text-caodai-vermilion md:ml-auto md:w-[55%] ${
                isDuy ? 'pt-3 pb-1' : ''
              }`}
            >
              {trimmed}
            </p>
          );
        }

        // 2. Các tiêu đề nhóm thiêng liêng & Ngọc Hoàng / Chí Tôn / Phật Mẫu (căn giữa nửa bên phải)
        const isCenteredSacred =
          /^(HUỲNH\s*KIM\s*KHUYẾT|Huyền\s*Khung\s*Cao|Viết\s*:?\s*Cao\s*Đài|Cao\s*Đài\s*Tiên\s*Ông|Diêu\s*Trì\s*Kim\s*Mẫu|TAM\s*TÔNG\s*CHƠN\s*GIÁO|TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|PHỤC\s*VỌNG|NGƯỠNG\s*VỌNG|TRÍ\s*ĐIỆN|RẰNG\s*HỞI\s*ÔI)/i.test(
            trimmed,
          );
        if (isCenteredSacred) {
          const isGroupHeading =
            /^(HUỲNH\s*KIM\s*KHUYẾT|TAM\s*TÔNG\s*CHƠN\s*GIÁO|TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|PHỤC\s*VỌNG|NGƯỠNG\s*VỌNG|TRÍ\s*ĐIỆN|RẰNG\s*HỞI\s*ÔI)/i.test(
              trimmed,
            );
          const isTopSpacing =
            /^(TAM\s*KỲ\s*PHỔ\s*ĐỘ\s*TAM\s*TRẤN|PHỤC\s*VỌNG|NGƯỠNG\s*VỌNG)/i.test(trimmed);
          return (
            <p
              key={idx}
              className={`text-center md:ml-auto md:w-[55%] ${
                isGroupHeading ? 'font-bold uppercase tracking-wide text-caodai-ochre' : ''
              } ${isTopSpacing ? 'pt-3' : ''}`}
            >
              {trimmed}
            </p>
          );
        }

        // 3. Kết sớ (THIỆT TRIÊM, THƯỢNG TẤU - DĨ VĂN, CẨN SỚ, DĨ VĂN — căn giữa nửa bên phải)
        const isClosing =
          /^(THIỆT\s*TRIÊM|THƯỢNG\s*TẤU|CẨN\s*SỚ|DĨ\s*VĂN|PHỤNG\s*HÀNH)/i.test(trimmed);
        if (isClosing) {
          const isThietTriem = /^THIỆT\s*TRIÊM/i.test(trimmed);
          return (
            <p
              key={idx}
              className={`text-center font-bold uppercase tracking-wider text-caodai-vermilion md:ml-auto md:w-[55%] ${
                isThietTriem ? 'pt-3' : 'pt-1'
              }`}
            >
              {trimmed}
            </p>
          );
        }

        // 4. Danh xưng Chư Phật, Tiên, Thánh, Thần (thụt đầu dòng bên trái theo mẫu)
        const isDeityList =
          /^(Tây\s*Phương\s*Giáo\s*Chủ|Thái\s*Thượng|Khổng\s*Thánh|Thường\s*cư|Lý\s*Đại\s*Tiên|Hiệp\s*Thiên|Gia\s*Tô|Thái\s*Công|Đại\s*Đạo\s*Tam\s*Kỳ\s*Phổ\s*Độ\s*Lý|Tam\s*Châu|Chư\s*Phật)/i.test(
            trimmed,
          );
        if (isDeityList) {
          const isGroupStart = /^(Tây\s*Phương\s*Giáo\s*Chủ|Thường\s*cư)/i.test(trimmed);
          return (
            <p
              key={idx}
              className={`pl-4 leading-relaxed sm:pl-12 ${isGroupStart ? 'pt-1' : ''}`}
            >
              {trimmed}
            </p>
          );
        }

        // 5. Các đoạn thân sớ căn trái toàn chiều rộng
        const isSectionStart = /^(Kim\s*vì|Thiên\s*Phong|Thiên\s*ân)/i.test(trimmed);
        return (
          <p key={idx} className={`leading-relaxed ${isSectionStart ? 'pt-3' : ''}`}>
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function SoVanExplorer() {
  const [groupFilter, setGroupFilter] = useState<'ALL' | SoVanGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(SO_VAN_ITEMS[0]!.id);
  const [fontSizeIdx, setFontSizeIdx] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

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

  const activeItem: SoVanItem | undefined = useMemo(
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

  const handleCopy = () => {
    if (!activeItem || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(activeItem.lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
              Tổng hợp {SO_VAN_ITEMS.length} mẫu sớ Thiên Đạo (theo các ngày lễ Âm lịch trong năm, thời Tý & Ngọ) và Nhơn Đạo (Cầu An, Cầu Siêu, Cầu Lành Bệnh, Văn Tế, Văn Cúng).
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Danh sách mẫu sớ bên trái */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-heritage-border bg-heritage-paper p-4">
              <div className="mb-3 flex items-center gap-2 border-b border-heritage-border pb-2.5">
                <ListOrdered className="h-4 w-4 text-caodai-ochre" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-heritage-wood">
                  Danh Sách Mẫu Sớ ({filteredItems.length})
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
                          ? 'border-caodai-vermilion bg-heritage-parchment'
                          : 'border-heritage-border bg-heritage-paper hover:border-caodai-ochre hover:bg-heritage-parchment'
                      }`}
                    >
                      <span
                        className={`block font-serif text-sm font-bold leading-snug ${
                          isActive ? 'text-caodai-vermilion' : 'text-heritage-wood'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-heritage-muted">
                        {item.subGroup}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Khung hiển thị nội dung mẫu sớ */}
          <section className="lg:col-span-8">
            {activeItem && (
              <div className="border border-heritage-border bg-heritage-paper p-5 sm:p-8">
                <div className="border-b border-heritage-border pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
                      <Sparkles className="h-3.5 w-3.5" />
                      {GROUP_LABELS[activeItem.group]} • {activeItem.subGroup}
                    </span>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                        onClick={() => setIsFullscreen(true)}
                        className="inline-flex items-center gap-1.5 bg-caodai-vermilion px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-caodai-vermilion/90"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Toàn màn hình</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2 font-serif text-2xl font-bold text-heritage-wood">
                    {activeItem.title}
                  </h3>
                  <p className="mt-1 text-xs italic text-heritage-muted">
                    Các chỗ có dấu chấm (……………) là nơi điền tên Tỉnh/Xã/Thánh Thất, năm Đạo, họ tên và tuổi theo thực tế hành lễ.
                  </p>
                </div>

                {/* Nội dung sớ */}
                <div className="py-6">
                  {renderSoVanLines(
                    activeItem.lines,
                    FONT_SIZES[fontSizeIdx]?.textClass ?? 'text-base leading-loose',
                  )}
                </div>

                {/* Điều hướng bài trước / sau */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-heritage-border pt-5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={!prevItem}
                    onClick={() => prevItem && setSelectedId(prevItem.id)}
                    className="flex items-center gap-2.5 border border-heritage-border bg-heritage-parchment px-4 py-3 text-left transition-colors hover:border-caodai-ochre disabled:opacity-40 min-w-0"
                  >
                    <ChevronLeft className="h-5 w-5 shrink-0 text-caodai-ochre" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-heritage-muted">
                        Mẫu trước
                      </span>
                      <span className="block truncate font-serif text-sm font-bold text-heritage-wood">
                        {prevItem ? prevItem.title : 'Đầu danh sách'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!nextItem}
                    onClick={() => nextItem && setSelectedId(nextItem.id)}
                    className="flex items-center justify-end gap-2.5 border border-caodai-ochreBorder bg-heritage-parchment px-4 py-3 text-right transition-colors hover:border-caodai-vermilion hover:bg-caodai-vermilion hover:text-white disabled:border-heritage-border disabled:opacity-40 min-w-0"
                  >
                    <div className="min-w-0 flex-1 text-right">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-80">
                        Mẫu tiếp theo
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

      {/* Toàn màn hình */}
      {isFullscreen && activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Toàn màn hình: ${activeItem.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-heritage-paper"
        >
          <header className="flex items-center justify-between border-b border-heritage-border bg-heritage-parchment px-4 py-2.5 sm:px-6">
            <span className="truncate font-serif text-sm font-bold text-heritage-wood sm:text-base">
              {activeItem.title}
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
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-paper px-2.5 py-1 text-xs font-bold text-heritage-wood hover:border-caodai-vermilion hover:text-caodai-vermilion"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Thu gọn</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
            <article className="mx-auto max-w-3xl border border-heritage-border bg-heritage-paper p-6 sm:p-10">
              <h1 className="border-b border-heritage-border pb-4 font-serif text-2xl font-bold text-heritage-wood sm:text-3xl">
                {activeItem.title}
              </h1>
              <div className="py-5">
                {renderSoVanLines(
                  activeItem.lines,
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
