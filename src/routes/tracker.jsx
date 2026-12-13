import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { deletePromise, STATUSES, usePromiseStore } from "@/lib/promiseStore";
import PromiseCard from "@/components/app/PromiseCard";
import PromiseDetailModal from "@/components/app/PromiseDetailModal";
import EditPromiseModal from "@/components/app/EditPromiseModal";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import EmptyState from "@/components/app/EmptyState";
import SkeletonGrid from "@/components/app/SkeletonGrid";
import DataErrorState from "@/components/app/DataErrorState";
import { useToast } from "@/components/app/ToastProvider";
import { CheckIcon, PlusIcon, SearchIcon } from "@/components/app/icons";

export const Route = createFileRoute("/tracker")({
  head: () => ({
    meta: [
      { title: "Promise Tracker — AfterThePromise" },
      {
        name: "description",
        content:
          "Search, filter and sort every tracked public promise, with status and evidence on record.",
      },
    ],
  }),
  component: TrackerPage,
});

const FILTERS = ["All", ...STATUSES];

const DOT_COLOR = {
  All: "var(--navy)",
  Completed: "var(--green)",
  "In Progress": "var(--blue)",
  Delayed: "var(--red)",
  Unverified: "var(--gray)",
};

const STATUS_ORDER = {
  Completed: 0,
  "In Progress": 1,
  Delayed: 2,
  Unverified: 3,
};

function TrackerPage() {
  const { state, error, ready } = usePromiseStore();
  const navigate = useNavigate();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [detailId, setDetailId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const promises = state?.promises ?? [];
  const evidence = state?.evidence ?? [];

  const counts = useMemo(() => {
    const base = { All: promises.length };
    STATUSES.forEach((status) => {
      base[status] = promises.filter((item) => item.status === status).length;
    });
    return base;
  }, [promises]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = promises.filter((item) => {
      if (filter !== "All" && item.status !== filter) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.organization.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle)
      );
    });

    return [...list].sort((a, b) => {
      if (sort === "oldest") return a.date.localeCompare(b.date);
      if (sort === "alpha") return a.title.localeCompare(b.title);
      if (sort === "status") {
        const diff = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
        return diff !== 0 ? diff : a.title.localeCompare(b.title);
      }
      return b.date.localeCompare(a.date);
    });
  }, [promises, query, filter, sort]);

  const detailPromise = promises.find((item) => item.id === detailId) || null;
  const editPromise = promises.find((item) => item.id === editId) || null;

  if (error) return <DataErrorState />;

  return (
    <div className="page">
      <div className="shell">
        <div className="double-rule" />
        <div className="page-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              The record
            </p>
            <h1 className="page-title">Promise Tracker</h1>
            <p className="page-sub">
              Every commitment on record, with the evidence that decides whether it was
              kept.
            </p>
          </div>
          <Link to="/add-promise" className="btn btn-primary">
            <PlusIcon /> Add Promise
          </Link>
        </div>

        <div className="panel" style={{ marginBottom: 26 }}>
          <div className="toolbar">
            <div className="search-box">
              <SearchIcon />
              <input
                className="input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search promises..."
                aria-label="Search promises by title, organization or description"
              />
            </div>
            <div className="sort-box">
              <select
                className="select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort promises"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="alpha">A – Z</option>
                <option value="status">By status</option>
              </select>
            </div>
          </div>

          <div className="pills" style={{ marginBottom: 0 }}>
            {FILTERS.map((option) => (
              <button
                key={option}
                type="button"
                className={`pill${filter === option ? " active" : ""}`}
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {filter === option ? (
                  <CheckIcon size={14} />
                ) : (
                  <span className="pill-dot" style={{ color: DOT_COLOR[option] }} />
                )}
                {option}
              </button>
            ))}
          </div>
        </div>

        {ready && (
          <p className="result-line">
            <span>
              Showing <strong>{visible.length}</strong> of <strong>{promises.length}</strong>{" "}
              promises
            </span>
            {filter !== "All" ? <span>{counts[filter]} marked {filter.toLowerCase()}</span> : null}
          </p>
        )}

        {!ready ? (
          <SkeletonGrid count={3} />
        ) : promises.length === 0 ? (
          <EmptyState />
        ) : visible.length === 0 ? (
          <div className="card empty-card card-flat">
            <h3 className="empty-title">No promises match this view</h3>
            <p className="empty-text">
              Try a different search term, or switch the status filter back to All.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQuery("");
                setFilter("All");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="card-grid">
            {visible.map((promise) => (
              <PromiseCard
                key={promise.id}
                promise={promise}
                onView={() => setDetailId(promise.id)}
                onEdit={() => setEditId(promise.id)}
                onDelete={() => setDeleteTarget(promise)}
              />
            ))}
          </div>
        )}
      </div>

      <PromiseDetailModal
        promise={detailPromise}
        evidence={
          detailPromise ? evidence.filter((item) => item.promiseId === detailPromise.id) : []
        }
        onClose={() => setDetailId(null)}
        onAddEvidence={() => {
          const id = detailPromise.id;
          setDetailId(null);
          navigate({ to: "/evidence", search: { promise: id } });
        }}
      />

      <EditPromiseModal promise={editPromise} onClose={() => setEditId(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this promise?"
        message="Are you sure you want to delete this promise? This action cannot be undone."
        confirmLabel="Delete promise"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deletePromise(deleteTarget.id);
          setDeleteTarget(null);
          toast("Promise deleted.", "info");
        }}
      />
    </div>
  );
}
