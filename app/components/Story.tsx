"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { Lotus } from "./Lotus";
import { SAREES, motifUrl, templeUrl } from "./sarees";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

/* A packed saree rack: many found, few kept. Illustrative colours;
   the four kept are the hero's drapes. */
const OTHERS: [string, string][] = [
  ["#7a1f5c", "#e0a526"], ["#1f3f8a", "#d82a68"], ["#e2672a", "#5c0a2b"],
  ["#2f6b4f", "#c99a35"], ["#efe3c8", "#a3124b"], ["#5b2a86", "#ebc35a"],
  ["#0f766e", "#e0a526"], ["#9d174d", "#1e3a8a"], ["#ca8a04", "#7f1d1d"],
  ["#475569", "#e11d48"], ["#1e293b", "#ebc35a"], ["#f472b6", "#14532d"],
];
const KEPT_AT = [2, 6, 9, 13]; // where the four kept sarees hang on the rack
const RACK = (() => {
  const out: { body: string; border: string; kept: boolean; name?: string }[] = [];
  let o = 0;
  let k = 0;
  for (let i = 0; i < 16; i++) {
    if (KEPT_AT.includes(i)) {
      const s = SAREES[k++];
      out.push({ body: s.tones[1], border: s.border, kept: true, name: s.name });
    } else {
      const [body, border] = OTHERS[o++];
      out.push({ body, border, kept: false });
    }
  }
  return out;
})();

const STEPS = [
  "Every saree here is one I’ve found, held and chosen.",
  "I keep a piece only if I’d drape it myself and not want to take it off.",
  "Some take weeks to find. Most don’t make it.",
  "No racks filled for the sake of it. Just the right ones.",
];

/* Found, held, chosen: a lotus from bud to bloom. */
const STAGES = [
  {
    word: "Found",
    text: "Each piece starts as a search. Some take weeks to turn up, and most of what I see, I leave where it is.",
    art: (
      <svg viewBox="0 0 120 150" className="lotus h-full w-auto">
        <path d="M60 34c12 14 12 34 0 46-12-12-12-32 0-46Z" />
        <path d="M60 44c4 10 4 22 0 32" />
        <path d="M60 80c-8-3-14-9-16-17M60 80c8-3 14-9 16-17" />
        <path d="M60 80c0 22-3 44 0 70" />
        <path d="M59 120c-13-10-29-8-37 2 12 8 28 8 37-2Z" />
      </svg>
    ),
  },
  {
    word: "Held",
    text: "I drape it, feel its weight, look at the border in daylight. If it doesn’t make me want to keep it on, it goes back.",
    art: (
      <svg viewBox="0 0 120 150" className="lotus h-full w-auto">
        <path d="M60 22c11 16 12 36 0 54-12-18-11-38 0-54Z" />
        <path d="M60 74c-12-8-18-22-16-38 9 8 15 22 16 38Z" />
        <path d="M60 74c12-8 18-22 16-38-9 8-15 22-16 38Z" />
        <path d="M60 34v30" />
        <path d="M40 78c11 6 29 6 40 0-6 8-34 8-40 0Z" />
        <path d="M60 84c-1 22 2 42 0 66" />
        <path d="M61 124c13-10 29-8 37 2-12 8-28 8-37-2Z" />
      </svg>
    ),
  },
  {
    word: "Chosen",
    text: "Only then does it join the collection, a few at a time. Something you’ll want to wear, not just own.",
    art: <Lotus className="h-full w-auto" withStem />,
  },
];

