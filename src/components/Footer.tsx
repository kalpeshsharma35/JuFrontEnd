import { Home, User, History, MessageCircle } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthGuard } from "@/hooks/useAuthGuard";

const Footer = () => {
  const { guard } = useAuthGuard();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/10 backdrop-blur-md border-t border-white/10 z-50 md:hidden">
      <div className="flex justify-around px-4 py-2">
        <NavLink
          to="/"
          className="flex flex-col items-center text-xs text-white/80"
        >
          <Home className="w-6 h-6 mb-0.5" />
          Home
        </NavLink>

        <NavLink
          to="/conversations"
          className="flex flex-col items-center text-xs text-white/80"
        >
          <MessageCircle className="w-6 h-6 mb-0.5" />
          Messages
        </NavLink>

        <button
          onClick={() => guard(undefined, "/history")}
          className="flex flex-col items-center text-xs text-white/80"
        >
          <History className="w-6 h-6 mb-0.5" />
          History
        </button>

        <button
          onClick={() => guard(undefined, "/profile")}
          className="flex flex-col items-center text-xs text-white/80"
        >
          <User className="w-6 h-6 mb-0.5" />
          Profile
        </button>
      </div>
    </nav>
  );
};

export default Footer;
