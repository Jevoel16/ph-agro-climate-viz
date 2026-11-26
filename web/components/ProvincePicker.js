"use client";
import { useApi } from "../lib/api.js";
import { STATUS } from "../lib/fetch-state.js";

export default function ProvincePicker({ value, onChange }) {
  const [state] = useApi("/provinces");
  const provinces = state.status === STATUS.SUCCESS ? state.data : [];
  return (
    <div className="field">
      <label htmlFor="province">Province</label>
      <select id="province" value={value} onChange={(e) => onChange(e.target.value)} disabled={state.status !== STATUS.SUCCESS}>
        {provinces.length === 0 && <option value={value}>{value}</option>}
        {provinces.map((p) => (
          <option key={p.province} value={p.province}>
            {p.province} ({p.island_group})
          </option>
        ))}
      </select>
    </div>
  );
}
