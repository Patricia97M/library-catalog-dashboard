import { useEffect, useState } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandMark from "../shared/components/BrandMark";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 19.5h16M6 16V8m6 8V5m6 11v-6"
        />
      </svg>
    ),
  },
  {
    to: "/books",
    label: "Libros",
    icon: (
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3.75h10.5A2.25 2.25 0 0 1 19.5 6v12a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 18V6a2.25 2.25 0 0 1 2.25-2.25Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.5 7.5h7M8.5 11h7M8.5 14.5h4.5"
        />
      </svg>
    ),
  },
];

function MenuIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 6l12 12M18 6 6 18"
      />
    </svg>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/login");
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="h-screen lg:flex">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-slate-950/95 text-white shadow-[0_10px_40px_rgba(15,23,42,0.18)] backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-400">
                Sistema de Gestión de Catálogo
              </p>
              <h1 className="text-sm font-semibold tracking-tight text-white">
                Panel editorial
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
            aria-label={mobileMenuOpen ? "Cerrar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        id="mobile-nav-drawer"
        className={[
          "h-screen fixed inset-y-0 left-0 z-40 w-[86vw] max-w-sm border-r border-slate-800/80 bg-slate-950/98 text-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] backdrop-blur transition-transform duration-300 lg:static lg:z-auto lg:w-72 lg:translate-x-0 lg:border-b-0 lg:border-r",
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-6 py-6">
            <div className="inline-flex items-center gap-3">
              <BrandMark size="sm" />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.28em] text-slate-400">
                  Sistema de Gestión de Catálogo
                </p>
                <h1 className="mt-1 text-lg font-semibold tracking-tight text-white">
                  Panel editorial
                </h1>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 py-5">
            <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Navegacion
            </p>
            <div className="space-y-1">
              {navItems.map(({ to, label, icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-white/10 text-white shadow-[0_10px_40px_rgba(15,23,42,0.2)] ring-1 ring-white/10"
                        : "text-slate-300 hover:bg-white/5 hover:text-white",
                    ].join(" ")
                  }
                >
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/5 text-slate-300 transition-colors group-hover:bg-white/10 group-hover:text-white">
                    {icon}
                  </span>
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </nav>

          <div className="border-t border-white/10 px-4 py-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                Sesion activa
              </p>
              <p className="mt-2 truncate text-sm font-medium text-white">
                {user?.email}
              </p>
              <button
                onClick={handleLogout}
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-white/20 hover:bg-white/10"
              >
                Cerrar sesion
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-375 px-4 py-4 sm:px-6 lg:px-8 lg:py-8">
          <div className="rounded-[28px] border border-white/60 bg-white/70 p-4 shadow-[0_30px_90px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
