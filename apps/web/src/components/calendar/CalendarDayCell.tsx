'use client';

import React from 'react';
import { DayCalendarInfo, ReligiousEventItem } from '@caodai-bcd/shared';

interface CalendarDayCellProps {
  day: DayCalendarInfo;
  events: ReligiousEventItem[];
  isSelected: boolean;
  isToday: boolean;
  showCanChi: boolean;
  onSelect: () => void;
}

export function CalendarDayCell({
  day,
  events,
  isSelected,
  isToday,
  showCanChi,
  onSelect,
}: CalendarDayCellProps) {
  const isSunday = day.dayOfWeek === 0;

  // Ngày 1 âm lịch (Sóc) hoặc ngày 15 âm lịch (Vọng)
  const isSoc = day.lunar.day === 1;
  const isVong = day.lunar.day === 15;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`
        group relative flex flex-col justify-between p-1 sm:p-2.5
        min-h-[72px] sm:min-h-[112px] lg:min-h-[120px]
        overflow-hidden text-left transition-all duration-150 active:scale-[0.98] border
        ${
          isSelected
            ? 'bg-heritage-subtle border-caodai-vermilion ring-1 ring-caodai-vermilion z-10'
            : isToday
            ? 'bg-heritage-subtle border-heritage-borderStrong ring-1 ring-caodai-ochre/50'
            : 'bg-heritage-paper border-heritage-border hover:bg-heritage-subtle hover:border-caodai-ochre/60'
        }
      `}
    >
      {/* 1. Hàng trên: Số ngày Dương Lịch & Số ngày Âm Lịch */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between w-full gap-0.5">
        <div className="flex items-baseline justify-between sm:justify-start gap-1">
          <span
            className={`
              text-sm sm:text-xl lg:text-2xl font-serif font-bold leading-none tracking-tight
              ${isSunday ? 'text-caodai-vermilion' : 'text-heritage-wood'}
              ${isToday ? 'underline decoration-caodai-vermilion decoration-2 underline-offset-2 sm:no-underline' : ''}
            `}
          >
            {day.solarDay}
          </span>
          {isToday && (
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider text-caodai-vermilion bg-caodai-vermilionSubtle border border-caodai-vermilionBorder px-1.5 py-0.5 rounded leading-none">
              Nay
            </span>
          )}
          {/* Ngày Âm trên mobile (gọn ngay góc phải trên, không chữ ÂL để khỏi tràn) */}
          <span
            className={`sm:hidden font-sans text-[10px] font-semibold tabular-nums leading-none ${
              isSoc || isVong ? 'text-caodai-vermilion font-bold' : 'text-heritage-woodLight'
            }`}
          >
            {isSoc ? `1/${day.lunar.month}` : day.lunar.day}
          </span>
        </div>

        {/* Số ngày Âm Lịch trên Desktop/Tablet */}
        <div className="hidden sm:block text-right">
          <span
            className={`font-sans text-xs font-semibold tabular-nums leading-none ${
              isSoc || isVong
                ? 'text-caodai-vermilion font-bold'
                : 'text-heritage-woodLight'
            }`}
          >
            {isSoc ? `1/${day.lunar.month} ÂL` : `${day.lunar.day} ÂL`}
          </span>
        </div>
      </div>

      {/* 2. Chỉ Báo Sóc / Vọng / Ăn Chay: Gọn gàng trên Mobile (không đè viền), đầy đủ trên Desktop */}
      <div className="flex flex-wrap items-center gap-0.5 sm:gap-1.5 my-0.5 sm:my-1 min-w-0 max-w-full">
        {/* Sóc Mùng 1 */}
        {isSoc && (
          <span className="inline-flex items-center px-1 sm:px-1.5 py-px sm:py-0.5 rounded-sm sm:rounded text-[9px] sm:text-xs font-bold leading-tight bg-heritage-wood text-heritage-paper max-w-full truncate">
            Sóc
          </span>
        )}

        {/* Vọng Rằm 15 */}
        {isVong && (
          <span className="inline-flex items-center px-1 sm:px-1.5 py-px sm:py-0.5 rounded-sm sm:rounded text-[9px] sm:text-xs font-bold leading-tight border border-caodai-vermilionBorder text-caodai-vermilion bg-caodai-vermilionSubtle max-w-full truncate">
            Vọng
          </span>
        )}

        {/* Ngày Ăn Chay */}
        {day.isFastingDay && (
          <span
            title={day.fastingNote || 'Ngày Ăn Chay'}
            className="inline-flex items-center px-1 sm:px-1.5 py-px sm:py-0.5 rounded-sm sm:rounded text-[9px] sm:text-xs font-semibold leading-tight bg-caodai-pineSubtle text-caodai-pine border border-caodai-pineBorder max-w-full truncate"
          >
            Chay
          </span>
        )}

        {/* Chấm báo có sự kiện trên Mobile */}
        {events.length > 0 && (
          <span
            className={`sm:hidden inline-block w-1.5 h-1.5 rounded-full shrink-0 ml-auto ${
              events[0]?.category === 'MAJOR_HOLIDAY' ? 'bg-caodai-vermilion' : 'bg-caodai-ochre'
            }`}
            aria-label="Có ngày lễ"
          />
        )}
      </div>

      {/* 3. Sự Kiện / Ngày Lễ Trong Ngày (Hiển thị text đầy đủ từ sm trở lên) */}
      <div className="hidden sm:block w-full my-0.5 space-y-1 overflow-hidden">
        {events.slice(0, 1).map((ev) => {
          const isMajor = ev.category === 'MAJOR_HOLIDAY';

          return (
            <div
              key={ev.code}
              title={`${ev.title} (${ev.dateRangeStr})`}
              className="flex items-center gap-1.5 text-xs font-medium text-heritage-wood bg-heritage-parchment px-2 py-0.5 rounded border border-heritage-border truncate"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isMajor ? 'bg-caodai-vermilion' : 'bg-caodai-ochre'
                }`}
              />
              <span className="truncate">
                {ev.title.replace('Đại lễ ', '').replace('Lễ Kỷ niệm ', '')}
              </span>
            </div>
          );
        })}

        {events.length > 1 && (
          <div className="text-xs font-medium text-heritage-muted pl-1 leading-none">
            +{events.length - 1} lễ khác
          </div>
        )}
      </div>

      {/* 4. Hàng đáy: Can Chi Ngày (Hiển thị từ sm trở lên) */}
      <div className="hidden sm:flex items-center justify-between w-full pt-1 border-t border-heritage-border text-xs">
        <span className="font-medium text-heritage-woodLight truncate">
          {showCanChi ? day.canChi.day : ''}
        </span>
        <span className="text-xs font-medium text-heritage-muted group-hover:text-caodai-vermilion transition-colors">
          Chi tiết
        </span>
      </div>
    </button>
  );
}
