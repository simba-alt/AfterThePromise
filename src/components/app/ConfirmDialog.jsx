import Modal from "./Modal";
import { AlertIcon } from "./icons";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} narrow>
      <span className="error-icon" aria-hidden="true">
        <AlertIcon size={28} />
      </span>
      <p className="detail-body" style={{ textAlign: "center", marginBottom: 4 }}>
        {message}
      </p>
      <div className="form-actions" style={{ justifyContent: "center" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger-solid" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
