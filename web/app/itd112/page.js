export const metadata = { title: "ITD112 charts" };

const CHARTS = [
  { file: "scatter_rain_yield", title: "Scatterplot", note: "Wet-season rainfall against yield, by island group" },
  { file: "line_yield_trend", title: "Line plot", note: "Mean yield per year with El Niño bands" },
  { file: "heatmap_correlation", title: "Heatmap", note: "Correlation of weather, soil and yield" },
  { file: "clustermap_provinces", title: "Cluster map", note: "Provinces grouped on standardized climate, soil and yield" },
];

const TOOLS = [
  { dir: "r", label: "ggplot2 (R)" },
  { dir: "python", label: "Seaborn (Python)" },
];

export default function Itd112Page() {
  return (
    <>
      <div className="page-intro">
        <p className="kicker">ITD112 Stage 2</p>
        <h1>The same four charts in ggplot2 and Seaborn</h1>
        <p className="lede">Static PNGs rendered from the same processed CSVs as the rest of this site.</p>
      </div>
      {CHARTS.map((chart) => (
        <section key={chart.file} aria-labelledby={`${chart.file}-h`}>
          <h2 id={`${chart.file}-h`}>{chart.title}</h2>
          <p>{chart.note}.</p>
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
        </section>
      ))}
    </>
  );
}
