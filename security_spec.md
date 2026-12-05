# RythuSetu Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Role Integrity**: A user registering at `/users/{userId}` can only self-assign `role` as `"farmer"` or `"provider"`, never `"admin"`. Admin privileges require an entry in `/admins/{uid}` or verified email match against the bootstrapped administrator account (`kannikantiyashmitha@gmail.com` with `email_verified == true`).
2. **PII Isolation**: `/farmerProfiles/{userId}`, `/providerProfiles/{userId}`, `/users/{userId}`, `/verificationRequests/{requestId}`, `/complaints/{complaintId}`, and `/notifications/{notificationId}` are readable only by the owning user or a verified admin.
3. **Provider Verification Authority**: Only admins may mark `providerVerified = true` or `approvalStatus = "approved"` on `/resources/{resourceId}`, or update `/providerProfiles/{userId}` `verificationStatus`.
4. **Booking Ownership & State Machine**: A booking can only be created by an authenticated farmer (`farmerId == request.auth.uid`) for an existing resource with initial `status == "Pending"`. Providers cannot spoof bookings on behalf of farmers; farmers cannot self-approve (`Accepted`/`Confirmed`/`Completed`). Terminal statuses (`Completed`, `Rejected`, `Cancelled`) are immutable except for admin override.
5. **Verified Review Integrity**: Reviews at `/reviews/{reviewId}` require an existing booking at `/bookings/{bookingId}` owned by `request.auth.uid` whose `status == "Completed"`.
6. **Master Gate on Shared Rental Participants**: Joining `/sharedRentalGroups/{groupId}/participants/{participantId}` verifies via `get()` that the parent group exists and is in `Open` or `Proposed` state.
7. **Strict Query Enforcement**: `allow list` rules explicitly check `resource.data` ownership/visibility (no blanket `allow list: if isSignedIn()`).
8. **Temporal & Size Bounds**: Every string field enforces strict `.size()` bounds; `createdAt`/`updatedAt` timestamps match `request.time`; document IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Assigned Admin Role**: `POST /users/u1` with `{ role: "admin", ... }` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Resource**: `POST /resources/r1` with `providerVerified: true, approvalStatus: "approved"` -> `PERMISSION_DENIED`.
3. **Unverified Email Spoofing**: Admin email in token with `email_verified: false` -> `PERMISSION_DENIED`.
4. **PII Scraping on Farmer Profiles**: Authenticated user `u2` reading `/farmerProfiles/u1` -> `PERMISSION_DENIED`.
5. **Blanket List Query on Bookings**: `list /bookings` without filtering to `farmerId == uid` or `providerId == uid` -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Document ID > 128 chars or containing `../` or `$` -> `PERMISSION_DENIED`.
7. **Booking State Shortcutting**: Farmer updating `/bookings/b1` from `Pending` directly to `Completed` -> `PERMISSION_DENIED`.
8. **Post-Completion Tampering**: Updating `/bookings/b1` after `status == "Completed"` -> `PERMISSION_DENIED`.
9. **Orphaned Booking Creation**: Creating `/bookings/b2` referencing nonexistent `resourceId: "missing"` -> `PERMISSION_DENIED`.
10. **Fake Review Injection**: Creating `/reviews/rev1` for a booking whose status is `Pending` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating `/bookings/b3` with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
12. **Resource Exhaustion (1MB String)**: Creating `/complaints/c1` with `description` length > 800 chars -> `PERMISSION_DENIED`.
