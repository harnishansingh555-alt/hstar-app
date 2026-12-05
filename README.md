# HSTAR apps

Both apps open https://hstar.chat, so every site update shows up in the apps without a new release.

## Desktop (Windows, Mac, Linux)  -  folder `desktop`
Needs Node.js 18+ (https://nodejs.org).

    cd desktop
    npm install
    npm start              # try it
    npm run build:win      # installer .exe  (run on Windows)
    npm run build:mac      # .dmg            (run on a Mac)
    npm run build:linux    # AppImage + deb  (run on Linux)

The installer appears in `desktop/dist`. Microphone (live voice) works. If the Google button does not show,
use the email code on the sign-in page.

## Android  -  folder `android`
Uses a Trusted Web Activity (the app runs inside real Chrome, so Google sign-in works). Needs Node.js and Java 17.

    npm i -g @bubblewrap/cli
    cd android
    bubblewrap init --manifest=https://hstar.chat/manifest.json
        (when asked, keep the values from twa-manifest.json: package chat.hstar.app, name HSTAR)
    bubblewrap build        # creates app-release-signed.apk and app-release-bundle.aab

1. Install the .apk on a phone to test. Upload the .aab to Google Play (one-time $25 developer account).
2. Bubblewrap prints a SHA-256 fingerprint. Put it in `public/well-known/assetlinks.json (the site serves it at /.well-known/assetlinks.json)` on the website
   (template in `assetlinks.json` here) and deploy. Without this file the app shows a Chrome address bar.
3. Keep `hstar-release.keystore` and its password safe. You need the same key for every future update.

## iPhone
Apple needs a Mac with Xcode and a $99/year developer account. For now iPhone users can open hstar.chat in Safari,
tap Share, then "Add to Home Screen". The site already works as an installable app.

## Build the Windows and Mac apps without a Windows or Mac PC (GitHub Actions)
1. Make a free GitHub account and a new repository. Upload everything in this folder (keep the `.github` folder).
2. Open the repository > Actions > "Build HSTAR desktop apps" > Run workflow.
3. After about 5 minutes, open the finished run. Under Artifacts you get `hstar-windows-latest` (HSTAR-Setup.exe) and
   `hstar-macos-latest` (HSTAR-arm64.dmg and HSTAR-x64.dmg).
4. For permanent download links, create a tag instead (Releases > Draft a new release > tag `v1.0.0` > Publish).
   The files are attached to the release and the links look like
   https://github.com/YOURNAME/REPO/releases/latest/download/HSTAR-Setup.exe
5. Put those links in `public/app-links.js` on the website.

Mac note: the app is not signed with an Apple developer certificate, so the first time a Mac user opens it they must
right-click the app and choose Open. Signing needs Apple's $99/year developer account.
Windows note: Windows may show "unknown publisher" (SmartScreen); click More info > Run anyway.
