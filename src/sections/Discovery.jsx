import { useRef } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import Section from '../components/Section';
import { motion as Motion, useScroll, useTransform } from 'framer-motion';

function ProcessCard({ step, index, total, progress }) {
  const isLast = index === total - 1;
  const isAltDark = index % 2 === 1;

  // Dim and gently scale down each card as the next card slides up over it
  const rangeStart = index / total;
  const rangeEnd = Math.min((index + 0.95) / total, 1);

  const scale = useTransform(
    progress,
    [rangeStart, rangeEnd],
    isLast ? [1, 1] : [1, 0.94]
  );

  const contentOpacity = useTransform(
    progress,
    [rangeStart, rangeEnd],
    isLast ? [1, 1] : [1, 0.22]
  );

  const cardSurfaceClass = isLast
    ? 'bg-[#6D3BFF] text-white border-white/15'
    : isAltDark
      ? 'bg-[#0A0A0A] text-white border-white/10'
      : 'bg-[#161616] text-white border-white/10';

  const dividerClass = isLast ? 'divide-white/20' : 'divide-white/15';
  const stepLabelClass = isLast ? 'text-white/75' : 'text-white/60';
  const descClass = isLast ? 'text-white/90' : 'text-white/75';
  const detailClass = isLast ? 'text-white/95' : 'text-white/90';

  return (
    <Motion.article
      style={{
        scale,
        top: `calc(88px + ${index * 22}px)`,
        zIndex: index + 1,
      }}
      className={`sticky origin-top w-full rounded-[20px] md:rounded-[28px] border p-7 sm:p-10 md:p-12 lg:p-14 min-h-[290px] md:min-h-[360px] shadow-[0_-16px_48px_rgba(0,0,0,0.55)] will-change-transform ${cardSurfaceClass} ${isLast ? '' : 'mb-[16vh] md:mb-[24vh]'}`}
    >
      <Motion.div
        style={{ opacity: contentOpacity }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 md:gap-10 lg:gap-12 items-start"
      >
        {/* Left: Step label & Title */}
        <div className="lg:col-span-4 flex flex-col">
          <span className={`text-[13px] md:text-[14px] font-medium tracking-tight mb-2 md:mb-3 ${stepLabelClass}`}>
            Step {step.id}
          </span>
          <h3 className="text-[clamp(30px,3.4vw,54px)] font-bold tracking-[-0.03em] leading-[0.98] break-words">
            {step.title}
          </h3>
        </div>

        {/* Middle: Description */}
        <div className="lg:col-span-4">
          <p className={`text-[15px] md:text-[16px] leading-[1.6] font-normal ${descClass}`}>
            {step.description}
          </p>
        </div>

        {/* Right: Deliverables List */}
        <div className="lg:col-span-4 w-full">
          <ul className={`divide-y ${dividerClass}`}>
            {step.details?.map((detail, i) => (
              <li
                key={i}
                className={`py-3 first:pt-0 last:pb-0 text-[14px] md:text-[15px] font-medium leading-snug ${detailClass}`}
              >
                {detail}
              </li>
            ))}
          </ul>
        </div>
      </Motion.div>
    </Motion.article>
  );
}

export default function Discovery() {
  const stackRef = useRef(null);
  const steps = PORTFOLIO_DATA.process;

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start 110px', 'end end'],
  });

  return (
    <Section id="process" className="bg-black text-white !px-[24px] md:!px-[40px] !py-[80px] md:!py-[120px] border-t border-white/10">
      <div className="relative">
        {/* Header Wrapper (Matching Motivation) */}
        <div className="z-20 bg-black pt-8 md:pt-[60px] pb-12 md:pb-16">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 md:gap-12">
            <div className="max-w-[800px] flex flex-col">
              <Motion.h2
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0 }}
                className="text-[clamp(44px,11vw,64px)] md:text-[8vw] lg:text-[120px] font-bold uppercase leading-[0.8] tracking-[-0.04em] mb-4 md:mb-6 order-1"
              >
                PROCESS
              </Motion.h2>
              <Motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.4 }}
                className="text-[12px] md:text-[18px] font-bold uppercase tracking-[0.05em] leading-[1.4] text-white/70 order-2 mt-2"
              >
                EVERY PROJECT MOVES THROUGH <span className="underline decoration-[#6D3BFF] underline-offset-8 decoration-2 text-white">FIVE STEPS</span>
              </Motion.p>
            </div>

            {/* Right-aligned icon in header */}
            <div className="hidden lg:flex items-center gap-6 group">
              <div className="w-[40px] h-[40px] rounded-full border border-white/30" />
            </div>
          </div>
        </div>

        {/* Sticky Stacked Process Cards */}
        <div ref={stackRef} className="relative pb-[10vh] md:pb-[16vh]">
          {steps.map((step, idx) => (
            <ProcessCard
              key={step.id}
              step={step}
              index={idx}
              total={steps.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}
