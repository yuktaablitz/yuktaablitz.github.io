import type { Company } from "./types";

export const experience: Company[] = [
  {
    name: "San José State University",
    mark: "SJSU",
    color: "#0f5ea8",
    location: "San Jose, CA",
    images: [],
    roles: [
      {
        title: "Instructional Student Assistant",
        start: "Aug 2026",
        end: "Present",
        summary: "I mentor graduate students in DATA 200: Advanced Mathematics for Data Analytics.",
        bullets: [
          "Mentor graduate students in **1** graduate course on linear algebra, probability and optimization.",
          "Design and grade Python lab assignments across a **16**-week semester, turning common mistakes into review sessions.",
        ],
        tech: ["Python", "Linear algebra", "Probability", "Optimization", "Mentoring"],
      },
    ],
  },
  {
    name: "Postman Inc.",
    mark: "P",
    color: "#e8552b",
    location: "New York, NY",
    images: [],
    roles: [
      {
        title: "Software Engineering Intern, Flows",
        start: "May 2026",
        end: "Aug 2026",
        summary:
          "I came up with the CI/CD flow runner for Postman Flows and shipped it as an Enterprise feature inside the internship.",
        bullets: [
          "Shipped the CI/CD flow runner for Postman Flows as an Enterprise feature in **3** months, taking it from idea through design, build and deployment.",
          "Built the TypeScript code-generation service and the CLI command builders (`postman flows trigger/run`), merging **16** PRs across **3** repositories: the React web app, the Node.js CLI and the JavaScript runtime.",
          "Debugged a production authentication-header bug across microservices and moved runtime memory limits (**80%** warning, **100%** abort) into the core runtime so runaway flows stop safely.",
          "Shipped self-hosted runs on the Flows Private Runner behind a feature flag, taking an Enterprise customer from proof of concept to production in **3** weeks.",
        ],
        tech: ["TypeScript", "Node.js", "React", "REST APIs", "Microservices", "AWS", "Feature flags", "Jira"],
      },
    ],
  },
  {
    name: "Experian",
    mark: "E",
    color: "#26478d",
    location: "Hyderabad, India (Remote)",
    images: [],
    roles: [
      {
        title: "Software Engineer",
        start: "Dec 2023",
        end: "Jan 2025",
        summary:
          "Turned raw license and usage data into renewal decisions for about 15 enterprise software deals worth hundreds of millions of dollars, and automated the workflow so renewals ran at least 30% faster.",
        bullets: [
          "Built Python and SQL jobs that pulled software license usage from Oracle and internal REST APIs for **~15** enterprise renewals with Microsoft, IBM and Cloudera.",
          "Reengineered a manual Excel renewal workflow into VBA macros and Alteryx pipelines, making each renewal at least **30%** faster.",
          "Turned license usage across **3+** regions (APAC, EMEA and others) into Power BI dashboards that leadership and the CFO used to size each deal.",
          "Automated data checks that caught mismatched and duplicate license records before they reached a renewal, and tuned slow Oracle SQL queries.",
          "Wrote usage and compliance policies into Enterprise License Agreements for **2** separate Microsoft deals (Microsoft 365 and Azure).",
        ],
        tech: ["Python", "SQL", "Oracle", "Power BI", "Excel VBA", "Alteryx", "REST APIs"],
      },
    ],
  },
];
