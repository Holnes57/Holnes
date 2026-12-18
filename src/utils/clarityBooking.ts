import { isValidEmail, isValidPhone } from './formValidation';

export interface ClarityBooking {
  referenceCode: string;
  dateIso: string;
  timeSlot: string;
  fullName: string;
  email: string;
  phone: string;
  topic: string;
  createdAt: string;
}

export interface ClientReview {
  id: string;
  author: string;
  programme: string;
  quote: string;
  createdAt: string;
}

export const CLARITY_TIME_SLOTS = [
  '09:30',
  '10:00',
  '11:00',
  '11:30',
  '14:00',
  '14:30',
  '15:30',
  '16:00',
] as const;

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export interface BusyInterval {
  start: string;
  end: string;
}

export function isBookableWeekday(date: Date, today: Date): boolean {
  const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (candidate < minDate) {
    return false;
  }
  const day = candidate.getDay();
  // Monday (1) to Friday (5) are bookable clarity-call days; Sat/Sun unavailable
  if (day === 0 || day === 6) {
    return false;
  }
  return true;
}

/**
 * Converts YYYY-MM-DD + HH:MM in British Time (Europe/London, approximated as UTC/GMT+00:00
 * consistent with the scheduler label "(GMT+00:00) British Time") to epoch milliseconds.
 */
export function slotToEpochRange(
  dateIso: string,
  timeSlot: string,
  durationMinutes = 30
): { startMs: number; endMs: number } {
  const [year, month, day] = dateIso.split('-').map(Number);
  const [hour, minute] = timeSlot.split(':').map(Number);
  const startMs = Date.UTC(year, (month || 1) - 1, day || 1, hour || 0, minute || 0, 0);
  const endMs = startMs + durationMinutes * 60_000;
  return { startMs, endMs };
}

export function doesSlotOverlapBusyRange(
  dateIso: string,
  timeSlot: string,
  busyIntervals: BusyInterval[],
  durationMinutes = 30
): boolean {
  if (busyIntervals.length === 0) return false;
  const { startMs, endMs } = slotToEpochRange(dateIso, timeSlot, durationMinutes);
  return busyIntervals.some((interval) => {
    const busyStart = Date.parse(interval.start);
    const busyEnd = Date.parse(interval.end);
    if (Number.isNaN(busyStart) || Number.isNaN(busyEnd)) return false;
    return startMs < busyEnd && endMs > busyStart;
  });
}

export function getAvailableSlotsForDate(
  dateIso: string,
  booked: ClarityBooking[],
  today: Date,
  busyIntervals: BusyInterval[] = []
): string[] {
  const date = parseIsoDate(dateIso);
  if (!isBookableWeekday(date, today)) {
    return [];
  }
  const taken = new Set(
    booked.filter((b) => b.dateIso === dateIso).map((b) => b.timeSlot)
  );
  return CLARITY_TIME_SLOTS.filter(
    (slot) => !taken.has(slot) && !doesSlotOverlapBusyRange(dateIso, slot, busyIntervals, 30)
  );
}

export function findNextBookableDate(
  fromIso: string,
  booked: ClarityBooking[],
  today: Date,
  busyIntervals: BusyInterval[] = []
): string | null {
  const start = parseIsoDate(fromIso);
  for (let offset = 1; offset <= 60; offset += 1) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
    const iso = toIsoDate(candidate);
    if (getAvailableSlotsForDate(iso, booked, today, busyIntervals).length > 0) {
      return iso;
    }
  }
  return null;
}

export function validateClarityBookingInput(input: {
  fullName: string;
  email: string;
  phone: string;
  dateIso: string;
  timeSlot: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.dateIso || !input.timeSlot) {
    errors.slot = 'Please select an available date and 30-minute time slot.';
  }
  if (!input.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }
  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.phone.trim() && !isValidPhone(input.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  return errors;
}

export function generateClarityRef(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `CLR-${num}`;
}

function toCompactUtcStamp(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}${pad(d.getUTCMinutes())}00Z`;
}

export function buildGoogleCalendarTemplateUrl(booking: ClarityBooking): string {
  const { startMs, endMs } = slotToEpochRange(booking.dateIso, booking.timeSlot, 30);
  const title = `Holnes — 30-Minute Free Clarity Call (${booking.fullName})`;
  const details = [
    `Booking Reference: ${booking.referenceCode}`,
    `Service: 30-Minute Free Clarity Call (Online)`,
    booking.topic ? `Focus: ${booking.topic}` : null,
    `Host: Holnes Coaching & Counselling (info@holnes.co.uk)`,
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toCompactUtcStamp(startMs)}/${toCompactUtcStamp(endMs)}`,
    details,
    location: 'Online Video Consultation (Holnes)',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(booking: ClarityBooking): string {
  const { startMs, endMs } = slotToEpochRange(booking.dateIso, booking.timeSlot, 30);
  const nowStamp = toCompactUtcStamp(Date.now());
  const escapeIcs = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');

  const description = [
    `Booking Reference: ${booking.referenceCode}`,
    `Client: ${booking.fullName} (${booking.email})`,
    booking.topic ? `Focus: ${booking.topic}` : '',
    'Host: Holnes Coaching & Counselling (info@holnes.co.uk)',
  ]
    .filter(Boolean)
    .join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Holnes Coaching & Counselling//Clarity Call//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.referenceCode}@holnes.co.uk`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toCompactUtcStamp(startMs)}`,
    `DTEND:${toCompactUtcStamp(endMs)}`,
    `SUMMARY:${escapeIcs('Holnes — 30-Minute Free Clarity Call')}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${escapeIcs('Online Video Consultation')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export interface GoogleCalendarEventPayload {
  summary: string;
  description: string;
  location: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  attendees: { email: string; displayName?: string }[];
}

export function buildClarityEventPayload(booking: ClarityBooking): GoogleCalendarEventPayload {
  const { startMs, endMs } = slotToEpochRange(booking.dateIso, booking.timeSlot, 30);
  return {
    summary: `30-Minute Free Clarity Call — ${booking.fullName}`,
    description: [
      `Holnes Coaching & Counselling (Story Before Glory)`,
      `Booking Reference: ${booking.referenceCode}`,
      `Client: ${booking.fullName}`,
      `Email: ${booking.email}`,
      booking.phone ? `Phone: ${booking.phone}` : null,
      booking.topic ? `Focus: ${booking.topic}` : null,
    ]
      .filter(Boolean)
      .join('\n'),
    location: 'Online Consultation (Holnes)',
    start: {
      dateTime: new Date(startMs).toISOString(),
      timeZone: 'Europe/London',
    },
    end: {
      dateTime: new Date(endMs).toISOString(),
      timeZone: 'Europe/London',
    },
    attendees: [
      {
        email: booking.email,
        displayName: booking.fullName,
      },
    ],
  };
}
