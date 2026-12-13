import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { HERO_IMAGE } from "@/lib/assets";
import { SealMark } from "@/components/app/Logo";
import {
  ArrowRightIcon,
  ChartIcon,
  CheckIcon,
  InfoIcon,
  ShieldIcon,
  TargetIcon,
} from "@/components/app/icons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AfterThePromise — Promises are easy to make. Results matter." },
      {
        name: "description",
        content:
          "Track public promises from announcement to outcome, backed by verifiable evidence.",
      },
    ],
  }),
  component: HomePage,
});

const FEATURES = [
  {
    n: "01",
    icon: <TargetIcon />,
    title: "Track Promises",
    text: "Log every public commitment with who made it, when it was announced, and exactly what was promised.",
  },
  {
    n: "02",
    icon: <ShieldIcon />,
    title: "Verify Evidence",
    text: "Attach documents, links and files to each promise, so every claim is backed by something you can check.",
  },
  {
    n: "03",
    icon: <ChartIcon />,
    title: "See the Truth",
    text: "A live dashboard shows what was delivered, what stalled, and what was quietly dropped.",
  },
];

function HomePage() {
  const archRef = useRef(null);

  // Gentle parallax on the hero photograph; disabled for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const node = archRef.current;
        if (!node) return;
        const offset = Math.max(-40, Math.min(40, window.scrollY * -0.06));
        node.style.setProperty("--parallax", `${offset}px`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="page page--home">
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow eyebrow--gold hero-enter">
              <span className="eyebrow-dot" />
              Public promise tracker
            </p>
            <h1 className="hero-title hero-enter hero-enter-2">
              AfterThe<em>Promise</em>
            </h1>
            <p className="hero-sub hero-enter hero-enter-3">
              Promises are easy to make. Results are what matter.
            </p>
            <p className="hero-text hero-enter hero-enter-3">
              Politicians, corporations, and public figures announce grand promises every
              day. But once the cameras leave, what actually happens? AfterThePromise is a
              transparent, community-driven platform to track every promise from
              announcement to outcome — backed by verifiable evidence.
            </p>
            <div className="hero-actions hero-enter hero-enter-4">
              <Link to="/tracker" className="btn btn-primary">
                Explore Promises
                <span className="btn-arrow">
                  <ArrowRightIcon />
                </span>
              </Link>
              <Link to="/add-promise" className="btn btn-outline-light">
                Add a Promise
              </Link>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-arch" ref={archRef}>
              <Image
                src={HERO_IMAGE}
                alt="Citizens gathered on the steps of a municipal building at dusk"
                className="hero-img"
                fittingType="fill"
                focalPointX={0.5}
                focalPointY={0.55}
              />
            </div>
            <div className="hero-frame" aria-hidden="true" />
            <div className="ledger-slip">
              <span className="slip-chip">
                <CheckIcon size={18} />
              </span>
              <div>
                <strong>Verified evidence</strong>
                <span>Checked against the original source</span>
              </div>
            </div>
          </div>
        </div>
        <SealMark size={420} className="seal-watermark" />
      </section>

      <div className="demo-band">
        <div className="shell">
          <InfoIcon />
          <span>Demo data used for illustration. No real public figures are referenced.</span>
        </div>
      </div>

      <section className="features-section">
        <div className="shell">
          <p className="section-label">How the record works</p>
          <div className="features">
            {FEATURES.map((feature) => (
              <article key={feature.n} className="feature">
                <p className="feature-n">{feature.n}</p>
                <span className="feature-icon">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
