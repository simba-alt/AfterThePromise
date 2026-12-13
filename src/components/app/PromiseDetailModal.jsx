import { formatDate } from "@/lib/format";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";
import { CheckIcon, LinkIcon, PlusIcon } from "./icons";

export default function PromiseDetailModal({ promise, evidence, onClose, onAddEvidence }) {
  const verified = evidence.filter((item) => item.verified).length;

  return (
    <Modal
      open={Boolean(promise)}
      onClose={onClose}
      title={promise ? promise.title : ""}
      subtitle={promise ? promise.organization : ""}
    >
      {promise && (
        <>
          <div className="row" style={{ marginTop: 10 }}>
            <StatusBadge status={promise.status} />
            {promise.isDemo ? <span className="demo-badge">Demo Data</span> : null}
            <span className="count-chip">
              {verified} of {evidence.length} verified
            </span>
          </div>

          <div className="detail-meta">
            <div>
              <p className="detail-meta-label">Responsible</p>
              <p className="detail-meta-value">{promise.organization}</p>
            </div>
            <div>
              <p className="detail-meta-label">Announced</p>
              <p className="detail-meta-value">{formatDate(promise.date)}</p>
            </div>
            <div>
              <p className="detail-meta-label">Source</p>
              <p className="detail-meta-value">
                {promise.source ? (
                  <a
                    className="link"
                    href={promise.source}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Original announcement
                  </a>
                ) : (
                  "Not provided"
                )}
              </p>
            </div>
            <div>
              <p className="detail-meta-label">Evidence</p>
              <p className="detail-meta-value">
                {evidence.length} {evidence.length === 1 ? "entry" : "entries"}
              </p>
            </div>
          </div>

          <p className="detail-body">{promise.description}</p>

          <hr className="divider" />

          <h3 className="section-title">Linked evidence</h3>
          <p className="section-sub">
            {evidence.length === 0
              ? "No evidence has been attached yet."
              : `${evidence.length} entr${evidence.length === 1 ? "y" : "ies"} on record.`}
          </p>

          <div className="evidence-list">
            {evidence.map((item) => (
              <div key={item.id} className="evidence-row">
                <div style={{ minWidth: 0 }}>
                  <p className="evidence-row-title">{item.title}</p>
                  <a
                    className="link"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: "15px" }}
                  >
                    <span className="row" style={{ gap: 6 }}>
                      <LinkIcon size={13} /> Open source
                    </span>
                  </a>
                </div>
                <span className={`verified-pill${item.verified ? " on" : ""}`}>
                  {item.verified ? <CheckIcon size={11} /> : null}
                  {item.verified ? "Verified" : "Awaiting review"}
                </span>
              </div>
            ))}
          </div>

          <div className="modal-foot">
            <button type="button" className="btn btn-primary" onClick={onAddEvidence}>
              <PlusIcon /> Add Evidence
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
