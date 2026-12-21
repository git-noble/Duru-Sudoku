# Publishing Duru Sudoku to Google Play Store via Expo (EAS)

This guide covers building a signed Android App Bundle (`.aab`) with your Expo account and submitting it to Google Play Console for Android Tablets & Phones (`com.durusudoku.app`).

---

## 1. Prerequisites

1. **Expo Account**: You already have one (`expo.dev`).
2. **Google Play Developer Account**: Required to publish on Google Play Console (one-time **\$25 USD** registration fee at [play.google.com/console/signup](https://play.google.com/apps/publish/signup/)).
3. **Create the App in Google Play Console**:
   - Open [Google Play Console](https://play.google.com/apps/publish/) → **Create app**.
   - App name: `Duru Sudoku` (or `Duru Sudoku: Reklamsız` / `Duru Sudoku: Ad-Free`)
   - Default language: **Turkish (Türkiye)** or **English**
   - App or game: **Game** → **Free**
   - Declare whether it contains ads: **No, my app does not contain ads**.

---

## 2. Connect This Project to Your Expo Account

From the project root (`/Users/atillasoylu/Downloads/gemini-projects/antigravity/apps/sudoku`):

```bash
npx eas-cli@latest login
npx eas-cli@latest init
```

- `eas init` links this repo to your Expo account and writes your `extra.eas.projectId` into `app.json`.
- Commit that updated `app.json` before running cloud builds.

> **Package ID check**: `app.json` currently uses `"package": "com.durusudoku.app"`. Android package IDs must be globally unique on Google Play. If Google Play says that ID is already taken, change `expo.android.package` in `app.json` to your own domain/handle (for example, `com.<yourname>.durusudoku`) before your first build.

---

## 3. Build the Production Android App Bundle (`.aab`)

Google Play requires `.aab` (Android App Bundle) rather than `.apk`. Your `eas.json` already has a `production` profile configured with `"autoIncrement": true` (and `"appVersionSource": "remote"`).

Run:

```bash
npx eas-cli@latest build --platform android --profile production
```

- On the first build, when asked **"Generate a new Android Keystore?"**, choose **Yes**. EAS securely generates and stores your upload keystore for all future updates.
- When the build finishes, you get a `.aab` artifact in your Expo dashboard (`expo.dev`).

*(If you also want a sideloadable `.apk` for direct tablet testing without the Play Store, run `npx eas-cli@latest build --platform android --profile preview`.)*

---

## 4. Option A — Manual First Upload to Play Console (Simplest for First Release)

1. Download the `.aab` file from your Expo build page on `expo.dev`.
2. In **Google Play Console** → open your app → **Testing → Internal testing** (or **Production** once store listing is complete) → **Create new release**.
3. Upload the `.aab` file, add release notes, and save.

---

## 5. Option B — Automated Upload with `eas submit`

To let Expo upload `.aab` releases directly to Google Play on your behalf:

1. **Create a Google Service Account Key** (one-time setup):
   - Follow Expo's official guide: [expo.fyi/creating-google-service-account](https://expo.fyi/creating-google-service-account) to create a service account in Google Cloud, enable the **Google Play Android Developer API**, download its JSON key file, and grant it release permissions in **Google Play Console → Users and permissions**.
2. **Attach the Key in Expo**:
   - Either via CLI:
     ```bash
     npx eas-cli@latest credentials --platform android
     ```
     Choose **production** → **Google Service Account** → **Manage your Google Service Account Key for Play Store Submissions** → **Set up a Google Service Account Key...** and provide the JSON path.
   - Or via the Expo web dashboard: **Project → Credentials → Android → `com.durusudoku.app` → Service credentials → Add a Google service account key**.
3. **Submit the `.aab`**:
   ```bash
   npx eas-cli@latest submit --platform android
   ```
   - For a brand-new app, `eas submit` creates the first release on the **Internal testing** track automatically.
   - To upload without rolling out yet, you can add `"releaseStatus": "draft"` under `submit.production.android` in `eas.json`.

---

## 6. Complete Google Play Store Listing for Android Tablets

Before promoting from **Internal testing** to **Production**, complete the checklist in Google Play Console:

- **Store listing (TR & EN)**: Add both Turkish (`tr-TR`) and English (`en-US`) titles, short descriptions, and full descriptions.
- **Tablet & Phone Graphics**:
  - App icon (`512×512` PNG)
  - Feature graphic (`1024×500` PNG)
  - Phone + **7-inch & 10-inch Tablet screenshots** (you already have tablet landscape & portrait screenshots in `docs/media/`!)
- **App Content Declarations**:
  - **Ads**: No ads
  - **Data safety**: App stores game progress, settings, and stats locally on-device only (`AsyncStorage`); no personal data collected or shared
  - **Content rating**: IARC questionnaire (Everyone / 3+)
  - **Privacy Policy URL**: Required by Play Console (a simple static page stating offline local-only storage with zero data collection)
- **Closed Testing Requirement (for new personal Play accounts)**: Google Play often requires 12+ opted-in testers on a closed testing track for 14 days before granting Production access for new individual developer accounts—check your Play Console **Dashboard** for the exact requirement on your account.

---

## 7. Shipping Future Updates

- **New native / store release**:
  ```bash
  npx eas-cli@latest build --platform android --profile production
  npx eas-cli@latest submit --platform android
  ```
  `autoIncrement: true` in `eas.json` automatically bumps `versionCode` on every production build so Play Console never rejects duplicate version codes.
- **Quick JS/UI updates** (optional): Once configured with `expo-updates`, JS-only fixes can be shipped via `npx eas-cli@latest update`.
