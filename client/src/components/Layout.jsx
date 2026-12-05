import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Only link to pages that exist for that role.
const NAV = {
  OFFICER: [
    { to: "/deliveries/new", label: "Record delivery" },
    { to: "/stock", label: "Stock" },
    { to: "/losses/new", label: "Log loss" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/prices", label: "Prices" },
  ],
  FARMER: [
    { to: "/my-deliveries", label: "My deliveries" },
    { to: "/prices", label: "Prices" },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const links = NAV[user.role] ?? [];

  return (
    <div className="min-h-screen">
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-xl font-bold">Hifadhi</span>
          <div className="flex items-center gap-3">
            <span className="text-sm uppercase tracking-wide">{user.role}</span>
            <button
              type="button"
              onClick={logout}
              className="min-h-11 rounded-lg bg-white px-4 font-semibold text-brand"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {links.length > 0 && (
        <nav className="border-b border-slate-300 bg-white">
          <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex min-h-11 items-center whitespace-nowrap rounded-lg px-4 text-base font-semibold ${
                    isActive ? "bg-brand text-white" : "text-brand"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}

      <main className="mx-auto max-w-3xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
