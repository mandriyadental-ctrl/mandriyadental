import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { CLINIC_CONFIG } from '../data/config';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  addDays,
  formatAppointmentDate,
  formatFullAriaDate,
  getCalendarGridDays,
  isBeforeDay,
  isSameDay,
  MONTH_FULL,
  MONTH_SHORT,
  parseISODate,
  startOfLocalDay,
  toISODate,
  WEEKDAY_MIN,
} from '../utils/date';
import { IconCalendar } from './PremiumIcons';

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
}

const isSundayClosed = CLINIC_CONFIG.timings.isSundayClosed;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction === 0 ? 0 : direction * 18,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction === 0 ? 0 : direction * -18,
    opacity: 0,
  }),
};

export const DatePicker: React.FC<DatePickerProps> = ({
  id,
  value,
  onChange,
  placeholder = 'Select a date',
  ariaInvalid = false,
  ariaDescribedBy,
}) => {
  const reducedMotion = useReducedMotion();
  const today = startOfLocalDay(new Date());
  const selectedDate = parseISODate(value);

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [viewMode, setViewMode] = useState<'days' | 'months'>('days');
  const [viewYear, setViewYear] = useState(() => (selectedDate ?? today).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (selectedDate ?? today).getMonth());
  const [slideDir, setSlideDir] = useState(0);
  const [focusedISO, setFocusedISO] = useState(() => toISODate(selectedDate ?? today));

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const shouldFocusGridRef = useRef(false);

  const popoverId = useId();
  const headingId = useId();

  const isDateDisabled = (date: Date): boolean => {
    if (isBeforeDay(date, today)) return true;
    if (isSundayClosed && date.getDay() === 0) return true;
    return false;
  };

  // Find the next open day starting from tomorrow
  const tomorrow = addDays(today, 1);
  const nextOpenDate = isDateDisabled(tomorrow) ? addDays(tomorrow, 1) : tomorrow;
  const nextOpenLabel =
    isSundayClosed && tomorrow.getDay() === 0 ? 'Next Mon' : 'Tomorrow';

  const getFirstValidDayInMonth = (year: number, month: number): Date => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const candidate = new Date(year, month, d);
      if (!isDateDisabled(candidate)) return candidate;
    }
    return new Date(year, month, 1);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Capture Escape before AppointmentModal's window listener closes the whole modal
  useEffect(() => {
    if (!open) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onEscape, { capture: true });
    return () => window.removeEventListener('keydown', onEscape, { capture: true });
  }, [open]);

  // Move keyboard focus into the active day cell when requested
  useEffect(() => {
    if (!open || viewMode !== 'days' || !shouldFocusGridRef.current) return;
    shouldFocusGridRef.current = false;
    const targetBtn = gridContainerRef.current?.querySelector<HTMLButtonElement>(
      `[data-active-month="true"] button[data-date="${focusedISO}"]`
    );
    targetBtn?.focus({ preventScroll: true });
  }, [open, viewMode, viewYear, viewMonth, focusedISO]);

  const openCalendar = (focusGrid = false) => {
    const base =
      selectedDate && !isBeforeDay(selectedDate, today) ? selectedDate : today;
    const initialFocus = isDateDisabled(base)
      ? getFirstValidDayInMonth(base.getFullYear(), base.getMonth())
      : base;

    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 380 && spaceAbove > spaceBelow);
    }

    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setViewMode('days');
    setSlideDir(0);
    setFocusedISO(toISODate(initialFocus));
    shouldFocusGridRef.current = focusGrid;
    setOpen(true);
  };

  const selectDate = (date: Date) => {
    if (isDateDisabled(date)) return;
    onChange(toISODate(date));
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const clearSelection = () => {
    onChange('');
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const canGoPrevYear = viewYear > today.getFullYear();

  const shiftMonth = (delta: number) => {
    if (delta < 0 && !canGoPrevMonth) return;
    const target = new Date(viewYear, viewMonth + delta, 1);
    const targetYear = target.getFullYear();
    const targetMonth = target.getMonth();
    const nextFocus =
      selectedDate &&
      selectedDate.getFullYear() === targetYear &&
      selectedDate.getMonth() === targetMonth &&
      !isDateDisabled(selectedDate)
        ? selectedDate
        : getFirstValidDayInMonth(targetYear, targetMonth);
    setSlideDir(delta > 0 ? 1 : -1);
    setViewYear(targetYear);
    setViewMonth(targetMonth);
    setFocusedISO(toISODate(nextFocus));
  };

  const shiftYear = (delta: number) => {
    if (delta < 0 && !canGoPrevYear) return;
    setViewYear((y) => y + delta);
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      openCalendar(true);
    }
  };

  const onGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentFocus = parseISODate(focusedISO) ?? today;
    let nextDate: Date;

    switch (e.key) {
      case 'ArrowLeft':
        nextDate = addDays(currentFocus, -1);
        break;
      case 'ArrowRight':
        nextDate = addDays(currentFocus, 1);
        break;
      case 'ArrowUp':
        nextDate = addDays(currentFocus, -7);
        break;
      case 'ArrowDown':
        nextDate = addDays(currentFocus, 7);
        break;
      case 'Home':
        nextDate = addDays(currentFocus, -currentFocus.getDay());
        break;
      case 'End':
        nextDate = addDays(currentFocus, 6 - currentFocus.getDay());
        break;
      case 'PageUp': {
        const candidate = new Date(
          currentFocus.getFullYear(),
          currentFocus.getMonth() - 1,
          Math.min(
            currentFocus.getDate(),
            new Date(currentFocus.getFullYear(), currentFocus.getMonth(), 0).getDate()
          )
        );
        nextDate = isBeforeDay(candidate, today) ? today : candidate;
        break;
      }
      case 'PageDown': {
        const daysInNextMonth = new Date(
          currentFocus.getFullYear(),
          currentFocus.getMonth() + 2,
          0
        ).getDate();
        nextDate = new Date(
          currentFocus.getFullYear(),
          currentFocus.getMonth() + 1,
          Math.min(currentFocus.getDate(), daysInNextMonth)
        );
        break;
      }
      default:
        return;
    }

    e.preventDefault();
    if (isBeforeDay(nextDate, today)) return;

    const nextMonthIdx = nextDate.getMonth();
    const nextYearVal = nextDate.getFullYear();
    if (nextYearVal !== viewYear || nextMonthIdx !== viewMonth) {
      const forward =
        nextYearVal > viewYear ||
        (nextYearVal === viewYear && nextMonthIdx > viewMonth);
      setSlideDir(forward ? 1 : -1);
      setViewYear(nextYearVal);
      setViewMonth(nextMonthIdx);
    }

    shouldFocusGridRef.current = true;
    setFocusedISO(toISODate(nextDate));
  };

  const gridDays = getCalendarGridDays(viewYear, viewMonth);
  const displayValue = value ? formatAppointmentDate(value) : '';
  const monthKey = `${viewYear}-${viewMonth}`;

  return (
    <div ref={wrapRef} className="relative mt-1.5">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={popoverId}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        onClick={() => (open ? setOpen(false) : openCalendar(false))}
        onKeyDown={onTriggerKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-left text-sm transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
          ariaInvalid
            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
            : open
              ? 'border-[#7CB342] bg-white ring-2 ring-[#7CB342]/20'
              : 'border-slate-200 focus:border-[#7CB342] focus:ring-[#7CB342]/20'
        }`}
      >
        <span className={`truncate ${displayValue ? 'text-slate-900' : 'text-slate-400'}`}>
          {displayValue || placeholder}
        </span>
        <IconCalendar className="h-4 w-4 shrink-0 text-[#558B2F]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={popoverId}
            role="dialog"
            aria-modal="false"
            aria-labelledby={headingId}
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: openUpward ? 6 : -6, scale: 0.97 }
            }
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: openUpward ? 6 : -6, scale: 0.97 }
            }
            transition={{ duration: reducedMotion ? 0.1 : 0.16, ease: 'easeOut' }}
            style={{ transformOrigin: openUpward ? 'bottom left' : 'top left' }}
            className={`absolute left-0 z-40 w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#7CB342]/25 bg-white p-3.5 shadow-[0_20px_48px_-12px_rgba(24,48,12,0.34)] sm:w-[308px] ${
              openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
            }`}
          >
            {/* Calendar Header: Prev / Month-Year Toggle / Next */}
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => (viewMode === 'days' ? shiftMonth(-1) : shiftYear(-1))}
                disabled={viewMode === 'days' ? !canGoPrevMonth : !canGoPrevYear}
                aria-label={viewMode === 'days' ? 'Previous month' : 'Previous year'}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-colors hover:border-[#7CB342]/40 hover:bg-[#F1F8E9] hover:text-[#3E6B1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-slate-200/80 disabled:hover:bg-transparent disabled:hover:text-slate-600"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                id={headingId}
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === 'days' ? 'months' : 'days'))
                }
                aria-label={
                  viewMode === 'days'
                    ? `${MONTH_FULL[viewMonth]} ${viewYear}, switch to month picker`
                    : `${viewYear}, switch back to day grid`
                }
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 font-display text-sm font-bold text-slate-900 transition-colors hover:bg-[#F1F8E9] hover:text-[#3E6B1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
              >
                <span>
                  {viewMode === 'days' ? `${MONTH_FULL[viewMonth]} ${viewYear}` : viewYear}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#558B2F] transition-transform duration-200 ${
                    viewMode === 'months' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => (viewMode === 'days' ? shiftMonth(1) : shiftYear(1))}
                aria-label={viewMode === 'days' ? 'Next month' : 'Next year'}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-colors hover:border-[#7CB342]/40 hover:bg-[#F1F8E9] hover:text-[#3E6B1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {viewMode === 'months' ? (
              <div className="grid grid-cols-3 gap-1.5 py-1.5">
                {MONTH_SHORT.map((label, monthIdx) => {
                  const isPastMonth =
                    viewYear < today.getFullYear() ||
                    (viewYear === today.getFullYear() && monthIdx < today.getMonth());
                  const isCurrentView = monthIdx === viewMonth;
                  const isThisMonth =
                    viewYear === today.getFullYear() && monthIdx === today.getMonth();

                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={isPastMonth}
                      onClick={() => {
                        setSlideDir(0);
                        setViewMonth(monthIdx);
                        setViewMode('days');
                        const nextFocus =
                          selectedDate &&
                          selectedDate.getFullYear() === viewYear &&
                          selectedDate.getMonth() === monthIdx &&
                          !isDateDisabled(selectedDate)
                            ? selectedDate
                            : getFirstValidDayInMonth(viewYear, monthIdx);
                        shouldFocusGridRef.current = true;
                        setFocusedISO(toISODate(nextFocus));
                      }}
                      className={`relative rounded-xl py-2.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] ${
                        isPastMonth
                          ? 'cursor-not-allowed text-slate-300'
                          : isCurrentView
                            ? 'bg-[#7CB342] text-white shadow-[0_6px_14px_-4px_rgba(124,179,66,0.55)]'
                            : isThisMonth
                              ? 'border border-[#7CB342]/40 bg-[#F7FBF3] text-[#3E6B1C] hover:bg-[#EAF5DD]'
                              : 'text-slate-700 hover:bg-[#F1F8E9] hover:text-[#3E6B1C]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                {/* Weekday Header */}
                <div className="mb-1 grid grid-cols-7 text-center">
                  {WEEKDAY_MIN.map((day, idx) => (
                    <span
                      key={day}
                      className={`flex h-6 items-center justify-center text-[11px] font-semibold tracking-wider uppercase ${
                        idx === 0 && isSundayClosed ? 'text-slate-400/80' : 'text-slate-500'
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>

                {/* Animated 6x7 Day Grid */}
                <div
                  ref={gridContainerRef}
                  role="grid"
                  aria-labelledby={headingId}
                  onKeyDown={onGridKeyDown}
                  className="relative -mx-1 -my-1 overflow-hidden px-1 py-1"
                >
                  <AnimatePresence mode="popLayout" initial={false} custom={slideDir}>
                    <motion.div
                      key={monthKey}
                      data-active-month="true"
                      custom={slideDir}
                      variants={reducedMotion ? undefined : slideVariants}
                      initial={reducedMotion ? false : 'enter'}
                      animate="center"
                      exit={reducedMotion ? undefined : 'exit'}
                      transition={{
                        duration: reducedMotion ? 0 : 0.16,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="grid grid-cols-7 gap-y-0.5"
                    >
                      {gridDays.map((date) => {
                        const iso = toISODate(date);
                        const inCurrentMonth = date.getMonth() === viewMonth;
                        const isToday = isSameDay(date, today);
                        const isSelected = Boolean(
                          selectedDate && isSameDay(date, selectedDate)
                        );
                        const isPast = isBeforeDay(date, today);
                        const isClosedSunday = isSundayClosed && date.getDay() === 0;
                        const disabled = isPast || isClosedSunday;
                        const isRovingFocus = iso === focusedISO;

                        let cellStyle =
                          'font-medium text-slate-700 hover:bg-[#F1F8E9] hover:text-[#3E6B1C]';

                        if (isSelected) {
                          cellStyle =
                            'bg-[#7CB342] font-semibold text-white shadow-[0_6px_14px_-4px_rgba(124,179,66,0.65)] hover:bg-[#689F38]';
                        } else if (disabled) {
                          cellStyle = isPast
                            ? 'cursor-not-allowed text-slate-300/75'
                            : 'cursor-not-allowed text-slate-300';
                        } else if (isToday) {
                          cellStyle =
                            'border border-[#7CB342]/45 bg-[#F7FBF3] font-semibold text-[#3E6B1C] hover:bg-[#EAF5DD]';
                        } else if (!inCurrentMonth) {
                          cellStyle =
                            'text-slate-300 hover:bg-[#F7FBF3] hover:text-slate-500';
                        }

                        const ariaLabel = isClosedSunday && !isPast
                          ? `${formatFullAriaDate(date)}, Clinic closed on Sunday`
                          : formatFullAriaDate(date);

                        return (
                          <div
                            key={iso}
                            role="gridcell"
                            aria-selected={isSelected}
                            className="flex items-center justify-center px-0.5"
                          >
                            <button
                              type="button"
                              data-date={iso}
                              tabIndex={isRovingFocus ? 0 : -1}
                              aria-label={ariaLabel}
                              aria-disabled={disabled}
                              aria-current={isToday ? 'date' : undefined}
                              title={
                                isClosedSunday && !isPast
                                  ? 'Clinic closed on Sundays'
                                  : undefined
                              }
                              onClick={() => {
                                if (!disabled) selectDate(date);
                              }}
                              className={`relative flex h-9 w-full items-center justify-center rounded-xl text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] ${cellStyle}`}
                            >
                              <span>{date.getDate()}</span>
                              {isToday && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                                    isSelected
                                      ? 'bg-white'
                                      : disabled
                                        ? 'bg-slate-300'
                                        : 'bg-[#7CB342]'
                                  }`}
                                />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            )}

            {/* Quick-Select Footer */}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isDateDisabled(today)}
                  onClick={() => selectDate(today)}
                  className="rounded-lg bg-[#F1F8E9] px-2.5 py-1 text-xs font-semibold text-[#3E6B1C] transition-colors hover:bg-[#DCEDC8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => selectDate(nextOpenDate)}
                  className="rounded-lg bg-[#F1F8E9] px-2.5 py-1 text-xs font-semibold text-[#3E6B1C] transition-colors hover:bg-[#DCEDC8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                >
                  {nextOpenLabel}
                </button>
              </div>

              {value ? (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                >
                  Clear
                </button>
              ) : isSundayClosed ? (
                <span className="text-[11px] font-medium text-slate-400">
                  Sun: Closed
                </span>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
