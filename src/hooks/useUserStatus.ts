import { useEffect } from "react";
import { ref, set, onDisconnect } from "firebase/database";
import { db } from "@/firebase";

export const useUserStatus = (userId: string, name: string) => {
  useEffect(() => {
    if (!userId) return;

    const userStatusRef = ref(db, `userstatus/${userId}`);

    // Set user online initially
    set(userStatusRef, { Name: name, status: "Online" });

    // Ensure user is marked offline when they leave
    onDisconnect(userStatusRef).set({ Name: name, status: "Offline" });

    // Cleanup function when component unmounts
    return () => {
      set(userStatusRef, { Name: name, status: "Offline" });
    };
  }, [userId, name]);
};