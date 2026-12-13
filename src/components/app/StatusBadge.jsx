import { STATUS_META } from "@/lib/promiseStore";

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Unverified;
  return (
    <span className={`badge ${meta.key}`} data-tip={meta.tip} tabIndex={0}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}
