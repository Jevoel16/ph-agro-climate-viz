import ModelResults from "../../components/ModelResults.js";
import NextPage from "../../components/NextPage.js";

export const metadata = { title: "Model" };

export default function ModelPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Predicting yield from weather and soil</h1>
        <p className="lede">
          Four models learned from 2015–2022 and then guessed the yield for 2023–2024, years they never saw. This page
          shows how close they got and what they relied on.
        </p>
      </div>
      <section aria-labelledby="method-h">
        <h2 id="method-h">How it was trained</h2>
        <div className="columns">
          <div>
            <h3>What goes in</h3>
            <p>
              Eight weather columns for the year (annual and June–November rain, mean and max temperature, reference
              evapotranspiration, solar radiation, humidity, soil moisture) and seven SoilGrids soil columns. One model
              set per crop, 128 training rows and 32 test rows each.
            </p>
          </div>
          <div>
            <h3>The four models</h3>
            <p>
              The baseline just repeats each province&apos;s average yield, the bar every other model has to beat.
              Ridge regression draws straight-line links. The random forest and gradient boosting are tree models
              that can catch curves and thresholds.
            </p>
          </div>
          <div>
            <h3>Averaged over 100 runs</h3>
            <p>
              The two tree models start from a random seed, so one run can be lucky or unlucky. Each was trained 100
              times (seeds 0–99) and the scores below are the averages. Everything is cached by{" "}
              <code>python ml/train.py</code>, so the page shows the same numbers every time it opens.
            </p>
          </div>
        </div>
      </section>
      <ModelResults />
      <NextPage from="/model" />
    </>
  );
}
