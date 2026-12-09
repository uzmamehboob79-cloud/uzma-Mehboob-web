import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  Quote,
  Send,
  ArrowUp,
} from 'lucide-react';
import {
  CONTACT_INFO,
  PORTFOLIO_IMAGES,
  SERVICES_DATA,
  TESTIMONIALS_DATA,
} from '../data/portfolioData';
import { Reveal } from './Reveal';
import { MagneticButton } from './MagneticButton';
import { TestimonialsTrust3D } from './TestimonialsTrust3D';

interface TestimonialsAndContactProps {
  preselectedService: string;
}

export const TestimonialsAndContact: React.FC<TestimonialsAndContactProps> = ({
  preselectedService,
}) => {
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const testimonialsRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: testimonialsRef,
    offset: ['start end', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);
  const bgParallaxScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.13, 1.08]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState('Custom WordPress Development');
  const [timeline, setTimeline] = useState('Within 2–4 weeks');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
    }
  }, [preselectedService]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    }
  };

  const buildWhatsAppUrl = () => {
    const text = encodeURIComponent(
      `Hi Uzma, I'm ${name.trim() || 'interested in working with you'} regarding ${service}. ${
        message.trim() ? `Project details: ${message.trim()}` : 'I would love to discuss a website project.'
      }`
    );
    return `https://wa.me/?text=${text}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your name, email address, and brief project message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address so I can reply to you.');
      return;
    }

    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(false);
    setErrorMsg('');
  };

  const activeTestimonial = TESTIMONIALS_DATA[activeTestimonialIdx] ?? TESTIMONIALS_DATA[0];
  const testimonialBgImages = [
    PORTFOLIO_IMAGES.saas,
    PORTFOLIO_IMAGES.agency,
    PORTFOLIO_IMAGES.woocommerce,
  ];
  const activeBgImage = testimonialBgImages[activeTestimonialIdx] ?? PORTFOLIO_IMAGES.saas;

  return (
    <>
      {/* SECTION 11: TESTIMONIALS (Deep Crimson Silk with Scroll-Moving Background Image & 3D Showcase) */}
      <section
        ref={testimonialsRef}
        id="testimonials"
        className="relative overflow-hidden border-t border-white/10 bg-[#1E0509] py-20 text-[#FFF5F5] lg:py-28"
      >
        {/* Scroll-Parallax Moving Background Image */}
        <motion.div
          aria-hidden="true"
          style={{ y: bgParallaxY, scale: bgParallaxScale }}
          className="pointer-events-none absolute -inset-y-20 inset-x-0 z-0 overflow-hidden will-change-transform"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={activeBgImage}
              src={activeBgImage}
              alt=""
              referrerPolicy="no-referrer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.28 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>
          {/* Measured Dark Crimson contrast scrim so foreground typography stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1E0509]/88 via-[#1E0509]/74 to-[#1E0509]/92" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,rgba(220,38,38,0.18),transparent_60%)]" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">11. Testimonials</p>
                <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Trusted by engineering leads, creative directors, and founders.
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {TESTIMONIALS_DATA.map((t, idx) => {
                  const active = idx === activeTestimonialIdx;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTestimonialIdx(idx)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#991B1B] text-white'
                          : 'border border-white/15 bg-[#320B10] text-[#E6C4C7] hover:text-[#FFF5F5]'
                      }`}
                    >
                      {t.organization}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Reveal key={activeTestimonial.id} className="lg:col-span-7">
              <blockquote className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#320B10]/95 p-8 shadow-lg shadow-black/25 md:p-10">
                <div>
                  <Quote className="h-8 w-8 text-[#F87171]" aria-hidden="true" />
                  <p className="mt-5 font-display text-xl font-medium leading-relaxed text-[#FFF5F5] md:text-2xl">
                    “{activeTestimonial.quote}”
                  </p>
                </div>

                <footer className="mt-8 space-y-4 border-t border-white/12 pt-5">
                  <div className="text-xs font-semibold text-[#FCA5A5]">
                    Outcome: {activeTestimonial.outcome}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-base font-bold text-[#FFF5F5]">
                        {activeTestimonial.name}
                      </div>
                      <div className="text-xs text-[#E6C4C7]">
                        {activeTestimonial.role} <span aria-hidden="true">·</span>{' '}
                        {activeTestimonial.organization}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#E6C4C7]">
                      {activeTestimonial.projectType}
                    </span>
                  </div>
                </footer>
              </blockquote>
            </Reveal>

            <div className="flex flex-col gap-4 lg:col-span-5">
              {TESTIMONIALS_DATA.map((item, idx) => {
                const isSelected = idx === activeTestimonialIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTestimonialIdx(idx)}
                    className={`rounded-2xl border p-5 text-left shadow-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#F87171] bg-[#3A0E14]/95'
                        : 'border-white/12 bg-[#2B080D]/90 hover:bg-[#360C12]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#FCA5A5]">
                      <span>{item.organization}</span>
                      <span className="text-[#E6C4C7]">{item.role}</span>
                    </div>
                    <div className="mt-1 font-display text-base font-bold text-[#FFF5F5]">
                      {item.name}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#E6C4C7]">
                      {item.outcome}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <TestimonialsTrust3D
            activeTestimonialIdx={activeTestimonialIdx}
            onSelectTestimonial={setActiveTestimonialIdx}
          />
        </div>
      </section>

      {/* SECTION 12: CONTACT (Deep Crimson Finale) */}
      <section
        id="contact"
        className="obsidian-surface-gradient border-t border-white/10 py-20 text-[#FFF5F5] lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Direct Channels (Email & WhatsApp) */}
            <Reveal className="flex flex-col justify-between lg:col-span-5">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-[#FCA5A5]">12. Get In Touch</p>
                <h2 className="font-display text-[clamp(1.9rem,3.1vw,2.85rem)] font-bold leading-tight tracking-tight text-[#FFF5F5] [text-wrap:balance]">
                  Let’s build your next high-performing website.
                </h2>
                <p className="text-base leading-relaxed tracking-wide text-[#E6C4C7]">
                  Share your timeline and goals using the project brief form, email me directly, or launch an
                  instant WhatsApp inquiry.
                </p>
                <p className="text-xs font-medium text-[#E6C4C7]">
                  {CONTACT_INFO.availability} <span aria-hidden="true">·</span> {CONTACT_INFO.location}
                </p>
              </div>

              <div className="mt-8 space-y-4">
                {/* Direct Email Card */}
                <div className="rounded-2xl border border-white/12 bg-[#320B10] p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#FCA5A5]">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Direct Email</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#24070A] px-3 py-1.5 text-xs font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FCA5A5]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                      `Website Project Inquiry — ${service}`
                    )}`}
                    className="mt-3 block font-display text-lg font-bold text-[#FFF5F5] hover:text-[#FCA5A5] transition-colors break-all"
                  >
                    {CONTACT_INFO.email}
                  </a>
                  <p className="mt-1 text-xs text-[#E6C4C7]">Typical response time: under 12 hours</p>
                </div>

                {/* Direct WhatsApp Card */}
                <div className="rounded-2xl border border-white/12 bg-[#320B10] p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#FCA5A5]">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Project Chat</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#E6C4C7]">
                    Prefer a quick voice note or direct chat? Launch WhatsApp with your selected service
                    pre-filled.
                  </p>
                  <div className="mt-4">
                    <MagneticButton
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-white/15 bg-[#24070A] px-5 py-2.5 text-xs font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-[#F87171]" aria-hidden="true" />
                      <span>Message on WhatsApp</span>
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right Interactive Contact Form */}
            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="rounded-2xl border border-white/12 bg-[#320B10] p-7 shadow-sm md:p-10">
                {submitted ? (
                  <div className="space-y-6 py-8">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl accent-gradient text-white">
                      <Check className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-bold text-[#FFF5F5]">
                        Inquiry prepared for Uzma Mehboob
                      </h3>
                      <p className="text-sm leading-relaxed text-[#E6C4C7]">
                        Thank you, <strong className="text-[#FFF5F5]">{name}</strong>. Your brief for{' '}
                        <strong className="text-[#FFF5F5]">{service}</strong> ({timeline}) is ready—you can
                        send it immediately via your email client or WhatsApp below.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                          `Project Brief: ${service} — ${name}`
                        )}&body=${encodeURIComponent(
                          `Hi Uzma,\n\nName: ${name}\nEmail: ${email}\nService: ${service}\nTimeline: ${timeline}\n\nProject Details:\n${message}`
                        )}`}
                        className="inline-flex items-center gap-2 rounded-xl accent-gradient px-5 py-3 text-xs font-semibold text-white hover:opacity-95"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Send via Email App</span>
                      </a>

                      <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#24070A] px-5 py-3 text-xs font-semibold text-[#FFF5F5] hover:border-[#F87171] hover:text-[#FCA5A5]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#F87171]" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-4 py-3 text-xs font-semibold text-[#E6C4C7] hover:text-[#FFF5F5] cursor-pointer"
                      >
                        Edit Brief
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#FFF5F5]"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          required
                          className="mt-2 w-full rounded-xl border border-white/15 bg-[#1E0508] px-4 py-3 text-sm text-[#FFF5F5] placeholder:text-[#C89EA3] focus:border-[#F87171] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#FFF5F5]"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          required
                          className="mt-2 w-full rounded-xl border border-white/15 bg-[#1E0508] px-4 py-3 text-sm text-[#FFF5F5] placeholder:text-[#C89EA3] focus:border-[#F87171] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-service"
                          className="block text-xs font-semibold text-[#FFF5F5]"
                        >
                          Service Needed
                        </label>
                        <select
                          id="contact-service"
                          value={service}
                          onChange={(e) => setService(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-white/15 bg-[#1E0508] px-4 py-3 text-sm text-[#FFF5F5] focus:border-[#F87171] focus:outline-none"
                        >
                          {SERVICES_DATA.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-timeline"
                          className="block text-xs font-semibold text-[#FFF5F5]"
                        >
                          Target Timeline
                        </label>
                        <select
                          id="contact-timeline"
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-white/15 bg-[#1E0508] px-4 py-3 text-sm text-[#FFF5F5] focus:border-[#F87171] focus:outline-none"
                        >
                          <option value="Immediate (This week)">Immediate (This week)</option>
                          <option value="Within 2–4 weeks">Within 2–4 weeks</option>
                          <option value="1–2 months">1–2 months</option>
                          <option value="Ongoing retainer">Ongoing retainer</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#FFF5F5]"
                      >
                        Project Scope &amp; Goals
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about your website, WooCommerce store, or Figma design..."
                        required
                        className="mt-2 w-full rounded-xl border border-white/15 bg-[#1E0508] px-4 py-3 text-sm text-[#FFF5F5] placeholder:text-[#C89EA3] focus:border-[#F87171] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-semibold text-[#FCA5A5]">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <MagneticButton
                        type="submit"
                        className="rounded-xl accent-gradient border border-[#FCA5A5]/20 px-6 py-3.5 text-sm font-semibold text-white hover:opacity-95"
                      >
                        <span>Send Project Brief</span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </MagneticButton>

                      <span className="text-xs text-[#E6C4C7]">
                        Or email {CONTACT_INFO.email}
                      </span>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CLEAN EDITORIAL FOOTER */}
      <footer className="border-t border-white/10 bg-[#170406] py-10 text-[#FFF5F5]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <div className="font-display text-base font-bold text-[#FFF5F5]">Uzma Mehboob</div>
            <p className="mt-0.5 text-xs text-[#E6C4C7]">
              WordPress, Elementor Pro &amp; WooCommerce Developer · © 2027 All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#E6C4C7]">
            <a href="#about" className="hover:text-[#FFF5F5] transition-colors">
              About
            </a>
            <a href="#skills" className="hover:text-[#FFF5F5] transition-colors">
              Skills
            </a>
            <a href="#projects" className="hover:text-[#FFF5F5] transition-colors">
              Projects
            </a>
            <a href="#contact" className="hover:text-[#FFF5F5] transition-colors">
              Contact
            </a>
            <a
              href="#hero"
              aria-label="Back to top"
              className="inline-flex items-center gap-1 font-semibold text-[#FCA5A5] hover:text-[#FFF5F5] transition-colors"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
