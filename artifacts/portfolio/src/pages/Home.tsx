import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Code,
  Download,
  Mail,
  Menu,
  Twitter,
  X,
  GraduationCap,
  Store,
  Church,
  Bot,
} from "lucide-react";

import myPhoto from "@/assets/wintas-photo.png";
import aboutPhoto from "@/assets/wintas-about.png";
import GitHubShowcase from "@/components/GitHubShowcase";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import VenomButton from "@/components/VenomButton";
import ToolsMarquee from "@/components/ToolsMarquee";
import DotWordmark from "@/components/DotWordmark";
import CursorCTA from "@/components/CursorCTA";
import Testimonials, { type Testimonial } from "@/components/Testimonials";
import { useI18n } from "@/i18n";
import projectsData from "@/data/projects.json";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

// One icon and real example projects per service, in the same order as
// t.services.items in i18n.tsx.
const SERVICE_ICONS = [GraduationCap, Store, Church, Bot];
const SERVICE_EXAMPLES = [
  ["KOMU E-Library", "KOMU Website"],
  ["Tixora", "VTU Platform"],
  ["Church Auto Bot"],
  ["Church Auto Bot"],
];

// Client testimonials, quoted exactly as given (kept in English in every language).
const TESTIMONIALS: Testimonial[] = [
  {
    from: "Kingsley Ozumba Mbadiwe University (KOMU)",
    project: "KOMU E-Library",
    image: "testimonials/komu-elibrary.jpg",
    theme: "dark",
    quote: [
      "We commend the dedication, creativity, and technical expertise demonstrated in the development and redesign of the Kingsley Ozumba University digital platform.",
      "The contribution to this project reflects a strong commitment to innovation, effective website development, and improving the university's digital presence. The work has helped provide a more organised, accessible, and user-friendly online platform for the university community.",
      "We appreciate the professionalism, teamwork, and effort invested in bringing this project to life.",
    ],
  },
  {
    from: "Cathedral Church of Ss Peter and John the Divine, Nkwerre",
    project: "Church Auto Bot",
    image: "testimonials/church-bot.jpg",
    theme: "lime",
    quote: [
      "The Facebook automation platform has provided a more efficient and convenient approach to managing our church's social media activities. Its automated content generation, scheduling, and publishing capabilities have helped simplify the process of sharing updates and information on our Facebook page.",
      "We appreciate the technical creativity, dedication, and effort invested in developing a solution that supports our digital communication and online engagement.",
    ],
  },
  {
    from: "Kingsley Ozumba Mbadiwe University (KOMU)",
    project: "KOMU Website",
    image: "testimonials/komu-website.jpg",
    theme: "light",
    quote: [
      "We appreciate the valuable contributions made towards the development and redesign of the Kingsley Ozumba Mbadiwe University website. The project involved technical collaboration, creativity, and dedication towards improving the university's digital presence and online information delivery.",
      "The commitment and technical input demonstrated throughout the process contributed to the development of a more organised and accessible digital platform for the university community.",
    ],
  },
];

const navLinks = ["home", "about", "projects", "services", "contact"] as const;

function LaptopPreview({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="bg-[#f1f2f4] px-4 pt-6 sm:px-5 sm:pt-7">
      <div className="mx-auto w-[94%] max-w-[520px]">
        <div className="aspect-[16/10] overflow-hidden rounded-t-xl border-[7px] border-b-0 border-[#17191d] bg-[#17191d] shadow-[0_12px_28px_rgba(15,23,42,0.16)]">
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover object-left-top"
          />
        </div>
        <div className="relative mx-auto h-2.5 w-[108%] -translate-x-[4%] rounded-b-lg border-b border-[#777b82] bg-gradient-to-b from-[#d9dbe0] via-[#b8bbc1] to-[#92969d]">
          <div className="absolute left-1/2 top-0 h-1 w-16 -translate-x-1/2 rounded-b-md bg-[#a4a7ad]" />
        </div>
        <div className="mx-auto h-1 w-[88%] rounded-b-full bg-[#777b82]" />
      </div>
    </div>
  );
}

