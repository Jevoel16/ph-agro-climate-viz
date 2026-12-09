"use client";
import { useMemo, useState } from "react";
import {
  Bar, CartesianGrid, ComposedChart, Legend, Line, ReferenceArea, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { useApi } from "../lib/api.js";
import { EL_NINO_YEARS, monthlyAverage } from "../lib/data.js";
import AsyncView from "./AsyncView.js";
import CropSwitch from "./CropSwitch.js";
import ProvincePicker from "./ProvincePicker.js";

const tick = { fill: "var(--muted)" };
const grid = <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />;
const tooltip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", color: "var(--ink)" } };

function YearChart({ rows }) {
  return (
    <ResponsiveContainer>
      <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        {grid}
        {EL_NINO_YEARS.map(([from, to]) => (
          <ReferenceArea key={from} yAxisId="yield" x1={from - 0.5} x2={to + 0.5} fill="var(--gold)" fillOpacity={0.18} />
        ))}
        <XAxis dataKey="year" type="number" domain={[2014.5, 2024.5]} ticks={[2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]} tick={tick} />
        <YAxis yAxisId="rain" orientation="right" tick={tick} width={56} />
        <YAxis yAxisId="yield" tick={tick} width={44} domain={["auto", "auto"]} />
        <Tooltip {...tooltip} />
        <Legend />
        <Bar yAxisId="rain" dataKey="rain_wet_mm" name="Wet-season rain (mm)" fill="var(--muted)" fillOpacity={0.35} barSize={18} />
        <Line yAxisId="yield" dataKey="yield_t_ha" name="Yield (t/ha)" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function RainScatter({ rows, province }) {
  const others = rows.filter((r) => r.province !== province);
  const chosen = rows.filter((r) => r.province === province);
  return (
    <ResponsiveContainer>
      <ScatterChart margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        {grid}
        <XAxis dataKey="rain_wet_mm" type="number" name="Wet-season rain (mm)" tick={tick} domain={["auto", "auto"]} />
        <YAxis dataKey="yield_t_ha" type="number" name="Yield (t/ha)" tick={tick} width={36} domain={[0, "auto"]} />
        <ZAxis range={[36, 36]} />
        <Tooltip {...tooltip} cursor={{ strokeDasharray: "3 3" }} />
        <Legend />
        <Scatter data={others} name="Other provinces" fill="var(--muted)" fillOpacity={0.35} />
        <Scatter data={chosen} name={province} fill="var(--accent)" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function MonthChart({ rows }) {
  const data = useMemo(() => monthlyAverage(rows), [rows]);
  return (
    <ResponsiveContainer>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        {grid}
        <XAxis dataKey="month" tick={tick} />
        <YAxis yAxisId="rain" tick={tick} width={48} />
        <YAxis yAxisId="temp" orientation="right" tick={tick} width={40} domain={["auto", "auto"]} />
        <Tooltip {...tooltip} formatter={(v) => v.toFixed(1)} />
        <Legend />
        <Bar yAxisId="rain" dataKey="rain_mm" name="Rain (mm)" fill="var(--accent)" fillOpacity={0.7} />
        <Line yAxisId="temp" dataKey="tmean_c" name="Mean temp (°C)" stroke="var(--gold)" strokeWidth={2.5} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function Correlation({ data }) {
  const n = data.variables.length;
  return (
    <div className="corr-scroll">
      <div className="corr" style={{ "--n": n }} role="table" aria-label={`Pearson r between ${n} variables`}>
        <div role="row" style={{ display: "contents" }}>
          <span role="columnheader" />
          {data.variables.map((v) => (
            <span key={v.key} role="columnheader" className="head">{v.label}</span>
          ))}
        </div>
        {data.matrix.map((row, i) => (
          <div key={data.variables[i].key} role="row" style={{ display: "contents" }}>
            <span role="rowheader" className="row-label">{data.variables[i].label}</span>
            {row.map((r, j) => (
              <span
                key={data.variables[j].key}
                role="cell"
                className={Math.abs(r) >= 0.6 ? "cell strong" : "cell"}
                title={`${data.variables[i].label} × ${data.variables[j].label}: ${r.toFixed(2)}`}
                style={{
                  "--tone": r >= 0 ? "var(--accent)" : "oklch(50% 0.11 60)",
                  "--strength": `${Math.round(Math.abs(r) * 100)}%`,
                }}
              >
                {r.toFixed(2)}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Explorer() {
  const [province, setProvince] = useState("Isabela");
  const [crop, setCrop] = useState("Palay");
  const q = encodeURIComponent(province);
  const [years, retryYears] = useApi(`/panel?province=${q}&crop=${crop}`);
  const [all, retryAll] = useApi(`/panel?crop=${crop}`);
  const [monthly, retryMonthly] = useApi(`/monthly?province=${q}`);
  const [corr, retryCorr] = useApi("/correlation");

  return (
    <>
      <div className="controls">
        <ProvincePicker value={province} onChange={setProvince} />
        <CropSwitch value={crop} onChange={setCrop} />
      </div>

      <section aria-labelledby="trend-h">
        <h2 id="trend-h">{crop} yield and wet-season rain in {province}, 2015–2024</h2>
        <figure className="chart">
          <div className="chart-body tall">
            <AsyncView state={years} retry={retryYears}>{(rows) => <YearChart rows={rows} />}</AsyncView>
          </div>
          <p className="chart-note">
            The line is yield (left axis), the bars are June–November rain (right axis). Gold bands mark the El Niño
            years 2015–16, 2019 and 2023–24.
          </p>
        </figure>
      </section>

      <section aria-labelledby="pair-h">
        <h2 id="pair-h">How {province} compares, and its seasons</h2>
        <div className="grid-2">
          <figure className="chart">
            <figcaption>
              Wet-season rain (mm) vs {crop.toLowerCase()} yield (t/ha) <span>· all 16 provinces, 2015–2024</span>
            </figcaption>
            <div className="chart-body">
              <AsyncView state={all} retry={retryAll}>{(rows) => <RainScatter rows={rows} province={province} />}</AsyncView>
            </div>
            <p className="chart-note">Each dot is one province and year. {province} is highlighted.</p>
          </figure>
          <figure className="chart">
            <figcaption>
              Average month in {province} <span>· 2015–2024</span>
            </figcaption>
            <div className="chart-body">
              <AsyncView state={monthly} retry={retryMonthly}>{(rows) => <MonthChart rows={rows} />}</AsyncView>
            </div>
            <p className="chart-note">Bars are rain per month (left axis), the line is mean temperature (right axis).</p>
          </figure>
        </div>
      </section>

      <section aria-labelledby="corr-h">
        <h2 id="corr-h">Which variables move together</h2>
        <p>
          Each cell is the Pearson r between two variables over all 160 province-years, from −1 to 1. Green means both
          rise together, brown means one falls as the other rises, and the darker the cell, the stronger the link.
        </p>
        <figure className="chart">
          <AsyncView state={corr} retry={retryCorr}>{(data) => <Correlation data={data} />}</AsyncView>
        </figure>
      </section>
    </>
  );
}
