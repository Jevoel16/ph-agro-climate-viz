"use client";
import { useCallback, useEffect, useReducer, useState } from "react";
import { EVENT, initialState, transition } from "./fetch-state.js";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4113";

export function errorMessage(body, status) {
  return body?.error?.message ?? `The API answered with status ${status}.`;
}

export function offlineMessage(url) {
  return url.includes("localhost")
    ? `Couldn't reach the API at ${url}. Start it with uvicorn, then retry.`
    : "Couldn't reach the API. Try again in a moment.";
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
          error: offline ? offlineMessage(API_URL) : error.message,
        });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return [state, retry];
}
