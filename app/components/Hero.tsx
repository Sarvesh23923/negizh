"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  animate,
  createScope,
  createTimeline,
  stagger,
  svg,
  utils,
  type Scope,
} from "animejs";
import { Lotus } from "./Lotus";
import { SAREES, motifUrl, templeUrl } from "./sarees";

/* The hero ends in a temple border that runs into the next section. */
const PAGE_BORDER = {
  background: `${templeUrl("#5c0a2b")} repeat-x 0 0 / 22px 24px, linear-gradient(transparent 24px, #5c0a2b 24px)`,
};

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Nine pleats fanned from one tuck, like a saree gathered at the waist. */
const PLEATS = 9;
const STEP = 4.4; // degrees between pleats at rest
const MID = (PLEATS - 1) / 2;
const baseAngle = (i: number) => (i - MID) * STEP;
const SHADE = [3, 1, 2, 0, 1, 0, 2, 1, 3]; // which body tone each pleat takes

/* How far a pleat moves aside when a hand passes over pleat `idx`.
   Kept below the pleat overlap so the fabric opens without showing gaps. */
const partAngle = (i: number, idx: number) => {
  const d = i - idx;
  if (d === 0) return 0;
  return Math.sign(d) * 2.4 * Math.exp(-(Math.abs(d) - 1) / 1.6);
};

/* Drifting petals: fixed starting columns so server and client agree. */
const DRIFT = [4, 13, 22, 31, 40, 48, 57, 64, 72, 80, 88, 95];

/* Touch keeps targeting the element the finger first landed on, so look at
   everything under the finger now. The pleat boxes overlap; only the clipped
   fabric counts. */
