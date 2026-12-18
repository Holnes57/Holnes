import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClarityEventPayload,
  buildGoogleCalendarTemplateUrl,
  buildIcsContent,
  doesSlotOverlapBusyRange,
  findNextBookableDate,
  getAvailableSlotsForDate,
  toIsoDate,
  validateClarityBookingInput,
  type BusyInterval,
  type ClarityBooking,
} from './clarityBooking';

test('getAvailableSlotsForDate returns empty on weekends and filters booked slots on weekdays', () => {
  const today = new Date(2026, 11, 17); // Thu Dec 17, 2026
  const saturday = '2026-12-19';
  assert.deepEqual(getAvailableSlotsForDate(saturday, [], today), []);

  const friday = '2026-12-18';
  const booked: ClarityBooking[] = [
    {
      referenceCode: 'CLR-123456',
      dateIso: friday,
      timeSlot: '09:30',
      fullName: 'Test Client',
      email: 'client@example.com',
      phone: '+44 7700 900111',
      topic: 'Clarity',
      createdAt: '2026-12-17T09:00:00Z',
    },
  ];
  const slots = getAvailableSlotsForDate(friday, booked, today);
  assert.equal(slots.includes('09:30'), false);
  assert.equal(slots.includes('10:00'), true);
});

test('doesSlotOverlapBusyRange & getAvailableSlotsForDate exclude Google Calendar busy intervals', () => {
  const today = new Date(2026, 11, 17);
  const friday = '2026-12-18';
  const busy: BusyInterval[] = [
    // Overlaps 10:00–10:30 and 11:00–11:30
    { start: '2026-12-18T10:15:00Z', end: '2026-12-18T11:10:00Z' },
  ];

  assert.equal(doesSlotOverlapBusyRange(friday, '09:30', busy), false);
  assert.equal(doesSlotOverlapBusyRange(friday, '10:00', busy), true);
  assert.equal(doesSlotOverlapBusyRange(friday, '11:00', busy), true);
  assert.equal(doesSlotOverlapBusyRange(friday, '11:30', busy), false);

  const openSlots = getAvailableSlotsForDate(friday, [], today, busy);
  assert.equal(openSlots.includes('09:30'), true);
  assert.equal(openSlots.includes('10:00'), false);
  assert.equal(openSlots.includes('11:00'), false);
  assert.equal(openSlots.includes('11:30'), true);
});

test('findNextBookableDate skips weekend to Monday and skips fully busy days', () => {
  const today = new Date(2026, 11, 17);
  assert.equal(findNextBookableDate('2026-12-19', [], today), '2026-12-21');

  const allDayBusy: BusyInterval[] = [
    { start: '2026-12-21T08:00:00Z', end: '2026-12-21T18:00:00Z' },
  ];
  assert.equal(findNextBookableDate('2026-12-19', [], today, allDayBusy), '2026-12-22');
});

test('toIsoDate formats YYYY-MM-DD consistently', () => {
  assert.equal(toIsoDate(new Date(2026, 11, 17)), '2026-12-17');
});

test('validateClarityBookingInput validates required fields and email', () => {
  const bad = validateClarityBookingInput({
    fullName: '',
    email: 'invalid',
    phone: '12',
    dateIso: '2026-12-18',
    timeSlot: '10:00',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.email);
  assert.ok(bad.phone);

  const ok = validateClarityBookingInput({
    fullName: 'Amara Okafor',
    email: 'amara@example.com',
    phone: '+44 7700 900123',
    dateIso: '2026-12-18',
    timeSlot: '10:00',
  });
  assert.deepEqual(ok, {});
});

test('buildGoogleCalendarTemplateUrl, buildIcsContent, and buildClarityEventPayload create valid calendar entries', () => {
  const booking: ClarityBooking = {
    referenceCode: 'CLR-884422',
    dateIso: '2026-12-18',
    timeSlot: '14:00',
    fullName: 'Amara Okafor',
    email: 'amara@example.com',
    phone: '+44 7700 900123',
    topic: '1-1 Healing the Inner Self',
    createdAt: '2026-12-17T09:00:00Z',
  };

  const url = buildGoogleCalendarTemplateUrl(booking);
  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(url.includes('20261218T140000Z'));
  assert.ok(url.includes('20261218T143000Z'));

  const ics = buildIcsContent(booking);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20261218T140000Z'));
  assert.ok(ics.includes('DTEND:20261218T143000Z'));
  assert.ok(ics.includes('UID:CLR-884422@holnes.co.uk'));

  const payload = buildClarityEventPayload(booking);
  assert.equal(payload.start.dateTime, '2026-12-18T14:00:00.000Z');
  assert.equal(payload.end.dateTime, '2026-12-18T14:30:00.000Z');
  assert.equal(payload.attendees[0].email, 'amara@example.com');
});
