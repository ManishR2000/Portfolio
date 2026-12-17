import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Linkedin, Mail } from "lucide-react";
import { profile } from "../../content";
import { BehanceIcon } from "../icons/BehanceIcon";
import TechStackSection from "../TechStackSection/TechStackSection";
import { Button } from "../lightswind/button";
import { Badge } from "../lightswind/badge";
import { HeroCanvasStage } from "./HeroCanvasStage";
import { HeroCanvasDecor } from "./HeroCanvasDecor";
import "./heroCanvas.css";
import { AuroraTextEffect } from "../lightswind/aurora-text-effect";
import { DotPattern } from "../lightswind/dot-pattern";

export const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  return (
    <section ref={sectionRef} id="hero" className="relative min-h-[100vh] flex flex-col pt-36 md:pt-28 overflow-hidden bg-background">
      {/* Background Dot Pattern with Radial Vignette Shade */}
      <DotPattern width={16} height={16} cx={1} cy={1} cr={1} glow />

      {/* Figma canvas: rulers on the top and left edges, plus a pen curve and shapes in the empty space */}
      <HeroCanvasDecor sectionRef={sectionRef} avatarRef={avatarRef} />
      
      {/* Main Content Area */}
      <div className="relative z-10 max-w-7xl mx-auto pl-10 pr-5 md:pl-14 md:pr-6 w-full flex-1 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-12 pb-0 md:pb-6">
        
        {/* Left Content */}
        <motion.div 
          className="flex-1 flex flex-col items-center md:items-start text-center md:text-left pt-0"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-12 md:mb-14"
          >
            <Badge variant="outline" size="lg" className="gap-2.5 py-1.5 px-4 glass-panel border-foreground/10">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">{profile.availability}</span>
            </Badge>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mb-4 text-center md:text-left"
          >
            {/* The heading is shown "selected", like a text layer in Figma */}
            <div className="hc-selected inline-flex">
            <span className="hc-selbox" aria-hidden="true">
              {[[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]].map(([x, y]) => (
                <i key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%` }} />
              ))}
              <span>Heading · Albert Sans Bold</span>
            </span>
            {/* "Hi, I'm" and the name share one line at the same size */}
            <h1 className="flex flex-wrap items-center justify-center md:justify-start gap-x-[0.25em] font-bold tracking-tight leading-none text-[clamp(2.5rem,4.6vw,4.25rem)]">
              <span className="pb-2">Hi, I'm</span>

              {/* Light theme: gradient text */}
              <span className="dark:hidden bg-gradient-to-r from-violet-600 via-sky-500 via-purple-600 to-indigo-600 bg-clip-text text-transparent font-extrabold pb-2 select-none">
                {profile.name}
              </span>

              {/* Dark theme: aurora text effect. The effect needs its own black box; "lighten" blending makes
                  that box disappear into the page gradient while the animated text stays exactly the same. */}
              <span className="hidden dark:inline-flex mix-blend-lighten">
                <AuroraTextEffect
                  text={profile.name}
                  fontSize="clamp(2.5rem, 4.6vw, 4.25rem)"
                  className="bg-transparent overflow-visible p-0 justify-start"
                  textClassName="bg-gradient-to-r from-cyan-400 via-purple-400 to-sky-300 bg-clip-text text-transparent pb-2 font-extrabold leading-none"
                />
              </span>
            </h1>
            </div>
          </motion.div>

          <motion.p 
            className="text-lg md:text-xl text-muted-foreground max-w-xl mb-8 leading-relaxed w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <span className="block text-foreground font-semibold mb-1">{profile.role}</span>
            {profile.intro}
          </motion.p>

          <motion.div 
            className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-10 w-full md:w-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            {/* PORTFOLIO FIX: the lift happens inside a wrapper that stays still. Lifting the button itself moved it
                out from under a cursor resting on its bottom edge, so it flickered up and down. */}
            <span className="group inline-flex">
            {/* View Work and Resume share one shape, size, type and motion; only the fill and outline differ
                (View Work: solid white; Resume: clear with a white outline) */}
            <Button size="lg" onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })} className="rounded-full px-7 h-12 border !border-white bg-white text-[#0a0a0a] font-semibold flex items-center gap-2 hover:bg-white/90 shadow-none transition-all group-hover:-translate-y-1 active:scale-[0.97]">
              View Work <ArrowRight className="w-4 h-4" />
            </Button>
            </span>
            {profile.resumeUrl && (
              <span className="group inline-flex">
              <Button size="lg" onClick={() => window.open(profile.resumeUrl, "_blank", "noopener")} className="rounded-full px-7 h-12 border !border-white/60 bg-transparent text-white font-semibold flex items-center gap-2 hover:bg-white/10 hover:!border-white shadow-none transition-all group-hover:-translate-y-1 active:scale-[0.97]">
                Resume <Download className="w-4 h-4" />
              </Button>
              </span>
            )}
          </motion.div>

          {/* Social Links */}
          <motion.div 
            className="flex items-center gap-5 justify-center md:justify-start w-full md:w-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-muted-foreground hover:text-foreground transition-colors *:transition-transform *:duration-200 hover:*:-translate-y-1">
              <Linkedin className="w-5 h-5" />
            </a>
            <a href={profile.behance} target="_blank" rel="noopener noreferrer" aria-label="Behance" className="text-muted-foreground hover:text-foreground transition-colors *:transition-transform *:duration-200 hover:*:-translate-y-1 w-5 h-5 flex items-center justify-center">
              <BehanceIcon className="text-[1.2rem] tracking-[-0.05em]" />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="text-muted-foreground hover:text-foreground transition-colors *:transition-transform *:duration-200 hover:*:-translate-y-1">
              <Mail className="w-5 h-5" />
            </a>
          </motion.div>
        </motion.div>

        {/* Right Content - the avatar between two Figma-style tool stacks (tools and labels are in content.ts, heroCanvas) */}
        <motion.div
          className="flex-[1.15] w-full max-w-[620px] relative"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroCanvasStage ref={avatarRef} />
        </motion.div>

      </div>

      {/* Marquee appended natively to the bottom to span Full Width */}
      <div className="w-full relative z-10 mt-auto">
        <TechStackSection />
      </div>
    </section>
  );
};

