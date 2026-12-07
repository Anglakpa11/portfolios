import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

import cvPdf from '../assets/Ang cv (2) (1).pdf';

import newsAppImg from '/assets/newsapp.jpg';
import uiEcommerceImg from '/assets/neplay_wireframes.png';
import zavImg from '/assets/zameen.png';
import neplayHomeImg from '/assets/neplay_home.jpg';
import neplayWireframeImg from '/assets/neplay_wireframe.png';

const NavLink = ({ href, children, onClick }) => {
  return (
    <motion.a
      href={href}
      onClick={onClick}
      initial="initial"
      whileHover="hover"
      className="relative overflow-hidden block text-white hover:text-white transition-colors text-[18px] lg:text-[20px]"
    >
      <motion.div
        variants={{
          initial: { y: 0 },
          hover: { y: "-100%" }
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
      <motion.div
        variants={{
          initial: { y: "100%" },
          hover: { y: 0 }
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        {children}
      </motion.div>
    </motion.a>
  );
};

const SECTIONS = [
  { id: 'top', label: 'Intro' },
  { id: 'problems', label: 'Problems' },
  { id: 'goals', label: 'Goals' },
  { id: 'features', label: 'Features' },
  { id: 'process', label: 'Process' },
  { id: 'final-ui', label: 'Final UI' },
  { id: 'outcome', label: 'Outcome' },
  { id: 'learnings', label: 'Learnings' },
];

export default function NeplayCaseStudy({ onClose }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('top');
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollRef = useRef(null);

  const handleBackToSelectedWork = () => {
    if (onClose) onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Scroll-spy: track active section
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const containerHeight = container.clientHeight;
      setIsScrolled(scrollTop > 120);
      let current = SECTIONS[0].id;

      for (const sec of SECTIONS) {
        const el = container.querySelector(`#${sec.id}`);
        if (!el) continue;
        const top = el.offsetTop - containerHeight * 0.35;
        if (scrollTop >= top) current = sec.id;
      }
      setActiveSection(current);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const container = scrollRef.current;
    if (!container) return;
    const el = container.querySelector(`#${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const menuVariants = {
    closed: {
      x: "100%",
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.05, staggerDirection: -1 }
    },
    open: {
      x: "0%",
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    closed: { opacity: 0, y: 20 },
    open: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <motion.div
      ref={scrollRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#f5f4f0] text-[#111111] font-sans selection:bg-[#6D3BFF] selection:text-white cursor-auto [&_a]:cursor-pointer [&_button]:cursor-pointer [&_a]:text-inherit [&_a]:no-underline"
    >
      {/* User Portfolio Navbar */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[24px] md:top-[36px] left-[24px] md:left-[40px] right-[24px] md:right-[40px] z-50 flex justify-between items-center"
      >
        <div className="flex items-center gap-4">
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              handleBackToSelectedWork();
            }}
            className="flex items-center cursor-pointer"
          >
            <span className="font-racing text-[32px] md:text-[42px] uppercase tracking-wider text-white italic leading-none select-none">
              ANG
            </span>
          </a>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-[40px] lg:gap-[60px]">

          <div className="flex items-center gap-4">
            {onClose && (
              <motion.button
                type="button"
                onClick={handleBackToSelectedWork}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-center gap-2 h-[44px] md:h-[52px] px-[20px] md:px-[24px] bg-white/10 text-white border border-white/20 rounded-[8px] font-semibold text-[18px] lg:text-[20px] hover:bg-white/20 transition-colors shrink-0 leading-none cursor-pointer"
              >
                <ArrowLeft size={18} />
                Back
              </motion.button>
            )}
            <motion.a
              href={cvPdf}
              download="Ang_Lakpa_Sherpa_CV.pdf"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center justify-center h-[44px] md:h-[52px] px-[20px] md:px-[24px] bg-[#6D3BFF] !text-white rounded-[8px] font-semibold text-[18px] lg:text-[20px] hover:bg-[#5b2ee6] transition-colors shrink-0 leading-none cursor-pointer"
            >
              Download resume
            </motion.a>
          </div>
        </div>

        {/* Mobile Actions & Toggle */}
        <div className="md:hidden flex items-center gap-3 z-50">
          {onClose && (
            <button
              type="button"
              onClick={handleBackToSelectedWork}
              className="flex items-center gap-1.5 h-[36px] px-3 bg-white/10 text-white border border-white/20 rounded-[8px] text-[13px] font-semibold cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex flex-col gap-1.5 p-2"
            aria-label="Toggle Menu"
          >
            <motion.div
              animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 8 : 0 }}
              className="w-8 h-[2px] bg-white rounded-full"
            />
            <motion.div
              animate={{ opacity: isOpen ? 0 : 1 }}
              className="w-8 h-[2px] bg-white rounded-full"
            />
            <motion.div
              animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? -8 : 0 }}
              className="w-8 h-[2px] bg-white rounded-full"
            />
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            className="fixed inset-0 bg-[#0A0A0A] z-[40] flex flex-col justify-center px-[40px] md:hidden"
          >
            <nav className="flex flex-col gap-8">
              <motion.div variants={itemVariants}>
                <NavLink href="#problems" onClick={() => setIsOpen(false)}>( PROBLEMS )</NavLink>
              </motion.div>
              <motion.div variants={itemVariants}>
                <NavLink href="#features" onClick={() => setIsOpen(false)}>( FEATURES )</NavLink>
              </motion.div>
              <motion.div variants={itemVariants}>
                <NavLink href="#process" onClick={() => setIsOpen(false)}>( PROCESS )</NavLink>
              </motion.div>
              <motion.div variants={itemVariants}>
                <motion.a
                  href={cvPdf}
                  download="Ang_Lakpa_Sherpa_CV.pdf"
                  className="inline-block text-[28px] font-bold text-[#6D3BFF] mt-4"
                  onClick={() => setIsOpen(false)}
                >
                  RESUME ↘
                </motion.a>
              </motion.div>
              {onClose && (
                <motion.div variants={itemVariants}>
                  <button
                    type="button"
                    onClick={() => { setIsOpen(false); handleBackToSelectedWork(); }}
                    className="inline-flex items-center gap-2 text-[24px] font-bold text-[#6D3BFF] mt-2 cursor-pointer"
                  >
                    <ArrowLeft size={22} />
                    BACK
                  </button>
                </motion.div>
              )}
            </nav>

            <motion.div
              variants={itemVariants}
              className="absolute bottom-[40px] left-[40px] text-white/40 text-[14px] font-bold tracking-widest uppercase"
            >
              ©2024 PORTFOLIO
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Back to Selected Work button when scrolled */}
      <AnimatePresence>
        {onClose && isScrolled && !isOpen && (
          <motion.button
            type="button"
            onClick={handleBackToSelectedWork}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[20px] left-[20px] md:left-[40px] z-[210] flex items-center gap-2 h-[40px] md:h-[44px] px-4 bg-[#111111]/90 backdrop-blur-md text-white border border-white/15 rounded-full text-[13px] md:text-[14px] font-semibold shadow-lg hover:bg-[#6D3BFF] hover:border-[#6D3BFF] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back
          </motion.button>
        )}
      </AnimatePresence>

      {/* Fixed Side Dots Navigation */}
      <nav className="hidden sm:flex flex-col gap-2.5 fixed right-[28px] top-1/2 -translate-y-1/2 z-[200] items-end" aria-label="Page sections">
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            className="group flex items-center gap-2.5 bg-transparent border-none py-1 cursor-pointer outline-none"
            onClick={() => scrollToSection(sec.id)}
            title={sec.label}
            aria-label={`Scroll to ${sec.label}`}
          >
            <span className="text-[#111111] text-[11px] font-semibold tracking-[0.1em] uppercase opacity-0 translate-x-1.5 transition-all duration-250 pointer-events-none whitespace-nowrap group-hover:opacity-100 group-hover:translate-x-0">
              {sec.label}
            </span>
            <span
              className={`block rounded-sm transition-all duration-300 shrink-0 ${activeSection === sec.id
                ? 'bg-[#6D3BFF] w-[28px] h-[3px]'
                : 'bg-[#646460]/35 w-[14px] h-[3px] group-hover:bg-[#6D3BFF] group-hover:opacity-70'
                }`}
            />
          </button>
        ))}
      </nav>

      {/* Hero Header */}
      <header
        className="bg-[#111111] text-white min-h-[760px] md:min-h-[92vh] pt-[150px] md:pt-[180px] px-[6%] md:px-[6.8%] md:pr-[12%] pb-[70px] md:pb-[100px] relative overflow-hidden"
        id="top"
      >
        {/* Background Image with Vignette & Gradients */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <img
            src={neplayHomeImg}
            alt="Neplay Platform"
            className="w-full h-full object-contain object-right md:pr-[3%] opacity-65 filter brightness-95 contrast-105"
          />
          {/* Subtle Vignette & Gradient overlays for contrast and text readability */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at 80% 50%, rgba(17,17,17,0) 0%, rgba(17,17,17,0.2) 60%, rgba(17,17,17,0.85) 100%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/75 via-40% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/30" />
        </div>

        <div className="relative z-10">
          <div className="text-[#6D3BFF] text-[18px] font-bold tracking-[0.12em] uppercase drop-shadow">
            OTT platform · UX/UI case study
          </div>
          <h1 className="text-[62px] md:text-[clamp(54px,8.6vw,132px)] tracking-[-0.04em] leading-[0.91] my-[34px] max-w-[980px] drop-shadow-md">
            Making streaming<br />feel effortless.
          </h1>
          <p className="text-[#b3b3ae] text-[18px] leading-[1.55] max-w-[480px] drop-shadow">
            A focused OTT experience designed to help people discover content, resume watching, and subscribe with less friction.
          </p>
          <div className="flex gap-[22px] md:gap-[44px] mt-[55px] md:mt-[72px] flex-wrap">
            <div>
              <span className="text-[#777773] block text-[16px] mb-2 uppercase">Role</span>
              <strong className="text-[18px] font-medium">UI/UX Designer</strong>
            </div>
            <div>
              <span className="text-[#777773] block text-[16px] mb-2 uppercase">Platform</span>
              <strong className="text-[18px] font-medium">Mobile & web</strong>
            </div>
            <div>
              <span className="text-[#777773] block text-[16px] mb-2 uppercase">Focus</span>
              <strong className="text-[18px] font-medium">Discovery · Playback</strong>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Section 01 Problems */}
        <section className="py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#f5f4f0] text-[#111111]" id="problems">
          <div className="block md:grid md:gap-[8%] md:grid-cols-[27%_1fr]">
            <div className="text-[20px] font-medium mb-[48px] md:mb-0">
              [01]<span className="block font-bold mt-2.5 max-w-[150px]">Problems</span>
            </div>
            <div>
              <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px]">
                Finding something to watch should never feel like work.
              </h2>
              <p className="text-[#111111] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px]">
                Neplay needed a clearer way to organize a growing content library and guide users from discovery to playback and payment.
              </p>
              <div className="border-t border-current grid grid-cols-1 md:grid-cols-2 md:gap-x-[34px] mt-[50px]">
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Content discovery</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Make relevant movies and shows easier to find through clear sections.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Continue watching</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Bring unfinished movies and episodes back within one tap.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Subscription & payment</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Create a simple journey with familiar eSewa and Khalti payments.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Navigation</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Reduce confusion between home, search, library, and profile.</p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02 Goals */}
        <section className="py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#111111] text-white" id="goals">
          <div className="block md:grid md:gap-[8%] md:grid-cols-[27%_1fr]">
            <div className="text-[20px] font-medium mb-[48px] md:mb-0">
              [02]<span className="block font-bold mt-2.5 max-w-[150px]">Goals</span>
            </div>
            <div>
              <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px]">
                A simpler path from browse to play.
              </h2>
              <p className="text-[#ebebeb] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px]">
                The design focused on making the platform feel organized, familiar, and quick to use for both new and returning viewers.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 mt-[55px]">
                <div className="border-t md:border-t-0 md:border-l-0 py-5 md:py-5 px-0 md:pr-[26px] border-[#4b4b47]">
                  <h3 className="text-[17px] mb-2.5 font-semibold">01 / Discover</h3>
                  <p className="text-[#a4a49f] text-[14px] leading-[1.5]">Organize the home screen around trending, recommended, genres, and popular content.</p>
                </div>
                <div className="border-t md:border-t-0 md:border-l border-[#4b4b47] py-5 md:py-5 px-0 md:px-[26px]">
                  <h3 className="text-[17px] mb-2.5 font-semibold">02 / Resume</h3>
                  <p className="text-[#a4a49f] text-[14px] leading-[1.5]">Keep Continue Watching and My List visible so returning users can pick up quickly.</p>
                </div>
                <div className="border-t md:border-t-0 md:border-l border-[#4b4b47] py-5 md:py-5 px-0 md:px-[26px]">
                  <h3 className="text-[17px] mb-2.5 font-semibold">03 / Subscribe</h3>
                  <p className="text-[#a4a49f] text-[14px] leading-[1.5]">Explain plans clearly and connect payment to local methods without extra steps.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 03 UX features */}
        <section className="py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#f5f4f0] text-[#111111]" id="features">
          <div className="block md:grid md:gap-[8%] md:grid-cols-[27%_1fr]">
            <div className="text-[20px] font-medium mb-[48px] md:mb-0">
              [03]<span className="block font-bold mt-2.5 max-w-[150px]">UX features</span>
            </div>
            <div>
              <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px]">
                Every screen has one clear next step.
              </h2>
              <p className="text-[#111111] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px]">
                The experience brings the essential OTT behaviors together in a consistent system.
              </p>
              <div className="border-t border-current grid grid-cols-1 md:grid-cols-2 md:gap-x-[34px] mt-[50px]">
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Continue Watching + My List</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Progress indicators and saved content help users return to what matters.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Search + trending content</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Fast search works alongside curated content for browsing without overload.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Player preferences</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Subtitle, audio, fullscreen, and episode controls stay close at hand.</p>
                </article>
                <article className="border-b border-[#aeadad] py-[25px]">
                  <h3 className="text-[18px] mb-2 font-semibold">Parental controls</h3>
                  <p className="text-[#74736e] text-[14px] leading-[1.5]">Profiles and restrictions make shared viewing more manageable.</p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Section 04 Wireframes */}
        <section className="py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#111111] text-white scroll-mt-0" id="process">
          <div className="block md:grid md:gap-[8%] md:grid-cols-[27%_1fr]">
            <div className="text-[20px] font-medium mb-[48px] md:mb-0">
              [04]<span className="block font-bold mt-2.5 max-w-[150px]">Wireframes</span>
            </div>
            <div>
              <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px]">
                Structure before styling.
              </h2>
              <p className="text-[#ebebeb] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px]">
                Wireframes established the information hierarchy across Home, Search, Content Details, Video Player, My List, Subscription, Payment, and Settings.
              </p>
              <div className="mt-[45px] md:mt-[70px] mx-auto max-w-[1140px]">
                <img
                  src={neplayWireframeImg}
                  alt="Neplay wireframe iterations in Figma"
                  className="block h-[300px] md:h-[520px] object-cover object-center w-full rounded border border-white/10 shadow-2xl"
                />
                <p className="text-[#74736e] text-[12px] mt-3.5">Figma wireframe exploration: content hierarchy, scanning, and card-based discovery across home page iterations.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 05 Final UI */}
        <section className="py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#f5f4f0] text-[#111111]" id="final-ui">
          <div className="block md:grid md:gap-[8%] md:grid-cols-[27%_1fr]">
            <div className="text-[20px] font-medium mb-[48px] md:mb-0">
              [05]<span className="block font-bold mt-2.5 max-w-[150px]">Final UI</span>
            </div>
            <div>
              <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px]">
                A visual system built for watching.
              </h2>
              <p className="text-[#111111] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px]">
                The final UI turns the wireframes into a focused viewing experience with clear content cards, strong hierarchy, and low-friction controls.
              </p>
              <div className="mt-[45px] md:mt-[70px] mx-auto max-w-[1140px] grid grid-cols-1 md:grid-cols-2 gap-5">
                <img src={uiEcommerceImg} alt="Neplay content card interface direction" className="block h-[300px] md:h-[420px] object-cover w-full rounded" />
                <img src={zavImg} alt="Neplay responsive interface direction" className="block h-[300px] md:h-[420px] object-cover w-full rounded" />
              </div>

            </div>
          </div>
        </section>

        {/* Section 06 Outcome */}
        {/* Section 06 Outcome */}
        <section
          className="bg-[#6D3BFF] text-white min-h-[842px] px-[6%] md:px-[6.8%] flex flex-col justify-center"
          id="outcome"
        >
          <div className="text-white text-[18px] font-bold tracking-[0.12em] uppercase">
            [06] Outcome
          </div>

          <h2 className="text-[clamp(42px,6vw,90px)] font-bold tracking-[-0.06em] leading-[0.92] max-w-[800px] mt-4">
            Less searching.<br />
            More watching.
          </h2>

          <p className="text-[18px] leading-[1.5] mt-7 max-w-[560px] text-white/90">
            Neplay becomes easier to explore, easier to return to, and easier to
            subscribe to. The outcome is a streamlined OTT journey across discovery,
            playback, library, and payment.
          </p>
        </section>

        {/* Section 07 Learnings */}
        <section
          className="min-h-[600px] py-[72px] md:py-[110px] px-[6%] md:px-[6.8%] bg-[#111111] text-white flex flex-col justify-center items-center text-center"
          id="learnings"
        >
          <div className="text-[20px] font-medium mb-6 text-center">
            [07]<span className="block font-bold mt-2.5 max-w-[150px] mx-auto">Learnings</span>
          </div>
          <h2 className="text-[clamp(36px,4.4vw,68px)] tracking-[-0.045em] leading-[0.98] max-w-[720px] mx-auto text-center">
            Small UX decisions shape the whole experience.
          </h2>

          <p className="text-[#ebebeb] text-[15px] md:text-[18px] leading-[1.55] mt-[30px] max-w-[710px] mx-auto text-center">
            The project reinforced the value of content hierarchy, clear navigation, returning-user patterns, and payment flows that feel native to the audience.
          </p>

        </section>
      </main>

      <footer className="bg-[#111111] text-white block md:flex md:justify-between md:items-center py-9 px-[6.8%]">
        <strong>Neplay / Case study</strong>
        <small className="text-[#888883] block md:inline-block mt-3.5 md:mt-0">Designed by Ang Lakpa Sherpa · Kathmandu, Nepal</small>
      </footer>
    </motion.div>
  );
}
