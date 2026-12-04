import './support/web-module-hooks.ts';
import assert from 'node:assert/strict';
import test from 'node:test';

const { applyCalendarMediaUrls, organizationMediaContentUrl } =
  await import('../apps/web/app/(dashboard)/dashboard/[orgId]/calendar/_components/calendar-media-urls.ts');

const ORG_ID = '3f1a1f3e-0000-4000-8000-0000000000aa';
const IMAGE_ID = '3f1a1f3e-0000-4000-8000-0000000000bb';
const PHOTO_ID = '3f1a1f3e-0000-4000-8000-0000000000cc';

test('an event image links to the stable content route, never to a signed url', () => {
  assert.equal(
    organizationMediaContentUrl(ORG_ID, IMAGE_ID),
    `/v1/organizations/${ORG_ID}/media/${IMAGE_ID}/content`,
  );
});

test('event images and member photos get stable urls in place', () => {
  const payload = {
    members: [{ photoAssetId: PHOTO_ID, photoUrl: 'https://s3.example/signed?X-Amz-Expires=300' }],
    events: [
      {
        image: { id: IMAGE_ID, url: 'https://s3.example/signed?X-Amz-Expires=300' },
        linkedMember: { photoAssetId: PHOTO_ID, photoUrl: null },
        assignees: [{ photoAssetId: null, photoUrl: '/v1/users/avatar' }],
        serviceDetails: { preacher: { photoAssetId: PHOTO_ID, photoUrl: null } },
      },
    ],
  };

  applyCalendarMediaUrls(ORG_ID, payload as never);

  const photoUrl = `/v1/organizations/${ORG_ID}/media/${PHOTO_ID}/content`;
  assert.equal(payload.members[0]?.photoUrl, photoUrl);
  assert.equal(
    payload.events[0]?.image.url,
    `/v1/organizations/${ORG_ID}/media/${IMAGE_ID}/content`,
  );
  assert.equal(payload.events[0]?.linkedMember.photoUrl, photoUrl);
  assert.equal(payload.events[0]?.assignees[0]?.photoUrl, '/v1/users/avatar');
  assert.equal(payload.events[0]?.serviceDetails.preacher.photoUrl, photoUrl);
});
