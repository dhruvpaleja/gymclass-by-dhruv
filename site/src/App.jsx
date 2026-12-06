import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1];
const REPO = "https://github.com/dhruvpaleja/gymclass-by-dhruv";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// their own rotating words, from play.gymclass.com
const WORDS = ["Discord’s", "homeroom’s", "bus ride’s", "crush’s", "carpool’s"];

const CLIPS = [
  ["credence-quarter", "Credence"], ["kart-pack", "Kart"], ["drawback-cat", "Drawing"], ["stack-checkpoint", "Stack"],
  ["tumble-sweeper", "Tumble"], ["football-catch", "Football, VR"], ["basketball-social", "Basketball, VR"], ["baseball-contact", "Baseball, VR"],
  ["boxing-knockdown", "Boxing, VR"], ["beat-hero-hits", "Rhythm, VR"], ["garden-harvest", "Garden, VR"], ["gorilla-treetops", "Treetops, VR"],
];
const SHOTS = [
  ["1-credence", "How sure are you? Bet on it."], ["2-kart", "Race your whole class."], ["3-drawback", "Your mission: draw a cat."],
  ["4-stack", "Stack it to the sky."], ["5-tumble", "Dodge the sweeper."], ["6-football", "Same friends, now in VR."],
];

/* ---------- motion helpers ---------- */
function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#") return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -72 }); }
    };
    document.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 20, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, delay, ease }} {...rest}>
      {children}
    </M>
  );
}

const B = "inline-flex items-center justify-center whitespace-nowrap rounded-[14px] font-bold transition duration-300 active:scale-[.97]";
const SZ = "h-[52px] px-6 text-[16px]";
const FILL = "bg-blue text-white shadow-[0_10px_24px_-10px_rgba(25,96,201,.8)] hover:-translate-y-0.5 hover:bg-[#1453b0]";
const LINE = "border border-line bg-white text-ink hover:-translate-y-0.5 hover:border-blue/40";

/* ---------- nav ---------- */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
      className={`fixed inset-x-0 top-7 z-50 transition-colors duration-300 ${scrolled ? "bg-bg/80 shadow-[0_1px_0_#e3e6ec] backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-display text-[22px] font-extrabold tracking-[-0.03em]">
          <img src="touch.png" alt="" width="36" height="36" className="h-9 w-9 rounded-[10px]" />Gym Class
        </a>
        <nav className="ml-auto hidden items-center gap-7 text-[15px] font-semibold text-mu md:flex">
          <a href="#gap" className="transition hover:text-ink">The gap</a>
          <a href="#listing" className="transition hover:text-ink">New listing</a>
          <a href="#files" className="transition hover:text-ink">Files</a>
        </nav>
        <a href="#files" className={`${B} ml-auto h-10 px-4 text-[14px] md:ml-0 ${FILL}`}>Get the files</a>
      </div>
    </motion.header>
  );
}

/* ---------- hero ---------- */
function RotatingWord({ word }) {
  return (
    <span className="relative inline-block overflow-hidden rounded-[0.22em] bg-pale px-[0.16em] align-top text-blue">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "100%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.01, ease: "easeIn" } } }}
              transition={{ duration: 0.5, delay: k * 0.025, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Device({ children, className = "" }) {
  return (
    <div className={`rounded-[34px] bg-[#0d0f14] p-[9px] shadow-[0_40px_80px_-30px_rgba(16,40,90,.55),inset_0_0_0_2px_#2a2f3a] ${className}`}>
      <div className="relative overflow-hidden rounded-[26px] bg-black">{children}</div>
    </div>
  );
}

