# Security Specification — KINGCARNOT AUTOMOBILE Firestore Rules

## 1. Data Invariants
1. Public catalog collections (`site_settings`, `cms_pages`, `slideshow_slides`, `services`, `spare_parts`, `technical_resources`, `news_offers`, `media_items`, `faqs`) are readable by visitors (`get`, `list`) and writable ONLY by verified administrators (`isAdmin()`).
2. `admins/{userId}` can only be read or modified by an existing verified administrator (`isAdmin()`). Self-promotion is strictly forbidden.
3. `users/{userId}` holds PII (`email`, `phone`) and is isolated strictly to the profile owner (`isOwner(userId)`) or `isAdmin()`. Blanket `isSignedIn()` reads and non-admin `list` queries are denied.
4. `enquiries/{enquiryId}` allows visitors or signed-in users to create enquiries with `status == 'new'` and `request.time` timestamps; `get`/`list` are restricted to `isAdmin()` or the enquiry's authenticated owner (`userId == request.auth.uid`); `update`/`delete` are restricted to `isAdmin()`.
5. `subscriptions/{subscriptionId}` requires verified authentication (`isSignedIn() && isVerifiedUser()`), strict ownership (`userId == request.auth.uid`), valid billing cycle (`monthly` or `quarterly` — weekly excluded), `currency == 'QAR'`, and `createdAt == request.time`. Customers may only update status to `cancelled` or update payment verification fields (`status`, `lastPaymentRef`, `nextRenewalDate`, `paymentMethod`, `paymentCurrency`, `paymentAmount`, `updatedAt`); cancelled subscriptions are locked except for `isAdmin()`.
6. `payments/{paymentId}` requires verified authentication, strict ownership (`userId == request.auth.uid`), valid `subscriptionId` existence via `exists()`, and prevents altering immutable fields (`userId`, `subscriptionId`, `reference`, `createdAt`) on update.
7. `notifications/{notificationId}` restricts `get`, `list`, and `delete` to `isOwner(resource.data.userId)` or `isAdmin()`, and non-admin updates strictly to marking `read`.
8. Every document ID path variable is validated with `isValidId(id)` on single-doc operations, and every string/array field enforces strict `.size()` bounds.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Unprivileged user writes `/admins/{uid}` with `{ uid, email, role: 'admin' }`.
2. **Ghost Field Shadow Write on Subscription**: Authenticated user creates `/subscriptions/{id}` including `{ ..., isFreeForever: true }`.
3. **Weekly Billing Bypass**: User creates `/subscriptions/{id}` with `billingCycle: 'weekly'`.
4. **Non-QAR Display Currency Injection**: User creates `/subscriptions/{id}` with `currency: 'NGN'`.
5. **Owner Spoofing on Subscription**: User A creates `/subscriptions/{id}` with `userId: 'userB_uid'`.
6. **Timestamp Forgery**: User creates `/subscriptions/{id}` with backdated `createdAt` not equal to `request.time`.
7. **Terminal Cancelled Lock Bypass**: User updates a `cancelled` subscription back to `status: 'active'`.
8. **Blanket PII Scrape on Users**: Signed-in non-admin user runs `list` on `/users`.
9. **Other User's Subscription Read**: User A runs `get` or `list` on `/subscriptions` belonging to User B.
10. **Enquiry Status Pre-Approval**: Visitor creates `/enquiries/{id}` with `status: 'resolved'`.
11. **Oversized ID Poisoning**: User attempts `get` or `create` on `/services/<150-char-invalid-id!@#>` or oversized string payload (`> maxLength`).
12. **Unverified Email Spoof**: User with `email: 'usitakatelvin@gmail.com'` and `email_verified: false` attempts admin write on `/services/s1`.
