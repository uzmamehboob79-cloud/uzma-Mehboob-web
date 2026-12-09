import React from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { HERO_METRICS } from '../data/portfolioData';
import { HeroWorkspace3D } from './HeroWorkspace3D';
import { MagneticButton } from './MagneticButton';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_75%_22%,rgba(220,38,38,0.22),transparent_52%),linear-gradient(155deg,#26070B_0%,#380A10_55%,#22060A_100%)] pt-10 pb-16 text-[#FFF5F5] lg:pt-14 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Split Hero with matched height */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Narrative */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="space-y-6">
              <p className="text-sm font-medium tracking-wide text-[#E6C4C7]">
                WordPress &amp; Web Developer <span aria-hidden="true">·</span> Available Remote Worldwide
              </p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(2.4rem,4.3vw,3.95rem)] font-bold leading-[1.04] tracking-tight text-[#FFF5F5] [text-wrap:balance]"
              >
                Engineering fast, editorial{' '}
                <span className="text-[#F87171]">WordPress &amp; web</span> experiences.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-lg text-base leading-relaxed tracking-wide text-[#E6C4C7]"
              >
                I’m <strong className="font-semibold text-[#FFF5F5]">Uzma Mehboob</strong>—a Computer Science graduate
                and full-lifecycle WordPress, Elementor Pro, and WooCommerce developer shaping high-converting digital
                products with clean frontend code.
              </motion.p>

              {/* Single Dominant Primary CTA + quiet secondary action */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <MagneticButton
                  href="#projects"
                  className="rounded-xl bg-[#991B1B] border border-[#FCA5A5]/25 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/30 hover:bg-[#B91C1C] transition-colors"
                >
                  <span>Explore Selected Work</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  href="#contact"
                  className="rounded-xl border border-white/18 bg-[#360C12] px-6 py-3.5 text-sm font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors"
                >
                  <span>Start a Conversation</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </motion.div>
            </div>

            <div className="mt-10 border-t border-white/12 pt-5 text-xs font-medium tracking-wide text-[#E6C4C7]">
              <span>Elementor Pro Systems</span>
              <span className="mx-2 text-[#F87171]" aria-hidden="true">
                /
              </span>
              <span>WooCommerce Storefronts</span>
              <span className="mx-2 text-[#F87171]" aria-hidden="true">
                /
              </span>
              <span>ACF &amp; Technical SEO</span>
            </div>
          </div>

          {/* Right Column: Interactive Three.js 3D Workspace */}
          <div className="lg:col-span-7">
            <HeroWorkspace3D />
          </div>
        </div>

        {/* Full-Width 4-Column Metrics Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-white/12 py-7 md:grid-cols-4">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-display font-mono-tabular text-2xl font-bold tracking-tight text-[#FFF5F5] md:text-3xl">
                {item.value}
              </div>
              <div className="text-xs font-medium text-[#E6C4C7] md:text-sm">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Marquee Divider */}
      <div className="mt-14 overflow-hidden border-y border-white/12 bg-[#1A0407] py-3">
        <div className="animate-ribbon flex items-center gap-8 text-xs font-medium tracking-wide text-[#FFF5F5]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 whitespace-nowrap">
              <span>WordPress Custom Architecture</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
              <span>Elementor Pro Design Systems</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
              <span>WooCommerce Conversion Engineering</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
              <span>Advanced Custom Fields &amp; CPTs</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
              <span>Core Web Vitals &amp; Technical SEO</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
              <span>Git &amp; GitHub Release Workflows</span>
              <span className="text-[#F87171]" aria-hidden="true">
                ·
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