function ClipPlayer() {
  const [i, setI] = useState(0);
  const v = useRef(null);
  const [name, id] = [CLIPS[i][1], CLIPS[i][0]];
  useEffect(() => { const el = v.current; if (el) { el.load(); el.play().catch(() => {}); } }, [i]);
  return (
    <div className="relative">
      <Device className="w-full -rotate-[2.5deg]">
        <video ref={v} key={id} src={`c/${id}.mp4`} poster={`c/${id}.jpg`} autoPlay muted playsInline
          onEnded={(e) => { const el = e.currentTarget; if ((el.dataset.n = (+el.dataset.n || 0) + 1) < 2) { el.currentTime = 0; el.play(); } else setI((x) => (x + 1) % CLIPS.length); }}
          aria-label={`Gym Class gameplay: ${name}`} className="block aspect-[16/10] w-full object-cover" />
      </Device>
      <div className="absolute -bottom-5 left-6 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-bold shadow-[0_12px_30px_-12px_rgba(16,40,90,.45)]">
        <span className="h-2 w-2 rounded-full bg-[#e5484d]" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>{name}</motion.span>
        </AnimatePresence>
        <span className="font-medium text-mu">from play.gymclass.com</span>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setW((x) => (x + 1) % WORDS.length), 2400); return () => clearInterval(t); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const py = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const pr = useTransform(scrollYProgress, [0, 1], [0, 4]);
  const line = { hidden: { opacity: 0, y: 36, filter: "blur(10px)" }, show: (k) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, delay: 0.15 + k * 0.12, ease } }) };
  return (
    <section ref={ref} id="top" className="relative overflow-hidden pt-[108px] sm:pt-[128px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(25,96,201,.11)_1.5px,transparent_1.6px)] [background-size:26px_26px] [mask-image:linear-gradient(#000,transparent_75%)]" />
      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 px-5 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pb-28">
        <div>
          <h1 className="font-display text-[clamp(38px,5.3vw,76px)] font-black leading-[.98] tracking-[-0.05em]">
            <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block whitespace-nowrap">Your <RotatingWord word={WORDS[w]} /></motion.span>
            <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block whitespace-nowrap">next favorite game</motion.span>
          </h1>
          <motion.p custom={2} variants={line} initial="hidden" animate="show" className="mt-4 max-w-[560px] font-display text-[clamp(24px,2.6vw,34px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-mu">
            is one tap from a page that says &ldquo;no gameplay.&rdquo;
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.55, ease }} className="mt-6 max-w-[540px] text-[17px] leading-[1.6] text-mu">
            The Mobile app button on play.gymclass.com sends iPhones to Gym Class VR: Companion App, and that listing says the app doesn&rsquo;t include gameplay. Here is the page it should open: six screenshots and a preview video cut from your own clips, with the copy.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#listing" className={`${B} ${SZ} ${FILL}`}>See the new listing</a>
            <a href="#files" className={`${B} ${SZ} ${LINE}`}>Download the files</a>
          </motion.div>
        </div>
        <motion.div style={{ y: py, rotate: pr }} initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.3, ease }}>
          <ClipPlayer />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- marquee: their 12 clips, hover to play ---------- */
function Tile({ id, name, hidden }) {
  const v = useRef(null);
  return (
    <figure className="group w-[230px] shrink-0 sm:w-[280px]" aria-hidden={hidden}
      onMouseEnter={() => { const el = v.current; if (el) { if (!el.src) el.src = `c/${id}.mp4`; el.play().catch(() => {}); } }}
      onMouseLeave={() => v.current?.pause()}>
      <div className="relative overflow-hidden rounded-[18px] bg-white shadow-[0_14px_30px_-18px_rgba(16,40,90,.5)] transition duration-500 group-hover:-translate-y-1.5">
        <img src={`c/${id}.jpg`} alt={hidden ? "" : `Gym Class gameplay: ${name}`} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
        <video ref={v} muted loop playsInline className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-300 group-hover:opacity-100" />
      </div>
      <figcaption className="mt-3 text-[14px] font-bold">{name}</figcaption>
    </figure>
  );
}
function Marquee() {
  const row = [...CLIPS, ...CLIPS];
  return (
    <section aria-label="Gym Class gameplay clips" className="relative overflow-hidden py-6">
      <div className="flex w-max gap-5 [animation:ticker_80s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map(([id, name], k) => <Tile key={k} id={id} name={name} hidden={k >= CLIPS.length} />)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-bg sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg sm:w-28" />
      <p className="mx-auto mt-6 max-w-[1240px] px-5 text-[14px] text-mu sm:px-8">All twelve clips are the ones play.gymclass.com already ships. Hover one to play it.</p>
    </section>
  );
}

