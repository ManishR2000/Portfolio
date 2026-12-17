import { about } from "../../content";

// About: heading and paragraph on the left, the four key numbers on the right in a two-by-two grid.
// Each number is set large with a teal "+", and a short teal line under it stretches across on hover.
// On narrow screens the numbers move under the paragraph, still two by two.
const Value = ({ value }: { value: string }) => {
  const plus = value.endsWith("+");
  return (
    <>
      {plus ? value.slice(0, -1) : value}
      {plus && <span className="text-[#256f82]">+</span>}
    </>
  );
};

export const AboutSection = () => (
  <section id="about" className="w-full max-w-7xl mx-auto px-6 py-24">
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 items-start">
      <div>
        <h2 className="section-title mb-6">{about.heading}</h2>
        <p className="text-lg text-[#3b3834] leading-relaxed max-w-[62ch]">{about.paragraph}</p>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-10">
        {about.stats.map((stat) => (
          <div key={stat.label} className="group">
            <p className="relative inline-block pb-2.5 text-[clamp(3rem,5.5vw,5rem)] font-normal leading-none tracking-[-0.05em] text-foreground">
              <Value value={stat.value} />
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-[3px] w-full bg-[#256f82] origin-left scale-x-[0.25] transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
              />
            </p>
            <p className="mt-3.5 text-[15px] text-[#3b3834] max-w-[26ch]">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
