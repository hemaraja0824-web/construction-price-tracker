import { firebaseConfig } from "./firebase-config.js";

const requiredConfigKeys = ["apiKey", "authDomain", "projectId", "appId"];
const sdkVersion = "11.10.0";

export const firebaseConfigured = requiredConfigKeys.every((key) => {
  const value = firebaseConfig[key];
  return typeof value === "string" && value.trim().length > 0;
});

export async function getFirebaseAuth() {
  if (!firebaseConfigured) {
    throw new Error("Firebase is not configured for this site.");
  }

  const sdkBase = `https://www.gstatic.com/firebasejs/${sdkVersion}`;
  const [appSdk, authSdk] = await Promise.all([
    import(`${sdkBase}/firebase-app.js`),
    import(`${sdkBase}/firebase-auth.js`)
  ]);
  const app = appSdk.getApps().find((candidate) => candidate.name === "[DEFAULT]")
    || appSdk.initializeApp(firebaseConfig);

  return {
    auth: authSdk.getAuth(app),
    sdk: authSdk
  };
}
