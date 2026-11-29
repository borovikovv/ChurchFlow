-- Link groups with the media icon to the new slides and laptop role, as the service role groups
-- migration did for the other roles. Must match ORGANIZATION_GROUP_ICON_SERVICE_ROLES in
-- @churchflow/shared. A separate migration, because Postgres cannot use an enum value in the
-- transaction that adds it. Groups that share an icon are ordered by name.
INSERT INTO "organization_service_role_groups" ("organization_id", "role", "group_id", "position")
SELECT
    g."organization_id",
    'SLIDES_OPERATOR'::"CalendarServiceRole",
    g."id",
    (ROW_NUMBER() OVER (PARTITION BY g."organization_id" ORDER BY g."name", g."id") - 1)::INTEGER
FROM "organization_groups" g
WHERE g."icon"::text = 'media'
ON CONFLICT DO NOTHING;
