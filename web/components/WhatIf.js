"use client";
import { useState } from "react";
import { useApi } from "../lib/api.js";
import { formatSigned } from "../lib/data.js";
import { STATUS } from "../lib/fetch-state.js";
import AsyncView from "./AsyncView.js";
import CropSwitch from "./CropSwitch.js";
import ProvincePicker from "./ProvincePicker.js";

const MODEL_NAMES = { ridge: "ridge regression", forest: "random forest", boosting: "gradient boosting" };

function Result({ cell }) {
  const pct = cell.unchanged ? (cell.change / cell.unchanged) * 100 : 0;
  const tone = cell.change > 0.005 ? "delta-up" : cell.change < -0.005 ? "delta-down" : "";
  return (
    <div className="result" aria-live="polite">
      <p className="stat">
        <b>{cell.predicted.toFixed(2)}</b>
        <span>t/ha predicted {cell.crop.toLowerCase()} yield</span>
      </p>
      <p>
        <span className={tone}>{formatSigned(cell.change)} t/ha ({formatSigned(pct, 1)}%)</span> against the
        unchanged climate ({cell.unchanged.toFixed(2)} t/ha). The real 2015–2024 average was{" "}
        {cell.actual_mean.toFixed(2)} t/ha.
      </p>
      <p className="meta">
        Model: {MODEL_NAMES[cell.model] ?? cell.model}. Tree models can&apos;t extrapolate, so past the climate seen in
        training the prediction stops changing.
      </p>
    </div>
  );
}

function Sliders({ steps, rainIndex, tempIndex, setRainIndex, setTempIndex, base }) {
  const rain = steps.rain_steps[rainIndex];
  const temp = steps.temp_steps[tempIndex];
  return (
    <div className="controls" style={{ borderBlock: 0, padding: 0, display: "grid" }}>
      <div className="range">
        <label htmlFor="rain">Rainfall change</label>
        <input id="rain" type="range" min={0} max={steps.rain_steps.length - 1} step={1} value={rainIndex}
          aria-valuetext={`${rain > 0 ? "+" : ""}${rain}%`} onChange={(e) => setRainIndex(Number(e.target.value))} />
        <output htmlFor="rain">
          {rain > 0 ? "+" : ""}{rain}%{base ? ` (${Math.round(base.base_rain_mm * (1 + rain / 100))} mm a year)` : ""}
        </output>
      </div>
      <div className="range">
        <label htmlFor="temp">Warming</label>
        <input id="temp" type="range" min={0} max={steps.temp_steps.length - 1} step={1} value={tempIndex}
          aria-valuetext={`+${temp} °C`} onChange={(e) => setTempIndex(Number(e.target.value))} />
        <output htmlFor="temp">
          +{temp.toFixed(1)} °C{base ? ` (${(base.base_tmean_c + temp).toFixed(1)} °C mean)` : ""}
        </output>
      </div>
    </div>
  );
}

export default function WhatIf() {
  const [province, setProvince] = useState("Isabela");
  const [crop, setCrop] = useState("Palay");
  const [rainIndex, setRainIndex] = useState(3);
  const [tempIndex, setTempIndex] = useState(0);
  const [steps, retrySteps] = useApi("/whatif/grid");

  const ready = steps.status === STATUS.SUCCESS;
  const rain = ready ? steps.data.rain_steps[rainIndex] : 0;
  const temp = ready ? steps.data.temp_steps[tempIndex] : 0;
  const path = ready
    ? `/whatif?province=${encodeURIComponent(province)}&crop=${crop}&rain_pct=${rain}&temp_delta=${temp}`
    : null;
  const [cell, retryCell] = useApi(path);
  const base = cell.status === STATUS.SUCCESS ? cell.data : null;

  return (
    <>
      <div className="controls">
        <ProvincePicker value={province} onChange={setProvince} />
        <CropSwitch value={crop} onChange={setCrop} />
      </div>
      <div className="whatif">
        <AsyncView state={steps} retry={retrySteps}>
          {(data) => (
            <Sliders steps={data} rainIndex={rainIndex} tempIndex={tempIndex}
              setRainIndex={setRainIndex} setTempIndex={setTempIndex} base={base} />
          )}
        </AsyncView>
        <div className="result">
          <AsyncView state={cell} retry={retryCell}>{(data) => <Result cell={data} />}</AsyncView>
        </div>
      </div>
    </>
  );
}
