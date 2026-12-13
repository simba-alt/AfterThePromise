import { formatRelative } from "@/lib/format";

const DOT_CLASS = {
  evidence_added: "evidence",
  evidence_verified: "evidence",
  status_changed: "status",
  promise_deleted: "delete",
  evidence_deleted: "delete",
  promise_edited: "",
  promise_added: "",
};

export default function ActivityList({ items, emptyText }) {
  if (!items.length) {
    return <p className="muted">{emptyText || "No activity recorded yet."}</p>;
  }

  return (
    <div className="activity">
      {items.map((item) => (
        <div key={item.id} className="activity-item">
          <span className="activity-marker">
            <span className={`activity-dot ${DOT_CLASS[item.type] || ""}`} />
          </span>
          <div className="activity-body">
            <p className="activity-text">{item.message}</p>
          </div>
          <span className="activity-time">{formatRelative(item.timestamp)}</span>
        </div>
      ))}
    </div>
  );
}
