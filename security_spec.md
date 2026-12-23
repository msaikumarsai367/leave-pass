# Security Specification — Leave & Gate Pass

## 1. Data Invariants
1. **Ownership Integrity**: Every `/requests/{requestId}` document must have `ownerUid == request.auth.uid` on creation and immutable `ownerUid`, `id`, and `createdAt` across all updates.
2. **Paired Atomic Creation**: A `/requests/{requestId}` document cannot exist without its matching `/requests/{requestId}/private/details` document created atomically in the same batch (`existsAfter` / `getAfter`).
3. **PII Isolation**: Sensitive fields (`guardianPhone`, `destination`, `notes`) are isolated inside `/requests/{requestId}/private/details` and readable strictly by the owning student or a verified manager/admin.
4. **Verified Identity**: All write operations and admin email checks require `request.auth.token.email_verified == true`.
5. **No Self-Approval**: Only a verified admin can transition `status` from `PENDING` to `APPROVE` or `REJECTED`. Standard users can only create requests with `status == 'PENDING'`.
6. **Terminal State Locking**: Once a request reaches `APPROVE` or `REJECTED`, non-admin users cannot edit or delete it. Admins can still correct status transitions if required.
7. **Strict Key & Size Bounds**: Every string field enforces `.size()` limits and regex guards matching `firebase-blueprint.json`, and shadow/extra keys are rejected via `hasOnly`.
8. **No Privilege Escalation**: `/users/{userId}` forbids role/admin fields; `/admins/{adminUid}` forbids all client writes.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Create**: User `A` submits `/requests/req-1` with `ownerUid: "user-B"`. -> **DENIED**.
2. **Self-Approval on Create**: Student submits `/requests/req-2` with `status: "APPROVE"`. -> **DENIED**.
3. **Shadow Field Injection**: Student adds `isVerified: true` to `/requests/req-3`. -> **DENIED** by `hasOnly`.
4. **Orphan Request Without Private Details**: Client creates `/requests/req-4` without batching `/requests/req-4/private/details`. -> **DENIED** by `existsAfter`.
5. **Email Spoofing Admin**: Unverified account with email `msaikumarsai367@gmail.com` (`email_verified: false`) attempts `list` on `/requests`. -> **DENIED**.
6. **Cross-User PII Read**: Student `B` attempts `get` on `/requests/req-A/private/details`. -> **DENIED**.
7. **Unscoped List Query**: Authenticated non-admin executes `list` on `/requests` without `where('ownerUid', '==', uid)`. -> **DENIED**.
8. **Value Poisoning on Update**: Admin sends `status: 12345` or 2KB string in `reviewedByName`. -> **DENIED** by `isValidPassRequest`.
9. **Client Timestamp Forgery**: Student submits `createdAt: Timestamp(2020-01-01)`. -> **DENIED** by `createdAt == request.time`.
10. **Terminal State Tampering**: Student edits or deletes a request after `status` becomes `APPROVE`. -> **DENIED**.
11. **ID Poisoning**: Client writes to `/requests/` + 200-char string with spaces or `$`. -> **DENIED** by `isValidId`.
12. **Self-Admin Escalation**: Student writes `/admins/{uid}` or adds `role: "admin"` to `/users/{uid}`. -> **DENIED**.
