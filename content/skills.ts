import type { SkillGroup } from "./types";

// `match` strings are looked up in every project's tech names to show "Used in".
export const skills: SkillGroup[] = [
  {
    name: "Languages",
    skills: [
      { label: "Python" },
      { label: "TypeScript" },
      { label: "JavaScript" },
      { label: "SQL", match: ["sql"] },
      { label: "Java", note: "Taught core Java to students in Hyderabad for over a year (2021-2023)." },
      { label: "C++", note: "Health Observatory, an undergrad ESP32 health monitor with an Unreal Engine visualizer." },
    ],
  },
  {
    name: "Backend and systems",
    skills: [
      { label: "FastAPI" },
      { label: "Node.js" },
      { label: "REST APIs" },
      { label: "Kafka" },
      { label: "Redis" },
      { label: "Microservices" },
    ],
  },
  {
    name: "AI and ML",
    skills: [
      { label: "LLM agents", match: ["uagents", "agent hooks", "agentverse", "droid"] },
      { label: "RAG" },
      { label: "Fine-tuning (LoRA)", match: ["lora"] },
      { label: "vLLM" },
      { label: "PyTorch" },
      { label: "scikit-learn" },
      { label: "TensorFlow/Keras", match: ["keras"] },
      { label: "Ollama" },
    ],
  },
  {
    name: "Data",
    skills: [
      { label: "Hadoop", match: ["hadoop", "hdfs", "yarn"] },
      { label: "Streaming algorithms", match: ["bloom", "minhash"] },
      { label: "pandas" },
      { label: "MySQL" },
      { label: "MongoDB" },
      { label: "Neo4j" },
      { label: "SQLite" },
      { label: "Power BI" },
    ],
  },
  {
    name: "Cloud and tools",
    skills: [
      { label: "AWS" },
      { label: "Docker" },
      { label: "Convex" },
      { label: "Postman Flows", match: ["postman"] },
      { label: "Git" },
      { label: "Excel VBA" },
      { label: "Alteryx" },
    ],
  },
];
