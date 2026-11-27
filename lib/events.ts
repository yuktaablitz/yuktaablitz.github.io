"use client";

export const SELECT_PROJECT = "portfolio:select-project";
export type SelectDetail = { slug: string; tech?: string };

/** Lets any section (skills, hackathons) open a project, and optionally a tech, wherever it is shown. */
export function selectProject(slug: string, tech?: string) {
  window.dispatchEvent(new CustomEvent<SelectDetail>(SELECT_PROJECT, { detail: { slug, tech } }));
}
