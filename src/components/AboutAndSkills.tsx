import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Layers,
  Pause,
  Play,
} from 'lucide-react';
import { PORTFOLIO_IMAGES, SKILLS_DATA, SkillItem } from '../data/portfolioData';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';

type SkillFilter = 'All' | SkillItem['category'];

const SKILL_FILTERS: SkillFilter[] = ['All', 'WordPress Ecosystem', 'Frontend Code', 'Growth & Workflow'];

export const AboutAndSkills: React.FC = () => {
  const [portraitError, setPortraitError] = useState(false);
  const [rightImgError, setRightImgError] = useState(false);
  const [activeFilter, setActiveFilter] = useState<SkillFilter>('All');
  const [isAutoSliding, setIsAutoSliding] = useState(true);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const filteredSkills =
    activeFilter === 'All'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((skill) => skill.category === activeFilter);

  const safeSlideIdx = activeSlideIdx < filteredSkills.length ? activeSlideIdx : 0;

  const handleFilterChange = (cat: SkillFilter) => {
    setActiveFilter(cat);
    setActiveSlideIdx(0);
  };

  const handleManualNext = () => {
    setIsAutoSliding(false);
    setActiveSlideIdx((prev) => (prev + 1) % filteredSkills.length);
  };

  const handleManualPrev = () => {
    setIsAutoSliding(false);
    setActiveSlideIdx((prev) => (prev - 1 + filteredSkills.length) % filteredSkills.length);
  };

  const manualVisibleCount = Math.min(3, filteredSkills.length);
  const visibleManualSkills = Array.from({ length: manualVisibleCount }, (_, offset) => {
    return filteredSkills[(safeSlideIdx + offset) % filteredSkills.length];
  });

  // Ensure seamless -50% loop width even for filtered categories with 2-3 skills
  const loopHalfSkills =
    filteredSkills.length <= 3 ? [...filteredSkills, ...filteredSkills] : filteredSkills;

  return (
    <>
      {/* SECTION 2: ABOUT ME (Deep Velvet Red with Left & Right Side Images Sliding In) */}
      <section id="about" className="overflow-hidden border-t border-white/10 bg-[#1C0508] py-20 text-[#FFF5F5] lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT SIDE IMAGE (Slides in from Left) */}
            <motion.div
              initial={{ opacity: 0, x: -72 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-3"
            >
              <div className="group relative h-[380px] overflow-hidden rounded-3xl border border-white/12 bg-[#320B10] shadow-lg shadow-black/30 lg:h-[490px]">
                {!portraitError ? (
                  <img
                    src={PORTFOLIO_IMAGES.portrait}
                    alt="Uzma Mehboob working at her sunlit web development studio desk"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#320B10] to-[#4B1017] p-6 text-center">
                    <Code2 className="mb-3 h-9 w-9 text-[#F87171]" aria-hidden="true" />
                    <p className="font-display text-base font-semibold text-[#FFF5F5]">Uzma Mehboob</p>
                    <p className="text-xs text-[#E6C4C7]">WordPress &amp; Web Developer</p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#160305]/92 via-[#160305]/55 to-transparent p-5 text-white">
                  <p className="text-[11px] font-medium tracking-wide text-[#FCA5A5]">
                    Studio Practice
                  </p>
                  <p className="mt-0.5 font-display text-sm font-semibold">
                    Sargodha &amp; Global Remote
                  </p>
                </div>
              </div>
            </motion.div>

            {/* CENTER COLUMN: ABOUT ME NARRATIVE */}
            <Reveal delay={0.06} className="flex flex-col justify-between lg:col-span-6">
              <div className="space-y-5">
                <div className="space-y-2 text-center lg:text-left">
                  <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">02. About Me</p>
                  <h2 className="font-display text-[clamp(1.85rem,2.8vw,2.6rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                    Building WordPress websites that feel engineered, never assembled.
                  </h2>
                </div>

                <div className="space-y-4 text-base leading-relaxed tracking-wide text-[#E6C4C7]">
                  <p>
                    With a <strong className="font-semibold text-[#FFF5F5]">BS in Computer Science</strong> from the
                    University of Sargodha and hands-on agency experience at{' '}
                    <strong className="font-semibold text-[#FFF5F5]">Codehub</strong> and{' '}
                    <strong className="font-semibold text-[#FFF5F5]">CodestThinker</strong>, I bridge clean frontend
                    engineering with the editorial flexibility of modern WordPress.
                  </p>
                  <p>
                    Whether crafting a custom Elementor Pro design system, scaling a high-conversion WooCommerce
                    storefront, or structuring dynamic content with Advanced Custom Fields, my focus remains constant:
                    crisp visual hierarchy, sub-second responsiveness, semantic HTML, and maintainable code your team
                    can actually grow with.
                  </p>
                </div>

                {/* Unboxed Key Facts Grid */}
                <div className="grid grid-cols-1 gap-5 border-y border-white/12 py-5 sm:grid-cols-3">
                  <div>
                    <div className="text-xs font-medium text-[#E6C4C7]">Core Specialty</div>
                    <div className="mt-1 font-display text-sm font-semibold text-[#FFF5F5]">
                      WordPress &amp; WooCommerce
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#E6C4C7]">Frontend Foundation</div>
                    <div className="mt-1 font-display text-sm font-semibold text-[#FFF5F5]">
                      HTML5 · CSS3 · ES6 JS
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#E6C4C7]">Academic Degree</div>
                    <div className="mt-1 font-display text-sm font-semibold text-[#FFF5F5]">
                      BS Computer Science
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <MagneticButton
                  href="#experience"
                  className="rounded-xl bg-[#991B1B] border border-[#FCA5A5]/25 px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  <span>Explore Work History</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
                <span className="text-sm text-[#E6C4C7]">
                  Clean Git workflows <span aria-hidden="true">·</span> Technical SEO built-in
                </span>
              </div>
            </Reveal>

            {/* RIGHT SIDE IMAGE (Slides in from Right) */}
            <motion.div
              initial={{ opacity: 0, x: 72 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-3"
            >
              <div className="group relative h-[380px] overflow-hidden rounded-3xl border border-white/12 bg-[#320B10] shadow-lg shadow-black/30 lg:h-[490px]">
                {!rightImgError ? (
                  <img
                    src={PORTFOLIO_IMAGES.workspace}
                    alt="Clean WordPress wireframe workstation with laptop, keyboard, and editorial coffee setup"
                    referrerPolicy="no-referrer"
                    onError={() => setRightImgError(true)}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#320B10] to-[#4B1017] p-6 text-center">
                    <Layers className="mb-3 h-9 w-9 text-[#F87171]" aria-hidden="true" />
                    <p className="font-display text-base font-semibold text-[#FFF5F5]">Craft &amp; Code</p>
                    <p className="text-xs text-[#E6C4C7]">Elementor Pro &amp; ACF</p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#160305]/92 via-[#160305]/55 to-transparent p-5 text-white">
                  <p className="text-[11px] font-medium tracking-wide text-[#FCA5A5]">
                    Engineering Craft
                  </p>
                  <p className="mt-0.5 font-display text-sm font-semibold">
                    Elementor Pro &amp; Clean Code
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SKILLS (Rich Crimson Burgundy Background + Left-Moving Slider) */}
      <section
        id="skills"
        className="relative overflow-hidden border-t border-white/10 bg-[linear-gradient(145deg,#2D090D_0%,#3A0C12_52%,#24070A_100%)] py-20 text-[#FFF5F5] lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_25%,rgba(220,38,38,0.18),transparent_55%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">
                  03. Technical Capabilities
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Full-spectrum WordPress &amp; frontend mastery.
                </h2>
              </div>

              {/* Slider Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoSliding((prev) => !prev)}
                  aria-label={isAutoSliding ? 'Pause leftward skills slider' : 'Resume leftward skills slider'}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#320B10] px-4 text-xs font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isAutoSliding ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Slide</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Auto-Slide Left</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleManualPrev}
                  aria-label="Previous skill card"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#320B10] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleManualNext}
                  aria-label="Next skill card"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#991B1B] border border-[#FCA5A5]/25 text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter skills by category"
                className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/12 bg-[#22060A] p-1.5"
              >
                {SKILL_FILTERS.map((cat) => {
                  const active = activeFilter === cat;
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
        </div>

        {/* Full-Width Leftward Sliding Track */}
        <div className="relative z-10 mt-10">
          {isAutoSliding ? (
            <div className="overflow-hidden py-2">
              <div key={activeFilter} className="animate-services-left flex gap-6 px-3">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex gap-6">
                    {loopHalfSkills.map((skill, sIdx) => (
                      <article
                        key={`${dup}-${skill.id}-${sIdx}`}
                        className="flex w-[320px] shrink-0 flex-col justify-between rounded-3xl border border-white/12 bg-[#320B10] p-7 text-[#FFF5F5] shadow-lg shadow-black/25 transition-transform duration-200 hover:-translate-y-1 sm:w-[360px]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-xs font-medium text-[#E6C4C7]">{skill.category}</p>
                              <h3 className="mt-1 font-display text-xl font-bold text-[#FFF5F5]">
                                {skill.name}
                              </h3>
                            </div>
                            <span className="font-mono-tabular text-sm font-semibold text-[#FCA5A5]">
                              {skill.proficiency}%
                            </span>
                          </div>

                          <div
                            aria-hidden="true"
                            className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#4A1219]"
                          >
                            <div
                              className="h-full rounded-full accent-gradient transition-all duration-500"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>

                          <p className="mt-4 text-sm leading-relaxed text-[#E6C4C7]">{skill.summary}</p>
                        </div>

                        <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#E6C4C7]">
                          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#FFF5F5]">
                            <Layers className="h-3.5 w-3.5 text-[#F87171]" aria-hidden="true" />
                            <span>Key Deliverables</span>
                          </div>
                          <p className="leading-relaxed">
                            {skill.deliverables.map((d, i) => (
                              <React.Fragment key={d}>
                                <span>{d}</span>
                                {i < skill.deliverables.length - 1 && (
                                  <span className="mx-1.5 text-[#F87171]" aria-hidden="true">
                                    ·
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-7xl px-6 lg:px-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${activeFilter}-${safeSlideIdx}`}
                  initial={{ opacity: 0, x: 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -48 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 gap-6 md:grid-cols-3"
                >
                  {visibleManualSkills.map((skill) => (
                    <article
                      key={skill.id}
                      className="flex h-full flex-col justify-between rounded-3xl border border-white/12 bg-[#320B10] p-7 text-[#FFF5F5] shadow-lg shadow-black/25"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-medium text-[#E6C4C7]">{skill.category}</p>
                            <h3 className="mt-1 font-display text-xl font-bold text-[#FFF5F5]">
                              {skill.name}
                            </h3>
                          </div>
                          <span className="font-mono-tabular text-sm font-semibold text-[#FCA5A5]">
                            {skill.proficiency}%
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#4A1219]"
                        >
                          <div
                            className="h-full rounded-full accent-gradient transition-all duration-500"
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#E6C4C7]">{skill.summary}</p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-4 text-xs text-[#E6C4C7]">
                        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#FFF5F5]">
                          <Layers className="h-3.5 w-3.5 text-[#F87171]" aria-hidden="true" />
                          <span>Key Deliverables</span>
                        </div>
                        <p className="leading-relaxed">
                          {skill.deliverables.map((d, i) => (
                            <React.Fragment key={d}>
                              <span>{d}</span>
                              {i < skill.deliverables.length - 1 && (
                                <span className="mx-1.5 text-[#F87171]" aria-hidden="true">
                                  ·
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </p>
                      </div>
                    </article>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Quick Skill Index Selector */}
          <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-2">
              {filteredSkills.map((skill, idx) => {
                const active = !isAutoSliding && idx === safeSlideIdx;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      setIsAutoSliding(false);
                      setActiveSlideIdx(idx);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#991B1B] text-white'
                        : 'border border-white/15 bg-[#320B10] text-[#E6C4C7] hover:border-[#F87171] hover:text-[#FFF5F5]'
                    }`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#E6C4C7]">
              Hover any card to pause · Click a skill badge to inspect directly
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
