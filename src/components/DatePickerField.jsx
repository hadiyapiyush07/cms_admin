import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  getLocalTodayString,
  toDateInputString,
  formatDisplayDate,
} from '../utils/dateUtils';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Custom calendar modal picker that strictly disables dates outside [minDate, maxDate] on mobile & desktop
const DatePickerField = ({
  id,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = 'Select date',
  title,
  labelTitle = 'Select Date',
  disabled = false,
  className = '',
  showTodayButton = true,
  showClearButton = false,
  hideIcon = false,
}) => {
  const [open, setOpen] = useState(false);

  const todayStr = getLocalTodayString();
  const [todayYear, todayMonth] = todayStr.split('-').map(Number);

  const normValue = toDateInputString(value);
  const normMin = toDateInputString(minDate);
  const normMax = toDateInputString(maxDate);

  const [maxY, maxM] = normMax ? normMax.split('-').map(Number) : [todayYear + 10, 12];
  const [minY, minM] = normMin ? normMin.split('-').map(Number) : [1950, 1];

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth - 1);

  const openPicker = () => {
    if (disabled) return;
    let seed = normValue || (normMax && todayStr > normMax ? normMax : todayStr);
    if (normMin && seed < normMin) seed = normMin;
    if (normMax && seed > normMax) seed = normMax;

    const [sy, sm] = seed.split('-').map(Number);
    setViewYear(sy);
    setViewMonth(sm - 1);
    setOpen(true);
  };

  const years = [];
  for (let y = maxY; y >= minY; y--) years.push(y);

  const isPrevDisabled = viewYear < minY || (viewYear === minY && viewMonth <= minM - 1);
  const isNextDisabled = viewYear > maxY || (viewYear === maxY && viewMonth >= maxM - 1);

  const handlePrevMonth = () => {
    if (isPrevDisabled) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isNextDisabled) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (e) => {
    const chosenYear = Number(e.target.value);
    setViewYear(chosenYear);
    if (chosenYear === maxY && viewMonth > maxM - 1) {
      setViewMonth(maxM - 1);
    } else if (chosenYear === minY && viewMonth < minM - 1) {
      setViewMonth(minM - 1);
    }
  };

  const handleMonthChange = (e) => {
    const chosenMonth = Number(e.target.value);
    if (viewYear === maxY && chosenMonth > maxM - 1) return;
    if (viewYear === minY && chosenMonth < minM - 1) return;
    setViewMonth(chosenMonth);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const isDateDisabled = (iso) => {
    if (normMin && iso < normMin) return true;
    if (normMax && iso > normMax) return true;
    return false;
  };

  const selectDate = (iso) => {
    if (!iso || isDateDisabled(iso)) return;
    onChange(iso);
    setOpen(false);
  };

  const canSelectToday = showTodayButton && !isDateDisabled(todayStr);

  return (
    <>
      <button
        id={id}
        type="button"
        onClick={openPicker}
        disabled={disabled}
        title={title}
        className={`w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition flex items-center justify-between gap-2 text-left cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed ${className}`}
      >
        <span className={normValue ? 'text-slate-800 font-medium truncate' : 'text-slate-400 truncate'}>
          {normValue ? formatDisplayDate(normValue) : placeholder}
        </span>
        {!hideIcon && <CalendarDays size={16} className="text-blue-600 flex-shrink-0" />}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-slate-900 via-blue-900 to-blue-950 text-white flex items-center justify-between">
              <div>
                <p className="text-sm font-bold leading-tight">{labelTitle}</p>
                {normMax && (
                  <p className="text-[11px] text-blue-200 mt-0.5">
                    Max allowed: {formatDisplayDate(normMax)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close calendar"
                className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Month & Year Controls */}
            <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={isPrevDisabled}
                aria-label="Previous month"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="flex items-center gap-1.5 flex-1 justify-center">
                <select
                  value={viewMonth}
                  onChange={handleMonthChange}
                  aria-label="Select month"
                  className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {MONTHS.map((mName, idx) => {
                    const disabledMonth =
                      (viewYear === maxY && idx > maxM - 1) ||
                      (viewYear === minY && idx < minM - 1);
                    return (
                      <option key={mName} value={idx} disabled={disabledMonth}>
                        {mName}
                      </option>
                    );
                  })}
                </select>
                <select
                  value={viewYear}
                  onChange={handleYearChange}
                  aria-label="Select year"
                  className="border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                disabled={isNextDisabled}
                aria-label="Next month"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 px-4 pt-2 pb-1 text-center">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="text-[11px] font-semibold text-slate-400 py-1">
                  {wd}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1 px-4 pb-3">
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-9" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const cellIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const outOfBounds = isDateDisabled(cellIso);
                const isToday = cellIso === todayStr;
                const isSelected = cellIso === normValue;

                return (
                  <button
                    key={cellIso}
                    type="button"
                    disabled={outOfBounds}
                    aria-disabled={outOfBounds}
                    onClick={() => selectDate(cellIso)}
                    className={`h-9 w-full rounded-lg text-xs font-semibold transition flex items-center justify-center ${
                      outOfBounds
                        ? 'text-slate-300 bg-slate-50/70 cursor-not-allowed pointer-events-none opacity-60'
                        : isSelected
                          ? 'bg-blue-600 text-white shadow-sm cursor-pointer'
                          : isToday
                            ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-500 hover:bg-blue-100 cursor-pointer'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-blue-700 cursor-pointer'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
              {canSelectToday ? (
                <button
                  type="button"
                  onClick={() => selectDate(todayStr)}
                  className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Select Today
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">
                  {normMax ? `Up to ${formatDisplayDate(normMax)}` : 'Pick a date'}
                </span>
              )}

              <div className="flex items-center gap-2">
                {showClearButton && normValue && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      setOpen(false);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700 px-2.5 py-1.5 rounded-lg hover:bg-slate-200/60 transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DatePickerField;
