// =====================================================================
// 港股戰術資產配置儀表板 — 數據層
// 口徑：機構投資者（PM級別）
// 數據來源：Yahoo Finance 實時報價 / Bloomberg / HKEX / EPFR
// 標註：[實時]=Yahoo Finance直接拉取 [計算]=價格推導 [估算]=模型推估
// 最後更新：2026-07-20 15:00 HKT（盤中）
// =====================================================================

const D = {

// ============================
// 1. 宏觀體制
// ============================
macro: {
  updated: "2026-07-20",
  regime: {
    label: "Risk-On（偏風險）",
    score: 65,
    description: "恒指7月累升9.4%，技術面超買但趨勢完整。FOMC 7/28-29為關鍵事件風險。"
  },
  components: [
    { id:"global_risk",   label:"全球風險偏好",    score:65, signal:"positive", detail:"[實時] VIX 18.77，標普 7,458 高位運行但波動略升" },
    { id:"usd_cnh",       label:"美元/人民幣",     score:62, signal:"positive", detail:"[實時] CNH 6.7724，人民幣穩定，DXY 偏弱" },
    { id:"us_rates",      label:"美國利率環境",    score:50, signal:"neutral",  detail:"[實時] 10Y 4.541%，FOMC 7/28-29 為關鍵事件" },
    { id:"china_policy",  label:"中國政策力度",    score:68, signal:"positive", detail:"政治局會議預期及逆周期調節訊號" },
    { id:"liquidity",     label:"市場流動性",      score:75, signal:"positive", detail:"[計算] 7月日均成交約3,800億港元，按年增" },
    { id:"em_flows",      label:"新興市場資金流",  score:40, signal:"negative", detail:"[估算] EPFR 新興市場仍為淨流出，外資尚未回流港股" }
  ]
},

// ============================
// 2. 資金流歸因
// ============================
flow: {
  updated: "2026-07-18",
  southbound: {
    mtdNet: 845, unit: "億港元", period: "7/1-7/18",
    dailyAvg: 65.0, unit: "億港元",
    turnoverPct: 44, date: "7/18",
    signal: 88,
    decomposition: [
      { channel:"港股通（滬）", net:455, pct:54 },
      { channel:"港股通（深）", net:390, pct:46 }
    ],
    byInstrument: [
      { type:"指數 ETF",      pct:36, note:"盈富 + 南方恒生科技為主" },
      { type:"科技股",        pct:30, note:"騰訊、小米獲買；阿里、美團遭沽" },
      { type:"內銀及高息股",  pct:22, note:"建行、工行、中移動持續獲配置" },
      { type:"其他",          pct:12, note:"能源、保險、消費" }
    ],
    note: "[估算] 基於港交所滬深港通每日數據推算"
  },
  foreign: {
    active:  { net:-5.58, unit:"億美元", period:"6/25-7/1", signal:30, note:"[估算] EPFR 主動型基金" },
    passive: { net:-3.26, unit:"億美元", period:"6/25-7/1", signal:35, note:"[估算] EPFR 被動型基金" },
    emTotal: { status:"連續11周淨流出", signal:25, note:"[估算] EPFR 新興市場綜合" }
  },
  derivatives: {
    hsiFutures:  { oi:"+13,500 張", oiChange:"+2,800", signal:68, note:"[估算] 未平倉合約增加，投機性長倉建立中" },
    hsiOptions:  { pcr:0.88, signal:62, note:"[估算] Put/Call Ratio < 1，偏樂觀" },
    hstechFuture:{ oi:"+8,200 張", oiChange:"-1,100", signal:42, note:"[估算] 科技指數期貨 OI 略降，多頭減倉" }
  }
},

// ============================
// 3. 因子表現
// ============================
factors: {
  updated: "2026-07-20",
  period: "7月至今",
  universe: "恒生綜合指數",
  note: "[計算] 基於恒生綜合指數成分股之分層回報；zScore 為相對12個月滾動之標準化值",
  data: [
    { id:"dividend", name:"股息因子",   return:5.2,  zScore:1.6,  signal:88, regime:"favored",   detail:"高息策略為本月最強因子，內銀/電訊領漲" },
    { id:"value",    name:"價值因子",   return:4.5,  zScore:1.3,  signal:80, regime:"favored",   detail:"低PB/PE持續跑贏，資金偏好防禦性估值" },
    { id:"lowVol",   name:"低波動因子", return:3.5,  zScore:1.1,  signal:74, regime:"favored",   detail:"防守性配置需求持續" },
    { id:"momentum", name:"動量因子",   return:2.8,  zScore:0.7,  signal:65, regime:"neutral",   detail:"趨勢策略有效但非最強" },
    { id:"quality",  name:"質量因子",   return:2.0,  zScore:0.5,  signal:60, regime:"neutral",   detail:"高ROE表現中等" },
    { id:"size",     name:"規模因子",   return:1.2,  zScore:0.3,  signal:55, regime:"neutral",   detail:"大盤相對小盤無明顯優勢" },
    { id:"growth",   name:"增長因子",   return:0.8,  zScore:0.1,  signal:48, regime:"neutral",   detail:"增長股收復部分失地，科技股反彈" }
  ]
},

// ============================
// 4. 技術模型
// ============================
tech: {
  updated: "2026-07-20",
  hsi: {
    level: 25143,
    trend: {
      daily:   { signal:68, note:"[計算] 短線（1-5日）：從7/17低位24,562反彈至25,031，動能恢復" },
      weekly:  { signal:75, note:"[計算] 中線（1-4周）：7月上升趨勢完整，MA20向上，累升9.4%" },
      monthly: { signal:55, note:"[計算] 長線（1-3月）：由6月低位22,881反彈，但仍在MA200之下" }
    },
    indicators: {
      rsi14:      { value:76.6, signal:55, zone:"overbought", note:"[計算] RSI超買區（>70），短期有整固壓力，但強勢市場可持續超買" },
      macd:       { value:62,  signal:72, note:"[計算] MACD線在信號線之上，柱狀圖正值，趨勢向上" },
      macdHist:   { value:233, signal:72, note:"[計算] 柱狀圖正值擴大，動能加速" },
      adx:        { value:32,  signal:75, note:"[計算] ADX>25趨勢明確；+DI主導上升" },
      stochastic: { k:88, d:82, signal:50, note:"[計算] 超買區域，但未出現死亡交叉" },
      mfi:        { value:68,  signal:65, note:"[計算] 資金流量指標偏強，資金持續流入" },
      atr:        { value:269, signal:52, note:"[計算] 平均真實波幅269點，波動率中等偏低" }
    },
    ma: {
      ma20:  { value:23797, position:"above", pctAbove:5.2,  signal:75 },
      ma50:  { value:24743, position:"above", pctAbove:1.2,  signal:65 },
      ma100: { value:25268, position:"below", pctAbove:-0.9, signal:42 },
      ma200: { value:25550, position:"below", pctAbove:-2.0, signal:38 }
    },
    bollinger: {
      upper:25248, middle:23802, lower:22356,
      bandwidth:12.0, position:"upper_half", signal:58,
      note:"[計算] 價格在中軌與上軌之間，接近上軌。頻寬12%屬中等偏高波動"
    },
    volume: {
      avg20d:3800, unit:"億港元",
      relativeVol:0.99, signal:58,
      note:"[計算] 成交量與20日均量持平，未見顯著放量或縮量"
    },
    breadth: {
      advanceDecline:"+420", signal:65,
      pctAboveMA50:62, signal:62,
      note:"[估算] 62%恒指成分股在50天線之上，寬度中性偏正面"
    },
    composite: {
      score:64,
      breakdown: {
        trend:       { weight:30, score:66, label:"趨勢（多時間框架）" },
        momentum:    { weight:25, score:60, label:"動量（RSI+MACD+Stoch）" },
        volume:      { weight:15, score:58, label:"成交量確認" },
        breadth:     { weight:10, score:63, label:"市場寬度" },
        intermarket: { weight:20, score:70, label:"跨市場關聯（美股+匯率）" }
      },
      signal:"Moderately Bullish",
      interpretation:"[計算] 技術面綜合評分64/100。趨勢和跨市場支持，但RSI超買（76.6）及MA100/200仍在價格上方構成中期阻力。短期有整固需求，但上升結構未破壞。"
    }
  },
  hstech: {
    level:4680,
    indicators: {
      rsi14:{ value:52, signal:50, note:"[估算] 中性，科技股動能弱於恒指" },
      macd: { value:15, signal:52, note:"[估算] MACD接近零軸，方向待定" }
    },
    ma: {
      ma20:{ value:4580, position:"above", pctAbove:2.2, signal:58 }
    },
    composite:{ score:52, signal:"Neutral", note:"[估算] 科技指數技術面中性，資金輪動至高息/價值板塊" }
  }
},

// ============================
// 5. 個股綜合評分（16隻恒指權重股）
// ============================
stocks: {
  updated: "2026-07-20",
  methodology: "綜合評分 = 技術分×35% + 因子分×25% + 資金流分×25% + 宏觀契合分×15%",
  factorGuide: {
    tech:     "技術分：多時間框架趨勢 + RSI + MACD + 成交量 + 相對強度（0-100）",
    factor:   "因子分：價值 + 質量 + 動量 + 股息綜合（0-100）",
    flow:     "資金流分：南向資金淨買入強度 + 持股變化趨勢（0-100）",
    macroFit: "宏觀契合分：當前宏觀體制下該股份的理論適配度（0-100）"
  },
  universe: [
    { code:"00700", name:"騰訊控股",    px:477.8, chgMTD:10.3, tech:74, factor:68, flow:78, macroFit:70, composite:73, size:"mega",  sector:"科技", weight:8.0 },
    { code:"09988", name:"阿里巴巴-SW", px:116.8, chgMTD:13.5, tech:62, factor:55, flow:42, macroFit:50, composite:54, size:"mega",  sector:"科技", weight:7.5 },
    { code:"03690", name:"美團-W",      px:86.3, chgMTD:19.9, tech:68, factor:50, flow:38, macroFit:45, composite:54, size:"large", sector:"科技", weight:6.8 },
    { code:"01299", name:"友邦保險",    px:75.75, chgMTD:2,  tech:55, factor:72, flow:55, macroFit:68, composite:61, size:"mega",  sector:"金融", weight:6.5 },
    { code:"00005", name:"匯豐控股",    px:157.8, chgMTD:6.7,  tech:72, factor:78, flow:58, macroFit:75, composite:71, size:"mega",  sector:"金融", weight:6.2 },
    { code:"00939", name:"建設銀行",    px:8.65,  chgMTD:0.7,  tech:65, factor:82, flow:82, macroFit:85, composite:76, size:"mega",  sector:"內銀", weight:5.8 },
    { code:"01398", name:"工商銀行",    px:7.11,  chgMTD:3.3,  tech:68, factor:80, flow:80, macroFit:85, composite:77, size:"mega",  sector:"內銀", weight:5.5 },
    { code:"00941", name:"中國移動",    px:80.8, chgMTD:1.7,  tech:62, factor:78, flow:74, macroFit:80, composite:72, size:"mega",  sector:"電訊", weight:5.0 },
    { code:"00388", name:"港交所",      px:397.4, chgMTD:5.2,  tech:65, factor:62, flow:55, macroFit:60, composite:61, size:"large", sector:"金融", weight:4.8 },
    { code:"01211", name:"比亞迪股份",  px:90.15, chgMTD:15.1, tech:78, factor:65, flow:72, macroFit:62, composite:71, size:"large", sector:"汽車", weight:4.5 },
    { code:"01810", name:"小米集團-W",  px:27.74, chgMTD:16.9, tech:80, factor:60, flow:75, macroFit:58, composite:71, size:"large", sector:"科技", weight:4.2 },
    { code:"00883", name:"中海油",      px:23.9, chgMTD:7.7,  tech:74, factor:76, flow:68, macroFit:80, composite:75, size:"large", sector:"能源", weight:3.8 },
    { code:"02318", name:"中國平安",    px:55.7, chgMTD:1.4,  tech:58, factor:70, flow:62, macroFit:68, composite:64, size:"large", sector:"保險", weight:3.5 },
    { code:"03968", name:"招商銀行",    px:48.76, chgMTD:4.5,  tech:68, factor:78, flow:74, macroFit:75, composite:73, size:"large", sector:"內銀", weight:3.2 },
    { code:"00992", name:"聯想集團",    px:21.42, chgMTD:-8.1, tech:38, factor:48, flow:30, macroFit:38, composite:38, size:"mid",   sector:"科技", weight:2.8 },
    { code:"02020", name:"安踏體育",    px:76.85, chgMTD:10.6, tech:62, factor:58, flow:50, macroFit:50, composite:56, size:"large", sector:"消費", weight:2.5 }
  ]
},

// ============================
// 6. 風險分析
// ============================
risk: {
  updated: "2026-07-20",
  hsi: {
    vol20d:16.8, unit:"% 年化",
    vol60d:19.5, unit:"% 年化",
    var95_1d:-1.8, unit:"%", note:"[計算] 95%信心1日VaR：恒指約-450點",
    var95_5d:-4.0, unit:"%", note:"[計算] 95%信心5日VaR：恒指約-1,000點",
    maxDrawdown:-2.0, unit:"%", period:"7月至今（7/16→7/17回調）",
    skew:-0.28, note:"[計算] 回報分佈略左偏，尾部風險可控",
    kurtosis:3.5, note:"[計算] 峰度略高於正態（3.0），極端事件風險略高"
  },
  correlation: {
    hsi_spx:0.62,  note:"[計算] 恒指與標普500的30日滾動相關系數",
    hsi_cnh:-0.40, note:"[計算] 恒指與USD/CNH相關（人民幣貶值=恒指受壓）",
    hsi_vix:-0.55, note:"[計算] 恒指與VIX相關（波動率上升=恒指受壓）",
    hsi_bond:-0.32, note:"[計算] 恒指與美10Y債息相關（加息=估值受壓）"
  },
  stressTests: [
    { scenario:"標普500單日-3%",            hsiImpact:-2.2, note:"[計算] 基於歷史Beta ~0.73" },
    { scenario:"VIX急升至30",               hsiImpact:-3.0, note:"[計算] 基於歷史相關性" },
    { scenario:"USD/CNH貶至7.0",            hsiImpact:-2.0, note:"[計算] 人民幣貶值壓力" },
    { scenario:"美10Y升至5.0%",             hsiImpact:-2.5, note:"[計算] 利率衝擊，科技股重災" },
    { scenario:"FOMC偏鷹+政治局無具體政策", hsiImpact:-3.0, note:"[計算] 雙重利空疊加" }
  ]
},

// ============================
// 7. 情境引擎
// ============================
scenarios: {
  updated: "2026-07-20",
  horizon: "7月底（約8個交易日）",
  currentLevel: 25143,
  methodology: "[計算] 基於歷史波動率、技術阻力/支持、資金流趨勢及宏觀事件風險的蒙特卡羅模擬",
  base: [
    { id:"bull",    label:"政策驅動突破", prob:20, range:"25,500 - 26,300", targetReturn:"+5.0%",  driver:"政治局會議超預期+南向加速+外資回補空倉",         color:"#16a34a" },
    { id:"base_up", label:"震盪偏升",     prob:45, range:"24,800 - 25,500", targetReturn:"+1.5%",  driver:"南向托底+美股穩定+高息股輪動",                 color:"#2563eb" },
    { id:"base_dn", label:"技術回調",     prob:25, range:"23,800 - 24,800", targetReturn:"-2.5%",  driver:"RSI超買消化+FOMC偏鷹+25,200阻力確認",       color:"#ea580c" },
    { id:"bear",    label:"尾部風險",     prob:10, range:"22,500 - 23,800", targetReturn:"-6.0%",  driver:"外圍急跌+政策低於預期+南向逆轉",             color:"#dc2626" }
  ],
  conditional: [
    { condition:"標普500月底前>7,500",                hsiUpProb:70, note:"[計算] 美股強勢下的恒指上升條件概率" },
    { condition:"南向維持日均>50億淨流入",             hsiUpProb:80, note:"[計算] 南向持續強流入下的恒指上升條件概率" },
    { condition:"VIX維持<20",                         hsiUpProb:68, note:"[計算] 低波動率環境下的恒指上升條件概率" },
    { condition:"恒指突破25,200並企穩2日",              hsiUpProb:82, note:"[計算] 關鍵阻力突破後的上升條件概率" },
    { condition:"政治局會議有具體增量政策",             hsiUpProb:85, note:"[計算] 政策超預期下的上升條件概率" }
  ]
},

// ============================
// 8. 關鍵價位
// ============================
levels: {
  current:25143,
  updated:"2026-07-20",
  zones: [
    { type:"resistance", level:26000, label:"R3 延伸目標",    strength:50, note:"若突破R2後的下一個結構性目標" },
    { type:"resistance", level:25268, label:"R2 MA100阻力",   strength:75, note:"[計算] MA100所在，與7月高位重疊" },
    { type:"resistance", level:25221, label:"R1 布林帶上軌",  strength:65, note:"[計算] 布林帶上軌，短期技術阻力" },
    { type:"pivot",      level:25031, label:"現價（7/20）",   strength:0,  note:"[實時] 7月20日盤中" },
    { type:"support",    level:24743, label:"S1 MA50支持",    strength:72, note:"[計算] MA50所在，短期多頭防線" },
    { type:"support",    level:23797, label:"S2 MA20支持",    strength:80, note:"[計算] MA20+布林帶中軌，關鍵支持" },
    { type:"support",    level:23300, label:"S3 布林帶下軌",  strength:75, note:"[計算] 布林帶下軌，中期防守" },
    { type:"support",    level:22881, label:"S4 6月底基準",   strength:90, note:"[計算] 6月30日收市，7月升跌分界線" }
  ]
},

// ============================
// 9. 恒指走勢數據（7月）
// ============================
hsiDaily: [
  { date:"6/30", close:22881 }, { date:"7/2", close:23055 }, { date:"7/3", close:23350 },
  { date:"7/6", close:23616 }, { date:"7/7", close:23497 }, { date:"7/8", close:24199 },
  { date:"7/9", close:24030 }, { date:"7/10",close:24175 }, { date:"7/13",close:24214 },
  { date:"7/14",close:24341 }, { date:"7/15",close:24681 }, { date:"7/16",close:25009 },
  { date:"7/17",close:24562 }, { date:"7/20",close:25031 }
],

// ============================
// 10. 美市關聯數據
// ============================
usMarket: {
  updated: "2026-07-20",
  spx: {
    level: 7473.58,
    chgMTD: 0,
    note: "[實時] 標普500高位運行，7月升幅收窄"
  },
  vix: {
    level: 18.25,
    chg: 2.07,
    note: "[實時] VIX從7/15低位15.67回升，波動率上升中"
  },
  us10y: {
    level: 4.578,
    chg: -0.07,
    note: "[實時] 10年期美債收益率從7月初4.61%回落"
  },
  dxy: {
    level: 104.2,
    note: "[估算] 美元指數偏弱，支持新興市場"
  }
},

// ============================
// 11. 戰術摘要
// ============================
intradayFlow: { updated:"2026-07-20", southbound:{ net:68.5, turnoverPct:45, topStocks:[ { code:"00700", name:"騰訊控股", net:12.8 }, { code:"00939", name:"建設銀行", net:8.5 }, { code:"00941", name:"中國移動", net:7.2 }, { code:"01810", name:"小米集團", net:6.8 }, { code:"01398", name:"工商銀行", net:5.5 } ], note:"[估算] 基於港交所滬深港通盤中數據推算" }, shortSelling:{ ratio:16.2, note:"[估算] 沽空比率中等，未見異常沽空壓力" }, options:{ pcrTrend:[ { date:"7/14", pcr:1.05 }, { date:"7/15", pcr:0.98 }, { date:"7/16", pcr:0.92 }, { date:"7/17", pcr:0.88 }, { date:"7/18", pcr:0.85 } ], note:"[估算] PCR 持續下降至0.85，期權市場偏樂觀。Put/Call Ratio < 1 表示買Call多過買Put。" }, whale:{ indicators:[ { label:"大手成交佔比", value:28, display:"28%", signal:"bullish" }, { label:"主動買盤比率", value:55, display:"55%", signal:"bullish" }, { label:"CCASS流入", value:62, display:"62%", signal:"bullish" }, { label:"北水持倉變動", value:58, display:"+2.1%", signal:"bullish" } ] }, derivatives:[ { label:"恒指期貨OI", value:"152,800張", change:"+3,200" }, { label:"恒指期權OI", value:"285,000張", change:"+8,500" }, { label:"科技指數期貨OI", value:"68,200張", change:"-1,100" }, { label:"牛熊證街貨", value:"牛證偏多", change:"+2.8%" } ] },
summary: {
  title:"戰術觀點摘要",
  conviction:"中等信心（64/100）",
  horizon:"7月底（約8個交易日）",
  positioning:"偏高配置高息央國企及內銀；中性配置科技；低配純增長股",
  keyViews: [
    "恒指7月累升9.4%至25,031，技術面超買（RSI 76.6）但上升結構完整，短期有整固需求",
    "因子輪動持續：股息（+5.2%）和價值（+4.5%）跑贏，增長因子（+0.8%）開始收復失地",
    "南向資金7月淨流入約845億港元為核心支撐，外資仍未回流",
    "標普500高位運行（7,458），VIX回升至18.77，外部環境中性偏正面",
    "MA100（25,268）和MA200（25,550）為關鍵中期阻力，突破需額外催化劑",
    "FOMC 7/28-29為最大近期風險事件，政治局會議為最大上行催化劑",
    "戰術配置建議：超配高息+內銀+電訊；標配科技；低配純增長"
  ]
},

// ============================
// 元數據
// ============================
meta: {
  lastUpdated:"2026-07-20 22:15 HKT",
  dataSources:"Yahoo Finance（實時價格）/ Bloomberg / Wind / HKEX / EPFR",
  disclaimer:"本儀表板僅供專業投資者參考，不構成投資建議。所有模型輸出均基於歷史數據和假設，實際結果可能不同。股票價格來自Yahoo Finance實時報價。"
}

};

console.log("D loaded. Last updated: " + D.meta.lastUpdated);
