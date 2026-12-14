/**
 * Adversarial "Dirty Dozen" Security Rules Test Suite Specification
 * Documents the 12 payloads enforced by firestore.rules.
 */
export interface DirtyDozenCase {
  id: string;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Self-Admin Escalation',
    path: 'admins/attacker_uid',
    operation: 'create',
    payload: { uid: 'attacker_uid', email: 'attacker@example.com', role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Shadow Ghost Field on Subscription',
    path: 'subscriptions/sub_ghost',
    operation: 'create',
    payload: { billingCycle: 'monthly', currency: 'QAR', isFreeForever: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Disallowed Weekly Billing Cycle',
    path: 'subscriptions/sub_weekly',
    operation: 'create',
    payload: { billingCycle: 'weekly', currency: 'QAR' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Disallowed NGN Display Currency Injection',
    path: 'subscriptions/sub_ngn',
    operation: 'create',
    payload: { billingCycle: 'monthly', currency: 'NGN' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Owner UID Spoofing',
    path: 'subscriptions/sub_spoof',
    operation: 'create',
    payload: { userId: 'victim_uid', billingCycle: 'monthly', currency: 'QAR' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Backdated CreatedAt Forgery',
    path: 'subscriptions/sub_time',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Terminal Cancelled Subscription Reactivation',
    path: 'subscriptions/sub_cancelled',
    operation: 'update',
    payload: { status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Blanket PII Scrape on Users',
    path: 'users',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Cross-Tenant Subscription Read',
    path: 'subscriptions/victim_sub',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Enquiry Status Pre-Approval Injection',
    path: 'enquiries/enq_1',
    operation: 'create',
    payload: { status: 'resolved' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Invalid Path Variable Poisoning',
    path: 'services/invalid!id$script',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Unverified Email Admin Spoof',
    path: 'services/svc_1',
    operation: 'update',
    payload: { priceQar: 1 },
    expectedResult: 'PERMISSION_DENIED',
  },
];
