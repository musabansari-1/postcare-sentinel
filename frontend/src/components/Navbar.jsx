import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  [
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  ].join(" ");

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-lg font-bold text-slate-900">Post-Care Sentinel</p>
          <p className="text-xs text-slate-500">AI Post-Discharge Monitoring</p>
        </div>
        <nav className="flex items-center gap-2">
          <NavLink to="/" className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/patients/new" className={linkClass}>
            Add Patient
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
