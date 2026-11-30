import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import LoginPopup from "@/components/LoginPopup";

export function withAuth<P extends object>(WrappedComponent: React.ComponentType<P>) {
  return (props: P) => {
    const { user, loading } = useAuth();
    const [showLogin, setShowLogin] = useState(false);

    useEffect(() => {
      if (!loading && !user) {
        setShowLogin(true); // Show login popup if not logged in
      }
    }, [user, loading]);

    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen text-white">
          Loading...
        </div>
      );
    }

    if (!user) {
      return (
        <LoginPopup
          isOpen={showLogin}
          onClose={() => setShowLogin(false)}
        />
      );
    }

    return <WrappedComponent {...props} />;
  };
}
