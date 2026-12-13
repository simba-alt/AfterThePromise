import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  addEvidence,
  changeStatus,
  deleteEvidence,
  STATUSES,
  usePromiseStore,
  verifyEvidence,
} from "@/lib/promiseStore";
import { validateEvidence } from "@/lib/promiseValidation";
import StatusBadge from "@/components/app/StatusBadge";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import DataErrorState from "@/components/app/DataErrorState";
import { useToast } from "@/components/app/ToastProvider";
import {
  AlertIcon,
  CheckIcon,
  FileTextIcon,
  LinkIcon,
  PaperclipIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/app/icons";

export const Route = createFileRoute("/evidence")({
  validateSearch: (search) =>
    typeof search?.promise === "string" ? { promise: search.promise } : {},
  head: () => ({
    meta: [
      { title: "Evidence — AfterThePromise" },
      {
        name: "description",
        content:
          "Attach documents and links to a promise, verify them, and only then mark the promise completed.",
      },
    ],
  }),
  component: EvidencePage,
});

const EMPTY_FORM = { title: "", url: "", description: "" };

function EvidencePage() {
  const { state, error } = usePromiseStore();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState(search.promise || "");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [statusWarning, setStatusWarning] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (search.promise) setSelectedId(search.promise);
  }, [search.promise]);

  if (error) return <DataErrorState />;

  const promises = state?.promises ?? [];
  const promise = promises.find((item) => item.id === selectedId) || null;
  const entries = promise
    ? state.evidence.filter((item) => item.promiseId === promise.id)
    : [];
  const verifiedCount = entries.filter((item) => item.verified).length;

  const handleSelect = (event) => {
    const value = event.target.value;
    setSelectedId(value);
    setStatusWarning("");
    setErrors({});
    navigate({
      to: "/evidence",
      search: value ? { promise: value } : {},
      replace: true,
    });
  };

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFile = (event) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    const isImage = picked.type.startsWith("image/");
    const isPdf = picked.type === "application/pdf";
    if (!isImage && !isPdf) {
      toast("Only image or PDF files can be attached.", "error");
      return;
    }
    if (picked.size > 2 * 1024 * 1024) {
      toast("Keep attachments under 2 MB.", "error");
      return;
    }
    if (!isImage) {
      setFile({ name: picked.name, type: picked.type, dataUrl: "" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: picked.name, type: picked.type, dataUrl: String(reader.result) });
    };
    reader.readAsDataURL(picked);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateEvidence(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      addEvidence(promise.id, {
        ...form,
        fileName: file?.name || "",
        fileType: file?.type || "",
        fileDataUrl: file?.dataUrl || "",
      });
    } catch (err) {
      toast(err.message, "error");
      return;
    }
    toast("Evidence added.", "success");
    setForm(EMPTY_FORM);
    setFile(null);
    setFileKey((value) => value + 1);
  };

  const handleStatusChange = (event) => {
    const next = event.target.value;
    if (next === promise.status) return;
    if (next === "Completed" && verifiedCount === 0) {
      setStatusWarning(
        "Cannot mark as completed without at least one piece of verified evidence. Please verify evidence first."
      );
      return;
    }
    changeStatus(promise.id, next);
    setStatusWarning("");
    toast(`Status updated to ${next}.`, "success");
  };

  return (
    <div className="page">
      <div className="shell">
        <div className="double-rule" />
        <div className="page-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Proof of work
            </p>
            <h1 className="page-title">Evidence</h1>
            <p className="page-sub">
              A promise only becomes Completed once at least one piece of evidence has been
              verified.
            </p>
          </div>
        </div>

        <div className="evidence-layout">
          <aside className="evidence-side">
            <div className="card card-flat" style={{ marginBottom: 0 }}>
              <div className="field">
                <label className="label" htmlFor="promise-select">
                  Select a Promise
                </label>
                <select
                  id="promise-select"
                  className="select"
                  value={promise ? promise.id : ""}
                  onChange={handleSelect}
                >
                  <option value="">Choose a promise…</option>
                  {promises.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} — {item.status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {promise && (
              <div className="card promise-summary card-flat" style={{ marginBottom: 0 }}>
                <h2>{promise.title}</h2>
                <p className="summary-org">{promise.organization}</p>
                <StatusBadge status={promise.status} />

                <div className="summary-figures">
                  <div className="summary-figure">
                    <b>{entries.length}</b>
                    <span>Total</span>
                  </div>
                  <div className="summary-figure">
                    <b>{verifiedCount}</b>
                    <span>Verified</span>
                  </div>
                  <div className="summary-figure">
                    <b>{entries.length - verifiedCount}</b>
                    <span>Awaiting</span>
                  </div>
                </div>
              </div>
            )}

            {promise && (
              <div className="card card-flat" style={{ marginBottom: 0 }}>
                <h2 className="section-title" style={{ fontSize: 22 }}>
                  Promise status
                </h2>
                <p className="section-sub">
                  Completion requires at least one verified evidence entry.
                </p>
                <div className="field">
                  <label className="label" htmlFor="status-select">
                    Change status
                  </label>
                  <select
                    id="status-select"
                    className="select"
                    value={promise.status}
                    onChange={handleStatusChange}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                {statusWarning && (
                  <div className="warning-box" role="alert">
                    <AlertIcon />
                    <span>{statusWarning}</span>
                  </div>
                )}
              </div>
            )}
          </aside>

          <div>
            {!promise ? (
              <div className="card empty-card card-flat">
                <h3 className="empty-title">Select a promise to begin</h3>
                <p className="empty-text">
                  {promises.length === 0
                    ? "There are no promises on record yet. Add one first, then come back to attach evidence."
                    : "Pick a promise on the left to review its evidence, add documents and verify outcomes."}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate({ to: "/add-promise" })}
                >
                  <PlusIcon /> Add a Promise
                </button>
              </div>
            ) : (
              <>
                <div className="card">
                  <h2 className="section-title">Add evidence</h2>
                  <p className="section-sub">
                    Link the document, article or file that proves what happened.
                  </p>

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="form-grid">
                      <div className="field">
                        <label className="label" htmlFor="evidence-title">
                          Evidence Title<span className="required">*</span>
                        </label>
                        <input
                          id="evidence-title"
                          className={`input${errors.title ? " invalid" : ""}`}
                          type="text"
                          value={form.title}
                          onChange={updateField("title")}
                          placeholder="e.g., City council budget document"
                          aria-invalid={Boolean(errors.title)}
                        />
                        {errors.title && (
                          <p className="error-text">
                            <AlertIcon size={14} /> {errors.title}
                          </p>
                        )}
                      </div>

                      <div className="field">
                        <label className="label" htmlFor="evidence-url">
                          Source URL or Link<span className="required">*</span>
                        </label>
                        <input
                          id="evidence-url"
                          className={`input${errors.url ? " invalid" : ""}`}
                          type="url"
                          value={form.url}
                          onChange={updateField("url")}
                          placeholder="https://example.com/evidence"
                          aria-invalid={Boolean(errors.url)}
                        />
                        {errors.url && (
                          <p className="error-text">
                            <AlertIcon size={14} /> {errors.url}
                          </p>
                        )}
                      </div>

                      <div className="field span-2">
                        <label className="label" htmlFor="evidence-description">
                          Description <span className="optional">(optional)</span>
                        </label>
                        <textarea
                          id="evidence-description"
                          className="textarea"
                          rows={3}
                          style={{ minHeight: 110 }}
                          value={form.description}
                          onChange={updateField("description")}
                          placeholder="What does this evidence show?"
                        />
                      </div>

                      <div className="field span-2">
                        <span className="label">Upload Supporting File</span>
                        <div className="file-zone">
                          <input
                            key={fileKey}
                            id="evidence-file"
                            className="file-input"
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleFile}
                          />
                          <label className="file-trigger" htmlFor="evidence-file">
                            <UploadIcon />
                            <span>
                              Choose an image or PDF
                              <br />
                              <span style={{ fontSize: 14, opacity: 0.7 }}>
                                Up to 2 MB, stored with this record
                              </span>
                            </span>
                          </label>

                          {file && (
                            <div className="file-preview">
                              {file.dataUrl ? (
                                <img src={file.dataUrl} alt={file.name} />
                              ) : (
                                <span className="feature-icon" style={{ margin: 0, width: 48, height: 48 }}>
                                  <FileTextIcon />
                                </span>
                              )}
                              <div className="file-preview-meta">
                                <p className="file-preview-name">{file.name}</p>
                                <p className="file-preview-type">
                                  {file.type === "application/pdf" ? "PDF document" : "Image"}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="icon-btn"
                                aria-label="Remove attachment"
                                onClick={() => {
                                  setFile(null);
                                  setFileKey((value) => value + 1);
                                }}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary">
                        Add Evidence
                      </button>
                    </div>
                  </form>
                </div>

                <div className="card card-flat">
                  <div className="card-head">
                    <div>
                      <h2 className="section-title">Evidence on record</h2>
                      <p className="section-sub" style={{ marginBottom: 0 }}>
                        Verify each entry before it counts toward completion.
                      </p>
                    </div>
                  </div>

                  {entries.length === 0 ? (
                    <p className="muted">No evidence attached to this promise yet.</p>
                  ) : (
                    <div className="stack">
                      {entries.map((item) => (
                        <div
                          key={item.id}
                          className="card card-flat"
                          style={{ marginBottom: 0, padding: 22 }}
                        >
                          <div
                            className="row"
                            style={{ justifyContent: "space-between", alignItems: "flex-start" }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <p className="evidence-row-title">{item.title}</p>
                              <a
                                className="link"
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ fontSize: 15 }}
                              >
                                <span className="row" style={{ gap: 6 }}>
                                  <LinkIcon size={13} />
                                  {item.url}
                                </span>
                              </a>
                            </div>
                            <span className={`verified-pill${item.verified ? " on" : ""}`}>
                              {item.verified ? <CheckIcon size={11} /> : null}
                              {item.verified ? "Verified" : "Awaiting review"}
                            </span>
                          </div>

                          {item.description && (
                            <p className="evidence-row-desc" style={{ marginTop: 10 }}>
                              {item.description}
                            </p>
                          )}

                          {item.fileDataUrl && (
                            <img
                              src={item.fileDataUrl}
                              alt={item.fileName || "Evidence attachment"}
                              style={{
                                marginTop: 14,
                                maxWidth: 240,
                                borderRadius: 10,
                                border: "1px solid var(--hairline)",
                              }}
                            />
                          )}
                          {!item.fileDataUrl && item.fileName && (
                            <p className="file-preview-type" style={{ marginTop: 10 }}>
                              <span className="row" style={{ gap: 6 }}>
                                <PaperclipIcon size={13} />
                                {item.fileName}
                              </span>
                            </p>
                          )}

                          <div className="row" style={{ marginTop: 16 }}>
                            {!item.verified && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  verifyEvidence(item.id);
                                  toast("Evidence marked as verified.", "success");
                                }}
                              >
                                <CheckIcon size={13} /> Mark as Verified
                              </button>
                            )}
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={`Delete evidence ${item.title}`}
                              onClick={() => setDeleteTarget(item)}
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this evidence?"
        message="Deleting this evidence entry cannot be undone. Any completion that relied on it will need another verified source."
        confirmLabel="Delete evidence"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteEvidence(deleteTarget.id);
          setDeleteTarget(null);
          toast("Evidence deleted.", "info");
        }}
      />
    </div>
  );
}
