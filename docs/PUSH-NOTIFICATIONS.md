# Push notifications in the phone app – findings (0.31.0)

As of 2026-12-16. Question of the owner: are push notifications possible in the app version?

**Short answer:** real push messages are only possible with a server that sends them. The phone app is a static website on
GitHub Pages without a server and without accounts – on purpose (privacy notice). Two things work without a server and are
built in (Settings → „Erinnerungen“).

| Way | iPhone/iPad | Android (Chrome, installed) | Needs a server | Built in |
| --- | --- | --- | --- | --- |
| Web Push | from iOS 16.4, only for apps on the home screen, permission only after a tap ([Apple](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers), [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)) | yes | **yes**, it signs and sends every message | no |
| Notification at a fixed time, planned by the app itself | no | [tested by Google, never released](https://developer.chrome.com/docs/web-platform/notification-triggers) | no | no |
| Periodic background sync: the browser wakes the app, the app shows a notice | not found in the sources | yes, about every 12 hours at the earliest, only for installed apps that are used regularly; [the browser decides when](https://developer.chrome.com/docs/capabilities/periodic-background-sync) | no | **yes** |
| Repeating calendar entry with alarm (.ics) | yes | yes | no | **yes** |

## What is built in

- **Calendar reminder** (`src/client/lib/reminder.ts`): time and days → file „norsk-erinnerung.ics“ (Norwegian course) or
  „deutsch-erinnerung.ics“ (German course; the name is the storage prefix of the course). The calendar of the device
  reminds, also with the app closed. Works everywhere, also on the PC.
- **Notice from the app** (service worker in `scripts/build-lib.ts`, `remind()`): only shown where the browser supports it.
  About once a day, between 8 and 22 o'clock, only if nothing was practised that day. The check runs on the device; no data
  leaves it.

## If real push is wanted later

A small server (or a cloud function) would be needed that stores one push address per device, knows the wanted time and sends
the messages. That means: running costs or at least an account with a hosting service, storing data about users, a longer
privacy notice and maintenance. The PC version could take this over for the own household, but only while the PC is running.
Decision of the owner – nothing of this was set up.

## Tested / not tested

Tested: calendar file (format, next day, weekly repetition, alarm), the service worker's check in Chromium (switched off,
switched on, quiet at night, only once a day, not after practising, started by the background sync; the notice itself is recorded,
the test browser does not show any). The notice really appeared once in Edge on the PC (2026-12-17).
Not tested: real iPhone and Android phones, adding the file to a real calendar, how often Android really wakes the app.
