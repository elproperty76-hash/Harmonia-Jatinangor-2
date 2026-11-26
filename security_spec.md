# Security Specification — Harmonia Jatinangor 2

## 1. Data Invariants
1. Every `unit_reservations/{unitCode}` document must correspond atomically to an existing `bookings/{bookingId}` document created in the same batch (`existsAfter`).
2. `bookings` contains applicant PII (`fullName`, `whatsapp`, `email`) and may only be read (`get`/`list`) by the booking owner (`request.auth.uid == resource.data.userId`) or the verified administrator (`el.property76@gmail.com` with `email_verified == true`).
3. `unit_reservations` contains zero PII and is publicly readable (`get`/`list`) so prospective buyers see real-time unit availability.
4. `unitCode` document IDs must match the strict siteplan unit code regex (`A1-A2`, `B1`, `C1-C14`, `D1-D3`, `E1-E22`, `F1-F8`, `G1-G52`, `H1-H5`) and match `incoming().unitCode`.
5. Terminal booking states (`confirmed`, `cancelled`) cannot be transitioned by non-admin users.
6. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Booking Create**: `{ ..., "isAdmin": true }` -> Rejected by `hasOnly(...)`.
2. **Pre-Confirmed Booking Create**: `{ ..., "status": "confirmed" }` -> Rejected because create requires `status == "pending"`.
3. **Spoofed UserId by Signed-In User**: Signed in as `uid_A`, creating booking with `userId: "uid_B"` -> Rejected because signed-in users must set `userId == request.auth.uid`.
4. **Orphaned Unit Reservation**: Creating `unit_reservations/A1` without creating `bookings/{bookingId}` -> Rejected by `existsAfter(...)`.
5. **Invalid Unit Code Injection**: Creating `unit_reservations/../../etc` or `Z99` -> Rejected by `isValidUnitCode(unitCode)`.
6. **Client Timestamp Forgery**: Creating booking with `createdAt: Timestamp(2020-01-01)` -> Rejected by `createdAt == request.time`.
7. **Unverified Admin Email Spoof**: User with `email: "el.property76@gmail.com"` and `email_verified: false` listing all `bookings` -> Rejected because `email_verified == true` is mandatory.
8. **Cross-User Booking PII Read**: User `uid_B` reading `bookings/{bookingOfUidA}` -> Rejected by `isOwnerOrAdmin`.
9. **Non-Admin Booking Confirmation**: User `uid_A` updating their own booking `status` from `pending` to `confirmed` -> Rejected; owners may only cancel `pending` bookings.
10. **Terminal State Mutation**: User `uid_A` updating a `cancelled` or `confirmed` booking -> Rejected by terminal state lock.
11. **Oversized String DoS**: Creating booking with `notes` > 400 chars or `fullName` > 100 chars -> Rejected by `.size()` checks.
12. **Public Reservation Deletion by Stranger**: Unauthenticated user or `uid_B` deleting `unit_reservations/A1` -> Rejected; only owner or verified admin can delete.
