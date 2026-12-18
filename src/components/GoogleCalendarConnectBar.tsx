import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CalendarCheck2,
  ExternalLink,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  GoogleCalendarEventItem,
  GoogleCalendarSummary,
} from '../utils/googleCalendarApi';

interface GoogleCalendarConnectBarProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isSigningIn: boolean;
  authNotice: string | null;
  user: User | null;
  calendars: GoogleCalendarSummary[];
  selectedCalendarId: string;
  isSyncing: boolean;
  syncError: string | null;
  needsReauth: boolean;
  busyCount: number;
  upcomingEvents: GoogleCalendarEventItem[];
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectCalendar: (calendarId: string) => void;
  onRefreshSync: () => void;
  onRequestDeleteEvent: (event: GoogleCalendarEventItem) => void;
}

function GoogleSignInButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="gsi-material-button"
    >
      <div className="gsi-material-button-state" />
      <div className="gsi-material-button-content-wrapper">
        <div className="gsi-material-button-icon">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            style={{ display: 'block' }}
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        </div>
        <span className="gsi-material-button-contents">
          {disabled ? 'Connecting...' : 'Sign in with Google'}
        </span>
        <span style={{ display: 'none' }}>Sign in with Google</span>
      </div>
    </button>
  );
}

function formatEventDateTime(ev: GoogleCalendarEventItem): string {
  const iso = ev.start?.dateTime || ev.start?.date;
  if (!iso) return 'Scheduled';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: ev.start?.dateTime ? '2-digit' : undefined,
    minute: ev.start?.dateTime ? '2-digit' : undefined,
  });
}

export function GoogleCalendarConnectBar({
  isCheckingAuth,
  needsAuth,
  isSigningIn,
  authNotice,
  user,
  calendars,
  selectedCalendarId,
  isSyncing,
  syncError,
  needsReauth,
  busyCount,
  upcomingEvents,
  onSignIn,
  onSignOut,
  onSelectCalendar,
  onRefreshSync,
  onRequestDeleteEvent,
}: GoogleCalendarConnectBarProps) {
  if (isCheckingAuth) {
    return (
      <div className="bg-[#FAF6E8] border border-[#740000]/15 rounded-2xl p-5 flex items-center gap-3">
        <div className="w-4 h-4 rounded-full border-2 border-[#740000] border-t-transparent animate-spin" />
        <span className="text-xs font-medium text-[#4A4240]">
          Checking Google Calendar connection...
        </span>
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="bg-[#FAF6E8] border border-[#740000]/18 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-[#740000]">
            <CalendarCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-widest">
              Google Calendar Integration
            </p>
          </div>
          <h3 className="font-serif text-lg font-bold text-[#241D1B]">
            Add your Google Calendar to the 30 minutes free clarity call
          </h3>
          <p className="text-xs sm:text-sm text-[#4A4240] leading-relaxed">
            Connect your Google Calendar account to hide busy appointment slots in real time, pick
            which calendar to sync, and add booked 30-minute free clarity calls directly to your
            schedule.
          </p>
          {authNotice && (
            <p
              role="alert"
              className="text-xs font-medium text-[#740000] pt-1 flex items-center gap-1.5"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{authNotice}</span>
            </p>
          )}
        </div>

        <div className="shrink-0">
          <GoogleSignInButton onClick={onSignIn} disabled={isSigningIn} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF6E8] border border-[#740000]/20 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-[#740000]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#740000]">
              Google Calendar Connected
            </span>
            {user?.email && (
              <span className="text-xs font-medium text-[#241D1B] bg-white px-2.5 py-0.5 rounded border border-[#740000]/15">
                {user.email}
              </span>
            )}
          </div>
          <p className="text-xs text-[#4A4240]">
            {isSyncing
              ? 'Loading live Google Calendar availability...'
              : busyCount > 0
              ? `${busyCount} busy block${busyCount === 1 ? '' : 's'} synced and excluded from available slots.`
              : 'No busy conflicts found on the selected calendar for the next 4 weeks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {calendars.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="google-calendar-select" className="text-xs font-semibold text-[#241D1B]">
                Calendar:
              </label>
              <select
                id="google-calendar-select"
                value={selectedCalendarId}
                onChange={(e) => onSelectCalendar(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-[#241D1B] focus:outline-none focus:border-[#740000]"
              >
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.summary}
                    {cal.primary ? ' (Primary)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={onRefreshSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs font-semibold text-[#241D1B] hover:border-[#740000] hover:text-[#740000] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs font-semibold text-[#6E6A6A] hover:border-[#740000] hover:text-[#740000] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {syncError && (
        <div
          role="alert"
          className="bg-white border border-[#740000]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-xs font-medium text-[#740000] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{syncError}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefreshSync}
              className="px-3 py-1.5 rounded text-xs font-semibold text-[#740000] bg-[#FAF6E8] hover:bg-[#F5ECC7] cursor-pointer"
            >
              Retry
            </button>
            {needsReauth && (
              <button
                type="button"
                onClick={onSignIn}
                className="px-3 py-1.5 rounded text-xs font-semibold text-white bg-[#740000] hover:bg-[#5A0000] cursor-pointer"
              >
                Sign in again
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading skeleton while fetching live events */}
      {isSyncing ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#740000]/12">
          <div className="h-14 rounded-xl bg-white/75 animate-pulse" />
          <div className="h-14 rounded-xl bg-white/75 animate-pulse" />
        </div>
      ) : (
        <div className="pt-3 border-t border-[#740000]/12 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#241D1B]">
            Upcoming Clarity Calls on Connected Calendar
          </p>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-[#6E6A6A]">
              No upcoming Clarity Call events found on this calendar yet. Book a slot below to add
              one.
            </p>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {upcomingEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="bg-white border border-neutral-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#241D1B] truncate">
                      {ev.summary || '30-Minute Free Clarity Call'}
                    </p>
                    <p className="text-[11px] text-[#6E6A6A]">{formatEventDateTime(ev)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {ev.htmlLink && (
                      <a
                        href={ev.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${ev.summary || 'Clarity Call'} in Google Calendar`}
                        className="p-1.5 rounded text-[#4A4240] hover:text-[#740000] hover:bg-[#FAF6E8]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onRequestDeleteEvent(ev)}
                      aria-label={`Remove ${ev.summary || 'Clarity Call'} from Google Calendar`}
                      className="p-1.5 rounded text-[#6E6A6A] hover:text-[#740000] hover:bg-[#FAF6E8] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
