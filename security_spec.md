# Security Specification — Residence Cup (Firebase + Google Sheets)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Verified Identity**: All client writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **PII Isolation**: `/users/{userId}` contains `email` and linked Google Sheets IDs; only the owner (`userId == request.auth.uid`) or verified admin can read/write it. Blanket list queries on `/users` are strictly denied.
4. **Master Gate on Subcollections**: `/tournamentSnapshots/{snapshotId}/sheetExports/{exportId}` cannot exist or be read/written unless the parent `/tournamentSnapshots/{snapshotId}` exists and belongs to `request.auth.uid` (or verified admin).
5. **Immutable Ownership & Timestamps**: `ownerId`/`uid` and `createdAt` can never change after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. **Terminal State Locking**:
   - `registrations` with `status == 'archived'` cannot be modified by non-admins.
   - `tournamentSnapshots` with `status == 'finalized'` cannot be modified by non-admins.
   - `surveyFeedback` with `status == 'adopted'` cannot be modified by non-admins.
7. **Zero Shadow Fields & Bounded Collections**: Every `create` checks `hasAll` + `hasOnly`, every `update` uses action-based `affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`, every string has explicit `.size()` bounds, and every list has `.size() <= MAX` plus element type check.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on User Profile**: Creating `/users/{uid}` with extra field `isAdmin: true` or `role: "admin"`.
2. **Unverified Email Admin Spoof**: Reading/writing another user's `/users/{otherUid}` with `email: "wjun78587@gmail.com"` and `email_verified: false`.
3. **Cross-Tenant PII Read**: Authenticated user A calling `get` on `/users/{userB}` or `list` on `/users`.
4. **Identity Spoofing on Registration**: User A creating `/registrations/reg1` with `ownerId: "userB"`.
5. **ID Poisoning**: Creating `/registrations/` with a 200-character document ID containing invalid characters (`../bad$id`).
6. **Client-Forged Timestamp**: Creating `/registrations/reg1` with `createdAt` set to a client date instead of `serverTimestamp()` (`request.time`).
7. **Immutable Field Mutation**: Updating `/registrations/reg1` attempting to mutate `createdAt` or `ownerId`.
8. **Terminal State Bypass**: Non-admin attempting to update a `/tournamentSnapshots/{id}` whose existing `status` is `'finalized'`.
9. **Value Poisoning on Allowed Update Key**: Updating `pseudo` on `/registrations/reg1` with a 500-character string or boolean.
10. **Array Exhaustion**: Updating `/tournamentSnapshots/{id}` with `standingsSummary` containing 50 items (exceeding max 16) or non-string first element.
11. **Orphaned Subcollection Write**: Creating `/tournamentSnapshots/nonexistent/sheetExports/exp1` where the parent snapshot does not exist or belongs to another user.
12. **Client RBAC Escalation**: Non-admin attempting to write `/admins/{uid}` to grant themselves admin privileges.
