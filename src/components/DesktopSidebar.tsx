// components/DesktopSidebar.tsx
import { Home, Search, User, Heart } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const DesktopSidebar = () => {
  return (
    <aside className="hidden md:flex flex-col w-64 h-screen border-r dark:border-zinc-800 p-4">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex items-center gap-3 p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
            isActive ? 'text-blue-600 font-bold' : 'text-zinc-600'
          }`
        }
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/search"
        className={({ isActive }) =>
          `flex items-center gap-3 p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
            isActive ? 'text-blue-600 font-bold' : 'text-zinc-600'
          }`
        }
      >
        <Search className="w-5 h-5" />
        <span>Search</span>
      </NavLink>

      <NavLink
        to="/history"
        className={({ isActive }) =>
          `flex items-center gap-3 p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
            isActive ? 'text-blue-600 font-bold' : 'text-zinc-600'
          }`
        }
      >
        <Heart className="w-5 h-5" />
        <span>History</span>
      </NavLink>

      <NavLink
        to="/profile"
        className={({ isActive }) =>
          `flex items-center gap-3 p-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
            isActive ? 'text-blue-600 font-bold' : 'text-zinc-600'
          }`
        }
      >
        <User className="w-5 h-5" />
        <span>Profile</span>
      </NavLink>
    </aside>
  );
};

export default DesktopSidebar;
