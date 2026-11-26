export const STATUS = Object.freeze({
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  FAILED: "failed",
});

export const EVENT = Object.freeze({
  FETCH: "FETCH",
  RESOLVE: "RESOLVE",
  REJECT: "REJECT",
});

export const initialState = Object.freeze({ status: STATUS.IDLE });

// Data only exists in success, the error only in failed
export function transition(state, event) {
  switch (event.type) {
    case EVENT.FETCH:
      return state.status === STATUS.LOADING ? state : { status: STATUS.LOADING };
    case EVENT.RESOLVE:
      return state.status === STATUS.LOADING ? { status: STATUS.SUCCESS, data: event.data } : state;
    case EVENT.REJECT:
      return state.status === STATUS.LOADING ? { status: STATUS.FAILED, error: event.error } : state;
    default:
      return state;
  }
}
