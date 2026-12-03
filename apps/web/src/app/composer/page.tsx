'use client';

import React, { useState } from 'react';
import { FileEdit, ListOrdered, ScrollText } from 'lucide-react';
import { NghiTietExplorer } from '@/components/composer/NghiTietExplorer';

export default function ComposerBieuMauPage() {
  const [activeTab, setActiveTab] = useState<'NGHI_TIET' | 'LONG_SO'>('NGHI_TIET');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Tiêu đề trang Biểu Mẫu */}
      <div className="mb-8 border-b border-heritage-border pb-6 dark:border-heritage-dark-border">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre dark:text-caodai-yellow">
          <FileEdit className="h-4 w-4" />
          <span>Hành Lễ • Nghi Tiết & Văn Bản Mẫu</span>
        </div>
        <h1 className="mt-2 font-serif text-3xl font-bold text-heritage-ink sm:text-4xl dark:text-heritage-dark-ink">
          Biểu Mẫu
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-heritage-muted sm:text-base dark:text-heritage-dark-muted">
          Tổng hợp bảng xướng nghi tiết các đàn cúng, lòng sớ và văn bản mẫu phục vụ cho công việc hành lễ.
        </p>

        {/* Thanh chuyển phân mục */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('NGHI_TIET')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'NGHI_TIET'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-paper text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink'
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Nghi Tiết Đàn Cúng</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('LONG_SO')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'LONG_SO'
                ? 'border-caodai-vermilion bg-caodai-vermilion text-white'
                : 'border-heritage-border bg-heritage-paper text-heritage-ink hover:border-caodai-ochre dark:border-heritage-dark-border dark:bg-heritage-dark-paper dark:text-heritage-dark-ink'
            }`}
          >
            <ScrollText className="h-4 w-4" />
            <span>Lòng Sớ & Biểu Mẫu Hành Lễ</span>
          </button>
        </div>
      </div>

      {activeTab === 'NGHI_TIET' ? (
        <NghiTietExplorer />
      ) : (
        <div className="border border-heritage-border bg-heritage-paper p-10 text-center dark:border-heritage-dark-border dark:bg-heritage-dark-paper">
          <ScrollText className="mx-auto mb-3 h-9 w-9 text-caodai-ochre/70 dark:text-caodai-yellow/70" />
          <h2 className="font-serif text-xl font-bold text-heritage-ink dark:text-heritage-dark-ink">
            Lòng Sớ & Biểu Mẫu Hành Lễ
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-heritage-muted dark:text-heritage-dark-muted">
            Phân mục này sẽ trích lục các mẫu lòng sớ và văn bản hành lễ từ <em>Tài Liệu Lễ Nhạc Đường</em> để đồng đạo tra cứu và sử dụng trực tiếp.
          </p>
        </div>
      )}
    </div>
  );
}
