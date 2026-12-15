import Image from "next/image";
import { notFound } from "next/navigation";
import ProjectIntro from "@/components/ProjectIntro";
import Reveal from "@/components/Reveal";
import RiseText from "@/components/RiseText";
import RollText from "@/components/RollText";
import ShotRail from "@/components/ShotRail";
import TransitionLink from "@/components/TransitionLink";
import VideoBackdrop from "@/components/VideoBackdrop";
import { projects, site, type Project, type Story } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return { title: `${project?.title ?? "Project"} — ${site.name}`, description: project?.summary };
}

// Every project's address is listed above (generateStaticParams), so the page
// reads it directly and is built whole ahead of time. (A <Suspense> around it
// made the page arrive in two parts: the footer first, near the top, then the
// project pushing it down.)
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  return <Detail slug={slug} />;
}

// A neighbouring project: thumbnail, title and an arrow that slides on hover.
function Neighbour({ project, label, arrow }: { project: Project; label: string; arrow: "←" | "→" }) {
  const thumb = project.shots[0];
  return (
    <TransitionLink
      href={`/work/${project.slug}`}
      className={`glass glass-hover group flex items-center gap-5 rounded-3xl p-4 md:p-5 ${arrow === "→" ? "flex-row-reverse text-right" : ""}`}
    >
      <span className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-cream/10 bg-spruce/20 md:h-24 md:w-32">
        {/* With a reel: its poster, playing while the link is pointed at or focused */}
        {project.video ? (
          <VideoBackdrop video={project.video} fallback={thumb} mode="hover" dim={0} vignette={false} sizes="128px" />
        ) : (
          thumb && <Image src={thumb.src} alt="" fill sizes="128px" className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-110" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-accent text-[13px] text-cream/65">{label}</span>
        <span className="mt-1.5 block truncate font-display text-xl transition-colors duration-300 group-hover:text-gold md:text-2xl">{project.title}</span>
        <span className="mt-1 block text-xs text-cream/70 md:text-cream/55">{project.kind}, {project.year}</span>
      </span>
      <span
        aria-hidden
        className={`order-first hidden px-2 text-xl text-cream/70 md:text-cream/50 transition-all duration-300 group-hover:text-gold sm:block ${arrow === "→" ? "group-hover:translate-x-1.5" : "group-hover:-translate-x-1.5"}`}
      >
        {arrow}
      </span>
    </TransitionLink>
  );
}

const STORY_LINES = [
  ["problem", "The problem"],
  ["built", "What I built"],
  ["outcome", "What happened"],
] as const;

// The project's three short lines under its opening screen: the heading on the
// left, and on the right each line beside a small caption naming it, rising
// into view one after another.
function StoryLines({ story }: { story: Story }) {
  return (
    <section aria-labelledby="story-title" className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
      <Reveal>
        <h2 id="story-title" className="font-display text-3xl md:text-5xl">
          <RiseText text="How it came together" />
        </h2>
      </Reveal>
      <dl className="border-t border-cream/12">
        {STORY_LINES.map(([key, label], i) => (
          <Reveal key={key} delay={i * 0.08} className="grid gap-2 border-b border-cream/12 py-6 md:grid-cols-[9rem_1fr] md:gap-8">
            <dt className="font-accent text-sm text-cream/70">{label}</dt>
            <dd className="max-w-2xl text-[15px] leading-relaxed text-cream/90 md:text-lg md:text-cream/85">{story[key]}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

function Detail({ slug }: { slug: string }) {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const prev = projects[(index - 1 + projects.length) % projects.length];

  return (
    <>
      <ProjectIntro project={project} index={index} total={projects.length} />

      {project.story && <StoryLines story={project.story} />}

      {project.shots.length > 1 && <ShotRail shots={project.shots} platform={project.platform} />}

      <section aria-label="More projects" className="mt-24 lg:mt-32">
        <Reveal className="flex items-end justify-between gap-6">
          <h2 className="font-display text-3xl md:text-5xl">
            <RiseText text="More projects" />
          </h2>
          <TransitionLink href="/work" className="font-accent text-xs text-gold"><RollText>See all projects</RollText></TransitionLink>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6">
          <Reveal><Neighbour project={prev} label="Previous project" arrow="←" /></Reveal>
          <Reveal delay={0.08}><Neighbour project={next} label="Next project" arrow="→" /></Reveal>
        </div>
      </section>
    </>
  );
}
