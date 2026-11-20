"""Clean and merge the raw CSVs into the processed files both R and Python read."""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed"

WET_MONTHS = range(6, 12)  # June to November, the main wet-season cropping window
SOIL_DEPTH_CM = {"0-5cm": 5, "5-15cm": 10, "15-30cm": 15}
PROFILE_COLUMNS = [
    "rain_annual_mm", "tmean_c", "et0_annual_mm", "radiation_mj", "rh_pct", "soil_moisture",
    "soil_ph", "soil_clay_pct", "soil_sand_pct", "soil_soc_gkg", "soil_cec", "palay_yield", "corn_yield",
]


def clean_psa(raw, provinces):
    """Province-level palay/corn rows for the study provinces, with yield in t/ha."""
    df = raw[raw["geolocation"].str.startswith("....")].copy()
    # strip the indent dots and PSA footnote markers like " a/"
    df["psa_name"] = df["geolocation"].str.lstrip(".").str.replace(r"\s*[a-z]/$", "", regex=True).str.strip()
    # Maguindanao was split in 2022; PSA lists the old province under "del Sur" until 2023
    df["psa_name"] = df["psa_name"].replace({"Maguindanao del Norte": "Maguindanao", "Maguindanao del Sur": "Maguindanao"})
    df = df.merge(provinces[["province", "psa_name"]], on="psa_name")

    keys = ["province", "crop", "year", "measure"]
    df = df.groupby(keys, as_index=False)["value"].sum(min_count=1)
    wide = df.pivot_table(index=["province", "crop", "year"], columns="measure", values="value").reset_index()
    wide.columns.name = None
    wide["yield_t_ha"] = add_yield(wide["production_t"], wide["area_ha"])
    return wide


def add_yield(production, area):
    return (production / area.where(area > 0)).round(3)


def convert_soil(raw):
    """SoilGrids mapped integers to conventional units, plus a 0-30 cm depth-weighted mean."""
    df = raw.copy()
    df["value"] = df["mapped_value"] / df["d_factor"]
    df["thickness"] = df["depth"].map(SOIL_DEPTH_CM)
    df["weighted"] = df["value"] * df["thickness"]
    grouped = df.groupby(["province", "property"])
    # min_count keeps a fully missing point as NaN instead of 0
    mean_0_30 = (grouped["weighted"].sum(min_count=1) / grouped["thickness"].sum()).round(2)
    wide = mean_0_30.unstack("property").reset_index()
    wide.columns.name = None
    # SoilGrids reports clay/sand/silt in %, soc and nitrogen in g/kg, cec in cmol(c)/kg, bdod in kg/dm3
    return wide.rename(columns={
        "phh2o": "soil_ph", "clay": "soil_clay_pct", "sand": "soil_sand_pct", "silt": "soil_silt_pct",
        "soc": "soil_soc_gkg", "nitrogen": "soil_n_gkg", "cec": "soil_cec", "bdod": "soil_bdod",
    })


def monthly_weather(daily):
    df = daily.copy()
    date = pd.to_datetime(df["date"])
    df["year"], df["month"] = date.dt.year, date.dt.month
    return df.groupby(["province", "year", "month"], as_index=False).agg(
        rain_mm=("precipitation_sum", "sum"),
        tmean_c=("temperature_2m_mean", "mean"),
        tmax_c=("temperature_2m_max", "mean"),
        tmin_c=("temperature_2m_min", "mean"),
        et0_mm=("et0_fao_evapotranspiration", "sum"),
        radiation_mj=("shortwave_radiation_sum", "mean"),
        rh_pct=("relative_humidity_2m_mean", "mean"),
        soil_moisture=("soil_moisture_0_to_7cm_mean", "mean"),
    ).round(3)


