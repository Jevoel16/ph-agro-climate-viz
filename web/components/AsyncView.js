"use client";
import { STATUS } from "../lib/fetch-state.js";

// One screen per fetch status; the skeleton keeps the space so nothing shifts
export default function AsyncView({ state, retry, children, empty = "No data for this choice." }) {
  switch (state.status) {
    case STATUS.IDLE:
    case STATUS.LOADING:
      return <div className="skeleton" role="status" aria-label="Loading" />;
    case STATUS.FAILED:
      return (
        <div className="notice" role="alert">
          <p>{state.error}</p>
          <button type="button" className="button" onClick={retry}>
            Retry
          </button>
        </div>
      );
    case STATUS.SUCCESS:
      if (Array.isArray(state.data) && state.data.length === 0) {
        return (
          <div className="notice">
            <p>{empty}</p>
          </div>
        );
      }
      return children(state.data);
    default:
      throw new Error(`Unknown fetch status: ${state.status}`);
  }
}
