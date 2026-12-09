export interface SkillItem {
  id: string;
  name: string;
  category: 'WordPress Ecosystem' | 'Frontend Code' | 'Growth & Workflow';
  proficiency: number;
  summary: string;
  deliverables: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  category: 'WooCommerce' | 'Elementor Pro' | 'Custom ACF';
  year: string;
  image: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  liveLabel: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  deliverable: string;
  turnaround: string;
}

export interface ExpertiseTab {
  id: string;
  label: string;
  headline: string;
  description: string;
  points: string[];
  codeSnippetTitle: string;
  codeSnippet: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  description: string;
  output: string;
}

export interface ToolItem {
  name: string;
  category: string;
  role: string;
  featured?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  projectType: string;
  quote: string;
  outcome: string;
}

export const PORTFOLIO_IMAGES = {
  portrait: '/src/assets/images/uzma_studio_portrait_1796751853490.jpg',
  woocommerce: '/src/assets/images/project_woocommerce_luxury_1796751852081.jpg',
  saas: '/src/assets/images/project_saas_elementor_1796751852233.jpg',
  realestate: '/src/assets/images/project_realestate_acf_1796751853879.jpg',
  agency: '/src/assets/images/project_editorial_agency_1796751853490.jpg',
  workspace: '/src/assets/images/workspace_craft_closeup_1796751855132.jpg',
};

