import { percent } from "@/lib/format";

const ROWS = [
  { label: "Completed", key: "completed" },
  { label: "In Progress", key: "inprogress" },
  { label: "Delayed", key: "delayed" },
  { label: "Unverified", key: "unverified" },
];

export default function StatusChart({ counts, total }) {
  return (
    <div className="chart">
      {ROWS.map((row) => {
        const value = counts[row.label] || 0;
        const share = percent(value, total);
        return (
          <div className="bar-row" key={row.label}>
            <span className="bar-label">{row.label}</span>
            <div
              className="bar-track"
              role="img"
              aria-label={`${row.label}: ${value} of ${total} promises (${share}%)`}
            >
              <div className={`bar-fill ${row.key}`} style={{ width: `${share}%` }} />
            </div>
            <span className="bar-value">
              <b>{value}</b>({share}%)
            </span>
          </div>
        );
      })}
    </div>
  );
}
