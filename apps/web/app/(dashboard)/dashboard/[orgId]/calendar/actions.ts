'use server';

import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/api/client';
import { getCurrentUser } from '@/auth/session';
import { getMessages } from '@/i18n/messages';
import type {
  CalendarEventItem,
  CalendarEventsPayload,
  CalendarEventType,
  CalendarPreferences,
  CreateCalendarEventInput,
  UpdateCalendarEventInput,
} from '@churchflow/shared';
import { listCalendarEventsQuerySchema } from '@churchflow/shared';
import {
  applyCalendarMediaUrls,
  organizationMediaContentUrl,
} from './_components/calendar-media-urls';

export async function loadCalendarEventsAction(input: {
  organizationId: string;
  rangeStart: string;
  rangeEnd: string;
  types: CalendarEventType[];
}) {
  const parsedQuery = listCalendarEventsQuerySchema.safeParse({
    rangeStart: input.rangeStart,
    rangeEnd: input.rangeEnd,
    types: input.types,
  });
  if (!parsedQuery.success) {
    const user = await getCurrentUser();
    const messages = getMessages(user?.locale ?? 'en');
    return { ok: false as const, error: messages.calendar.invalidRangeOrFilters };
  }

  const query = new URLSearchParams({
    rangeStart: parsedQuery.data.rangeStart,
    rangeEnd: parsedQuery.data.rangeEnd,
    types: parsedQuery.data.types?.join(',') ?? '',
  });
  const result = await apiFetch<CalendarEventsPayload>(
    `/organizations/${input.organizationId}/calendar-events?${query}`,
  );
  if (!result.ok) return { ok: false as const, error: result.error.message };

  applyCalendarMediaUrls(input.organizationId, result.data);
  return { ok: true as const, payload: result.data };
}

export async function updateCalendarPreferencesAction(input: {
  organizationId: string;
  visibleEventTypes: CalendarEventType[];
}) {
  const result = await apiFetch<CalendarPreferences>(
    `/organizations/${input.organizationId}/calendar-events/preferences`,
    {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ visibleEventTypes: input.visibleEventTypes }),
    },
  );
  return result.ok
    ? { ok: true as const, preferences: result.data }
    : { ok: false as const, error: result.error.message };
}

export async function createCalendarEventAction(input: {
  organizationId: string;
  event: CreateCalendarEventInput;
}) {
  const result = await apiFetch<CalendarEventItem>(
    `/organizations/${input.organizationId}/calendar-events`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input.event),
    },
  );
  revalidatePath(`/dashboard/${input.organizationId}/calendar`);
  return result.ok
    ? { ok: true as const, event: result.data }
    : { ok: false as const, error: result.error.message };
}

export async function updateCalendarEventAction(input: {
  organizationId: string;
  eventId: string;
  event: UpdateCalendarEventInput;
}) {
  const result = await apiFetch<CalendarEventItem>(
    `/organizations/${input.organizationId}/calendar-events/${input.eventId}`,
    {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input.event),
    },
  );
  revalidatePath(`/dashboard/${input.organizationId}/calendar`);
  return result.ok
    ? { ok: true as const, event: result.data }
    : { ok: false as const, error: result.error.message };
}

export async function deleteCalendarEventAction(input: {
  organizationId: string;
  eventId: string;
}) {
  const result = await apiFetch<{ id: string }>(
    `/organizations/${input.organizationId}/calendar-events/${input.eventId}`,
    { method: 'DELETE' },
  );
  revalidatePath(`/dashboard/${input.organizationId}/calendar`);
  return result.ok
    ? { ok: true as const, deletedEventId: result.data.id }
    : { ok: false as const, error: result.error.message };
}

export async function toggleCalendarTaskCompletionAction(input: {
  organizationId: string;
  eventId: string;
  completed: boolean;
}) {
  const result = await apiFetch<CalendarEventItem>(
    `/organizations/${input.organizationId}/calendar-events/${input.eventId}/completion`,
    {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ completed: input.completed }),
    },
  );
  return result.ok
    ? { ok: true as const, event: result.data }
    : { ok: false as const, error: result.error.message };
}

export async function prepareCalendarEventImageAction(input: {
  organizationId: string;
  filename: string;
  mimeType: string;
  byteSize: number;
}) {
  const result = await apiFetch<{ assetId: string; uploadUrl: string }>(
    `/organizations/${input.organizationId}/media/calendar-events/image-upload`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    },
  );
  return result.ok
    ? { ok: true as const, ...result.data }
    : { ok: false as const, error: result.error.message };
}

export async function confirmCalendarEventImageAction(input: {
  organizationId: string;
  assetId: string;
}) {
  const result = await apiFetch<{ assetId: string }>(
    `/organizations/${input.organizationId}/media/calendar-events/image-confirm`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ assetId: input.assetId }),
    },
  );
  if (!result.ok) return { ok: false as const, error: result.error.message };
  return {
    ok: true as const,
    assetId: input.assetId,
    imageUrl: organizationMediaContentUrl(input.organizationId, input.assetId),
  };
}
