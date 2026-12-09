import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Layers,
  Pause,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { PORTFOLIO_IMAGES, PROCESS_STEPS, TOOLS_DATA } from '../data/portfolioData';
import { Reveal } from './Reveal';
import { ToolsCore3D } from './ToolsCore3D';

interface Tilt3DWrapperProps {
  children: React.ReactNode;
  className?: string;
}

const Tilt3DCard: React.FC<Tilt3DWrapperProps> = ({ children, className = '' }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -y * 7,
      ry: x * 8,
    });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 80ms linear',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

const COURSEWORK = [
  {
    title: 'Data Structures & Algorithms',
    applied: 'Powers efficient WP_Query loops, custom array indexing, and fast AJAX product filtering without O(n²) bottlenecks.',
  },
  {
    title: 'Web Engineering & Architecture',
    applied: 'Guides clean semantic HTML5, REST API endpoints, asset loading waterfalls, and Core Web Vitals tuning.',
  },
  {
    title: 'Database Management Systems',
    applied: 'Shapes normalized ACF field schemas, Custom Post Type relationships, and indexed WooCommerce meta queries.',
  },
  {
    title: 'Software Engineering Lifecycle',
    applied: 'Enforces Git feature branching, staging QA checklists, modular theme code, and zero-downtime launches.',
  },
  {
    title: 'Object-Oriented Programming',
    applied: 'Structures reusable PHP child-theme classes, clean Elementor widget extensions, and modular JavaScript utilities.',
  },
  {
    title: 'Human-Computer Interaction',
    applied: 'Drives accessible WCAG contrast, keyboard navigation, intuitive WooCommerce checkout flows, and clear hierarchy.',
  },
];

const STAGE_IMAGES = [
  {
    src: PORTFOLIO_IMAGES.agency,
    alt: 'Editorial wireframe discovery and layout architecture preview',
    caption: 'Stage 01 · Architecture & Sitemap Planning',
  },
  {
    src: PORTFOLIO_IMAGES.saas,
    alt: 'Responsive design system tokens and modular UI grids',
    caption: 'Stage 02 · Design System & Component Tokens',
  },
  {
    src: PORTFOLIO_IMAGES.workspace,
    alt: 'Developer studio desk crafting custom WordPress and frontend code',
    caption: 'Stage 03 · Custom WordPress & Elementor Build',
  },
  {
    src: PORTFOLIO_IMAGES.realestate,
    alt: 'Structured ACF templates undergoing responsive and SEO validation',
    caption: 'Stage 04 · Speed, Technical SEO & Device QA',
  },
  {
    src: PORTFOLIO_IMAGES.woocommerce,
    alt: 'Polished production WooCommerce storefront launched live',
    caption: 'Stage 05 · Zero-Downtime Launch & Handover',
  },
];

