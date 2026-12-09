import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  X,
} from 'lucide-react';
import {
  EXPERIENCE_DATA,
  PORTFOLIO_IMAGES,
  PROJECTS_DATA,
  ProjectItem,
} from '../data/portfolioData';
import { Reveal } from './Reveal';

type ProjectFilter = 'All' | ProjectItem['category'];
const PROJECT_FILTERS: ProjectFilter[] = ['All', 'WooCommerce', 'Elementor Pro', 'Custom ACF'];

interface TiltCardProps {
  project: ProjectItem;
  onOpen: (project: ProjectItem) => void;
}

const ProjectRoundSlideCard: React.FC<TiltCardProps> = ({ project, onOpen }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -y * 5,
      ry: x * 6,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 80ms linear',
      }}
      className="group grid grid-cols-1 items-center gap-8 rounded-[40px] border border-white/12 bg-[#320B10] p-6 shadow-sm md:p-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* Round / Circular Project Preview Portal */}
      <div className="flex items-center justify-center lg:col-span-5">
        <button
          type="button"
          onClick={() => onOpen(project)}
          aria-label={`Open ${project.title} case study`}
          className="relative flex aspect-square w-full max-w-[340px] items-center justify-center rounded-full border-2 border-[#F87171]/35 bg-[#24070A] p-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171]"
        >
          <div className="h-full w-full overflow-hidden rounded-full border border-white/12 bg-[#1A0407] shadow-inner">
            {!imgError ? (
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#320B10] to-[#4B1017] p-6 text-center">
                <span className="font-display text-lg font-bold text-[#FFF5F5]">
                  {project.client}
                </span>
                <span className="mt-1 text-xs text-[#E6C4C7]">{project.category}</span>
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Editorial Details Column */}
      <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#E6C4C7]">
            <span>
              {project.client} <span aria-hidden="true">·</span> {project.category}{' '}
              <span aria-hidden="true">·</span> {project.year}
            </span>
            <span className="font-mono-tabular font-semibold text-[#FCA5A5]">
              {project.liveLabel}
            </span>
          </div>

          <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-[#FFF5F5] md:text-3xl [text-wrap:balance]">
            {project.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-[#E6C4C7]">{project.summary}</p>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-3 gap-4 border-y border-white/12 py-5">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <div className="font-display font-mono-tabular text-xl font-bold text-[#FCA5A5] md:text-2xl">
                {m.value}
              </div>
              <div className="text-xs text-[#E6C4C7]">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Stack + Rounded Primary Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#E6C4C7]">
            {project.stack.map((tech, idx) => (
              <React.Fragment key={tech}>
                <span>{tech}</span>
                {idx < project.stack.length - 1 && (
                  <span className="mx-1.5 text-[#F87171]" aria-hidden="true">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpen(project)}
            className="inline-flex items-center gap-2 rounded-full accent-gradient border border-[#FCA5A5]/20 px-6 py-3 text-xs font-semibold text-white hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Case Study</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ExperienceAndProjects: React.FC = () => {
  const [selectedExpId, setSelectedExpId] = useState(EXPERIENCE_DATA[0].id);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('All');
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [autoSlide, setAutoSlide] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const experienceRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: experienceRef,
    offset: ['start end', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const selectedExp = EXPERIENCE_DATA.find((e) => e.id === selectedExpId) ?? EXPERIENCE_DATA[0];
  const activeExpBgImage =
    selectedExp.id === 'codestthinker' ? PORTFOLIO_IMAGES.saas : PORTFOLIO_IMAGES.workspace;

  const filteredProjects =
    projectFilter === 'All'
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === projectFilter);

  const safeIndex = slideIndex < filteredProjects.length ? slideIndex : 0;
  const currentProject = filteredProjects[safeIndex] ?? filteredProjects[0];

  const handleFilterChange = (cat: ProjectFilter) => {
    setProjectFilter(cat);
    setSlideDir(1);
    setSlideIndex(0);
  };

  const goPrev = () => {
    if (filteredProjects.length <= 1) return;
    setSlideDir(-1);
    setSlideIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);
  };

  const goNext = () => {
    if (filteredProjects.length <= 1) return;
    setSlideDir(1);
    setSlideIndex((prev) => (prev + 1) % filteredProjects.length);
  };

  useEffect(() => {
    if (!autoSlide || isHovered || activeProject || filteredProjects.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setSlideDir(1);
      setSlideIndex((prev) => (prev + 1) % filteredProjects.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoSlide, isHovered, activeProject, filteredProjects.length]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  return (
    <>
      {/* SECTION 4: WORK EXPERIENCE (Dark Crimson with Animated Website Background) */}
      <section
        ref={experienceRef}
        id="experience"
        className="relative overflow-hidden border-t border-white/10 bg-[#210609] py-20 text-[#FFF5F5] lg:py-28"
      >
        {/* Scroll-Parallax + Ambient Motion Website Background */}
        <motion.div
          aria-hidden="true"
          style={{ y: bgParallaxY }}
          className="pointer-events-none absolute -inset-y-14 inset-x-0 z-0 overflow-hidden"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={activeExpBgImage}
              src={activeExpBgImage}
              alt=""
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{
                opacity: 0.24,
                scale: [1.06, 1.13, 1.06],
                x: ['-1.5%', '1.5%', '-1.5%'],
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                scale: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
                x: { duration: 26, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="h-full w-full object-cover will-change-transform"
            />
          </AnimatePresence>
          {/* Measured dark red contrast scrim so foreground typography stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#210609]/88 via-[#210609]/76 to-[#210609]/92" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(220,38,38,0.18),transparent_58%)]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">04. Work Experience</p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                Production agency engineering at CodestThinker &amp; Codehub.
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Interactive Company Selector */}
            <div className="flex flex-col gap-3 lg:col-span-4">
              {EXPERIENCE_DATA.map((exp) => {
                const active = exp.id === selectedExp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedExpId(exp.id)}
                    className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-colors shadow-sm cursor-pointer ${
                      active
                        ? 'border-[#F87171] bg-[#360C12] shadow-md shadow-black/25'
                        : 'border-white/12 bg-[#2B080D]/85 hover:border-[#F87171]/45 hover:bg-[#360C12]'
                    }`}
                  >
                    <span className="font-mono-tabular text-xs font-semibold text-[#FCA5A5]">
                      {exp.period}
                    </span>
                    <span className="mt-1 font-display text-xl font-bold text-[#FFF5F5]">
                      {exp.company}
                    </span>
                    <span className="mt-0.5 text-sm text-[#E6C4C7]">{exp.role}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Role Deep-Dive */}
            <Reveal key={selectedExp.id} className="lg:col-span-8">
              <div className="rounded-2xl border border-white/12 bg-[#320B10]/95 p-8 shadow-lg shadow-black/25 lg:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/12 pb-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#FCA5A5]">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      <span>{selectedExp.location}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#FFF5F5] lg:text-3xl">
                      {selectedExp.role} — {selectedExp.company}
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-sm font-medium text-[#E6C4C7]">
                    {selectedExp.period}
                  </span>
                </div>

                <p className="mt-6 text-base leading-relaxed tracking-wide text-[#E6C4C7]">
                  {selectedExp.summary}
                </p>

                <ul className="mt-6 space-y-4">
                  {selectedExp.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed tracking-wide text-[#FFF5F5]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-white/12 pt-5 text-xs font-medium text-[#E6C4C7]">
                  <span className="font-semibold text-[#FFF5F5]">Core Stack: </span>
                  {selectedExp.stack.map((s, i) => (
                    <React.Fragment key={s}>
                      <span>{s}</span>
                      {i < selectedExp.stack.length - 1 && (
                        <span className="mx-1.5 text-[#F87171]" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 5: FEATURED PROJECTS (Deep Garnet + Round-Shape Slider) */}
      <section id="projects" className="border-t border-white/10 bg-[#190407] py-20 text-[#FFF5F5] lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">05. Featured Projects</p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Selected WordPress &amp; WooCommerce launches.
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter projects by platform"
                className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/12 bg-[#28080C] p-1.5"
              >
                {PROJECT_FILTERS.map((cat) => {
                  const active = projectFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleFilterChange(cat)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#991B1B] text-white'
                          : 'text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Main Interactive Slider Viewport */}
          <div
            className="mt-12"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                {currentProject && (
                  <motion.div
                    key={currentProject.id}
                    initial={{ opacity: 0, x: slideDir * 42 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: slideDir * -42 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ProjectRoundSlideCard project={currentProject} onOpen={setActiveProject} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Slider Controls + Circular Thumbnail Strip */}
            <div className="mt-8 flex flex-col items-center justify-between gap-6 sm:flex-row">
              {/* Circular Avatar Thumbnails */}
              <div className="flex items-center gap-3" role="tablist" aria-label="Select project slide">
                {filteredProjects.map((proj, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide ${idx + 1}: ${proj.client}`}
                      onClick={() => {
                        setSlideDir(idx >= safeIndex ? 1 : -1);
                        setSlideIndex(idx);
                      }}
                      className={`relative h-14 w-14 overflow-hidden rounded-full border-2 transition-all cursor-pointer ${
                        active
                          ? 'scale-105 border-[#F87171] ring-4 ring-[#EF4444]/20'
                          : 'border-white/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={proj.image}
                        alt={proj.client}
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Circular Navigation Controls & Counter */}
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-xs font-semibold text-[#E6C4C7]">
                  0{safeIndex + 1} / 0{filteredProjects.length}
                </span>

                {filteredProjects.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAutoSlide((prev) => !prev)}
                      aria-label={autoSlide ? 'Pause project slider' : 'Play project slider'}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#320B10] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                    >
                      {autoSlide ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous project"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#320B10] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next project"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full accent-gradient border border-[#FCA5A5]/20 text-white hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Case Study Lightbox Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-8"
          onClick={() => setActiveProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#26080B] p-6 text-[#FFF5F5] md:p-10"
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project case study"
              className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#360C12] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <p className="text-xs font-medium text-[#E6C4C7]">
                {activeProject.client} <span aria-hidden="true">·</span> {activeProject.category}{' '}
                <span aria-hidden="true">·</span> {activeProject.year}
              </p>
              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-bold text-[#FFF5F5] md:text-3xl"
              >
                {activeProject.title}
              </h3>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-white/12 bg-[#1A0407]">
              <img
                src={activeProject.image}
                alt={activeProject.title}
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/12 py-5">
              {activeProject.metrics.map((m) => (
                <div key={m.label}>
                  <div className="font-display font-mono-tabular text-2xl font-bold text-[#FCA5A5]">
                    {m.value}
                  </div>
                  <div className="text-xs font-medium text-[#E6C4C7]">{m.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h4 className="font-display text-sm font-bold text-[#FFF5F5]">The Challenge</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#E6C4C7]">{activeProject.challenge}</p>
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-[#FFF5F5]">Engineering Solution</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#E6C4C7]">{activeProject.solution}</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/12 bg-[#320B10] p-5">
              <div className="text-xs font-semibold text-[#FCA5A5]">Verified Outcome</div>
              <p className="mt-1 text-sm font-medium text-[#FFF5F5]">{activeProject.outcome}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#E6C4C7]">
                {activeProject.stack.map((t, i) => (
                  <React.Fragment key={t}>
                    <span>{t}</span>
                    {i < activeProject.stack.length - 1 && (
                      <span className="mx-1.5 text-[#F87171]" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <a
                href="#contact"
                onClick={() => setActiveProject(null)}
                className="inline-flex items-center gap-2 rounded-xl accent-gradient border border-[#FCA5A5]/20 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95"
              >
                <span>Build Something Similar</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
