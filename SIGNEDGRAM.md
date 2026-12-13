# Signedgram

Signedgram is a third-party Android messaging client that connects to Telegram's network using Telegram's client API. It is not an official Telegram or Instagram app.

## Current build target
- Android APK, 32-bit ARMv7 (armeabi-v7a)
- Build variant: liteArmv7Debug
- Signedgram app label and launcher icon
- The in-app launcher icon selector exposes only Signedgram branding.
- The Settings source-code link points to this Signedgram repository.

## Upstream code and notices
This branch currently builds on the exteraGram source tree. The upstream project's required license notices, copyright notices, and additional terms remain applicable and must be preserved. Upstream attribution is kept in the project's legal/source notices rather than presented as Signedgram's product branding. Signedgram is not endorsed by the upstream authors.

## Test builds
GitHub Actions publishes a short-lived APK artifact after a successful build. Test builds use a temporary CI signing key; uninstall a prior test build before installing a new artifact.
