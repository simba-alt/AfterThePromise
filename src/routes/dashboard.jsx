import { createFileRoute, Link } from "@tanstack/react-router";
import { STATUSES, usePromiseStore } from "@/lib/promiseStore";
import StatCards from "@/components/app/StatCards";
import StatusChart from "@/components/app/StatusChart";
import ActivityList from "@/components/app/ActivityList";
import DataErrorState from "@/components/app/DataErrorState";
import { formatStamp, percent } from "@/lib/format";
import { PlusIcon } from "@/components/app/icons";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AfterThePromise" },
      {
        name: "description",
        content:
          "Live totals, status distribution, recent activity and evidence verification for every tracked promise.",
      },
    ],
  }),
  component: DashboardPage,
});

const RADIUS = 92;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function DashboardPage() {
  const { state, error, ready } = usePromiseStore();

  if (error) return <DataErrorState />;

  const promises = state?.promises ?? [];
  const evidence = state?.evidence ?? [];
  const total = promises.length;

  const counts = { total };
  STATUSES.forEach((status) => {
    counts[status] = promises.filter((item) => item.status === status).length;
  });

  const verifiedEvidence = evidence.filter((item) => item.verified).length;
  const verificationRate = percent(verifiedEvidence, evidence.length);
  const recent = (state?.activity ?? []).slice(0, 5);
  const stamp = state ? formatStamp(state.lastUpdated) : "—";
  const dash = (verificationRate / 100) * CIRCUMFERENCE;

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="band-header band-header--slim">
        <div className="shell">
          <div
            className="row"
            style={{ justifyContent: "space-between", alignItems: "flex-end", gap: 24 }}
          >
            <div>
              <p className="eyebrow">
                <span className="eyebrow-dot" />
                Live overview
              </p>
              <h1 className="page-title">Dashboard</h1>
              <p className="page-sub">
                What was promised, what was delivered, and how much of it is actually
                verified.
              </p>
            </div>
            <div className="footer-meta">
              <p className="meta-label">Last updated</p>
              <p className="meta-value">{stamp}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="shell">
        <div className="stats-overlap">
          {!ready ? (
            <div className="stats">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="stat">
                  <div className="skeleton" style={{ width: "60%", height: 12 }} />
                  <div className="skeleton" style={{ width: 56, height: 40, marginTop: 14 }} />
                </div>
              ))}
            </div>
          ) : (
            <StatCards counts={counts} />
          )}
        </div>

        <div className="split">
          <div className="card card-flat">
            <h2 className="section-title">Status distribution</h2>
            <p className="section-sub">
              {total === 0
                ? "Add a promise to start building the record."
                : `${total} promise${total === 1 ? "" : "s"} tracked across four statuses.`}
            </p>
            <StatusChart counts={counts} total={total} />
          </div>

          <div className="card ring-card card-flat">
            <h2>Evidence summary</h2>
            <div className="ring-wrap">
              <svg viewBox="0 0 220 220" aria-hidden="true">
                <circle
                  cx="110"
                  cy="110"
                  r={RADIUS}
                  fill="none"
                  stroke="rgba(246,242,234,.16)"
                  strokeWidth="10"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
                />
              </svg>
              <div className="ring-center">
                <p className="ring-figure">
                  {verificationRate}
                  <span>%</span>
                </p>
                <p className="ring-caption">verified</p>
              </div>
            </div>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Total evidence</span>
                <b>{evidence.length}</b>
              </div>
              <div className="summary-row">
                <span>Verified</span>
                <b>{verifiedEvidence}</b>
              </div>
              <div className="summary-row">
                <span>Awaiting review</span>
                <b>{evidence.length - verifiedEvidence}</b>
              </div>
            </div>
          </div>
        </div>

        <div className="card card-flat">
          <div className="card-head">
            <div>
              <h2 className="section-title">Recent activity</h2>
              <p className="section-sub" style={{ marginBottom: 0 }}>
                The last five changes to the record.
              </p>
            </div>
            <Link to="/add-promise" className="btn btn-secondary btn-sm">
              <PlusIcon /> Add Promise
            </Link>
          </div>
          <ActivityList
            items={recent}
            emptyText="Nothing has happened yet — add your first promise."
          />
        </div>
      </div>
    </div>
  );
}
