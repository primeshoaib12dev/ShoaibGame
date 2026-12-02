import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APP_DISPLAY_NAME,
  patchAndroidManifestXml,
  patchAndroidStringsXml,
} from './configureAndroidApk.mjs';

test('patchAndroidManifestXml adds landscape orientation, hardware acceleration, and internet permission', () => {
  const sample = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="@string/app_name">
        <activity
            android:name=".MainActivity"
            android:exported="true">
        </activity>
    </application>
</manifest>`;

  const patched = patchAndroidManifestXml(sample);
  assert.ok(patched.includes('android:hardwareAccelerated="true"'));
  assert.ok(patched.includes('android:screenOrientation="sensorLandscape"'));
  assert.ok(patched.includes('android.permission.INTERNET'));
});

test('patchAndroidManifestXml updates existing screenOrientation without duplicating attributes', () => {
  const sample = `<manifest><application android:hardwareAccelerated="true"><activity android:screenOrientation="portrait" /></application><uses-permission android:name="android.permission.INTERNET" /></manifest>`;
  const patched = patchAndroidManifestXml(sample);
  assert.equal(patched.match(/android:screenOrientation=/g)?.length, 1);
  assert.ok(patched.includes('android:screenOrientation="sensorLandscape"'));
  assert.equal(patched.match(/android:hardwareAccelerated=/g)?.length, 1);
  assert.equal(patched.match(/android\.permission\.INTERNET/g)?.length, 1);
});

test('patchAndroidStringsXml sets app_name and title_activity_main to Shoaib Theft Simulator 3D', () => {
  const sample = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">ShoaibStar</string>
    <string name="title_activity_main">ShoaibStar</string>
    <string name="package_name">com.shoaib.theftsimulator3d</string>
</resources>`;

  const patched = patchAndroidStringsXml(sample, APP_DISPLAY_NAME);
  assert.ok(patched.includes('<string name="app_name">Shoaib Theft Simulator 3D</string>'));
  assert.ok(
    patched.includes('<string name="title_activity_main">Shoaib Theft Simulator 3D</string>')
  );
});