// For screenshots that already come framed in a device mockup.
function MockupPreview({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="bg-[#f1f2f4] px-4 pt-6 sm:px-5 sm:pt-7">
      <div className="mx-auto aspect-[16/10.6] w-[94%] max-w-[520px]">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-contain object-bottom"
        />
      </div>
    </div>
  );
}

type ProjectText = {
  description?: string;
  cvKicker?: string;
  cvTitle?: string;
  cvBullets?: string[];
};
type Project = {
  id: string;
  title: string;
  onWebsite: boolean;
  badge?: string;
  href?: string;
  linkLabel?: string;
  codeHref?: string;
  preview?: string;
  previewAlt?: string;
  framed?: boolean;
  icon?: string;
  iconBorder?: boolean;
  stack?: string[];
  text: Record<string, ProjectText | undefined>;
};

// Projects live in src/data/projects.json, shared with the CV generator.
const projects = (projectsData.projects as unknown as Project[]).filter(
  (project) => project.onWebsite !== false,
);
const publicPath = (file: string) => `${import.meta.env.BASE_URL}${file}`;

// On laptops and desktops the hero title grows until its longest line
// reaches the photo, whatever language is chosen.
function useFitHeroTitle(
  ref: { current: HTMLHeadingElement | null },
  language: string,
) {
  useEffect(() => {
    const h1 = ref.current;
    const column = h1?.parentElement;
    if (!h1 || !column) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const fit = () => {
      if (!desktop.matches) {
        h1.style.fontSize = "";
        return;
      }
      const spans = Array.from(h1.children) as HTMLElement[];
      h1.style.fontSize = "100px";
      spans.forEach((s) => (s.style.maxWidth = "none"));
      const widest = Math.max(...spans.map((s) => s.getBoundingClientRect().width));
      spans.forEach((s) => (s.style.maxWidth = ""));
      // Room = from the start of the text column to the photo, minus a gap.
      const col = column.getBoundingClientRect();
      const photo = h1
        .closest("section")
        ?.querySelector<HTMLElement>("[data-hero-photo]")
        ?.getBoundingClientRect();
      const rtl = getComputedStyle(h1).direction === "rtl";
      const gap = 40;
      let room = col.width;
      if (photo && photo.width) {
        room = rtl ? col.right - photo.right - gap : photo.left - col.left - gap;
      }
      if (!widest || !room) return;
      const size = Math.max(56, Math.min(120, Math.floor((100 * room) / widest)));
      h1.style.fontSize = `${size}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(column);
    desktop.addEventListener("change", fit);
    document.fonts?.ready.then(fit);
    return () => {
      ro.disconnect();
      desktop.removeEventListener("change", fit);
    };
  }, [ref, language]);
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t, language } = useI18n();
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  useFitHeroTitle(heroTitleRef, language);
  // "Let's Talk" and WhatsApp open a chat with a greeting in the visitor's language.
  const whatsappHref = `https://wa.me/2347083066127?text=${encodeURIComponent(t.nav.whatsappGreeting)}`;
  // The CV downloads in the visitor's language. All CVs are built from
  // src/data/projects.json by scripts/cv/generate_cv_translations.py.
  const cvFileName =
    language === "en"
      ? "Nnanna-Okechukwu-Jason-CV.pdf"
      : `Nnanna-Okechukwu-Jason-CV-${language.toUpperCase()}.pdf`;
  // ?v= changes on every deploy so browsers never serve an outdated CV.
  const cvVersion = import.meta.env.VITE_CV_VERSION ?? "2026-11-19";
  const cvHref =
    language === "en"
      ? `${import.meta.env.BASE_URL}Nnanna-Okechukwu-Jason-CV.pdf?v=${cvVersion}`
      : `${import.meta.env.BASE_URL}cv/${cvFileName}?v=${cvVersion}`;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background font-sans overflow-x-clip">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-[1400px] mx-auto px-5 max-[359px]:px-3 sm:px-8 py-4 flex items-center justify-between">
          <a href="#home" aria-label="WINTAS" className="flex-shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}logo-mark.png`}
              alt="WINTAS"
              width={44}
              height={44}
              className="w-9 h-9 max-[359px]:w-8 max-[359px]:h-8 sm:w-11 sm:h-11"
            />
          </a>

          <div className="hidden md:flex items-center gap-8 font-medium text-sm">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link}`}
                className="hover:text-muted-foreground transition-colors"
              >
                {t.nav[link]}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <LanguageSwitcher />
            <VenomButton
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              wrapperClassName="order-first md:order-none"
              className="block whitespace-nowrap bg-foreground text-background px-3.5 max-[359px]:px-2.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm rounded-full font-semibold transition-shadow hover:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
            >
              {t.nav.letsTalk}
            </VenomButton>
            <button
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full border border-border"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={t.nav.toggleMenu}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden border-t border-border/40 bg-background overflow-hidden"
            >
              <div className="px-5 py-6 flex flex-col gap-5">
                {navLinks.map((link) => (
                  <a
                    key={link}
                    href={`#${link}`}
                    className="text-lg font-medium hover:text-muted-foreground transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t.nav[link]}
                  </a>
                ))}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 bg-foreground text-background px-5 py-3 rounded-full text-sm font-semibold text-center"
                >
                  {t.nav.letsTalk}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="pt-28 sm:pt-32 lg:pt-28 pb-6 lg:pb-10 px-5 sm:px-8 max-w-[1400px] mx-auto lg:flex lg:min-h-[100svh] lg:items-center"
      >
        <div className="grid w-full lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-12 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="flex flex-col gap-6 sm:gap-8"
          >
            <motion.h1
              ref={heroTitleRef}
              variants={fadeInUp}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-[80px] leading-[1.02] font-bold tracking-tight"
            >
              <span className="block lg:w-max lg:whitespace-nowrap text-foreground">{t.hero.line1}</span>
              <span className="block lg:w-max lg:whitespace-nowrap text-muted-foreground">
                {t.hero.line2}
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-base sm:text-lg text-muted-foreground max-w-md font-light leading-relaxed"
            >
              {t.hero.intro}
            </motion.p>
          </motion.div>

          {/* Hero Image Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            data-hero-photo
            className="relative bg-card rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden border border-border lg:h-[min(calc(100svh-9rem),760px)] lg:w-auto lg:justify-self-end"
            style={{ aspectRatio: "4/5" }}
          >
            <img
              src={myPhoto}
              alt="Wintas"
              className="w-full h-full object-cover object-top"
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 bg-foreground text-background p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 max-w-[200px] sm:max-w-[240px] shadow-2xl"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0"></div>
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {t.hero.available}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-background/70 leading-tight">
                  {t.hero.availableText}
                </p>
              </div>
              <a
                href="mailto:nnannaokechukwu1@gmail.com"
                aria-label={t.contact.email}
                className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-background/20 flex items-center justify-center hover:bg-background/30 transition-colors"
              >
                <Mail size={16} />
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <ToolsMarquee />

      {/* About Section */}
      <section
        id="about"
        className="pt-10 pb-20 sm:pt-16 sm:pb-32 px-5 sm:px-8 max-w-[1400px] mx-auto"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center"
        >
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted max-w-sm mx-auto lg:max-w-none">
              <img
                src={aboutPhoto}
                alt="Wintas"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col gap-6 sm:gap-8">
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight"
            >
              {t.about.title}
            </motion.h2>

            <motion.p
              variants={fadeInUp}
              className="text-base sm:text-lg text-muted-foreground leading-relaxed"
            >
              {t.about.body}
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="grid sm:grid-cols-2 gap-6 sm:gap-8 pt-6 sm:pt-8"
            >
              <div>
                <h3 className="font-semibold text-base sm:text-lg mb-3 border-b border-border pb-2">
                  {t.about.expertise}
                </h3>
                <ul className="space-y-2 sm:space-y-3 text-muted-foreground text-sm sm:text-base">
                  {t.about.expertiseItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-base sm:text-lg mb-3 border-b border-border pb-2">
                  {t.services.title}
                </h3>
                <ul className="space-y-2 sm:space-y-3 text-muted-foreground text-sm sm:text-base">
                  {t.services.items.map((item) => (
                    <li key={item.title}>
                      <a
                        href="#services"
                        className="hover:text-foreground transition-colors"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            <motion.a
              variants={fadeInUp}
              href={cvHref}
              download={cvFileName}
              className="inline-flex items-center justify-center gap-3 self-start bg-foreground text-background px-6 py-3 rounded-full text-sm font-semibold hover:bg-foreground/80 transition-colors"
            >
              <Download className="w-4 h-4" />
              {t.about.downloadCv}
            </motion.a>
          </div>
        </motion.div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-20 sm:py-32 px-5 sm:px-8 bg-card">
        <div className="max-w-[1400px] mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3">
              {t.projects.title}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              {t.projects.subtitle}
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 sm:gap-7 xl:grid-cols-3">
            {projects.map((project, index) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: index * 0.1 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:border-foreground/25 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
              >
                {project.framed ? (
                  <MockupPreview
                    src={publicPath(project.preview ?? "")}
                    alt={
                      language === "en" && project.previewAlt
                        ? project.previewAlt
                        : t.projects.previewAlt(project.title)
                    }
                  />
                ) : (
                  <LaptopPreview
                    src={publicPath(project.preview ?? "")}
                    alt={
                      language === "en" && project.previewAlt
                        ? project.previewAlt
                        : t.projects.previewAlt(project.title)
                    }
                  />
                )}

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    {project.icon ? (
                      <img
                        src={publicPath(project.icon)}
                        alt=""
                        aria-hidden="true"
                        className={`h-12 w-12 flex-none rounded-2xl object-cover sm:h-14 sm:w-14 ${project.iconBorder ? "border border-border" : ""}`}
                      />
                    ) : null}
                    <div className="min-w-0">
                      {project.badge ? (
                        <span className="mb-1.5 inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                          {project.badge === "uiDesign"
                            ? t.projects.uiDesignBadge
                            : t.projects.templateBadge}
                        </span>
                      ) : null}
                      <h3 className="text-lg font-bold sm:text-xl">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {project.text[language]?.description ??
                          project.text.en?.description}
                      </p>
                      {project.stack?.length ? (
                        <ul
                          aria-label="Built with"
                          className="mt-3 flex flex-wrap gap-1.5"
                        >
                          {project.stack.map((tool) => (
                            <li
                              key={tool}
                              dir="ltr"
                              className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                            >
                              {tool}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3 border-t border-border pt-4">
                    {project.href ? (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
                      >
                        {project.linkLabel
                          ? t.projects.liveDemo
                          : t.projects.visitPage}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex min-h-11 w-full cursor-default items-center justify-center rounded-full border border-border px-5 text-sm font-semibold text-muted-foreground">
                        {t.projects.comingSoon}
                      </span>
                    )}
                    {project.codeHref ? (
                      <a
                        href={project.codeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
                      >
                        {t.projects.viewCode}
                        <Code className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <GitHubShowcase />
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="py-20 sm:py-32 px-5 sm:px-8 max-w-[1400px] mx-auto"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mb-12 sm:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3">
            {t.services.title}
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
            {t.services.subtitle}
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid sm:grid-cols-2 gap-4 sm:gap-6"
        >
          {t.services.items.map((item, i) => {
            const Icon = SERVICE_ICONS[i] ?? Bot;
            const quoteHref = `https://wa.me/2347083066127?text=${encodeURIComponent(
              `${t.services.quoteMessage} ${item.title}`,
            )}`;
            return (
              <motion.article
                key={item.title}
                variants={fadeInUp}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:p-8"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.text}
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {t.services.example}:
                  </span>{" "}
                  <span dir="ltr">{SERVICE_EXAMPLES[i]?.join(", ")}</span>
                </p>
                <a
                  href={quoteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-2 self-start rounded-full border border-foreground/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                >
                  {t.services.quote}
                  <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </a>
              </motion.article>
            );
          })}
        </motion.div>
      </section>

      {/* Testimonials Section */}
      <Testimonials
        title={t.testimonials.title}
        projectLabel={t.testimonials.project}
        items={TESTIMONIALS}
        assetUrl={publicPath}
      />

      {/* Contact Section */}
      <section
        id="contact"
        className="py-20 sm:py-32 px-5 sm:px-8 max-w-[1400px] mx-auto"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="max-w-2xl"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-none mb-5 sm:mb-6"
          >
            {t.contact.titleLine1} <br />
            <span className="text-muted-foreground">
              {t.contact.titleLine2}
            </span>
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="text-base sm:text-xl text-muted-foreground mb-10 sm:mb-12"
          >
            {t.contact.body}
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col gap-5">
            {/* Email */}
            <a
              href="mailto:nnannaokechukwu1@gmail.com"
              className="flex items-center gap-4 group w-fit"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:bg-foreground group-hover:text-background transition-colors flex-shrink-0">
                <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                  {t.contact.email}
                </p>
                <p className="text-base sm:text-lg font-semibold group-hover:text-muted-foreground transition-colors">
                  nnannaokechukwu1@gmail.com
                </p>
              </div>
            </a>

            {/* Twitter / X */}
            <a
              href="https://x.com/wintasblog"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 group w-fit"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:bg-foreground group-hover:text-background transition-colors flex-shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 sm:w-6 sm:h-6 fill-current"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.259 5.632L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                  Twitter / X
                </p>
                <p className="text-base sm:text-lg font-semibold group-hover:text-muted-foreground transition-colors">
                  @wintasblog
                </p>
              </div>
            </a>

            {/* Dribbble */}
            <a
              href="https://dribbble.com/wintas"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 group w-fit"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:bg-[#EA4C89] group-hover:text-white transition-colors flex-shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 sm:w-6 sm:h-6 fill-current"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                  Dribbble
                </p>
                <p className="text-base sm:text-lg font-semibold group-hover:text-muted-foreground transition-colors">
                  @wintas
                </p>
              </div>
            </a>

            {/* WhatsApp */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 group w-fit"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:bg-[#25D366] group-hover:text-white transition-colors flex-shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 sm:w-6 sm:h-6 fill-current"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5 uppercase tracking-wider font-medium">
                  {t.contact.whatsapp}
                </p>
                <p className="text-base sm:text-lg font-semibold group-hover:text-muted-foreground transition-colors">
                  {t.contact.contactMe}
                </p>
              </div>
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] text-white pt-10 sm:pt-14 pb-6 sm:pb-10 px-5 sm:px-8 overflow-hidden">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-start pb-8 sm:pb-10 border-b border-white/10">
          <a
            href="#home"
            aria-label="WINTAS"
            className="flex flex-col items-center sm:items-start gap-4 flex-shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo-mark-white.png`}
              alt=""
              width={48}
              height={48}
              loading="lazy"
              className="w-11 h-11 sm:w-12 sm:h-12"
            />
            <span className="footer-brand font-mono text-xs sm:text-sm uppercase text-white/85">
              <span dir="ltr">WINTAS</span> · {t.meta.title.split("|")[1]?.trim()}
            </span>
          </a>
          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 sm:gap-6 text-xs sm:text-sm text-white/60">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link}`}
                className="hover:text-white transition-colors"
              >
                {t.nav[link]}
              </a>
            ))}
          </div>
          <div className="text-xs sm:text-sm text-white/60">
            © {new Date().getFullYear()} WINTAS · Nnanna Okechukwu. {t.footer.rights}
          </div>
        </div>
        <DotWordmark className="max-w-[1400px] mx-auto mt-8 sm:mt-12" />
      </footer>
      <CursorCTA href={whatsappHref} label={t.nav.letsTalk} />
    </div>
  );
}
