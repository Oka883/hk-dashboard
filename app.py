# app.py - 港股戰術儀表板 Flask 後端
# 部署平台: Render / Railway / Fly.io (免費)
# 端點:
#   GET  /           -> dashboard.html
#   GET  /data.js    -> data.js (no-cache)
#   POST /api/update -> Yahoo Finance 實時數據 (JSON)

import os, math, logging
from flask import Flask, send_from_directory, jsonify, request
from flask_cors import CORS
import requests
from datetime import datetime, timezone, timedelta

app = Flask(__name__, static_folder="static")
CORS(app)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
log = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HKT = timezone(timedelta(hours=8))

# ── Yahoo Finance ──────────────────────────────────────────
def yf_quote(symbol: str, range_: str = "1mo") -> dict:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}"
    params = {"interval": "1d", "range": range_}
    headers = {"User-Agent": "Mozilla/5.0"}
    try:
        r = requests.get(url, params=params, headers=headers, timeout=12)
        r.raise_for_status()
        result = r.json()["chart"]["result"][0]
        meta   = result["meta"]
        closes = [c for c in result["indicators"]["quote"][0]["close"] if c is not None]
        return {
            "ok":    True,
            "px":    round(meta["regularMarketPrice"], 3),
            "prev":  round(meta.get("chartPreviousClose", 0), 3),
            "cls":   closes,
        }
    except Exception as e:
        log.warning(f"YF {symbol}: {e}")
        return {"ok": False, "px": 0, "cls": [], "err": str(e)}

# ── 技術指標 ───────────────────────────────────────────────
def rsi(prices, n=14):
    if len(prices) < n + 1:
        return 50.0
    g = l = 0.0
    for i in range(len(prices) - n, len(prices)):
        d = prices[i] - prices[i-1]
        if d > 0: g += d
        else:     l += abs(d)
    ag, al = g/n, l/n
    return round(100 - 100 / (1 + ag/al), 1) if al else 100.0

def sma(prices, n):
    n = min(n, len(prices))
    return round(sum(prices[-n:]) / n, 0) if n else 0

def bollinger(prices, n=20):
    if len(prices) < n:
        return None
    mid = sum(prices[-n:]) / n
    sd  = math.sqrt(sum((p - mid)**2 for p in prices[-n:]) / (n-1))
    return {
        "upper": round(mid + 2*sd, 0),
        "mid":   round(mid, 0),
        "lower": round(mid - 2*sd, 0),
        "bw":    round(4*sd/mid*100, 1),
    }

def mtd(prices):
    if len(prices) < 2: return 0.0
    return round((prices[-1] - prices[0]) / prices[0] * 100, 1)

def vol20d(prices):
    if len(prices) < 21: return 0.0
    rets = [math.log(prices[i]/prices[i-1]) for i in range(len(prices)-20, len(prices)) if prices[i-1] > 0]
    if len(rets) < 2: return 0.0
    mean = sum(rets) / len(rets)
    sd   = math.sqrt(sum((r-mean)**2 for r in rets) / (len(rets)-1))
    return round(sd * math.sqrt(252) * 100, 1)

# ── 個股定義 ───────────────────────────────────────────────
STOCKS = [
    {"code":"00700","sym":"0700.HK","name":"騰訊控股",    "w":8.0, "t":74,"f":68,"fl":78,"m":70,"cp":73,"sec":"科技"},
    {"code":"09988","sym":"9988.HK","name":"阿里巴巴-SW", "w":7.5, "t":62,"f":55,"fl":42,"m":50,"cp":54,"sec":"科技"},
    {"code":"03690","sym":"3690.HK","name":"美團-W",      "w":6.8, "t":68,"f":50,"fl":38,"m":45,"cp":54,"sec":"科技"},
    {"code":"01299","sym":"1299.HK","name":"友邦保險",    "w":6.5, "t":55,"f":72,"fl":55,"m":68,"cp":61,"sec":"金融"},
    {"code":"00005","sym":"0005.HK","name":"匯豐控股",    "w":6.2, "t":72,"f":78,"fl":58,"m":75,"cp":71,"sec":"金融"},
    {"code":"00939","sym":"0939.HK","name":"建設銀行",    "w":5.8, "t":65,"f":82,"fl":82,"m":85,"cp":76,"sec":"內銀"},
    {"code":"01398","sym":"1398.HK","name":"工商銀行",    "w":5.5, "t":68,"f":80,"fl":80,"m":85,"cp":77,"sec":"內銀"},
    {"code":"00941","sym":"0941.HK","name":"中國移動",    "w":5.0, "t":62,"f":78,"fl":74,"m":80,"cp":72,"sec":"電訊"},
    {"code":"00388","sym":"0388.HK","name":"港交所",      "w":4.8, "t":65,"f":62,"fl":55,"m":60,"cp":61,"sec":"金融"},
    {"code":"01211","sym":"1211.HK","name":"比亞迪股份",  "w":4.5, "t":78,"f":65,"fl":72,"m":62,"cp":71,"sec":"汽車"},
    {"code":"01810","sym":"1810.HK","name":"小米集團-W",  "w":4.2, "t":80,"f":60,"fl":75,"m":58,"cp":71,"sec":"科技"},
    {"code":"00883","sym":"0883.HK","name":"中海油",      "w":3.8, "t":74,"f":76,"fl":68,"m":80,"cp":75,"sec":"能源"},
    {"code":"02318","sym":"2318.HK","name":"中國平安",    "w":3.5, "t":58,"f":70,"fl":62,"m":68,"cp":64,"sec":"保險"},
    {"code":"03968","sym":"3968.HK","name":"招商銀行",    "w":3.2, "t":68,"f":78,"fl":74,"m":75,"cp":73,"sec":"內銀"},
    {"code":"00992","sym":"0992.HK","name":"聯想集團",    "w":2.8, "t":38,"f":48,"fl":30,"m":38,"cp":38,"sec":"科技"},
    {"code":"02020","sym":"2020.HK","name":"安踏體育",    "w":2.5, "t":62,"f":58,"fl":50,"m":50,"cp":56,"sec":"消費"},
]

