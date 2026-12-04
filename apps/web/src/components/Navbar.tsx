'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Calendar,
  MapPin,
  FileEdit,
  Search,
  Info,
  Menu,
  X,
  Home,
  FileText,
} from 'lucide-react';
import { CoPhapEmblem } from '@/components/CoPhap';
import { TamGiaoStripe } from '@/components/ThienNhan';
import { ThemeToggle } from '@/components/ThemeToggle';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Trang Chủ', icon: Home },
    { href: '/library', label: 'Kinh Sách', icon: BookOpen },
    { href: '/tai-lieu', label: 'Tài Liệu', icon: FileText },
    { href: '/calendar', label: 'Lịch', icon: Calendar },
    { href: '/to-dinh', label: 'Tòa Thánh Bến Tre', icon: MapPin },
    { href: '/composer', label: 'Biểu Mẫu', icon: FileEdit },
    { href: '/research', label: 'Đạo Sử', icon: Search },
  ];

  return (
    <header className="sticky top-0 z-40 bg-heritage-paper/95 backdrop-blur-sm border-b border-heritage-border transition-colors print:hidden">
      {/* Dải 3 màu sắc chủ đạo Tam Giáo Cao Đài (Vàng - Xanh - Đỏ) ở đầu Header */}
      <TamGiaoStripe className="h-1.5 w-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo nhận diện: Biểu tượng Cổ Pháp Tam Giáo Cao Đài */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center space-x-3 group py-2"
        >
          <CoPhapEmblem className="w-10 h-10 shrink-0 group-hover:scale-105 transition-transform" />
          <div>
            <span className="block text-lg font-serif font-bold text-heritage-wood leading-tight">
              Thư Viện Số
            </span>
            <span className="block text-xs uppercase tracking-wider text-caodai-ochre font-semibold">
              Đạo Cao Đài
            </span>
          </div>
        </Link>

        {/* Menu Các Phân Hệ Trên Desktop */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5 text-xs font-semibold">
          {navLinks.slice(1).map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-1.5 px-2.5 lg:px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-heritage-wood text-heritage-paper font-bold shadow-xs'
                    : 'text-heritage-woodLight hover:text-heritage-wood hover:bg-heritage-parchment'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Nút Giới thiệu, Dark Mode Toggle & Toggle Menu Mobile */}
        <div className="flex items-center space-x-2 sm:space-x-2.5">
          {/* Nút Chuyển Đổi Dark/Light Mode */}
          <ThemeToggle />

          <Link
            href="/about"
            className="hidden sm:flex text-xs uppercase tracking-wider font-semibold text-heritage-woodLight hover:text-heritage-wood items-center space-x-1 border border-heritage-border rounded-lg px-2.5 py-1.5 hover:bg-heritage-parchment transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Giới Thiệu</span>
          </Link>

          {/* Nút Hamburger Toggle Mobile với hiệu ứng chuyển icon & nhấn mượt */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden relative w-9 h-9 flex items-center justify-center rounded-lg border border-heritage-border bg-heritage-parchment text-heritage-wood transition-all duration-200 hover:border-caodai-ochre active:scale-95"
          >
            <Menu
              className={`w-5 h-5 absolute transition-all duration-200 ease-out ${
                mobileMenuOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
              }`}
            />
            <X
              className={`w-5 h-5 absolute transition-all duration-200 ease-out ${
                mobileMenuOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer: Đóng/mở mượt theo grid-rows + opacity */}
      <div
        className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileMenuOpen
            ? 'grid-rows-[1fr] opacity-100 border-t border-heritage-border shadow-lg'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        } bg-heritage-paper`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="overflow-hidden">
          <div className="px-4 pt-3 pb-6 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3.5 py-3 rounded-lg text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                    isActive
                      ? 'bg-heritage-wood text-heritage-paper font-bold'
                      : 'text-heritage-wood hover:bg-heritage-parchment'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-heritage-border flex items-center justify-between px-2">
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-heritage-woodLight hover:text-heritage-wood py-1"
              >
                <Info className="w-4 h-4" />
                <span>Giới Thiệu Dự Án</span>
              </Link>

              <ThemeToggle showLabel />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
