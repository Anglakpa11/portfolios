import { motion as Motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative h-screen min-h-[660px] w-full overflow-hidden flex flex-col justify-end px-[24px] md:px-[48px] pb-[44px] md:pb-[64px] pt-[100px] bg-[#04060d]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 75% 68% at 55% 36%, rgba(30, 56, 114, 0.78) 0%, rgba(16, 29, 64, 0.58) 46%, #05070e 82%, #000000 100%)',
      }}
    >
      {/* Subtle purple ambient accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-[52%] -translate-x-1/2 w-[520px] h-[520px] rounded-full opacity-20 blur-[120px] bg-[#6D3BFF]"
      />

      {/* Centered / Slightly Right-Shifted Portrait */}
      <Motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[56px] md:top-[64px] flex justify-center md:justify-center md:pl-[10%] z-0 select-none"
      >
        <img
          src="/assets/anglakpa.png"
          alt="Ang Lakpa Sherpa"
          className="h-full w-auto max-w-none object-cover object-top"
          style={{
            maskImage:
              'radial-gradient(ellipse 56% 74% at 50% 42%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.65) 66%, rgba(0,0,0,0) 88%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 56% 74% at 50% 42%, rgba(0,0,0,1) 44%, rgba(0,0,0,0.65) 66%, rgba(0,0,0,0) 88%)',
          }}
        />
      </Motion.div>

      {/* Bottom & Left Contrast Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[55%] z-10 bg-gradient-to-r from-black/60 via-black/20 to-transparent"
      />

      {/* Bottom-Left Editorial Content */}
      <Motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className="relative z-20 w-full max-w-[1280px] flex flex-col items-start"
      >
        <h1 className="font-bold tracking-[-0.035em] leading-[1.02] text-[clamp(36px,7vw,76px)]">
          <span className="block text-white">Ang Lakpa Sherpa.</span>
          <span className="block text-white/60">Product &amp; UX/UI designer.</span>
        </h1>

        <p className="mt-4 md:mt-5 text-[14px] md:text-[16px] leading-[1.55] text-white/75 max-w-[440px]">
          Crafting clean, user-centered web and mobile
          experiences through research, wireframing, and design systems.
        </p>

        <div className="mt-6 md:mt-8 flex flex-wrap items-center gap-3.5">
          <a
            href="#work"
            className="inline-flex items-center justify-center gap-2 h-[44px] md:h-[48px] px-6 rounded-full bg-white text-[#0A0A0A] font-semibold text-[14px] hover:bg-white/90 transition-colors cursor-pointer"
          >
            <span>View my work</span>
            <ArrowDown size={15} />
          </a>
          <a
            href="#about"
            className="inline-flex items-center justify-center h-[44px] md:h-[48px] px-6 rounded-full bg-white/[0.06] backdrop-blur-sm text-white border border-white/25 font-medium text-[14px] hover:bg-white/15 hover:border-white/40 transition-colors cursor-pointer"
          >
            About me
          </a>
        </div>
      </Motion.div>
    </section>
  );
}
