export const ProfileHeader = () => {
    return (
      <div className="flex flex-col items-center text-center">
        <img
          src="/profile.jpg"
          alt="Profile"
          className="w-24 h-24 rounded-full border-4 border-pink-500"
        />
        <h2 className="text-xl font-bold mt-2">Alice Johnson</h2>
        <p className="text-sm text-gray-500">ID: alice_001 • 🇮🇳 India</p>
        <button className="mt-3 px-4 py-1 rounded-full bg-pink-500 text-white text-sm">
          Follow
        </button>
      </div>
    );
  };
  