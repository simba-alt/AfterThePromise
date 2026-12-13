import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { EMPTY_ILLUSTRATION } from "@/lib/assets";
import { PlusIcon } from "./icons";

export default function EmptyState({
  title = "No promises tracked yet. Be the first!",
  text = "Every promise you record becomes part of a permanent public record of what was said and what was delivered.",
  actionLabel = "Add a Promise",
  actionTo = "/add-promise",
  onAction,
}) {
  return (
    <div className="card empty-card card-flat">
      <div className="empty-art">
        <Image
          src={EMPTY_ILLUSTRATION}
          alt="An open ledger with an empty seal and a magnifying glass"
          className="empty-img"
        />
      </div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-text">{text}</p>
      {onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          <PlusIcon /> {actionLabel}
        </button>
      ) : (
        <Link to={actionTo} className="btn btn-primary">
          <PlusIcon /> {actionLabel}
        </Link>
      )}
    </div>
  );
}
