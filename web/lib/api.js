"use client";
import { useCallback, useEffect, useReducer, useState } from "react";
import { EVENT, initialState, transition } from "./fetch-state.js";

// Same origin everywhere: Vercel routes /api to FastAPI, and next dev proxies it to uvicorn
export const API_URL = "/api";

export function errorMessage(body, status, dev = process.env.NODE_ENV === "development") {
  if (body?.error?.message) return body.error.message;
  // With no JSON body the dev proxy couldn't reach uvicorn
  return dev && !body
    ? `Couldn't reach the API. Start it with uvicorn on port 4113, then retry.`
    : `The API answered with status ${status}.`;
}

export function useApi(path) {
  const [state, dispatch] = useReducer(transition, initialState);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    dispatch({ type: EVENT.FETCH });
    fetch(`${API_URL}${path}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json().catch(() => null);
        if (!response.ok) throw new Error(errorMessage(body, response.status));
        dispatch({ type: EVENT.RESOLVE, data: body });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const offline = error instanceof TypeError;
        dispatch({
          type: EVENT.REJECT,
          error: offline ? "Couldn't reach the API. Check your connection, then retry." : error.message,
        });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return [state, retry];
}
