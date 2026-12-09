import NextPage from "../../components/NextPage.js";

export const metadata = { title: "ITD112 charts" };

// Numbers below come from data/processed and match the static dashboard
const CHARTS = [
  {
    file: "scatter_rain_yield",
    title: "Scatterplot",
    note: "wet-season rainfall against yield, by crop",
    shows: "Wet-season rainfall (June–November) on the x-axis against yield in t/ha on the y-axis. One dot per province, crop and year (320 dots), with a straight-line fit for each crop.",
    takeaway: "Rain alone does not explain yield: neither crop has a meaningful straight-line link to wet-season rainfall.",
    points: [
      ["Almost flat lines.", "Palay r = 0.03 (p = 0.71) and corn r = −0.09 (p = 0.27). For corn that is about 0.26 t/ha less per extra 1,000 mm."],
      ["Wide spread.", "At any rainfall level, yields differ far more than the trend line moves. That points to differences between provinces, such as irrigation, soil and variety, more than to rain itself."],
      ["Five high points.", "Nueva Ecija palay, 2020–2024 (5.9–6.3 t/ha). These are real yields from the most irrigated rice province, so they stay in the data."],
    ],
    compare: "Same points and fits. ggplot2 maps colour and shape in one aes() call and draws both fits with one geom_smooth(). Seaborn needs a regplot() per crop, but its bands take the crop colour, so they are easier to tell apart than ggplot2's grey ones.",
  },
  {
    file: "line_yield_trend",
    title: "Line plot",
    note: "mean yield per year with El Niño bands",
    shows: "Year on the x-axis against mean yield in t/ha, one line per island group, with palay and corn in separate panels. Shaded bands mark the El Niño years 2015–16, 2019 and 2023–24.",
    takeaway: "Yields rose slowly over the decade, with dips in some El Niño years.",
    points: [
      ["Slow rise.", "Across the 16 provinces, mean palay yield went from 3.93 t/ha in 2015 to 4.17 in 2024, and corn from 3.77 to 3.93."],
      ["Luzon leads.", "Luzon is highest every year (palay 4.6, corn 5.1 t/ha on average) and gained the most. Visayas corn is lowest (2.5 t/ha), and Visayas palay stayed flat near 3.7."],
      ["El Niño dips.", "2016 was the low point for Luzon palay (4.35), Luzon corn (4.76) and Visayas corn (2.31). Luzon corn fell again from 5.31 in 2023 to 5.05 in 2024. The 2019 event left no clear mark."],
      ["Not proof.", "The dips line up with drought years, but the chart cannot show that the drought caused them."],
    ],
    compare: "ggplot2 needs the means computed first (aggregate()) and the El Niño bands as a data frame for geom_rect(); facet_wrap() then splits the crops in one line. Seaborn averages inside lineplot(), but the panels and bands need a matplotlib loop with axvspan().",
  },
  {
    file: "heatmap_correlation",
    title: "Heatmap",
    note: "correlation of weather, soil and yield",
    shows: "Pearson correlation between 13 weather, soil and yield variables over the 160 province-years. The colour scale is fixed from brown (−1) through white (0) to teal (1), so white means no relationship.",
    takeaway: "Soil and dry, sunny conditions go with high yield. Rainfall barely does.",
    points: [
      ["Soil.", "Corn yield follows soil pH (r = 0.85) and CEC (0.74) closely. Palay follows pH more weakly (0.56)."],
      ["Dryness.", "Both yields fall with relative humidity (palay −0.53, corn −0.66) and rise with evapotranspiration (0.47, 0.54). The drier, sunnier Central Luzon plain drives this."],
      ["Rainfall.", "Weak against yield: annual rain −0.30 for palay and −0.43 for corn, wet-season rain near 0. This matches the scatterplot."],
      ["A caution.", "Soil values are fixed per province, so their correlations compare provinces, not years."],
    ],
    compare: "The values match exactly. Seaborn draws the annotated heatmap in one call from the matrix. ggplot2 has no heatmap function, so the matrix is reshaped to long form and drawn with geom_tile() and geom_text(): more code, full control over each layer.",
  },
  {
    file: "clustermap_provinces",
    title: "Cluster map",
    note: "provinces grouped on standardized climate, soil and yield",
    shows: "13 province averages (climate, soil, palay and corn yield), each z-scored so millimetres and pH weigh the same. Rows and columns are grouped by hierarchical clustering (Euclidean distance, Ward linkage).",
    takeaway: "The provinces fall into four groups that follow landform more than island group.",
    points: [
      ["Central Luzon plain.", "Nueva Ecija, Pampanga, Pangasinan and Tarlac: highest yields, pH and CEC, low humidity and soil moisture."],
      ["Cool uplands.", "Bukidnon and Lanao del Sur: lowest temperature and evapotranspiration. Lanao del Sur has the most rain."],
      ["Mindanao lowlands and Leyte.", "Maguindanao, Cotabato, South Cotabato, Sultan Kudarat and Leyte: acidic soil (pH 5.05–5.50) and below-average corn yield."],
      ["Mixed lowlands.", "Isabela, Cagayan, Iloilo, Camarines Sur and Negros Occidental: near average on most variables. Negros Occidental is sandy and wet."],
      ["Columns.", "Yield, pH, CEC and evapotranspiration cluster against humidity, soil moisture and rainfall, the same split as the heatmap."],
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
  ["Rain alone does not explain yield.", "Wet-season rainfall has no significant linear link to palay (r = 0.03) or corn yield (r = −0.09).", "scatter_rain_yield"],
  ["Yields rose over the decade.", "Mean palay yield went from 3.93 to 4.17 t/ha and corn from 3.77 to 3.93 t/ha between 2015 and 2024.", "line_yield_trend"],
  ["El Niño years coincide with dips.", "2016 was the lowest year for Luzon palay and corn and for Visayas corn, and Luzon corn fell again in 2024.", "line_yield_trend"],
  ["Soil and dryness go with high yield.", "Corn yield correlates with soil pH (0.85) and CEC (0.74), and negatively with humidity (−0.66).", "heatmap_correlation"],
  ["Provinces group by landform.", "The four Central Luzon plain provinces form their own cluster with the highest yields; Bukidnon and Lanao del Sur form a cool upland pair.", "clustermap_provinces"],
];

const TITLES = Object.fromEntries(CHARTS.map((chart) => [chart.file, chart.title]));

const CONTENTS = [
  ...CHARTS.map((chart) => [chart.file, chart.title]),
  ["compare", "ggplot2 vs Seaborn"],
  ["findings", "Findings"],
];

export default function Itd112Page() {
  return (
    <>
      <div className="page-intro">
        <p className="kicker">ITD112 Stage 2</p>
        <h1>The same four charts in ggplot2 and Seaborn</h1>
        <p className="lede">
          Each chart is drawn twice from the same CSVs, once in R and once in Python. Every section below follows the
          same order: what the chart shows, the two versions side by side, what we see in it, and how the two tools
          compared. Click a chart to open it full size.
        </p>
      </div>
      <nav className="toc" aria-label="On this page">
        <ol>
          {CONTENTS.map(([id, label], i) => (
            <li key={id}><a href={`#${id}`}><span className="num">{i + 1}</span>{label}</a></li>
          ))}
        </ol>
      </nav>
      {CHARTS.map((chart, i) => (
        <section key={chart.file} id={chart.file} aria-labelledby={`${chart.file}-h`}>
          <p className="section-label">Chart {i + 1} of {CHARTS.length}</p>
          <h2 id={`${chart.file}-h`}>{chart.title}: {chart.note}</h2>
          <h3>What it shows</h3>
          <p>{chart.shows}</p>
          <div className="grid-2">
            {TOOLS.map((tool) => (
              <figure key={tool.dir} className="panel">
                <figcaption>{tool.label}</figcaption>
                <a href={`/itd112/${tool.dir}/${chart.file}.png`}>
                  <img src={`/itd112/${tool.dir}/${chart.file}.png`} width={1500} height={975} loading="lazy"
                    alt={`${chart.title} drawn with ${tool.label}: ${chart.note}`} />
                </a>
              </figure>
            ))}
          </div>
          <h3>What we see</h3>
          <p className="takeaway">{chart.takeaway}</p>
          <ul className="points">
            {chart.points.map(([lead, text]) => <li key={lead}><strong>{lead}</strong> {text}</li>)}
          </ul>
          <div className="tool-note">
            <h3>ggplot2 vs Seaborn</h3>
            <p>{chart.compare}</p>
          </div>
        </section>
      ))}
      <section id="compare" aria-labelledby="compare-h">
        <h2 id="compare-h">Comparing ggplot2 and Seaborn</h2>
        <p>
          Both read the same CSVs and give the same numbers, so the choice comes down to workflow. R took fewer lines
          overall and was quicker for the line plot; Python was quicker for the heatmap and cluster map.
        </p>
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
      </section>
      <section id="findings" aria-labelledby="findings-h">
        <h2 id="findings-h">Preliminary findings</h2>
        <p>What the four charts say together, with a link back to the chart behind each one.</p>
        <ol className="findings">
          {FINDINGS.map(([lead, text, file]) => (
            <li key={lead}><strong>{lead}</strong> {text} <a href={`#${file}`}>See the {TITLES[file].toLowerCase()}</a></li>
          ))}
        </ol>
        <div className="callout">
          <p>These are associations, not causes. One weather point and one soil sample per province cannot separate the effect of irrigation, variety or farm practice.</p>
        </div>
      </section>
      <NextPage from="/itd112" />
    </>
  );
}
