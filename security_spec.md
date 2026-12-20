# Reunion Security Specification

## 1. Data Invariants
1. **Owner-Only PII**: `/users/{uid}` contains `email` and is readable/writable strictly by `request.auth.uid == uid`.
2. **Invite-Gated Rooms**: A room starts with `memberIds == [creatorId]` (max size 2). A second user can ONLY join via a valid `pending` invite code in `/invites/{inviteCode}` atomically updated to `accepted` in the same batch.
3. **Master Gate Subcollections**: Every subcollection under `/rooms/{roomId}` (`photos`, `puzzles`, `memories`, `milestones`, `calls`, `offerCandidates`, `answerCandidates`) verifies membership on the parent `/rooms/{roomId}` document using `get()`.
4. **No Shadow Fields & Strict Bounds**: Every write validates required/allowed keys, string sizes, enum allowlists, regex IDs, and server timestamps (`request.time`).
5. **No Blanket List Queries**: Every `allow list` verifies `request.auth.uid` against `resource.data` or parent room membership.

## 2. Adversarial Scenarios ("Dirty Dozen")
1. Reading another user's `/users/{otherUid}` email profile -> DENIED.
2. Creating a room with `creatorId` spoofed as another UID -> DENIED.
3. Creating a room with 3+ members in `memberIds` -> DENIED.
4. Joining a room without updating the matching pending invite to `accepted` -> DENIED.
5. Joining an already-full (2 member) room -> DENIED.
6. Injecting shadow field `isVerified: true` into room/puzzle/milestone -> DENIED.
7. Submitting a forged `createdAt` timestamp not equal to `request.time` -> DENIED.
8. Non-member reading `/rooms/{roomId}/photos/{photoId}` -> DENIED.
9. Uploading an oversized photo (>650KB) or invalid ID string -> DENIED.
10. Listing `/invites` without filtering `creatorId == request.auth.uid` -> DENIED.
11. Unverified email account attempting writes -> DENIED.
12. Setting invalid `relationship` or `category` enum value -> DENIED.
