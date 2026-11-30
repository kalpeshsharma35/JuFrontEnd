import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useLoginPopup } from "@/context/LoginPopupContext";

export const useAuthGuard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { openLogin } = useLoginPopup();

  /**
   * Acts like an interceptor / checkpoint
   */
  const guard = (
    action?: () => void,
    redirectPath?: string
  ) => {
    if (!user) {
      openLogin();
      return;
    }

    if (action) {
      action();
      return;
    }

    if (redirectPath) {
      navigate(redirectPath, {
        state: { from: location.pathname },
      });
    }
  };

  return { guard };
};
