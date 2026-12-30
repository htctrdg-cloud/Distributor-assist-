# Security Specification — مساعد الموزع

## 1. Data Invariants
1. Every document lives under `/users/{userId}` and carries `ownerId == userId`.
2. Unauthenticated users cannot read or write any document anywhere in the database.
3. Authenticated users can only read, list, create, update, or delete documents under their own `request.auth.uid` path with `request.auth.token.email_verified == true`.
4. All document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
5. `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on create and update.
6. `ownerId` is immutable after creation.
7. Every string field has strict `.size()` bounds; every array (`invoiceItems`, `tags`) has a bounded `.size()` cap and first-element type validation.
8. Unknown shadow fields are rejected on both create (`hasOnly`) and update (`affectedKeys().hasOnly`).
9. Large binary originals are never stored in Firestore; `thumbnailDataUrl` is capped at 65,000 characters.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA/messages/m1`.
2. Cross-user read: `userB` reading `/users/userA/messages/m1`.
3. Cross-user write: `userB` creating `/users/userA/companies/c1` with `ownerId: "userA"`.
4. Owner spoofing: `userA` creating `/users/userA/messages/m1` with `ownerId: "userB"`.
5. Unverified email write: `userA` with `email_verified: false` creating `/users/userA/messages/m1`.
6. Shadow field injection on create: adding `isAdmin: true` to `/users/userA/companies/c1`.
7. Shadow field injection on update: adding `extraFlag: 1` when updating `draftReplyEn` on `/users/userA/messages/m1`.
8. Poisoned ID path variable: creating `/users/userA/messages/bad$id!with*symbols`.
9. Client timestamp forgery: creating `/users/userA/news/n1` with `createdAt` set to a past timestamp instead of `request.time`.
10. Immutable field mutation: updating `ownerId` or `createdAt` on `/users/userA/products/p1`.
11. Unbounded string / Denial of Wallet: uploading `thumbnailDataUrl` of 500KB to `/users/userA/library/l1`.
12. Unbounded array attack: setting `invoiceItems` to 200 elements or `tags` to 50 elements.
