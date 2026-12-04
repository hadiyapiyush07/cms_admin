import { useState, useEffect, useRef } from 'react';
import {
  X, Pencil, Trash2, Image, Plus, CalendarDays,
  ChevronLeft, ChevronRight, AlertCircle
} from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Local calendar date in YYYY-MM-DD (avoids UTC lag between midnight and 05:30 IST)
const getLocalTodayString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Extract YYYY-MM-DD cleanly from either YYYY-MM-DD or ISO timestamps
const toDateInputString = (value) => {
  if (!value || typeof value !== 'string') return '';
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Format YYYY-MM-DD as "DD MMM YYYY" using local calendar date
const formatDate = (dateString) => {
  if (!dateString) return '';
  const iso = toDateInputString(dateString);
  if (iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const localDate = new Date(y, m - 1, d);
    return localDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// Custom calendar modal picker that strictly disables all future dates on mobile & desktop
const EventDatePicker = ({ value, onChange, maxDate, placeholder = 'Select event date', id }) => {
  const [open, setOpen] = useState(false);

  const todayStr = maxDate || getLocalTodayString();
  const [maxYear, maxMonth, maxDay] = todayStr.split('-').map(Number);

  const normalizedValue = toDateInputString(value);
  const initialRefDate = (() => {
    if (normalizedValue && normalizedValue <= todayStr) {
      const [y, m] = normalizedValue.split('-').map(Number);
      return { year: y, month: m - 1 };
    }
    return { year: maxYear, month: maxMonth - 1 };
  })();

  const [viewYear, setViewYear] = useState(initialRefDate.year);
  const [viewMonth, setViewMonth] = useState(initialRefDate.month);

  const openPicker = () => {
    const target = normalizedValue && normalizedValue <= todayStr
      ? normalizedValue.split('-').map(Number)
      : [maxYear, maxMonth, maxDay];
    setViewYear(target[0]);
    setViewMonth(target[1] - 1);
    setOpen(true);
  };

  const isAtMaxMonth = viewYear > maxYear || (viewYear === maxYear && viewMonth >= maxMonth - 1);
  const minYear = Math.max(2000, maxYear - 25);
  const years = [];
  for (let y = maxYear; y >= minYear; y--) years.push(y);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > minYear) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isAtMaxMonth) return;
    if (viewMonth === 11) {
      const nextY = viewYear + 1;
      if (nextY <= maxYear) {
        setViewYear(nextY);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleYearChange = (e) => {
    const chosenYear = Number(e.target.value);
    setViewYear(chosenYear);
    if (chosenYear === maxYear && viewMonth > maxMonth - 1) {
      setViewMonth(maxMonth - 1);
    }
  };

  const handleMonthChange = (e) => {
    const chosenMonth = Number(e.target.value);
    if (viewYear === maxYear && chosenMonth > maxMonth - 1) return;
    setViewMonth(chosenMonth);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const selectDate = (isoDate) => {
    if (!isoDate || isoDate > todayStr) return;
    onChange(isoDate);
    setOpen(false);
  };

  return (
    <>
      <button
        id={id}
        type="button"
        onClick={openPicker}
        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className={normalizedValue ? 'text-slate-800 font-medium' : 'text-slate-400'}>
          {normalizedValue ? formatDate(normalizedValue) : placeholder}
        </span>
        <CalendarDays size={16} className="text-blue-600 flex-shrink-0" />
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
            <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <p className="text-sm font-bold leading-tight">Select Event Date</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Max allowed: {formatDate(todayStr)} (Today)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close calendar"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Month & Year Controls */}
            <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                disabled={viewYear <= minYear && viewMonth === 0}
                aria-label="Previous month"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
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
                    const isFutureMonth = viewYear === maxYear && idx > maxMonth - 1;
                    return (
                      <option key={mName} value={idx} disabled={isFutureMonth}>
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
                disabled={isAtMaxMonth}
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
                const isFuture = cellIso > todayStr;
                const isToday = cellIso === todayStr;
                const isSelected = cellIso === normalizedValue;

                return (
                  <button
                    key={cellIso}
                    type="button"
                    disabled={isFuture}
                    aria-disabled={isFuture}
                    onClick={() => selectDate(cellIso)}
                    className={`h-9 w-full rounded-lg text-xs font-semibold transition flex items-center justify-center ${
                      isFuture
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
              <button
                type="button"
                onClick={() => selectDate(todayStr)}
                className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                Select Today
              </button>
              <div className="flex items-center gap-2">
                {normalizedValue && (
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

const HandleGallery = () => {
  const [title, setTitle]           = useState('');
  const [date, setDate]             = useState('');
  const [coverFile, setCoverFile]   = useState(null);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [uploading, setUploading]   = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError]   = useState('');
  const successTimeout              = useRef(null);

  const [events, setEvents]         = useState([]);
  const [loading, setLoading]       = useState(true);

  const [editingEvent, setEditingEvent]           = useState(null);
  const [editTitle, setEditTitle]                 = useState('');
  const [editDate, setEditDate]                   = useState('');
  const [editCoverFile, setEditCoverFile]         = useState(null);
  const [editCoverPreview, setEditCoverPreview]   = useState(null);
  const [editPhotos, setEditPhotos]               = useState([]);
  const [editNewPhotoFiles, setEditNewPhotoFiles] = useState([]);
  const [editError, setEditError]                 = useState('');
  const [updating, setUpdating]                   = useState(false);

  // Local today's date in YYYY-MM-DD format
  const today = getLocalTodayString();

  useEffect(() => {
    fetchEvents();
    return () => { if (successTimeout.current) clearTimeout(successTimeout.current); };
  }, []);

  const fetchEvents = async () => {
    try {
      const res  = await fetch('https://cms-backend-wl7u.onrender.com/api/events');
      const data = await res.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('https://cms-backend-wl7u.onrender.com/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.msg || 'Upload failed');
    }
    return (await res.json()).url;
  };

  const resetForm = () => {
    setTitle('');
    setDate('');
    setCoverFile(null);
    setPhotoFiles([]);
    setFormError('');
    document.querySelectorAll('input[type=file]').forEach((i) => { i.value = ''; });
  };

  const showSuccess = (msg) => {
    if (successTimeout.current) clearTimeout(successTimeout.current);
    setSuccessMessage(msg);
    successTimeout.current = setTimeout(() => setSuccessMessage(''), 3500);
  };

  const handleSubmit = async () => {
    setFormError('');
    const currentToday = getLocalTodayString();
    if (!title.trim() || !date || !coverFile) {
      setFormError('Please enter event title, date, and cover image.');
      return;
    }
    if (date > currentToday) {
      setFormError('Future event dates are not allowed. Please select today or an earlier date.');
      return;
    }

    setUploading(true);
    try {
      const coverUrl = await uploadFile(coverFile);
      const photoUrls = [];
      for (const file of photoFiles) {
        photoUrls.push(await uploadFile(file));
      }

      const eventRes = await fetch('https://cms-backend-wl7u.onrender.com/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          date,
          cover: coverUrl,
          photos: photoUrls,
        }),
      });
      if (!eventRes.ok) {
        const err = await eventRes.json().catch(() => ({}));
        throw new Error(err.msg || 'Failed to create event');
      }
      showSuccess('Event created successfully!');
      resetForm();
      fetchEvents();
    } catch (error) {
      setFormError(error.message || 'Failed to create event');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      const res = await fetch(`https://cms-backend-wl7u.onrender.com/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.msg || 'Delete failed');
      }
      showSuccess('Event deleted successfully!');
      fetchEvents();
    } catch (error) {
      setFormError(error.message || 'Delete failed');
    }
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setEditTitle(event.title || '');
    setEditDate(toDateInputString(event.date));
    setEditCoverPreview(event.cover);
    setEditCoverFile(null);
    setEditPhotos(Array.isArray(event.photos) ? [...event.photos] : []);
    setEditNewPhotoFiles([]);
    setEditError('');
  };

  const handleEditCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setEditCoverFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setEditCoverPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError('');

    const currentToday = getLocalTodayString();
    const normalizedEditDate = toDateInputString(editDate);
    if (!editTitle.trim() || !normalizedEditDate) {
      setEditError('Please provide both event title and date.');
      return;
    }
    if (normalizedEditDate > currentToday) {
      setEditError('Future event dates are not allowed. Please select today or an earlier date.');
      return;
    }

    setUpdating(true);
    try {
      let coverUrl = editCoverPreview;
      if (editCoverFile) coverUrl = await uploadFile(editCoverFile);

      const newPhotoUrls = [];
      for (const file of editNewPhotoFiles) {
        newPhotoUrls.push(await uploadFile(file));
      }

      const res = await fetch(`https://cms-backend-wl7u.onrender.com/api/events/${editingEvent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          date: normalizedEditDate,
          cover: coverUrl,
          photos: [...editPhotos, ...newPhotoUrls],
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.msg || 'Update failed');
      }
      showSuccess('Event updated successfully!');
      fetchEvents();
      setEditingEvent(null);
    } catch (error) {
      setEditError(error.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const inputClass =
    'w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';
  const fileClass =
    'w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:text-xs file:font-semibold cursor-pointer';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">

      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Image size={20} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">Gallery Manager</h1>
          <p className="text-slate-500 text-xs mt-0.5">Upload and manage college event photos</p>
        </div>
      </div>

      {/* ── Status banners ── */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {formError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{formError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFormError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700 p-1 rounded-lg cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Upload New Event Form ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 md:p-6">
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-5 flex items-center gap-2">
          <Plus size={15} className="text-blue-600" /> Upload New Event
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              placeholder="e.g. Republic Day Celebration"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Event Date <span className="text-red-500">*</span>
            </label>
            <EventDatePicker
              id="gallery-event-date"
              value={date}
              onChange={(val) => {
                setDate(val);
                setFormError('');
              }}
              maxDate={today}
              placeholder="Select past or today's date"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Only completed events up to today ({formatDate(today)}) can be added
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Cover Image <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files[0])}
              className={fileClass}
            />
            {coverFile && <p className="text-xs text-slate-500 mt-1.5 truncate">✓ {coverFile.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Event Photos <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setPhotoFiles((prev) => [...prev, ...Array.from(e.target.files)])}
              className={fileClass}
            />
            {photoFiles.length > 0 && (
              <div className="mt-2 space-y-1">
                {photoFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-lg"
                  >
                    <span className="text-xs text-slate-600 truncate max-w-[85%]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setPhotoFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove photo"
                      className="text-slate-400 hover:text-red-600 transition cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={uploading || !title.trim() || !date || !coverFile}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
        >
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Plus size={15} /> Create Event
            </>
          )}
        </button>
      </div>

      {/* ── Existing Events ── */}
      <div>
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">Existing Events</h2>

        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-slate-500 text-sm">Loading events...</span>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm py-16 text-center">
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Image size={24} className="text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium text-sm">No events yet</p>
            <p className="text-slate-400 text-xs mt-1">Create your first event above</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <div
                key={event._id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden hover:shadow-md transition group"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={event.cover}
                    alt={event.title}
                    className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-white text-xs font-medium bg-slate-900/55 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                    <CalendarDays size={12} /> {formatDate(event.date)}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-slate-800 text-sm mb-1 truncate">{event.title}</h3>
                  <p className="text-slate-400 text-xs mb-3.5">{event.photos?.length || 0} photos</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(event)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/90 px-3 py-2 rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(event._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/90 px-3 py-2 rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editingEvent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-xl sm:rounded-2xl rounded-t-2xl shadow-2xl max-h-[90vh] overflow-y-auto">

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <h2 className="text-base font-bold text-slate-800">Edit Event</h2>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                aria-label="Close edit modal"
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="px-6 py-5 space-y-4">
              {editError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Event Date <span className="text-red-500">*</span>
                </label>
                <EventDatePicker
                  id="gallery-edit-event-date"
                  value={editDate}
                  onChange={(val) => {
                    setEditDate(val);
                    setEditError('');
                  }}
                  maxDate={today}
                  placeholder="Select past or today's date"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cover Image</label>
                {editCoverPreview && (
                  <img
                    src={editCoverPreview}
                    alt="Cover preview"
                    className="w-24 h-18 object-cover rounded-lg mb-2 border border-slate-200"
                  />
                )}
                <input type="file" accept="image/*" onChange={handleEditCoverChange} className={fileClass} />
                <p className="text-xs text-slate-400 mt-1">Leave empty to keep current cover</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Current Photos</label>
                {editPhotos.length === 0 ? (
                  <p className="text-xs text-slate-400">No photos remaining</p>
                ) : (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {editPhotos.map((url, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={url}
                          alt="Event"
                          className="w-full h-16 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => setEditPhotos((prev) => prev.filter((u) => u !== url))}
                          className="absolute top-0.5 right-0.5 bg-red-500/90 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Add New Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setEditNewPhotoFiles((prev) => [...prev, ...Array.from(e.target.files)])}
                  className={fileClass}
                />
                {editNewPhotoFiles.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {editNewPhotoFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg"
                      >
                        <span className="text-xs text-slate-600 truncate max-w-[80%]">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setEditNewPhotoFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-400 hover:text-red-600 transition cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 py-2.5 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  {updating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Event'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HandleGallery;
