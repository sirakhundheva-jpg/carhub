import { Link, NavLink } from "react-router";

const links = [
    { to: "/", label: "Makes" },
    { to: "/vin", label: "VIN Decoder" },
    { to: "/collection", label: "My Collection" },
    { to: "/about", label: "About" },
];

function navClass({ isActive }: { isActive: boolean }): string {
    return isActive ? "menu-active font-semibold" : "";
}

export default function Navbar() {
    return (
        <nav className="navbar bg-base-100 shadow-sm sticky top-0 z-50 px-4">
            <div className="navbar-start">
                <div className="dropdown md:hidden">
                    <button tabIndex={0} className="btn btn-ghost btn-square" aria-label="Open menu">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-10 mt-3 w-52 p-2 shadow">
                        {links.map((link) => (
                            <li key={link.to}>
                                <NavLink to={link.to} end={link.to === "/"} className={navClass}>
                                    {link.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>
                <Link to="/" className="btn btn-ghost text-xl">
                    🚗 CarHub
                </Link>
            </div>
            <div className="navbar-end hidden md:flex">
                <ul className="menu menu-horizontal gap-1 px-1">
                    {links.map((link) => (
                        <li key={link.to}>
                            <NavLink to={link.to} end={link.to === "/"} className={navClass}>
                                {link.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
