import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { addPromise, usePromiseStore } from "@/lib/promiseStore";
import PromiseForm from "@/components/app/PromiseForm";
import DataErrorState from "@/components/app/DataErrorState";
import { useToast } from "@/components/app/ToastProvider";
import { SealMark } from "@/components/app/Logo";

export const Route = createFileRoute("/add-promise")({
  head: () => ({
    meta: [
      { title: "Add a Promise — AfterThePromise" },
      {
        name: "description",
        content:
          "Record a public promise with its source, the person or organization responsible, and its initial status.",
      },
    ],
  }),
  component: AddPromisePage,
});

function AddPromisePage() {
  const { error } = usePromiseStore();
  const navigate = useNavigate();
  const toast = useToast();
  const timer = useRef(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  if (error) return <DataErrorState />;

  const handleSubmit = (values) => {
    try {
      addPromise(values);
    } catch (err) {
      toast(err.message, "error");
      return false;
    }
    toast("Promise added successfully!", "success");
    timer.current = window.setTimeout(() => navigate({ to: "/tracker" }), 1500);
    return true;
  };

  const handleCancel = () => {
    if (window.history.length > 1) window.history.back();
    else navigate({ to: "/" });
  };

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="band-header">
        <div className="shell">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            New record
          </p>
          <h1 className="page-title">Add a Promise</h1>
          <p className="page-sub">
            Capture the promise exactly as it was made. Dates and sources matter — they
            are what make the record credible.
          </p>
        </div>
        <SealMark size={300} className="seal-watermark" />
      </div>

      <div className="shell">
        <div className="card form-card overlap-card">
          <PromiseForm
            submitLabel="Add Promise"
            cancelLabel="Cancel"
            statusOptions={["Unverified", "In Progress"]}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </div>
      </div>
    </div>
  );
}