export const HERO_METRICS = [
  { value: '35+', label: 'Production WordPress Launches' },
  { value: '98/100', label: 'Average Core Web Vitals Score' },
  { value: '2+ Yrs', label: 'Agency & Product Delivery' },
  { value: 'BS CS', label: 'University of Sargodha' },
];

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'wordpress',
    name: 'WordPress',
    category: 'WordPress Ecosystem',
    proficiency: 96,
    summary:
      'Custom theme development, clean template hierarchies, security hardening, and scalable multisite architectures.',
    deliverables: ['Custom Child Themes', 'Block & Classic Architecture', 'Security & Backup Hardening'],
  },
  {
    id: 'elementor-pro',
    name: 'Elementor Pro',
    category: 'WordPress Ecosystem',
    proficiency: 98,
    summary:
      'Pixel-accurate visual design systems built with Flexbox Containers, Theme Builder, custom CSS overrides, and lean DOM output.',
    deliverables: ['Global Design Tokens', 'Loop Grids & Popups', 'Custom Widget Styling'],
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    category: 'WordPress Ecosystem',
    proficiency: 94,
    summary:
      'High-converting online storefronts with tailored checkout flows, variable product UX, payment gateways, and order automation.',
    deliverables: ['Custom Cart & Checkout', 'Variable Product Filtering', 'Stripe & Local Gateways'],
  },
  {
    id: 'acf',
    name: 'ACF (Advanced Custom Fields)',
    category: 'WordPress Ecosystem',
    proficiency: 93,
    summary:
      'Structured content modeling with Custom Post Types, Repeater fields, and Flexible Content blocks so clients edit safely.',
    deliverables: ['Custom Post Types', 'Flexible Layout Modules', 'Dynamic Elementor Bindings'],
  },
  {
    id: 'html',
    name: 'HTML5',
    category: 'Frontend Code',
    proficiency: 97,
    summary:
      'Semantic, accessible document structure engineered for screen readers, clean SEO indexing, and zero layout bloat.',
    deliverables: ['WCAG AA Landmarks', 'Semantic Article Markup', 'ARIA Interactive Patterns'],
  },
  {
    id: 'css',
    name: 'CSS3 & Responsive Grid',
    category: 'Frontend Code',
    proficiency: 96,
    summary:
      'Modern CSS Grid, Flexbox, fluid clamp typography, and smooth GPU-composited micro-interactions across every breakpoint.',
    deliverables: ['Fluid Typography Scales', 'Zero-Overflow Layouts', 'Custom Micro-Animations'],
  },
  {
    id: 'javascript',
    name: 'JavaScript (ES6+)',
    category: 'Frontend Code',
    proficiency: 89,
    summary:
      'Interactive DOM behaviors, AJAX filtering, custom sliders, WooCommerce cart listeners, and lightweight frontend logic.',
    deliverables: ['AJAX Content Filters', 'Interactive Modals & Forms', 'REST API Integrations'],
  },
  {
    id: 'seo',
    name: 'Technical SEO',
    category: 'Growth & Workflow',
    proficiency: 92,
    summary:
      'Schema markup, Core Web Vitals optimization, image compression pipelines, clean URL architecture, and crawlability audits.',
    deliverables: ['JSON-LD Rich Snippets', 'LCP / CLS Optimization', 'RankMath & Yoast Tuning'],
  },
  {
    id: 'git-github',
    name: 'Git & GitHub',
    category: 'Growth & Workflow',
    proficiency: 91,
    summary:
      'Disciplined branching workflows, pull-request reviews, versioned theme releases, and safe staging-to-production deployments.',
    deliverables: ['Feature Branch Workflows', 'PR Code Reviews', 'Zero-Downtime Deploys'],
  },
];

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: 'codestthinker',
    company: 'CodestThinker',
    role: 'WordPress & Frontend Web Developer',
    period: '2025 — Present',
    location: 'On-site & Hybrid · Agency Production',
    summary:
      'Leading end-to-end WordPress, Elementor Pro, and WooCommerce builds for international clients—turning complex Figma concepts into fast, maintainable web platforms.',
    highlights: [
      'Engineered 20+ responsive WordPress & WooCommerce websites with custom ACF content architectures and clean client-editable dashboards.',
      'Reduced average page load times by 42% through asset deferral, lean Elementor container nesting, and WebP/AVIF media pipelines.',
      'Implemented technical SEO schemas, multilingual-ready layouts, and GitHub version control across multi-developer sprint teams.',
    ],
    stack: ['WordPress', 'Elementor Pro', 'WooCommerce', 'ACF', 'JavaScript', 'Technical SEO'],
  },
  {
    id: 'codehub',
    company: 'Codehub',
    role: 'WordPress Developer',
    period: '2024 — 2025',
    location: 'Studio Team · Web Engineering',
    summary:
      'Built custom business sites, landing pages, and e-commerce portals while establishing reusable frontend CSS standards and responsive QA workflows.',
    highlights: [
      'Converted high-precision Figma wireframes into semantic HTML5, modern CSS3, and custom WordPress templates with strict cross-browser parity.',
      'Customized WooCommerce product archives, variation swatches, and friction-free checkout flows for retail and B2B brands.',
      'Collaborated with designers and backend engineers using Git & GitHub to ship clean, bug-free production releases on schedule.',
    ],
    stack: ['WordPress', 'HTML5', 'CSS3', 'Elementor Pro', 'WooCommerce', 'Git & GitHub'],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'clay-canvas',
    title: 'Clay & Canvas — Artisanal Ceramics Storefront',
    client: 'Clay & Canvas Studio',
    category: 'WooCommerce',
    year: '2026',
    image: PORTFOLIO_IMAGES.woocommerce,
    summary:
      'A tactile, high-converting WooCommerce flagship for handcrafted stoneware collections with instant variation switching and frictionless checkout.',
    challenge:
      'Their previous theme suffered from a 4.8s mobile load time and a cluttered 5-step checkout that caused high cart abandonment.',
    solution:
      'Rebuilt the storefront with a lean custom child theme, Elementor Pro Theme Builder templates, AJAX cart drawer, and optimized WooCommerce checkout.',
    outcome: '+38% checkout completion rate and 98/100 desktop PageSpeed within 30 days of launch.',
    metrics: [
      { label: 'Checkout Conversion', value: '+38%' },
      { label: 'Mobile LCP', value: '1.1s' },
      { label: 'PageSpeed Score', value: '98' },
    ],
    stack: ['WooCommerce', 'WordPress', 'Elementor Pro', 'Custom CSS', 'JavaScript'],
    liveLabel: 'E-Commerce Architecture',
  },
  {
    id: 'nexus-b2b',
    title: 'Nexus Cloud — B2B SaaS & Consultancy Platform',
    client: 'Nexus Digital Advisory',
    category: 'Elementor Pro',
    year: '2026',
    image: PORTFOLIO_IMAGES.saas,
    summary:
      'Conversion-focused SaaS marketing platform built with reusable Elementor Pro container systems, interactive ROI sections, and SEO landing hubs.',
    challenge:
      'The marketing team needed to spin up campaign pages weekly without developer bottlenecks or breaking brand typography.',
    solution:
      'Architected a modular 18-component Elementor Pro design system synced with global tokens, custom CSS micro-interactions, and clean schema markup.',
    outcome: '3x faster campaign page publishing and +64% organic demo bookings in Q1.',
    metrics: [
      { label: 'Demo Inquiries', value: '+64%' },
      { label: 'Publishing Speed', value: '3x' },
      { label: 'DOM Elements', value: '-41%' },
    ],
    stack: ['WordPress', 'Elementor Pro', 'Technical SEO', 'HTML5/CSS3', 'JavaScript'],
    liveLabel: 'SaaS Design System',
  },
  {
    id: 'oakhaven-estates',
    title: 'Archetype Properties — Architectural Real Estate',
    client: 'Archetype Realty Group',
    category: 'Custom ACF',
    year: '2025',
    image: PORTFOLIO_IMAGES.realestate,
    summary:
      'Bespoke property showcase powered by Advanced Custom Fields, multi-criteria AJAX filtering, and editorial listing monographs.',
    challenge:
      'Agents struggled to maintain consistent property specs, floorplans, and neighborhood guides inside a generic page builder.',
    solution:
      'Engineered a dedicated Property Custom Post Type with structured ACF field groups, dynamic Elementor Loop Grids, and instant filter queries.',
    outcome: '100% consistent listing formatting across 140+ properties with sub-second search.',
    metrics: [
      { label: 'Managed Listings', value: '140+' },
      { label: 'Filter Latency', value: '180ms' },
      { label: 'Organic Traffic', value: '+82%' },
    ],
    stack: ['WordPress', 'ACF Pro', 'Custom Post Types', 'JavaScript', 'Elementor Pro'],
    liveLabel: 'Dynamic ACF Platform',
  },
  {
    id: 'aurora-creative',
    title: 'Aurora Creative Co. — Editorial Agency Showcase',
    client: 'Aurora Brand Studio',
    category: 'Elementor Pro',
    year: '2025',
    image: PORTFOLIO_IMAGES.agency,
    summary:
      'Bold geometric agency portfolio pairing editorial storytelling with smooth CSS Grid case studies and Git-versioned deployment.',
    challenge:
      'Needed an unmistakably high-craft visual presence that stayed lightweight despite rich photography and interactive case study grids.',
    solution:
      'Crafted custom CSS Grid layouts inside lean Elementor containers, lazy-loaded responsive images, and clean OpenGraph/SEO metadata.',
    outcome: '99 Performance score on Lighthouse and 2.4x increase in inbound creative briefs.',
    metrics: [
      { label: 'Lighthouse Perf.', value: '99' },
      { label: 'Inbound Briefs', value: '2.4x' },
      { label: 'CLS Shift', value: '0.00' },
    ],
    stack: ['WordPress', 'Elementor Pro', 'CSS Grid', 'Git & GitHub', 'SEO'],
    liveLabel: 'Agency Editorial Web',
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'custom-wp',
    index: '01',
    title: 'Custom WordPress Development',
    description:
      'Tailored WordPress builds engineered from clean foundations—fast, secure, and effortlessly manageable by your team.',
    deliverable: 'Custom Theme · Staging Setup · Admin Guide',
    turnaround: '2–4 Weeks',
  },
  {
    id: 'elementor-systems',
    index: '02',
    title: 'Elementor Pro Design Systems',
    description:
      'Figma-to-Elementor execution using lean Flexbox containers, global design tokens, and zero bloated third-party add-on packs.',
    deliverable: 'Global Style Kit · Reusable Templates · Responsive QA',
    turnaround: '1–3 Weeks',
  },
  {
    id: 'woocommerce-stores',
    index: '03',
    title: 'WooCommerce Store Engineering',
    description:
      'End-to-end e-commerce stores crafted for conversion—custom product pages, streamlined checkout, payment gateways, and speed.',
    deliverable: 'Storefront · Checkout Optimization · Payment Integration',
    turnaround: '3–5 Weeks',
  },
  {
    id: 'acf-architecture',
    index: '04',
    title: 'ACF & Dynamic Content Models',
    description:
      'Structured Custom Post Types, Taxonomies, and Repeater schemas so complex directories and case studies stay organized.',
    deliverable: 'CPT Schema · ACF Field Groups · Dynamic Loops',
    turnaround: '1–2 Weeks',
  },
  {
    id: 'seo-speed',
    index: '05',
    title: 'Technical SEO & Core Web Vitals',
    description:
      'Deep speed diagnostics, asset optimization, semantic HTML structure, and JSON-LD schema so Google rewards your site.',
    deliverable: '90+ Core Web Vitals · Schema Markup · Audit Report',
    turnaround: '5–10 Days',
  },
  {
    id: 'git-maintenance',
    index: '06',
    title: 'Frontend Polish & Git Maintenance',
    description:
      'Custom HTML/CSS/JS enhancements, version-controlled updates via GitHub, and proactive security & uptime stewardship.',
    deliverable: 'GitHub Repo · Monthly Audits · Priority Fixes',
    turnaround: 'Ongoing / Retainer',
  },
];