export const ProcessToolsEducation: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [stepDir, setStepDir] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [stageImgError, setStageImgError] = useState(false);
  const [activeCourseIdx, setActiveCourseIdx] = useState(0);

  const processSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: processSectionRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  const educationRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: eduScrollProgress } = useScroll({
    target: educationRef,
    offset: ['start end', 'end start'],
  });
  const eduCardY = useTransform(eduScrollProgress, [0, 1], [18, -18]);
  const eduGlowX = useTransform(eduScrollProgress, [0, 1], ['-6%', '6%']);
  const eduBgY = useTransform(eduScrollProgress, [0, 1], ['-8%', '8%']);
  const eduBgScale = useTransform(eduScrollProgress, [0, 0.5, 1], [1.04, 1.11, 1.05]);

  const currentStep = PROCESS_STEPS[activeStep] ?? PROCESS_STEPS[0];
  const currentVisual = STAGE_IMAGES[activeStep] ?? STAGE_IMAGES[0];
  const activeCourse = COURSEWORK[activeCourseIdx] ?? COURSEWORK[0];

  const featuredTools = TOOLS_DATA.filter((t) => t.featured);
  const studioTools = TOOLS_DATA.filter((t) => !t.featured);

  const handleSelectStep = (idx: number) => {
    setStepDir(idx >= activeStep ? 1 : -1);
    setActiveStep(idx);
    setStageImgError(false);
  };

  const handlePrevStep = () => {
    setAutoPlay(false);
    setStepDir(-1);
    setActiveStep((prev) => (prev - 1 + PROCESS_STEPS.length) % PROCESS_STEPS.length);
    setStageImgError(false);
  };

  const handleNextStep = () => {
    setAutoPlay(false);
    setStepDir(1);
    setActiveStep((prev) => (prev + 1) % PROCESS_STEPS.length);
    setStageImgError(false);
  };

  useEffect(() => {
    if (!autoPlay || isHovered) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setStepDir(1);
      setActiveStep((prev) => (prev + 1) % PROCESS_STEPS.length);
      setStageImgError(false);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, isHovered]);

  return (
    <>
      {/* SECTION 8: DEVELOPMENT PROCESS (Deep Garnet Red with Kinetic Stage Motion & Visual Preview) */}
      <section
        ref={processSectionRef}
        id="process"
        className="overflow-hidden border-t border-white/10 bg-[#1D0508] py-20 text-[#FFF5F5] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">08. Development Process</p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  A transparent five-stage workflow from wireframe to launch.
                </h2>
              </div>

              {/* Animated Stage Playback Controls */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setAutoPlay((prev) => !prev)}
                  aria-label={autoPlay ? 'Pause workflow animation' : 'Play workflow animation'}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-[#320B10] px-4 text-xs font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Flow</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play Flow</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrevStep}
                  aria-label="Previous workflow stage"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#320B10] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  aria-label="Next workflow stage"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full accent-gradient border border-[#FCA5A5]/20 text-white hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Animated Progress Bar Across All 5 Stages */}
          <div className="mt-10 h-1.5 w-full overflow-hidden rounded-full bg-[#3E0F15]">
            <motion.div
              className="h-full rounded-full accent-gradient"
              initial={false}
              animate={{ width: `${((activeStep + 1) / PROCESS_STEPS.length) * 100}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          {/* 5 Interactive Stage Stepper Cards */}
          <div
            className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-5"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {PROCESS_STEPS.map((step, index) => {
              const active = index === activeStep;
              return (
                <motion.button
                  key={step.number}
                  type="button"
                  onClick={() => handleSelectStep(index)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F87171] bg-[#380C12] shadow-md shadow-black/25'
                      : 'border-white/12 bg-[#2B080D] hover:border-[#F87171]/45'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="active-process-bar"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-x-0 top-0 h-1 accent-gradient"
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono-tabular text-sm font-bold ${
                        active ? 'text-[#FCA5A5]' : 'text-[#E6C4C7]'
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#E6C4C7]">{step.duration}</span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#FFF5F5]">
                    {step.title}
                  </h3>
                </motion.button>
              );
            })}
          </div>

          {/* Split Animated Stage Detail + Stage Visual Showcase */}
          <div
            className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Left Animated Stage Details */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#320B10] p-7 lg:col-span-7 lg:p-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStep.number}
                  initial={{ opacity: 0, x: stepDir * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDir * -28 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-full flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-4">
                      <span className="font-mono-tabular text-xs font-semibold text-[#FCA5A5]">
                        Stage {currentStep.number} of 0{PROCESS_STEPS.length}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#E6C4C7]">
                        Timeline: {currentStep.duration}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-[#FFF5F5] md:text-3xl">
                      {currentStep.title}
                    </h3>
                    <p className="text-base leading-relaxed text-[#E6C4C7]">{currentStep.description}</p>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-[#25070B] p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#FCA5A5]">
                      <Layers className="h-4 w-4" aria-hidden="true" />
                      <span>Stage Deliverables</span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-[#FFF5F5]">{currentStep.output}</div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Animated Image Showcase */}
            <div className="group relative min-h-[340px] overflow-hidden rounded-2xl border border-white/12 bg-[#25070B] lg:col-span-5">
              <motion.div style={{ y: imageParallaxY }} className="absolute -inset-y-6 inset-x-0">
                <AnimatePresence mode="wait">
                  {!stageImgError ? (
                    <motion.img
                      key={currentVisual.src}
                      src={currentVisual.src}
                      alt={currentVisual.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setStageImgError(true)}
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{
                        opacity: 1,
                        scale: [1.03, 1.09, 1.03],
                      }}
                      exit={{ opacity: 0 }}
                      transition={{
                        opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                        scale: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#25070B] p-6 text-center text-[#FFF5F5]">
                      <Layers className="mb-2 h-8 w-8 text-[#F87171]" aria-hidden="true" />
                      <p className="font-display text-base font-semibold">{currentStep.title}</p>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#160305]/94 via-[#160305]/55 to-transparent p-5 text-white">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentVisual.caption}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                  >
                    <p className="font-mono-tabular text-xs font-semibold text-[#FCA5A5]">
                      {currentVisual.caption}
                    </p>
                    <p className="mt-0.5 text-xs text-[#F5D0D0]">{currentStep.output}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: TOOLS & TECHNOLOGIES (Dark Crimson + Interactive 3D Three.js AI Core) */}
      <section id="tools" className="obsidian-surface-gradient border-t border-white/10 py-20 text-[#FFF5F5] lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">
                  09. Tools &amp; Technologies
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Modern AI-augmented engineering with Claude AI &amp; OpenAI Codex.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed tracking-wide text-[#E6C4C7]">
                Every line of production code is human-reviewed and tested—augmented by AI engineering partners to
                accelerate refactoring, schema design, and edge-case QA.
              </p>
            </div>
          </Reveal>

          {/* Interactive 3D Core + Featured AI Partners */}
          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ToolsCore3D />
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              {featuredTools.map((tool, i) => (
                <Reveal key={tool.name} delay={i * 0.06} className="flex-1">
                  <Tilt3DCard className="h-full">
                    <article className="flex h-full flex-col justify-between rounded-2xl border border-[#F87171]/25 bg-[#320B10] p-7 text-[#FFF5F5] shadow-md shadow-black/25 hover:border-[#F87171]/60 transition-colors">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#FCA5A5]">{tool.category}</span>
                          {i === 0 ? (
                            <Sparkles className="h-5 w-5 text-[#F87171]" aria-hidden="true" />
                          ) : (
                            <Terminal className="h-5 w-5 text-[#F87171]" aria-hidden="true" />
                          )}
                        </div>
                        <h3 className="mt-2.5 font-display text-2xl font-bold text-[#FFF5F5]">{tool.name}</h3>
                        <p className="mt-2.5 text-sm leading-relaxed tracking-wide text-[#E6C4C7]">
                          {tool.role}
                        </p>
                      </div>
                      <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#E6C4C7]">
                        {i === 0
                          ? 'Architecture Review · Clean PHP/JS Refactoring · Accessibility Checks'
                          : 'Hook Scaffolding · WooCommerce Filters · Automated QA Scripts'}
                      </div>
                    </article>
                  </Tilt3DCard>
                </Reveal>
              ))}
            </div>
          </div>

          {/* 3D Tilt Studio Tooling Matrix */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {studioTools.map((tool, idx) => (
              <Reveal key={tool.name} delay={idx * 0.03}>
                <Tilt3DCard className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#320B10] p-5 shadow-sm hover:border-[#F87171]/45 transition-colors">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#FCA5A5]">{tool.category}</span>
                        <Cpu className="h-4 w-4 text-[#F87171]" aria-hidden="true" />
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#FFF5F5]">{tool.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#E6C4C7]">{tool.role}</p>
                    </div>
                  </div>
                </Tilt3DCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: EDUCATION (Dark Crimson Wine with Animated Background Image & Motion Effect) */}
      <section
        ref={educationRef}
        id="education"
        className="relative overflow-hidden border-t border-white/10 bg-[#24070A] py-20 text-[#FFF5F5] lg:py-28"
      >
        {/* Scroll-Parallax + Gentle Motion Background Image */}
        <motion.div
          aria-hidden="true"
          style={{ y: eduBgY, scale: eduBgScale }}
          className="pointer-events-none absolute -inset-y-16 inset-x-0 z-0 overflow-hidden will-change-transform"
        >
          <motion.img
            src={PORTFOLIO_IMAGES.workspace}
            alt=""
            referrerPolicy="no-referrer"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 0.28,
              scale: [1.02, 1.08, 1.02],
              x: ['-1.2%', '1.2%', '-1.2%'],
            }}
            transition={{
              opacity: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
              x: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="h-full w-full object-cover will-change-transform"
          />
          {/* Measured dark red contrast scrim so foreground content remains crisp */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#24070A]/86 via-[#24070A]/74 to-[#24070A]/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(220,38,38,0.18),transparent_58%)]" />
        </motion.div>

        {/* Ambient Floating Dark Red Geometric Accents */}
        <motion.div
          aria-hidden="true"
          style={{ x: eduGlowX }}
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-20 right-[8%] z-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.22)_0%,transparent_70%)]"
        />
        <motion.div
          aria-hidden="true"
          animate={{ y: [12, -12, 12], rotate: [0, 8, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-16 left-[5%] z-0 h-56 w-56 rounded-full border border-[#F87171]/20"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
          <motion.div
            style={{ y: eduCardY }}
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-white/12 bg-[#320B10]/94 p-8 shadow-xl shadow-black/30 md:p-12"
          >
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wider text-[#FCA5A5]"
                  >
                    <motion.span
                      whileHover={{ rotate: -10, scale: 1.1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4A1219] text-[#FCA5A5]"
                    >
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                    <span>10. Academic Foundation</span>
                  </motion.div>

                  <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.5rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                    BS Computer Science — University of Sargodha
                  </h2>
                  <p className="max-w-2xl text-base leading-relaxed text-[#E6C4C7]">
                    My Bachelor of Science in Computer Science grounded how I think about software architecture,
                    relational data modeling, algorithmic performance, and clean semantic code. Rather than treating
                    WordPress as a drag-and-drop shortcut, I apply formal CS principles to every database query,
                    frontend script, and responsive layout system.
                  </p>
                </div>

                {/* Live Animated Pillar-to-Production Insight Card */}
                <div className="overflow-hidden rounded-2xl border border-[#F87171]/25 bg-[#24070A] p-6 text-[#FFF5F5]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCourse.title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono-tabular text-xs font-semibold text-[#FCA5A5]">
                          Pillar 0{activeCourseIdx + 1} · Applied in Production
                        </span>
                        <span className="text-[11px] font-medium text-[#E6C4C7]">
                          University of Sargodha
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#FFF5F5]">
                        {activeCourse.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#E6C4C7]">
                        {activeCourse.applied}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#26080B] p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#FCA5A5]">Core Computer Science Pillars</span>
                    <span className="font-mono-tabular text-[11px] text-[#E6C4C7]">Select to inspect</span>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    {COURSEWORK.map((course, idx) => {
                      const isSelected = idx === activeCourseIdx;
                      return (
                        <motion.button
                          key={course.title}
                          type="button"
                          onClick={() => setActiveCourseIdx(idx)}
                          onMouseEnter={() => setActiveCourseIdx(idx)}
                          initial={{ opacity: 0, x: 18 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.35,
                            delay: idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          whileHover={{ x: 5 }}
                          whileTap={{ scale: 0.99 }}
                          className={`relative flex items-center justify-between overflow-hidden rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#F87171] bg-[#3B0E14] shadow-sm'
                              : 'border-transparent bg-[#320B10]/70 hover:border-[#F87171]/35 hover:bg-[#3B0E14]'
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="edu-pillar-active"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-y-1.5 left-1 w-1 rounded-full bg-[#F87171]"
                            />
                          )}
                          <span
                            className={`pl-2 text-sm font-semibold ${
                              isSelected ? 'text-[#FFF5F5]' : 'text-[#E6C4C7]'
                            }`}
                          >
                            {course.title}
                          </span>
                          <span
                            className={`font-mono-tabular text-xs font-semibold ${
                              isSelected ? 'text-[#FCA5A5]' : 'text-[#E6C4C7]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};
