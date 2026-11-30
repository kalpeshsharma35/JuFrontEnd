// src/hooks/useAlert.tsx
import { createContext, useContext, useState, ReactNode } from "react";

type AlertType = "success" | "error" | "warning" | "info";

interface Alert {
  id: number;
  message: string;
  type: AlertType;
}

interface AlertContextType {
  showAlert: (message: string, type?: AlertType) => void;
}

// ✅ Create context
const AlertContext = createContext<AlertContextType | undefined>(undefined);

// ✅ Global alert trigger (used outside React components)
let externalShowAlert: ((message: string, type?: AlertType) => void) | null = null;

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const showAlert = (message: string, type: AlertType = "info") => {
    const id = Date.now();
    setAlerts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setAlerts((prev) => prev.filter((a) => a.id !== id)), 3000);
  };

  // ✅ Assign external trigger
  externalShowAlert = showAlert;

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {/* Global Alert Container */}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`px-4 py-2 rounded shadow-lg text-white ${
              alert.type === "success"
                ? "bg-green-500"
                : alert.type === "error"
                ? "bg-red-600"
                : alert.type === "warning"
                ? "bg-yellow-500 text-black"
                : "bg-blue-500"
            }`}
          >
            {alert.message}
          </div>
        ))}
      </div>
    </AlertContext.Provider>
  );
};

// ✅ Hook (inside React components)
export const useAlert = (): AlertContextType => {
  const context = useContext(AlertContext);
  if (!context) throw new Error("useAlert must be used within an AlertProvider");
  return context;
};

// ✅ Global function (outside React, e.g. Axios)
export const triggerAlert = (message: string, type: AlertType = "info") => {
  if (externalShowAlert) externalShowAlert(message, type);
};