export const EXPERTISE_TABS: ExpertiseTab[] = [
  {
    id: 'elementor-architecture',
    label: 'Elementor Pro Systems',
    headline: 'Clean Flexbox Containers Without Plugin Bloat',
    description:
      'Most Elementor sites feel sluggish because of nested legacy sections and heavy widget packs. I build exclusively with native Flexbox/Grid containers, global variables, and surgical custom CSS.',
    points: [
      'Global typography, spacing, and burnt-orange/neutral color tokens synced across every template.',
      'Theme Builder headers, single post monographs, 404 routes, and custom archive loop grids.',
      'Lean DOM depth targeting under 800 nodes per page for instant mobile rendering.',
    ],
    codeSnippetTitle: 'Global Container & Fluid Scale CSS',
    codeSnippet: `:root {
  --uz-container-max: 1200px;
  --uz-radius-card: 16px;
  --uz-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}

.elementor-section-editorial {
  padding-inline: clamp(1.25rem, 4vw, 3rem);
  transition: transform 180ms var(--uz-ease-out);
}`,
  },
  {
    id: 'acf-modeling',
    label: 'ACF & Custom Post Types',
    headline: 'Structured Content Clients Cannot Break',
    description:
      'By separating structured data in Advanced Custom Fields from visual presentation in Elementor Pro or custom PHP templates, non-technical editors update content in seconds safely.',
    points: [
      'Custom Post Types for Projects, Real Estate, Team Members, and Case Studies.',
      'ACF Flexible Content & Repeater fields mapped directly to dynamic loop templates.',
      'Sanitized, escaped PHP output following strict WordPress coding standards.',
    ],
    codeSnippetTitle: 'Dynamic ACF Query & Safe Output',
    codeSnippet: `$projects = new WP_Query([
  'post_type'      => 'featured_project',
  'posts_per_page' => 6,
  'meta_key'       => 'launch_year',
  'orderby'        => 'meta_value_num',
  'order'          => 'DESC',
]);`,
  },
  {
    id: 'woo-performance',
    label: 'WooCommerce Checkout & Speed',
    headline: 'High-Trust Storefronts Built to Convert',
    description:
      'Every second of checkout friction costs revenue. I streamline WooCommerce scripts, load cart fragments smartly, and craft mobile-first product galleries.',
    points: [
      'Dequeue unused WooCommerce assets on non-shop pages to protect Core Web Vitals.',
      'Custom variation swatches, sticky mobile Add-to-Cart, and distraction-free checkout.',
      'Tested payment & shipping webhook flows across staging before production launch.',
    ],
    codeSnippetTitle: 'Conditional WooCommerce Asset Trim',
    codeSnippet: `add_action('wp_enqueue_scripts', function () {
  if (!is_woocommerce() && !is_cart() && !is_checkout()) {
    wp_dequeue_style('woocommerce-general');
    wp_dequeue_script('wc-cart-fragments');
  }
}, 99);`,
  },
  {
    id: 'seo-foundations',
    label: 'Technical SEO & Semantics',
    headline: 'Search Readiness Baked Into Every Tag',
    description:
      'Great design is invisible if search engines cannot parse it. Every layout ships with proper heading hierarchy, structured JSON-LD schema, and clean canonical URLs.',
    points: [
      'Single H1 hierarchy, semantic <article> / <section> landmarks, and descriptive alt attributes.',
      'Automated XML sitemaps, breadcrumb schema, and OpenGraph social share cards.',
      'Preloaded critical fonts and WebP media sizing for sub-2s Largest Contentful Paint.',
    ],
    codeSnippetTitle: 'Semantic Schema & LCP Preload',
    codeSnippet: `<link rel="preload" as="font" type="font/woff2"
      href="/assets/fonts/bricolage.woff2" crossorigin />
<script type="application/ld+json">
  { "@context": "https://schema.org", "@type": "ProfessionalService" }
</script>`,
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discovery & Architecture',
    duration: 'Days 1–3',
    description:
      'Audit business goals, audience journeys, sitemap structure, and content model requirements before touching a line of code.',
    output: 'Sitemap · ACF Content Spec · Scope Plan',
  },
  {
    number: '02',
    title: 'Design System & Layout',
    duration: 'Days 4–8',
    description:
      'Translate brand identity into responsive desktop/mobile grid systems, typography scales, and reusable component tokens.',
    output: 'Global Tokens · Responsive Wireframes',
  },
  {
    number: '03',
    title: 'Custom Build & Integration',
    duration: 'Days 9–18',
    description:
      'Assemble lean Elementor Pro templates, custom CSS/JS interactions, WooCommerce flows, and ACF dynamic fields in LocalWP/Git.',
    output: 'Staging Site · Custom Modules · Git Repo',
  },
  {
    number: '04',
    title: 'Speed, SEO & Device QA',
    duration: 'Days 19–22',
    description:
      'Test across real viewports, compress assets, validate Core Web Vitals, run technical SEO checks, and verify forms/checkouts.',
    output: '95+ Lighthouse · Cross-Browser Sign-off',
  },
  {
    number: '05',
    title: 'Launch & Client Handover',
    duration: 'Day 23+',
    description:
      'Zero-downtime production deployment, backup automation, Google Search Console indexing, and a tailored editor walkthrough.',
    output: 'Live Website · Video Walkthrough · Support',
  },
];

