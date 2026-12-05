export const AUTH_COOKIE_NAMES = {
  session: 'churchflow_session',
  access: 'churchflow_access',
  refresh: 'churchflow_refresh',
} as const;

export const SESSION_IDLE_TTL_SECONDS = 30 * 24 * 60 * 60;

export const APP_LOCALES = ['en', 'uk'] as const;
export const DEFAULT_APP_LOCALE = 'en';

export const ORG_PERMISSIONS = {
  membersManage: 'members.manage',
  websiteManage: 'website.manage',
  mediaManage: 'media.manage',
  knowledgeManage: 'knowledge.manage',
} as const;

export const BUDGET_AUDIT_ENTITY_TYPE = 'Budget';

export const PHOTO_UPLOAD_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const PHOTO_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
export const LOGO_UPLOAD_MIME_TYPES = [...PHOTO_UPLOAD_MIME_TYPES, 'image/svg+xml'] as const;

export const PUBLIC_SECTION_TYPES = [
  'hero',
  'about',
  'schedule',
  'gallery',
  'contact',
  'live',
  'giving',
  'footer',
] as const;

export const WEBSITE_TEMPLATES = ['default', 'city'] as const;
export const DEFAULT_WEBSITE_TEMPLATE = 'default';

/** Starter section sets a template can offer when an owner creates an inner page. */
export const WEBSITE_PAGE_PRESETS = ['about', 'contacts', 'giving'] as const;

export const WEBSITE_NAVIGATION_MAX_LINKS = 10;

export const WEBSITE_LIVE_MODES = ['schedule', 'manual'] as const;

/**
 * ChurchFlow modules a section can read live data from. A section keeps manual content until the
 * module has a resolver, so this list may name modules that nothing resolves yet.
 */
export const WEBSITE_SECTION_MODULES = [
  'events',
  'groups',
  'leaders',
  'media',
  'announcements',
  'giving',
  'serviceSchedule',
] as const;

/** A source stores references to records, so the list stays short enough to render as one section. */
export const WEBSITE_SECTION_SOURCE_MAX_REFS = 24;
export const WEBSITE_SECTION_SOURCE_MAX_LIMIT = 24;

export const CALENDAR_EVENT_TYPES = [
  'BIRTHDAY',
  'ANNIVERSARY',
  'TASK',
  'EVENT',
  'SERVICE',
] as const;

export const CALENDAR_EVENT_TYPE = {
  birthday: 'BIRTHDAY',
  anniversary: 'ANNIVERSARY',
  task: 'TASK',
  event: 'EVENT',
  service: 'SERVICE',
} as const;

export const CALENDAR_SERVICE_ROLES = [
  'PREACHER',
  'SERVICE_HOST',
  'WORSHIP_LEAD',
  'COMMUNION_LEAD',
  'SOUND_ENGINEER',
  'LIVESTREAM_LEAD',
  'SLIDES_OPERATOR',
] as const;

export const CALENDAR_SERVICE_ROLE = {
  preacher: 'PREACHER',
  serviceHost: 'SERVICE_HOST',
  worshipLead: 'WORSHIP_LEAD',
  communionLead: 'COMMUNION_LEAD',
  soundEngineer: 'SOUND_ENGINEER',
  livestreamLead: 'LIVESTREAM_LEAD',
  slidesOperator: 'SLIDES_OPERATOR',
} as const;

export const CALENDAR_SERVICE_ROLE_LABELS = {
  PREACHER: 'Preacher',
  SERVICE_HOST: 'Host',
  WORSHIP_LEAD: 'Worship',
  COMMUNION_LEAD: 'Communion',
  SOUND_ENGINEER: 'Sound',
  LIVESTREAM_LEAD: 'Livestream',
  SLIDES_OPERATOR: 'Slides & laptop',
} as const satisfies Record<(typeof CALENDAR_SERVICE_ROLES)[number], string>;

