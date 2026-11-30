import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon';
import Logo from './Logo';
import { SITE } from '../config';
import { categories, tools } from '../data/tools';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/tools', label: 'All Tools' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/faq', label: 'FAQ' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
  setOpen(false);
}, [pathname]);
  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100'}`;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" aria-label="PixoPDF home"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={link}>{n.label}</NavLink>)}
        </nav>
        <button type="button" className="icon-btn h-10 w-10 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={link}>{n.label}</NavLink>)}
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-navy text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <p className="text-xl font-extrabold text-white">Pixo<span className="text-brand-200">PDF</span></p>
          <p className="mt-1 text-sm font-semibold text-brand-200">{SITE.tagline}</p>
          <p className="mt-3 text-sm leading-6">Free PDF and image tools that run in your browser. Your files stay on your device.</p>
        </div>
        {categories.filter((c) => c.id === 'convert' || c.id === 'organize' || c.id === 'extras').map((c) => (
          <div key={c.id}>
            <p className="mb-3 text-sm font-bold text-white">{c.name}</p>
            <ul className="space-y-2 text-sm">
              {tools.filter((t) => t.category === c.id && t.status === 'live').map((t) => (
                <li key={t.slug}><Link className="hover:text-white hover:underline" to={`/${t.slug}`}>{t.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PixoPDF. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link className="hover:text-white hover:underline" to="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-white hover:underline" to="/terms">Terms of Service</Link></li>
            <li><Link className="hover:text-white hover:underline" to="/contact">Contact</Link></li>
            <li><Link className="hover:text-white hover:underline" to="/tools">All tools</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
  window.scrollTo(0, 0);
}, [pathname]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-soft">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}