/* ---------- the gap: a real sequence ---------- */
function Gap() {
  return (
    <section id="gap" className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal as="h2" className="max-w-[820px] font-display text-[clamp(36px,5vw,68px)] font-black leading-[1] tracking-[-0.05em]">One tap from your homepage to &ldquo;no gameplay.&rdquo;</Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        <Reveal className="rounded-[24px] bg-white p-6 shadow-[0_1px_0_#e3e6ec]">
          <span className="font-display text-[44px] font-black leading-none text-blue">1</span>
          <p className="mt-3 text-[17px] font-bold">A player taps Mobile app on play.gymclass.com.</p>
          <img src="gap-button.png" alt="The Mobile app, iOS and Android button on play.gymclass.com" className="mt-5 w-full rounded-[14px] bg-sky p-2" />
        </Reveal>
        <Reveal delay={0.08} className="rounded-[24px] bg-white p-6 shadow-[0_1px_0_#e3e6ec]">
          <span className="font-display text-[44px] font-black leading-none text-blue">2</span>
          <p className="mt-3 text-[17px] font-bold">On an iPhone, the button opens the App Store.</p>
          <div className="mt-5 rounded-[14px] bg-bg p-4 font-mono text-[13px] leading-[1.6] text-mu">
            <span className="block text-ink">apps.apple.com/app/<b className="text-blue">id6459104919</b></span>
            <span className="block">the link in play.gymclass.com&rsquo;s own code</span>
          </div>
        </Reveal>
        <Reveal delay={0.16} className="rounded-[24px] bg-white p-6 shadow-[0_1px_0_#e3e6ec]">
          <span className="font-display text-[44px] font-black leading-none text-blue">3</span>
          <p className="mt-3 text-[17px] font-bold">And lands on the companion app.</p>
          <div className="mt-5 flex items-center gap-3">
            <img src="store/appicon.jpg" alt="" className="h-14 w-14 rounded-[13px]" />
            <span><span className="block text-[15px] font-bold">Gym Class VR: Companion App</span><span className="block text-[13px] text-mu">4.7 &#9733; &middot; 1.8K ratings</span></span>
          </div>
          <blockquote className="mt-4 rounded-[14px] bg-[#fff1f1] p-4 text-[15px] font-semibold leading-[1.45] text-[#b42318]">&ldquo;Note: The companion app doesn&rsquo;t include gameplay functionality.&rdquo;</blockquote>
        </Reveal>
      </div>
      <Reveal delay={0.1} as="p" className="mt-6 text-[14px] text-mu">Checked 6 Dec 2026 on play.gymclass.com and the US App Store.</Reveal>
    </section>
  );
}

