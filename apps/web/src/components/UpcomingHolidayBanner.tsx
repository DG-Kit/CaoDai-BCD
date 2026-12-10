'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, ScrollText } from 'lucide-react';
import {
  convertSolar2Lunar,
  ReligiousEventItem,
  VERIFIED_RELIGIOUS_EVENTS,
} from '@caodai-bcd/shared';

interface ResolvedHoliday {
  event: ReligiousEventItem;
  startDate: Date;
  endDate: Date;
  daysUntil: number;
  isOngoing: boolean;
  isThisMonth: boolean;
  solarLabel: string;
  imageUrl: string;
  soVanHref: string;
  accentBgClass: string;
  accentTextClass: string;
}

const HOLIDAY_VISUALS: Record<
  string,
  { imageUrl: string; soVanHref: string; accentBgClass: string; accentTextClass: string }
> = {
  VIA_DUC_CHI_TON: {
    imageUrl: '/images/thien-nhan.jpg',
    soVanHref: '/composer/so-van/td-8-1-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  THUONG_NGUON: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-15-1-ty',
    accentBgClass: 'bg-caodai-vermilion text-white',
    accentTextClass: 'text-[#F5B7B1]',
  },
  VIA_THAI_THUONG_DAO_TO: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-15-2-ty',
    accentBgClass: 'bg-caodai-indigo text-white',
    accentTextClass: 'text-[#B8D4F5]',
  },
  KY_NIEM_GIAO_TONG_DAC_DAO: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-25-2-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  KY_NIEM_GIAO_TONG_THO_PHONG: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-13-3-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  PHAT_DAN_THICH_CA: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-8-4-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  KY_NIEM_RA_TINH_GIAO_TONG: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-15-5-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  SINH_NHAT_GIAO_TONG: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-25-5-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  KY_NIEM_THUONG_CHUONG_PHAP_DANG_TIEN: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-29-5-ngo',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  TRUNG_NGUON: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-15-7-ty',
    accentBgClass: 'bg-caodai-vermilion text-white',
    accentTextClass: 'text-[#F5B7B1]',
  },
  VIA_DUC_DIEU_TRI_KIM_MAU: {
    imageUrl: '/images/dieu-tri-buu-dien.jpg',
    soVanHref: '/composer/so-van/td-15-8-ty',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  },
  HA_NGUON_KHAI_DAO: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-15-10-ty',
    accentBgClass: 'bg-caodai-vermilion text-white',
    accentTextClass: 'text-[#F5B7B1]',
  },
  GIANG_SINH_GIA_TO: {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van/td-26-12-ty',
    accentBgClass: 'bg-caodai-vermilion text-white',
    accentTextClass: 'text-[#F5B7B1]',
  },
};

function formatSolarRange(start: Date, end: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const sd = pad(start.getDate());
  const sm = pad(start.getMonth() + 1);
  const sy = start.getFullYear();

  if (start.getTime() === end.getTime()) {
    return `${sd}/${sm}/${sy} Dương lịch`;
  }
  const ed = pad(end.getDate());
  const em = pad(end.getMonth() + 1);
  if (sm === em) {
    return `${sd} – ${ed}/${sm}/${sy} Dương lịch`;
  }
  return `${sd}/${sm} – ${ed}/${em}/${sy} Dương lịch`;
}

