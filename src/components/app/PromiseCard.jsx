import { STATUS_META } from "@/lib/promiseStore";
import { formatDate } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import { BuildingIcon, CalendarIcon, TrashIcon } from "./icons";

export default function PromiseCard({ promise, onView, onEdit, onDelete }) {
  const statusKey = STATUS_META[promise.status]?.key || "unverified";

  return (
    <article className={`card promise-card status-${statusKey}`}>
      <div className="pc-top">
        {promise.isDemo ? <span className="demo-badge">Demo Data</span> : <span />}
        <StatusBadge status={promise.status} />
      </div>

      <h3 className="pc-title">{promise.title}</h3>

      <div className="pc-meta">
        <span className="pc-meta-line pc-org">
          <BuildingIcon /> {promise.organization}
        </span>
        <span className="pc-meta-line">
          <CalendarIcon /> {formatDate(promise.date)}
        </span>
      </div>

      <p className="pc-desc">{promise.description}</p>

      <div className="pc-foot">
        <div className="pc-actions">
          <button type="button" className="btn btn-sm" onClick={onView}>
            View Details
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onEdit}>
            Edit
          </button>
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Delete ${promise.title}`}
          onClick={onDelete}
        >
          <TrashIcon />
        </button>
      </div>
    </article>
  );
}
