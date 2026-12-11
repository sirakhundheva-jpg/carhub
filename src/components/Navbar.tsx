import { Link, NavLink } from "react-router";
import { useCollectionStore } from "../store/collectionStore";

const links = [
  { to: "/", label: "Makes" },
  { to: "/vin", label: "VIN Decoder" },
  { to: "/collection", label: "My Collection" },
  { to: "/about", label: "About" },
];

function navClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? "bg-primary text-primary-content font-semibold rounded-xl shadow-xs"
    : "text-base-content/75 hover:text-primary hover:bg-primary/10 rounded-xl transition-colors";
}

export default function Navbar() {
  const savedCount = useCollectionStore((s) => s.cars.length);
  const renderLabel = (to: string, label: string) => (
    <>
      {label}
      {to === "/collection" && savedCount > 0 && (
        <span className="badge badge-secondary badge-xs font-mono">
          {savedCount}
        </span>
      )}
    </>
  );
  return (
    <header className="sticky top-0 z-50 bg-base-100/85 backdrop-blur-md border-b border-base-300 shadow-xs">
      <nav className="navbar container mx-auto px-4 min-h-16">
        <div className="navbar-start">
          <div className="dropdown md:hidden mr-2">
            <button
              tabIndex={0}
              className="btn btn-ghost btn-sm btn-square"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content bg-base-100 border border-base-300 rounded-2xl z-50 mt-3 w-52 p-2 shadow-xl space-y-1"
            >
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === "/"}
                    className={navClass}
                  >
                    {renderLabel(link.to, link.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-linear-to-br from-primary to-secondary text-primary-content flex items-center justify-center text-lg shadow-xs group-hover:scale-105 transition-transform">
              🚗
            </span>
            <span className="text-xl font-black tracking-tight bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
              CarHub
            </span>
          </Link>
        </div>

        <div className="navbar-end hidden md:flex">
          <ul className="menu menu-horizontal gap-1.5 px-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  className={navClass}
                >
                  {renderLabel(link.to, link.label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}