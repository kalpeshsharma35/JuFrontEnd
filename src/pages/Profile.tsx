import React, { useCallback, useEffect, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GiftGrid } from "@/components/GiftGrid";
import { AlbumGrid, AlbumItem } from "@/components/AlbumGrid";
import { Link } from "react-router-dom";
import { useWallet } from "@/context/WalletContext";
import { useAuth } from "@/hooks/useAuth";
import axiosInstance from "@/components/utils/axios";
import clsx from "clsx";

const ProfilePage: React.FC = () => {
  const { rechargeBalance, earningBalance, followersCount, followingCount } =
    useWallet();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<"gifts" | "albums">("gifts");
  const [gifts, setGifts] = useState<any[]>([]);
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const profileInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);

  const [toastQueue, setToastQueue] = useState<
    { message: string; type: "success" | "error" | "warning" | "info" }[]
  >([]);

  const [profileUploadProgress, setProfileUploadProgress] = useState(0);
  const [albumUploadProgress, setAlbumUploadProgress] = useState<
    Record<string, number>
  >({});

  /** Toast Helper */
  const showToast = useCallback(
    (
      message: string,
      type: "success" | "error" | "warning" | "info" = "info"
    ) => {
      setToastQueue((prev) => [...prev, { message, type }]);
      setTimeout(() => setToastQueue((prev) => prev.slice(1)), 3000);
    },
    []
  );

  /** Helper: Get presigned URLs */
  const getPresignedUrls = async (files: File[]) => {
    const payload = {
      files: files.map((file) => {
        let fileType: "photo" | "video" | "audio" = "photo"; // default to photo

        if (file.type.startsWith("image")) fileType = "photo";
        else if (file.type.startsWith("video")) fileType = "video";
        else if (file.type.startsWith("audio")) fileType = "audio";

        return {
          fileName: file.name,
          mimeType: file.type,
          type: fileType, // photo/video/audio
        };
      }),
    };
    console.log("Requesting presigned URLs with payload:", payload);
    const res = await axiosInstance.post("/host-requests/presign", payload);
    return res.data; // [{ fileName, url }]
  };

  /** Helper: Upload file to Spaces with progress */
  const uploadFileToSpace = async (
    file: File,
    uploadUrl: string,
    onProgress?: (percent: number) => void
  ) => {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl);

      // Must match what the presigned URL expects
      xhr.setRequestHeader("Content-Type", file.type);
      xhr.setRequestHeader("x-amz-acl", "public-read"); // ✅ add this

      // Track upload progress
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else
          reject(new Error(`Upload failed: ${xhr.statusText} (${xhr.status})`));
      };

      xhr.onerror = () => reject(new Error("Network error during upload"));

      xhr.send(file);
    });
  };

  /** Profile Image Upload */
  const handleProfileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // 1️⃣ Get presigned URL
      const res = await getPresignedUrls([file]);
      const presigned = res.uploads[0]; // extract first upload
      console.log("Received presigned URL for profile image:", presigned);

      // 2️⃣ Upload file to storage with progress
      await uploadFileToSpace(file, presigned.uploadUrl, (percent) =>
        setProfileUploadProgress(percent)
      );

      // 3️⃣ Save uploaded file reference to backend
      await axiosInstance.patch("/users/profile-image", {
        profile_photo: presigned.publicUrl, // use publicUrl for frontend display
      });
      if (user) {
        user.profile_photo = presigned.publicUrl;
        localStorage.setItem("user", JSON.stringify(user));
      }
      showToast("Profile image uploaded!", "success");
      setProfileUploadProgress(0);
    } catch (err) {
      console.error(err);
      showToast("Failed to upload profile image.", "error");
      setProfileUploadProgress(0);
    }
  };

  /** Album Upload */
  const handleAlbumUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    const fileArray = Array.from(files);
    const progressState: Record<string, number> = {};
    fileArray.forEach((file) => (progressState[file.name] = 0));
    setAlbumUploadProgress(progressState);

    try {
      // 1️⃣ Get presigned URLs for all files
      const presignedResponse = await getPresignedUrls(fileArray);
      console.log(
        "Received presigned URLs for album images:",
        presignedResponse
      );

      // 2️⃣ Upload each file to DigitalOcean Spaces using uploadUrl
      await Promise.all(
        presignedResponse.uploads.map(
          (item: { uploadUrl: string }, idx: number) =>
            uploadFileToSpace(fileArray[idx], item.uploadUrl, (percent) => {
              setAlbumUploadProgress((prev) => ({
                ...prev,
                [fileArray[idx].name]: percent,
              }));
            })
        )
      );

      // 3️⃣ Save album metadata to backend using fileName or publicUrl
      await axiosInstance.post("/albums", {
        title: "My Album",
        role: user.role,
        images: presignedResponse.uploads.map(
          (item: { publicUrl: string }) => item.publicUrl
        ),
      });

      showToast("Album images uploaded!", "success");

      // 4️⃣ Refresh album list
      fetchAlbums();
      setAlbumUploadProgress({});
    } catch (err) {
      console.error(err);
      showToast("Failed to upload album images.", "error");
      setAlbumUploadProgress({});
    }
  };

  /** Fetch Gifts */
  const fetchGifts = async (pageNum = 1, append = false) => {
    if (pageNum > totalPages) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get(
        `/gifts/my-sent-gifts?limit=10&page=${pageNum}`
      );
      setGifts((prev) =>
        append ? [...prev, ...res.data.data] : res.data.data
      );
      setTotalPages(res.data.lastPage || 1);
    } finally {
      setLoading(false);
    }
  };

  /** Fetch Albums */
  const fetchAlbums = async () => {
    try {
      const res = await axiosInstance.get(
        "/albums/albums-by-user?limit=20&page=1"
      );
      setAlbums(res.data.data || []);
    } catch {
      showToast("Failed to fetch albums.", "error");
    }
  };

  /** Infinite Scroll */
  const lastGiftRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && page < totalPages) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchGifts(nextPage, true);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loading, page, totalPages]
  );

  /** Init */
  useEffect(() => {
    fetchGifts(1);
    fetchAlbums();
  }, []);

  return (
    <div className="max-w-lg mx-auto px-4 md:pt-20 pb-20 md:pb-24 space-y-6">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {toastQueue.map((toast, i) => (
          <div
            key={i}
            className={clsx(
              "px-4 py-2 rounded-lg shadow-lg text-white",
              toast.type === "success" && "bg-green-500",
              toast.type === "error" && "bg-red-500",
              toast.type === "warning" && "bg-yellow-500",
              toast.type === "info" && "bg-blue-500"
            )}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Profile Card */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl overflow-hidden">
        <div className="h-40 relative">
          <img
            src={user?.profile_photo || "/default-banner.jpg"}
            alt="Banner"
            className="object-cover w-full h-full"
          />
          <div className="absolute bottom-[-40px] left-1/2 transform -translate-x-1/2">
            <img
              src={user?.profile_photo || "/default-avatar.jpg"}
              alt="Profile"
              className="w-24 h-24 rounded-full border-4 border-pink-500 shadow-lg"
            />
            <button
              onClick={() => profileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm shadow-lg hover:bg-pink-600"
              title="Upload Profile Image"
            >
              ✏️
            </button>
            <input
              type="file"
              accept="image/*"
              ref={profileInputRef}
              className="hidden"
              onChange={handleProfileUpload}
            />
            {profileUploadProgress > 0 && (
              <div className="w-24 h-1 bg-gray-300 rounded-full mt-2">
                <div
                  className="bg-pink-500 h-1 rounded-full"
                  style={{ width: `${profileUploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center text-center px-4 pb-6">
          <h2 className="text-xl font-bold">{user?.name || "Guest"}</h2>
          <p className="text-sm text-gray-200 mt-1">
            ID: {user?.unique_id || "N/A"} • {user?.country_flag}{" "}
            {user?.country_name}
          </p>
          {/* <button className="mt-3 px-5 py-1.5 bg-gradient-to-r from-pink-500 to-orange-400 hover:scale-105 rounded-full text-sm font-medium shadow-md transition">
            ➕ Follow
          </button> */}
        </div>
      </div>

      {/* Wallet & Stats */}
      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="bg-white/10 rounded-xl p-3 shadow-md">
          <p className="text-lg font-semibold text-pink-300">
            {followersCount}
          </p>
          <p className="text-xs text-gray-200">Followers</p>
        </div>
        <div className="bg-white/10 rounded-xl p-3 shadow-md">
          <p className="text-lg font-semibold text-pink-300">
            {followingCount}
          </p>
          <p className="text-xs text-gray-200">Following</p>
        </div>
        <div className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl p-3 shadow-md">
          <p className="text-lg font-semibold text-white">{rechargeBalance}</p>
          <p className="text-xs text-white/90">Recharge Wallet</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-3 shadow-md">
          <p className="text-lg font-semibold text-white">{earningBalance}</p>
          <p className="text-xs text-white/90">Earning Wallet</p>
        </div>
      </div>

      {/* Album Upload */}
      <div className="flex justify-center">
        <button
          onClick={() => albumInputRef.current?.click()}
          className="px-4 py-2 bg-purple-600 rounded-full shadow-md hover:bg-purple-700 text-white"
        >
          Upload Album Images
        </button>
        <input
          type="file"
          multiple
          accept="image/*"
          ref={albumInputRef}
          className="hidden"
          onChange={handleAlbumUpload}
        />
      </div>

      {Object.entries(albumUploadProgress).map(([fileName, percent]) => (
        <div key={fileName} className="mb-2">
          <p className="text-xs text-gray-200">{fileName}</p>
          <div className="w-full bg-gray-300 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      ))}

      {/* Navigation */}
      <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-md divide-y divide-white/10">
        <Link to="/history" className="block px-4 py-3 hover:bg-white/5">
          📜 History
        </Link>
        <Link to="/my-earnings" className="block px-4 py-3 hover:bg-white/5">
          💰 My Earnings
        </Link>
        <Link to="/settings" className="block px-4 py-3 hover:bg-white/5">
          ⚙️ Settings
        </Link>
        <Link
          to="/host-profile/10"
          className="block px-4 py-3 hover:bg-white/5"
        >
          ✏️ Edit Profile
        </Link>
        <Link
          to="/agencycenter"
          className="block px-4 py-3 hover:bg-white/5"
        >
          ⚙️ Agency Center
        </Link>
        <Link
          to="/change-password"
          className="block px-4 py-3 hover:bg-white/5"
        >
          🔒 Change Password
        </Link>
        <button
          onClick={logout}
          className="w-full text-left px-4 py-3 hover:bg-white/5 text-red-400"
        >
          🚪 Logout
        </button>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as "gifts" | "albums")}
        className="w-full"
      >
        <TabsList className="w-full grid grid-cols-2 bg-white/20 backdrop-blur-md rounded-lg">
          <TabsTrigger value="gifts">🎁 Gifts</TabsTrigger>
          <TabsTrigger value="albums">🎬 Album</TabsTrigger>
        </TabsList>
        <TabsContent value="gifts" className="mt-4">
          <GiftGrid gifts={gifts} loading={loading} lastGiftRef={lastGiftRef} />
        </TabsContent>
        <TabsContent value="albums" className="mt-4">
          <AlbumGrid albums={albums} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
