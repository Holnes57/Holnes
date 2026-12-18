import {
  buildClarityEventPayload,
  type BusyInterval,
  type ClarityBooking,
} from './clarityBooking';

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

export interface GoogleCalendarSummary {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole?: string;
}

export interface GoogleCalendarEventItem {
  id: string;
  summary?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  attendees?: { email?: string; displayName?: string }[];
}

export class CalendarAuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function calendarFetch<T>(
  path: string,
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${CALENDAR_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new CalendarAuthError(
      'Your Google Calendar session expired or lacks permission. Please sign in again.',
      res.status
    );
  }

  if (!res.ok) {
    let message = `Google Calendar request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

export async function listUserCalendars(
  accessToken: string
): Promise<GoogleCalendarSummary[]> {
  const data = await calendarFetch<{ items?: GoogleCalendarSummary[] }>(
    '/users/me/calendarList?minAccessRole=writer',
    accessToken
  );
  return (data.items || []).sort((a, b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)));
}

export async function fetchFreeBusy(
  accessToken: string,
  calendarId: string,
  timeMinIso: string,
  timeMaxIso: string
): Promise<BusyInterval[]> {
  const data = await calendarFetch<{
    calendars?: Record<string, { busy?: BusyInterval[] }>;
  }>('/freeBusy', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      timeMin: timeMinIso,
      timeMax: timeMaxIso,
      timeZone: 'Europe/London',
      items: [{ id: calendarId }],
    }),
  });
  return data.calendars?.[calendarId]?.busy || [];
}

export async function listUpcomingClarityEvents(
  accessToken: string,
  calendarId: string
): Promise<GoogleCalendarEventItem[]> {
  const params = new URLSearchParams({
    timeMin: new Date().toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '10',
    q: 'Clarity Call',
  });
  const data = await calendarFetch<{ items?: GoogleCalendarEventItem[] }>(
    `/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`,
    accessToken
  );
  return data.items || [];
}

export async function createClarityCallEvent(
  accessToken: string,
  calendarId: string,
  booking: ClarityBooking
): Promise<GoogleCalendarEventItem> {
  const payload = buildClarityEventPayload(booking);
  return calendarFetch<GoogleCalendarEventItem>(
    `/calendars/${encodeURIComponent(calendarId)}/events?sendUpdates=all`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteClarityCallEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  await calendarFetch<void>(
    `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}?sendUpdates=all`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
}
