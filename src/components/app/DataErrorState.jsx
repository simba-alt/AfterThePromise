import { resetStore } from "@/lib/promiseStore";
import { AlertIcon } from "./icons";

export default function DataErrorState() {
  return (
    <div className="page">
      <div className="shell">
        <div className="card error-card card-flat">
          <span className="error-icon" aria-hidden="true">
            <AlertIcon size={30} />
          </span>
          <h2>Data could not be loaded</h2>
          <p>
            Data could not be loaded. Please clear your browser data for this site and try
            again.
          </p>
          <button type="button" className="btn btn-primary" onClick={resetStore}>
            Reset stored data
          </button>
        </div>
      </div>
    </div>
  );
}
