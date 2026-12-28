# Account flow

Customers and artists sign in with Google or email and password. Verify the email, then use Refresh. The API checks the primary provider, token and account email verification, revocation, suspension and server role before granting access. New users must accept the terms and artists must also accept both agreements. Artist approval remains separate.

Registration requires no SMS. The API stores null when no Firebase phone is linked and validates any existing phone against the linked provider. A delivery number belongs to the shipping address and cannot verify an account. Phone-only sign-in is rejected.

## Privileged provisioning procedure

Use a separate named operator account. Independently verify identity, verify email and phone, enroll a TOTP authenticator and test recovery. An authorized infrastructure owner must use a restricted Admin SDK maintenance session to grant the admin custom claim and set users/UID role to admin with an explicit permissions array. Record operator, approver, UID, scope and time in auditLogs. Sign out, revoke existing refresh tokens and require a fresh MFA sign-in. Test that a non-MFA session fails. Remove both grants and revoke sessions on offboarding. No public provisioning endpoint exists. Use Account Settings for TOTP enrollment and the restricted server/provision-admin.js procedure in [remaining configuration](REMAINING_TASKS.md).

## Dedicated Google operator

Use a new verified Google identity with no phone, other provider or marketplace profile. Confirm ownership independently and record approval for a named operator and a minimal permission list. Enable Firebase Authentication with Identity Platform and TOTP first. Review recovery with the operator. Never use a fictional phone or store a setup secret in a ticket.

Run the following only in a trusted maintenance session using separately authorized Application Default Credentials. Keep Auth write access off the EC2 runtime. Set NODE_ENV=production, WEB_ORIGIN to the approved HTTPS origin, FIREBASE_PROJECT_ID and MAM_PROVISION_PROJECT to the same approved project, and MAM_OPERATOR_EMAIL to the verified target email. Obtain UID from Firebase Authentication. Replace the shell variables with the approved values.

1. Run `npm run build:api`, then `node server/provision-admin.js --invite-google "$UID_TO_INVITE" "$OPERATOR" "$APPROVAL_ID"`. This revokes sessions and issues a one-hour enrollment invitation without permissions.
2. Sign out and sign in with Google at /login. Choose Set up authenticator. Enter the private key in Google Authenticator as a time-based account, then enter the current six digits on the site. Enrollment signs the operator out. Test a fresh Google and authenticator login before the grant. The setup page remains visible until granted.
3. After independent verification run `node server/provision-admin.js --grant-google "$UID_TO_INVITE" "$OPERATOR" "$APPROVAL_ID" chat` for chat-only access, substituting only approved scopes. The tool creates a dedicated profile and audit entry, revokes sessions and replaces the invitation with the admin claim. It refuses existing profiles. If interrupted or expired, review claims, factors, profile and audit log before recovery. Never delete a customer profile to make the grant work.
4. Sign out and sign in again with Google and the enrolled authenticator. Check /admin, allowed permissions and rejection of ungranted actions. A changed Google identity, removed or replaced factor, suspended profile or revoked grant requires operator review. For offboarding suspend the profile, remove permissions and privileged claims, revoke sessions and record the action.
