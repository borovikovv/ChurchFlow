const assert = require('node:assert/strict');
const test = require('node:test');
const {
  buildCalendarEventChanges,
  calendarEventAuditSnapshot,
  calendarEventCreatedMetadata,
} = require('../dist/modules/calendar-events/calendar-event-audit-metadata');

function member(displayName) {
  return { profile: { displayName }, user: null };
}

function serviceEvent(overrides = {}) {
  return {
    title: 'Sunday service',
    type: 'SERVICE',
    description: '<p>Welcome</p>',
    startsAt: new Date('2026-12-06T08:00:00.000Z'),
    endsAt: new Date('2026-12-06T10:00:00.000Z'),
    allDay: false,
    reminder: null,
    repeatPeriod: 'NONE',
    taskCompleted: false,
    imageAssetId: null,
    linkedMembership: null,
    assignees: [],
    serviceDetails: {
      hasCommunion: false,
      biblePassage: 'John 3:16',
      participants: [
        {
          role: 'PREACHER',
          displayNameSnapshot: 'Ivan',
          customName: null,
          membership: member('Ivan'),
        },
      ],
      songs: [{ title: 'Amazing Grace' }],
    },
    ...overrides,
  };
}

function changes(before, after) {
  return buildCalendarEventChanges(
    calendarEventAuditSnapshot(before),
    calendarEventAuditSnapshot(after),
  );
}

test('an unchanged save records no changes', () => {
  assert.deepEqual(changes(serviceEvent(), serviceEvent()), []);
});

test('records what a field was and what it became', () => {
  assert.deepEqual(changes(serviceEvent(), serviceEvent({ title: 'Christmas service' })), [
    { field: 'title', from: 'Sunday service', to: 'Christmas service' },
  ]);
});

test('records a moved start time as ISO timestamps', () => {
  assert.deepEqual(
    changes(serviceEvent(), serviceEvent({ startsAt: new Date('2026-12-06T09:00:00.000Z') })),
    [{ field: 'startsAt', from: '2026-12-06T08:00:00.000Z', to: '2026-12-06T09:00:00.000Z' }],
  );
});

test('records a changed service participant by role and name', () => {
  const after = serviceEvent();
  after.serviceDetails = {
    ...after.serviceDetails,
    participants: [
      { role: 'PREACHER', displayNameSnapshot: 'Petro', customName: null, membership: null },
      { role: 'SOUND_ENGINEER', displayNameSnapshot: null, customName: 'Guest', membership: null },
    ],
  };

  assert.deepEqual(changes(serviceEvent(), after), [
    { field: 'serviceRole.PREACHER', from: 'Ivan', to: 'Petro' },
    { field: 'serviceRole.SOUND_ENGINEER', from: null, to: 'Guest' },
  ]);
});

test('records that the description changed without copying its content', () => {
  assert.deepEqual(changes(serviceEvent(), serviceEvent({ description: '<p>Hello</p>' })), [
    { field: 'description', from: null, to: null },
  ]);
});

test('a created entry names the event and its filled-in details', () => {
  const metadata = calendarEventCreatedMetadata(serviceEvent());

  assert.equal(metadata.title, 'Sunday service');
  assert.equal(metadata.type, 'SERVICE');
  assert.equal(metadata.startsAt, '2026-12-06T08:00:00.000Z');
  assert.deepEqual(
    metadata.details.map((detail) => detail.field),
    ['endsAt', 'biblePassage', 'songs', 'serviceRole.PREACHER'],
  );
});

test('re-created participants in another order do not read as a change', () => {
  const participants = (names) =>
    names.map((name) => ({
      role: 'WORSHIP_LEAD',
      displayNameSnapshot: name,
      customName: null,
      membership: null,
    }));
  const withTeam = (names) => {
    const event = serviceEvent();
    event.serviceDetails = { ...event.serviceDetails, participants: participants(names) };
    return event;
  };

  assert.deepEqual(
    changes(withTeam(['Olha', 'Anna', 'Maria']), withTeam(['Maria', 'Olha', 'Anna'])),
    [],
  );
});
