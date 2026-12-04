import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ListOrdered } from 'lucide-react';
import { NghiTietExplorer } from '@/components/composer/NghiTietExplorer';

export default function NghiTietPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-heritage-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre">
            <ListOrdered className="h-4 w-4" />
            <span>Biểu Mẫu • Bảng Xướng Hành Lễ</span>
          </div>

          <Link
            href="/composer"
            className="inline-flex items-center gap-1.5 border border-heritage-border bg-heritage-parchment/60 px-3 py-1.5 text-xs font-semibold text-heritage-wood transition-colors hover:border-caodai-ochre"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại danh mục Biểu Mẫu</span>
          </Link>
        </div>

        <h1 className="mt-2 font-serif text-3xl font-bold text-heritage-wood sm:text-4xl">
          Nghi Tiết Các Đàn Cúng
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-heritage-muted sm:text-base">
          Bảng xướng trình tự các bước hành lễ trong Đại Đàn, Trung Đàn, Tây Thiên Điện, Thượng Phướn và các lễ Cúng Vong, Tuần Cửu.
        </p>
      </div>

      <NghiTietExplorer />
    </div>
  );
}
