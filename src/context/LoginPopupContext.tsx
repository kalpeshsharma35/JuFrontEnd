import { createContext, useContext, useState } from "react";
import LoginPopup from "@/components/LoginPopup";

type LoginPopupContextType = {
  openLogin: () => void;
  closeLogin: () => void;
};

const LoginPopupContext = createContext<LoginPopupContextType | null>(null);

export const LoginPopupProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <LoginPopupContext.Provider
      value={{
        openLogin: () => setOpen(true),
        closeLogin: () => setOpen(false),
      }}
    >
      {children}
      <LoginPopup isOpen={open} onClose={() => setOpen(false)} />
    </LoginPopupContext.Provider>
  );
};

export const useLoginPopup = () => {
  const ctx = useContext(LoginPopupContext);
  if (!ctx) {
    throw new Error("useLoginPopup must be used inside LoginPopupProvider");
  }
  return ctx;
};
