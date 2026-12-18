import type { User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
} from 'lucide-react';
import {
  buildGoogleCalendarTemplateUrl,
  buildIcsContent,
  findNextBookableDate,
  generateClarityRef,
  getAvailableSlotsForDate,
  parseIsoDate,
  toIsoDate,
  validateClarityBookingInput,
  type BusyInterval,
  type ClarityBooking,
} from '../utils/clarityBooking';
import {
  CalendarAuthError,
  createClarityCallEvent,
  deleteClarityCallEvent,
  fetchFreeBusy,
  listUpcomingClarityEvents,
  listUserCalendars,
  type GoogleCalendarEventItem,
  type GoogleCalendarSummary,
} from '../utils/googleCalendarApi';
import {
  clearCachedCalendarToken,
  initGoogleCalendarAuth,
  signInWithGoogleCalendar,
  signOutGoogleCalendar,
} from '../utils/googleCalendarAuth';
import { CalendarConfirmModal } from './CalendarConfirmModal';
import { GoogleCalendarConnectBar } from './GoogleCalendarConnectBar';
import type { AppRoute } from './Navbar';

interface ClarityCallSchedulerProps {
  onNavigate: (route: AppRoute) => void;
}

const BOOKINGS_STORAGE_KEY = 'holnes_clarity_bookings_v1';
const WEEKDAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEKDAY_UPPER = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function getMonthCells(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday-first grid: Mon=0 ... Sun=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(new Date(year, month, d));
  }
  return cells;
}

