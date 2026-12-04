# Gifts feature — implementation notes

This document records the first implementation scope for the NexusGram fork.

## Product constraints

- Keep the existing Delta Chat interface and navigation intact.
- Reuse Delta Chat profiles, accounts, chats, and message transport; do not introduce a second login system.
- Keep the existing Appearance settings. The project already contains Light/Dark theme selection and follows the Android system theme on supported Android versions.
- Do not represent test credits as Telegram Stars or as money.
- Do not claim blockchain ownership or NFT transfer. “Collectible” items in this feature are app-level digital collectibles unless a separately reviewed, real blockchain integration is ever added.
- No real-money payments or donations are processed by the test feature.

## Gift message format

Gift transfers should be ordinary Delta Chat messages with a versioned, machine-readable payload and a human-readable fallback. A compatible client can render the payload as a gift card; other Delta Chat clients must still display a clear text description.

The payload must include:
- schema version;
- stable gift identifier;
- catalog item identifier;
- display name and rarity label;
- sender and recipient profile identifiers where available;
- a unique transfer/message identifier;
- optional short note.

Never trust a payload's claimed price, rarity, or sender identity for a real-money decision. Validate and sanitize all fields before rendering.

## Test Stars

- The debug/test build may initialize a clearly labelled test balance of 999,000 units.
- Units are local test credits only: not Telegram Stars, not purchasable, not withdrawable, and not transferable as currency.
- Sending a test gift deducts the local test cost only after the outgoing message is accepted by the app's send flow.
- Provide a debug-only reset/refill action.
- Release builds must not expose the test wallet or any path that turns test credits into money.

## Inventory

The collection should be derived from successfully received gift messages, using the unique transfer identifier to prevent duplicate items. A received gift must remain a readable message if the app does not recognize its catalog item.

## Planned implementation stages

1. Add a gift catalog and versioned payload model with unit tests.
2. Add a debug-only test wallet and inventory repository.
3. Add gift sending from a one-to-one chat and safe rendering in the conversation.
4. Add a collection screen reachable from the existing profile/account area.
5. Add tests for duplicate delivery, malformed payloads, insufficient test balance, and release-build isolation.

Real payment processing and blockchain/NFT custody are explicitly outside this test implementation.


## Current implementation status

- [x] Debug-only gift picker is available from the conversation overflow menu.
- [x] The picker displays the local test balance and catalog entries.
- [x] Sending requires a confirmation and uses the existing Delta Chat text-message transport.
- [x] Test credits are deducted only after the RPC accepts the outgoing message.
- [ ] Gift-specific bubble rendering and hiding the metadata envelope from the visible fallback.
- [ ] Incoming gift collection/inventory with transfer-ID deduplication.
- [ ] Animated gift presentation and a polished catalog screen.
- [ ] Real payment integration (not part of the debug test-credit implementation).

The current picker is intentionally limited to Debug builds. It is a functional integration step, not a claim that gifts are already rendered as native rich cards or synchronized as an inventory.


## Automated build

A GitHub Actions workflow now builds the FOSS Debug APK for arm64 (the architecture used by most current Android phones) and runs the gift catalog unit test. A successful run publishes the APK as a 14-day workflow artifact. This artifact is a Debug build for testing, not a Play Store release.

The APK workflow runs the repository's Spotless formatter before compilation so the build uses the project's required Java formatting.


## Android CPU architectures

The Debug APK workflow is configured to build both Android ARM ABIs:
- `arm64-v8a` (64-bit ARM)
- `armeabi-v7a` (32-bit ARM)

The APK will only be confirmed as dual-ABI after the native core build, Gradle packaging, and APK artifact inspection succeed. Some older devices may still be unsupported by the upstream app's Android SDK/minimum-version requirements.
