import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

const Navbar = ({ name }) => {
  const navigate = useNavigate();
  const isOnProfile = location.pathname === "/profile";

  return (
    <nav className="sticky top-0 z-50 w-full h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      
      <div className="flex items-center gap-4">
        <span className="text-lg font-semibold text-gray-900">Auth App</span>
        <div className="w-px h-6 bg-gray-300"></div>
        <button
          onClick={() => navigate(isOnProfile ? "/dashboard" : "/profile")}
          className="text-gray-700 hover:text-gray-900 font-medium"
        >
          {isOnProfile ? "Dashboard" : "Profile"}
        </button>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-gray-700 font-medium">{name}</span>
        <button
          onClick={async() => {
            await fetch(`${API_BASE_URL}/auth/logout`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include"
            });
            navigate('/');
          }}
          className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;