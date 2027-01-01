> No banner, because there's nothing to accept: we only use what keeps you logged in, remembers your settings and lets a guest cancel a reservation.

## What we use

Only what the service strictly needs, so nothing that requires your consent:

- **Your session**: the `keimelion_web_session` cookie (7 days) and, in your browser's local storage, `keimelion_access_token`, `keimelion_refresh_token` and `keimelion_user`, to keep you logged in. `keimelion_email_not_verified` and `keimelion_account_banned` remember the state of your account.
- **Your language**: the `keimelion_locale` cookie (1 year) and `keimelion.locale` in local storage.
- **Your theme**: light, dark or automatic, in `theme` (local storage).
- **Your reservations on this device**: `keimelion_reservations` (local storage), so a guest without an account can find and cancel their reservation.
- **Logging in with Google**: `keimelion_external_sign_in` (session storage), while you're on Google's page, to log in or to link your account.
- **A pending invitation**: `keimelion_pending_invite` (local storage), while you log in or create your account.
- **A removed password**: `keimelion_reminded_user_ids` (local storage), until you close the message that tells you about it or set a new password.
- **Tips you've already seen**: `keimelion_extension_tip_seen`, `keimelion_extension_tile_dismissed` and `keimelion_countdown_flip:…` (local storage), `keimelion_grace_banner_dismissed` and `keimelion_countdown_celebrated:…` (session storage, cleared when you close the tab).

## What we don't use

No advertising cookies, no social trackers, no audience measurement. If we ever measure traffic, it will be without cookies and without personal data.

## If that changes

If we ever add something that needs your consent, a banner will ask first. Nothing gets set before you answer.
