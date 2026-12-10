# Authentication for an invite-only app

The default for an app with a closed user group. Build it as if strangers can reach it, also when a VPN protects it today.

## Credentials

- Passkeys (WebAuthn) with a maintained library. No passwords and no password reset, also when an account has an email address.
- Ask the user whether accounts have a username, an email address, or both. A username has at most 40 characters and is unique regardless of case and extra spaces.
- Require user verification (PIN, fingerprint or face) for sign-in, registration and the passkey gate.
- Each passkey has a name, asked at setup too (prefilled from the device), and shows when it was made: in the browser's local time, with UTC in brackets.
- A passkey is bound to the relying-party ID (the domain). A domain change needs new passkeys. Store the ID per passkey and accept a list of allowed origins, so both domains work during a move.

## Accounts and invites

There is at least an admin role, and only admins create invites. A very small trusted group can make every user an admin, as a recorded decision. An invite link works once and expires. A used, expired or unknown link gets the same answer.

- The token follows `#` in the link and travels only in a request body, so no server, proxy or referrer log holds it.
- Redeem in one transaction: spend the link and store the passkey together, so a failure leaves the link usable.
- Log every change of accounts, links, passkeys and sessions with the actor. Never log a token.

An account is **Invited** (no sign-in until its link is redeemed) or **Active**. **Disabled** is a separate flag on top.

| Admin action | Effect | Passkeys | Sessions | User data |
| --- | --- | --- | --- | --- |
| Invite | new account, state Invited, new link | none yet | none | none yet |
| Disable | no sign-in, no link redemption | kept | ended | kept |
| Enable | clears the flag, the previous state returns | kept | none | kept |
| Lock | state Invited, new link | removed | ended | kept |
| Add-passkey link | state stays, for a second domain or device | kept | kept | kept |
| Remove | account gone | removed | ended | deleted |

- A lock is the recovery path for a lost or stolen device.
- An invite must never be a way into another person's account. "Invite" refuses the name of an account that has a passkey, and a redeemed link cancels every other open link of that account (its creator can keep a second one).
- The last Active, enabled admin cannot be disabled, locked, removed or demoted.
- A bootstrap command prints the invite of the first admin.

## Sessions

- Opaque random token (256 bit or more). The backend stores only its hash. Choose JWT only when the lookup per request is a measured problem, because a JWT cannot be revoked at once.
- Two limits. Absolute: at most 30 days after sign-in (NIST SP 800-63B-4, AAL1). Without use: by risk, from 1 hour (money, other people's personal data; AAL2 also asks for 24 hours absolute) over 24 hours (admin of a public site) to 14 days (a personal reading app).
- The backend reads `Authorization: Bearer` only. A web frontend keeps the token in a `__Host-` cookie (`Secure`, `HttpOnly`, `SameSite=Lax`, so no sibling subdomain can plant one) and handles CSRF. Give every other cookie the prefix too. A native app uses the platform keychain.

## Passkey gate

Each sensitive action asks for a passkey assertion inside its own flow: add or remove a passkey, end another session, and every admin action on accounts and invites. The backend binds the challenge to session, action and target, and accepts it once. Do not use a "signed in recently" window. Sign-out of the current device needs no gate.

## Account page

- Name it "My account" in the language of the UI. It is the only way to add a passkey to your own account: no invite or link for yourself.
- Passkeys: list, add, rename, remove. The last one cannot be removed: to keep a person out, an admin disables the account.
- Removing a passkey ends every session that used it, also a session that does not record its passkey. Say so in the removal dialog, and name it when this device is one of them.
- Sessions: list with device label and last use, end one or all others.

## Authorization

- Default deny. A test lists all routes and fails for a route with no rule.
- Per-user endpoints take the user from the session, never from the caller.
- Limits on refused sign-ins, links and confirmations, in a 10 minute window, per IPv4 address or IPv6 /64: 3 for one account from one address, and for the address as a whole 3 plus 3 for each account signed in from it (keyed hash on the session), 30 at most. Successful attempts and missing or expired prompts do not count.
- Never block an account everywhere: before the signature is checked the account is only claimed, so anyone could lock a person out.
- Hold at most 10 unfinished passkey prompts per address (drop its oldest) and at most 10 000 addresses. No other request limit is needed. Failures do not reveal which accounts exist.
- Name this abuse protection in the privacy text: it processes IP addresses (GDPR Art. 6(1)(f)).
- A service behind an upstream proxy accepts requests only from that upstream. Check the address that your own gateway appends to `X-Forwarded-For` (the last entry; earlier ones are the caller's claim) against the ranges of the upstream, or require a secret or client certificate that only the upstream has. Prove both ways in production with one request through the upstream and one past it. A copied range list goes stale: alert on a difference.
- An address from a proxy header can be forged by a caller who bypasses the proxy: name the trusted proxies (gin trusts every one by default), use the header only if it parses as an address, and also cap the memory that unauthenticated calls use (open WebAuthn challenges, limiter keys, request bodies). Limit each body yourself: the `Finish*` functions of go-webauthn read a request of any size.
- A limiter must not let one caller change the answer for others: a total cap locks everyone out, and a full key table that resets or refuses newcomers unblocks the attacker or blocks the rest. Keep the blocked keys.
- When you add auth to an app, find every HTTP client that calls the backend, also one built for a single call (own redirect or timeout rule). The backend stub of the frontend tests refuses a call without a token, or the miss stays green.
- A proxy that treats one path specially (it takes the token out of the sign-in answer) must forward exactly the path that it compared: refuse a decoded `?`, `#` or `%`.
- A "return to" address after sign-in: parse it, check the origin, and navigate to the parsed result, not to the input string (`/.//evil.example` passes a check and leaves the site).

## Clients with a cache

A PWA or app that caches pages or queues offline writes holds data of one account. Tag queued writes with the account. Clear the cache on sign-out or account change. A `401` stops the queue and keeps it.
