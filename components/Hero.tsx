"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { MiniSphere } from "./MiniSphere";
import { HeroExperience } from "./HeroExperience";
import { experience } from "@/content/experience";
import { CompanyMark } from "./CompanyMark";

const ease = [0.2, 0.7, 0.2, 1] as const;

/** The page's one orchestrated entrance: name rises line by line, the photo is revealed bottom-up. */
export function Hero() {
  const reduce = useReducedMotion();
  const { links } = profile;
  const rise = (i: number) =>
    reduce
      ? {}
      : { initial: { y: "105%" }, animate: { y: "0%" }, transition: { duration: 0.9, delay: 0.1 + i * 0.12, ease } };
  const fade = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease } };

  return (
    <section className="grid items-end gap-x-10 gap-y-8 pb-12 pt-10 md:grid-cols-[minmax(0,1fr)_auto] md:pt-14">
      <div>
        <h1 className="font-display text-[clamp(3rem,8vw,6rem)] font-semibold leading-[0.92] tracking-[-0.035em] text-ink">
          {["Yuktaa Sri", "Addanki"].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span className="block" {...rise(i)}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div className="mt-6 flex flex-wrap gap-3" {...fade(0.4)}>
          <MiniSphere groups={skills} count={skills.reduce((n, g) => n + g.skills.length, 0)} />
          <a
            href="#experience"
            className="group inline-flex items-center gap-3 rounded-full border border-line bg-surface py-1.5 pl-2 pr-5 transition-colors hover:border-cobalt"
          >
            <span className="flex -space-x-2">
              {experience.map((c, i) => (
                <span key={c.name} className="rounded-xl ring-2 ring-surface transition-transform group-hover:translate-x-1" style={{ transitionDelay: `${i * 40}ms` }}>
                  <CompanyMark mark={c.mark} color={c.color} size={36} delay={0.5 + i * 0.1} />
                </span>
              ))}
            </span>
            <span className="text-left leading-tight">
              <span className="block font-medium text-ink group-hover:text-cobalt">See my experience</span>
              <span className="block text-sm text-muted">{experience.length} roles, newest first</span>
            </span>
          </a>
        </motion.div>
        <motion.p className="mt-6 max-w-[34ch] text-xl leading-snug text-ink md:text-2xl" {...fade(0.45)}>
          {profile.intro}
        </motion.p>
        <motion.p className="mt-3 max-w-[58ch] leading-relaxed text-muted" {...fade(0.55)}>
          {profile.detail}
        </motion.p>
        <motion.div className="mt-6 flex flex-wrap items-center gap-3" {...fade(0.65)}>
          <a href="#projects" className="rounded-lg bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-cobalt">
            See the projects
          </a>
          {links.resume && (
            <a href={links.resume} download className="rounded-lg border border-ink px-5 py-2.5 font-medium text-ink hover:bg-surface">
              Download resume
            </a>
          )}
          <a className="link px-2 font-medium" href={links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          {links.linkedin && (
            <a className="link px-2 font-medium" href={links.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
          {links.email && (
            <a className="link px-2 font-medium" href={`mailto:${links.email}`}>
              Email
            </a>
          )}
        </motion.div>
      </div>
      <div className="relative mx-auto w-[min(62vw,270px)] md:mx-0">
        <motion.div
          className="relative aspect-[4/5] overflow-hidden rounded-t-full border-[1.5px] border-ink bg-cobalt-soft"
          initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
          animate={{ clipPath: "inset(0% 0 0 0)" }}
          transition={{ duration: 1.1, delay: 0.25, ease }}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, delay: 0.25, ease }}
          >
            <Image src={profile.photo} alt={profile.photoAlt} fill priority sizes="300px" className="object-cover" />
          </motion.div>
        </motion.div>
        <motion.span
          aria-hidden
          className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-[1.5px] border-ink bg-saffron"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 14, delay: 1.2 }}
        />
      </div>
      <div className="md:col-span-2">
        <HeroExperience />
      </div>
    </section>
  );
}
