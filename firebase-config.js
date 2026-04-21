const FIREBASE_CONFIG_KEYS = [
  'apiKey',
  'authDomain',
  'projectId',
  'appId',
];

const FIREBASE_CDN_VERSION = '10.12.5';

let firebaseRuntimePromise = null;

function getRawConfig() {
  if (typeof window === 'undefined') return {};
  const fromPrimary = window.__MASK_ON_FIREBASE_CONFIG__;
  if (fromPrimary && typeof fromPrimary === 'object') return fromPrimary;
  const fromFallback = window.MASK_ON_FIREBASE_CONFIG;
  if (fromFallback && typeof fromFallback === 'object') return fromFallback;
  return {};
}

export function getFirebaseConfig() {
  return { ...getRawConfig() };
}

export function isFirebaseConfigured() {
  const config = getRawConfig();
  return FIREBASE_CONFIG_KEYS.every((key) => typeof config[key] === 'string' && config[key].trim().length > 0);
}

export async function initFirebaseRuntime() {
  if (firebaseRuntimePromise) return firebaseRuntimePromise;

  firebaseRuntimePromise = (async () => {
    const config = getRawConfig();
    if (!isFirebaseConfigured()) return null;

    try {
      const appSdk = await import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-app.js`);
      const authSdk = await import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-auth.js`);
      const firestoreSdk = await import(`https://www.gstatic.com/firebasejs/${FIREBASE_CDN_VERSION}/firebase-firestore.js`);

      const app = appSdk.initializeApp(config);
      const auth = authSdk.getAuth(app);
      const db = firestoreSdk.getFirestore(app);

      return {
        app,
        auth,
        db,
        authSdk,
        firestoreSdk,
        config,
      };
    } catch (error) {
      console.error('Failed to initialize Firebase runtime', error);
      return null;
    }
  })();

  return firebaseRuntimePromise;
}
