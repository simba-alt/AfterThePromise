import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import Logo from "./Logo";
import { CloseIcon, MenuIcon } from "./icons";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/tracker", label: "Promise Tracker" },
  { to: "/add-promise", label: "Add a Promise" },
  { to: "/evidence", label: "Evidence" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Nav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const solid = pathname !== "/" || scrolled;

  return (
    <>
      <header className={`nav${solid ? " nav--solid" : ""}`}>
        <div className="shell nav-inner">
          <Link to="/" aria-label="AfterThePromise home">
            <Logo size={40} onNavy={!solid} />
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link${isActive(link.to) ? " active" : ""}`}
                aria-current={isActive(link.to) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      {open && (
        <div
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="mobile-menu-head">
            <Logo size={36} onNavy />
            <button
              type="button"
              className="nav-toggle"
              style={{ display: "inline-flex" }}
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <CloseIcon size={22} />
            </button>
          </div>

          {LINKS.map((link, index) => (
            <Link
              key={link.to}
              to={link.to}
              className={`mobile-menu-link${isActive(link.to) ? " active" : ""}`}
              style={{ animationDelay: `${index * 60}ms` }}
              onClick={() => setOpen(false)}
            >
              {isActive(link.to) && <span className="gold-dot" />}
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
