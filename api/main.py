"""Read-only API over the cached results in api/data. Nothing here trains or runs a model."""
import json
import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

DATA = Path(__file__).resolve().parent / "data"
CROPS = ("Palay", "Corn")


def load(name):
    path = DATA / name
    if not path.exists():
        raise RuntimeError(f"Missing {path}. Run python ml/train.py first.")
    return json.loads(path.read_text(encoding="utf-8"))


# Loaded once at startup so a missing file fails fast instead of on the first request
EXPLORER = load("explorer.json")
MODEL = load("model.json")
WHATIF = load("whatif.json")
RUN = load("run.json")
PROVINCES = {p["province"] for p in EXPLORER["provinces"]}


class NotFound(Exception):
    pass


class Invalid(Exception):
    pass


def check_province(province):
    if province not in PROVINCES:
        raise NotFound(f"No province named {province!r}.")


def check_crop(crop):
    if crop not in CROPS:
        raise Invalid(f"Crop must be one of {', '.join(CROPS)}.")


def panel_rows(province=None, crop=None):
    if province is not None:
        check_province(province)
    if crop is not None:
        check_crop(crop)
    return [r for r in EXPLORER["panel"]
            if (province is None or r["province"] == province) and (crop is None or r["crop"] == crop)]


def monthly_rows(province):
    check_province(province)
    return [r for r in EXPLORER["monthly"] if r["province"] == province]


def whatif_cell(province, crop, rain_pct, temp_delta):
    check_province(province)
    check_crop(crop)
    if rain_pct not in WHATIF["rain_steps"]:
        raise Invalid(f"rain_pct must be one of {WHATIF['rain_steps']}.")
    if temp_delta not in WHATIF["temp_steps"]:
        raise Invalid(f"temp_delta must be one of {WHATIF['temp_steps']}.")
    cell = WHATIF["cells"][f"{province}|{crop}"]
    grid = cell["grid"]
    predicted = grid[WHATIF["rain_steps"].index(rain_pct)][WHATIF["temp_steps"].index(temp_delta)]
    unchanged = grid[WHATIF["rain_steps"].index(0)][WHATIF["temp_steps"].index(0.0)]
    return {
        "province": province, "crop": crop, "rain_pct": rain_pct, "temp_delta": temp_delta,
        "predicted": predicted, "unchanged": unchanged, "change": round(predicted - unchanged, 3),
        "actual_mean": cell["actual_mean"], "base_rain_mm": cell["base_rain_mm"],
        "base_tmean_c": cell["base_tmean_c"], "model": MODEL["crops"][crop]["best"],
    }


def error(status, code, message):
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message}})


def cors_settings(env):
    return {
        "allow_origins": env.get("ALLOWED_ORIGINS", "http://localhost:4112").split(","),
        # Vercel preview URLs change per deploy, so they're matched by pattern
        "allow_origin_regex": env.get("ALLOWED_ORIGIN_REGEX") or None,
    }


app = FastAPI(title="Agro-climate yield API")
app.add_middleware(CORSMiddleware, allow_methods=["GET"], **cors_settings(os.environ))


@app.exception_handler(NotFound)
async def not_found(_request: Request, exc: NotFound):
    return error(404, "not_found", str(exc))


@app.exception_handler(Invalid)
async def invalid(_request: Request, exc: Invalid):
    return error(422, "invalid", str(exc))


@app.exception_handler(RequestValidationError)
async def bad_params(_request: Request, exc: RequestValidationError):
    first = exc.errors()[0]
    return error(422, "invalid", f"{'.'.join(str(p) for p in first['loc'][1:])}: {first['msg']}")


@app.exception_handler(HTTPException)
async def http_error(_request: Request, exc: HTTPException):
    return error(exc.status_code, "not_found" if exc.status_code == 404 else "error", str(exc.detail))


@app.get("/health")
def health():
    return {"status": "ok", "trained": RUN["trained"]}


@app.get("/run")
def run():
    return RUN


@app.get("/provinces")
def provinces():
    return EXPLORER["provinces"]


@app.get("/panel")
def panel(province: str | None = None, crop: str | None = None):
    return panel_rows(province, crop)


@app.get("/monthly")
def monthly(province: str):
    return monthly_rows(province)


@app.get("/correlation")
def correlation():
    return EXPLORER["correlation"]


@app.get("/model")
def model():
    return MODEL


@app.get("/whatif/grid")
def whatif_grid():
    return {"rain_steps": WHATIF["rain_steps"], "temp_steps": WHATIF["temp_steps"]}


@app.get("/whatif")
def whatif(province: str, crop: str, rain_pct: int = 0, temp_delta: float = 0.0):
    return whatif_cell(province, crop, rain_pct, temp_delta)
