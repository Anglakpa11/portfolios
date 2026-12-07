import { useState, useEffect } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Download, Moon, Sun } from 'lucide-react';
import cvPdf from '../assets/Ang cv (2) (1).pdf';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'process', label: 'Process' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLight, setIsLight] = useState(false);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Toggle light-mode class on main content
  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', isLight);
  }, [isLight]);

  // Track scrolled state and active section pill
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);

      const probeY = window.innerHeight * 0.35;
      let matched = null;

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > window.innerHeight * 0.2) {
          matched = item.id;
          break;
        }
      }

      setActiveSection(matched);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const menuVariants = {
    closed: {
      x: '100%',
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.05, staggerDirection: -1 },
    },
    open: {
      x: '0%',
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08, delayChildren: 0.15 },
    },
  };

  const itemVariants = {
    closed: { opacity: 0, y: 20 },
    open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <>
      <Motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 h-[76px] md:h-[84px] px-[24px] md:px-[40px] flex items-center justify-between transition-colors duration-300 ${isScrolled
            ? 'bg-[#0A0A0A]/85 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
          }`}
      >
        {/* Left: Brand Logo (no hover color change) */}
        <a href="#" className="flex items-center gap-2.5 shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white" aria-hidden="true">
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
          <span className="font-racing text-[28px] md:text-[34px] uppercase tracking-wider text-white italic leading-none select-none">
            ANG
          </span>
        </a>

        {/* Center: Floating Pill Nav (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-0.5 lg:gap-1 p-1.5 rounded-full bg-[#1C1C1C]/90 border border-white/10 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={`relative px-3.5 lg:px-5 py-2 rounded-full text-[13px] lg:text-[14px] font-medium transition-colors duration-200 ${isActive ? 'text-[#0A0A0A]' : 'text-white/80 hover:text-white'
                  }`}
              >
                {isActive && (
                  <Motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#F2F0EB]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: Theme Icon + Purple Download CV Pill (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">

          <Motion.a
            href={cvPdf}
            download="Ang_Lakpa_Sherpa_CV.pdf"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center justify-center gap-2 h-[42px] px-5 bg-[#6D3BFF] hover:bg-[#5b2ee6] text-white rounded-full font-semibold text-[14px] transition-colors shrink-0 leading-none cursor-pointer shadow-[0_4px_20px_rgba(109,59,255,0.3)]"
          >
            <Download size={15} />
            <span>Download CV</span>
          </Motion.a>
        </div>

        {/* Mobile Actions & Toggle */}
        <div className="md:hidden flex items-center gap-3 z-50">
          <a
            href={cvPdf}
            download="Ang_Lakpa_Sherpa_CV.pdf"
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 bg-[#6D3BFF] hover:bg-[#5b2ee6] text-white rounded-full font-semibold text-[12px] transition-colors"
          >
            <Download size={13} />
            <span>CV</span>
          </a>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex flex-col gap-1.5 p-2"
            aria-label="Toggle Menu"
          >
            <Motion.div
              animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 8 : 0 }}
              className="w-7 h-[2px] bg-white rounded-full"
            />
            <Motion.div
              animate={{ opacity: isOpen ? 0 : 1 }}
              className="w-7 h-[2px] bg-white rounded-full"
            />
            <Motion.div
              animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? -8 : 0 }}
              className="w-7 h-[2px] bg-white rounded-full"
            />
          </button>
        </div>
      </Motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            className="fixed inset-0 bg-[#0A0A0A] z-[40] flex flex-col justify-center px-[32px] md:hidden"
          >
            <nav className="flex flex-col gap-6">
              {NAV_ITEMS.map((item) => (
                <Motion.div key={item.id} variants={itemVariants}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => {
                      setActiveSection(item.id);
                      setIsOpen(false);
                    }}
                    className={`inline-block text-[32px] font-bold tracking-tight transition-colors ${activeSection === item.id ? 'text-[#6D3BFF]' : 'text-white'
                      }`}
                  >
                    {item.label}
                  </a>
                </Motion.div>
              ))}
              <Motion.div variants={itemVariants} className="pt-4">
                <a
                  href={cvPdf}
                  download="Ang_Lakpa_Sherpa_CV.pdf"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#6D3BFF] text-white rounded-full font-semibold text-[16px]"
                >
                  <Download size={16} />
                  <span>Download CV</span>
                </a>
              </Motion.div>
            </nav>

            <Motion.div
              variants={itemVariants}
              className="absolute bottom-[40px] left-[32px] text-white/40 text-[14px] font-bold tracking-widest uppercase"
            >
              ©2024 PORTFOLIO
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
