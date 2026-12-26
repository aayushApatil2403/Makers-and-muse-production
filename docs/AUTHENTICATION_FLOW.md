# Account flow

```text
Google or password → verify email → Firebase account lookup
  ├─ no phone → reCAPTCHA → OTP → link credential to same UID
  │                                  ↓
  │                   confirm primary login if token is phone-only
  └─ linked phone → verified primary token → POST /session → protected routes
```

The API checks revocation, provider, linked phone record, suspension and server role. The signup role can only be customer or artist. Artist approval is separate. A new phone must be linked through Firebase with fresh verification. A dedicated change-number screen and account recovery review remain open. The 60-second screen cooldown is only a usability control. Configure provider abuse controls before enabling SMS.

## Privileged provisioning procedure

Use a separate named operator account. Independently verify identity, verify email and phone, enroll a TOTP authenticator and test recovery. An authorized infrastructure owner must use a restricted Admin SDK maintenance session to grant the admin custom claim and set users/UID role to admin with an explicit permissions array. Record operator, approver, UID, scope and time in auditLogs. Sign out, revoke existing refresh tokens and require a fresh MFA sign-in. Test that a non-MFA session fails. Remove both grants and revoke sessions on offboarding. No public provisioning endpoint exists. Use Account Settings for TOTP enrollment and the restricted server/provision-admin.js procedure in [remaining configuration](REMAINING_TASKS.md).
