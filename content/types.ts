// One schema for everything the site renders. Edit content here, not in components.

/** A box in an architecture diagram. x/y are the box centre in a 680 x 360 canvas. */
export type DiagramNode = {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
};

/** How one technology was used: the nodes it lights up, in the order data moves. */
export type TechUse = {
  name: string;
  /** Node ids in the order a request/data packet travels. One id = that box pulses. */
  path: string[];
  /** Extra boxes to highlight without the packet passing through them. */
  also?: string[];
  caption: string;
};

export type Diagram = {
  nodes: DiagramNode[];
  edges: [string, string][];
  /** The end-to-end path shown before any tech is picked. */
  flow: string[];
  flowCaption: string;
  techs: TechUse[];
};

export type Metric = { value: string; label: string };

export type Award = {
  /** Short label shown beside the trophy, e.g. "3rd place, Cal Hacks 12.0". */
  label: string;
  /** trophy = placed, finalist or defended; flag = built at a hackathon without a placing. */
  icon: "trophy" | "flag";
};

export type Project = {
  slug: string;
  name: string;
  award?: Award;
  tagline: string;
  /** Where and when: event, date, team size. */
  context: string;
  /** For team projects: exactly what Yuktaa built. */
  myPart?: string;
  repo?: string;
  /** Live deployment, if there is one. */
  demo?: string;
  /** LinkedIn post about the project (photos, demo, write-up). */
  linkedinPost?: string;
  /** YouTube video id of a demo; shows a "Watch the demo" tab. */
  youtube?: string;
  /** Path or URL of a short screen recording (mp4/webm). Shows a "Watch it run" tab. */
  video?: string;
  metrics: Metric[];
  diagram: Diagram;
};

export type Role = {
  title: string;
  start: string;
  end: string;
  summary?: string;
  bullets: string[];
  tech: string[];
};

export type Company = {
  name: string;
  /** Short lettermark and colour for the company tile (not the real logo). */
  mark: string;
  color: string;
  location: string;
  /** Photos from the job (office, team, badge). Put files in /public/images/experience. */
  images: { src: string; alt: string }[];
  roles: Role[];
};

export type Hackathon = {
  date: string;
  event: string;
  result: string;
  project: string;
  projectSlug?: string;
  /** Demo video link for the event. */
  demoVideo?: string;
  /** LinkedIn post about the event. */
  linkedinPost?: string;
  note: string;
  won: boolean;
};

export type OpenSource = {
  repo: string;
  url: string;
  what: string;
  status: string;
  merged: boolean;
};

export type SkillGroup = {
  name: string;
  /** label shown; match = strings looked for in project tech names (case-insensitive). */
  skills: { label: string; match?: string[]; note?: string }[];
};
