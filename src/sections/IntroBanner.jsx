import { useRef } from 'react';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const MARQUEE_ITEMS = ['Ang Lakpa Sherpa', 'Ang Lakpa Sherpa', 'Ang Lakpa Sherpa'];

export default function IntroBanner() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Subtle horizontal scrub linked to vertical scroll in addition to continuous marquee
  const scrollShiftX = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative w-full bg-[#0A0A0A] text-[#F2F0EB] border-t border-white/10 pt-[64px] md:pt-[96px] pb-[84px] md:pb-[120px] overflow-hidden"
    >
      {/* Full-Bleed Horizontal Scrolling Wordmark Marquee + Centered Stamp */}
      <div className="relative w-full overflow-hidden py-4 md:py-6">
        <Motion.div style={{ x: scrollShiftX }} className="w-full will-change-transform">
          <Motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            className="flex w-max items-center select-none will-change-transform"
          >
            {[0, 1].map((dupIdx) => (
              <div key={dupIdx} className="flex items-center shrink-0">
                {MARQUEE_ITEMS.map((label) => (
                  <div
                    key={`${dupIdx}-${label}`}
                    className="flex items-center gap-8 md:gap-14 pr-8 md:pr-14 shrink-0"
                  >
                    <svg
                      width="38"
                      height="38"
                      viewBox="0 0 24 24"
                      fill="#6D3BFF"
                      aria-hidden="true"
                      className="w-7 h-7 md:w-11 md:h-11 shrink-0"
                    >
                      <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
                    </svg>
                    <span className="font-black tracking-[-0.05em] leading-[0.9] text-[#F2F0EB] text-[15vw] sm:text-[13.5vw] md:text-[12vw] lg:text-[11vw] lowercase whitespace-nowrap">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </Motion.div>
        </Motion.div>

        {/* Centered Rotating Purple Stamp */}
        <a
          href="#contact"
          aria-label="Available for work — Let's talk"
          className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[96px] h-[96px] sm:w-[124px] sm:h-[124px] md:w-[152px] md:h-[152px] rounded-full bg-[#6D3BFF] ring-[6px] md:ring-[8px] ring-[#0A0A0A] flex items-center justify-center shadow-[0_12px_40px_rgba(109,59,255,0.4)] hover:scale-105 transition-transform duration-300 cursor-pointer"
        >
          {/* Spinning Circular Text SVG */}
          <Motion.svg
            viewBox="0 0 160 160"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="w-full h-full p-1"
            aria-hidden="true"
          >
            <defs>
              <path
                id="available-stamp-circle"
                d="M 80, 80 m -56, 0 a 56,56 0 1,1 112,0 a 56,56 0 1,1 -112,0"
              />
            </defs>
            <text
              fill="#FFFFFF"
              fontSize="11.2"
              fontWeight="700"
              letterSpacing="2.8"
            >
              <textPath href="#available-stamp-circle" startOffset="0%">
                ✦ AVAILABLE FOR WORK ✦ AVAILABLE FOR WORK
              </textPath>
            </text>
          </Motion.svg>

          {/* Center Dark Dot with Arrow */}
          <span className="absolute w-[36px] h-[36px] sm:w-[46px] sm:h-[46px] md:w-[56px] md:h-[56px] rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
            <ArrowUpRight
              size={20}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </a>
      </div>

      {/* Bottom Split Statement */}
      <div className="w-full max-w-[1440px] mx-auto px-[24px] md:px-[48px]">
        <div className="mt-16 sm:mt-20 md:mt-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Headline */}
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <h2 className="text-[clamp(32px,4.8vw,64px)] font-bold tracking-[-0.035em] leading-[1.02] text-[#F2F0EB]">
              Turning user needs <br />
              into intuitive<br />
              digital solutions.
            </h2>
          </Motion.div>

          {/* Right Highlights, Bio & CTAs */}
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 lg:pl-12 flex flex-col items-start"
          >
            <div className="text-[18px] md:text-[21px] font-bold leading-[1.35] text-white mb-6">
              <p>UX/UI designer.</p>
              <p>Product designer.</p>
              <p>Based in Kathmandu, Nepal.</p>
            </div>

            <p className="text-[14px] md:text-[16px] leading-[1.6] text-white/60 max-w-[460px] mb-8">
              I'm Ang Lakpa Sherpa, a passionate UI/UX Designer who enjoys creating clean, intuitive, and user-friendly digital experiences. I focus on understanding user needs and turning ideas into functional and visually engaging designs. With experience in user research, wireframing, prototyping, and visual design, I'm continuously learning and exploring better ways to solve real-world problems through design.
            </p>

            <div className="flex flex-wrap items-center gap-3">

              <a
                href="#work"
                className="inline-flex items-center justify-center h-[44px] px-6 rounded-full border border-white/25 text-white hover:border-white/50 hover:bg-white/5 font-medium text-[14px] transition-colors cursor-pointer"
              >
                See the work
              </a>
            </div>
          </Motion.div>
        </div>
      </div>
    </section>
  );
}
