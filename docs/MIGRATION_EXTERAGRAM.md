# NexusGram migration: exteraGram Android base

This migration branch switches the Android build pipeline to the upstream
[exteraGram](https://github.com/exteraSquad/exteraGram) source at commit
`b4d852f48f2734a0bee1a74a0939be621612262a` (release source 13.2.2).

## Why this base

- Supports `armeabi-v7a` 32-bit ARM phones and ARM64.
- Includes Telegram's native Stars and Gifts implementation rather than local fake gift messages.
- Adds theme, icon and interface customization on top of Telegram Android.
- Has a separate desktop ecosystem only through other projects; this Android repository does not itself build a Windows client.

The build uses the `lite` edition to avoid the extra Python plugin runtime while retaining the Telegram client features.

## Build

The workflow `.github/workflows/nexusgram-exteragram.yml` builds the 32-bit ARMv7 debug APK in GitHub Actions.

Required repository Actions secrets:
- `API_ID`
- `API_HASH`

Use API credentials issued for this app by Telegram. Do not copy credentials from another third-party client.

The CI job generates a temporary signing key for test builds. Because it is temporary, APKs from separate runs will not install as in-place updates; uninstall the previous test build before installing a newly signed one.

## Important status

This is a build-pipeline migration baseline, not yet a fully rebranded NexusGram release. The APK currently retains upstream exteraGram identity/configuration until a separate branding and service-configuration pass is completed. The old Delta Chat branch and its draft PR are left untouched.
