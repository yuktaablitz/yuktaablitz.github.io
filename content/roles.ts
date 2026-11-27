// "Hiring for a role?" — what to look at first for each kind of opening.

export const facts = [
  { value: "Dec 2026", label: "Graduating with an M.S. from San José State University" },
  { value: "16 months", label: "Industry experience at Postman Inc. and Experian" },
  { value: "3", label: "Hackathon prizes and finals, including 2 at Cal Hacks" },
  { value: "v0.38.0", label: "Open-source release that ships my merged code (Nace AI Intern)" },
];

export type RoleFit = {
  id: string;
  label: string;
  /** One line on why this background fits the role. */
  pitch: string;
  experience: { company: string; line: string };
  projects: { slug: string; why: string }[];
  skills: string[];
};

export const roles: RoleFit[] = [
  {
    id: "backend",
    label: "Backend / software engineer",
    pitch: "I've shipped production features, built APIs and event-driven services, and debugged issues that crossed several services.",
    experience: {
      company: "Postman Inc.",
      line: "Shipped the CI/CD flow runner as an Enterprise feature in 3 months, merging 16 PRs across 3 repositories.",
    },
    projects: [
      { slug: "kayak-clone", why: "13 REST endpoints, MySQL with 10 indexes, Redis caching and Kafka request/reply." },
      { slug: "travel-assist-ai", why: "12 stateless agents on one shared state; 685 actions at a 0.7% error rate." },
      { slug: "nanoinspect", why: "FastAPI service with 30+ endpoints and a store-and-forward outbox for outages." },
    ],
    skills: ["Python", "TypeScript", "Node.js", "FastAPI", "Kafka", "Redis", "MySQL", "AWS"],
  },
  {
    id: "ai-ml",
    label: "AI / ML engineer",
    pitch: "I fine-tune and serve models, and I measure them carefully: leak-free evaluation, calibration and baselines.",
    experience: {
      company: "Postman Inc.",
      line: "Built tooling for Postman Flows, a visual API and AI-agent workflow builder, used by Enterprise customers.",
    },
    projects: [
      { slug: "nanoinspect", why: "LoRA fine-tuning lifted ROC-AUC from 0.956 to 0.988; vLLM cut a decision from 45 s to 6.4 s." },
      { slug: "airlock", why: "Leakage-free benchmark: F1 0.971 vs 0.898 for an LLM guard, calibrated to ECE 0.008." },
      { slug: "thesis", why: "8 model families on one leak-free protocol; 74.7% on an untouched 11-month test." },
    ],
    skills: ["PyTorch", "Fine-tuning (LoRA)", "vLLM", "scikit-learn", "RAG", "Python"],
  },
  {
    id: "agents",
    label: "LLM / agents engineer",
    pitch: "I build agent systems that do real work safely: routing, payments with approval, and guards against prompt injection.",
    experience: {
      company: "Postman Inc.",
      line: "Moved runtime memory limits into the core runtime so long-running agent flows stop safely instead of crashing.",
    },
    projects: [
      { slug: "airlock", why: "Attack success fell from 30% to 0% while agents kept 85% task success; merged upstream." },
      { slug: "travel-assist-ai", why: "12 Fetch.ai agents behind an LLM router, with idempotent payments." },
      { slug: "cryptoagent-cfo", why: "Plain-English requests turned into a priced, risk-aware sell plan in under 3 s." },
    ],
    skills: ["LLM agents", "RAG", "Ollama", "vLLM", "FastAPI", "Postman Flows"],
  },
  {
    id: "data",
    label: "Data engineer",
    pitch: "I've moved enterprise data into decisions, and built streaming and batch pipelines that are honest about their data.",
    experience: {
      company: "Experian",
      line: "Built Python and SQL jobs from Oracle and internal APIs, and automated renewals so they ran at least 30% faster.",
    },
    projects: [
      { slug: "financial-network-risk", why: "Streamed 19,411 exposures through Kafka and Flink into Neo4j; Bloom filter with 7 false positives." },
      { slug: "hadoop-nyc-taxi", why: "18.3M records on Hadoop; the cleaning job kept 98.3%." },
      { slug: "thesis", why: "Pipelines from 4 public APIs with every input aligned to its real publication time." },
    ],
    skills: ["SQL", "Kafka", "Hadoop", "pandas", "Neo4j", "MongoDB", "Power BI"],
  },
  {
    id: "fullstack",
    label: "Full-stack engineer",
    pitch: "I've worked across a React/TypeScript web app, a Node.js CLI and a JavaScript runtime in the same feature.",
    experience: {
      company: "Postman Inc.",
      line: "Shipped one feature end to end across the React web app, the Node.js CLI and the JavaScript runtime.",
    },
    projects: [
      { slug: "kayak-clone", why: "8-page React app on a Node.js/Express API with MySQL, MongoDB and Redis." },
      { slug: "nanoinspect", why: "5-tab operator app with live camera, heatmaps and streamed model output." },
      { slug: "cryptoagent-cfo", why: "Single-page UI on a FastAPI agent, built solo in 48 hours." },
    ],
    skills: ["React", "TypeScript", "JavaScript", "Node.js", "FastAPI", "MySQL"],
  },
  {
    id: "fintech",
    label: "Fintech / risk engineer",
    pitch: "I worked at a global credit-reporting company and keep building around money, risk and fraud.",
    experience: {
      company: "Experian",
      line: "Turned license and spend data into decisions on ~15 renewals worth hundreds of millions of dollars.",
    },
    projects: [
      { slug: "financial-network-risk", why: "Cascade-risk model over 15 exposure types, explained with SHAP." },
      { slug: "cryptoagent-cfo", why: "Risk-aware liquidation plans with guardrails on over-selling." },
      { slug: "airlock", why: "Stopped an invoice \"bank account changed\" attack 5 out of 5 times." },
    ],
    skills: ["Python", "SQL", "Power BI", "scikit-learn", "Kafka"],
  },
];
