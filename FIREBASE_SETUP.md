# Firebase Authentication setup

The public tracker is served from GitHub Pages. Authentication stays disabled until you configure a Firebase web app; no Firebase project credentials are included in this repository.

## 1. Create a Firebase web app

1. Create or select a Firebase project in the Firebase console.
2. Register a **Web app** in that project.
3. Copy the web app configuration into `firebase-config.js`:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `appId`

These are Firebase's public web-client configuration values, not service-account credentials. Do not put a service-account JSON file, private key, or Admin SDK credential in this repository or browser code.

## 2. Enable email/password sign-in

1. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
2. Enable Firebase's email-enumeration protection in Authentication settings to reduce account discovery through sign-in and password-reset responses.
3. In **Authentication → Settings → Authorized domains**, add `hemaraja0824-web.github.io`.
4. Commit and push the configured `firebase-config.js` to the `main` branch so GitHub Pages can load it.

Users can then create their own regular User account from `login.html`, sign in, or request a password reset. User self-registration never grants admin privileges.

## 3. Grant admin access securely

Only a trusted server environment using the Firebase Admin SDK may grant the custom claim to an account, for example:

```js
await getAuth().setCustomUserClaims(uid, { admin: true });
```

Run this only in a controlled backend or administrator workstation with credentials stored outside the repository. Never accept a role or claim value from a browser form. After the claim is granted, the user should sign out and sign in again; the site forces a token refresh before displaying admin controls.

## Security boundary

This repository is a static, public demo. Firebase Authentication verifies identity, and the page checks the signed token's `admin` claim before showing the prototype admin controls. Hiding a control in browser code is not authorization for real data or operations. If you connect Firestore, Storage, APIs, or other privileged functions, enforce access in Firebase Security Rules or a trusted backend using `request.auth.token.admin == true` (and appropriate user-level rules).
