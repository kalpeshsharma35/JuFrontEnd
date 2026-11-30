// src/firebase.ts

import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  Auth,
  UserCredential,
} from "firebase/auth";
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
  Messaging,
} from "firebase/messaging";

import { getDatabase, ref, get, set, onValue, off } from "firebase/database";

// 🔐 Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDC-pE_p4wm9GJYNgwkvK21_Z7qGqJQ9ns",
  authDomain: "justu-9a8a0.firebaseapp.com",
  databaseURL:
    "https://justu-9a8a0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "justu-9a8a0",
  storageBucket: "justu-9a8a0.firebasestorage.app",
  messagingSenderId: "887165772337",
  appId: "1:887165772337:web:7a7ac19809b5a686b8ab10",
};

// 🔧 Initialize Firebase
const app = initializeApp(firebaseConfig);

// ================== Realtime Database ==================
const db = getDatabase(app);

/**
 * Fetch user by unique_id (once)
 */

// if (!userId) return;

//     const userStatusRef = ref(db, `userstatus/${userId}`);

//     // Set user online initially
//     set(userStatusRef, { Name: name, status: "Online" });

//     // Ensure user is marked offline when they leave
//     onDisconnect(userStatusRef).set({ Name: name, status: "Offline" });

//     // Cleanup function when component unmounts
//     return () => {
//       set(userStatusRef, { Name: name, status: "Offline" });
//     };
//   }, [userId, name]);

export const fetchUser = async (uniqueId: string) => {
  try {
    const userRef = ref(db, `userstatus/${uniqueId}`);
    const snapshot = await get(userRef);
    return snapshot.exists() ? snapshot.val() : null;
  } catch (err) {
    console.error("Error fetching user from Firebase:", err);
    return null;
  }
};

/**
 * Subscribe to real-time updates for a user
 * Returns unsubscribe function
 */
export const subscribeToUser = (
  uniqueId: string,
  callback: (data: any) => void
) => {
  const userRef = ref(db, `userstatus/${uniqueId}`);
  return onValue(userRef, (snapshot) => callback(snapshot.val()));
};
export const subscribeMainHostData = (
  uniqueId: string,
  callback: (data: any) => void
) => {
  const hostRef = ref(db, `userstatus/${uniqueId}`);

  const listener = onValue(hostRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }

    const hostData = snapshot.val();

    console.log("Host Data:", hostData);

    let micUsers: {
      id: string;
      name: string;
      micNo: string;
      photo: string;
    }[] = [];

    if (hostData.micHost) {
      micUsers = Object.values(hostData.micHost).map((coHost: any) => ({
        id: coHost.coHostId,
        name: coHost.coHostName,
        micNo: coHost.coHostMicNo,
        photo: coHost.coHostProfilePhoto,
      }));
      micUsers.sort((a, b) => Number(a.micNo) - Number(b.micNo));
    }

    callback({
      mainHost: { id: uniqueId, name: hostData.Name },
      micUsers,
    });
  });

  // Return unsubscribe function
  return () => off(hostRef, "value", listener);
};
export const updateUser = async (uniqueId: string, data: any) => {
  try {
    const userRef = ref(db, `userstatus/${uniqueId}`);
    await set(userRef, data);
  } catch (err) {
    console.error("Error updating user in Firebase:", err);
  }
};

export const fetchMainHostData = async (uniqueId: string) => {
  try {
    const hostRef = ref(db, `userstatus/${uniqueId}`);
    const snapshot = await get(hostRef);

    if (!snapshot.exists()) {
      console.warn(`No main host found for ID: ${uniqueId}`);
      return null;
    }

    const hostData = snapshot.val();

    // Convert micHost object to sorted array
    let micUsers: {
      id: string;
      name: string;
      micNo: string;
      photo: string;
    }[] = [];

    if (hostData.micHost) {
      micUsers = Object.values(hostData.micHost).map((coHost: any) => ({
        id: coHost.coHostId,
        name: coHost.coHostName,
        micNo: coHost.coHostMicNo,
        photo: coHost.coHostProfilePhoto,
      }));

      // Sort by micNo
      micUsers.sort((a, b) => Number(a.micNo) - Number(b.micNo));
    }

    return {
      mainHost: {
        id: uniqueId,
        name: hostData.Name,
      },
      micUsers,
    };
  } catch (err) {
    console.error("Error fetching main host from Firebase:", err);
    return null;
  }
};

// ✅ Auth (Google login)
const auth: Auth = getAuth(app);
const provider = new GoogleAuthProvider();

// ✅ Messaging (Notifications)
// ✅ Messaging (Notifications) - Safe Initialization
let messaging: Messaging | null = null;

const initMessaging = async () => {
  const supported = await isSupported();
  if (supported) {
    messaging = getMessaging(app);
    console.log("✅ Firebase Messaging initialized.");
  } else {
    console.warn("⚠️ Firebase Messaging is not supported in this browser.");
  }
};

// Call this once (e.g., in your main component or entry file)
initMessaging();

// ✅ Export all services from one file
export { auth, provider, signInWithPopup, messaging, getToken, onMessage, db };