export const TOOLS_DATA: ToolItem[] = [
  {
    name: 'Claude AI',
    category: 'AI Engineering Partner',
    role: 'Architectural planning, clean PHP/JS refactoring, accessibility audits, and semantic schema reviews.',
    featured: true,
  },
  {
    name: 'OpenAI Codex',
    category: 'AI Code Acceleration',
    role: 'Rapid WordPress hook scaffolding, WooCommerce filter prototypes, and automated QA edge-case checks.',
    featured: true,
  },
  {
    name: 'Git & GitHub',
    category: 'Version Control',
    role: 'Feature branching, pull requests, and clean release history.',
  },
  {
    name: 'Figma',
    category: 'UI/UX Handoff',
    role: 'Inspecting spacing tokens, grids, and responsive component specs.',
  },
  {
    name: 'LocalWP',
    category: 'Local Environment',
    role: 'Isolated PHP 8.x & MySQL local sandboxes before staging push.',
  },
  {
    name: 'VS Code',
    category: 'Code Editor',
    role: 'Primary workspace for custom CSS, JS, and theme PHP templates.',
  },
  {
    name: 'Google Lighthouse & GSC',
    category: 'Performance & SEO',
    role: 'Real-world Core Web Vitals diagnostics and search indexing.',
  },
  {
    name: 'WP-CLI & Staging',
    category: 'Deployment Ops',
    role: 'Database migrations, cache flushes, and safe production releases.',
  },
];

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Tariq Mahmood',
    role: 'Engineering Lead',
    organization: 'CodestThinker',
    projectType: 'Agency WordPress & WooCommerce Delivery',
    quote:
      'Before Uzma joined our sprint pipeline, complex Elementor and WooCommerce builds regularly slipped past QA due to responsive edge cases. She standardized our container structure and ACF modeling, cutting post-launch CSS bugs dramatically.',
    outcome: '42% faster page loads and consistent client approvals on first staging review.',
  },
  {
    id: 't2',
    name: 'Sanaullah Khan',
    role: 'Creative Director',
    organization: 'Codehub',
    projectType: 'Figma-to-WordPress Production',
    quote:
      'Most developers approximate spacing and typography from Figma—Uzma builds down to the exact grid ratio. Every interactive state, hover curve, and mobile breakpoint arrived cleanly versioned in GitHub.',
    outcome: '100% design fidelity across 15+ agency client launches.',
  },
  {
    id: 't3',
    name: 'Hannah Alverez',
    role: 'Founder',
    organization: 'Clay & Canvas Studio',
    projectType: 'Custom WooCommerce Storefront',
    quote:
      'Our previous store felt clunky on mobile and our team could barely edit product stories without breaking layouts. Uzma rebuilt our WooCommerce storefront with intuitive ACF fields and a calm, effortless checkout flow.',
    outcome: '+38% increase in completed mobile checkouts within the first month.',
  },
];

export const CONTACT_INFO = {
  email: 'uzmamehboob79@gmail.com',
  location: 'Sargodha, Pakistan · Available Remote Worldwide',
  availability: 'Open for Q1 2027 WordPress, WooCommerce & Frontend Projects',
};
