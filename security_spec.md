# Firestore Security Specification

## 1. Data Invariants
1. Only verified admin users (bootstrapped email `itzmahinbabu@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`) may create, update, or delete `projects`, `profile`, `skills`, `settings`, or `admins`.
2. Public visitors may only `get` or `list` `projects` and `skills` where `published == true`, and may only `get` `profile/main` and `settings/site`.
3. Public visitors can submit an inquiry (`create` on `/inquiries/{inquiryId}`) ONLY with `status == 'new'`, valid field lengths, valid email regex, and server timestamps (`request.time`), and can NEVER `get`, `list`, `update`, or `delete` any inquiry.
4. No document may accept arbitrary extra ("shadow") keys (`hasOnly`) or oversized strings.
5. `createdAt` is immutable on update (`incoming().createdAt == existing().createdAt`) and `updatedAt` must equal `request.time`.

## 2. Adversarial Payloads Blocked
1. Unauthenticated project creation (`create /projects/hacked`) -> PERMISSION_DENIED
2. Non-admin authenticated project creation (`create /projects/hacked` as random Google user) -> PERMISSION_DENIED
3. Unverified email spoofing admin (`email: itzmahinbabu@gmail.com, email_verified: false`) -> PERMISSION_DENIED
4. Public listing of unpublished draft projects (`list /projects` without `published == true` filter) -> PERMISSION_DENIED
5. Public reading of client inquiries (`get /inquiries/1` or `list /inquiries`) -> PERMISSION_DENIED
6. Client inquiry with pre-set `'replied'` status (`create /inquiries/1 { status: 'replied' }`) -> PERMISSION_DENIED
7. Client inquiry with shadow admin key (`create /inquiries/1 { isVerified: true }`) -> PERMISSION_DENIED
8. Client inquiry with spoofed past `createdAt` timestamp -> PERMISSION_DENIED
9. Client inquiry with malformed email or 10KB description -> PERMISSION_DENIED
10. Oversized 2KB document ID injection (`create /projects/<1500chars>`) -> PERMISSION_DENIED
11. Self-promotion to admin (`create /admins/<uid>` by non-admin) -> PERMISSION_DENIED
12. Project update mutating `createdAt` or omitting `updatedAt == request.time` -> PERMISSION_DENIED