export function ClarityCallScheduler({ onNavigate }: ClarityCallSchedulerProps) {
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const [bookings, setBookings] = useState<ClarityBooking[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ClarityBooking[]) : [];
    } catch {
      return [];
    }
  });

  // Google Calendar Auth & Sync State
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [calendars, setCalendars] = useState<GoogleCalendarSummary[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [busyIntervals, setBusyIntervals] = useState<BusyInterval[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<GoogleCalendarEventItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [needsReauth, setNeedsReauth] = useState(false);

  // Explicit confirmation dialog state for mutating Google Calendar operations
  const [pendingCreateBooking, setPendingCreateBooking] = useState<ClarityBooking | null>(null);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState<GoogleCalendarEventItem | null>(null);
  const [isMutatingCalendar, setIsMutatingCalendar] = useState(false);
  const [createdEventLink, setCreatedEventLink] = useState<string | null>(null);
  const [calendarMutationError, setCalendarMutationError] = useState<string | null>(null);

  const syncCalendarData = useCallback(
    async (accessToken: string, calendarId: string) => {
      setIsSyncing(true);
      setSyncError(null);
      setNeedsReauth(false);
      try {
        const rangeStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const rangeEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 45);
        const [busy, events] = await Promise.all([
          fetchFreeBusy(
            accessToken,
            calendarId,
            rangeStart.toISOString(),
            rangeEnd.toISOString()
          ),
          listUpcomingClarityEvents(accessToken, calendarId),
        ]);
        setBusyIntervals(busy);
        setUpcomingEvents(events);
      } catch (err) {
        if (err instanceof CalendarAuthError) {
          clearCachedCalendarToken();
          setNeedsReauth(true);
          setSyncError(err.message);
        } else {
          setSyncError(
            err instanceof Error ? err.message : 'Unable to sync with Google Calendar right now.'
          );
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [today]
  );

  useEffect(() => {
    const unsubscribe = initGoogleCalendarAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
        setCalendars([]);
        setBusyIntervals([]);
        setUpcomingEvents([]);
      }
    );
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setSyncError(null);
    try {
      const result = await signInWithGoogleCalendar();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      setNeedsReauth(false);

      const userCalendars = await listUserCalendars(result.accessToken);
      setCalendars(userCalendars);
      const primaryCal = userCalendars.find((c) => c.primary)?.id || userCalendars[0]?.id || 'primary';
      setSelectedCalendarId(primaryCal);
      await syncCalendarData(result.accessToken, primaryCal);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      setAuthNotice(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleCalendar();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setCalendars([]);
    setBusyIntervals([]);
    setUpcomingEvents([]);
    setSyncError(null);
  };

  const handleSelectCalendar = async (calendarId: string) => {
    setSelectedCalendarId(calendarId);
    if (token) {
      await syncCalendarData(token, calendarId);
    }
  };

  // Default to next bookable date (or today if weekday)
  const initialSelectedIso = useMemo(() => {
    const todaySlots = getAvailableSlotsForDate(todayIso, bookings, today, busyIntervals);
    if (todaySlots.length > 0) return todayIso;
    return findNextBookableDate(todayIso, bookings, today, busyIntervals) || todayIso;
  }, [todayIso]);

  const [selectedIso, setSelectedIso] = useState<string>(initialSelectedIso);
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const d = parseIsoDate(initialSelectedIso);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<ClarityBooking | null>(null);

  const monthCells = useMemo(
    () => getMonthCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );

  // 7-day strip starting from selected date
  const weekDays = useMemo(() => {
    const anchor = parseIsoDate(selectedIso);
    const list: Date[] = [];
    for (let i = 0; i < 7; i += 1) {
      list.push(new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + i));
    }
    return list;
  }, [selectedIso]);

  const availableSlots = useMemo(
    () => getAvailableSlotsForDate(selectedIso, bookings, today, busyIntervals),
    [selectedIso, bookings, today, busyIntervals]
  );

  const monthLabel = useMemo(() => {
    return new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewMonth]);

  const selectedDateFormatted = useMemo(() => {
    return parseIsoDate(selectedIso).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [selectedIso]);

  const selectedCalendarName = useMemo(() => {
    const match = calendars.find((c) => c.id === selectedCalendarId);
    return match ? match.summary : user?.email || 'Primary Google Calendar';
  }, [calendars, selectedCalendarId, user]);

  const handleSelectDate = (iso: string) => {
    setSelectedIso(iso);
    setSelectedSlot('');
    setErrors({});
    const d = parseIsoDate(iso);
    setViewMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  const handleJumpNextBookable = () => {
    const next = findNextBookableDate(selectedIso, bookings, today, busyIntervals);
    if (next) {
      handleSelectDate(next);
    }
  };

  const handleShiftMonth = (delta: number) => {
    const nextDate = new Date(viewMonth.year, viewMonth.month + delta, 1);
    setViewMonth({ year: nextDate.getFullYear(), month: nextDate.getMonth() });
  };

  const handleShiftWeek = (delta: number) => {
    const current = parseIsoDate(selectedIso);
    const shifted = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + delta * 7
    );
    handleSelectDate(toIsoDate(shifted));
  };

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateClarityBookingInput({
      fullName,
      email,
      phone,
      dateIso: selectedIso,
      timeSlot: selectedSlot,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const newBooking: ClarityBooking = {
      referenceCode: generateClarityRef(),
      dateIso: selectedIso,
      timeSlot: selectedSlot,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      topic: topic.trim(),
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [...bookings, newBooking];
    setBookings(nextBookings);
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(nextBookings));
    } catch {
      // ignore storage failure
    }
    setConfirmedBooking(newBooking);
    setCreatedEventLink(null);
    setCalendarMutationError(null);
    setSelectedSlot('');
    setErrors({});

    // Prompt explicitly before writing to the user's connected Google Calendar
    if (!needsAuth && token) {
      setPendingCreateBooking(newBooking);
    }
  };

  const handleConfirmCreateGoogleEvent = async () => {
    if (!pendingCreateBooking || !token) return;
    setIsMutatingCalendar(true);
    setCalendarMutationError(null);
    try {
      const created = await createClarityCallEvent(
        token,
        selectedCalendarId,
        pendingCreateBooking
      );
      setCreatedEventLink(created.htmlLink || buildGoogleCalendarTemplateUrl(pendingCreateBooking));
      setPendingCreateBooking(null);
      await syncCalendarData(token, selectedCalendarId);
    } catch (err) {
      if (err instanceof CalendarAuthError) {
        clearCachedCalendarToken();
        setNeedsReauth(true);
      }
      setCalendarMutationError(
        err instanceof Error ? err.message : 'Unable to save event to Google Calendar.'
      );
      setPendingCreateBooking(null);
    } finally {
      setIsMutatingCalendar(false);
    }
  };

  const handleConfirmDeleteGoogleEvent = async () => {
    if (!pendingDeleteEvent || !token) return;
    setIsMutatingCalendar(true);
    setSyncError(null);
    try {
      await deleteClarityCallEvent(token, selectedCalendarId, pendingDeleteEvent.id);
      setPendingDeleteEvent(null);
      await syncCalendarData(token, selectedCalendarId);
    } catch (err) {
      if (err instanceof CalendarAuthError) {
        clearCachedCalendarToken();
        setNeedsReauth(true);
      }
      setSyncError(
        err instanceof Error ? err.message : 'Unable to remove event from Google Calendar.'
      );
      setPendingDeleteEvent(null);
    } finally {
      setIsMutatingCalendar(false);
    }
  };

  const handleDownloadIcs = (booking: ClarityBooking) => {
    const ics = buildIcsContent(booking);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `holnes-clarity-call-${booking.referenceCode}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header ("Holnes | 30 minutes free clarity call | Free · 30 min appointments") */}
      <div className="border-b border-neutral-200 pb-6">
        <p className="font-serif text-base font-bold text-[#740000]">Holnes</p>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mt-1">
          30 minutes free clarity call
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#4A4240]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#740000]" aria-hidden="true" />
            <span>Free · 30 min appointments</span>
          </span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span>Online consultation</span>
        </div>
      </div>

      {/* Google Calendar Connect / Sync Bar */}
      <GoogleCalendarConnectBar
        isCheckingAuth={isCheckingAuth}
        needsAuth={needsAuth}
        isSigningIn={isSigningIn}
        authNotice={authNotice}
        user={user}
        calendars={calendars}
        selectedCalendarId={selectedCalendarId}
        isSyncing={isSyncing}
        syncError={syncError}
        needsReauth={needsReauth}
        busyCount={busyIntervals.length}
        upcomingEvents={upcomingEvents}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onSelectCalendar={handleSelectCalendar}
        onRefreshSync={() => {
          if (token) void syncCalendarData(token, selectedCalendarId);
        }}
        onRequestDeleteEvent={(ev) => setPendingDeleteEvent(ev)}
      />

      {confirmedBooking ? (
        <div className="bg-white border border-[#740000]/20 rounded-2xl p-8 sm:p-10 max-w-3xl mx-auto space-y-6">
          <div className="flex items-start gap-4 pb-6 border-b border-neutral-200">
            <CheckCircle2 className="w-9 h-9 text-[#740000] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#740000]">
                Free Clarity Call Confirmed
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mt-1">
                30 minutes free clarity call
              </h3>
              <p className="text-sm text-[#4A4240] mt-1">
                Booking Reference:{' '}
                <strong className="tabular-nums text-[#241D1B]">
                  {confirmedBooking.referenceCode}
                </strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="bg-[#FAF6E8] rounded-xl p-5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#740000]">
                Appointment Details
              </p>
              <p className="font-semibold text-[#241D1B]">
                {parseIsoDate(confirmedBooking.dateIso).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <p className="tabular-nums text-[#241D1B]">
                {confirmedBooking.timeSlot} · 30 min free appointment (British Time)
              </p>
              <p className="text-xs text-[#6E6A6A]">
                Online video link details for {confirmedBooking.email}
              </p>
            </div>
            <div className="bg-[#FAF6E8] rounded-xl p-5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#740000]">
                Client Details
              </p>
              <p className="font-semibold text-[#241D1B]">{confirmedBooking.fullName}</p>
              <p className="text-[#4A4240]">{confirmedBooking.email}</p>
              {confirmedBooking.phone && <p className="text-[#4A4240]">{confirmedBooking.phone}</p>}
            </div>
          </div>

          {createdEventLink && (
            <div className="bg-[#FAF6E8] border border-[#740000]/20 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="font-medium text-[#241D1B]">
                Saved directly to your connected Google Calendar ({selectedCalendarName}).
              </span>
              <a
                href={createdEventLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#740000] hover:underline"
              >
                <span>Open in Google Calendar</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {calendarMutationError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#740000]/8 border border-[#740000]/30 text-xs font-medium text-[#740000]"
            >
              {calendarMutationError}
            </div>
          )}

          {/* Calendar Add Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!needsAuth && token && !createdEventLink && (
              <button
                type="button"
                onClick={() => setPendingCreateBooking(confirmedBooking)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                <span>Save to Connected Google Calendar</span>
              </button>
            )}

            <a
              href={buildGoogleCalendarTemplateUrl(confirmedBooking)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#740000] bg-[#FAF6E8] border border-[#740000]/25 hover:bg-[#F5ECC7] rounded transition-colors"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Add to Google Calendar</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => handleDownloadIcs(confirmedBooking)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#241D1B] bg-white border border-neutral-300 hover:border-[#740000] hover:text-[#740000] rounded transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download .ics Invite</span>
            </button>
          </div>

          <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setCreatedEventLink(null);
              }}
              className="text-xs font-semibold text-[#740000] hover:underline cursor-pointer"
            >
              Book another Clarity Call
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/intake')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
            >
              <span>Proceed to Client Intake & Agreement</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        /* Main Scheduling Card */
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h3 className="text-base font-semibold text-[#241D1B]">Select an appointment time</h3>
            <span className="text-xs font-medium text-[#6E6A6A]">(GMT+00:00) British Time</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Monthly Calendar Grid */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-6 lg:pb-0 lg:pr-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-[#241D1B]">{monthLabel}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleShiftMonth(-1)}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#4A4240] hover:bg-[#FAF6E8] hover:text-[#740000] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShiftMonth(1)}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#4A4240] hover:bg-[#FAF6E8] hover:text-[#740000] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#6E6A6A] mb-2">
                {WEEKDAY_SHORT.map((d, i) => (
                  <span key={`${d}-${i}`}>{d}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {monthCells.map((cellDate, idx) => {
                  if (!cellDate) {
                    return <div key={`empty-${idx}`} className="h-9" />;
                  }
                  const iso = toIsoDate(cellDate);
                  const isSelected = iso === selectedIso;
                  const slotsCount = getAvailableSlotsForDate(
                    iso,
                    bookings,
                    today,
                    busyIntervals
                  ).length;
                  const hasAvailability = slotsCount > 0;

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => handleSelectDate(iso)}
                      aria-label={`${cellDate.toDateString()}${
                        hasAvailability ? `, ${slotsCount} slots available` : ', no availability'
                      }`}
                      aria-pressed={isSelected}
                      className={`h-9 w-9 mx-auto rounded-full text-xs font-medium tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#740000] text-white font-semibold'
                          : hasAvailability
                          ? 'bg-[#F5ECC7]/75 text-[#241D1B] hover:bg-[#740000]/15 font-semibold'
                          : 'text-neutral-400 hover:bg-neutral-100'
                      }`}
                    >
                      {cellDate.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: 7-day Horizontal Strip & Available Time Slots */}
            <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-6">
                  <button
                    type="button"
                    onClick={() => handleShiftWeek(-1)}
                    aria-label="Previous week"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#4A4240] hover:bg-[#FAF6E8] hover:text-[#740000] shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-7 gap-1 sm:gap-2 flex-1 text-center">
                    {weekDays.map((dayDate) => {
                      const iso = toIsoDate(dayDate);
                      const isSelected = iso === selectedIso;
                      const daySlots = getAvailableSlotsForDate(
                        iso,
                        bookings,
                        today,
                        busyIntervals
                      ).length;

                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => handleSelectDate(iso)}
                          className="flex flex-col items-center gap-1.5 py-1 group cursor-pointer"
                        >
                          <span className="text-[11px] font-semibold text-[#6E6A6A]">
                            {WEEKDAY_UPPER[dayDate.getDay()]}
                          </span>
                          <span
                            className={`w-9 h-9 rounded-full text-sm font-semibold tabular-nums flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-[#740000] text-white'
                                : daySlots > 0
                                ? 'text-[#241D1B] bg-[#F5ECC7]/50 group-hover:bg-[#740000]/15'
                                : 'text-neutral-400 group-hover:bg-neutral-100'
                            }`}
                          >
                            {dayDate.getDate()}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleShiftWeek(1)}
                    aria-label="Next week"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#4A4240] hover:bg-[#FAF6E8] hover:text-[#740000] shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Slots or "No availability during these days" + Jump CTA */}
                {availableSlots.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-neutral-200 rounded-xl bg-[#FCFCFC]">
                    <p className="text-sm font-medium text-[#4A4240]">
                      No availability during these days
                    </p>
                    <button
                      type="button"
                      onClick={handleJumpNextBookable}
                      className="text-sm font-semibold text-[#740000] hover:underline cursor-pointer"
                    >
                      Jump to the next bookable date
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#6E6A6A]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#241D1B]">
                        <Calendar className="w-3.5 h-3.5 text-[#740000]" aria-hidden="true" />
                        {selectedDateFormatted}
                      </span>
                      <span>{availableSlots.length} slots open</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {availableSlots.map((slot) => {
                        const active = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.slot;
                                return next;
                              });
                            }}
                            className={`py-2.5 px-3 rounded-lg border text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#740000] text-white border-[#740000]'
                                : 'bg-white text-[#241D1B] border-neutral-300 hover:border-[#740000] hover:text-[#740000]'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Booking Confirmation Form once a 30-min slot is selected */}
              {selectedSlot && (
                <form
                  onSubmit={handleConfirmBooking}
                  className="bg-[#FAF6E8] border border-[#740000]/15 rounded-xl p-6 space-y-4"
                  noValidate
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#740000]/12">
                    <p className="font-serif text-lg font-bold text-[#241D1B]">
                      Confirm 30-Minute Free Clarity Call
                    </p>
                    <span className="text-xs font-semibold text-[#740000] tabular-nums">
                      {selectedDateFormatted} · {selectedSlot} (GMT+00:00)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="clarity-name"
                        className="block text-xs font-semibold text-[#241D1B] mb-1"
                      >
                        Full Name <span className="text-[#740000]">*</span>
                      </label>
                      <input
                        id="clarity-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="Your full name"
                      />
                      {errors.fullName && (
                        <p className="text-xs font-medium text-[#740000] mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="clarity-email"
                        className="block text-xs font-semibold text-[#241D1B] mb-1"
                      >
                        Email Address <span className="text-[#740000]">*</span>
                      </label>
                      <input
                        id="clarity-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="you@example.com"
                      />
                      {errors.email && (
                        <p className="text-xs font-medium text-[#740000] mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="clarity-phone"
                        className="block text-xs font-semibold text-[#241D1B] mb-1"
                      >
                        Telephone / Mobile (optional)
                      </label>
                      <input
                        id="clarity-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="+44 7..."
                      />
                      {errors.phone && (
                        <p className="text-xs font-medium text-[#740000] mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="clarity-topic"
                        className="block text-xs font-semibold text-[#241D1B] mb-1"
                      >
                        Focus for Clarity Call
                      </label>
                      <input
                        id="clarity-topic"
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="e.g. 1–1 Healing the Inner Self, 3H Journey"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                    >
                      Confirm 30-Min Free Clarity Call
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal: Add Booked Clarity Call to Connected Google Calendar */}
      <CalendarConfirmModal
        open={Boolean(pendingCreateBooking)}
        title="Add Clarity Call to Google Calendar?"
        description="Please confirm before adding this 30-minute free clarity call event to your connected Google Calendar. An invitation will be emailed to the client listed below."
        details={
          pendingCreateBooking
            ? [
                { label: 'Target Calendar', value: selectedCalendarName },
                {
                  label: 'Event Title',
                  value: `30-Minute Free Clarity Call — ${pendingCreateBooking.fullName}`,
                },
                {
                  label: 'Date & Time',
                  value: `${pendingCreateBooking.dateIso} at ${pendingCreateBooking.timeSlot} (30 mins · British Time)`,
                },
                { label: 'Client Invitee', value: pendingCreateBooking.email },
              ]
            : []
        }
        confirmLabel="Confirm & Add to Google Calendar"
        cancelLabel="Not Now"
        isBusy={isMutatingCalendar}
        onConfirm={() => void handleConfirmCreateGoogleEvent()}
        onCancel={() => setPendingCreateBooking(null)}
      />

      {/* Explicit Confirmation Modal: Remove Clarity Call from Connected Google Calendar */}
      <CalendarConfirmModal
        open={Boolean(pendingDeleteEvent)}
        title="Remove Event from Google Calendar?"
        description="Are you sure you want to delete this clarity call event from your Google Calendar? Cancellation notices will be sent to attendees."
        details={
          pendingDeleteEvent
            ? [
                { label: 'Target Calendar', value: selectedCalendarName },
                {
                  label: 'Event Title',
                  value: pendingDeleteEvent.summary || '30-Minute Free Clarity Call',
                },
                {
                  label: 'Scheduled Time',
                  value:
                    pendingDeleteEvent.start?.dateTime ||
                    pendingDeleteEvent.start?.date ||
                    'Scheduled',
                },
              ]
            : []
        }
        confirmLabel="Confirm & Remove Event"
        cancelLabel="Keep Event"
        isDestructive
        isBusy={isMutatingCalendar}
        onConfirm={() => void handleConfirmDeleteGoogleEvent()}
        onCancel={() => setPendingDeleteEvent(null)}
      />
    </div>
  );
}
