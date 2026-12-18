import "./App.css";
import Header from "./components/Header/Header";
import { HeroSection } from "./components/HeroSection/HeroSection";
import { AboutSection } from "./components/AboutSection/AboutSection";
import { ServicesSection } from "./components/ServicesSection/ServicesSection";
import { ProjectsSection } from "./components/ProjectsSection/ProjectsSection";
import { CareerSection } from "./components/CareerSection/CareerSection";
import { ContactSection } from "./components/ContactSection/ContactSection";

import { SmoothCursor } from "./components/lightswind/smooth-cursor";

function App() {
  return (
    <div className="bg-transparent min-h-screen relative overflow-x-clip selection:bg-primary/30 selection:text-primary-foreground">
      {/* Teal arrow with a white outline, so it shows on the dark hero and on the light page. No glow: the old purple glow was removed. */}
      <SmoothCursor color="#256f82" className="text-white" />
        <Header />

        <main className="w-full flex flex-col border-none">
          {/* The hero keeps the live site's dark look: this wrapper gives it the dark theme and the dark page background */}
          <div className="dark hero-dark"><HeroSection /></div>
          <AboutSection />
          <ServicesSection />
          <ProjectsSection />
          <CareerSection />
          <ContactSection />
        </main>

    </div>
  );
}

export default App;