/* ---------- the wow: toggle the listing ---------- */
const DESC = {
  before: "Gym Class VR Companion: Connect, Create, & Control. Enhance your Gym Class VR experience with our companion app…",
  after: "Gym Class is where your group plays. Credence, kart racing, drawing missions, Stack and Tumble with your friends, and basketball, baseball and football on Meta Quest.",
};
function Listing() {
  const [mode, setMode] = useState("after");
  const a = mode === "after";
  const NOTES = a
    ? [["Name and subtitle", "Gym Class: Play with Friends. “Your crew’s next favorite game”, your own line, in 30 characters."],
       ["A preview video first", "19 seconds of Credence, Kart, Drawing, Stack, Tumble and VR football, cut from your clips."],
       ["Six landscape screenshots", "One game each, one line each, at 2796 × 1290 so the App Store shows them wide."],
       ["Same ratings", "It is the same listing, so the 4.7 from 1.8K ratings stays."]]
    : [["Name says VR companion", "A player who just tapped Mobile app reads “Companion App” first."],
       ["No game in the screenshots", "Spectate, notifications, profiles and lobby settings."],
       ["The description says it outright", "“The companion app doesn’t include gameplay functionality.”"]];
  return (
    <section id="listing" className="bg-white py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
        <div>
          <Reveal as="h2" className="font-display text-[clamp(36px,5vw,68px)] font-black leading-[1] tracking-[-0.05em]">Flip it. That&rsquo;s the whole fix.</Reveal>
          <Reveal delay={0.08} as="p" className="mt-5 max-w-[520px] text-[17px] leading-[1.6] text-mu">The same App Store page, today and rebuilt. Swipe the screenshots; the preview plays.</Reveal>
          <Reveal delay={0.12} className="mt-8 inline-flex rounded-[16px] bg-bg p-1.5" role="tablist" aria-label="Listing version">
            {[["before", "Today"], ["after", "Rebuilt"]].map(([k, l]) => (
              <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)}
                className={`relative h-11 rounded-[12px] px-6 text-[15px] font-bold transition ${mode === k ? "text-white" : "text-mu hover:text-ink"}`}>
                {mode === k && <motion.span layoutId="seg" className={`absolute inset-0 rounded-[12px] ${k === "after" ? "bg-blue" : "bg-ink"}`} transition={{ duration: 0.4, ease }} />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </Reveal>
          <ul className="mt-8 space-y-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {NOTES.map(([t, d], k) => (
                <motion.li key={mode + t} layout initial={{ opacity: 0, x: -14, filter: "blur(6px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.5, delay: k * 0.06, ease } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="flex gap-4">
                  <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${a ? "bg-blue" : "bg-[#e5484d]"}`} />
                  <span><span className="block text-[17px] font-bold">{t}</span><span className="block text-[15px] leading-[1.5] text-mu">{d}</span></span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <Reveal delay={0.1} className="mx-auto w-full max-w-[400px]">
          <div className="rounded-[46px] bg-[#0d0f14] p-[10px] shadow-[0_50px_90px_-40px_rgba(16,40,90,.6),inset_0_0_0_2px_#2a2f3a]">
            <div className="noscroll relative h-[700px] overflow-y-auto rounded-[37px] bg-white">
              <div className="flex justify-between px-7 pb-2 pt-4 text-[13px] font-bold"><span>9:41</span><span>App Store</span></div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={mode} initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -12, filter: "blur(6px)" }} transition={{ duration: 0.4, ease }} className="px-5 pb-6">
                  <div className="flex gap-4 pt-2">
                    <img src={a ? "touch.png" : "store/appicon.jpg"} alt="" className="h-[96px] w-[96px] rounded-[22px] bg-black shadow-[0_0_0_1px_rgba(0,0,0,.06)]" />
                    <div className="min-w-0">
                      <p className="text-[19px] font-bold leading-[1.2]">{a ? "Gym Class: Play with Friends" : "Gym Class VR: Companion App"}</p>
                      <p className="mt-0.5 text-[14px] text-mu">{a ? "Your crew’s next favorite game" : "IRL Studios Inc."}</p>
                      <span className="mt-3 inline-flex h-8 items-center rounded-full bg-[#0a84ff] px-5 text-[14px] font-bold text-white">Get</span>
                    </div>
                  </div>
                  <div className="mt-5 flex justify-between border-y border-line py-3 text-center text-[11px] text-mu">
                    <span><b className="block text-[16px] text-ink">4.7</b>1.8K ratings</span>
                    <span><b className="block text-[16px] text-ink">IRL Studios</b>Developer</span>
                    <span><b className="block text-[16px] text-ink">{a ? "6 + video" : "6"}</b>Previews</span>
                  </div>
                  <div className="noscroll -mx-5 mt-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5">
                    {a ? (
                      <>
                        <video src="files/gymclass-app-preview-1920x886.mp4" poster="files/gymclass-appstore-1-credence-web.jpg" autoPlay muted loop playsInline aria-label="The rebuilt App Preview video" className="h-[160px] w-[347px] shrink-0 snap-start rounded-[14px] object-cover" />
                        {SHOTS.map(([f, t]) => <img key={f} src={`files/gymclass-appstore-${f}-web.jpg`} alt={t} className="h-[160px] w-[347px] shrink-0 snap-start rounded-[14px] object-cover" />)}
                      </>
                    ) : (
                      [1, 2, 3, 4, 5, 6].map((n) => <img key={n} src={`store/comp${n}.jpg`} alt={`Current App Store screenshot ${n}`} className="h-[330px] w-[152px] shrink-0 snap-start rounded-[14px] object-cover" />)
                    )}
                  </div>
                  <p className="mt-5 text-[14px] leading-[1.55]">{a ? DESC.after : DESC.before}</p>
                  {!a && <p className="mt-3 rounded-[10px] bg-[#fff1f1] p-3 text-[13px] font-semibold text-[#b42318]">Note: The companion app doesn&rsquo;t include gameplay functionality.</p>}
                  {a && <p className="mt-3 text-[13px] text-mu">Still here from the companion app: friends online, spectate and capture, stats and private lobbies.</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- files ---------- */
function Files() {
  return (
    <section id="files" className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Reveal as="h2" className="max-w-[760px] font-display text-[clamp(36px,5vw,68px)] font-black leading-[1] tracking-[-0.05em]">Upload-ready. Every frame is yours.</Reveal>
        <Reveal as="a" href="files/listing.txt" download className={`${B} ${SZ} ${LINE}`}>Listing copy (.txt)</Reveal>
      </div>
      <Reveal delay={0.08} className="mt-10 overflow-hidden rounded-[24px] bg-white p-3 shadow-[0_1px_0_#e3e6ec] sm:p-4">
        <video src="files/gymclass-app-preview-1920x886.mp4" poster="files/gymclass-appstore-1-credence-web.jpg" controls muted playsInline preload="metadata" aria-label="App Preview, 1920 by 886" className="block aspect-[1920/886] w-full rounded-[16px] bg-black" />
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 pt-4">
          <span className="text-[15px] font-bold">App Preview <span className="font-medium text-mu">1920 &times; 886 &middot; 19.2 s &middot; 30 fps &middot; H.264</span></span>
          <a href="files/gymclass-app-preview-1920x886.mp4" download className={`${B} h-11 px-5 text-[14px] ${FILL}`}>Download MP4</a>
        </div>
      </Reveal>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SHOTS.map(([f, t], k) => (
          <Reveal key={f} delay={k * 0.05} className="group rounded-[20px] bg-white p-3 shadow-[0_1px_0_#e3e6ec]">
            <div className="overflow-hidden rounded-[14px]"><img src={`files/gymclass-appstore-${f}-web.jpg`} alt={`Screenshot: ${t}`} loading="lazy" className="block aspect-[2796/1290] w-full object-cover transition duration-700 group-hover:scale-[1.03]" /></div>
            <div className="flex items-center justify-between gap-3 px-1 pb-1 pt-3">
              <span className="min-w-0 truncate text-[14px] font-bold">{t}</span>
              <a href={`files/gymclass-appstore-${f}.png`} download className="shrink-0 text-[14px] font-bold text-blue underline-offset-4 hover:underline">PNG 2796&times;1290</a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- how + me ---------- */
function Me() {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
      <div className="grid gap-5 lg:grid-cols-2">
        <Reveal className="rounded-[28px] bg-ink p-8 text-white sm:p-10">
          <h3 className="font-display text-[clamp(28px,3.2vw,42px)] font-black leading-[1.02] tracking-[-0.04em]">Made like a pipeline, so the next set takes minutes.</h3>
          <p className="mt-4 text-[16px] leading-[1.6] text-white/70">Each frame is an HTML layout in your type and colours, rendered by a script; ffmpeg drops your clip into the device and cuts the preview. A new caption, game or language is a text change and a re-run.</p>
          <a href={REPO} className={`${B} mt-7 h-12 bg-white px-5 text-[15px] text-ink hover:-translate-y-0.5`}>This page&rsquo;s code</a>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[28px] bg-sun p-8 sm:p-10">
          <h3 className="font-display text-[clamp(28px,3.2vw,42px)] font-black leading-[1.02] tracking-[-0.04em]">I&rsquo;m Dhruv.</h3>
          <p className="mt-4 text-[16px] leading-[1.6] text-ink/80">I&rsquo;ve built web apps for 5 years (TypeScript, React, Next.js, Node), edited video for 2 and run SEO and paid ads. I&rsquo;d like to do this kind of work at Gym Class: the site, the store pages and the clips that sell the games. Remote, and I can join immediately.</p>
          <a href="https://dhruvpaleja.vercel.app" className={`${B} mt-7 h-12 bg-ink px-5 text-[15px] text-white hover:-translate-y-0.5`}>See my work</a>
        </Reveal>
      </div>
    </section>
  );
}

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center gap-1.5 border-b border-white/10 bg-[#0b0b0c] px-3 text-center text-[12px] leading-none text-white/80" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="text-white underline underline-offset-2">Dhruv Paleja</a> &middot; not Gym Class&rsquo;s official site</span>
    </div>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Gap />
        <Listing />
        <Files />
        <Me />
      </main>
      <footer className="mx-auto max-w-[1240px] border-t border-line px-5 py-10 text-[13px] leading-[1.6] text-mu sm:px-8">
        Unsolicited concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not affiliated with Gym Class or IRL Studios. Gameplay clips, logo, icon and App Store screenshots belong to IRL Studios and are used only to show the concept. Listing details from the US App Store and play.gymclass.com, checked 6 Dec 2026.
      </footer>
    </>
  );
}
