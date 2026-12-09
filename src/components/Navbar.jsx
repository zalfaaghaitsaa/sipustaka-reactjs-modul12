import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const linkClass =
    "text-sm font-medium text-gray-700 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400 transition-colors";

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 dark:bg-gray-800 dark:border-gray-700 shadow-xs">
        <div className="flex justify-between items-center mx-auto max-w-screen-xl">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
            >
              Si
              <span className="text-primary-600 dark:text-primary-500">
                Pustaka
              </span>
            </Link>
            <Link to="/" className={linkClass}>
              Buku
            </Link>
            {token && (
              <Link to="/loans" className={linkClass}>
                Peminjaman Saya
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {token ? (
              <>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm text-gray-700 dark:text-gray-300 mr-1">
                    Halo,{" "}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {user.name}
                    </span>
                  </span>
                )}
                <Link
                  to="/books/new"
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors"
                >
                  + Tambah Buku
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-medium rounded-lg text-sm px-3 py-2 dark:text-gray-300 dark:hover:text-red-400 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-800 dark:text-white hover:bg-gray-100 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:hover:bg-gray-700 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-3 sm:px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}