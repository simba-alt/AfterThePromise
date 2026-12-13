import { Link } from "@tanstack/react-router";
import Logo from "./Logo";
import { formatStamp } from "@/lib/format";
import { usePromiseStore } from "@/lib/promiseStore";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/tracker", label: "Promise Tracker" },
  { to: "/add-promise", label: "Add a Promise" },
  { to: "/evidence", label: "Evidence" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function SiteFooter() {
  const { state } = usePromiseStore();
  const stamp = state ? formatStamp(state.lastUpdated) : "—";

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Logo size={48} onNavy />
            <p className="footer-mission">
              A public record of what was promised, what was delivered, and what is
              still unproven.
            </p>
          </div>

          <nav className="footer-links" aria-label="Footer navigation">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="footer-meta">
            <p className="meta-label">Last updated</p>
            <p className="meta-value">{stamp}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Demo data used for illustration. No real public figures are referenced.</span>
          <span>Promises are easy to make. Results are what matter.</span>
        </div>
      </div>
    </footer>
  );
}
