import { useState, useRef, useEffect } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import Section from '../components/Section';
import { motion as Motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

export default function SelectedWork({ onOpenCaseStudy }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const dragStateRef = useRef(null);
  const suppressClickRef = useRef(false);
  const projects = PORTFOLIO_DATA.work;
  const total = projects.length;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Shift exact panel widths horizontally across all projects
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ['0%', `-${(total - 1) * 100}%`]
  );

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(total - 1, Math.max(0, Math.round(latest * (total - 1))));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  });

  // Also allow horizontal trackpad swipes & Shift+wheel to scrub horizontally
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = isHorizontal ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (delta !== 0) {
        e.preventDefault();
        window.scrollBy({ top: delta, behavior: 'auto' });
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const scrollToProject = (targetIdx) => {
    const el = containerRef.current;
    if (!el || total <= 1) return;
    const clamped = Math.max(0, Math.min(total - 1, targetIdx));
    const rect = el.getBoundingClientRect();
    const topStart = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = topStart + (clamped / (total - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleTrackPointerDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('a, button')) return;
    suppressClickRef.current = false;
    dragStateRef.current = {
      startX: e.clientX,
      startScrollY: window.scrollY,
    };
  };

  const handleTrackPointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      suppressClickRef.current = true;
      window.scrollTo({
        top: drag.startScrollY - dx * 1.5,
        behavior: 'auto',
      });
    }
  };

  const handleTrackPointerUp = () => {
    dragStateRef.current = null;
    if (suppressClickRef.current) {
      requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });
    }
  };

  const handleOpenProject = (project) => {
    if (suppressClickRef.current) return;
    if (project.id === '01' && onOpenCaseStudy) {
      onOpenCaseStudy('neplay');
    } else if (project.link && project.link !== '#') {
      window.open(project.link, '_blank', 'noopener,noreferrer');
    }
  };

  const formattedTotal = String(total).padStart(2, '0');
  const formattedActive = String(activeIndex + 1).padStart(2, '0');

  return (
    <Section id="work" className="!p-0 border-t border-white/10 bg-[#0A0A0A] text-white">
      {/* Mobile View: Header + Horizontal Swipeable Cards */}
      <div className="flex md:hidden flex-col py-16">
        <div className="px-[24px] mb-10">
          <div className="flex items-center gap-2.5 text-[12px] font-medium text-white/60 mb-6">
            <span className="w-[2px] h-3.5 bg-[#6D3BFF] inline-block" />
            <span>
              [ <strong className="text-white font-semibold">{formattedActive}</strong> / {formattedTotal} ] · Work
            </span>
          </div>

          <h2 className="text-[48px] font-bold tracking-[-0.04em] leading-[0.94] text-white mb-4">
            Selected<br />projects.
          </h2>
          <p className="text-[15px] leading-[1.5] text-white/55 max-w-[300px]">
            Recent projects I have done.
          </p>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-5 px-[24px] pb-4 no-scrollbar">
          {projects.map((project, idx) => {
            const tags = project.tags ? project.tags.split(',').map((t) => t.trim()) : [];
            const isCaseStudy = project.id === '01';
            const visitHref = project.visitLink || (project.link && project.link !== '#' ? project.link : '');
            const hasExternalLink = Boolean(visitHref);

            return (
              <div
                key={project.id}
                className="w-[86vw] shrink-0 snap-center flex flex-col justify-between bg-[#111111] border border-white/10 rounded-[20px] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-[12px] mb-4">
                    <span>
                      <strong className="text-white font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </strong>
                      <span className="text-white/40"> / {formattedTotal}</span>
                    </span>
                    <span className="text-white/50 truncate ml-3">
                      {project.industry} · {project.year}
                    </span>
                  </div>

                  <div
                    onClick={() => handleOpenProject(project)}
                    className="w-full aspect-[16/10] rounded-[14px] overflow-hidden bg-[#181818] border border-white/10 mb-5 cursor-pointer"
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <h3 className="text-[26px] font-bold tracking-[-0.03em] leading-[1.05] text-white mb-3">
                    {project.title}
                  </h3>

                  <p className="text-[14px] leading-[1.55] text-white/65 mb-4">
                    {project.overview}
                  </p>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full border border-white/15 bg-white/[0.03] text-[11px] font-medium text-white/80"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project)}
                    className="bg-[#6D3BFF] hover:bg-[#5b2ee6] text-white font-semibold text-[13px] px-5 py-2.5 rounded-full transition-colors cursor-pointer"
                  >
                    {isCaseStudy ? 'View details' : 'View project'}
                  </button>
                  {hasExternalLink && (
                    <a
                      href={visitHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-white border-b border-white/40 pb-0.5 hover:text-[#6D3BFF] hover:border-[#6D3BFF] transition-colors"
                    >
                      Visit site
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop View: Split-Screen Sticky Horizontal Scroll */}
      <div
        ref={containerRef}
        style={{ height: `${total * 100}vh` }}
        className="hidden md:block relative w-full"
      >
        <div ref={stickyRef} className="sticky top-0 h-screen w-full flex flex-row overflow-hidden">
          {/* Left Fixed Info Column */}
          <div className="w-[40%] lg:w-[42%] shrink-0 h-full border-r border-white/10 px-[32px] lg:px-[48px] pt-[96px] pb-[36px] flex flex-col justify-between bg-[#0A0A0A] z-20">
            <div>
              {/* Counter Indicator */}
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-white/60 mb-10">
                <span className="w-[2px] h-4 bg-[#6D3BFF] inline-block" />
                <span>
                  [ <strong className="text-white font-semibold tabular-nums">{formattedActive}</strong> / {formattedTotal} ] · Work
                </span>
              </div>

              {/* Main Display Title */}
              <h2 className="text-[clamp(48px,5.4vw,84px)] font-bold tracking-[-0.04em] leading-[0.92] text-white mb-6">
                Selected<br />projects.
              </h2>

              <p className="text-[16px] lg:text-[18px] leading-[1.5] text-white/55 max-w-[330px]">
                Recent launches, from first sketch to live interface.
              </p>
            </div>

            {/* Bottom Scroll Cue & Horizontal Step Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollToProject(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous project"
                  className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/80 hover:border-[#6D3BFF] hover:text-[#6D3BFF] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToProject(activeIndex + 1)}
                  disabled={activeIndex === total - 1}
                  aria-label="Next project"
                  className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/80 hover:border-[#6D3BFF] hover:text-[#6D3BFF] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ArrowRight size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => scrollToProject(activeIndex < total - 1 ? activeIndex + 1 : 0)}
                className="inline-flex items-center gap-3 text-[13px] font-medium text-white/55 hover:text-white transition-colors cursor-pointer"
              >
                <span>Scroll</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Right Horizontal Track */}
          <div
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            onPointerCancel={handleTrackPointerUp}
            className="flex-1 h-full overflow-hidden relative bg-[#0A0A0A] select-none cursor-grab active:cursor-grabbing"
          >
            <Motion.div style={{ x }} className="flex h-full w-full will-change-transform">
              {projects.map((project, idx) => {
                const tags = project.tags ? project.tags.split(',').map((t) => t.trim()) : [];
                const isCaseStudy = project.id === '01';
                const visitHref = project.visitLink || (project.link && project.link !== '#' ? project.link : '');
                const hasExternalLink = Boolean(visitHref);

                return (
                  <article
                    key={project.id}
                    className="w-full h-full shrink-0 px-[32px] lg:px-[48px] pt-[96px] pb-[36px] flex flex-col justify-between"
                  >
                    {/* Top Metadata Bar */}
                    <div className="flex items-center justify-between text-[13px] mb-5 shrink-0">
                      <span>
                        <strong className="text-white font-semibold tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </strong>
                        <span className="text-white/40"> / {formattedTotal}</span>
                      </span>
                      <span className="text-white/50">
                        {project.category} · {project.industry} · {project.year}
                      </span>
                    </div>

                    {/* Large Preview Card */}
                    <div
                      onClick={() => handleOpenProject(project)}
                      className="relative w-full flex-1 min-h-0 rounded-[20px] overflow-hidden bg-[#141414] border border-white/10 mb-7 cursor-pointer group"
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>

                    {/* Bottom Project Details Grid */}
                    <div className="grid grid-cols-12 gap-6 lg:gap-10 items-start shrink-0">
                      <div className="col-span-5">
                        <h3
                          onClick={() => handleOpenProject(project)}
                          className="text-[clamp(28px,3vw,46px)] font-bold tracking-[-0.03em] leading-[1.02] text-white cursor-pointer hover:text-[#6D3BFF] transition-colors"
                        >
                          {project.title}
                        </h3>
                      </div>

                      <div className="col-span-7 flex flex-col gap-4">
                        <p className="text-[14px] lg:text-[15px] leading-[1.55] text-white/65">
                          {project.overview}
                        </p>

                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.03] text-[12px] font-medium text-white/80"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenProject(project)}
                            className="bg-[#6D3BFF] hover:bg-[#5b2ee6] text-white font-semibold text-[14px] px-6 py-3 rounded-full transition-colors cursor-pointer"
                          >
                            {isCaseStudy ? 'View details' : 'View project'}
                          </button>

                          {hasExternalLink && (
                            <a
                              href={visitHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white border-b border-white/40 pb-0.5 hover:text-[#6D3BFF] hover:border-[#6D3BFF] transition-colors"
                            >
                              Visit site
                              <ArrowUpRight size={15} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </Motion.div>
          </div>
        </div>
      </div>
    </Section>
  );
}
