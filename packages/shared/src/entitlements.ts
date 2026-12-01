export const ENTITLEMENTS = {
  membersRead: 'members.read',
  membersWrite: 'members.write',
  calendarRead: 'calendar.read',
  calendarWrite: 'calendar.write',
  prayersRead: 'prayers.read',
  prayersWrite: 'prayers.write',
  websiteRead: 'website.read',
  websiteWrite: 'website.write',
  filesRead: 'files.read',
  filesUpload: 'files.upload',
  budgetRead: 'budget.read',
  budgetWrite: 'budget.write',
} as const;

export type Entitlement = (typeof ENTITLEMENTS)[keyof typeof ENTITLEMENTS];

/** The same values as a tuple, for the zod enums that describe them on the wire. */
export const ENTITLEMENT_VALUES = [
  ENTITLEMENTS.membersRead,
  ENTITLEMENTS.membersWrite,
  ENTITLEMENTS.calendarRead,
  ENTITLEMENTS.calendarWrite,
  ENTITLEMENTS.prayersRead,
  ENTITLEMENTS.prayersWrite,
  ENTITLEMENTS.websiteRead,
  ENTITLEMENTS.websiteWrite,
  ENTITLEMENTS.filesRead,
  ENTITLEMENTS.filesUpload,
  ENTITLEMENTS.budgetRead,
  ENTITLEMENTS.budgetWrite,
] as const;

/**
 * Returned by the API when an action is refused because of the organization's subscription
 * rather than because of who is asking. The web layer branches on this to offer billing
 * instead of rendering a bare permission error.
 */
export const ORGANIZATION_RESTRICTED_ERROR_CODE = 'ORGANIZATION_RESTRICTED';

export const SUBSCRIPTION_STATUSES = [
  'PENDING',
  'ACTIVE',
  'PAST_DUE',
  'RESTRICTED',
  'CANCELED',
] as const;

export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/**
 * The transition window given to organizations that already existed when billing shipped, and
 * the grace period after a failed payment. They share a length today but answer different
 * questions, so they stay separate: changing one must not move the other.
 */
export const BILLING_TRANSITION_WINDOW_DAYS = 7;
export const BILLING_GRACE_PERIOD_DAYS = 7;

/** Full access a newly created organization gets before a subscription is required. */
export const BILLING_TRIAL_PERIOD_DAYS = 14;

/**
 * How long an offered checkout is reused instead of a fresh order being minted. Two clicks
 * seconds apart are one intent, and every extra order is another LiqPay page that can still be
 * paid; the window is short enough that a genuinely later attempt is priced anew.
 */
export const BILLING_CHECKOUT_REUSE_MINUTES = 30;

/**
 * How long a paid period may be over before silence is treated as a failed charge. LiqPay may
 * settle a day late, so this is not zero; leaving it unbounded would mean a single undelivered
 * callback grants an organization free access forever.
 */
export const BILLING_RECONCILIATION_GRACE_DAYS = 2;

/**
 * How far past its deadline a rollout window may be found before it is treated as one that
 * expired while nothing was enforcing it, and is reopened instead of consumed. The dunning job
 * runs nightly, so a window under enforcement is never more than a day stale; a longer gap means
 * billing was switched off or the API was not running, and the organizations concerned were
 * never warned that their window was running out.
 */
export const BILLING_ROLLOUT_WINDOW_STALE_DAYS = 2;

/** The price is charged in UAH, at the equivalent of this many US dollars per month. */
export const SUBSCRIPTION_USD_REFERENCE_AMOUNT = 4.5;

export const ALL_ENTITLEMENTS: readonly Entitlement[] = Object.freeze([...ENTITLEMENT_VALUES]);

export const READ_ENTITLEMENTS: readonly Entitlement[] = Object.freeze([
  ENTITLEMENTS.membersRead,
  ENTITLEMENTS.calendarRead,
  ENTITLEMENTS.prayersRead,
  ENTITLEMENTS.websiteRead,
  ENTITLEMENTS.filesRead,
  ENTITLEMENTS.budgetRead,
]);

export const NO_ENTITLEMENTS: readonly Entitlement[] = Object.freeze([]);

export interface SubscriptionEntitlementState {
  status: SubscriptionStatus;
  isExempt: boolean;
  restrictAfter: Date | null;
  graceEndsAt: Date | null;
  cancelRequestedAt: Date | null;
}

export interface EntitlementInput {
  /** Null means the organization has no subscription row at all. */
  subscription: SubscriptionEntitlementState | null;
  now: Date;
  enforcementEnabled: boolean;
}

function isBeforeDeadline(now: Date, deadline: Date | null): boolean {
  return deadline !== null && now.getTime() < deadline.getTime();
}

type EntitlementRule = (
  subscription: SubscriptionEntitlementState,
  now: Date,
) => readonly Entitlement[];

// A Record keyed by the status union rather than a switch: adding a status to
// SUBSCRIPTION_STATUSES without deciding what it grants is then a compile error.
const RULES_BY_STATUS: Record<SubscriptionStatus, EntitlementRule> = {
  ACTIVE: () => ALL_ENTITLEMENTS,
  PENDING: (subscription, now) =>
    isBeforeDeadline(now, subscription.restrictAfter) ? ALL_ENTITLEMENTS : READ_ENTITLEMENTS,
  PAST_DUE: (subscription, now) =>
    isBeforeDeadline(now, subscription.graceEndsAt) ? ALL_ENTITLEMENTS : READ_ENTITLEMENTS,
  RESTRICTED: () => READ_ENTITLEMENTS,
  CANCELED: () => READ_ENTITLEMENTS,
};

/**
 * The single place subscription state turns into permissions. Pure on purpose: no database, no
 * clock, no framework, so every branch is directly testable.
 *
 * Order matters. Enforcement off wins over everything so local and test environments are never
 * restricted; a missing subscription row then fails closed, because "no row" must never read as
 * "allowed"; and only then does complimentary access or the status itself decide.
 */
export function resolveEntitlements(input: EntitlementInput): readonly Entitlement[] {
  const { subscription, now, enforcementEnabled } = input;

  if (!enforcementEnabled) {
    return ALL_ENTITLEMENTS;
  }

  if (!subscription) {
    return NO_ENTITLEMENTS;
  }

  if (subscription.isExempt) {
    return ALL_ENTITLEMENTS;
  }

  if (subscription.cancelRequestedAt) {
    return isBeforeDeadline(now, subscription.graceEndsAt) ? ALL_ENTITLEMENTS : READ_ENTITLEMENTS;
  }

  return RULES_BY_STATUS[subscription.status](subscription, now);
}

export function hasEntitlement(granted: readonly Entitlement[], entitlement: Entitlement): boolean {
  return granted.includes(entitlement);
}
