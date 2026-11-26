export const metadata = { title: "ITD112 charts" };

// Numbers below come from data/processed and match the static dashboard
const CHARTS = [
  {
    file: "scatter_rain_yield",
    title: "Scatterplot",
    note: "Wet-season rainfall against yield, by crop",
    variables: "Wet-season rainfall, June–November (x) against yield in t/ha (y), one point per province, crop and year (n = 320), with a linear fit per crop.",
    reading: [
      "Neither crop has a meaningful linear link to wet-season rainfall: palay r = 0.03 (p = 0.71), corn r = −0.09 (p = 0.27), about 0.26 t/ha less corn per extra 1,000 mm.",
      "The spread at any rainfall level is far larger than the trend, which points to differences between provinces (irrigation, soil, variety) more than rain itself.",
      "The five flagged high points are Nueva Ecija palay, 2020–2024 (5.9–6.3 t/ha): real yields from the most irrigated rice province, kept in the data.",
    ],
    compare: "Same points and fits. ggplot2 maps colour and shape in one aes() call and draws both fits with one geom_smooth(). Seaborn needs a regplot() per crop, but its bands take the crop colour, so they are easier to tell apart than ggplot2's grey ones.",
  },
  {
    file: "line_yield_trend",
    title: "Line plot",
    note: "Mean yield per year with El Niño bands",
    variables: "Year (x) against mean yield in t/ha (y) per island group, one panel per crop. Shaded bands mark the El Niño years 2015–16, 2019 and 2023–24.",
    reading: [
      "Across the 16 provinces, mean palay yield rose from 3.93 t/ha in 2015 to 4.17 in 2024, and corn from 3.77 to 3.93.",
      "Luzon leads every year (palay 4.6, corn 5.1 t/ha on average) and gained the most. Visayas corn is lowest (2.5 t/ha); Visayas palay stayed flat near 3.7.",
      "2016 was the low point for Luzon palay (4.35) and corn (4.76) and for Visayas corn (2.31). Luzon corn fell again from 5.31 in 2023 to 5.05 in 2024. The 2019 event left no clear mark. The dips line up with drought years but do not prove the drought caused them.",
    ],
    compare: "ggplot2 needs the means computed first (aggregate()) and the El Niño bands as a data frame for geom_rect(); facet_wrap() then splits the crops in one line. Seaborn averages inside lineplot(), but the panels and bands need a matplotlib loop with axvspan().",
  },
  {
    file: "heatmap_correlation",
    title: "Heatmap",
    note: "Correlation of weather, soil and yield",
    variables: "Pearson correlation between 13 weather, soil and yield variables over the 160 province-years. Brown-to-teal scale fixed at −1 to 1, so white means no relationship.",
    reading: [
      "Corn yield follows soil pH (r = 0.85) and CEC (0.74) closely. Palay yield follows pH more weakly (0.56).",
      "Both yields fall with relative humidity (palay −0.53, corn −0.66) and rise with evapotranspiration (0.47, 0.54), driven by the drier, sunnier Central Luzon plain.",
      "Rainfall is weak against yield (annual −0.30 and −0.43, wet-season near 0), which matches the scatterplot.",
      "Soil values are fixed per province, so their correlations compare provinces, not years.",
    ],
    compare: "The values match exactly. Seaborn draws the annotated heatmap in one call from the matrix. ggplot2 has no heatmap function, so the matrix is reshaped to long form and drawn with geom_tile() and geom_text(): more code, full control over each layer.",
  },
  {
    file: "clustermap_provinces",
    title: "Cluster map",
    note: "Provinces grouped on standardized climate, soil and yield",
    variables: "13 province averages (climate, soil, palay and corn yield), each z-scored so mm and pH weigh the same. Hierarchical clustering, Euclidean distance, Ward linkage, on rows and columns.",
    reading: [
      "Central Luzon plain (Nueva Ecija, Pampanga, Pangasinan, Tarlac): highest yields, pH and CEC, low humidity and soil moisture.",
      "Cool uplands (Bukidnon, Lanao del Sur): lowest temperature and evapotranspiration; Lanao del Sur has the most rain.",
      "Mindanao lowlands and Leyte (Maguindanao, Cotabato, South Cotabato, Sultan Kudarat, Leyte): acidic soil (pH 5.05–5.50) and below-average corn yield.",
      "Mixed lowlands (Isabela, Cagayan, Iloilo, Camarines Sur, Negros Occidental): near average on most variables; Negros Occidental is sandy and wet.",
      "The groups follow landform more than island group. On the columns, yield, pH, CEC and evapotranspiration cluster against humidity, soil moisture and rainfall, the same split as the heatmap.",
    ],
    compare: "Both produced the same tree, since pheatmap's ward.D2 and SciPy's ward are the same method. pheatmap draws the figure in one call but sits outside ggplot2. Seaborn's clustermap() is built in, but the colour bar and long labels needed manual layout code.",
  },
];

