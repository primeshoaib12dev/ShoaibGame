import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const APP_DISPLAY_NAME = 'Shoaib Theft Simulator 3D';

export function patchAndroidManifestXml(xml) {
  let updated = xml;

  if (!updated.includes('android:hardwareAccelerated=')) {
    updated = updated.replace(
      /<application\b/,
      '<application\n        android:hardwareAccelerated="true"'
    );
  }

  if (updated.includes('android:screenOrientation=')) {
    updated = updated.replace(
      /android:screenOrientation="[^"]*"/,
      'android:screenOrientation="sensorLandscape"'
    );
  } else {
    updated = updated.replace(
      /<activity\b/,
      '<activity\n            android:screenOrientation="sensorLandscape"'
    );
  }

  if (!updated.includes('android.permission.INTERNET')) {
    updated = updated.replace(
      /<\/manifest>/,
      '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>'
    );
  }

  return updated;
}

export function patchAndroidStringsXml(xml, appName = APP_DISPLAY_NAME) {
  let updated = xml;
  updated = updated.replace(
    /<string name="app_name">[^<]*<\/string>/,
    `<string name="app_name">${appName}</string>`
  );
  updated = updated.replace(
    /<string name="title_activity_main">[^<]*<\/string>/,
    `<string name="title_activity_main">${appName}</string>`
  );
  return updated;
}

function main() {
  const manifestTarget = process.argv[2] || 'android/app/src/main/AndroidManifest.xml';
  const stringsTarget = process.argv[3] || 'android/app/src/main/res/values/strings.xml';

  const resolvedManifest = path.resolve(process.cwd(), manifestTarget);
  if (!fs.existsSync(resolvedManifest)) {
    console.error(`AndroidManifest.xml not found at: ${resolvedManifest}`);
    process.exit(1);
  }
  const originalManifest = fs.readFileSync(resolvedManifest, 'utf8');
  fs.writeFileSync(resolvedManifest, patchAndroidManifestXml(originalManifest), 'utf8');

  const resolvedStrings = path.resolve(process.cwd(), stringsTarget);
  if (fs.existsSync(resolvedStrings)) {
    const originalStrings = fs.readFileSync(resolvedStrings, 'utf8');
    fs.writeFileSync(
      resolvedStrings,
      patchAndroidStringsXml(originalStrings, APP_DISPLAY_NAME),
      'utf8'
    );
  }

  console.log(`Configured Android APK (${APP_DISPLAY_NAME}): ${resolvedManifest}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
