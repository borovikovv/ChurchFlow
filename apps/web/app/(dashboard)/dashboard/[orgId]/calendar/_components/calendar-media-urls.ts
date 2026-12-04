import type { CalendarEventsPayload } from '@churchflow/shared';

/**
 * The stable link to an organization's image, through the web origin's `/v1` rewrite so the
 * `<img>` request carries the session cookie and the API checks membership each time it is loaded.
 *
 * A presigned S3 url must never be handed to the calendar: it expires after five minutes, while the
 * calendar keeps the events it loaded for as long as the tab stays open, so an image opened later
 * shows up broken. This url does not expire, and since every upload gets a new asset id it is also
 * safe for the browser to cache.
 */
export function organizationMediaContentUrl(organizationId: string, assetId: string): string {
  return `/v1/organizations/${organizationId}/media/${assetId}/content`;
}

/** Point every event image and member photo in the payload at its stable content url. */
export function applyCalendarMediaUrls(
  organizationId: string,
  payload: Pick<CalendarEventsPayload, 'events' | 'members'>,
): void {
  const url = (assetId: string) => organizationMediaContentUrl(organizationId, assetId);

  payload.members.forEach((member) => {
    if (member.photoAssetId) member.photoUrl = url(member.photoAssetId);
  });
  payload.events.forEach((event) => {
    if (event.linkedMember?.photoAssetId) {
      event.linkedMember.photoUrl = url(event.linkedMember.photoAssetId);
    }
    event.assignees.forEach((assignee) => {
      if (assignee.photoAssetId) assignee.photoUrl = url(assignee.photoAssetId);
    });
    [
      event.serviceDetails?.preacher,
      event.serviceDetails?.serviceHost,
      event.serviceDetails?.worshipLead,
      event.serviceDetails?.communionLead,
      event.serviceDetails?.soundEngineer,
      event.serviceDetails?.livestreamLead,
      event.serviceDetails?.slidesOperator,
    ].forEach((person) => {
      if (person?.photoAssetId) person.photoUrl = url(person.photoAssetId);
    });
    if (event.image?.id) event.image.url = url(event.image.id);
  });
}