# ── 路由 ───────────────────────────────────────────────────
@app.route("/")
def index():
    return send_from_directory(BASE_DIR, "dashboard.html")

@app.route("/data.js")
def datajs():
    resp = send_from_directory(BASE_DIR, "data.js")
    resp.headers["Cache-Control"] = "no-store, no-cache"
    return resp

@app.route("/api/update", methods=["POST", "GET"])
def api_update():
    log.info(">>> /api/update called")
    try:
        # 拉取指數
        hsi_d = yf_quote("^HSI",  "3mo")
        spx_d = yf_quote("^GSPC", "1mo")
        vix_d = yf_quote("^VIX",  "1mo")
        tnx_d = yf_quote("^TNX",  "1mo")

        # 拉取個股
        stk_data = {}
        for s in STOCKS:
            stk_data[s["code"]] = yf_quote(s["sym"], "1mo")

        # HSI 技術指標
        hc  = hsi_d["cls"]
        bb  = bollinger(hc, 20)
        atr_val = 0
        if len(hc) >= 14:
            diffs = [abs(hc[i]-hc[i-1]) for i in range(len(hc)-14, len(hc))]
            atr_val = round(sum(diffs)/len(diffs), 0)

        # 個股陣列
        stk_arr = []
        for s in STOCKS:
            d   = stk_data[s["code"]]
            stk_arr.append({
                "code": s["code"], "name": s["name"],
                "px":   d["px"] if d["ok"] else 0,
                "chgMTD": mtd(d["cls"]) if d["ok"] and len(d["cls"]) > 1 else 0,
                "tech": s["t"], "factor": s["f"], "flow": s["fl"],
                "macroFit": s["m"], "composite": s["cp"],
                "sector": s["sec"], "weight": s["w"], "ok": d["ok"],
            })

        now_hkt = datetime.now(HKT).strftime("%Y-%m-%d %H:%M")
        payload = {
            "ok": True,
            "updatedAt": f"{now_hkt} HKT",
            "hsi": {
                "price":   hsi_d["px"],
                "rsi14":   rsi(hc, 14),
                "ma20":    sma(hc, 20),
                "ma50":    sma(hc, 50),
                "ma100":   sma(hc, min(100, len(hc))),
                "ma200":   sma(hc, min(120, len(hc))),
                "bbUpper": bb["upper"] if bb else 0,
                "bbMid":   bb["mid"]   if bb else 0,
                "bbLower": bb["lower"] if bb else 0,
                "bbWidth": bb["bw"]    if bb else 0,
                "atr":     atr_val,
                "vol20d":  vol20d(hc),
            },
            "spx":    {"price": spx_d["px"], "mtd": mtd(spx_d["cls"]) if spx_d["ok"] else 0},
            "vix":    {"price": vix_d["px"]},
            "tnx":    {"price": tnx_d["px"]},
            "stocks": stk_arr,
        }
        log.info(f">>> Done. HSI={hsi_d['px']} SPX={spx_d['px']} VIX={vix_d['px']}")
        return jsonify(payload)

    except Exception as e:
        log.error(f">>> Error: {e}")
        return jsonify({"ok": False, "error": str(e)}), 500

@app.route("/health")
def health():
    return jsonify({"status": "ok", "time": datetime.now(HKT).strftime("%Y-%m-%d %H:%M HKT")})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8765))
    app.run(host="0.0.0.0", port=port, debug=False)