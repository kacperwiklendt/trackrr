# Trackrr for iOS

This is a real Capacitor/Xcode project with bundled offline app assets. It does not open the public GitHub Pages URL. It is not yet a signed App Store or TestFlight release.

## Included

- Capacitor 8.6.3, pinned in package-lock.json and Swift Package Manager.
- Original Trackrr theme icons; alternate Home Screen icons through UIApplication.
- Native sharing/export for JSON backups, CSV and ICS; input-file import uses the system picker.
- Native light haptics, interface appearance, disabled outer web-view scrolling/zoom, no Safari toolbar.
- Shared tested planner model and local data; embedded app shell works without a first website visit.
- A macOS CI workflow compiles an unsigned **Simulator** app. Its artifact cannot be installed on a physical iPhone or submitted to the App Store.

## Build on a Mac

Requirements: Node 22+, Xcode 26+, command-line tools. From the repository root:

```sh
npm ci --prefix native
node scripts/generate-icons.mjs
npm run sync:ios --prefix native
npm run open:ios --prefix native
```

Select the App target and your Apple signing team. The current bundle identifier is `com.kacperwiklendt.trackrr`; confirm its availability in your Apple Developer account. Build for an iPhone or Simulator. For distribution, archive a Release build in Xcode and upload it to your App Store Connect app record.

Before uploading: test on a physical iPhone, verify data import/export, alternate icons, keyboard layout, rotation, VoiceOver, offline reopen and background/resume behavior. Complete the privacy policy/support URLs, screenshots, age rating and App Privacy answers in App Store Connect. Review the app and dependencies' privacy manifests against actual behavior. No analytics, account service or tracking SDK is included in this edition.

Apple Developer membership, signing, TestFlight access and App Review are separate from a successful code build. No Apple account was accessed and no App Store submission was made. Apple's review outcome cannot be guaranteed.

## Move existing data from Safari

Safari/PWA and the native iOS app have separate storage. On the existing Trackrr website, open Settings and export a JSON backup. Save that file in Files. In the native app, use Settings → Import to select it. Check the restored records before removing the old shortcut. App deletion or browser-data clearing can remove local state; keep independent JSON backups.

Changing a theme updates the in-app icon. In the native app it also requests the matching Home Screen icon; iOS can show a system confirmation. A previously installed Safari shortcut may retain its original icon. The focus timer remains a foreground timer; closed-app notifications are not implemented.

## Sources

- https://capacitorjs.com/docs/v8/ios
- https://capacitorjs.com/docs/v8/config
- https://capacitorjs.com/docs/v8/ios/custom-code
- https://developer.apple.com/documentation/xcode/configuring-your-app-to-use-alternate-app-icons
- https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-workflow/
- https://developer.apple.com/app-store/review/guidelines/