export const CALENDAR_SERVICE_ROLE_LABELS_BY_LOCALE = {
  en: CALENDAR_SERVICE_ROLE_LABELS,
  uk: {
    PREACHER: 'Проповідник',
    SERVICE_HOST: 'Ведучий',
    WORSHIP_LEAD: 'Прославлення',
    COMMUNION_LEAD: 'Причастя',
    SOUND_ENGINEER: 'Звукооператор',
    LIVESTREAM_LEAD: 'Трансляція',
    SLIDES_OPERATOR: 'Слайди і ноутбук',
  },
} as const satisfies Record<
  (typeof APP_LOCALES)[number],
  Record<(typeof CALENDAR_SERVICE_ROLES)[number], string>
>;

export const RICH_TEXT_ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'em',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'a',
] as const;

export const RICH_TEXT_ALLOWED_ATTRIBUTES = {
  a: ['href'],
} as const;

export const RICH_TEXT_ALLOWED_URL_SCHEMES = ['http', 'https'] as const;

export const RICH_TEXT_MAX_LENGTH = 10000;

export const NOTIFICATION_TYPES = [
  'TASK_ASSIGNED',
  'TASK_UPDATED',
  'TASK_DUE_REMINDER',
  'CALENDAR_EVENT_LINKED',
  'CALENDAR_EVENT_REMINDER',
  'SERVICE_ASSIGNED',
  'SERVICE_REMINDER',
  'MEMBER_ADDED',
  'MEMBER_REMOVED',
  'ORGANIZATION_REQUEST_CREATED',
  'PRAYER_REQUEST_CREATED',
  'BIRTHDAY_DIGEST',
  'ORGANIZATION_ANNOUNCEMENT',
  'SUBSCRIPTION_REQUIRED',
  'SUBSCRIPTION_PAYMENT_FAILED',
  'SUBSCRIPTION_RESTRICTED',
  'SUBSCRIPTION_RENEWED',
  'SUBSCRIPTION_CANCELED',
  'MEMBERSHIP_CLAIM_REQUESTED',
] as const;

export const AUDIT_ENTITY_TYPES = [
  'AiToolExecution',
  'BirthdayDigest',
  'Budget',
  'CalendarEvent',
  'ImportantDate',
  'KnowledgeEntry',
  'MediaAsset',
  'MembershipClaim',
  'Organization',
  'OrganizationGroup',
  'OrganizationInvitation',
  'OrganizationMember',
  'OrganizationMemberRelationship',
  'OrganizationRequest',
  'OrganizationWebsite',
  'PrayerRequest',
  'ServiceRoleGroups',
  'Subscription',
  'User',
  'WebsitePage',
  'WebsiteSection',
] as const;

// Activity log entries older than this are deleted every night.
export const AUDIT_LOG_RETENTION_YEARS = 2;

export const PRAYER_REQUEST_TABS = ['active', 'archived'] as const;

export const DEFAULT_PRAYER_REQUEST_PAGE_SIZE = 10;

export const PRAYER_REQUEST_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export const BUDGET_GROUPS = [
  'INCOME',
  'FACILITY',
  'TABLES',
  'PASTORS',
  'DISCIPLESHIP',
  'EVANGELISM',
  'OTHER',
] as const;

export const BUDGET_GROUP = {
  income: 'INCOME',
  facility: 'FACILITY',
  tables: 'TABLES',
  pastors: 'PASTORS',
  discipleship: 'DISCIPLESHIP',
  evangelism: 'EVANGELISM',
  other: 'OTHER',
} as const;

export const BUDGET_CATEGORY_TYPES = ['INCOME', 'EXPENSE'] as const;

export const BUDGET_CATEGORY_TYPE = {
  income: 'INCOME',
  expense: 'EXPENSE',
} as const;

export const BUDGET_CURRENCIES = ['UAH', 'USD', 'EUR'] as const;

export const DEFAULT_BUDGET_BASE_CURRENCY = 'UAH';

