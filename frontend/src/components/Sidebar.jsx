import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const linkCls = ({ isActive }) => `${isActive ? 'bg-gray-100' : ''} nav-link`;
  return (
    <aside className="w-56 h-[calc(100vh-56px)] border-r bg-white p-3">
      <nav className="space-y-2">
        <NavLink to="/" className={linkCls}>Dashboard</NavLink>
        <NavLink to="/transactions" className={linkCls}>Transactions</NavLink>
        <NavLink to="/settings" className={linkCls}>Settings</NavLink>
      </nav>
    </aside>
  );
}