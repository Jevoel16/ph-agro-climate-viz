"""The four Seaborn charts, written to outputs/python/."""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import pandas as pd  # noqa: E402
import seaborn as sns  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "processed"
OUT = ROOT / "outputs" / "python"

# Shared with the R script and the dashboard
PALAY_GREEN = "#3f7d3a"
GRAIN_GOLD = "#c99a2e"
ISLAND_COLOURS = {"Luzon": "#3f7d3a", "Visayas": "#b5543c", "Mindanao": "#4a6f8a"}
EL_NINO_YEARS = [(2015, 2016), (2019, 2019), (2023, 2024)]
SIZE = (10, 6.5)
DPI = 150

LABELS = {
    "rain_annual_mm": "Annual rainfall", "rain_wet_mm": "Wet-season rainfall", "tmean_c": "Mean temp",
    "tmax_c": "Max temp", "et0_annual_mm": "Ref. evapotranspiration", "radiation_mj": "Solar radiation",
    "rh_pct": "Relative humidity", "soil_moisture": "Soil moisture", "soil_ph": "Soil pH",
    "soil_clay_pct": "Clay", "soil_sand_pct": "Sand", "soil_soc_gkg": "Organic carbon",
    "soil_cec": "CEC", "palay_yield": "Palay yield", "corn_yield": "Corn yield",
}

sns.set_theme(style="whitegrid", context="notebook")


def save(fig, name):
    fig.savefig(OUT / name, dpi=DPI, bbox_inches=None)
    plt.close(fig)


def scatterplot(panel):
    fig, ax = plt.subplots(figsize=SIZE, layout="constrained")
    colours = {"Palay": PALAY_GREEN, "Corn": GRAIN_GOLD}
    sns.scatterplot(data=panel, x="rain_wet_mm", y="yield_t_ha", hue="crop", style="crop",
                    palette=colours, s=55, alpha=0.8, ax=ax)
    for crop, colour in colours.items():
        sns.regplot(data=panel[panel["crop"] == crop], x="rain_wet_mm", y="yield_t_ha",
                    scatter=False, color=colour, ax=ax, line_kws={"linewidth": 2})
    ax.set(title="Wet-season rainfall vs yield, 16 provinces, 2015-2024",
           xlabel="Wet-season rainfall, Jun-Nov (mm)", ylabel="Yield (t/ha)")
    ax.legend(title="Crop")
    save(fig, "scatter_rain_yield.png")


def lineplot(panel):
    fig, axes = plt.subplots(1, 2, figsize=SIZE, layout="constrained", sharex=True)
    for ax, crop in zip(axes, ["Palay", "Corn"]):
        for start, end in EL_NINO_YEARS:
            ax.axvspan(start - 0.5, end + 0.5, color=GRAIN_GOLD, alpha=0.18, linewidth=0)
        sns.lineplot(data=panel[panel["crop"] == crop], x="year", y="yield_t_ha", hue="island_group",
                     hue_order=list(ISLAND_COLOURS), palette=ISLAND_COLOURS, marker="o",
                     errorbar=None, ax=ax, legend=ax is axes[1])
        ax.set(title=crop, xlabel="Year", ylabel="Mean yield (t/ha)")
        ax.set_xticks(range(2015, 2025, 3))
    axes[1].legend(title="Island group")
    fig.suptitle("Mean yield by island group (shaded: El Niño years)")
    save(fig, "line_yield_trend.png")


def heatmap(province_year):
    cols = ["rain_annual_mm", "rain_wet_mm", "tmean_c", "et0_annual_mm", "radiation_mj", "rh_pct",
            "soil_moisture", "soil_ph", "soil_clay_pct", "soil_soc_gkg", "soil_cec", "palay_yield", "corn_yield"]
    corr = province_year[cols].corr().rename(index=LABELS, columns=LABELS)
    fig, ax = plt.subplots(figsize=SIZE, layout="constrained")
    sns.heatmap(corr, cmap="BrBG", vmin=-1, vmax=1, center=0, annot=True, fmt=".2f",
                annot_kws={"size": 7}, linewidths=0.5, cbar_kws={"label": "Pearson r"}, ax=ax)
    ax.tick_params(axis="x", labelrotation=45, labelsize=9)
    ax.tick_params(axis="y", labelsize=9)
    plt.setp(ax.get_xticklabels(), ha="right", rotation_mode="anchor")
    ax.set_title("Correlation of weather, soil and yield (province-years, n = 160)")
    save(fig, "heatmap_correlation.png")


def clustermap(profile_z):
    data = profile_z.set_index("province").rename(columns=LABELS)
    grid = sns.clustermap(data, method="ward", metric="euclidean", cmap="BrBG", center=0, vmin=-2.5, vmax=2.5,
                          figsize=SIZE, dendrogram_ratio=(0.12, 0.12), cbar_pos=(0.02, 0.06, 0.018, 0.25),
                          cbar_kws={"label": "z-score", "orientation": "horizontal"}, linewidths=0.5)
    grid.ax_heatmap.set(xlabel="", ylabel="")
    grid.ax_heatmap.tick_params(axis="x", labelsize=9, labelrotation=45)
    grid.ax_heatmap.tick_params(axis="y", labelsize=9)
    plt.setp(grid.ax_heatmap.get_xticklabels(), ha="right", rotation_mode="anchor")
    # leave room for the title on top and the rotated labels below
    grid.figure.subplots_adjust(top=0.92, bottom=0.2, left=0.02, right=0.86)
    grid.figure.suptitle("Provinces clustered by standardized climate, soil and yield (Ward)", y=0.98)
    # horizontal bar in the empty top-left corner, clear of both dendrograms
    grid.ax_cbar.set_position([0.03, 0.9, 0.08, 0.018])
    grid.ax_cbar.set_xticks([-2, 0, 2])
    grid.ax_cbar.tick_params(labelsize=8)
    grid.ax_cbar.xaxis.set_label_position("top")
    grid.ax_cbar.set_xlabel("z-score", fontsize=9)
    grid.savefig(OUT / "clustermap_provinces.png", dpi=DPI, bbox_inches=None)
    plt.close(grid.figure)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    panel = pd.read_csv(DATA / "crop_panel.csv")
    province_year = pd.read_csv(DATA / "province_year.csv")
    profile_z = pd.read_csv(DATA / "province_profile_z.csv")
    scatterplot(panel)
    lineplot(panel)
    heatmap(province_year)
    clustermap(profile_z)
    print(f"wrote 4 charts to {OUT}")


if __name__ == "__main__":
    main()
