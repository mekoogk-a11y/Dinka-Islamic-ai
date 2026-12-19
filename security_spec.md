# DINKA ISLAM AI — Security Specification

## 1. Data Invariants
1. Every private user document (`users`, `progress`) is keyed by `request.auth.uid` and readable/writable only by that owner or a verified admin.
2. Regular users cannot self-assign `role` privileges other than `"user"` on creation and cannot modify `role` on update.
3. Every message in `/conversations/{conversationId}/messages/{messageId}` must belong to a conversation whose `ownerId == request.auth.uid`.
4. Only verified `approved` Dinka translations in `/translations/{translationId}` are readable by the public; `pending` and `rejected` drafts are restricted to their owner or verified reviewers/admins.
5. All `list` queries on private collections (`conversations`, `bookmarks`, `quizAttempts`, `feedback`, `translations` when pending) enforce `resource.data.ownerId == request.auth.uid` or reviewer/admin verification in the rules themselves.
6. All document IDs are strictly validated via `isValidId(id)` matching `^[a-zA-Z0-9_-]+$` (`<= 128` chars).
7. All timestamps (`createdAt`, `updatedAt`) match `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. Self-elevation: Create `/users/u1` with `{ "role": "super_admin" }` as non-admin user.
2. Role tamper: Update `/users/u1` changing `role` from `"user"` to `"islamic_reviewer"`.
3. Cross-user PII read: Read `/users/victimUid` as `attackerUid`.
4. Spoofed admin email: Request with `email: "mekoogk@gmail.com"` and `email_verified: false`.
5. Shadow field injection: Create `/bookmarks/b1` containing unexpected field `"isApproved": true`.
6. Unbounded array attack: Update `/progress/u1` with `completedLessonIds` length `> 100`.
7. Orphaned message injection: Create `/conversations/victimConv/messages/m1` as `attackerUid`.
8. Forged timestamp: Create `/feedback/f1` with client-supplied past timestamp `createdAt != request.time`.
9. Auto-approved translation: Non-admin user creates `/translations/t1` with `status: "approved"`.
10. ID poisoning: Create `/bookmarks/<1500-char-junk-id>`.
11. Value poisoning: Update `/quizAttempts/q1` or `/bookmarks/b1` with `title` exceeding 200 chars or wrong type.
12. Unscoped query scrape: `list` on `/conversations` or `/feedback` without `where("ownerId", "==", uid)`.
