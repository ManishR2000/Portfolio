import { GlowingCards, GlowingCard } from "@/components/lightswind/glowing-cards-lw";
import { career, certifications, education, recognition } from "../../content";

// Career, education, certificates and awards in one band.
// Left: a vertical timeline with a dot per role, today at the top and the oldest at the bottom
// (the current role's dot is filled teal). Right: Education, then Certificates.
// Underneath: the three McKinsey awards, each card with the same teal outline glow under the cursor.
const TEAL = "#256f82";
const TEXT = "text-[#3b3834]"; // darker than the usual grey, so it reads on the stone band

const Tick = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5 mt-[3px] shrink-0 text-[#256f82]">
    <circle cx="10" cy="10" r="8" />
    <path d="m6.5 10 2.3 2.3 4.7-4.6" />
  </svg>
);

export const CareerSection = () => {
  // Newest role at the top, as content.ts lists them
  const roles = career.roles;
  return (
    <section id="career" aria-labelledby="career-h" className="w-full bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-24">
        <h2 id="career-h" className="section-title mb-14">
          {career.heading} <span className="muted">{career.headingMuted}</span>
        </h2>

        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 items-start">
          {/* Timeline: the line runs behind the dots */}
          <ol className="relative pl-8 before:content-[''] before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#bdb7ae]">
            {roles.map((role, i) => {
              const current = i === 0;
              return (
                <li key={role.title} className="relative pb-10 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-8 top-[5px] w-3.5 h-3.5 rounded-full border-2"
                    style={{
                      borderColor: TEAL,
                      background: current ? TEAL : "var(--surface)",
                      boxShadow: current ? "0 0 0 5px rgba(37,111,130,0.18)" : undefined,
                    }}
                  />
                  <p className="text-sm font-semibold text-[#256f82]">{role.years}</p>
                  <h3 className="mt-1 text-lg font-medium">
                    {role.title}
                    {current && (
                      <span className="ml-2 align-[2px] inline-flex px-2.5 py-0.5 rounded-full bg-[#256f82] text-white text-xs font-semibold">Now</span>
                    )}
                  </h3>
                  <p className={`text-[15px] ${TEXT}`}>{role.company}</p>
                  <p className={`mt-2 leading-relaxed max-w-[58ch] ${TEXT}`}>{role.description}</p>
                </li>
              );
            })}
          </ol>

          <div className="space-y-10">
            <div>
              <h3 className="text-lg font-medium mb-3">{education.heading}</h3>
              <div className="rounded-2xl bg-card px-6 py-5">
                <p className="text-[17px] font-medium">{education.degree.title}</p>
                <p className={`text-[15px] ${TEXT}`}>
                  {education.degree.school}, {education.degree.years}
                </p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-medium mb-3">{certifications.heading}</h3>
              <ul className="border-t border-[#bdb7ae]">
                {certifications.items.map((cert) => (
                  <li key={cert} className="flex gap-2.5 py-3 border-b border-[#bdb7ae] text-[17px]">
                    <Tick />
                    {cert}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <h3 className="text-lg font-medium mt-20 mb-6">{recognition.heading}</h3>
        <div className="grid gap-6 md:grid-cols-3">
          {recognition.awards.map((award) => (
            <GlowingCards key={award.name} enableGlow glowRadius={25} padding="0" maxWidth="100%" className="h-full">
              <GlowingCard glowColor={TEAL} className="w-full h-full p-7 rounded-2xl border-border bg-card/70">
                <p className="text-5xl font-normal tracking-tight leading-none">{award.count}</p>
                <p className="mt-5 text-lg font-medium">{award.name}</p>
                <p className={`mt-1 ${TEXT}`}>{award.description}</p>
              </GlowingCard>
            </GlowingCards>
          ))}
        </div>
      </div>
    </section>
  );
};
