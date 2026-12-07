/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Skills } from './components/Skills';
import { Projects } from './components/Projects';
import { Creator } from './components/Creator';
import { Education } from './components/Education';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ScrollProgress } from './components/ScrollProgress';
import { Cursor } from './components/fx/Cursor';
import { Loader } from './components/fx/Loader';
import { Project } from './data/portfolioData';
import { initSmoothScroll } from './lib/smoothScroll';

// The case-study modal is only fetched when first opened.
const ProjectDetailModal = lazy(() => import('./components/ProjectDetailModal'));

export const SECTIONS = ['home', 'about', 'experience', 'skills', 'projects', 'creator', 'education', 'contact'] as const;

function PortfolioApp() {
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => initSmoothScroll(), []);

  // Highlight the nav item for whichever section crosses the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const onLoaderDone = useCallback(() => setReady(true), []);

  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <Loader onDone={onLoaderDone} />
      <Cursor />
      <div className="grain" aria-hidden />
      <ScrollProgress />

      <Navbar activeSection={activeSection} />

      <main id="main">
        <Hero ready={ready} />
        <About />
        <Experience />
        <Skills />
        <Projects onSelectProject={setSelectedProject} />
        <Creator />
        <Education />
        <Contact />
      </main>

      <Footer />

      <Suspense fallback={null}>
        {selectedProject && <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      {/* Honour the OS "reduce motion" setting for every transform/layout animation */}
      <MotionConfig reducedMotion="user">
        <PortfolioApp />
      </MotionConfig>
    </ThemeProvider>
  );
}
