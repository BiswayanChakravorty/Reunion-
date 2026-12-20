import { MilestoneDoc } from './types';
import { CATEGORY_LABELS } from './constants';

export interface CountdownResult {
  daysRemaining: number;
  nextDate: Date;
  formattedDate: string;
  isToday: boolean;
  yearsTurning: number | null;
}

export function computeCountdown(
  dateStr: string,
  recurringAnnual: boolean
): CountdownResult {
  const parts = dateStr.split('-').map(Number);
  const year = parts[0] || new Date().getFullYear();
  const month = (parts[1] || 1) - 1;
  const day = parts[2] || 1;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let nextDate = new Date(year, month, day);
  if (recurringAnnual) {
    nextDate = new Date(today.getFullYear(), month, day);
    if (nextDate.getTime() < today.getTime()) {
      nextDate = new Date(today.getFullYear() + 1, month, day);
    }
  }

  const diffMs = nextDate.getTime() - today.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const yearsTurning =
    recurringAnnual && nextDate.getFullYear() > year
      ? nextDate.getFullYear() - year
      : null;

  const formattedDate = nextDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    daysRemaining,
    nextDate,
    formattedDate,
    isToday: daysRemaining === 0,
    yearsTurning,
  };
}

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatIcsDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Exports a single milestone (or all milestones) as a valid RFC 5545 .ics file
 * with 1-day-prior and morning-of reminder alarms for Google/Apple/Outlook Calendar.
 */
export function downloadMilestoneIcs(
  milestones: Pick<
    MilestoneDoc,
    'id' | 'title' | 'date' | 'category' | 'recurringAnnual' | 'note' | 'personLabel'
  >[],
  filename = 'reunion-reminders.ics'
): void {
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const events = milestones.map((m) => {
    const { nextDate } = computeCountdown(m.date, m.recurringAnnual);
    const endDate = new Date(nextDate);
    endDate.setDate(endDate.getDate() + 1);

    const summary = m.personLabel ? `${m.title} — ${m.personLabel}` : m.title;
    const descLines = [
      CATEGORY_LABELS[m.category],
      m.note ? m.note : '',
      'Saved with Reunion — start a video call & puzzle together.',
    ]
      .filter(Boolean)
      .join('\n');

    return [
      'BEGIN:VEVENT',
      `UID:reunion-${m.id}@reunion.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${formatIcsDate(nextDate)}`,
      `DTEND;VALUE=DATE:${formatIcsDate(endDate)}`,
      m.recurringAnnual ? 'RRULE:FREQ=YEARLY' : '',
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(descLines)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Tomorrow: ${summary}`)}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Today: ${summary}`)}`,
      'TRIGGER:PT9H',
      'END:VALARM',
      'END:VEVENT',
    ]
      .filter(Boolean)
      .join('\r\n');
  });

  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Reunion//Milestones & Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
