"use client";
import { useState } from "react";
import {
  Bar, BarChart, CartesianGrid, ErrorBar, Legend, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip,
  XAxis, YAxis, ZAxis,
} from "recharts";
import { useApi } from "../lib/api.js";
import { STATUS } from "../lib/fetch-state.js";
import AsyncView from "./AsyncView.js";
import CropSwitch from "./CropSwitch.js";

const tick = { fill: "var(--muted)" };
const tooltip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", color: "var(--ink)" } };

// Baseline and ridge have no randomness, so their spread is 0 and shows no ±
function score(m, key) {
  const sd = m[`${key}_sd`];
  return sd ? `${m[key].toFixed(3)} ± ${sd.toFixed(3)}` : m[key].toFixed(3);
}

function Metrics({ info, crop, seeds }) {
  const baseline = info.metrics.find((m) => m.model === "baseline");
  const best = info.metrics.find((m) => m.model === info.best);
  const gain = 1 - best.rmse / baseline.rmse;
  return (
    <>
      <p>
        {gain > 0.01
          ? `For ${crop.toLowerCase()}, the ${best.name.toLowerCase()} cuts the baseline error by ${Math.round(gain * 100)}%.`
          : `For ${crop.toLowerCase()}, no model beats the province average. The ${best.name.toLowerCase()} is closest and drives the what-if page.`}
      </p>
      <div className="table-scroll">
        <table>
          <caption>Test years 2023–2024, {info.test_rows} rows (t/ha), mean ± SD over {seeds} runs</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">MAE</th>
              <th scope="col">RMSE</th>
              <th scope="col">R²</th>
            </tr>
          </thead>
          <tbody>
            {info.metrics.map((m) => (
              <tr key={m.model} className={m.model === info.best ? "best" : undefined}>
                <td>{m.name}{m.model === info.best ? " (used)" : ""}</td>
                <td>{score(m, "mae")}</td>
                <td>{score(m, "rmse")}</td>
                <td>{score(m, "r2")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="terms">
        <div><dt>MAE</dt><dd>The average miss, in t/ha. Lower is better.</dd></div>
        <div><dt>RMSE</dt><dd>Like MAE, but big misses count extra. The models are ranked on it.</dd></div>
        <div><dt>R²</dt><dd>How much of the difference in yield between rows the model explains. 1 is perfect.</dd></div>
        <div><dt>±</dt><dd>
          The random forest and gradient boosting were trained {seeds} times with different random seeds. The number
          is the average, and ± is how much it moved between runs.
        </dd></div>
      </dl>
    </>
  );
}

function ActualVsPredicted({ info, name }) {
  const points = info.predictions.map((p) => ({ ...p, predicted: p[info.best] }));
  const values = points.flatMap((p) => [p.actual, p.predicted]);
  const lo = Math.floor(Math.min(...values) * 2) / 2;
  const hi = Math.ceil(Math.max(...values) * 2) / 2;
  return (
    <ResponsiveContainer>
      <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="actual" type="number" name="Actual (t/ha)" domain={[lo, hi]} tick={tick} />
        <YAxis dataKey="predicted" type="number" name="Predicted (t/ha)" domain={[lo, hi]} tick={tick} width={36} />
        <ZAxis dataKey="province" name="Province" range={[48, 48]} />
        <ReferenceLine segment={[{ x: lo, y: lo }, { x: hi, y: hi }]} stroke="var(--gold)" strokeDasharray="4 4" />
        <Tooltip {...tooltip} />
        <Legend />
        <Scatter data={points} name={`${name}, ${points.length} test rows`} fill="var(--accent)" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function Importance({ info }) {
  const top = info.importance.slice(0, 8);
  return (
    <ResponsiveContainer>
      <BarChart data={top} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={tick} />
        <YAxis type="category" dataKey="label" tick={tick} width={150} />
        <Tooltip {...tooltip} formatter={(v) => v.toFixed(3)} />
        <Bar dataKey="mean" name="Drop in R² when shuffled" fill="var(--accent)">
          <ErrorBar dataKey="std" stroke="var(--muted)" width={4} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function ModelResults() {
  const [crop, setCrop] = useState("Palay");
  const [model, retry] = useApi("/model");
  const [run] = useApi("/run");

  return (
    <>
      <div className="controls">
        <CropSwitch value={crop} onChange={setCrop} />
        {run.status === STATUS.SUCCESS && (
          <p className="meta">
            Trained on {run.data.trained}, scores averaged over {run.data.seeds} runs.
          </p>
        )}
      </div>
      <AsyncView state={model} retry={retry}>
        {(data) => {
          const info = data.crops[crop];
          const name = data.model_names[info.best];
          return (
            <>
              <section aria-labelledby="metrics-h">
                <h2 id="metrics-h">How close the predictions got</h2>
                <Metrics info={info} crop={crop} seeds={data.seeds} />
              </section>
              <section aria-labelledby="charts-h">
                <h2 id="charts-h">{name}, {crop.toLowerCase()}</h2>
                <div className="grid-2">
                  <figure className="chart">
                    <figcaption>Actual vs predicted yield (t/ha) <span>· dashed line is a perfect guess</span></figcaption>
                    <div className="chart-body tall"><ActualVsPredicted info={info} name={name} /></div>
                  </figure>
                  <figure className="chart">
                    <figcaption>Feature importance <span>· permutation, 20 shuffles, seed {data.reference_seed} model</span></figcaption>
                    <div className="chart-body tall"><Importance info={info} /></div>
                    <p className="chart-note">
                      Soil is fixed per province, so a high soil score mostly means the model is recognising the province.
                    </p>
                  </figure>
                </div>
              </section>
            </>
          );
        }}
      </AsyncView>
    </>
  );
}
