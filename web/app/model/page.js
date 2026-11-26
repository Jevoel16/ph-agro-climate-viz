import ModelResults from "../../components/ModelResults.js";

export const metadata = { title: "Model" };

export default function ModelPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Predicting yield from weather and soil</h1>
        <p className="lede">
          Each crop gets four models trained on 2015–2022 and scored on 2023–2024, years they never saw. The baseline
          just repeats each province&apos;s average.
        </p>
      </div>
      <ModelResults />
      <section aria-labelledby="method-h">
        <h2 id="method-h">How it was trained</h2>
        <div className="columns">
          <div>
            <h3>Features</h3>
            <p>
              Eight weather columns for the year (annual and June–November rain, mean and max temperature, reference
              evapotranspiration, solar radiation, humidity, soil moisture) and seven SoilGrids soil columns. One model
              set per crop, 128 training rows and 32 test rows each.
            </p>
          </div>
          <div>
            <h3>Cached, not live</h3>
            <p>
              The models train once with <code>python ml/train.py</code> (seed 42, about 20 seconds). Every number on
              this site comes from the JSON files it writes, so the page shows the same results every time it opens.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
