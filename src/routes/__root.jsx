import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { AuthProvider } from "@/lib/AuthContext";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";
import { ToastProvider } from "@/components/app/ToastProvider";
import Nav from "@/components/app/Nav";
import SiteFooter from "@/components/app/SiteFooter";
import BackToTop from "@/components/app/BackToTop";
import RippleLayer from "@/components/app/RippleLayer";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: "AfterThePromise — Track public promises to their outcome",
      },
      {
        name: "description",
        content:
          "A transparent, community-driven platform to track public promises from announcement to outcome, backed by verifiable evidence.",
      },
      { name: "theme-color", content: "#0A1A2F" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Nav />
        <main className="site-main">
          <Outlet />
        </main>
        <SiteFooter />
        <div className="credit">Built for Blind Spot Hackathon by Sania</div>
        <BackToTop />
        <RippleLayer />
      </ToastProvider>
    </AuthProvider>
  );
}

function RootDocument({ children }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}
