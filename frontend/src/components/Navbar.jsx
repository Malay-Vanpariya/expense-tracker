import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="border-b bg-white">
      <div className="container flex items-center justify-between h-14">
        <Link
          to="/"
          className="font-display text-2xl md:text-3xl font-bold text-primary tracking-wide hover:text-primary-dark transition"
        >
          Expense Manager
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-primary">
                    <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zm0 2c-3.866 0-7 3.134-7 7h2c0-2.761 2.239-5 5-5s5 2.239 5 5h2c0-3.866-3.134-7-7-7z" />
                  </svg>
                </div>
                <span className="text-lg font-semibold italic tracking-wide text-primary">{user.name}</span>
              </div>
              <button className="btn btn-primary" onClick={logout}>Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/register" className="btn btn-accent">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}