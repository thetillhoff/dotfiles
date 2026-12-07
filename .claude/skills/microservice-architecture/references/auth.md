# Authentication for an invite-only app

The default for an app with a closed user group. Build it as if strangers can reach it, also when a VPN protects it today.

## Credentials

- Passkeys (WebAuthn) with a maintained library. No passwords, no email, no password reset.
- A passkey is bound to the relying-party ID (the domain). A domain change needs new passkeys. Store the ID per passkey and accept a list of allowed origins, so both domains work during a move.

## Accounts and invites

Only admins create invites. An invite link works once and expires. A used, expired or unknown link gets the same answer.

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
- The last Active, enabled admin cannot be disabled, locked, removed or demoted.
- A bootstrap command prints the invite of the first admin.

## Sessions

- Opaque random token (256 bit or more). The backend stores only its hash. Choose JWT only when the lookup per request is a measured problem, because a JWT cannot be revoked at once.
- Sliding expiry with no absolute cap: a session in use never ends by itself. The goal is no login prompt on reopen.
- The backend reads `Authorization: Bearer` only. A web frontend keeps the token in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie and handles CSRF. A native app uses the platform keychain.

## Passkey gate

Each sensitive action asks for a passkey assertion inside its own flow: add or remove a passkey, end another session, and every admin action on accounts and invites. The backend binds the challenge to session, action and target, and accepts it once. Do not use a "signed in recently" window. Sign-out of the current device needs no gate.

## Account page

- Passkeys: list, add, rename, remove. The last one cannot be removed.
- Sessions: list with device label and last use, end one or all others.

## Authorization

- Default deny. A test lists all routes and fails for a route with no rule.
- Per-user endpoints take the user from the session, never from the caller.
- Rate limit sign-in and invite endpoints. Failures do not reveal which accounts exist.

## Clients with a cache

A PWA or app that caches pages or queues offline writes holds data of one account. Tag queued writes with the account. Clear the cache on sign-out or account change. A `401` stops the queue and keeps it.
