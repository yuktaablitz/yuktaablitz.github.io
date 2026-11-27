import type { Project } from "./types";

export type ResultBar = { label: string; value: number; spread?: number; note: string };

export const thesis = {
  project: {
    slug: "thesis",
    award: { label: "Successfully defended, Nov 3, 2026", icon: "trophy" },
    name: "Where does next-day Bitcoin signal come from?",
    tagline:
      "My M.S. thesis. Under one fixed target, one chronological evaluation and one release-time rule for every input, I tested whether predictive information comes from the data source, how market data is represented, or fusing sources. The answer was representation.",
    context: "M.S. thesis, Jan-Dec 2026. Defended Nov 3, 2026. Chair: Dr. Mohammad Masum.",
    repo: "https://github.com/yuktaablitz/btc-direction-forecasting-thesis",
    metrics: [
      { value: "74.7%", label: "accuracy on an untouched 11-month test (248 of 332 days)" },
      { value: "56 / 64", label: "model-window cells where distributional features won" },
      { value: "+0.11 pts", label: "gain from fusing 4 sources, inside the noise" },
    ],
    diagram: {
      nodes: [
        { id: "binance", label: "Binance 1-hour", sub: "BTCUSDT candles", x: 80, y: 55 },
        { id: "fred", label: "Macro", sub: "FRED, EPU, EMV", x: 80, y: 140 },
        { id: "chain", label: "On-chain", sub: "Blockchain.com", x: 80, y: 225 },
        { id: "fng", label: "Fear & Greed", sub: "Alternative.me", x: 80, y: 310 },
        { id: "align", label: "Release-time rule", sub: "no data after 23:59", x: 250, y: 180 },
        { id: "feat", label: "Distributional", sub: "24 hourly prices/day", x: 415, y: 100 },
        { id: "cv", label: "Nested chrono CV", sub: "1-day purge", x: 415, y: 260 },
        { id: "model", label: "Random Forest", sub: "5-day window", x: 590, y: 180 },
      ],
      edges: [
        ["binance", "align"],
        ["fred", "align"],
        ["chain", "align"],
        ["fng", "align"],
        ["align", "feat"],
        ["feat", "model"],
        ["align", "cv"],
        ["cv", "model"],
      ],
      flow: ["binance", "align", "feat", "model"],
      flowCaption:
        "Every input is aligned to when it was really published, then hourly market data is turned into within-day distribution descriptors. That representation, not extra sources, carried the signal.",
      techs: [
        {
          name: "pandas",
          path: ["binance", "align"],
          also: ["fred", "chain", "fng"],
          caption:
            "Resumable pipelines pull 4 public APIs into one complete-day table with no imputation or back-fill. The Fed funds rate, for example, only counts from ~9:00 ET the next business day.",
        },
        {
          name: "Distributional features",
          path: ["binance", "align", "feat"],
          caption:
            "Quantile offsets, interquartile spread and taker-buy balance from 24 hourly prices beat engineered features in 56 of 64 model-window cells.",
        },
        {
          name: "scikit-learn",
          path: ["feat", "model"],
          caption:
            "8 model families (LR, SVM, Decision Tree, Random Forest and 4 recurrent nets) across 8 window lengths. The Random Forest on a 5-day window was best.",
        },
        {
          name: "Nested cross-validation",
          path: ["align", "cv", "model"],
          caption:
            "3 outer folds, 3 inner tuning folds and a 1-day purge, with 8 leakage checks in every notebook and saved models asserted to reload to their exact test score.",
        },
        {
          name: "TensorFlow/Keras",
          path: ["feat", "model"],
          caption: "RNN, GRU, LSTM and BiLSTM baselines on the same protocol, so the comparison is fair.",
        },
        {
          name: "hmmlearn",
          path: ["model"],
          also: ["cv"],
          caption:
            "A 3-state Gaussian HMM and 20-day volatility terciles mapped where forecasts hold: accuracy was lowest in calm markets (64.7-69.6%).",
        },
      ],
    },
  } satisfies Project,
  bars: [
    { label: "Always say \"down\"", value: 52.11, note: "baseline" },
    { label: "Cross-validated", value: 70.5, spread: 3.59, note: "mean ± std, 4 folds" },
    { label: "Final test", value: 74.7, note: "May 2025 - Mar 2026" },
  ] satisfies ResultBar[],
};

export const chestXray: Project = {
  slug: "chest-xray-rag",
  name: "Multimodal RAG for chest X-ray reports",
  tagline:
    "Grounds generated radiology findings in similar past cases: the X-ray is encoded, related reports are retrieved, and the language model writes findings with those reports in its context.",
  context: "Built on XRayGPT, team of 3",
  metrics: [],
  diagram: {
    nodes: [
      { id: "img", label: "Chest X-ray", x: 80, y: 180 },
      { id: "enc", label: "Image encoder", sub: "XRayGPT vision side", x: 235, y: 180 },
      { id: "ret", label: "Retriever", sub: "similar cases", x: 400, y: 80 },
      { id: "db", label: "Report index", sub: "past reports", x: 580, y: 80 },
      { id: "llm", label: "Language model", sub: "XRayGPT", x: 400, y: 280 },
      { id: "out", label: "Findings", sub: "grounded report", x: 580, y: 280 },
    ],
    edges: [
      ["img", "enc"],
      ["enc", "ret"],
      ["ret", "db"],
      ["enc", "llm"],
      ["ret", "llm"],
      ["llm", "out"],
    ],
    flow: ["img", "enc", "ret", "db", "ret", "llm", "out"],
    flowCaption:
      "Retrieval adds real reports from similar images to the prompt, so the model's findings lean on evidence instead of free generation.",
    techs: [
      {
        name: "XRayGPT",
        path: ["img", "enc", "llm", "out"],
        caption: "XRayGPT pairs a medical image encoder with a language model to write findings from a chest X-ray.",
      },
      {
        name: "RAG",
        path: ["enc", "ret", "db", "ret", "llm"],
        caption: "Retrieval-augmented generation: similar past reports are fetched and added to the model's context before it writes.",
      },
      {
        name: "Python",
        path: ["enc", "ret"],
        also: ["llm"],
        caption: "The retrieval pipeline and evaluation are written in Python.",
      },
    ],
  },
};