function findNextHoliday(now: Date): ResolvedHoliday | null {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  const matches: Array<{
    event: ReligiousEventItem;
    startDate: Date;
    endDate: Date;
  }> = [];

  for (const event of VERIFIED_RELIGIOUS_EVENTS) {
    if (!event.isLunar && event.solarMonth && event.solarDayStart) {
      const mIdx = event.solarMonth - 1;
      const dStart = event.solarDayStart;
      const dEnd = event.solarDayEnd ?? dStart;

      let year = currentYear;
      let endDate = new Date(year, mIdx, dEnd);
      if (endDate < today) {
        year = currentYear + 1;
        endDate = new Date(year, mIdx, dEnd);
      }
      const startDate = new Date(year, mIdx, dStart);
      matches.push({ event, startDate, endDate });
    } else if (event.isLunar && event.lunarMonth && event.lunarDayStart) {
      const targetMonth = event.lunarMonth;
      const targetStart = event.lunarDayStart;
      const targetEnd = event.lunarDayEnd ?? targetStart;

      let foundStart: Date | null = null;
      let foundEnd: Date | null = null;

      // Quét 370 ngày kể từ hôm qua để bắt kịp sự kiện đang diễn ra hoặc sắp tới
      for (let offset = -2; offset <= 370; offset++) {
        const d = new Date(today);
        d.setDate(today.getDate() + offset);
        const lunar = convertSolar2Lunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
        if (lunar.leap) continue;

        if (lunar.month === targetMonth && lunar.day === targetStart && !foundStart) {
          foundStart = d;
        }
        if (lunar.month === targetMonth && lunar.day === targetEnd) {
          if (d >= today) {
            foundEnd = d;
            if (!foundStart) {
              foundStart = new Date(d);
              foundStart.setDate(d.getDate() - (targetEnd - targetStart));
            }
            break;
          } else {
            foundStart = null;
          }
        }
      }

      if (foundStart && foundEnd) {
        matches.push({ event, startDate: foundStart, endDate: foundEnd });
      }
    }
  }

  if (matches.length === 0) return null;

  matches.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  const next = matches[0]!;

  const diffMs = next.startDate.getTime() - today.getTime();
  const daysUntil = Math.max(0, Math.round(diffMs / 86400000));
  const isOngoing = today >= next.startDate && today <= next.endDate;
  const isThisMonth =
    (next.startDate.getFullYear() === currentYear && next.startDate.getMonth() === currentMonth) ||
    (next.endDate.getFullYear() === currentYear && next.endDate.getMonth() === currentMonth);

  const visual = HOLIDAY_VISUALS[next.event.code] ?? {
    imageUrl: '/images/toa-thanh-ben-tre.jpg',
    soVanHref: '/composer/so-van',
    accentBgClass: 'bg-caodai-ochre text-white',
    accentTextClass: 'text-[#F6D58E]',
  };

  return {
    event: next.event,
    startDate: next.startDate,
    endDate: next.endDate,
    daysUntil,
    isOngoing,
    isThisMonth,
    solarLabel: formatSolarRange(next.startDate, next.endDate),
    ...visual,
  };
}

export function UpcomingHolidayBanner() {
  const holiday = useMemo(() => findNextHoliday(new Date()), []);

  if (!holiday) return null;

  const statusText = holiday.isOngoing
    ? 'Đang diễn ra hôm nay'
    : holiday.isThisMonth
      ? `Trong tháng này • Còn ${holiday.daysUntil} ngày`
      : `Đại lễ sắp tới • Còn ${holiday.daysUntil} ngày`;

  return (
    <section
      aria-label="Thông báo ngày lễ lớn trong đạo"
      className="relative overflow-hidden border border-heritage-border bg-[#1D1510]"
    >
      {/* Ảnh nền di sản gắn với ngày lễ */}
      <img
        src={holiday.imageUrl}
        alt={holiday.event.title}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-50"
      />

      {/* Lớp phủ chuyển sắc ấm tối bảo đảm độ tương phản chữ cao */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#17110D]/95 via-[#211812]/85 to-[#211812]/45"
      />

      <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-8">
        <div className="max-w-3xl space-y-2.5">
          <h2 className="font-serif text-xl font-bold leading-snug text-[#FDFBF7] sm:text-2xl lg:text-[26px]">
            {holiday.event.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tabular-nums sm:text-sm">
            <span className={`px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${holiday.accentBgClass}`}>
              {statusText}
            </span>
            <span className={`font-semibold ${holiday.accentTextClass}`}>
              {holiday.event.dateRangeStr}
            </span>
            {holiday.event.isLunar && (
              <span className="text-[#EDE6DE]/80">
                ({holiday.solarLabel})
              </span>
            )}
          </div>

          <p className="max-w-[65ch] text-sm leading-relaxed text-[#EDE6DE]/90">
            {holiday.event.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 border border-[#FDFBF7]/35 bg-[#2A1F18]/85 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FDFBF7] transition-colors hover:border-[#FDFBF7] hover:bg-[#3A2B21]"
          >
            <Calendar className="h-4 w-4 text-[#F6D58E]" />
            <span>Xem Lịch Đạo</span>
          </Link>

          <Link
            href={holiday.soVanHref}
            className="inline-flex items-center gap-2 bg-caodai-vermilion px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-caodai-vermilion/90"
          >
            <ScrollText className="h-4 w-4" />
            <span>Xem Sớ Đại Lễ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
