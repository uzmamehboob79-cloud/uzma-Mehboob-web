import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Pause,
  Play,
} from 'lucide-react';
import {
  EXPERTISE_TABS,
  PORTFOLIO_IMAGES,
  SERVICES_DATA,
} from '../data/portfolioData';
import { Reveal } from './Reveal';

interface ServicesAndExpertiseProps {
  onSelectService: (serviceTitle: string) => void;
}

export const ServicesAndExpertise: React.FC<ServicesAndExpertiseProps> = ({
  onSelectService,
}) => {
  const [activeTabId, setActiveTabId] = useState(EXPERTISE_TABS[0].id);
  const [workspaceImgError, setWorkspaceImgError] = useState(false);
  const [isAutoSliding, setIsAutoSliding] = useState(true);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const activeTab = EXPERTISE_TABS.find((t) => t.id === activeTabId) ?? EXPERTISE_TABS[0];

  const handleManualNext = () => {
    setIsAutoSliding(false);
    setActiveSlideIdx((prev) => (prev + 1) % SERVICES_DATA.length);
  };

  const handleManualPrev = () => {
    setIsAutoSliding(false);
    setActiveSlideIdx((prev) => (prev - 1 + SERVICES_DATA.length) % SERVICES_DATA.length);
  };

  const handleToggleAuto = () => {
    setIsAutoSliding((prev) => !prev);
  };

  // Visible 3-card window for manual stepped slider mode (always advances leftward)
  const visibleManualServices = [0, 1, 2].map(
    (offset) => SERVICES_DATA[(activeSlideIdx + offset) % SERVICES_DATA.length]
  );

  return (
    <>
      {/* SECTION 6: SERVICES (Dark Crimson Background + Left-Moving Slider) */}
      <section
        id="services"
        className="relative overflow-hidden border-t border-white/10 bg-[linear-gradient(145deg,#320A0F_0%,#3D0D13_52%,#26070B_100%)] py-20 text-[#FFF5F5] lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(220,38,38,0.18),transparent_55%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">06. Services</p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Focused web development services built for business velocity.
                </h2>
              </div>

              {/* Slider Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleAuto}
                  aria-label={isAutoSliding ? 'Pause leftward service slider' : 'Resume leftward service slider'}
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
                  aria-label="Previous service card"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#320B10] text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleManualNext}
                  aria-label="Next service card"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#991B1B] border border-[#FCA5A5]/25 text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Full-Width Leftward Sliding Track */}
        <div className="relative z-10 mt-12">
          {isAutoSliding ? (
            <div className="overflow-hidden py-2">
              <div className="animate-services-left flex gap-6 px-3">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex gap-6">
                    {SERVICES_DATA.map((service) => (
                      <article
                        key={`${dup}-${service.id}`}
                        className="group flex w-[320px] shrink-0 flex-col justify-between rounded-3xl border border-white/12 bg-[#320B10] p-7 text-[#FFF5F5] shadow-lg shadow-black/25 transition-transform duration-200 hover:-translate-y-1 sm:w-[360px]"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs font-medium text-[#E6C4C7]">
                            <span className="font-mono-tabular font-semibold text-[#FCA5A5]">
                              {service.index}.
                            </span>
                            <span className="font-mono-tabular">{service.turnaround}</span>
                          </div>

                          <h3 className="mt-3 font-display text-xl font-bold text-[#FFF5F5]">
                            {service.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#E6C4C7]">
                            {service.description}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-white/10 pt-4">
                          <p className="text-xs text-[#E6C4C7]">{service.deliverable}</p>
                          <a
                            href="#contact"
                            onClick={() => onSelectService(service.title)}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCA5A5] hover:text-white transition-colors"
                          >
                            <span>Request This Service</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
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
                  key={activeSlideIdx}
                  initial={{ opacity: 0, x: 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -48 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 gap-6 md:grid-cols-3"
                >
                  {visibleManualServices.map((service) => (
                    <article
                      key={service.id}
                      className="group flex h-full flex-col justify-between rounded-3xl border border-white/12 bg-[#320B10] p-7 text-[#FFF5F5] shadow-lg shadow-black/25"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-medium text-[#E6C4C7]">
                          <span className="font-mono-tabular font-semibold text-[#FCA5A5]">
                            {service.index}.
                          </span>
                          <span className="font-mono-tabular">{service.turnaround}</span>
                        </div>

                        <h3 className="mt-3 font-display text-xl font-bold text-[#FFF5F5]">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#E6C4C7]">
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-white/10 pt-4">
                        <p className="text-xs text-[#E6C4C7]">{service.deliverable}</p>
                        <a
                          href="#contact"
                          onClick={() => onSelectService(service.title)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCA5A5] hover:text-white transition-colors"
                        >
                          <span>Request This Service</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </article>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Quick Service Index Selector */}
          <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 lg:px-10">
            <div className="flex flex-wrap items-center gap-2">
              {SERVICES_DATA.map((service, idx) => {
                const active = !isAutoSliding && idx === activeSlideIdx;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      setIsAutoSliding(false);
                      setActiveSlideIdx(idx);
                    }}
                    className={`rounded-full px-3.5 py-1.5 font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#991B1B] text-white'
                        : 'border border-white/15 bg-[#320B10] text-[#E6C4C7] hover:border-[#F87171] hover:text-[#FFF5F5]'
                    }`}
                  >
                    {service.index}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#E6C4C7]">
              Hover any card to pause · Click “Request This Service” to pre-fill inquiry
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7: WORDPRESS & ELEMENTOR EXPERTISE (Deep Burgundy Mist) */}
      <section
        id="expertise"
        className="obsidian-deep-gradient border-t border-white/10 py-20 text-[#FFF5F5] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Left Column */}
            <Reveal className="flex flex-col justify-between lg:col-span-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">
                  07. WordPress &amp; Elementor Expertise
                </p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Engineering discipline inside the world’s leading CMS.
                </h2>
                <p className="text-sm leading-relaxed tracking-wide text-[#E6C4C7]">
                  Great WordPress sites never expose their tooling complexity to visitors or editors. I combine clean
                  Elementor Pro container architecture with custom PHP, ACF, and performance-tuned WooCommerce code.
                </p>
              </div>

              <div className="group mt-8 overflow-hidden rounded-2xl border border-white/12 bg-[#320B10] shadow-sm">
                {!workspaceImgError ? (
                  <img
                    src={PORTFOLIO_IMAGES.workspace}
                    alt="Overhead studio view of laptop wireframe layout, mechanical keyboard, and ceramic espresso cup"
                    referrerPolicy="no-referrer"
                    onError={() => setWorkspaceImgError(true)}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full flex-col items-center justify-center p-6 text-center">
                    <Code2 className="mb-2 h-8 w-8 text-[#F87171]" aria-hidden="true" />
                    <span className="font-display text-base font-semibold text-[#FFF5F5]">
                      Elementor Pro &amp; ACF Craft
                    </span>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Right Column: Interactive Deep-Dive Tabs */}
            <Reveal delay={0.08} className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div
                  role="tablist"
                  aria-label="WordPress expertise areas"
                  className="flex flex-wrap gap-2 border-b border-white/12 pb-4"
                >
                  {EXPERTISE_TABS.map((tab) => {
                    const active = tab.id === activeTab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTabId(tab.id)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#991B1B] text-white'
                            : 'border border-white/15 bg-[#320B10] text-[#E6C4C7] hover:border-[#F87171] hover:text-[#FFF5F5]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 space-y-5">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#FFF5F5]">
                    {activeTab.headline}
                  </h3>
                  <p className="text-sm leading-relaxed tracking-wide text-[#E6C4C7]">
                    {activeTab.description}
                  </p>

                  <ul className="space-y-3 pt-1">
                    {activeTab.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-3 text-sm leading-relaxed tracking-wide text-[#FFF5F5]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Clean Dark Red Technical Code Block */}
              <div className="mt-8 overflow-hidden rounded-xl border border-white/12 bg-[#1A0407] shadow-sm">
                <div className="flex items-center justify-between border-b border-white/10 bg-[#2E090E] px-4 py-2.5 text-xs font-medium text-[#E6C4C7]">
                  <span>{activeTab.codeSnippetTitle}</span>
                  <span className="font-mono-tabular font-semibold text-[#FCA5A5]">Production Standard</span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#FFF5F5]">
                  <code>{activeTab.codeSnippet}</code>
                </pre>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
};
