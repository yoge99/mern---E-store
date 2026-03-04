import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
      <Link to="/" className="text-xl font-bold text-yellow-400">
        🛍️ MERN Store
      </Link>
      <div className="flex gap-6 items-center">
        <Link to="/"     className="hover:text-yellow-400">Home</Link>
        <Link to="/cart" className="hover:text-yellow-400">🛒 Cart</Link>
        {user ? (
          <>
            <Link to="/orders" className="hover:text-yellow-400">My Orders</Link>
            {user.isAdmin && (
              <Link to="/admin" className="hover:text-yellow-400 text-green-400 font-semibold">
                ⚙️ Admin
              </Link>
            )}
            <span className="text-gray-400">Hi, {user.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login"    className="hover:text-yellow-400">Login</Link>
            <Link to="/register" className="bg-yellow-400 text-black px-3 py-1 rounded hover:bg-yellow-500">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}