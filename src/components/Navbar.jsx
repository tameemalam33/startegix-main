import { useContext, useMemo, useState } from "react";
import {
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { AuthContext } from "../context/authContextInstance";

const servicesMenu = [
  "Proactive Internal Audit",
  "Campus Fixed Assets Management",
  "Business Consultancy",
  "Change Management Consulting",
];

const erpMenu = [
  "Customer Relationship Management",
  "Financial Management",
  "Inventory Management",
  "Supply Chain Management",
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(user);

  const navItems = useMemo(
    () => [
      { label: "Home", id: "home" },
      { label: "About us", id: "about" },
      { label: "Services", id: "services", dropdown: servicesMenu },
      { label: "ERP", id: "services", dropdown: erpMenu },
      { label: "Blog", id: "blog" },
      { label: "Resources", id: "resources" },
      { label: "Contact", id: "contact" },
    ],
    []
  );

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
    navigate("/");
  };

  const scrollToSection = (id) => {
    const section = document.querySelector(`#${id}`);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNavClick = (event, id) => {
    setMenuOpen(false);
    if (location.pathname === "/") {
      event.preventDefault();
      scrollToSection(id);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="hidden bg-brand-500 py-2 text-[12px] text-white lg:block">
          <div className="site-container flex items-center justify-between">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <Mail size={12} />
                Contact@startegixconsulting.com
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={12} />
                480, Road No.86, Jubilee Hills, Hyderabad
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a href="/" className="hover:text-white/80">Help</a>
              <a href="/" className="hover:text-white/80">Support</a>
              <a href="/#contact" className="hover:text-white/80">Contact</a>
            </div>
          </div>
        </div>

        <div className="mx-auto flex min-h-[90px] w-full max-w-[1440px] items-center">
          <Link
            to="/"
            className="flex h-[90px] w-[210px] shrink-0 items-center gap-3 bg-brand-gradient px-4 sm:w-[260px] sm:px-5"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/logo.jpeg"
              alt="Startegix Consulting"
              className="h-14 w-14 rounded object-cover"
            />
            <div className="text-white">
              <p className="text-2xl font-semibold leading-tight">startegix</p>
               {/* <p className="text-xs tracking-[0.16em] text-white/85">
                CONSULTING FIRM
              </p> */}
            </div>
          </Link>

          <div className="site-container relative flex max-w-none flex-1 items-center justify-between">
            <button
              className="inline-flex rounded-md border border-slate-200 p-2 text-slate-700 lg:hidden"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <nav
              className={`absolute left-0 right-0 top-[calc(100%-0.15rem)] z-40 rounded-md border border-slate-200 bg-white p-4 shadow-soft lg:static lg:block lg:border-0 lg:p-0 lg:shadow-none ${
                menuOpen ? "block" : "hidden lg:block"
              }`}
            >
              <ul className="flex list-none flex-col gap-3 lg:flex-row lg:items-center lg:gap-10">
                {navItems.map((item) => (
                  <li
                    key={item.label}
                    className="relative"
                    onMouseEnter={() =>
                      item.dropdown && setActiveDropdown(item.label)
                    }
                    onMouseLeave={() =>
                      item.dropdown && setActiveDropdown(null)
                    }
                  >
                    <Link
                      to={`/#${item.id}`}
                      className="inline-flex items-center gap-1 text-[17px] font-medium text-slate-800 transition-colors hover:text-accent-500"
                      onClick={(event) => handleNavClick(event, item.id)}
                    >
                      {item.label}
                      {item.dropdown && <ChevronDown size={15} />}
                    </Link>

                    {item.dropdown && activeDropdown === item.label && (
                      <div className="absolute left-0 top-full mt-3 hidden min-w-72 border border-slate-200 bg-white py-2 shadow-soft lg:block">
                        {item.dropdown.map((entry) => (
                          <Link
                            key={entry}
                            to="/services"
                            className="block border-b border-slate-100 px-4 py-3 text-sm text-slate-700 last:border-b-0 hover:bg-slate-50 hover:text-accent-500"
                          >
                            {entry}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-slate-200 pt-4 lg:hidden">
                {!isAuthenticated && (
                  <div className="flex items-center gap-2">
                    <Link
                      className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      className="flex-1 rounded-md bg-brand-500 px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-brand-600 sm:text-sm"
                      to="/signup"
                      onClick={() => setMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </div>
                )}

                {isAuthenticated && (
                  <div className="flex items-center gap-2">
                    <button
                      className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 sm:text-sm"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate(user.role === "admin" ? "/admin" : "/dashboard");
                      }}
                    >
                      {user.role === "admin" ? "Admin" : "Dashboard"}
                    </button>
                    <button
                      className="flex-1 rounded-md bg-brand-500 px-3 py-2 text-xs font-semibold text-white sm:text-sm"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </nav>

            <div className="ml-auto hidden items-center gap-2 pl-3 lg:flex">
              {!isAuthenticated && (
                <div className="flex items-center gap-2">
                  <Link
                    className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-4 sm:text-sm"
                    to="/login"
                  >
                    Sign In
                  </Link>
                  <Link
                    className="rounded-md bg-brand-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-600 sm:px-4 sm:text-sm"
                    to="/signup"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {isAuthenticated && (
                <div className="flex items-center gap-2">
                  <button
                    className="rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 sm:text-sm"
                    onClick={() => navigate(user.role === "admin" ? "/admin" : "/dashboard")}
                  >
                    {user.role === "admin" ? "Admin" : "Dashboard"}
                  </button>
                  <button
                    className="rounded-md bg-brand-500 px-3 py-2 text-xs font-semibold text-white sm:text-sm"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;
