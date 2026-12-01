'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  FileText,
  ListOrdered,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_DOCUMENTS,
  LibraryDocument,
  LibraryDomain,
} from '@/lib/library-data';
import { TamGiaoLoader } from '@/components/TamGiaoLoader';
import { RitualSetsExplorer } from '@/components/library/RitualSetsExplorer';

interface LibraryExplorerProps {
  domain?: LibraryDomain;
}

export function LibraryExplorer({ domain = 'KINH_SACH' }: LibraryExplorerProps) {
  const initialDocuments = useMemo(
    () =>
      FALLBACK_DOCUMENTS.filter((doc) => {
        const cat = FALLBACK_CATEGORIES.find((c) => c.slug === doc.category?.slug);
        return (doc.category?.domain ?? cat?.domain ?? 'KINH_SACH') === domain;
      }),
    [domain],
  );

  const [documents, setDocuments] = useState<LibraryDocument[]>(initialDocuments);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'BOOKS' | 'RITUALS'>('BOOKS');

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    let cancelled = false;

    async function fetchLibraryData() {
      setLoading(true);
      try {
        const docRes = await fetch(`${apiBase}/library/documents?domain=${domain}&limit=50`);

        if (!cancelled && docRes.ok) {
          const docJson = (await docRes.json()) as { items?: LibraryDocument[] };
          if (Array.isArray(docJson.items) && docJson.items.length > 0) {
            setDocuments(docJson.items);
          } else if (Array.isArray(docJson.items)) {
            setDocuments([]);
          }
        }
      } catch {
        // Giữ nguyên dữ liệu dự phòng chuẩn khi API chưa chạy
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchLibraryData();
    return () => {
      cancelled = true;
    };
  }, [domain]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (q !== '') {
        const inTitle = doc.title.toLowerCase().includes(q);
        const inSummary = doc.summary?.toLowerCase().includes(q) ?? false;
        const inAuthor = doc.authorOrIssuingBody?.toLowerCase().includes(q) ?? false;
        const inTags =
          doc.ritualTags?.some((t) => t.toLowerCase().includes(q)) ||
          doc.purposeTags?.some((t) => t.toLowerCase().includes(q)) ||
          doc.timingTags?.some((t) => t.toLowerCase().includes(q));
        const inSections =
          doc.editions?.some((ed) =>
            ed.sections?.some(
              (sec) =>
                sec.title.toLowerCase().includes(q) ||
                sec.content?.plainText?.toLowerCase().includes(q),
            ),
          ) ?? false;
        if (!inTitle && !inSummary && !inAuthor && !inTags && !inSections) {
          return false;
        }
      }
      return true;
    });
  }, [documents, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Thanh chuyển chế độ xem trên trang Kinh Sách: Kho Kinh Sách vs Bộ Kinh Theo Dịp Lễ */}
      {domain === 'KINH_SACH' && (
        <div className="flex flex-wrap gap-2 border-b border-heritage-border pb-4 dark:border-heritage-dark-border">
          <button
            type="button"
            onClick={() => setActiveTab('BOOKS')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'BOOKS'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-paper text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Kho Kinh Sách</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('RITUALS')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'RITUALS'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-paper text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink'
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Bộ Kinh Theo Dịp Lễ</span>
          </button>
        </div>
      )}

      {domain === 'KINH_SACH' && activeTab === 'RITUALS' ? (
        <RitualSetsExplorer />
      ) : (
        <>
      {/* Thanh Tìm Kiếm Toàn Văn */}
      <div className="border border-heritage-border bg-heritage-paper p-5 sm:p-6 dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-heritage-muted dark:text-heritage-dark-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên bộ kinh, bài kinh (vd: Niệm Hương, Khai Kinh, Giải Khổ, Cầu An)..."
              className="w-full border border-heritage-border bg-heritage-parchment/50 py-2.5 pl-10 pr-10 text-sm text-heritage-ink placeholder:text-heritage-muted focus:border-caodai-ochre focus:outline-none dark:border-heritage-dark-border dark:bg-heritage-dark-surface dark:text-heritage-dark-ink dark:placeholder:text-heritage-dark-muted"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-heritage-muted hover:text-heritage-ink dark:text-heritage-dark-muted"
                aria-label="Xóa từ khóa"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {searchQuery !== '' && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-1.5 border border-heritage-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-heritage-ink hover:border-caodai-vermilion hover:text-caodai-vermilion dark:border-heritage-dark-border dark:text-heritage-dark-ink"
            >
              <X className="h-3.5 w-3.5" />
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Bố cục toàn chiều rộng: Tập trung hoàn toàn vào các thẻ bìa sách */}
      <div>
        <div>
          {loading ? (
            <div className="border border-heritage-border bg-heritage-paper p-12 text-center text-sm dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
              <TamGiaoLoader size="md" label="Đang tải danh mục tư liệu..." />
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="border border-heritage-border bg-heritage-paper p-10 text-center dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
              <BookOpen className="mx-auto mb-3 h-8 w-8 text-caodai-ochre/60 dark:text-caodai-yellow/60" />
              <h3 className="font-serif text-lg font-semibold text-heritage-ink dark:text-heritage-dark-ink">
                Chưa có tư liệu phù hợp
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-heritage-muted dark:text-heritage-dark-muted">
                {searchQuery
                  ? `Không tìm thấy tác phẩm hoặc bài kinh nào khớp với từ khóa "${searchQuery}".`
                  : 'Chuyên mục này đang được Ban Biên Tập tiếp tục sưu tầm, số hóa và đối chiếu từ bản scan gốc.'}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 border border-caodai-ochre px-4 py-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre hover:bg-caodai-ochre hover:text-white dark:border-caodai-yellow dark:text-caodai-yellow"
              >
                Xem tất cả tác phẩm hiện có
              </button>
            </div>
          ) : (
            /* Giao diện Lưới Thẻ Bìa Sách gọn gàng, đồng bộ cho cả Kinh Sách & Tài Liệu */
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDocuments.map((doc) => {
                const latestEdition = doc.editions?.[0];
                const pdfStoragePath = latestEdition?.files?.[0]?.storagePath;

                return (
                  <article
                    key={doc.slug}
                    className="group flex flex-col border border-heritage-border bg-heritage-paper transition-colors hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:hover:border-caodai-yellow"
                  >
                    {/* Ảnh trang bìa sách */}
                    <Link
                      href={`/library/${doc.slug}`}
                      className="relative block aspect-[3/4] w-full overflow-hidden border-b border-heritage-border bg-heritage-parchment/50 p-4 dark:border-heritage-dark-border dark:bg-heritage-dark-surface/60"
                    >
                      {doc.coverImageUrl ? (
                        <img
                          src={doc.coverImageUrl}
                          alt={`Trang bìa ${doc.title}`}
                          className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-heritage-muted">
                          <BookOpen className="mb-2 h-10 w-10 opacity-40" />
                          <span className="text-xs font-medium">Chưa có ảnh bìa</span>
                        </div>
                      )}
                    </Link>

                    {/* Thông tin ngắn gọn & nút thao tác */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-caodai-ochre dark:text-caodai-yellow">
                          <Sparkles className="h-3 w-3" />
                          {doc.category?.name}
                        </span>
                        <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-heritage-ink dark:text-heritage-dark-ink">
                          <Link
                            href={`/library/${doc.slug}`}
                            className="hover:text-caodai-vermilion dark:hover:text-caodai-yellow"
                          >
                            {doc.title}
                          </Link>
                        </h3>
                        {latestEdition?.editionLabel && (
                          <p className="mt-1.5 text-xs text-heritage-muted dark:text-heritage-dark-muted">
                            {latestEdition.editionLabel}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center gap-2.5 border-t border-heritage-border/70 pt-4 dark:border-heritage-dark-border/70">
                        {doc.hideScanComparison && pdfStoragePath && (
                          <a
                            href={pdfStoragePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 border border-caodai-ochre bg-heritage-paper px-3 py-2 text-xs font-bold uppercase tracking-wider text-caodai-ochre transition-colors hover:bg-caodai-ochre hover:text-white dark:border-caodai-yellow dark:bg-heritage-dark-paper dark:text-caodai-yellow dark:hover:bg-caodai-yellow dark:hover:text-heritage-wood"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Xem PDF</span>
                          </a>
                        )}
                        <Link
                          href={`/library/${doc.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 bg-caodai-vermilion px-3 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-caodai-vermilion/90"
                        >
                          <span>{doc.hideScanComparison ? 'Đọc tài liệu' : 'Đọc & Đối chiếu'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
