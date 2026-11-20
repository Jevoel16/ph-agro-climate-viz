"""Fetch the raw data once and save it as CSV in data/raw/.

Usage: python scripts/fetch_data.py [psa|weather|soil|all]
"""
import io
import sys
import time
from pathlib import Path

import pandas as pd
import requests

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
PROVINCES = pd.read_csv(ROOT / "data" / "provinces.csv")

START, END = "2015-01-01", "2024-12-31"
YEARS = range(2015, 2025)

PSA_BASE = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2E/CS/"
PSA_TABLES = {"production_t": "0012E4EVCP0.px", "area_ha": "0022E4EAHC0.px"}

WEATHER_URL = "https://archive-api.open-meteo.com/v1/archive"
WEATHER_VARS = [
    "temperature_2m_mean",
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_sum",
    "et0_fao_evapotranspiration",
    "shortwave_radiation_sum",
    "relative_humidity_2m_mean",
    "soil_moisture_0_to_7cm_mean",
]

SOIL_URL = "https://rest.isric.org/soilgrids/v2.0/properties/query"
SOIL_PROPS = ["phh2o", "clay", "sand", "silt", "soc", "nitrogen", "cec", "bdod"]
SOIL_DEPTHS = ["0-5cm", "5-15cm", "15-30cm"]


def get_json(method, url, timeout=120, **kwargs):
    for attempt in range(4):
        try:
            r = requests.request(method, url, timeout=timeout, **kwargs)
        except (requests.ConnectionError, requests.Timeout):
            if attempt == 3:
                raise
            time.sleep(15 * (attempt + 1))
            continue
        if r.status_code == 429 or r.status_code >= 500:
            # Open-Meteo's limit is per minute, so wait out the window
            time.sleep(65)
            continue
        r.raise_for_status()
        return r
    r.raise_for_status()
    return r


def psa_codes(table):
    meta = get_json("GET", PSA_BASE + table).json()
    return {v["code"]: dict(zip(v["valueTexts"], v["values"])) for v in meta["variables"]}


def fetch_psa():
    frames = []
    for measure, table in PSA_TABLES.items():
        codes = psa_codes(table)
        query = {
            "query": [
                {"code": "Ecosystem/Croptype", "selection": {"filter": "item", "values": [codes["Ecosystem/Croptype"][c] for c in ("Palay", "Corn")]}},
                {"code": "Year", "selection": {"filter": "item", "values": [codes["Year"][str(y)] for y in YEARS]}},
                {"code": "Period", "selection": {"filter": "item", "values": [codes["Period"]["Annual"]]}},
            ],
            "response": {"format": "csv"},
        }
        r = get_json("POST", PSA_BASE + table, json=query)
        r.encoding = "utf-8"
        wide = pd.read_csv(io.StringIO(r.text), na_values=[".", "..", "...", "-"])
        long = wide.melt(id_vars=["Ecosystem/Croptype", "Geolocation"], var_name="year", value_name="value")
        long["measure"] = measure
        frames.append(long)
        time.sleep(2)

    df = pd.concat(frames)
    df = df.rename(columns={"Ecosystem/Croptype": "crop", "Geolocation": "geolocation"})
    df["year"] = df["year"].str.slice(0, 4).astype(int)
    out = df[["geolocation", "crop", "year", "measure", "value"]]
    out.to_csv(RAW / "psa_palay_corn.csv", index=False)
    print(f"psa: {len(out)} rows")


def fetch_weather():
    out_path = RAW / "openmeteo_daily.csv"
    # resume: the hourly quota can run out partway, so keep provinces already saved
    done = pd.read_csv(out_path) if out_path.exists() else pd.DataFrame()
    frames = [done] if len(done) else []
    finished = set(done["province"]) if len(done) else set()
    for p in PROVINCES.itertuples():
        if p.province in finished:
            continue
        params = {
            "latitude": p.lat,
            "longitude": p.lon,
            "start_date": START,
            "end_date": END,
            "daily": ",".join(WEATHER_VARS),
            "timezone": "Asia/Manila",
        }
        data = get_json("GET", WEATHER_URL, params=params).json()
        df = pd.DataFrame(data["daily"]).rename(columns={"time": "date"})
        df.insert(0, "province", p.province)
        frames.append(df)
        pd.concat(frames).to_csv(out_path, index=False)
        print(f"weather: {p.province} {len(df)} days")
        # a 10-year, 8-variable request counts as ~200 calls toward the 600/minute limit
        time.sleep(25)
    print(f"weather: {sum(len(f) for f in frames)} rows")


def fetch_soil():
    out_path = RAW / "soilgrids.csv"
    done = pd.read_csv(out_path) if out_path.exists() else pd.DataFrame()
    rows = done.to_dict("records")
    finished = set(done["province"]) if len(done) else set()
    for p in PROVINCES.itertuples():
        if p.province in finished:
            continue
        params = [("lon", p.lon), ("lat", p.lat), ("value", "mean")]
        params += [("property", prop) for prop in SOIL_PROPS]
        params += [("depth", d) for d in SOIL_DEPTHS]
        # SoilGrids is slow; a full point query can take minutes
        data = get_json("GET", SOIL_URL, timeout=600, params=params).json()
        for layer in data["properties"]["layers"]:
            for depth in layer["depths"]:
                rows.append({
                    "province": p.province,
                    "property": layer["name"],
                    "depth": depth["label"],
                    "mapped_value": depth["values"]["mean"],
                    "d_factor": layer["unit_measure"]["d_factor"],
                    "target_unit": layer["unit_measure"]["target_units"],
                })
        pd.DataFrame(rows).to_csv(out_path, index=False)
        print(f"soil: {p.province}")
        # SoilGrids allows about 5 requests a minute
        time.sleep(13)
    print(f"soil: {len(rows)} rows")


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    steps = {"psa": fetch_psa, "weather": fetch_weather, "soil": fetch_soil}
    for name, step in steps.items():
        if which in (name, "all"):
            step()
