import { Button } from "../ui/button";
import { LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../../context/authContext";

function AppHeader() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = (e) => {
    e?.preventDefault();
    logout();
    navigate("/");
  };

  return (
    <div className="mb-5">
      <nav className="fixed z-50 w-full border-b bg-white/90 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/app" className="flex-shrink-0">
              <span className="text-xl font-bold text-primary">withyou</span>
            </Link>

            {/* Logout Button */}
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 hover:text-primary"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}

export default AppHeader;
