import Link from "next/link";

export default function Home() {
  return (
    <>
      <div className="page-intro">
        <p className="kicker">ITD112 Group 3 · ITD105 final project</p>
        <h1>Weather, soil and palay and corn yield in 16 Philippine provinces, 2015–2024</h1>
        <p className="lede">
          Ten years of daily weather, soil properties and PSA harvest statistics in one dataset, with an explorer to
          browse it and a model that predicts yield from it.
        </p>
        <p className="meta">Members: Orbilla, Saragoza, Sayson, Pulido, Quinit, Fortich, Kibra · Instructor: Johnny Boy L. Curaza · Presented: November 28, 2026</p>
      </div>

      <section aria-labelledby="problem-h">
        <h2 id="problem-h">What we set out to show</h2>
        <div className="columns">
          <div>
            <h3>Problem</h3>
            <p>
              Weather, soil and crop records for Philippine provinces sit with different agencies in different
              formats, so they are rarely read together. We merged them into one dataset to see how growing
              conditions differ between provinces, how they changed over ten years, and how far they explain palay
              and corn yield.
            </p>
          </div>
          <div>
            <h3>Research questions</h3>
            <ol>
              <li>How do seasonal rainfall, temperature and evapotranspiration relate to palay and corn yield?</li>
              <li>What trends show in rainfall, temperature and yield from 2015 to 2024, especially in El Niño years?</li>
              <li>Which weather, soil and yield variables move together?</li>
              <li>Can weather and soil predict a province's yield for years the model has not seen?</li>
              <li>How much would yield change with less rain or a warmer year, according to that model?</li>
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="pages-h">
        <h2 id="pages-h">On this site</h2>
        <div className="table-scroll">
          <table>
            <tbody>
              <tr>
                <td><Link href="/explore">Explore</Link></td>
                <td className="text">Yield, rainfall and temperature for any province and crop, and how every variable correlates.</td>
              </tr>
              <tr>
                <td><Link href="/model">Model</Link></td>
                <td className="text">Four models trained on 2015–2022 and scored on 2023–2024, with the features that mattered.</td>
              </tr>
              <tr>
                <td><Link href="/what-if">What-if</Link></td>
                <td className="text">Change rainfall by up to 30% or warm a province by up to 2 °C and see the predicted yield.</td>
              </tr>
              <tr>
                <td><Link href="/itd112">ITD112 charts</Link></td>
                <td className="text">The eight static charts from Stage 2, in ggplot2 and Seaborn.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="data-h">
        <h2 id="data-h">Data</h2>
        <ul className="facts">
          <li><b>16</b><span>top palay and corn provinces</span></li>
          <li><b>10</b><span>years, 2015–2024</span></li>
          <li><b>320</b><span>province-crop-years</span></li>
          <li><b>15</b><span>weather and soil features</span></li>
        </ul>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th scope="col">Source</th><th scope="col" className="text">Used for</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><a href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo Historical Weather</a></td>
                <td className="text">Daily temperature, rainfall, evapotranspiration, solar radiation, humidity, soil moisture</td>
              </tr>
              <tr>
                <td><a href="https://rest.isric.org/soilgrids/v2.0/docs">ISRIC SoilGrids 2.0</a></td>
                <td className="text">Soil pH, texture, organic carbon, nitrogen, CEC, bulk density</td>
              </tr>
              <tr>
                <td><a href="https://openstat.psa.gov.ph">PSA OpenSTAT</a></td>
                <td className="text">Palay and corn production and area harvested by province</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
