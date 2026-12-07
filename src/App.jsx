import { useState, useRef, useEffect } from 'react';
import { motion as Motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import IntroBanner from './sections/IntroBanner';
import SelectedWork from './sections/SelectedWork';
import About from './sections/About';
import Discovery from './sections/Discovery';
import Motivation from './sections/Motivation';
import Services from './sections/Services';
import Experience from './sections/Experience';
import TechStack from './sections/TechStack';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import ImageZoom from './sections/ImageZoom';
import Preloader from './components/Preloader';
import NeplayCaseStudy from './sections/NeplayCaseStudy';

const ScrollBanner = ({ src }) => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1.3, 1.1]); // 1.3 to 1.1 for subtle zoom

  return (
    <div ref={containerRef} className="w-full h-[60vh] md:h-screen overflow-hidden relative">
      <Motion.div style={{ scale }} className="w-full h-full">
        <img
          src={src}
          alt="End Banner"
          className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 transition-all duration-700"
        />
      </Motion.div>
    </div>
  );
};

function App() {
  const [loading, setLoading] = useState(true);
  const [activeCaseStudy, setActiveCaseStudy] = useState(null);
  const returnScrollYRef = useRef(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#neplay') {
        setActiveCaseStudy('neplay');
      } else {
        setActiveCaseStudy(null);
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleOpenCaseStudy = (id) => {
    returnScrollYRef.current = window.scrollY;
    setActiveCaseStudy(id);
    if (id === 'neplay') {
      window.history.pushState(null, '', '#neplay');
    }
  };

  const handleCloseCaseStudy = () => {
    setActiveCaseStudy(null);
    if (window.location.hash === '#neplay') {
      window.history.replaceState(null, '', `${window.location.pathname}#work`);
    }
    requestAnimationFrame(() => {
      const workEl = document.getElementById('work');
      if (!workEl) return;
      const rect = workEl.getBoundingClientRect();
      const workTop = window.scrollY + rect.top;
      const workBottom = workTop + workEl.offsetHeight;
      const savedY = returnScrollYRef.current;

      if (savedY !== null && savedY >= workTop && savedY <= workBottom) {
        window.scrollTo({ top: savedY, behavior: 'auto' });
      } else {
        workEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      returnScrollYRef.current = null;
    });
  };

  return (
    <div className="bg-background text-[#FFFFFF] min-h-screen font-sans selection:bg-[#6D3BFF] selection:text-white">
      <AnimatePresence mode="wait">
        {loading ? (
          <Preloader key="loader" onComplete={() => setLoading(false)} />
        ) : (
          <Motion.div
            key="content"
            initial={{ opacity: 0, y: 200 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <Navbar />
            <main>
              <Hero />
              <IntroBanner />
              <ImageZoom />
              <SelectedWork onOpenCaseStudy={handleOpenCaseStudy} />
              <About />
              <Discovery />
              <Motivation />
              <Services />
              <Experience />
              <TechStack />

              {/* Full Size Image Banner (Outside Stack) */}
              <ScrollBanner src="/assets/last.jpg" />

              <Contact />
            </main>
            <Footer />

            {/* Case Study Modal Overlay */}
            <AnimatePresence>
              {activeCaseStudy === 'neplay' && (
                <NeplayCaseStudy onClose={handleCloseCaseStudy} />
              )}
            </AnimatePresence>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;