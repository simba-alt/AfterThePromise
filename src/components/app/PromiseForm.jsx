import { useState } from "react";
import { STATUSES } from "@/lib/promiseStore";
import { validatePromise } from "@/lib/promiseValidation";
import { AlertIcon } from "./icons";

const EMPTY = {
  title: "",
  description: "",
  organization: "",
  date: "",
  source: "",
  status: "Unverified",
};

export default function PromiseForm({
  initial,
  submitLabel = "Add Promise",
  cancelLabel = "Cancel",
  statusOptions = ["Unverified", "In Progress"],
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validatePromise(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const result = onSubmit(form);
    if (result !== false) setForm({ ...EMPTY, status: statusOptions[0] || "Unverified" });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field span-2">
          <label className="label" htmlFor="promise-title">
            Promise Title<span className="required">*</span>
          </label>
          <input
            id="promise-title"
            className={`input${errors.title ? " invalid" : ""}`}
            type="text"
            value={form.title}
            onChange={update("title")}
            placeholder="e.g., Build a new public library"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && (
            <p className="error-text">
              <AlertIcon size={14} /> {errors.title}
            </p>
          )}
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="promise-description">
            Description<span className="required">*</span>
          </label>
          <textarea
            id="promise-description"
            className={`textarea${errors.description ? " invalid" : ""}`}
            rows={4}
            value={form.description}
            onChange={update("description")}
            placeholder="Describe the promise in detail..."
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && (
            <p className="error-text">
              <AlertIcon size={14} /> {errors.description}
            </p>
          )}
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="promise-organization">
            Responsible Person or Organization<span className="required">*</span>
          </label>
          <input
            id="promise-organization"
            className={`input${errors.organization ? " invalid" : ""}`}
            type="text"
            value={form.organization}
            onChange={update("organization")}
            placeholder="e.g., Mayor Jane Doe or City Council"
            aria-invalid={Boolean(errors.organization)}
          />
          {errors.organization && (
            <p className="error-text">
              <AlertIcon size={14} /> {errors.organization}
            </p>
          )}
        </div>

        <div className="field">
          <label className="label" htmlFor="promise-date">
            Announcement Date<span className="required">*</span>
          </label>
          <input
            id="promise-date"
            className={`input${errors.date ? " invalid" : ""}`}
            type="date"
            value={form.date}
            onChange={update("date")}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && (
            <p className="error-text">
              <AlertIcon size={14} /> {errors.date}
            </p>
          )}
        </div>

        <div className="field">
          <label className="label" htmlFor="promise-status">
            Status
          </label>
          <select
            id="promise-status"
            className="select"
            value={form.status}
            onChange={update("status")}
          >
            {(statusOptions.length ? statusOptions : STATUSES).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="promise-source">
            Source Link <span className="optional">(optional)</span>
          </label>
          <input
            id="promise-source"
            className={`input${errors.source ? " invalid" : ""}`}
            type="url"
            value={form.source}
            onChange={update("source")}
            placeholder="https://example.com/news-article"
            aria-invalid={Boolean(errors.source)}
          />
          {errors.source && (
            <p className="error-text">
              <AlertIcon size={14} /> {errors.source}
            </p>
          )}
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