export const BUDGET_AMOUNT_FIELDS = ['amountUah', 'amountUsd', 'amountEur'] as const;

export const BUDGET_ENTRY_FIELDS = ['AMOUNT_UAH', 'AMOUNT_USD', 'AMOUNT_EUR'] as const;

export const BUDGET_ENTRY_FIELD = {
  amountUah: 'AMOUNT_UAH',
  amountUsd: 'AMOUNT_USD',
  amountEur: 'AMOUNT_EUR',
} as const;

export const DEFAULT_BUDGET_MONTH_ROW_COUNT = 10;

export const BUDGET_MONTH_ROW_COUNT = DEFAULT_BUDGET_MONTH_ROW_COUNT;

export const DEFAULT_BUDGET_CATEGORIES = [
  {
    group: BUDGET_GROUP.income,
    type: BUDGET_CATEGORY_TYPE.income,
    name: 'Office rent income',
  },
  {
    group: BUDGET_GROUP.income,
    type: BUDGET_CATEGORY_TYPE.income,
    name: 'Offerings and donations',
  },
  { group: BUDGET_GROUP.income, type: BUDGET_CATEGORY_TYPE.income, name: 'USD income' },
  { group: BUDGET_GROUP.income, type: BUDGET_CATEGORY_TYPE.income, name: 'EUR income' },
  {
    group: BUDGET_GROUP.facility,
    type: BUDGET_CATEGORY_TYPE.expense,
    name: 'Rent, utilities and cleaning',
  },
  { group: BUDGET_GROUP.facility, type: BUDGET_CATEGORY_TYPE.expense, name: 'Inventory' },
  {
    group: BUDGET_GROUP.facility,
    type: BUDGET_CATEGORY_TYPE.expense,
    name: 'Household supplies',
  },
  { group: BUDGET_GROUP.tables, type: BUDGET_CATEGORY_TYPE.expense, name: 'Sunday groceries' },
  { group: BUDGET_GROUP.tables, type: BUDGET_CATEGORY_TYPE.expense, name: 'Holidays' },
  {
    group: BUDGET_GROUP.pastors,
    type: BUDGET_CATEGORY_TYPE.expense,
    name: 'Guest ministers expenses',
  },
  {
    group: BUDGET_GROUP.pastors,
    type: BUDGET_CATEGORY_TYPE.expense,
    name: 'Minister support',
  },
  { group: BUDGET_GROUP.discipleship, type: BUDGET_CATEGORY_TYPE.expense, name: 'Groups' },
  { group: BUDGET_GROUP.discipleship, type: BUDGET_CATEGORY_TYPE.expense, name: 'Catechesis' },
  { group: BUDGET_GROUP.evangelism, type: BUDGET_CATEGORY_TYPE.expense, name: 'Game nights' },
  { group: BUDGET_GROUP.other, type: BUDGET_CATEGORY_TYPE.expense, name: 'Other expenses' },
] as const;

export const ORGANIZATION_GROUP_ICONS = [
  'preaching',
  'worship',
  'choir',
  'prayer',
  'teaching',
  'children',
  'youth',
  'women',
  'men',
  'family',
  'missions',
  'evangelism',
  'media',
  'sound',
  'hospitality',
  'ushers',
  'charity',
  'smallGroup',
  'deacons',
  'leadership',
  'finance',
  'transport',
] as const;

/**
 * Roles a group with this icon is linked to by default: the group form ticks them when a group is
 * created, and the migration that introduced service role groups seeded existing groups from this
 * map. The host role has no default icon, so a church picks its group itself.
 */
export const ORGANIZATION_GROUP_ICON_SERVICE_ROLES: Partial<
  Record<
    (typeof ORGANIZATION_GROUP_ICONS)[number],
    ReadonlyArray<(typeof CALENDAR_SERVICE_ROLES)[number]>
  >
