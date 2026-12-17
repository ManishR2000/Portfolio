import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { profile, contact } from "../../content";

// Contact: a full-width near-black band that closes the page (options A + D combined).
// Top: availability, the heading and one line with the email address.
// Bottom: LinkedIn, Behance and Resume links on the left, the Get in touch button on the right.
// Very bottom: the copyright and a Back to top button. This band is the end of the page (no footer below it).
// The band stays dark in both themes.
const links = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "Behance", href: profile.behance },
  ...(profile.resumeUrl ? [{ label: "Resume (PDF)", href: profile.resumeUrl }] : []),
];

export const ContactSection = () => (
  <section id="contact" aria-labelledby="contact-h" className="w-full bg-[#0a0a0a] text-[#dedad3]">
    <div className="max-w-7xl mx-auto px-6 pt-24 pb-10 md:pt-28">
      <p className="inline-flex items-center gap-2.5 text-[15px] text-[#9a9792]">
        <span className="relative flex w-2 h-2" aria-hidden="true">
          <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 animate-ping motion-reduce:animate-none" />
          <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
        </span>
        {profile.availability}
      </p>

      <h2 id="contact-h" className="section-title mt-6 !max-w-[20ch]">
        {contact.heading} <span className="text-[#8f8c87]">{contact.headingMuted}</span>
      </h2>

      <p className="mt-6 text-lg text-[#9a9792] max-w-[56ch] leading-relaxed">
        Write to{" "}
        <a href={`mailto:${profile.email}`} className="inline-block text-[#dedad3] underline decoration-[#dedad3]/30 underline-offset-4 hover:decoration-[#6fc3d8] hover:text-[#6fc3d8] hover:-translate-y-0.5 transition-[color,text-decoration-color,transform] duration-200">
          {profile.email}
        </a>{" "}
        {contact.textAfterEmail}
      </p>

      <div className="mt-14 pt-8 border-t border-[#2c2b29] flex flex-col-reverse gap-8 md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-medium underline decoration-[#dedad3]/30 underline-offset-4 hover:text-[#6fc3d8] hover:decoration-[#6fc3d8] hover:-translate-y-0.5 transition-[color,text-decoration-color,transform] duration-200"
              >
                {l.label}
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href={`mailto:${profile.email}`}
          className="group inline-flex items-center justify-center gap-3 h-16 px-9 rounded-full bg-[#256f82] text-white text-lg font-medium transition-[transform,background-color] duration-200 hover:-translate-y-1 hover:bg-[#2d8299] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6fc3d8]"
        >
          {contact.cta}
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </a>
      </div>

      <div className="mt-24 pt-6 border-t border-[#2c2b29] flex items-center justify-between gap-6 text-sm text-[#9a9792]">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group inline-flex items-center gap-2 h-11 px-5 rounded-full border border-[#dedad3]/25 text-[#dedad3] font-medium hover:bg-[#dedad3] hover:text-[#0a0a0a] hover:border-[#dedad3] active:scale-95 transition-[background-color,color,border-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6fc3d8]"
        >
          Back to top
          <ArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-1" />
        </button>
      </div>
    </div>
  </section>
);