const TOOLS = [
  { dir: "r", label: "ggplot2 (R)" },
  { dir: "python", label: "Seaborn (Python)" },
];

const ASPECTS = [
  ["Code structure", "Layers added with +; one grammar for every chart except the cluster map (pheatmap)", "One function per chart type; matplotlib for bands, panels and layout"],
  ["Data shape", "Prefers long data; the correlation matrix had to be reshaped", "Takes wide matrices directly for heatmap and clustermap"],
  ["Defaults", "Minimal theme, grey confidence bands, legend outside the plot", "Grid theme, bands in the series colour, legend inside the plot"],
  ["Customization", "Facets, scales and labels in one chain", "Fine control through matplotlib, at the cost of more lines"],
  ["Lines of chart code", "72, including the pheatmap call", "94, including layout fixes for the cluster map"],
  ["Easier here for", "Faceted trend charts and layered annotations", "Correlation heatmaps and cluster maps in one call"],
];

const FINDINGS = [
  ["Rain alone does not explain yield.", "Wet-season rainfall has no significant linear link to palay (r = 0.03) or corn yield (r = −0.09).", "Scatterplot"],
  ["Yields rose over the decade.", "Mean palay yield went from 3.93 to 4.17 t/ha and corn from 3.77 to 3.93 t/ha between 2015 and 2024.", "Line plot"],
  ["El Niño years coincide with dips.", "2016 was the lowest year for Luzon palay and corn and for Visayas corn, and Luzon corn fell again in 2024.", "Line plot"],
  ["Soil and dryness go with high yield.", "Corn yield correlates with soil pH (0.85) and CEC (0.74), and negatively with humidity (−0.66).", "Heatmap"],
  ["Provinces group by landform.", "The four Central Luzon plain provinces form their own cluster with the highest yields; Bukidnon and Lanao del Sur form a cool upland pair.", "Cluster map"],
];

export default function Itd112Page() {
  return (
    <>
      <div className="page-intro">
        <p className="kicker">ITD112 Stage 2</p>
        <h1>The same four charts in ggplot2 and Seaborn</h1>
        <p className="lede">Static PNGs rendered from the same processed CSVs as the rest of this site, with what each one shows and how the two tools compare.</p>
      </div>
      {CHARTS.map((chart) => (
        <section key={chart.file} aria-labelledby={`${chart.file}-h`}>
          <h2 id={`${chart.file}-h`}>{chart.title}</h2>
          <p><strong>Variables:</strong> {chart.variables}</p>
          <div className="grid-2">
            {TOOLS.map((tool) => (
              <figure key={tool.dir} className="panel">
                <figcaption>{tool.label}</figcaption>
                <a href={`/itd112/${tool.dir}/${chart.file}.png`}>
                  <img src={`/itd112/${tool.dir}/${chart.file}.png`} width={1500} height={975} loading="lazy"
                    alt={`${chart.title} drawn with ${tool.label}: ${chart.note.toLowerCase()}`} />
                </a>
              </figure>
            ))}
          </div>
          <h3>Interpretation</h3>
          <ul>
            {chart.reading.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <h3>R and Python</h3>
          <p>{chart.compare}</p>
        </section>
      ))}
      <section aria-labelledby="compare-h">
        <h2 id="compare-h">Comparing ggplot2 and Seaborn</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways on small screens">
          <table>
            <thead>
              <tr><th scope="col">Aspect</th><th scope="col" className="text">ggplot2 (R)</th><th scope="col" className="text">Seaborn (Python)</th></tr>
            </thead>
            <tbody>
              {ASPECTS.map(([aspect, r, py]) => (
                <tr key={aspect}><td className="text">{aspect}</td><td className="text">{r}</td><td className="text">{py}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Both read the same CSVs and give the same numbers, so the choice comes down to workflow. R took fewer lines overall and was quicker for the line plot; Python was quicker for the heatmap and cluster map.</p>
      </section>
      <section aria-labelledby="findings-h">
        <h2 id="findings-h">Preliminary findings</h2>
        <ol className="findings">
          {FINDINGS.map(([lead, text, chart]) => (
            <li key={lead}><strong>{lead}</strong> {text} ({chart})</li>
          ))}
        </ol>
        <div className="callout">
          <p>These are associations, not causes. One weather point and one soil sample per province cannot separate the effect of irrigation, variety or farm practice.</p>
        </div>
      </section>
    </>
  );
}
