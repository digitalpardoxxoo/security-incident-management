import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Siren, ShieldCheck, Menu, X, Workflow } from "lucide-react";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive ? "bg-cyan/10 text-cyan" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
    }`;

  async function signOut() {
    setLogoutError("");
    try {
      await logout();
    } catch (error) {
      setLogoutError(error.response?.data?.message || "Unable to sign out. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <button className="fixed left-4 top-4 z-50 rounded-lg border border-line bg-panel p-2 lg:hidden" onClick={() => setOpen(!open)}>
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-[#0c121b] transition-transform ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex h-16 items-center gap-3 border-b border-line px-6">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-cyan text-[#06110f]"><ShieldCheck className="h-5 w-5" /></div>
          <div><p className="font-bold tracking-tight">SentinelDesk</p><p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">SOC Platform</p></div>
        </div>
        <nav className="space-y-1 p-4">
          <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}><LayoutDashboard className="h-4 w-4" />Overview</NavLink>
          <NavLink to="/guide" className={linkClass} onClick={() => setOpen(false)}><Workflow className="h-4 w-4" />How it works</NavLink>
          <NavLink to="/incidents" className={linkClass} onClick={() => setOpen(false)}><Siren className="h-4 w-4" />Incidents</NavLink>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-line p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 text-xs" aria-hidden="true">
              {user.email.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.email}</p>
              <p className="text-xs text-slate-500">Signed in</p>
            </div>
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="rounded-md p-2 text-slate-400 hover:bg-white/5 hover:text-white">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          {logoutError && <p role="alert" className="mt-2 text-xs text-red-300">{logoutError}</p>}
        </div>
      </aside>
      <main className="lg:pl-64"><Outlet /></main>
    </div>
  );
}
