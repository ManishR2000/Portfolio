import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import avatar from "../../assets/avatar/avatar.webp";
import avatarBlink from "../../assets/avatar/avatar-blink.webp";
import avatarWave from "../../assets/avatar/avatar-wave.webp";
import avatarHand from "../../assets/avatar/avatar-hand.webp";

// The avatar in the hero. It breathes slowly, blinks every few seconds, and waves with a speech bubble
// when the page opens and whenever someone hovers over it or taps it.
// The blink is only the eyes (avatar-blink.webp) laid over the main image; the wave swaps to
// avatar-wave.webp and rocks the hand (avatar-hand.webp) at the wrist.
// The positions below are percentages of the avatar image, so they only change if the images change.
const EYES = { left: 41.61, top: 8.5, width: 27.66, height: 4.8 };
const HAND = { left: 8.47, top: 9.77, width: 27.66, height: 13 };
const WRIST = "48.33% 97.5%";

export const HeroAvatar = forwardRef<HTMLDivElement, { greeting: string; alt: string }>(({ greeting, alt }, ref) => {
  const [waving, setWaving] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const wavingRef = useRef(false);

  const wave = useCallback(() => {
    if (wavingRef.current) return;
    wavingRef.current = true;
    setWaving(true);
    window.setTimeout(() => {
      wavingRef.current = false;
      setWaving(false);
    }, 2300);
  }, []);

  useEffect(() => {
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const blinkOnce = () => {
      setBlinking(true);
      later(() => setBlinking(false), 130);
    };
    const loop = () => {
      if (!wavingRef.current) {
        blinkOnce();
        if (Math.random() < 0.25) later(blinkOnce, 300); // the odd double blink
      }
      later(loop, 2600 + Math.random() * 2600);
    };
    later(wave, 1200);
    later(loop, 3600);
    return () => timers.forEach(clearTimeout);
  }, [wave]);

  const pct = (b: { left: number; top: number; width: number; height: number }) => ({
    left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`,
  });

  return (
    <div
      ref={ref}
      className={`hc-avatar ${waving ? "is-waving" : ""} ${blinking ? "is-blinking" : ""}`}
      onMouseEnter={wave}
      onClick={wave}
    >
      <div className="hc-breathe">
        <img className="hc-main" src={avatar} alt={alt} draggable={false} />
        <img className="hc-blink" src={avatarBlink} alt="" draggable={false} style={pct(EYES)} />
        <div className="hc-wave">
          <img src={avatarWave} alt="" draggable={false} />
          <img className="hc-hand" src={avatarHand} alt="" draggable={false} style={{ ...pct(HAND), transformOrigin: WRIST }} />
        </div>
      </div>
      <div className="hc-hi" aria-hidden={!waving}>{greeting}</div>
    </div>
  );
});
HeroAvatar.displayName = "HeroAvatar";
