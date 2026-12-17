import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface NavbarProps {
  brandName: string;
}

export default function Navbar({ brandName }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
      isActive
        ? 'text-[#F59E0B] underline underline-offset-8 decoration-2'
        : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0F172A]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:gap-8">
        {/* Zone 1 : Logo et nom artistique sur une ligne */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex min-w-0 max-w-[calc(100vw-88px)] shrink-0 items-center sm:max-w-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          aria-label={brandName}
        >
          <BrandLogo brandName={brandName} variant="dark" />
        </Link>

        {/* Zone 2 : Navigation principale (4 liens concis) */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
          <NavLink to="/" end className={navLinkClass}>
            Accueil
          </NavLink>
          <NavLink to="/catalogue" className={navLinkClass}>
            Catalogue
          </NavLink>
          <NavLink to="/a-propos" className={navLinkClass}>
            À propos
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Zone 3 : Action principale unique + bouton menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/catalogue"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[var(--color-accent)] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-xs transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            Réserver
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 md:hidden"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#0F172A] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-slate-800"
            >
              Accueil
            </NavLink>
            <NavLink
              to="/catalogue"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-slate-800"
            >
              Catalogue
            </NavLink>
            <NavLink
              to="/a-propos"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-slate-800"
            >
              À propos &amp; Conditions
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-slate-800"
            >
              Contact
            </NavLink>
            <Link
              to="/catalogue"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 text-sm font-semibold text-white"
            >
              Voir le parc &amp; Réserver
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
