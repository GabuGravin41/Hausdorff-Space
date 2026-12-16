import React, { useState, useEffect, useRef } from 'react';
import TopologyViz from './components/TopologyViz';
import AIColloquium from './components/AIColloquium';

declare global {
  interface Window {
    renderMathInElement: (element: HTMLElement, options: any) => void;
  }
}

const ScrambleHeader: React.FC<{
  text: string;
  className?: string;
  refCallback?: (el: HTMLElement | null) => void;
}> = ({ text, className, refCallback }) => {
  const [displayText, setDisplayText] = useState(text);
  const containerRef = useRef<HTMLHeadingElement>(null);
  const hasAnimated = useRef(false);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*';

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          startScramble();
        }
      },
      { threshold: 0.1 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [text]);

  const startScramble = () => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (index < iteration) return text[index];
            if (char === ' ') return ' ';
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join(''),
      );
      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 3;
    }, 30);
  };

  return (
    <h2
      ref={(el) => {
        // @ts-ignore
        containerRef.current = el;
        if (refCallback) refCallback(el);
      }}
      className={className}
    >
      {displayText}
    </h2>
  );
};

// Ambient floating mathematical symbols
const FloatingSymbols: React.FC = () => {
  const symbols = [
    '∀', '∃', '∅', 'ℝ', '∞', '∑', '∂', '∇', '⊂', '∩',
    '∴', 'λ', 'π', 'φ', '∈', 'ℕ', '⊕', '∫', '≡', '⊗',
  ];
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {symbols.map((sym, i) => (
        <span
          key={i}
          className="absolute font-serif select-none animate-float-symbol"
          style={{
            left: `${(i * 19 + 3) % 96}%`,
            top: `${(i * 23 + 8) % 88}%`,
            animationDelay: `${i * 0.9}s`,
            animationDuration: `${10 + (i % 5) * 4}s`,
            fontSize: `${1.2 + (i % 3) * 0.6}rem`,
            color: `rgba(99, 102, 241, ${0.03 + (i % 4) * 0.015})`,
          }}
        >
          {sym}
        </span>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mousePos, setMousePos] = useState({ x: -200, y: -200 });
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  const hausdorffEmail = 'hausdorffspace2@gmail.com';
  const founderEmail = 'daltonomondi588@gmail.com';
  const membershipFormUrl =
    'https://docs.google.com/forms/d/e/1FAIpQLScmdopUeMBSdi4KKrpbeohZWvrQAGJPDW7n-HtUORa-lXnq0w/viewform?usp=publish-editor';

  // Child projects of Hausdorff Space
  const noladUrl = 'https://nolad-sigma.vercel.app';
  const noladGithubUrl = 'https://github.com/GabuGravin41/Nolad';
  // Update noladLabUrl if Vercel deploys under a custom domain or slug
  const noladLabUrl = 'https://nolad-lab.vercel.app';
  const noladLabGithubUrl = 'https://github.com/GabuGravin41/nolad-lab';

  const navLinks = [
    { label: 'Manifesto', href: '#manifesto' },
    { label: 'Collective', href: '#collective' },
    { label: 'Projects', href: '#projects' },
    { label: 'Axioms', href: '#axioms' },
    { label: 'Colloquium', href: '#colloquium' },
    { label: 'Connect', href: '#connect' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });

    const renderLaTeX = () => {
      if (document.compatMode !== 'CSS1Compat') return;
      if (typeof window.renderMathInElement === 'function') {
        try {
          window.renderMathInElement(document.body, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false },
            ],
            throwOnError: false,
          });
        } catch {
          // Suppress transient render errors during DOM updates
        }
      }
    };

    const initialRenderTimeout = setTimeout(renderLaTeX, 100);
    const mathObserver = new MutationObserver(() => renderLaTeX());
    mathObserver.observe(document.body, { childList: true, subtree: true });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('reveal-visible');
        });
      },
      { threshold: 0.08 },
    );

    revealRefs.current.forEach((ref) => {
      if (ref) revealObserver.observe(ref);
    });

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      clearTimeout(initialRenderTimeout);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      revealObserver.disconnect();
      mathObserver.disconnect();
    };
  }, []);

  const addToReveal = (el: HTMLElement | null) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
      el.classList.add('reveal-hidden');
    }
  };

  const handleNavClick = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-haus-black">
      <FloatingSymbols />

      {/* Cursor Neighborhood Halo */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-1000"
        style={{
          background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, rgba(99, 102, 241, 0.04), transparent 80%)`,
        }}
      />

      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${
          scrolled || mobileMenuOpen
            ? 'bg-haus-black/90 backdrop-blur-xl border-haus-gray py-4'
            : 'bg-haus-black/30 backdrop-blur-md border-transparent py-4 md:bg-transparent md:backdrop-blur-none md:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 relative z-50">
            <div className="w-4 h-4 border border-haus-accent rounded-full bg-transparent"></div>
            <div className="w-4 h-4 border border-white rounded-full bg-transparent -ml-2 mix-blend-difference"></div>
            <a
              href="#"
              className="text-white font-serif font-bold tracking-tight text-xl ml-2 hover:text-haus-accent transition-colors"
            >
              Hausdorff Space
            </a>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex gap-5 items-center">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-widest transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href={noladUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-white font-mono text-xs uppercase tracking-widest transition-colors border border-gray-700 px-3 py-1.5 hover:border-white"
            >
              Nolad ↗
            </a>
            <a
              href={noladLabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-white font-mono text-xs uppercase tracking-widest transition-colors border border-gray-700 px-3 py-1.5 hover:border-white"
            >
              Nolad Lab ↗
            </a>
            <a
              href={membershipFormUrl}
              target="_blank"
              rel="noreferrer"
              className="text-haus-accent hover:text-white font-mono text-xs uppercase tracking-widest transition-colors border border-haus-accent px-3 py-1.5 hover:bg-haus-accent"
            >
              Join
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-white z-50 focus:outline-none border border-white/20 bg-black/40 backdrop-blur-md rounded-lg p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Nav Overlay */}
        <div
          className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-transform duration-300 lg:hidden flex items-center justify-center ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="w-[calc(100%-3rem)] max-w-sm rounded-2xl border border-white/20 bg-haus-black/70 backdrop-blur-2xl px-5 py-6 shadow-2xl">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={handleNavClick}
                  className="text-gray-100 font-serif text-lg px-4 py-2 rounded-lg border border-transparent hover:border-white/20 hover:bg-white/10 hover:text-haus-accent transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <a
              href={noladUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 block text-center text-gray-200 border border-white/30 rounded-lg px-4 py-2 font-mono text-xs uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Nolad (ML) ↗
            </a>
            <a
              href={noladLabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 block text-center text-gray-200 border border-white/30 rounded-lg px-4 py-2 font-mono text-xs uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Nolad Lab (Mechanics &amp; Controls) ↗
            </a>
            <a
              href={membershipFormUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block text-center text-haus-accent border border-haus-accent/70 rounded-lg px-4 py-2 font-mono text-xs uppercase tracking-widest hover:bg-haus-accent hover:text-white transition-colors"
            >
              Connect / Join
            </a>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <header className="relative h-screen flex items-center justify-center overflow-hidden border-b border-haus-gray">
        <TopologyViz />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto pointer-events-none">
          <p className="text-haus-accent font-mono text-sm tracking-[0.2em] mb-4 uppercase animate-fade-in-up">
            Nairobi Intellectual Collective
          </p>
          <h1
            className="text-5xl md:text-7xl font-serif text-white mb-6 leading-tight animate-fade-in"
            style={{ animationDelay: '0.2s' }}
          >
            Topology of <span className="italic text-gray-400">Thought</span>
          </h1>
          <p
            className="text-gray-300 text-lg md:text-xl font-light max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-in"
            style={{ animationDelay: '0.4s' }}
          >
            A space where any two distinct points can be separated by disjoint open neighborhoods.
            <br />
            <span className="text-haus-accent">No noise. No ambiguity. Work that holds up from first principles.</span>
          </p>
          <div
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 animate-fade-in"
            style={{ animationDelay: '0.6s' }}
          >
            <a
              href="#projects"
              className="inline-block border border-white text-white px-7 py-3 font-mono text-sm hover:bg-white hover:text-black transition-all"
            >
              EXPLORE PROJECTS
            </a>
            <a
              href="#manifesto"
              className="inline-block border border-white/40 text-gray-100 px-7 py-3 font-mono text-sm hover:border-white hover:bg-white/10 transition-all"
            >
              READ THE MANIFESTO
            </a>
          </div>
        </div>
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </header>

      {/* ─── MANIFESTO ─── */}
      <section id="manifesto" className="py-24 px-6 max-w-3xl mx-auto scroll-mt-20">
        <div className="prose prose-invert prose-lg">
          <ScrambleHeader
            text="1. The Axiom of Separation"
            className="text-3xl font-serif text-white border-b border-haus-gray pb-4 mb-8"
            refCallback={addToReveal}
          />
          <p className="text-gray-300 font-light leading-relaxed mb-6">
            In topology, a <span className="text-white font-serif italic">Hausdorff space</span> is one where for any two different points $x$ and $y$, there exist open sets $U$ containing $x$ and $V$ containing $y$ such that $U \cap V = \emptyset$.
          </p>
          <p className="text-gray-300 font-light leading-relaxed mb-6">
            We borrow this name deliberately. Hausdorff Space exists as a home for serious mathematical, scientific, and engineering work — building open technical tools and documentation that trace ideas cleanly from first principles rather than leaving them buried in noise.
          </p>

          <ScrambleHeader
            text="2. Why We Build"
            className="text-3xl font-serif text-white border-b border-haus-gray pb-4 mb-8 mt-16"
            refCallback={addToReveal}
          />
          <ul className="list-none space-y-4 pl-0">
            {[
              'To explain hard technical work honestly, starting with clean intuition and letting readers expand into every mathematical proof and detail.',
              'To preserve valuable solutions — from competitive machine learning pipelines to classical engineering dynamics — in durable, open artifacts.',
              'To pair theory with real computation so concepts can be probed, verified, and broken interactively rather than memorized passively.',
              'To maintain high signal and intellectual honesty: build and publish real work rather than hype.',
            ].map((item, i) => (
              <li key={i} className="flex gap-4" ref={addToReveal}>
                <span className="text-haus-accent font-mono text-sm shrink-0">0{i + 1}</span>
                <span className="text-gray-300">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── COLLECTIVE ─── */}
      <section id="collective" className="py-24 bg-neutral-900/30 border-y border-haus-gray scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row gap-12 items-start mb-16">
            <div className="md:w-1/3">
              <ScrambleHeader
                text="The Collective"
                className="text-3xl font-serif text-white mb-4"
                refCallback={addToReveal}
              />
              <div className="h-1 w-12 bg-haus-accent"></div>
            </div>
            <div className="md:w-2/3">
              <p className="text-xl text-gray-300 font-light leading-relaxed">
                Hausdorff Space is an independent intellectual initiative rooted in Nairobi.{' '}
                <span className="text-white">Depth and precision matter more than noise.</span> We
                build open software, interactive textbooks, and first-principles documentation across
                mathematics, machine learning, physics, and engineering.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Mathematical Rigor',
                desc: 'Separating assumptions from conclusions and grounding explanations in clear notation and exact derivations.',
              },
              {
                title: 'First-Principles Documentation',
                desc: 'Progressive-depth technical writing: readable intuition up front, expandable proofs and implementation details underneath.',
              },
              {
                title: 'Interactive Simulation',
                desc: 'Client-side computational engines that let students test dynamics, stability, and edge cases directly in the browser.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-6 border border-haus-gray bg-haus-black hover:bg-neutral-900 transition-all hover:border-haus-accent group"
                ref={addToReveal}
              >
                <span className="text-haus-accent font-mono text-xs mb-3 block">0{idx + 1}</span>
                <h3 className="text-lg text-white font-serif mb-3 group-hover:translate-x-1 transition-transform">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PROJECTS (CHILD PLATFORMS) ─── */}
      <section id="projects" className="py-24 bg-haus-black border-b border-haus-gray scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <ScrambleHeader
              text="Child Projects"
              className="text-3xl font-serif text-white mb-4"
              refCallback={addToReveal}
            />
            <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">
              Open platforms built under Hausdorff Space
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Project 1: Nolad */}
            <article
              className="border border-haus-gray p-8 bg-haus-black hover:border-haus-accent transition-all group relative overflow-hidden flex flex-col justify-between"
              ref={addToReveal}
            >
              <div className="absolute top-0 left-0 h-0.5 w-0 group-hover:w-full bg-gradient-to-r from-haus-accent to-transparent transition-all duration-500"></div>
              <div>
                <p className="text-haus-accent font-mono text-xs uppercase tracking-widest mb-3">
                  Machine Learning · Open Documentation
                </p>
                <h3 className="text-3xl text-white font-serif mb-1 group-hover:text-haus-accent transition-colors">
                  Nolad
                </h3>
                <p className="text-gray-400 font-serif italic mb-5">Nothing Lost After Deadline</p>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">
                  Competitive machine learning produces strong engineering solutions built under
                  strict compute and latency constraints. Once a competition closes, those ideas
                  often disappear into scattered forum threads.
                </p>
                <p className="text-gray-400 text-sm leading-relaxed mb-8">
                  Nolad documents deployable solutions from the mathematics up — explaining the
                  domain problem, data structure, core techniques in layered depth, and real-world
                  deployment constraints while linking to and crediting the original authors.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-haus-gray/60">
                <a
                  href={noladUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-haus-accent text-haus-accent font-mono text-xs px-4 py-2.5 hover:bg-haus-accent hover:text-white transition-all uppercase tracking-widest"
                >
                  Open Nolad ↗
                </a>
                <a
                  href={noladGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-white/20 text-gray-400 font-mono text-xs px-4 py-2.5 hover:border-white hover:text-white transition-all uppercase tracking-widest"
                >
                  GitHub ↗
                </a>
              </div>
            </article>

            {/* Project 2: Nolad Lab */}
            <article
              className="border border-haus-gray p-8 bg-haus-black hover:border-haus-accent transition-all group relative overflow-hidden flex flex-col justify-between"
              ref={addToReveal}
            >
              <div className="absolute top-0 left-0 h-0.5 w-0 group-hover:w-full bg-gradient-to-r from-haus-accent to-transparent transition-all duration-500"></div>
              <div>
                <p className="text-haus-accent font-mono text-xs uppercase tracking-widest mb-3">
                  Mechanics &amp; Control Systems · Rust / WebAssembly
                </p>
                <h3 className="text-3xl text-white font-serif mb-1 group-hover:text-haus-accent transition-colors">
                  Nolad Lab
                </h3>
                <p className="text-gray-400 font-serif italic mb-5">
                  Interactive Living Exam Paper
                </p>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">
                  An interactive web laboratory for Engineering Mechanics and Control Systems,
                  extending Nolad&apos;s progressive-depth philosophy to physical dynamics.
                </p>
                <p className="text-gray-400 text-sm leading-relaxed mb-8">
                  Powered client-side by Rust compiled to WebAssembly (nalgebra + RK4), students
                  pluck mechanisms on a crisp paper-and-ink canvas, inspect synchronized time
                  trajectories, Bode, Nyquist, and Pole-Zero plots, expand layered Lagrangian and
                  transfer-function derivations, and verify worked undergraduate problems.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-haus-gray/60">
                <a
                  href={noladLabUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-haus-accent text-haus-accent font-mono text-xs px-4 py-2.5 hover:bg-haus-accent hover:text-white transition-all uppercase tracking-widest"
                >
                  Open Nolad Lab ↗
                </a>
                <a
                  href={noladLabGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-white/20 text-gray-400 font-mono text-xs px-4 py-2.5 hover:border-white hover:text-white transition-all uppercase tracking-widest"
                >
                  GitHub ↗
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ─── AXIOMS ─── */}
      <section id="axioms" className="py-24 bg-haus-black border-b border-haus-gray scroll-mt-20">
        <div className="max-w-4xl mx-auto px-6">
          <ScrambleHeader
            text="Axioms of Work"
            className="text-3xl font-serif text-white mb-12 text-center"
            refCallback={addToReveal}
          />
          <div className="space-y-0">
            {[
              {
                title: 'Separation of Ideas',
                text: 'Critique arguments rigorously, not people. Keep distinct assumptions, definitions, and claims cleanly separated.',
              },
              {
                title: 'Output Over Noise',
                text: 'Real software, derivations, and documented experiments matter more than announcements.',
              },
              {
                title: 'Progressive Depth',
                text: 'Make the core intuition accessible first, while preserving full mathematical rigor one layer deeper.',
              },
              {
                title: 'Intellectual Honesty',
                text: 'Attribute every source, state assumptions explicitly, and never publish claims that go beyond what was actually verified.',
              },
            ].map((axiom, i) => (
              <div
                key={i}
                className="flex flex-col md:flex-row border-b border-haus-gray py-8 last:border-0 hover:bg-white/5 transition-colors px-4"
                ref={addToReveal}
              >
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <span className="font-mono text-haus-accent text-xs">AXIOM 0{i + 1}</span>
                </div>
                <div className="md:w-1/4 mb-2 md:mb-0">
                  <h4 className="text-white font-serif font-bold">{axiom.title}</h4>
                </div>
                <div className="md:w-1/2">
                  <p className="text-gray-400 text-sm leading-relaxed">{axiom.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── AI COLLOQUIUM ─── */}
      <AIColloquium />

      {/* ─── CONNECT ─── */}
      <section id="connect" className="py-24 bg-neutral-900/30 border-t border-haus-gray scroll-mt-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <ScrambleHeader
            text="Connect"
            className="text-3xl font-serif text-white mb-4"
            refCallback={addToReveal}
          />
          <p className="text-gray-400 text-sm leading-relaxed max-w-xl mx-auto mb-8">
            If you care about first-principles engineering, mathematics, machine learning, or
            building interactive learning tools, reach out or leave a note.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <a
              href={membershipFormUrl}
              target="_blank"
              rel="noreferrer"
              className="border border-haus-accent text-haus-accent font-mono text-xs px-6 py-3 hover:bg-haus-accent hover:text-white transition-all uppercase tracking-widest"
            >
              Interest Form ↗
            </a>
            <a
              href={`mailto:${hausdorffEmail}?cc=${founderEmail}&subject=${encodeURIComponent('Hausdorff Space')}`}
              className="border border-white/25 text-gray-300 font-mono text-xs px-6 py-3 hover:border-white hover:text-white transition-all uppercase tracking-widest"
            >
              Email Us
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono text-gray-500">
            <a href={`mailto:${hausdorffEmail}`} className="hover:text-haus-accent transition-colors">
              {hausdorffEmail}
            </a>
            <span className="text-gray-700 hidden sm:inline">·</span>
            <a href={`mailto:${founderEmail}`} className="hover:text-haus-accent transition-colors">
              {founderEmail}
            </a>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-haus-gray py-16 bg-neutral-900/20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 border border-haus-accent rounded-full"></div>
                <div className="w-3 h-3 border border-white rounded-full -ml-1.5 mix-blend-difference"></div>
                <span className="text-white font-serif font-bold ml-2">Hausdorff Space</span>
              </div>
              <p className="text-gray-600 font-mono text-xs uppercase tracking-widest mb-4">
                Topology of Thought · Nairobi
              </p>
              <p className="text-gray-700 text-xs leading-relaxed max-w-xs">
                Where any two distinct points can be separated by disjoint open neighborhoods. $T_2$ space.
              </p>
            </div>

            <div>
              <h4 className="text-gray-400 font-mono text-xs uppercase tracking-widest mb-4">
                Navigate
              </h4>
              <div className="space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="block text-gray-600 hover:text-white text-sm transition-colors font-mono"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-gray-400 font-mono text-xs uppercase tracking-widest mb-4">
                Projects &amp; Source
              </h4>
              <div className="space-y-3">
                {[
                  { label: 'Nolad (ML)', url: noladUrl, desc: 'ML solutions, documented' },
                  { label: 'Nolad (GitHub)', url: noladGithubUrl, desc: 'Repository' },
                  { label: 'Nolad Lab', url: noladLabUrl, desc: 'Mechanics & control systems' },
                  { label: 'Nolad Lab (GitHub)', url: noladLabGithubUrl, desc: 'Repository' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between group"
                  >
                    <span className="text-gray-500 group-hover:text-white text-xs font-mono uppercase tracking-widest transition-colors">
                      {s.label}
                    </span>
                    <span className="text-gray-800 text-xs group-hover:text-gray-500 transition-colors">
                      {s.desc}
                    </span>
                  </a>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-haus-gray space-y-1">
                <p className="text-gray-700 text-xs font-mono mb-2">Contact</p>
                <a
                  href={`mailto:${hausdorffEmail}`}
                  className="block text-gray-500 hover:text-haus-accent text-xs transition-colors font-mono"
                >
                  {hausdorffEmail}
                </a>
                <a
                  href={`mailto:${founderEmail}`}
                  className="block text-gray-500 hover:text-haus-accent text-xs transition-colors font-mono"
                >
                  {founderEmail}
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-haus-gray pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-800 text-xs font-mono">
              © {new Date().getFullYear()} Hausdorff Space.
            </p>
            <p className="text-gray-800 text-xs font-mono italic">
              ∀ x ≠ y ∈ X, ∃ U ∋ x, V ∋ y : U ∩ V = ∅
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
