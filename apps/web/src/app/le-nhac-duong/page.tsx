import React from 'react';
import { FileText } from 'lucide-react';
import { LibraryExplorer } from '@/components/library/LibraryExplorer';

export const metadata = {
  title: 'Tài Liệu | Thư Viện Số Cao Đài',
  description:
    'Kho lưu trữ tài liệu, văn bản hướng dẫn, kỷ yếu và các tư liệu chuyên biệt thuộc Hội Thánh Cao Đài Ban Chỉnh Đạo.',
};

export default function LeNhacDuongPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Tiêu đề trang Tài Liệu */}
      <div className="mb-8 border-b border-heritage-border pb-6 dark:border-heritage-dark-border">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-caodai-ochre dark:text-caodai-yellow">
          <FileText className="h-4 w-4" />
          <span>Kho Lưu Trữ • Văn Bản & Tư Liệu</span>
        </div>
        <h1 className="mt-2 font-serif text-3xl font-bold text-heritage-ink sm:text-4xl dark:text-heritage-dark-ink">
          Tài Liệu
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-heritage-muted sm:text-base dark:text-heritage-dark-muted">
          Lưu trữ và tra cứu các tài liệu, văn bản hướng dẫn, kỷ yếu và các tư liệu chuyên biệt thuộc Hội Thánh Cao Đài Ban Chỉnh Đạo.
        </p>
      </div>

      <LibraryExplorer domain="LE_NHAC_DUONG" />
    </div>
  );
}
