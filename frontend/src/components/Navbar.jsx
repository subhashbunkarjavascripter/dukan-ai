import { NavLink } from "react-router-dom";

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `block px-4 py-2 rounded ${
      isActive ? "bg-blue-600" : "hover:bg-[#020617]"
    }`;

  return (
    <div className="w-56 bg-[#0f172a] p-4 space-y-2">
      <h1 className="text-lg font-semibold mb-4">
         Billing App
      </h1>

      <NavLink to="/" className={linkClass}>
        Dashboard
      </NavLink>
      <NavLink to="/products" className={linkClass}>
        Products
      </NavLink>
      <NavLink to="/customers" className={linkClass}>
        Customers
      </NavLink>
      <NavLink to="/billing" className={linkClass}>
        Billing
      </NavLink>
      <NavLink to="/reports" className={linkClass}>
        Reports
      </NavLink>
    </div>
  );
}
