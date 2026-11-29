import type { CalendarEventItem } from '@churchflow/shared';
import { CALENDAR_REPEAT, CALENDAR_TYPE } from './calendar-constants';
import type { CalendarFormState, CalendarServiceFormPerson } from './calendar-types';

export function newEventForm(date: string): CalendarFormState {
  return {
    type: CALENDAR_TYPE.event,
    title: '',
    description: '',
    startDate: date,
    startTime: '09:00',
    endDate: '',
    endTime: '',
    allDay: false,
    reminder: '',
    repeatPeriod: CALENDAR_REPEAT.none,
    linkedMembershipId: '',
    imageAssetId: '',
    imageUrl: null,
    assigneeMembershipIds: [],
    taskCompleted: false,
    serviceDetails: emptyServiceDetails(),
  };
}

export function eventForm(event: CalendarEventItem): CalendarFormState {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;

  return {
    type: event.type,
    title: event.title,
    description: event.description ?? '',
    startDate: toDateInputValue(start),
    startTime: toTimeInputValue(start),
    endDate: end ? toDateInputValue(end) : '',
    endTime: end ? toTimeInputValue(end) : '',
    allDay: event.allDay,
    reminder: event.reminder ?? '',
    repeatPeriod: event.repeatPeriod,
    linkedMembershipId: event.linkedMember?.id ?? '',
    imageAssetId: event.image?.id ?? '',
    imageUrl: event.image?.url ?? null,
    assigneeMembershipIds: event.assignees.map((assignee) => assignee.id),
    taskCompleted: event.taskCompleted,
    serviceDetails: {
      preacher: servicePersonForm(event.serviceDetails?.preacher ?? null),
      serviceHost: servicePersonForm(event.serviceDetails?.serviceHost ?? null),
      worshipLead: servicePersonForm(event.serviceDetails?.worshipLead ?? null),
      hasCommunion: event.serviceDetails?.hasCommunion ?? false,
      communionLead: servicePersonForm(event.serviceDetails?.communionLead ?? null),
      soundEngineer: servicePersonForm(event.serviceDetails?.soundEngineer ?? null),
      livestreamLead: servicePersonForm(event.serviceDetails?.livestreamLead ?? null),
      slidesOperator: servicePersonForm(event.serviceDetails?.slidesOperator ?? null),
      biblePassage: event.serviceDetails?.biblePassage ?? '',
      songs: event.serviceDetails?.songs.join('\n') ?? '',
    },
  };
}

export function emptyServiceDetails(): CalendarFormState['serviceDetails'] {
  return {
    preacher: emptyServicePerson(),
    serviceHost: emptyServicePerson(),
    worshipLead: emptyServicePerson(),
    hasCommunion: false,
    communionLead: emptyServicePerson(),
    soundEngineer: emptyServicePerson(),
    livestreamLead: emptyServicePerson(),
    slidesOperator: emptyServicePerson(),
    biblePassage: '',
    songs: '',
  };
}

function emptyServicePerson(): CalendarServiceFormPerson {
  return { membershipId: '', customName: '' };
}

function servicePersonForm(
  person: NonNullable<CalendarEventItem['serviceDetails']>['preacher'] | null,
): CalendarServiceFormPerson {
  return {
    membershipId: person?.membershipId ?? '',
    customName: person?.customName ?? '',
  };
}

export function combineLocalDateTime(date: string, time: string): string {
  return new Date(`${date}T${time || '00:00'}`).toISOString();
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toTimeInputValue(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDateLabel(value: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T12:00`));
}

export function formatAgendaDateLabel(value: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${value}T12:00`));
}

export function formatTimeLabel(value: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(
    new Date(value),
  );
}

export function formatEventSchedule(
  event: Pick<CalendarEventItem, 'allDay' | 'endsAt' | 'startsAt'>,
  locale = 'en-US',
): { date: string; time: string | null } {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  const dateFormat = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeFormat = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });

  if (!end || toDateInputValue(start) === toDateInputValue(end)) {
    if (event.allDay) return { date: dateFormat.format(start), time: null };
    return {
      date: dateFormat.format(start),
      time: end ? timeFormat.formatRange(start, end) : timeFormat.format(start),
    };
  }
  if (event.allDay) return { date: dateFormat.formatRange(start, end), time: null };

  return {
    date: new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).formatRange(start, end),
    time: null,
  };
}

export function formatMonthLabel(value: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

export function daysInRange(rangeStart: string, rangeEnd: string): Date[] {
  const days: Date[] = [];
  const current = new Date(rangeStart);
  const end = new Date(rangeEnd);
  while (current < end) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return days;
}

export function eventImageUrl(event: CalendarEventItem): string | null {
  return event.image?.url ?? event.linkedMember?.photoUrl ?? event.assignees[0]?.photoUrl ?? null;
}
