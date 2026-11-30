import { useState } from "react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastItem {
  message: string;
  type: ToastType;
}

const DeleteUserPage = () => {
  const [username, setUsername] = useState("");
  const [toastQueue, setToastQueue] = useState<ToastItem[]>([]);

  // ✅ Your custom toast function
  const showToast = (
    message: string,
    type: ToastType = "info"
  ) => {
    setToastQueue((prev) => [...prev, { message, type }]);

    setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3000);
  };

  const handleDelete = () => {
    if (!username.trim()) {
      showToast("Please enter a username", "error");
      return;
    }

    showToast(`User "${username}" has been deleted`, "success");
    setUsername("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-400 to-pink-500 p-6 text-white">
      <h1 className="text-xl font-bold text-center mb-6">
        Delete User
      </h1>

      <div className="flex flex-col gap-4 max-w-sm mx-auto">
        <input
          type="text"
          placeholder="Enter User Id"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="px-4 py-2 rounded-md text-black outline-none"
        />

        <button
          onClick={handleDelete}
          className="bg-yellow-400 text-black py-2 rounded-md font-semibold"
        >
          Delete
        </button>
      </div>

      {/* ✅ Toast UI Rendering */}
      <div className="fixed top-4 right-4 flex flex-col gap-2">
        {toastQueue.map((toast, index) => (
          <div
            key={index}
            className={`px-4 py-2 rounded-md text-sm shadow-lg ${
              toast.type === "success"
                ? "bg-green-500"
                : toast.type === "error"
                ? "bg-red-500"
                : toast.type === "warning"
                ? "bg-yellow-500 text-black"
                : "bg-blue-500"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DeleteUserPage;