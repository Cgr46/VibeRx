# VibeRx

VibeRx is a React Native and Expo multimedia player by Mr.Charan.

## Development

Install dependencies with `npm install`, then start the app:

```bash
npm run start
```

For Android, start an emulator and run:

```bash
npm run android
```

To build a debug APK on Windows, install JDK 17 and the Android SDK, set
`JAVA_HOME` to the JDK installation, then run:

```powershell
npm run build:android:apk
```

The APK is written to
`android\app\build\outputs\apk\debug\app-debug.apk`. This debug APK is intended
for testing and is not a Play Store release.

To build an installable APK with Expo Application Services (EAS), sign in to
your Expo account and run:

```powershell
npm run build:android:apk:eas
```

The first EAS build may ask to create/link an Expo project and configure Android
signing credentials. Once the cloud build finishes, EAS provides a download
link for the APK.

The web preview can be built and served locally with:

```bash
npm run preview
```

The preview is available at http://localhost:8090. The video library requests
device media permission on Android and shows albums and filenames available to
the app.

Run the configured lint checks with:

```bash
npm run lint
```
