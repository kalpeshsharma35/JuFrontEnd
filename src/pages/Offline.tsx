import { useEffect } from "react";

const OfflinePage = () => {
  useEffect(() => {
    const interval = setInterval(() => {
      // Ping server every 5s to check if it's back
      fetch(import.meta.env.VITE_API_URL)
        .then(() => (window.location.href = "/")) // Redirect if back online
        .catch(() => {});
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">🚧 Server is Down</h1>
        <p className="text-gray-400 mb-6">We’re currently unable to connect to the server.</p>
        <p className="text-yellow-400">Retrying automatically...</p>
      </div>
    </div>
  );
};

export default OfflinePage;
