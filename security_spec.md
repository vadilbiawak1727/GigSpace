# Security Specification - GigSpace

## 1. Data Invariants
- A `Job` must have a `clientId` that matches the authenticated user.
- A `Bid` can only be created by a user with the `freelancer` role.
- A user can only see bidded details if they are the `clientId` of the job or the `freelancerId` of the bid.
- Messages are only readable/writable by the `senderId` or `receiverId` specified in the message's parent metadata (actually, I need to ensure the chat itself has participant IDs).
- User profiles can only be edited by the owner.

## 2. The "Dirty Dozen" Payloads (Denial Tests)

1. **Job Spoofing**: Creating a job with a different `clientId` than the one authenticated.
2. **Bid Hijacking**: A user bidding on a job as someone else.
3. **Role Escalation**: A user updating their own profile to `role: 'admin'` (if admin existed) or changing their `rating`.
4. **Illegal Bid**: A client bidding on their own or anyone's job.
5. **Unauthorized Job Update**: A freelancer updating the status of a job they haven't been hired for.
6. **Chat Snooping**: Reading messages from a chat the user is not a participant of.
7. **Message Impersonation**: Sending a message as another user.
8. **Malicious ID**: Creating a job with a 2KB junk character string as ID.
9. **Timestamp Fraud**: Setting `createdAt` to a future date instead of `request.time`.
10. **Budget Poisoning**: Setting a negative budget or a massive budget string.
11. **Shadow Fields**: Adding a `isVerified: true` field to a Job creation payload.
12. **Orphaned Bid**: Creating a bid for a job ID that doesn't exist.

## 3. Test Runner Logic
The `firestore.rules` must ensure that for each of these payloads, `PERMISSION_DENIED` is returned.
