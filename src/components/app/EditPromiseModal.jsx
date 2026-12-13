import Modal from "./Modal";
import PromiseForm from "./PromiseForm";
import { STATUSES, updatePromise } from "@/lib/promiseStore";
import { useToast } from "./ToastProvider";

export default function EditPromiseModal({ promise, onClose }) {
  const toast = useToast();

  return (
    <Modal
      open={Boolean(promise)}
      onClose={onClose}
      title="Edit promise"
      subtitle="Update the record so the tracker stays accurate."
    >
      {promise && (
        <PromiseForm
          initial={promise}
          submitLabel="Save Changes"
          cancelLabel="Cancel"
          statusOptions={STATUSES}
          onSubmit={(values) => {
            updatePromise(promise.id, values);
            toast("Promise updated successfully!", "success");
            onClose();
          }}
          onCancel={onClose}
        />
      )}
    </Modal>
  );
}