def annual_weather(monthly):
    wet = monthly[monthly["month"].isin(WET_MONTHS)]
    wet_rain = wet.groupby(["province", "year"])["rain_mm"].sum().rename("rain_wet_mm")
    annual = monthly.groupby(["province", "year"]).agg(
        rain_annual_mm=("rain_mm", "sum"),
        tmean_c=("tmean_c", "mean"),
        tmax_c=("tmax_c", "mean"),
        et0_annual_mm=("et0_mm", "sum"),
        radiation_mj=("radiation_mj", "mean"),
        rh_pct=("rh_pct", "mean"),
        soil_moisture=("soil_moisture", "mean"),
    )
    return annual.join(wet_rain).reset_index().round(3)


def flag_iqr_outliers(series):
    q1, q3 = series.quantile([0.25, 0.75])
    spread = q3 - q1
    return (series < q1 - 1.5 * spread) | (series > q3 + 1.5 * spread)


def zscore(df, columns):
    z = df[columns].apply(lambda c: (c - c.mean()) / c.std())
    return z.round(3)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    provinces = pd.read_csv(ROOT / "data" / "provinces.csv")
    daily = pd.read_csv(RAW / "openmeteo_daily.csv")
    soil_raw = pd.read_csv(RAW / "soilgrids.csv")
    psa_raw = pd.read_csv(RAW / "psa_palay_corn.csv")

    print(f"daily weather rows: {len(daily)}, missing values: {int(daily.isna().sum().sum())}")
    dupes = daily.duplicated(["province", "date"]).sum()
    daily = daily.drop_duplicates(["province", "date"])
    print(f"daily weather duplicates removed: {dupes}")
    print(f"soil rows: {len(soil_raw)}, missing values: {int(soil_raw['mapped_value'].isna().sum())}")

    crops = clean_psa(psa_raw, provinces)
    crops = crops.drop_duplicates(["province", "crop", "year"])
    print(f"crop rows: {len(crops)}, missing yield: {int(crops['yield_t_ha'].isna().sum())}")
    crops["yield_outlier"] = crops.groupby("crop")["yield_t_ha"].transform(flag_iqr_outliers)
    print(f"yield outliers flagged (IQR, kept): {int(crops['yield_outlier'].sum())}")

    monthly = monthly_weather(daily)
    annual = annual_weather(monthly)
    soil = convert_soil(soil_raw)
    info = provinces[["province", "region", "island_group"]]

    crop_panel = crops.merge(annual, on=["province", "year"]).merge(soil, on="province").merge(info, on="province")
    yields = crops.pivot_table(index=["province", "year"], columns="crop", values="yield_t_ha")
    yields = yields.rename(columns={"Palay": "palay_yield", "Corn": "corn_yield"}).reset_index()
    province_year = annual.merge(yields, on=["province", "year"]).merge(soil, on="province").merge(info, on="province")

    profile = province_year.groupby("province")[PROFILE_COLUMNS].mean()
    profile_z = zscore(profile, PROFILE_COLUMNS).reset_index()

    summary_cols = ["rain_annual_mm", "rain_wet_mm", "tmean_c", "tmax_c", "et0_annual_mm", "radiation_mj",
                    "rh_pct", "soil_moisture", "palay_yield", "corn_yield", "soil_ph", "soil_clay_pct",
                    "soil_soc_gkg", "soil_cec"]
    summary = province_year[summary_cols].describe().T.round(2).reset_index(names="variable")

    monthly.merge(info, on="province").to_csv(OUT / "monthly_weather.csv", index=False)
    crop_panel.to_csv(OUT / "crop_panel.csv", index=False)
    province_year.to_csv(OUT / "province_year.csv", index=False)
    profile_z.to_csv(OUT / "province_profile_z.csv", index=False)
    summary.to_csv(OUT / "eda_summary.csv", index=False)
    print(f"written: monthly {len(monthly)}, crop_panel {len(crop_panel)}, province_year {len(province_year)}, "
          f"profile {len(profile_z)}")


if __name__ == "__main__":
    main()