const touchesFabric = (e: PointerEvent) =>
  document.elementsFromPoint(e.clientX, e.clientY).some((el) => el.classList.contains("pleat"));

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const scope = useRef<Scope | null>(null);

  const [active, setActive] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [hoverPicker, setHoverPicker] = useState(false);
  const [hoverFan, setHoverFan] = useState(false);
  const [hidden, setHidden] = useState(false);
  const paused = hoverPicker || hoverFan || hidden;
  const saree = SAREES[active];

  /* Change drape: fold, swap colours at the fold, unfold. */
  const show = useCallback(
    (to: number, byUser: boolean) => {
      const next = (to + SAREES.length) % SAREES.length;
      if (next === active) return;
      const apply = () => setActive(next);
      const swap = scope.current?.methods.swap;
      if (!swap) apply();
      else if (swap(apply) === false) return;
      if (byUser) setAnnounce(`${SAREES[next].name} saree, ${SAREES[next].note}`);
    },
    [active],
  );

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  /* GSAP: page entrance, breeze, zari glint, silk sheen, parallax */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".fan", { transformOrigin: "50% 0%" });

        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".hero-ground", { opacity: 0, duration: 1.6 })
          .from(".hero-paisley", { opacity: 0, scale: 1.08, duration: 2.6 }, 0)
          .from(".hero-nav > *", { y: -14, autoAlpha: 0, duration: 1, stagger: 0.12 }, 0.3)
          .from(".line-inner", { yPercent: 108, duration: 1.4, stagger: 0.14 }, 0.4)
          .from(".hero-fade", { y: 18, autoAlpha: 0, duration: 1.2, stagger: 0.1 }, 0.9)
          .from(".fan-glow", { opacity: 0, scale: 0.7, duration: 2.4 }, 0.8)
          .from(".saree-picker", { autoAlpha: 0, x: 24, duration: 1.4 }, 2.2);

        // Every starting position is set: show the hero for its entrance.
        gsap.set(root.current, { visibility: "visible" });

        // Exit: as the page scrolls on, the saree gathers its pleats and
        // lifts away slower than the words, which rise and fade first.
        gsap
          .timeline({
            defaults: { ease: "none" },
            // Starts once the hero's bottom reaches the screen's bottom: on desktop that's
            // the first scroll; on phones (taller hero) only after the drape and picker are seen.
            scrollTrigger: { trigger: root.current, start: "bottom bottom", end: "bottom top", scrub: 0.6 },
          })
          .to(".hero-copy", { yPercent: -28, autoAlpha: 0 }, 0)
          .to(".fan", { scaleX: 0.5 }, 0)
          .to(".drape-row", { yPercent: 16, autoAlpha: 0.15 }, 0)
          .to(".hero-dusk", { opacity: 0.85 }, 0);

        // a slow breeze running through the pleats
        gsap.set(".pleat", { rotation: -0.7 });
        gsap.to(".pleat", {
          rotation: 0.7,
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: { each: 0.22, from: "start" },
        });

        gsap.to(".fan", {
          skewX: 1.2,
          duration: 4.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        gsap.to(".fan-glow", {
          scale: 1.08,
          opacity: 0.8,
          duration: 3.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        gsap.fromTo(
          ".hem-sheen",
          { xPercent: 0 },
          {
            xPercent: 380,
            duration: 2.4,
            ease: "power2.inOut",
            stagger: { each: 0.07, from: "center" },
            repeat: -1,
            repeatDelay: 5.5,
            delay: 2.4,
          },
        );

        const fan = root.current!.querySelector<HTMLElement>(".fan")!;
        const groundX = gsap.quickTo(".hero-paisley", "x", { duration: 1.4, ease: "power3" });
        const groundY = gsap.quickTo(".hero-paisley", "y", { duration: 1.4, ease: "power3" });
        const fanX = gsap.quickTo(".fan-parallax", "x", { duration: 1.6, ease: "power3" });
        const light = { v: 48 };
        const sheenTo = gsap.quickTo(light, "v", {
          duration: 0.9,
          ease: "power3",
          onUpdate: () => fan.style.setProperty("--sheen", `${light.v}%`),
        });

        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          groundX(nx * -22);
          groundY(ny * -22);
          fanX(nx * 12);
          // silk catches the light where the cursor is
          const r = fan.getBoundingClientRect();
          const local = (e.clientX - r.left) / r.width;
          sheenTo(32 + Math.min(1, Math.max(0, local)) * 30);
        };
        window.addEventListener("pointermove", onMove);
        return () => window.removeEventListener("pointermove", onMove);
      });

      // A hand replaces the cursor over the pleats, as if feeling the fabric.
      // Mouse: follows the pointer. Touch: appears under the finger while it
      // rests on the fabric.
      mm.add("(hover: hover) and (pointer: fine), (hover: none)", () => {
        const fan = root.current!.querySelector<HTMLElement>(".fan")!;
        const hand = root.current!.querySelector<HTMLElement>(".hand-cursor")!;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const REST = -18;

        gsap.set(hand, { autoAlpha: 0, scale: 0.8, rotation: REST, transformOrigin: "43% 9%" });
        const x = gsap.quickTo(hand, "x", { duration: calm ? 0 : 0.18, ease: "power3" });
        const y = gsap.quickTo(hand, "y", { duration: calm ? 0 : 0.18, ease: "power3" });
        const tilt = gsap.quickTo(hand, "rotation", { duration: 0.6, ease: "power3" });

        // Only over the fabric itself: the pleats are clipped to their
        // trapezoids, so hit-testing ignores the empty corners of the fan box.
        let shown = false;
        const setShown = (on: boolean, e?: PointerEvent) => {
          if (on === shown) return;
          shown = on;
          fan.style.cursor = on ? "none" : "";
          if (on && e) {
            gsap.set(hand, { x: e.clientX, y: e.clientY });
            gsap.to(hand, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)", overwrite: "auto" });
          } else {
            gsap.to(hand, { autoAlpha: 0, scale: 0.8, rotation: REST, duration: 0.2, ease: "power2.in", overwrite: "auto" });
          }
        };

        let lastX = 0;
        let pressed = false;
        const move = (e: PointerEvent) => {
          const mouse = e.pointerType === "mouse";
          if (!mouse && !pressed) return;
          // touch captures the pointer, so hit-test the point under the finger
          const onFabric = mouse
            ? !!(e.target as Element).closest(".pleat")
            : touchesFabric(e);
          if (!shown && onFabric) lastX = e.clientX;
          setShown(onFabric, e);
          if (onFabric) {
            x(e.clientX);
            y(e.clientY);
            if (!calm) tilt(REST + gsap.utils.clamp(-22, 22, (e.clientX - lastX) * 1.4));
          }
          lastX = e.clientX;
        };
        const leave = () => setShown(false);
        const press = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") {
            pressed = true;
            move(e);
          }
          if (shown) gsap.fromTo(hand, { scale: 0.88 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
        };
        const lift = (e: PointerEvent) => {
          if (e.pointerType === "mouse") return;
          pressed = false;
          setShown(false);
        };

        fan.addEventListener("pointermove", move);
        fan.addEventListener("pointerleave", leave);
        fan.addEventListener("pointerdown", press);
        fan.addEventListener("pointerup", lift);
        fan.addEventListener("pointercancel", lift);
        return () => {
          fan.style.cursor = "";
          fan.removeEventListener("pointermove", move);
          fan.removeEventListener("pointerleave", leave);
          fan.removeEventListener("pointerdown", press);
          fan.removeEventListener("pointerup", lift);
          fan.removeEventListener("pointercancel", lift);
        };
      });
    },
    { scope: root },
  );

  /* anime.js: lotus, underline, petals, pleats unfolding, parting and changing */
  useLayoutEffect(() => {
    scope.current = createScope({
      root,
      mediaQueries: { reduce: "(prefers-reduced-motion: reduce)" },
    }).add((self) => {
      if (!self || self.matches.reduce) {
        self?.add("bloom", () => {});
        self?.add("swap", (apply: () => void) => apply());
        return;
      }

      const wraps = utils.$(".pleat-wrap");
      const fan = utils.$(".fan")[0] as HTMLElement;
      let busy = false;
      let current = -1;

      const bloom = (delay = 0) => {
        animate(svg.createDrawable(".lotus-anim path"), {
          draw: ["0 0", "0 1"],
          duration: 1500,
          delay: stagger(110, { start: delay }),
          ease: "inOutSine",
        });
        animate(".lotus-anim .petal-l", {
          rotate: [26, 0],
          duration: 1800,
          delay: delay + 500,
          ease: "outElastic(1, .6)",
        });
        animate(".lotus-anim .petal-r", {
          rotate: [-26, 0],
          duration: 1800,
          delay: delay + 500,
          ease: "outElastic(1, .6)",
        });
      };
      self.add("bloom", () => bloom(0));

      // Entrance: the pleats start gathered as one fold, then fan open.
      utils.set(wraps, { rotate: 0 });
      animate(wraps, {
        rotate: (_: unknown, i = 0) => baseAngle(i),
        duration: 2000,
        delay: stagger(70, { from: "center", start: 700 }),
        ease: "outElastic(1, .7)",
      });
      bloom(200);

      // a zari thread stitched under "chosen."
      animate(svg.createDrawable(".zari-underline path"), {
        draw: ["0 0", "0 1"],
        duration: 1400,
        delay: 1500,
        ease: "inOutQuart",
      });

      // petals drifting down through the hero
      utils.$(".drift").forEach((el) => {
        const fall = utils.random(13000, 22000);
        const drift = animate(el, {
          translateY: ["0vh", "112vh"],
          translateX: [0, utils.random(-90, 90)],
          rotate: [utils.random(-40, 40), utils.random(-260, 260)],
          duration: fall,
          loop: true,
          ease: "linear",
        });
        // start mid-fall so petals are already scattered, not lined up at the top
        drift.seek(utils.random(0, fall));
      });

      // Changing drape: fold into one pleat, lift away, return in the new colour.
      self.add("swap", (apply: () => void) => {
        if (busy) return false;
        busy = true;
        current = -1;
        createTimeline({ onComplete: () => (busy = false) })
          .add(wraps, {
            rotate: 0,
            duration: 520,
            ease: "inQuad",
            delay: stagger(28, { from: "last" }),
          })
          .add(".fan-stage", {
            opacity: 0,
            translateY: -26,
            scaleY: 0.94,
            duration: 360,
            ease: "inQuad",
          }, "-=220")
          .call(apply)
          .add(".fan-stage", {
            opacity: [0, 1],
            translateY: [48, 0],
            scaleY: [0.94, 1],
            duration: 900,
            ease: "outExpo",
          }, "+=80")
          .add(wraps, {
            rotate: (_: unknown, i = 0) => baseAngle(i),
            duration: 1700,
            ease: "outElastic(1, .65)",
            delay: stagger(60, { from: "center" }),
          }, "-=720");
        bloom(700);
        return true;
      });

      // Signature: a hand brushing across the pleats parts them.
      const pleatAt = (e: PointerEvent) => {
        const r = fan.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = Math.max(e.clientY - r.top, 1);
        const deg = (Math.atan2(dx, dy) * 180) / Math.PI;
        return Math.min(PLEATS - 1, Math.max(0, Math.round(MID - deg / STEP)));
      };
      // Touch captures the pointer to where the finger landed, so hit-test
      // the point under the finger rather than the event target.
      const onFabric = (e: PointerEvent) =>
        e.pointerType === "mouse"
          ? !!(e.target as Element).closest(".pleat")
          : touchesFabric(e);

      let touching = false;
      let lastTouch = 0;
      let rest: ReturnType<typeof setTimeout> | undefined;
      const partTo = (idx: number, duration = 750) => {
        current = idx;
        animate(wraps, {
          rotate: (_: unknown, i = 0) => baseAngle(i) + partAngle(i, idx),
          duration,
          ease: "outQuart",
        });
      };
      const part = (e: PointerEvent) => {
        if (busy) return;
        if (e.pointerType !== "mouse") {
          if (e.type === "pointerdown") touching = true;
          if (!touching) return;
          lastTouch = performance.now();
        }
        clearTimeout(rest);
        // part only when touching the fabric, not the empty corners beside it
        if (!onFabric(e)) {
          if (current !== -1) settle();
          return;
        }
        const idx = pleatAt(e);
        if (idx !== current) partTo(idx);
      };
      const settle = () => {
        if (busy) return;
        current = -1;
        animate(wraps, {
          rotate: (_: unknown, i = 0) => baseAngle(i),
          duration: 1300,
          delay: stagger(30, { from: "center" }),
          ease: "outBack(1.3)",
        });
      };
      // a finger lifting leaves the fold open a moment before it falls back
      const release = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        touching = false;
        clearTimeout(rest);
        rest = setTimeout(settle, 900);
      };
      const leave = (e: PointerEvent) => {
        if (e.pointerType === "mouse") settle();
      };

      // Phones have no hover, so now and then a hand seems to run across
      // the pleats on its own: an invitation to touch them.
      const touchOnly = window.matchMedia("(hover: none)").matches;
      let runTimer: ReturnType<typeof setTimeout> | undefined;
      const run = () => {
        const r = fan.getBoundingClientRect();
        const inView = r.bottom > 0 && r.top < window.innerHeight;
        const idle = performance.now() - lastTouch > 6000;
        if (!busy && !touching && current === -1 && inView && idle && !document.hidden) {
          const from = Math.random() < 0.5 ? 0 : PLEATS - 1;
          for (let k = 0; k < PLEATS; k++) {
            const idx = from === 0 ? k : PLEATS - 1 - k;
            setTimeout(() => {
              if (!busy && !touching) partTo(idx, 520);
            }, k * 130);
          }
          setTimeout(() => {
            if (!touching) settle();
          }, PLEATS * 130 + 260);
        }
        runTimer = setTimeout(run, 7000);
      };
      if (touchOnly) runTimer = setTimeout(run, 3600);

      fan.addEventListener("pointermove", part);
      fan.addEventListener("pointerdown", part);
      fan.addEventListener("pointerup", release);
      fan.addEventListener("pointercancel", release);
      fan.addEventListener("pointerleave", leave);
      return () => {
        clearTimeout(rest);
        clearTimeout(runTimer);
        fan.removeEventListener("pointermove", part);
        fan.removeEventListener("pointerdown", part);
        fan.removeEventListener("pointerup", release);
        fan.removeEventListener("pointercancel", release);
        fan.removeEventListener("pointerleave", leave);
      };
    });

    return () => scope.current?.revert();
  }, []);

  /* swipe the drape on touch screens */
  // a quick flick changes the saree; a slow drag is a hand feeling the pleats
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const onFanDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse")
      swipe.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onFanUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const quick = e.timeStamp - s.t < 320;
    if (quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      show(active + (dx < 0 ? 1 : -1), true);
    }
  };

  const fanVars = {
    "--motif": motifUrl(saree.motif),
    "--temple-tile": templeUrl(saree.border),
    "--hem": saree.border,
    "--glow": saree.glow,
  } as React.CSSProperties;

  return (
    <section
      ref={root}
      className="hero relative isolate flex min-h-svh flex-col overflow-hidden"
      aria-labelledby="hero-title"
    >
      <div
        aria-hidden
        className="hero-ground absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 72% 55%, #c81f5f 0%, #a3124b 42%, #7e0c39 78%, #5c0a2b 100%)",
        }}
      />
      <div
        aria-hidden
        className="hero-paisley absolute -inset-12 -z-10 opacity-45"
        style={{ backgroundImage: "var(--paisley)", backgroundSize: "160px 160px" }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-9" style={PAGE_BORDER} />
      <div aria-hidden className="hero-dusk pointer-events-none absolute inset-0 -z-10 bg-rani-900 opacity-0" />
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        {DRIFT.map((left, i) => (
          <svg
            key={i}
            viewBox="0 0 20 32"
            className="drift"
            style={{ left: `${left}%`, width: 10 + (i % 4) * 3 }}
          >
            <path
              d="M10 1C16 9 17 21 10 31 3 21 4 9 10 1Z"
              fill="currentColor"
              fillOpacity=".18"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>
        ))}
      </div>

      {/* hand cursor over the pleats; fingertips sit on the pointer */}
      <svg
        aria-hidden
        viewBox="0 0 48 66"
        className="hand-cursor pointer-events-none invisible fixed top-0 left-0 z-50 -ml-[21px] -mt-[6px] w-12 drop-shadow-[0_6px_10px_rgb(30_0_12/0.45)]"
      >
        <path
          d="M17 64C16 56 12 50 10 44L4.6 35.2c-1.1-1.9.9-3.6 2.6-2.3L13 38.5 14 12.4c.1-2.4 3.4-2.4 3.4 0l.2 18.6L19 7.6c.2-2.4 3.5-2.3 3.4.1L21.8 31l2.4-20.2c.3-2.3 3.5-2.1 3.3.3L26.2 32l2.8-14.4c.5-2.3 3.5-1.8 3.2.6L30.6 37c.6 9-.6 18-1.6 27"
          fill="rgb(58 6 25 / 0.4)"
          stroke="var(--color-zari-400)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M16.5 60Q23 62.5 29.4 60M16 56.6Q23 59 29.8 56.6" fill="none" stroke="var(--color-zari-400)" strokeWidth="1.3" strokeLinecap="round" />
      </svg>

      <header className="hero-nav relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-6 sm:px-10 lg:px-16 lg:pt-8">
        <Link href="/" className="flex items-end gap-3" aria-label="Negizh, home">
          <Image
            src="/brand/negizh-mark.png"
            alt=""
            width={120}
            height={272}
            priority
            className="h-16 w-auto sm:h-20"
          />
          <Image
            src="/brand/negizh-wordmark.png"
            alt=""
            width={462}
            height={118}
            priority
            className="mb-1.5 h-7 w-auto sm:h-9"
          />
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-6 font-wordmark text-[0.95rem] tracking-[0.08em] sm:gap-10">
            <li>
              <a
                href="#story"
                className="py-2 text-silk transition-colors duration-200 hover:text-zari-400"
              >
                Our story
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 px-6 sm:px-10 lg:grid-cols-12 lg:gap-8 lg:px-16">
        <div className="hero-copy relative z-10 self-center pt-14 pb-10 lg:col-span-5 lg:py-16">
          <h1
            id="hero-title"
            className="font-display text-[clamp(3rem,6.2vw,5.75rem)] leading-[1.04] tracking-[-0.015em] text-silk"
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="line-inner block">Few sarees.</span>
            </span>
            <span className="block overflow-hidden pb-[0.2em]">
              <span className="line-inner block">
                Each one{" "}
                <span className="relative inline-block text-zari-400">
                  chosen.
                  <svg
                    aria-hidden
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    className="zari-underline absolute -bottom-[0.1em] left-0 h-[0.16em] w-[92%]"
                  >
                    <path
                      d="M3 9C38 3 70 12 104 7s62-5 93 1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </span>
              </span>
            </span>
          </h1>

          <p className="hero-fade mt-7 max-w-[36ch] text-lg leading-[1.65] text-silk-muted sm:text-xl">
            Silks, handlooms and occasion sarees, picked one at a time. If I
            wouldn&rsquo;t drape it myself, it isn&rsquo;t here.
          </p>

          <div className="hero-fade mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a
              href="#story"
              className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-zari-400 px-7 text-[1.05rem] font-medium text-rani-950 shadow-[0_14px_30px_-12px_rgb(30_0_12/0.8)] transition-[background-color,transform] duration-200 hover:bg-zari-300 active:translate-y-px"
            >
              Why so few?
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-y-0.5"
              >
                <path
                  d="M10 3v13M4.5 10.5 10 16l5.5-5.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          <p className="hero-fade mt-14 flex items-baseline gap-3 text-[0.95rem] text-silk-muted">
            <span lang="ta" className="text-xl text-zari-400">
              {"நெகிழ்"}
            </span>
            <span>to soften, to be moved</span>
          </p>
        </div>

        <div className="drape-row relative flex flex-col lg:col-span-7 lg:flex-row">
          <div className="relative flex w-full flex-col items-center lg:flex-1 lg:pt-4">
            <button
              type="button"
              onClick={() => scope.current?.methods.bloom()}
              aria-label="Bloom the lotus again"
              className="relative z-10 -mb-px h-[clamp(100px,20svh,180px)] shrink-0 cursor-pointer rounded-full text-zari-400 transition-transform duration-300 ease-out-expo hover:scale-[1.04]"
            >
              <Lotus className="lotus-anim h-full w-auto" withStem />
            </button>

            <div
              aria-hidden
              className="fan-parallax relative h-[50svh] min-h-[340px] w-full lg:h-auto lg:min-h-0 lg:flex-1"
              style={fanVars}
            >
              <div className="fan-glow" />
              <div className="fan-stage absolute inset-0" style={{ transformOrigin: "50% 0%" }}>
                <div
                  className="fan absolute inset-0 touch-pan-y"
                  onPointerEnter={() => setHoverFan(true)}
                  onPointerLeave={() => setHoverFan(false)}
                  onPointerDown={onFanDown}
                  onPointerUp={onFanUp}
                >
                  {SHADE.map((shade, i) => (
                    <div
                      key={i}
                      className="pleat-wrap"
                      style={{ "--a": `${baseAngle(i)}deg`, zIndex: i } as React.CSSProperties}
                    >
                      <div
                        className="pleat"
                        style={{ "--tone": saree.tones[shade] } as React.CSSProperties}
                      >
                        <div className="pleat-hem">
                          <div className="hem-sheen" />
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* waistband where the pleats are gathered and tucked */}
                  <svg
                    viewBox="0 0 100 30"
                    className="absolute top-0 left-1/2 z-20 w-[17%] min-w-16 -translate-x-1/2 -translate-y-[45%] overflow-visible"
                  >
                    <path
                      d="M2 7Q50-1 98 7L95 22Q50 31 5 22Z"
                      fill="var(--hem)"
                      stroke="var(--color-zari-400)"
                      strokeWidth="1.2"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d="M5 12Q50 5 95 12"
                      fill="none"
                      stroke="var(--color-zari-500)"
                      strokeWidth="0.8"
                      vectorEffect="non-scaling-stroke"
                    />
                    {[18, 34, 50, 66, 82].map((x) => (
                      <circle key={x} cx={x} cy={x === 50 ? 17.5 : 17 - Math.abs(50 - x) * 0.02} r="1.4" fill="var(--color-zari-400)" />
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* colour slider */}
          <div
            className="saree-picker relative z-10 pt-8 pb-14 lg:w-56 lg:shrink-0 lg:self-center lg:pt-0 lg:pb-0 xl:w-60"
            role="group"
            aria-roledescription="carousel"
            aria-label="Saree colours"
            onPointerEnter={() => setHoverPicker(true)}
            onPointerLeave={() => setHoverPicker(false)}
            onFocus={() => setHoverPicker(true)}
            onBlur={() => setHoverPicker(false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") show(active + 1, true);
              if (e.key === "ArrowLeft") show(active - 1, true);
            }}
          >
            <p className="text-sm text-silk-muted tabular-nums">
              {active + 1} of {SAREES.length}
            </p>
            <div className="mt-2 overflow-hidden">
              <p key={active} className="rise font-display text-[2rem] leading-tight text-silk">
                {saree.name}
              </p>
            </div>
            <div className="overflow-hidden">
              <p key={active} className="rise text-[0.95rem] text-silk-muted [animation-delay:80ms]">
                {saree.note}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-1">
              {SAREES.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => show(i, true)}
                  aria-label={`Show the ${s.name.toLowerCase()} saree`}
                  aria-pressed={i === active}
                  className="group grid size-11 cursor-pointer place-items-center rounded-full"
                >
                  <span
                    className={`swatch block size-7 rounded-full ring-offset-2 ring-offset-rani-800 transition-[box-shadow,transform] duration-300 ease-out-expo group-hover:scale-110 ${
                      i === active ? "ring-2 ring-zari-400" : "ring-1 ring-silk/30"
                    }`}
                    style={{ "--sw-body": s.tones[1], "--sw-border": s.border } as React.CSSProperties}
                  />
                </button>
              ))}
            </div>

            <div className="mt-3 h-px w-full max-w-[11.5rem] bg-silk/15">
              <div
                key={active}
                className="slide-progress h-px bg-zari-400"
                style={{ animationPlayState: paused ? "paused" : "running" }}
                onAnimationEnd={() => show(active + 1, false)}
              />
            </div>

            <div className="mt-5 flex items-center gap-2">
              {[
                { dir: -1, label: "Previous saree", d: "M12.5 4.5 7 10l5.5 5.5" },
                { dir: 1, label: "Next saree", d: "M7.5 4.5 13 10l-5.5 5.5" },
              ].map((b) => (
                <button
                  key={b.dir}
                  type="button"
                  onClick={() => show(active + b.dir, true)}
                  aria-label={b.label}
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-zari-500/45 text-zari-400 transition-colors duration-200 hover:border-zari-400 hover:bg-zari-400 hover:text-rani-950"
                >
                  <svg aria-hidden viewBox="0 0 20 20" className="size-4">
                    <path
                      d={b.d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>

            <p className="mt-6 hidden max-w-[13rem] text-sm leading-snug text-silk-muted lg:block">
              Or run your hand through the pleats.
            </p>
            <p className="sr-only" aria-live="polite">
              {announce}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
