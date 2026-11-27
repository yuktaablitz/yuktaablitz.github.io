import type { Hackathon, OpenSource } from "./types";

// Newest first.
export const hackathons: Hackathon[] = [
  {
    date: "Nov 2026",
    event: "Drexathon by Nace AI",
    result: "Finalist",
    project: "Airlock",
    projectSlug: "airlock",
    demoVideo: "https://youtu.be/WQ2wSw1bq8Q",
    note: "Solo, under 4 hours. Presented an inbound prompt-injection firewall for AI agents.",
    won: true,
  },
  {
    date: "Oct 2026",
    event: "Cal Hacks 13.0",
    result: "3rd prize, Fetch.ai track",
    project: "Travel Assist AI",
    projectSlug: "travel-assist-ai",
    demoVideo: "https://youtu.be/M3fWzGOPadU",
    note: "Team of 2. I built the 12 agents, the LLM router and the Convex backend.",
    won: true,
  },
  {
    date: "Sep 2026",
    event: "HP Edge AI Hackathon",
    result: "Participant",
    project: "NanoInspect",
    projectSlug: "nanoinspect",
    note: "Fine-tuned two vision-language models to run fully offline on an HP ZGX Nano.",
    won: false,
  },
  {
    date: "Oct 2025",
    event: "Cal Hacks 12.0",
    result: "3rd place",
    project: "CryptoAgent CFO",
    projectSlug: "cryptoagent-cfo",
    demoVideo: "https://youtu.be/6Pv9YAOo3Ic",
    note: "Solo, 48 hours. Won with deep use of Postman Flows, which led to my Postman internship.",
    won: true,
  },
];

export const openSource: OpenSource[] = [
  {
    repo: "nace-ai/intern",
    url: "https://github.com/nace-ai/intern",
    what: "Tool-result guard that screens every tool output for indirect prompt injection before the agent reads it.",
    status: "Merged in PR #95, released in v0.38.0",
    merged: true,
  },
  {
    repo: "meltano/meltano",
    url: "https://github.com/meltano/meltano/pull/9240",
    what: "ETL data cleaner that drops null fields and normalizes names, with a Pydantic config validator and 5 unit tests.",
    status: "PR #9240 submitted, closed without merging",
    merged: false,
  },
];
