import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileEdit, ListOrdered, ScrollText } from 'lucide-react';
import { NGHI_TIET_ITEMS } from '@/lib/data/nghi-tiet-data';
import { SO_VAN_ITEMS } from '@/lib/data/so-van-data';

export default function ComposerBieuMauPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Tiêu đề trang Biểu Mẫu */}
      <div className="mb-8 border-b border-heritage-border pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
          <FileEdit className="h-4 w-4" />
          <span>Hành Lễ • Biểu Mẫu & Nghi Tiết</span>
        </div>

        <h1 className="mt-2 font-serif text-3xl font-bold text-heritage-wood sm:text-4xl">
          Biểu Mẫu
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-heritage-muted sm:text-base">
          Tổng hợp các biểu mẫu, lòng sớ trích lục từ Tài Liệu Lễ Nhạc Đường cùng bảng xướng nghi tiết phục vụ cho công việc hành lễ.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Mục chính 1: Lòng Sớ & Biểu Mẫu Hành Lễ */}
        <Link
          href="/composer/so-van"
          className="group flex flex-col justify-between border border-heritage-border bg-heritage-paper p-6 text-left transition-colors hover:border-caodai-ochre"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
                <ScrollText className="h-4 w-4" />
                <span>Văn Bản Mẫu</span>
              </span>
              <span className="border border-caodai-ochreBorder bg-caodai-ochreSubtle px-2 py-0.5 text-[11px] font-bold text-caodai-ochre">
                {SO_VAN_ITEMS.length} mẫu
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
            <span>Xem danh sách sớ</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        {/* Mục nhỏ 2: Nghi Tiết Các Đàn Cúng (Bảng Xướng) */}
        <Link
          href="/composer/nghi-tiet"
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
        </Link>
      </div>
    </div>
  );
}
