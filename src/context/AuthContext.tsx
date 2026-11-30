import React, {
  createContext,
  useEffect,
  useState,
} from "react";

import {
  User,
  onAuthStateChanged,
  signOut,
  signInWithPopup,
} from "firebase/auth";

import { auth, provider } from "../firebase";

import axiosInstance from "@/components/utils/axios";
import { navigateTo } from "@/components/utils/NavigationService";

import { v4 as uuidv4 } from "uuid";

interface AuthContextType {
  user: any;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined);

const AuthProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [user, setUser] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [toastQueue, setToastQueue] = useState<
    {
      message: string;
      type:
        | "success"
        | "error"
        | "warning"
        | "info";
    }[]
  >([]);

  /**
   * ========================================
   * INITIAL AUTH CHECK
   * ========================================
   */
  useEffect(() => {
    const storedUser =
      localStorage.getItem("user");

    if (
      storedUser &&
      storedUser !== "null"
    ) {
      try {
        const parsedUser =
          JSON.parse(storedUser);

        setUser(parsedUser);
      } catch (error) {
        console.error(
          "Invalid stored user:",
          error
        );

        localStorage.removeItem("user");
      }
    }

    const unsubscribe =
      onAuthStateChanged(
        auth,
        (firebaseUser) => {
          console.log(
            "Firebase auth state:",
            firebaseUser
              ? firebaseUser.uid
              : "logged out"
          );

          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  /**
   * ========================================
   * GOOGLE LOGIN
   * ========================================
   */
  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log(
        "🔵 Starting Google login..."
      );

      /**
       * Firebase Google login
       */
      const result =
        await signInWithPopup(
          auth,
          provider
        );

      const firebaseUser =
        result.user;

      console.log(
        "✅ Firebase login successful:",
        firebaseUser.uid
      );

      /**
       * Get Firebase ID token.
       *
       * IMPORTANT:
       * We are keeping this because your backend
       * may need it to authenticate the Firebase user.
       */
      const token =
        await firebaseUser.getIdToken();

      console.log(
        "🔥 Firebase ID token received:",
        !!token
      );

      /**
       * ========================================
       * DEVICE ID
       * ========================================
       */
      const deviceId = getDeviceId();

      /**
       * ========================================
       * BACKEND USER PAYLOAD
       * ========================================
       */
      const payload = {
        name:
          firebaseUser.displayName ||
          "Guest User",

        email:
          firebaseUser.email,

        phone_number:
          firebaseUser.phoneNumber || "",

        social_id:
          firebaseUser.uid,

        gender: "female",

        dob: "2005-07-16",

        device_id:
          deviceId,

        country_name:
          "India",

        ip_address:
          "127.0.0.1",

        role: "user",

        profile_photo:
          firebaseUser.photoURL ||
          null,
      };

      console.log(
        "📤 Sending user to backend..."
      );

      /**
       * ========================================
       * CREATE / LOGIN USER
       * ========================================
       *
       * withCredentials is explicitly included
       * here for debugging and clarity.
       *
       * The Axios instance already has it enabled.
       */
      const response =
        await axiosInstance.post(
          "/users",
          payload,
          {
            withCredentials: true,

            /**
             * If your backend expects Firebase
             * token in Authorization header,
             * uncomment this:
             *
             * headers: {
             *   Authorization: `Bearer ${token}`,
             * },
             */
          }
        );

      console.log(
        "✅ Backend login response:",
        response.data
      );

      console.log(
        "Backend user:",
        response.data?.data
      );

      /**
       * ========================================
       * STORE USER LOCALLY
       * ========================================
       *
       * IMPORTANT:
       *
       * We are NOT storing access_token or
       * refresh_token here.
       *
       * Those should remain HttpOnly cookies.
       */
      const backendUser =
        response.data?.data;

      localStorage.setItem(
        "user",
        JSON.stringify(backendUser)
      );

      setUser(backendUser);

      console.log(
        "✅ Login completed"
      );

      /**
       * IMPORTANT DEBUG:
       *
       * Browser cookies cannot be read from JS
       * if they are HttpOnly.
       *
       * So DO NOT do:
       *
       * document.cookie
       *
       * expecting access_token.
       */
    } catch (err: any) {
      console.error(
        "❌ Google login failed:",
        err
      );

      console.error(
        "Backend response:",
        err?.response?.data
      );

      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Login failed";

      showToast(
        message,
        "error"
      );

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * ========================================
   * LOGOUT
   * ========================================
   */
  const logout = async () => {
    try {
      setLoading(true);

      console.log(
        "🔴 Starting logout..."
      );

      /**
       * FIRST logout from backend.
       *
       * This is important because the backend
       * needs to clear the HttpOnly cookies.
       */
      try {
        await axiosInstance.post(
          "/auth/logout",
          {},
          {
            withCredentials: true,
          }
        );

        console.log(
          "✅ Backend logout successful"
        );
      } catch (backendLogoutError) {
        console.error(
          "❌ Backend logout failed:",
          backendLogoutError
        );
      }

      /**
       * Then logout Firebase.
       */
      try {
        await signOut(auth);

        console.log(
          "✅ Firebase logout successful"
        );
      } catch (firebaseLogoutError) {
        console.error(
          "❌ Firebase logout failed:",
          firebaseLogoutError
        );
      }

      /**
       * Clear frontend state
       */
      setUser(null);

      localStorage.removeItem(
        "user"
      );

      console.log(
        "✅ Local user removed"
      );

      navigateTo("/");
    } catch (error) {
      console.error(
        "Logout failed:",
        error
      );

      showToast(
        "Logout failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * ========================================
   * DEVICE ID
   * ========================================
   */
  const getDeviceId = () => {
    let deviceId =
      localStorage.getItem(
        "device_id"
      );

    if (!deviceId) {
      deviceId = uuidv4();

      localStorage.setItem(
        "device_id",
        deviceId
      );
    }

    return deviceId;
  };

  /**
   * ========================================
   * TOAST
   * ========================================
   */
  const showToast = (
    message: string,
    type:
      | "success"
      | "error"
      | "warning"
      | "info" = "info"
  ) => {
    setToastQueue(
      (prev) => [
        ...prev,
        {
          message,
          type,
        },
      ]
    );

    setTimeout(() => {
      setToastQueue(
        (prev) =>
          prev.slice(1)
      );
    }, 3000);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;