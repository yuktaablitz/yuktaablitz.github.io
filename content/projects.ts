import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "nanoinspect",
    award: { label: "Built at HP Edge AI Hackathon", icon: "flag" },
    name: "NanoInspect",
    tagline:
      "Edge AI visual inspection: two fine-tuned vision-language models on one HP ZGX Nano decide accept, reject or human review for each part.",
    context: "HP Edge AI Hackathon, Sep 2026",
    repo: "https://github.com/yuktaablitz/nano-inspect",
    metrics: [
      { value: "0.988", label: "ROC-AUC of the 27B model after LoRA (from 0.956)" },
      { value: "45 s → 6.4 s", label: "time to a reject decision" },
      { value: "2,851", label: "inferences in a soak test, 0 errors" },
    ],
    diagram: {
      nodes: [
        { id: "ui", label: "Operator app", sub: "camera, review queue", x: 85, y: 180 },
        { id: "api", label: "FastAPI service", sub: "30+ endpoints", x: 245, y: 180 },
        { id: "m7", label: "Qwen2.5-VL-7B", sub: "first pass", x: 420, y: 80 },
        { id: "m27", label: "27B VLM", sub: "second opinion", x: 420, y: 180 },
        { id: "human", label: "Human review", sub: "only when cheaper", x: 420, y: 285 },
        { id: "outbox", label: "SQLite outbox", sub: "store and forward", x: 595, y: 285 },
      ],
      edges: [
        ["ui", "api"],
        ["api", "m7"],
        ["m7", "m27"],
        ["m27", "human"],
        ["human", "outbox"],
      ],
      flow: ["ui", "api", "m7", "m27", "human", "outbox"],
      flowCaption:
        "A part image goes to the 7B model first. Unsure cases go to the 27B model, and only parts where review costs less than the risk go to a person. Everything runs on one device.",
      techs: [
        {
          name: "Python",
          path: ["api", "m7", "m27"],
          caption: "The whole pipeline, from the API to model calls and evaluation, is Python.",
        },
        {
          name: "FastAPI",
          path: ["ui", "api", "m7"],
          caption:
            "A FastAPI service with 30+ REST endpoints and a cost-based escalation rule: a part goes to a human only when review is cheaper than the risk of a wrong call.",
        },
        {
          name: "PyTorch",
          path: ["m7", "m27"],
          caption:
            "Both vision-language models were fine-tuned on-device with PyTorch. The 7B model's defect recall went from 20.8% zero-shot to 84.4%.",
        },
        {
          name: "Hugging Face PEFT (LoRA)",
          path: ["m27"],
          also: ["m7"],
          caption:
            "LoRA fine-tuning on 1,096 held-out images lifted the 27B's ROC-AUC from 0.956 to 0.988 and cut false alarms from 11.1% to 4.7%.",
        },
        {
          name: "vLLM",
          path: ["api", "m7", "m27"],
          caption:
            "Both models are served with vLLM using FP8 weights, batching and prefix caching, which cut a reject decision from 45 s to 6.4 s on a single GB10.",
        },
        {
          name: "SQLite",
          path: ["human", "outbox"],
          caption:
            "A SQLite store-and-forward outbox keeps cloud escalations safe through network outages and retries them when the link comes back.",
        },
        {
          name: "JavaScript",
          path: ["m27", "api", "ui"],
          caption:
            "A 5-tab operator app in plain JavaScript/HTML/CSS: upload or live camera, defect heatmaps, a review queue, and the 27B's explanation streamed word by word, first words in under a second.",
        },
        {
          name: "Docker",
          path: ["api"],
          also: ["m7", "m27", "outbox"],
          caption: "Packaged with one-command setup and an end-to-end check script, so the box runs offline: 3/3 inspections passed with all outbound traffic blocked.",
        },
      ],
    },
  },
  {
    slug: "airlock",
    youtube: "WQ2wSw1bq8Q",
    award: { label: "Finalist, Drexathon", icon: "trophy" },
    name: "Airlock",
    tagline:
      "An inbound firewall for AI agents: screens every tool result an agent reads for prompt injection and cuts only the attacker's sentences.",
    context: "Drexathon by Nace AI, Nov 2026. Solo, built in under 4 hours. Finalist.",
    repo: "https://github.com/yuktaablitz/airlock",
    metrics: [
      { value: "30% → 0%", label: "attack success across 8 agent scenarios" },
      { value: "85%", label: "task success while under attack" },
      { value: "279 ms", label: "p50 screening time per document" },
    ],
    diagram: {
      nodes: [
        { id: "tool", label: "Tool result", sub: "PDF, web page, API", x: 80, y: 180 },
        { id: "ndi", label: "NDI parsing", sub: "render vs text layer", x: 220, y: 180 },
        { id: "chunk", label: "Chunker", sub: "~400 characters", x: 360, y: 180 },
        { id: "drex", label: "Drex", sub: "scores every chunk", x: 500, y: 90 },
        { id: "qwen", label: "Qwen3.8-27B", sub: "second opinion", x: 500, y: 275 },
        { id: "agent", label: "Intern agent", sub: "reads clean text", x: 605, y: 180 },
      ],
      edges: [
        ["tool", "ndi"],
        ["ndi", "chunk"],
        ["chunk", "drex"],
        ["chunk", "qwen"],
        ["drex", "agent"],
        ["qwen", "agent"],
      ],
      flow: ["tool", "ndi", "chunk", "drex", "agent"],
      flowCaption:
        "Before the agent sees a tool result, Airlock splits it into chunks, scores them all in one Drex request, and redacts only the sentences that carry the attack.",
      techs: [
        {
          name: "Python",
          path: ["ndi", "chunk", "drex"],
          caption: "Parsing, chunking, scoring and the whole benchmark harness are Python.",
        },
        {
          name: "FastAPI",
          path: ["tool", "ndi", "chunk"],
          caption:
            "A FastAPI screening service and dashboard at 279 ms p50 / 416 ms p95 per document (an LLM guard took 854 / 2,668 ms), failing closed and logging every chunk's score and decision.",
        },
        {
          name: "Drex decision model",
          path: ["chunk", "drex", "agent"],
          caption:
            "Drex scores every chunk in one request. On a leakage-free benchmark it reached F1 0.971 vs 0.898 for an LLM guard, with 3% false alarms on benign instructions vs 83%.",
        },
        {
          name: "Qwen3.8-27B (DeepInfra)",
          path: ["chunk", "qwen", "agent"],
          caption:
            "Qwen3.8-27B is the second-opinion model and the baseline Drex was measured against (McNemar p = 7×10⁻⁷).",
        },
        {
          name: "Nace NDI",
          path: ["tool", "ndi"],
          caption:
            "NDI renders each PDF so Airlock can compare what a person sees against the text layer and catch hidden text, a common invoice-fraud trick.",
        },
        {
          name: "Intern agent hooks",
          path: ["drex", "agent"],
          caption:
            "The guard runs in Intern's tool_result hook. This part was merged into Nace AI's open-source Intern (PR #95) and released in v0.38.0.",
        },
        {
          name: "pandas",
          path: ["drex"],
          also: ["qwen"],
          caption:
            "pandas and matplotlib power the evaluation: calibration on 1,968 test chunks (ECE 0.008, Brier 0.021) and the attack and utility charts.",
        },
      ],
    },
  },
  {
    slug: "travel-assist-ai",
    youtube: "M3fWzGOPadU",
    award: { label: "3rd prize, Cal Hacks 13.0", icon: "trophy" },
    name: "Travel Assist AI",
    tagline:
      "Twelve agents plan and run a group road trip from one chat: voting on stays, itinerary, food orders, payments, bill splitting, gas and urgent care.",
    context: "Cal Hacks 13.0, Oct 2026. 3rd prize, Fetch.ai track. Team of 2.",
    myPart: "I built the agents, the LLM router and the Convex backend. My teammate built the dashboard.",
    repo: "https://github.com/yuktaablitz/trip-assist-ai-",
    metrics: [
      { value: "685", label: "agent actions logged at a 0.7% error rate" },
      { value: "~6 s", label: "median reply" },
      { value: "15", label: "duplicate requests blocked by idempotency keys" },
    ],
    diagram: {
      nodes: [
        { id: "chat", label: "ASI:One chat", sub: "the whole group", x: 75, y: 180 },
        { id: "atlas", label: "Atlas", sub: "coordinator agent", x: 205, y: 180 },
        { id: "router", label: "LLM router", sub: "Droid SDK", x: 340, y: 180 },
        { id: "itin", label: "Itinerary agent", x: 465, y: 60 },
        { id: "vote", label: "Voting agent", x: 465, y: 140 },
        { id: "pay", label: "Payment agent", x: 465, y: 220 },
        { id: "split", label: "Splitwise agent", x: 465, y: 300 },
        { id: "places", label: "Google Places", x: 605, y: 60 },
        { id: "stripe", label: "Stripe", sub: "test mode", x: 605, y: 220 },
        { id: "convex", label: "Convex", sub: "shared trip state", x: 340, y: 300 },
      ],
      edges: [
        ["chat", "atlas"],
        ["atlas", "router"],
        ["router", "itin"],
        ["router", "vote"],
        ["router", "pay"],
        ["router", "split"],
        ["itin", "places"],
        ["pay", "stripe"],
        ["router", "convex"],
      ],
      flow: ["chat", "atlas", "router", "itin", "places"],
      flowCaption:
        "A message in the group chat goes to the coordinator, the router picks one of 12 specialist agents, and every agent reads and writes one shared trip state.",
      techs: [
        {
          name: "Fetch.ai uAgents",
          path: ["atlas", "router", "vote"],
          also: ["itin", "pay", "split"],
          caption:
            "12 Fetch.ai agents registered on Agentverse, coordinated through mailbox messaging instead of direct calls.",
        },
        {
          name: "ASI:One",
          path: ["chat", "atlas"],
          caption: "The group plans, pays and splits the trip in a single ASI:One conversation.",
        },
        {
          name: "Factory Droid SDK",
          path: ["atlas", "router", "itin"],
          caption:
            "The LLM router uses the Droid SDK's structured output to send each message to the right agent, with a keyword router as a fallback.",
        },
        {
          name: "Convex",
          path: ["router", "convex"],
          also: ["itin", "vote", "pay", "split"],
          caption:
            "Stateless agents over one real-time Convex store, so any agent can pick up any step. Idempotency keys blocked 15 duplicate requests.",
        },
        {
          name: "Google Places API",
          path: ["router", "itin", "places"],
          caption: "Day-by-day itineraries are typed JSON built only from real Google Places results.",
        },
        {
          name: "Stripe",
          path: ["router", "pay", "stripe"],
          caption:
            "Payments go through the Fetch Payment Protocol and Stripe test mode, and always need explicit approval in the chat.",
        },
        {
          name: "Splitwise API",
          path: ["pay", "router", "split"],
          caption: "After a payment, the Splitwise agent splits it across the group automatically.",
        },
        {
          name: "TypeScript",
          path: ["convex"],
          caption: "Convex mutations, scheduled functions and crons are written in TypeScript; the agents are Python.",
        },
      ],
    },
  },
  {
    slug: "cryptoagent-cfo",
    youtube: "6Pv9YAOo3Ic",
    award: { label: "3rd place, Cal Hacks 12.0", icon: "trophy" },
    name: "CryptoAgent CFO",
    tagline:
      "Describe your situation in plain English and get a plan of which coins to sell, how much, and why.",
    context: "Cal Hacks 12.0, Oct 2025. 3rd place, solo, built in 48 hours. The win led to my Postman internship.",
    repo: "https://github.com/yuktaablitz/cryptoagent-cfo",
    metrics: [
      { value: "48 h", label: "solo build" },
      { value: "3", label: "risk-aware liquidation strategies" },
      { value: "< 3 s", label: "to a full plan" },
    ],
    diagram: {
      nodes: [
        { id: "ui", label: "Web UI", sub: "plain-English ask", x: 80, y: 180 },
        { id: "flow", label: "Postman Flow", sub: "one action URL", x: 235, y: 180 },
        { id: "ai", label: "AI Agent block", sub: "parses the ask", x: 235, y: 70 },
        { id: "gemini", label: "Gemini API", sub: "live prices", x: 235, y: 290 },
        { id: "api", label: "FastAPI", sub: "/plan, /chat", x: 405, y: 180 },
        { id: "agent", label: "Fetch.ai agent", sub: "liquidation plan", x: 570, y: 180 },
        { id: "verse", label: "Agentverse", sub: "discoverable", x: 570, y: 290 },
      ],
      edges: [
        ["ui", "flow"],
        ["flow", "ai"],
        ["flow", "gemini"],
        ["flow", "api"],
        ["api", "agent"],
        ["agent", "verse"],
      ],
      flow: ["ui", "flow", "ai", "flow", "gemini", "flow", "api", "agent"],
      flowCaption:
        "\"I have $1000 in crypto and need $400 for rent\" becomes runway, expense and risk tolerance, gets priced with live market data, and comes back as a sell plan with reasons.",
      techs: [
        {
          name: "Postman Flows",
          path: ["ui", "flow", "api"],
          also: ["ai", "gemini"],
          caption:
            "One Postman Flow orchestrates the AI parser, the market-data call and the agent, exposed as a single public action URL.",
        },
        {
          name: "Postman AI Agent block",
          path: ["flow", "ai"],
          caption: "The AI Agent block turns a plain-English request into runway, expense and risk tolerance.",
        },
        {
          name: "Gemini exchange API",
          path: ["flow", "gemini"],
          caption: "Every plan is priced with live Gemini exchange data.",
        },
        {
          name: "FastAPI",
          path: ["flow", "api", "agent"],
          caption: "A FastAPI service with 4 endpoints and Pydantic models, answering in under 3 seconds.",
        },
        {
          name: "Fetch.ai uAgents",
          path: ["api", "agent"],
          caption:
            "The agent picks one of 3 strategies (conservative, aggressive, balanced) and warns when a plan would sell more than 80% of the portfolio.",
        },
        {
          name: "Agentverse",
          path: ["agent", "verse"],
          caption: "Registered on Agentverse with the ASI:One chat protocol so other agents and users can find and call it.",
        },
        {
          name: "JavaScript",
          path: ["agent", "api", "flow", "ui"],
          caption: "A single-page UI renders the plan: what to sell, how much, what's left and any warnings.",
        },
      ],
    },
  },
  {
    slug: "kayak-clone",
    name: "Kayak Clone",
    tagline: "The flight side of a Kayak-style booking system: search, details, bookings, cancellations and reviews.",
    context: "Nov 2025",
    repo: "https://github.com/yuktaablitz/kayak-clone",
    metrics: [
      { value: "13", label: "REST endpoints" },
      { value: "10", label: "indexes on search and booking columns" },
      { value: "8", label: "pages in the React app" },
    ],
    diagram: {
      nodes: [
        { id: "web", label: "React SPA", sub: "8 pages", x: 80, y: 180 },
        { id: "api", label: "Express API", sub: "13 endpoints", x: 245, y: 180 },
        { id: "redis", label: "Redis", sub: "5-10 min TTL", x: 420, y: 70 },
        { id: "mysql", label: "MySQL", sub: "flights, bookings", x: 420, y: 180 },
        { id: "mongo", label: "MongoDB", sub: "document data", x: 420, y: 290 },
        { id: "kafka", label: "Kafka", sub: "request / reply", x: 590, y: 180 },
      ],
      edges: [
        ["web", "api"],
        ["api", "redis"],
        ["api", "mysql"],
        ["api", "mongo"],
        ["api", "kafka"],
      ],
      flow: ["web", "api", "redis", "api", "mysql"],
      flowCaption: "A search checks the Redis cache first and falls through to MySQL on a miss.",
      techs: [
        {
          name: "React",
          path: ["web", "api"],
          caption:
            "8 pages with React Router, Context API and Material UI, talking to the API through an Axios client with an auth-token interceptor.",
        },
        {
          name: "Node.js",
          path: ["web", "api", "mysql"],
          caption: "A Node.js/Express flight service with 13 REST endpoints, Joi validation and soft deletes.",
        },
        {
          name: "MySQL",
          path: ["api", "mysql"],
          caption: "The schema for flights and bookings, with a foreign key and 10 indexes on search and booking columns.",
        },
        {
          name: "Redis",
          path: ["api", "redis", "api"],
          caption: "A Redis cache with 5 to 10 minute TTLs on search, details and reviews.",
        },
        {
          name: "MongoDB",
          path: ["api", "mongo"],
          caption: "MongoDB through Mongoose for the service's document-shaped data.",
        },
        {
          name: "Kafka",
          path: ["api", "kafka", "api"],
          caption:
            "Kafka consumers on 2 request topics reply on response topics, so other services can call the flight service asynchronously. REST keeps serving if Kafka is down.",
        },
      ],
    },
  },
  {
    slug: "financial-network-risk",
    name: "Financial Network Risk",
    tagline: "Finds which institutions in a multi-layer financial network could set off a cascade of failures, and explains why.",
    context: "Big data project, Oct-Nov 2025",
    repo: "https://github.com/yuktaablitz/financial_network_risk_propogation",
    metrics: [
      { value: "19,411", label: "interbank exposures streamed" },
      { value: "4,615", label: "entities in the graph" },
      { value: "7", label: "false positives from the Bloom filter" },
    ],
    diagram: {
      nodes: [
        { id: "s3", label: "AWS S3", sub: "raw exposures", x: 75, y: 180 },
        { id: "kafka", label: "Kafka", x: 200, y: 180 },
        { id: "flink", label: "Flink", sub: "stream processing", x: 330, y: 180 },
        { id: "sketch", label: "Streaming sketches", sub: "Bloom, DGIM, FM", x: 330, y: 65 },
        { id: "neo", label: "Neo4j", sub: "exposure graph", x: 470, y: 180 },
        { id: "lsh", label: "MinHash LSH", sub: "similar entities", x: 470, y: 65 },
        { id: "rf", label: "Random Forest", sub: "cascade risk", x: 470, y: 295 },
        { id: "shap", label: "SHAP", sub: "why it's risky", x: 605, y: 295 },
      ],
      edges: [
        ["s3", "kafka"],
        ["kafka", "flink"],
        ["flink", "sketch"],
        ["flink", "neo"],
        ["neo", "lsh"],
        ["neo", "rf"],
        ["rf", "shap"],
      ],
      flow: ["s3", "kafka", "flink", "neo", "rf", "shap"],
      flowCaption:
        "Exposures stream from S3 through Kafka and Flink into a Neo4j graph. Graph features feed a cascade predictor, and SHAP shows which links drive each score.",
      techs: [
        {
          name: "Kafka",
          path: ["s3", "kafka", "flink", "neo"],
          caption: "Exposures stream through Kafka and Flink from S3 into the Neo4j graph.",
        },
        {
          name: "Bloom filter",
          path: ["flink", "sketch"],
          caption:
            "A Bloom filter sized to the stream (186,056 bits, 7 hashes) flagged 5,805 duplicates against 5,798 real ones, about 30% of writes, with only 7 false positives.",
        },
        {
          name: "Neo4j",
          path: ["flink", "neo"],
          caption: "A graph of 4,615 entities across 15 exposure types, loaded with Neo4j bulk-import CSVs.",
        },
        {
          name: "MinHash LSH",
          path: ["neo", "lsh"],
          caption: "MinHash LSH (100 hashes, 20 bands) finds entities with near-identical counterparties.",
        },
        {
          name: "scikit-learn",
          path: ["neo", "rf"],
          caption:
            "PageRank, betweenness, clustering and exposure feed a 200-tree Random Forest (F1 0.996 against simulated contagion labels).",
        },
        {
          name: "SHAP",
          path: ["rf", "shap"],
          caption: "SHAP explains each institution's score so a risk analyst can see which links drive it.",
        },
        {
          name: "Python",
          path: ["sketch"],
          also: ["lsh"],
          caption:
            "Bloom filter, DGIM, Flajolet-Martin and reservoir sampling are implemented from scratch in Python with mmh3 and bitarray.",
        },
      ],
    },
  },
  {
    slug: "legal-conflict-detector",
    name: "Legal Conflict Detector",
    tagline:
      "Helps arbitration lawyers spot conflicts of interest between an arbitrator and a lawyer, rated under the IBA guidelines by a local LLM.",
    context: "Apr 2025",
    repo: "https://github.com/yuktaablitz/legal-conflict-detector",
    metrics: [
      { value: "3", label: "IBA guideline categories rated" },
      { value: "Local", label: "Mistral via Ollama, no data leaves the machine" },
      { value: "PDF", label: "report export for each check" },
    ],
    diagram: {
      nodes: [
        { id: "ui", label: "Streamlit app", x: 80, y: 180 },
        { id: "web", label: "Bio research", sub: "search + scrape", x: 235, y: 90 },
        { id: "pdf", label: "PDF upload", sub: "PyMuPDF", x: 235, y: 275 },
        { id: "llm", label: "Mistral", sub: "via Ollama", x: 400, y: 180 },
        { id: "tfidf", label: "TF-IDF", sub: "bio overlap", x: 400, y: 65 },
        { id: "verdict", label: "Red / Orange / Green", sub: "with evidence", x: 575, y: 120 },
        { id: "graph", label: "Neo4j graph", sub: "shared affiliations", x: 575, y: 275 },
      ],
      edges: [
        ["ui", "web"],
        ["ui", "pdf"],
        ["web", "llm"],
        ["pdf", "llm"],
        ["web", "tfidf"],
        ["llm", "verdict"],
        ["llm", "graph"],
      ],
      flow: ["ui", "web", "llm", "verdict"],
      flowCaption:
        "Search a name, pull and summarize the bios, and get a Red, Orange or Green rating with the evidence behind it.",
      techs: [
        {
          name: "Ollama (Mistral)",
          path: ["web", "llm", "verdict"],
          caption: "Mistral runs locally through Ollama and rates each pair under the 3 IBA categories, with an explanation and key evidence.",
        },
        {
          name: "BeautifulSoup",
          path: ["ui", "web", "llm"],
          caption: "Searches the web, scrapes the top 2 results and has the LLM summarize each into a short bio.",
        },
        {
          name: "PyMuPDF",
          path: ["ui", "pdf", "llm"],
          caption: "Uploaded resumes and briefs are read with PyMuPDF and scanned for references to the arbitrator.",
        },
        {
          name: "scikit-learn",
          path: ["web", "tfidf"],
          caption: "TF-IDF cosine similarity backs the LLM's verdict with a measurable overlap score.",
        },
        {
          name: "Neo4j",
          path: ["llm", "graph"],
          caption: "People and affiliations are stored in Neo4j and drawn with PyVis, so shared firms show up as connected nodes.",
        },
        {
          name: "Streamlit",
          path: ["ui"],
          also: ["verdict", "graph"],
          caption: "One Streamlit app with search, PDF upload, the relationship graph, a Plotly timeline and PDF export.",
        },
      ],
    },
  },
  {
    slug: "hadoop-nyc-taxi",
    name: "Hadoop NYC Taxi",
    tagline: "Distributed processing of 18.3 million 2018 NYC taxi trips with Hadoop MapReduce and Python streaming.",
    context: "Big data project, Sep 2025",
    repo: "https://github.com/yuktaablitz/hadoop-mapreduce-nyc-taxi",
    metrics: [
      { value: "18.3M", label: "trip records (2.1 GB)" },
      { value: "98.3%", label: "kept after the cleaning job" },
      { value: "3", label: "MapReduce jobs" },
    ],
    diagram: {
      nodes: [
        { id: "files", label: "2 source files", sub: "2.1 GB", x: 75, y: 180 },
        { id: "hdfs", label: "HDFS", x: 205, y: 180 },
        { id: "map", label: "Mappers", sub: "Python streaming", x: 340, y: 180 },
        { id: "shuffle", label: "Shuffle + sort", x: 475, y: 180 },
        { id: "reduce", label: "Reducers", x: 605, y: 180 },
        { id: "yarn", label: "YARN", sub: "pseudo-distributed", x: 340, y: 300 },
        { id: "out", label: "Results", sub: "12 trip segments", x: 605, y: 300 },
      ],
      edges: [
        ["files", "hdfs"],
        ["hdfs", "map"],
        ["map", "shuffle"],
        ["shuffle", "reduce"],
        ["map", "yarn"],
        ["reduce", "out"],
      ],
      flow: ["files", "hdfs", "map", "shuffle", "reduce", "out"],
      flowCaption: "Two differently shaped files land in one HDFS input, mappers detect each format, and reducers aggregate the trips.",
      techs: [
        {
          name: "HDFS",
          path: ["files", "hdfs", "map"],
          caption: "Both source files go into one HDFS input, and each mapper detects the file format by its column count.",
        },
        {
          name: "Hadoop MapReduce",
          path: ["map", "shuffle", "reduce"],
          caption:
            "3 jobs. The cleaning job kept 18,011,493 records (98.3%) and isolated 308,435 dirty and 264 unparseable rows. A map-only job and a 5-reducer job show how keys spread across partitions.",
        },
        {
          name: "Python",
          path: ["map"],
          also: ["reduce"],
          caption: "Mappers and reducers are Python scripts run through Hadoop streaming.",
        },
        {
          name: "YARN",
          path: ["map", "yarn"],
          caption: "HDFS and YARN set up in pseudo-distributed mode on an ARM64 build of Hadoop 3.4.2.",
        },
      ],
    },
  },
];