export default function Story() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const journey = root.current!.querySelector<HTMLElement>(".journey")!;
      const threadSvg = journey.querySelector<SVGSVGElement>(".journey-svg")!;
      const thread = journey.querySelector<SVGPathElement>(".journey-thread")!;
      const offsetIn = (el: HTMLElement) => {
        let x = 0;
        let y = 0;
        let n: HTMLElement | null = el;
        while (n && n !== journey) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };
      const centre = (el: HTMLElement) => {
        const o = offsetIn(el);
        return { x: o.x + o.w / 2, y: o.y + o.h / 2 };
      };
      const buildThread = () => {
        const meds = gsap.utils.toArray<HTMLElement>(".medallion", journey);
        if (!meds.length) return;
        threadSvg.setAttribute("viewBox", `0 0 ${journey.offsetWidth} ${journey.offsetHeight}`);
        const pts = meds.map(centre);
        let d = `M${pts[0].x} ${pts[0].y}`;

        if (window.matchMedia("(min-width: 1024px)").matches) {
          // side by side: the thread swings from medallion to medallion
          for (let k = 1; k < pts.length; k++) {
            const a = pts[k - 1];
            const b = pts[k];
            const dy = (b.y - a.y) * 0.55;
            d += ` C${a.x} ${a.y + dy} ${b.x} ${b.y - dy} ${b.x} ${b.y}`;
          }
        } else {
          // stacked: leave each medallion, run down the margin beside the
          // words like a selvedge stitch, then turn into the next medallion
          const copies = gsap.utils.toArray<HTMLElement>(".stage-copy", journey).map(offsetIn);
          const r = meds[0].offsetWidth / 2;
          pts.forEach((m, k) => {
            const cp = copies[k];
            const gx = cp.x + 4;
            const top = cp.y + 8;
            const bottom = cp.y + cp.h;
            const out = m.y + r * 0.86;
            d += ` L${m.x} ${out} C${m.x} ${top - 10} ${gx} ${out + 6} ${gx} ${top} L${gx} ${bottom}`;
            const next = pts[k + 1];
            if (next) {
              const into = next.y - r * 0.86;
              d += ` C${gx} ${bottom + 70} ${next.x} ${into - 50} ${next.x} ${into} L${next.x} ${next.y}`;
            }
          });
        }
        thread.setAttribute("d", d);
      };
      buildThread();
      ScrollTrigger.addEventListener("refreshInit", buildThread);
      window.addEventListener("resize", buildThread);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scene = root.current!.querySelector<HTMLElement>(".story-pin")!;
        scene.setAttribute("data-motion", "");

        /* Entry: the title rises line by line, the rack fills. */
        const title = SplitText.create(".story-title", { type: "lines", mask: "lines", autoSplit: true });
        gsap.from(title.lines, {
          yPercent: 110,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: scene, start: "top 70%", toggleActions: "play none none reverse" },
        });
        gsap.from(".story-step-first", {
          autoAlpha: 0,
          y: 24,
          duration: 1.2,
          ease: "expo.out",
          delay: 0.25,
          scrollTrigger: { trigger: scene, start: "top 70%", toggleActions: "play none none reverse" },
        });
        const rack = scene.querySelector<HTMLElement>(".rack")!;
        gsap.from(".rack-rod", {
          scaleX: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: scene, start: "top 95%", end: "top 40%", scrub: 0.6 },
        });
        gsap.from(".hang", {
          y: -40,
          autoAlpha: 0,
          rotation: () => gsap.utils.random(-14, 14),
          ease: "power2.out",
          stagger: { each: 0.04, from: "random" },
          scrollTrigger: { trigger: scene, start: "top 90%", end: "top 15%", scrub: 0.6 },
        });

        // each saree sways a little on its hanger
        gsap.set(".hang-sway", { rotation: -1.4 });
        gsap.to(".hang-sway", {
          rotation: 1.4,
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: { each: 0.18, from: "random" },
        });

        /* Pinned: a packed rack empties until four remain. */
        const steps = gsap.utils.toArray<HTMLElement>(".story-step");
        const others = gsap.utils.toArray<HTMLElement>(".hang:not([data-kept]) .hang-move");
        gsap.set(steps.slice(1), { autoAlpha: 0, y: 26 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        const nextStep = (from: number, to: number, at: number) =>
          tl
            .to(steps[from], { autoAlpha: 0, y: -26, duration: 0.45 }, at)
            .to(steps[to], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.3);

        tl.to(others, {
          filter: "saturate(0.3) brightness(0.55)",
          duration: 1,
          stagger: { each: 0.03, from: "random" },
        }, 0.3);
        nextStep(0, 1, 0.5);
        // lifted off the rod, one by one
        tl.to(others, {
          y: -140,
          rotation: "random(-10, 10)",
          autoAlpha: 0,
          duration: 1.2,
          ease: "power2.in",
          stagger: { each: 0.05, from: "random" },
        }, 1.8);
        nextStep(1, 2, 2.1);
        // the four that stay spread out along the rod, with room to breathe
        tl.to(".hang[data-kept] .hang-move", {
          x: (i: number, el: Element) => {
            const hang = el.parentElement as HTMLElement;
            return (rack.clientWidth * (i + 0.5)) / 4 - (hang.offsetLeft + hang.offsetWidth / 2);
          },
          scale: 1.08,
          duration: 1.3,
          ease: "power3.inOut",
        }, 3.3)
          .to(".hang[data-kept] .hang-name", { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 4.1);
        nextStep(2, 3, 3.6);
        tl.to({}, { duration: 0.8 });

        /* Ground drifts slower than the page. */
        gsap.fromTo(
          ".story-paisley",
          { yPercent: 0 },
          {
            yPercent: -18,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        /* Found, held, chosen */
        gsap.fromTo(
          ".journey-thread",
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: "none",
            scrollTrigger: { trigger: ".journey", start: "top 65%", end: "bottom 70%", scrub: 0.6, invalidateOnRefresh: true },
          },
        );
        gsap.to(".med-dots", { rotation: 360, svgOrigin: "100 100", duration: 120, repeat: -1, ease: "none" });
        gsap.to(".med-petals", { rotation: -360, svgOrigin: "100 100", duration: 160, repeat: -1, ease: "none" });

        gsap.utils.toArray<HTMLElement>(".stage").forEach((row, i) => {
          const span = { trigger: row, start: "top bottom", end: "bottom top", scrub: true };
          const draw = { trigger: row, start: "top 85%", end: "center 55%", scrub: 0.5 };
          const enter = { trigger: row, start: "top 72%", toggleActions: "play none none reverse" };
          const q = gsap.utils.selector(row);

          // depth: medallion, words and the ghost word all travel at different speeds
          gsap.fromTo(q(".stage-art"), { yPercent: 14 }, { yPercent: -14, ease: "none", scrollTrigger: span });
          gsap.fromTo(q(".stage-copy"), { yPercent: 10 }, { yPercent: -6, ease: "none", scrollTrigger: span });
          gsap.fromTo(
            q(".stage-ghost"),
            { xPercent: i % 2 ? -12 : 12 },
            { xPercent: i % 2 ? 12 : -12, ease: "none", scrollTrigger: span },
          );

          // the medallion is drawn in, then the lotus inside it
          gsap.from(q(".med-glow"), { scale: 0.3, autoAlpha: 0, ease: "none", scrollTrigger: draw });
          gsap.from(q(".med-dots"), { autoAlpha: 0, ease: "none", scrollTrigger: draw });
          gsap.from(q(".med-ring, .med-petals path, .lotus path"), {
            drawSVG: 0,
            ease: "none",
            stagger: 0.04,
            scrollTrigger: draw,
          });

          // the word rises letter by letter, a zari rule runs out, the line follows
          const word = SplitText.create(q(".stage-word"), { type: "chars" });
          gsap.from(word.chars, {
            yPercent: 70,
            rotation: 6,
            autoAlpha: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.045,
            scrollTrigger: enter,
          });
          gsap.from(q(".stage-rule"), {
            scaleX: 0,
            transformOrigin: "0% 50%",
            duration: 1.2,
            ease: "expo.out",
            delay: 0.25,
            scrollTrigger: enter,
          });
          gsap.from(q(".stage-text"), {
            autoAlpha: 0,
            y: 26,
            duration: 1.1,
            ease: "expo.out",
            delay: 0.35,
            scrollTrigger: enter,
          });
        });


        /* Closing: the promise fills in word by word as it scrolls up. */
        const quote = SplitText.create(".closing-quote", { type: "words", autoSplit: true });
        gsap.fromTo(
          quote.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: ".closing", start: "top 75%", end: "center 50%", scrub: true },
          },
        );
        gsap.from(".closing-lotus path", {
          drawSVG: 0,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: ".closing", start: "top 90%", end: "top 40%", scrub: 0.5 },
        });

        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => scene.removeAttribute("data-motion");
      });
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", buildThread);
        window.removeEventListener("resize", buildThread);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="story-ground relative isolate overflow-hidden">
      <div
        aria-hidden
        className="story-paisley absolute inset-x-0 -top-10 -bottom-[30%] -z-10 opacity-30"
        style={{ backgroundImage: motifUrl("#d82a68"), backgroundSize: "160px 160px" }}
      />

      {/* 1. The rack */}
      <section
        id="story"
        aria-labelledby="story-title"
        className="story-pin relative flex min-h-svh items-center"
      >
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-6 py-10 sm:gap-12 sm:px-10 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:px-16">
          <div className="relative z-10 lg:col-span-5">
            <h2
              id="story-title"
              className="story-title font-display text-[clamp(2.2rem,5.2vw,4.75rem)] leading-[1.06] text-silk"
            >
              A small collection, <span className="text-zari-400">on purpose.</span>
            </h2>
            <div className="story-steps mt-6 grid max-w-[30ch] gap-4 text-lg leading-[1.55] sm:mt-8 text-silk-muted sm:text-2xl">
              {STEPS.map((s, i) => (
                <p key={i} className={`story-step ${i === 0 ? "story-step-first" : ""}`}>
                  {s}
                </p>
              ))}
            </div>
          </div>

          <div aria-hidden className="lg:col-span-7">
            <div className="rack relative mx-auto h-[clamp(300px,52vh,540px)] w-full max-w-[21rem] sm:max-w-[38rem]">
              <div className="rack-rod" />
              {RACK.map((s, i) => (
                <div
                  key={i}
                  className="hang"
                  data-kept={s.kept || undefined}
                  style={{ "--i": i, zIndex: s.kept ? 30 + i : i } as React.CSSProperties}
                >
                  <div className="hang-move">
                    <div className="hang-sway">
                      <svg viewBox="0 0 40 22" className="hanger">
                        <path d="M20 13V6.5C20 2.5 25.5 2 25.5 6" />
                        <path d="M2.5 21 20 13l17.5 8" />
                      </svg>
                      <div
                        className="cloth"
                        style={{ "--b": s.body, "--br": s.border, "--temple-tile": templeUrl(s.border) } as React.CSSProperties}
                      >
                        <span className="pallu" />
                      </div>
                      <span className="tassels" />
                    </div>
                    {s.name && <span className="hang-name">{s.name}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Found, held, chosen: a zari thread stitched through three medallions */}
      <section
        aria-label="How a saree is chosen"
        className="journey relative mx-auto max-w-[1440px] space-y-32 px-6 py-28 sm:px-10 lg:space-y-52 lg:px-16 lg:py-44"
      >
        <svg aria-hidden className="journey-svg pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path className="journey-thread" />
        </svg>

        {STAGES.map((st, i) => (
          <article
            key={st.word}
            className="stage relative isolate grid items-center gap-12 lg:grid-cols-12 lg:gap-8"
          >
            <span aria-hidden className="stage-ghost ghost-text">
              {st.word}
            </span>

            <div
              aria-hidden
              className={`stage-art relative flex justify-center lg:col-span-5 ${
                i % 2 ? "lg:order-2 lg:col-start-8" : ""
              }`}
            >
              <div className="medallion relative aspect-square w-[clamp(230px,27vw,370px)]">
                <div className="med-glow absolute -inset-[18%] rounded-full" />
                <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible">
                  <circle cx="100" cy="100" r="84" className="med-disc" />
                  <circle cx="100" cy="100" r="84" className="med-ring" />
                  <circle cx="100" cy="100" r="72" className="med-ring med-ring-fine" />
                  <g className="med-dots">
                    <circle cx="100" cy="100" r="78" />
                  </g>
                  <g className="med-petals">
                    {Array.from({ length: 12 }, (_, k) => (
                      <path
                        key={k}
                        d="M100 1c5 5 5 11 0 14.5-5-3.5-5-9.5 0-14.5Z"
                        transform={`rotate(${k * 30} 100 100)`}
                      />
                    ))}
                  </g>
                </svg>
                <div className="absolute inset-[19%] flex items-center justify-center text-zari-400">
                  {st.art}
                </div>
              </div>
            </div>

            <div className={`stage-copy relative pl-7 lg:col-span-6 lg:pl-0 ${i % 2 ? "lg:order-1 lg:col-start-2" : "lg:col-start-7"}`}>
              <h3 className="stage-word font-display text-[clamp(4rem,9vw,6rem)] leading-none text-silk">
                {st.word}
              </h3>
              <span aria-hidden className="stage-rule mt-7 block h-px w-28 bg-zari-500/80" />
              <p className="stage-text mt-7 max-w-[40ch] text-lg leading-[1.7] text-silk-muted sm:text-xl">
                {st.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* 3. The promise */}
      <section className="closing px-6 pt-16 pb-12 text-center sm:px-10 lg:px-16">
        <div aria-hidden className="closing-lotus mx-auto h-28 w-fit text-zari-400">
          <Lotus className="h-full w-auto" withStem />
        </div>
        <blockquote className="closing-quote mx-auto mt-10 max-w-[19ch] font-display text-[clamp(2.4rem,5.4vw,5rem)] leading-[1.12] text-silk">
          If I wouldn&rsquo;t drape it myself, it isn&rsquo;t here.
        </blockquote>
        <p className="mx-auto mt-10 max-w-[42ch] text-lg leading-[1.7] text-silk-muted sm:text-xl">
          Just the right ones, for a version of you that feels a little more
          yourself.
        </p>

        <footer className="mx-auto mt-32 flex max-w-[1440px] flex-col items-center gap-4 border-t border-zari-500/20 pt-10 text-sm text-silk-muted sm:flex-row sm:justify-between">
          <span className="flex items-center gap-3 text-zari-400">
            <Lotus className="h-7 w-auto" />
            <span className="font-wordmark text-lg tracking-[0.16em]">NEGIZH</span>
          </span>
          <span lang="ta" className="text-base text-zari-400">
            {"நெகிழ்"}
          </span>
          <span>&copy; 2026 Negizh</span>
        </footer>
      </section>
    </div>
  );
}
