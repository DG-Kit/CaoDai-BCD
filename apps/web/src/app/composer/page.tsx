'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, FileEdit, ListOrdered, ScrollText } from 'lucide-react';
import { NghiTietExplorer } from '@/components/composer/NghiTietExplorer';
import { NGHI_TIET_ITEMS } from '@/lib/data/nghi-tiet-data';

export default function ComposerBieuMauPage() {
  const [selectedSection, setSelectedSection] = useState<'OVERVIEW' | 'NGHI_TIET' | 'LONG_SO'>(
    'OVERVIEW',
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Tiêu đề trang Biểu Mẫu */}
      <div className="mb-8 border-b border-heritage-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
            <FileEdit className="h-4 w-4" />
            <span>Hành Lễ • Biểu Mẫu & Nghi Tiết</span>
          </div>

          {selectedSection !== 'OVERVIEW' && (
            <button
              type="button"
              onClick={() => setSelectedSection('OVERVIEW')}
              className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-parchment/60 px-3 py-1.5 text-xs font-semibold text-heritage-wood transition-colors hover:border-caodai-ochre"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại danh mục Biểu Mẫu</span>
            </button>
          )}
        </div>

        <h1 className="mt-2 font-serif text-3xl font-bold text-heritage-wood sm:text-4xl">
          {selectedSection === 'NGHI_TIET'
            ? 'Nghi Tiết Các Đàn Cúng'
            : selectedSection === 'LONG_SO'
              ? 'Lòng Sớ & Văn Bản Hành Lễ'
              : 'Biểu Mẫu'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-heritage-muted sm:text-base">
          {selectedSection === 'NGHI_TIET'
            ? 'Bảng xướng trình tự các bước hành lễ trong Đại Đàn, Trung Đàn, Tây Thiên Điện, Thượng Phướn và các lễ Cúng Vong, Tuần Cửu.'
            : selectedSection === 'LONG_SO'
              ? 'Các mẫu lòng sớ và văn bản hành lễ trích lục từ Tài Liệu Lễ Nhạc Đường.'
              : 'Tổng hợp các biểu mẫu, lòng sớ trích lục từ Tài Liệu Lễ Nhạc Đường cùng bảng xướng nghi tiết phục vụ cho công việc hành lễ.'}
        </p>
      </div>

      {selectedSection === 'OVERVIEW' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Mục chính 1: Lòng Sớ & Biểu Mẫu Hành Lễ */}
          <button
            type="button"
            onClick={() => setSelectedSection('LONG_SO')}
            className="group flex flex-col justify-between border border-heritage-border bg-heritage-paper p-6 text-left transition-colors hover:border-caodai-ochre"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
                  <ScrollText className="h-4 w-4" />
                  <span>Văn Bản Mẫu</span>
                </span>
                <span className="border border-heritage-border bg-heritage-parchment px-2 py-0.5 text-[11px] font-medium text-heritage-muted">
                  Đang cập nhật
                </span>
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold text-heritage-wood group-hover:text-caodai-vermilion">
                Lòng Sớ & Biểu Mẫu Hành Lễ
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-heritage-muted">
                Tổng hợp các mẫu lòng sớ, sớ cầu an, cầu siêu và biểu mẫu hành chính đạo sự trích lục từ <em>Tài Liệu Lễ Nhạc Đường</em>.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-1.5 border-t border-heritage-border pt-4 text-xs font-bold uppercase tracking-wider text-caodai-vermilion">
              <span>Xem chi tiết</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Mục nhỏ 2: Nghi Tiết Các Đàn Cúng (Bảng Xướng) */}
          <button
            type="button"
            onClick={() => setSelectedSection('NGHI_TIET')}
            className="group flex flex-col justify-between border border-heritage-border bg-heritage-paper p-6 text-left transition-colors hover:border-caodai-ochre"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
                  <ListOrdered className="h-4 w-4" />
                  <span>Bảng Xướng Hành Lễ</span>
                </span>
                <span className="border border-caodai-ochreBorder bg-caodai-ochreSubtle px-2 py-0.5 text-[11px] font-bold text-caodai-ochre">
                  {NGHI_TIET_ITEMS.length} bài
                </span>
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold text-heritage-wood group-hover:text-caodai-vermilion">
                Nghi Tiết Trong Các Đàn Cúng
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-heritage-muted">
                Tra cứu thứ tự từng câu xướng khi hành lễ Đại Đàn, Trung Đàn, Tây Thiên Điện, Thượng Phướn và các lễ Cúng Vong, Tuần Cửu.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-1.5 border-t border-heritage-border pt-4 text-xs font-bold uppercase tracking-wider text-caodai-vermilion">
              <span>Mở danh sách nghi tiết</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>
      )}

      {selectedSection === 'NGHI_TIET' && <NghiTietExplorer />}

      {selectedSection === 'LONG_SO' && (
        <div className="border border-heritage-border bg-heritage-paper p-10 text-center">
          <ScrollText className="mx-auto mb-3 h-9 w-9 text-caodai-ochre/70" />
          <h2 className="font-serif text-xl font-bold text-heritage-wood">
            Lòng Sớ & Biểu Mẫu Hành Lễ
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-heritage-muted">
            Phân mục này sẽ trích lục các mẫu lòng sớ và văn bản hành lễ từ <em>Tài Liệu Lễ Nhạc Đường</em> để đồng đạo tra cứu và sử dụng trực tiếp.
          </p>
        </div>
      )}
    </div>
  );
}