> = {
  preaching: ['PREACHER'],
  worship: ['WORSHIP_LEAD'],
  deacons: ['COMMUNION_LEAD'],
  sound: ['SOUND_ENGINEER'],
  media: ['LIVESTREAM_LEAD', 'SLIDES_OPERATOR'],
};

/**
 * Used only while a role has no linked group: people from groups with these icons are suggested
 * first, in this order.
 */
export const CALENDAR_SERVICE_ROLE_FALLBACK_GROUP_ICONS: Record<
  (typeof CALENDAR_SERVICE_ROLES)[number],
  ReadonlyArray<(typeof ORGANIZATION_GROUP_ICONS)[number]>
> = {
  PREACHER: ['preaching'],
  SERVICE_HOST: ['leadership', 'deacons', 'teaching'],
  WORSHIP_LEAD: ['worship'],
  COMMUNION_LEAD: ['deacons', 'leadership'],
  SOUND_ENGINEER: ['sound', 'media'],
  LIVESTREAM_LEAD: ['media', 'sound'],
  SLIDES_OPERATOR: ['media', 'sound'],
};

export const SERVICE_ROLE_GROUPS_MAX_PER_ROLE = 10;

export const DEFAULT_ORGANIZATION_GROUP_ICON = 'smallGroup';

/** Six-digit hex, so the badge foreground can be derived from a predictable channel split. */
export const ORGANIZATION_GROUP_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_ORGANIZATION_GROUP_COLOR = '#93C5FD';

export const ORGANIZATION_GROUP_MEMBER_ROLES = ['LEADER', 'MEMBER'] as const;

export const ORGANIZATION_GROUP_MEMBER_ROLE = {
  leader: 'LEADER',
  member: 'MEMBER',
} as const;

export const ORGANIZATION_GROUP_NAME_MAX_LENGTH = 80;
export const ORGANIZATION_GROUP_DESCRIPTION_MAX_LENGTH = 500;
export const ORGANIZATION_GROUP_RESPONSIBILITY_MAX_LENGTH = 200;
export const ORGANIZATION_GROUP_MEMBERS_MAX_PER_ADD = 200;

export const ORGANIZATION_GROUPS_VIEWS = ['list', 'board'] as const;

/** Board nodes that are computed by the API rather than stored as groups. */
export const ORGANIZATION_GROUP_BOARD_COMPUTED_NODE_KEYS = ['unassigned', 'visitors'] as const;

export const ORGANIZATION_GROUP_BOARD_COMPUTED_NODE_KEY = {
  unassigned: 'unassigned',
  visitors: 'visitors',
} as const;

export const ORGANIZATION_GROUP_BOARD_LAYOUT_MAX_NODES = 500;
export const ORGANIZATION_GROUP_BOARD_COORDINATE_LIMIT = 1_000_000;

export const MEMBER_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
export const DEFAULT_MEMBER_PAGE_SIZE = 25;
export const MEMBER_TABS = ['active', 'archived'] as const;
export const MEMBER_ACCESS_METHODS = ['telegram', 'email'] as const;

export const MEMBER_CSV_TEMPLATE_COLUMNS = [
  'displayName',
  'email',
  'phone',
  'role',
  'groups',
  'memberSince',
  'birthday',
  'anniversary',
  'notes',
  'biography',
  'familyNotes',
] as const;

export const CALENDAR_EVENT_REMINDERS = ['ONE_HOUR', 'ONE_DAY', 'ONE_WEEK'] as const;

export const CALENDAR_EVENT_REPEAT_PERIODS = [
  'NONE',
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'YEARLY',
] as const;

export const CALENDAR_EVENT_REPEAT_PERIOD = {
  none: 'NONE',
  daily: 'DAILY',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  yearly: 'YEARLY',
} as const;

export const DEFAULT_CALENDAR_VISIBLE_EVENT_TYPES = CALENDAR_EVENT_TYPES;

// Repeating events expand in this zone, so an occurrence's calendar day is read in it too.
export const CALENDAR_TIME_ZONE = 'Europe/Kyiv';
