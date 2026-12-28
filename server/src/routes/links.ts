import { Router } from 'express';

const ANDROID_PACKAGE = 'com.dostuff.app';
// SHA-256 of the app's signing certificate (Expo's remote keystore). Android checks it before
// letting the app open https://<this server>/join/... links.
const SIGNING_CERT_SHA256 =
  'FA:AD:6D:74:F2:62:C8:89:0E:37:BF:DE:3A:1F:DC:87:05:01:36:66:90:34:0E:48:88:50:A7:D5:C6:D9:5B:88';
// Newest preview build's APK. Update it after each new build.
const APK_URL = 'https://expo.dev/artifacts/eas/imllsgY5GwL8v1XdZKdNsIW6SKfL6vSXsNiI_jkpJ1U.apk';

/** Invite links: the app opens them when installed, otherwise this page shows the code. */
export function linksRouter() {
  const router = Router();

  router.get('/.well-known/assetlinks.json', (_req, res) => {
    res.json([
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: ANDROID_PACKAGE,
          sha256_cert_fingerprints: [SIGNING_CERT_SHA256],
        },
      },
    ]);
  });

  router.get('/join/:code', (req, res) => {
    const code = req.params.code
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);
    res.type('html').send(invitePage(code));
  });

  return router;
}

function invitePage(code: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Join my DoStuff group</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif;
    background: linear-gradient(180deg, #0B0712, #1C0A30 60%, #2A0A26); color: #EDE6FF; text-align: center; }
  main { padding: 32px; max-width: 360px; }
  .code { font-size: 44px; font-weight: 900; letter-spacing: 8px; margin: 16px 0; }
  a { display: inline-block; margin: 6px 0; padding: 14px 28px; border-radius: 14px; background: #B44CFF; color: #fff;
    font-weight: 800; text-decoration: none; box-shadow: 0 4px 0 #6E1FB0; }
  a.secondary { background: transparent; color: #EDE6FF; box-shadow: inset 0 0 0 2px #B44CFF; }
  p { color: #9A8FB5; }
</style>
</head>
<body>
<main>
  <div style="font-size: 56px">💌</div>
  <h1>You're invited to a DoStuff group</h1>
  <div class="code">${code}</div>
  <a href="dostuff://join/${code}">Open in DoStuff</a>
  <p>Or open DoStuff, go to Friends, and enter the code above.</p>
  <p>Don't have it yet?</p>
  <a class="secondary" href="${APK_URL}">Download DoStuff</a>
  <p>After downloading, open the file to install it. Android may ask you to allow installs from your browser.</p>
</main>
</body>
</html>
`;
}
