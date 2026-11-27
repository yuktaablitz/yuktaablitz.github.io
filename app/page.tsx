import { Hero } from "@/components/Hero";
import { RoleFit } from "@/components/RoleFit";
import { Reveal } from "@/components/Motion";
import { Community } from "@/components/Community";
import { ContactForm } from "@/components/ContactForm";
import { Experience } from "@/components/Experience";
import { ProjectPanel } from "@/components/ProjectPanel";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { ScrollRail } from "@/components/ScrollRail";
import { MusicPlayer } from "@/components/MusicPlayer";
import { SkillSphere } from "@/components/SkillSphere";
import { ThesisChart } from "@/components/ThesisChart";
import { VisitCounter } from "@/components/VisitCounter";
import { hackathons, openSource } from "@/content/community";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { chestXray, thesis } from "@/content/research";
import { skills } from "@/content/skills";
import { isPages } from "@/lib/deploy";

const nav = [
  ["hiring", "Role fit"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["research", "Research"],
  ["skills", "Skills"],
  ["hackathons", "Hackathons"],
  ["contact", "Contact"],
] as const;

export default function Home() {
  const { links } = profile;

  return (
    <>
      <ScrollRail />
      <MusicPlayer />
      <header className="sticky top-0 z-20 border-b border-line/70 bg-paper/90 backdrop-blur">
        <nav className="mx-auto flex max-w-[1160px] items-center gap-6 px-5 py-3 md:px-8" aria-label="Sections">
          <a href="#top" className="shrink-0 font-display text-lg font-semibold text-ink">
            {profile.shortName}
          </a>
          <ul className="-mr-5 flex flex-1 gap-5 overflow-x-auto pr-5 text-sm text-muted md:justify-end">
            {nav.map(([id, label]) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} className="hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-[1160px] px-5 md:px-8">
        <Hero />

        <Section id="hiring" title="Hiring for a role?" intro="Here's the short version. Pick the role you're filling to see the experience and projects that match it.">
          <RoleFit />
        </Section>

        <Section id="experience" title="Experience" intro="Open a role to see what I built there.">
          <Experience companies={experience} />
        </Section>

        <Section
          id="projects"
          title="Projects"
          intro="Each diagram is the project's real architecture. Pick a technology and the moving dot traces where it runs and what it did."
        >
          <ProjectShowcase projects={projects} />
        </Section>

        <Section id="research" title="Research" intro="My thesis, and a retrieval project on medical imaging.">
          <div className="space-y-16">
            <div>
              <ProjectPanel project={thesis.project} listen />
              <div className="mt-8 rounded-2xl border border-line bg-surface p-5 md:max-w-[640px]">
                <ThesisChart bars={thesis.bars} />
              </div>
            </div>
            <div className="border-t border-line pt-14">
              <ProjectPanel project={chestXray} listen />
            </div>
          </div>
        </Section>

        <Section id="skills" title="Skills" intro="A map of what I work with. Spin it, open any node to see where I used that skill, and jump to it in the project.">
          <SkillSphere groups={skills} />
        </Section>

        <Section id="hackathons" title="Hackathons and open source" intro="Four hackathons: three placed or reached the final, and one project's code was merged into an open-source agent.">
          <Community hackathons={hackathons} openSource={openSource} />
        </Section>

        <Section id="contact" title="Get in touch" intro="I graduate in December 2026 and I'm looking for software engineering and AI engineering roles.">
          <div className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="space-y-3 text-lg">
              <p className="max-w-[36ch] leading-relaxed text-ink/90">
                Send a note about a role or a team. The form goes straight to my inbox.
              </p>
              {links.resume && (
                <p>
                  <a className="link" href={links.resume} download>
                    Download my resume (PDF)
                  </a>
                </p>
              )}
              <p>
                <a className="link" href={links.github} target="_blank" rel="noreferrer">
                  github.com/yuktaablitz
                </a>
              </p>
              {links.linkedin && (
                <p>
                  <a className="link" href={links.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                </p>
              )}
              {links.email && (
                <p>
                  <a className="link" href={`mailto:${links.email}`}>
                    {links.email}
                  </a>
                </p>
              )}
            </div>
            {links.email && <ContactForm to={links.email} />}
          </div>
        </Section>
      </main>

      <footer className="mx-auto mt-24 max-w-[1160px] border-t border-line px-5 py-8 text-sm text-muted md:px-8">
        <p className="flex flex-wrap gap-x-2">
          <span>Built by {profile.name} with Next.js, deployed on {isPages ? "GitHub Pages" : "Vercel"}.</span>
          {!isPages && <VisitCounter />}
        </p>
      </footer>
    </>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 pt-24">
      <Reveal className="mb-10 max-w-[62ch]">
        <h2 id={`${id}-h`} className="font-display text-4xl font-semibold tracking-[-0.02em] text-ink md:text-5xl">
          {title}
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-muted">{intro}</p>
      </Reveal>
      {children}
    </section>
  );
}
