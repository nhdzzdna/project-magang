import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/pkd', label: 'Ketangguhan Desa', end: false },
  { to: '/bahaya', label: 'Profil Bahaya', end: false },
  { to: '/peta', label: 'Peta', end: false },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-[#0F2A4A] text-white shadow-sm sticky top-0 z-[1000]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <span className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center shadow-sm">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
              <path d="M12 8v8" />
              <path d="M8.5 11.5h7" />
            </svg>
          </span>
          <span
            className="font-bold text-base md:text-lg tracking-tight"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Portal Data BPBD DIY
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `py-1 border-b-2 transition ${
                  isActive
                    ? 'border-orange-500 text-white font-bold'
                    : 'border-transparent text-blue-100 hover:text-orange-400'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/20 text-white hover:bg-white/10 transition cursor-pointer"
        >
          {menuOpen ? (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Dropdown Nav */}
      {menuOpen && (
        <nav className="md:hidden border-t border-white/10 px-6 py-3 flex flex-col gap-2 text-sm bg-[#0F2A4A]">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg transition ${
                  isActive
                    ? 'bg-white/10 text-orange-400 font-bold'
                    : 'text-blue-100 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
