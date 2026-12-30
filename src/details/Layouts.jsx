import { FeatureScene, Benefits, Paths, Evidence, FeaturePanel, FeatureIcon } from "./Guide";
import { useState, useEffect, useRef } from "react";
import { safe } from "../information/settings.js";
import Icon from "../information/Icon.jsx";
const cx = (...a) => a.filter(Boolean).join(" ");

function Shot({ s, i = 0, open, className }) {
  const x = s.shots[i] || s.shots[0];
  if (!x) return null;
  return (
    <button
      className={cx("shot", x.tall && "tall", className)}
      onClick={() => open(s.shots.indexOf(x))}
      aria-label={"Enlarge " + x.caption}
    >
      <img key={x.src} src={x.src} alt={x.caption} />
      <span aria-hidden="true">⤢</span>
    </button>
  );
}
const Visit = ({ s, children }) =>
  safe(s.url) ? (
    <a className="btn" href={s.url} target="_blank" rel="noreferrer">
      {children || s.primary || "Visit website"}
      <Icon name="arrow" />
    </a>
  ) : null;
const Ask = () => (
  <button
    className="btn ghost"
    onClick={() =>
      document.getElementById("enquiry")?.scrollIntoView({ behavior: "auto" })
    }
  >
    Ask a question
  </button>
);
const Sec = ({ title, when = true, className, children }) =>
  when ? (
    <section className={cx("sec reveal", className)}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  ) : null;
const Faq = ({ s }) => (
  <Sec title="Common questions" when={s.faq?.length > 0} className="faq">
    <div>
      {s.faq?.map(([q, a]) => (
        <details key={q} name="faq" open={q === s.faq[0][0]}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  </Sec>
);

function Lightbox({ s, i, set }) {
  const ref = useRef(),
    x0 = useRef(),
    [full, setFull] = useState(false),
    views = s.shots.flatMap((shot, index) => shot?.src ? [index] : []),
    n = views.length,
    go = (d) => {
      setFull(false);
      set(views[(views.indexOf(i) + d + n) % n]);
    };
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="box"
      onClose={() => set(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = e.changedTouches[0].clientX - x0.current;
        if (!full && Math.abs(d) > 50) go(d < 0 ? 1 : -1);
      }}
    >
      <header>
        {n > 1 && (
          <>
            <button onClick={() => go(-1)}>Previous</button>
            <button onClick={() => go(1)}>Next</button>
          </>
        )}
        <button onClick={() => setFull(!full)}>
          {full ? "Fit" : "Full size"}
        </button>
        <button onClick={() => ref.current.close()}>Close</button>
      </header>
      <div>
        <img
          className={full ? "full" : ""}
          src={s.shots[i].src}
          alt={s.shots[i].caption}
        />
      </div>
    </dialog>
  );
}

function Enquiry({ s, fail, topic, changeTopic }) {
  const [err, setErr] = useState({}),
    [state, setState] = useState("idle"),
    t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);
  useEffect(() => {
    setState("idle");
    clearTimeout(t.current);
  }, [topic]);
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target),
      v = (k) => f.get(k).trim(),
      bad = {};
    if (!v("name")) bad.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(v("email")))
      bad.email = "Enter an email like name@example.com.";
    if (
      v("phone") &&
      (!/^\+?[\d\s()-]+$/.test(v("phone")) ||
        !/^\d{7,18}$/.test(v("phone").replace(/\D/g, "")))
    )
      bad.phone = "Use 7–18 digits, or leave this empty.";
    if (v("message").length < 10) bad.message = "Write at least 10 characters.";
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) return e.target.elements[first].focus();
    setState("loading");
    t.current = setTimeout(() => setState(fail ? "fail" : "done"), 900);
  }
  const field = (name, label, props, Tag = "input") => (
    <label className={name}>
      {label}
      <Tag
        name={name}
        aria-invalid={!!err[name]}
        aria-describedby={err[name] ? name + "-e" : undefined}
        {...props}
      />
      {err[name] && (
        <small id={name + "-e"} className="err">
          {err[name]}
        </small>
      )}
    </label>
  );
  return (
    <section id="enquiry" className="sec enquiry reveal">
      <div>
        <h2>Ask about {s.name}</h2>
        <p>Preview only. No message will be sent.</p>
      </div>
      <form
        noValidate
        onSubmit={submit}
        onChange={() => {
          clearTimeout(t.current);
          setState("idle");
        }}
      >
        {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
        {field("email", "Email address", {
          type: "email",
          autoComplete: "email",
        })}
        {field("phone", "Phone (optional)", {
          type: "tel",
          autoComplete: "tel",
        })}
        <label>
          Topic
          <select
            name="topic"
            value={topic}
            onChange={(e) => changeTopic(e.target.value)}
          >
            <option>General question</option>
            {s.features.map((f) => (
              <option key={f.title}>{f.title}</option>
            ))}
          </select>
        </label>
        {field("message", "Message", { rows: 3, maxLength: 1500 }, "textarea")}
        <button className="btn" disabled={state === "loading"}>
          {state === "loading" ? "Checking…" : "Check enquiry"}
        </button>
        <p role="status" className={"status " + state}>
          {state === "done" && "Your enquiry is ready. Nothing was sent."}
          {state === "fail" &&
            "Demo failure state: the enquiry could not be sent. Your text is still here, so you can try again."}
        </p>
      </form>
    </section>
  );
}

const num = (i) => String(i + 1).padStart(2, "0");
function Logo({ s }) {
  const [bad, setBad] = useState(false);
  return s.logo && !bad ? (
    <img className="siteLogo" src={s.logo} alt={s.name + " logo"} onError={() => setBad(true)} />
  ) : (
    <span className="siteLogo" aria-hidden="true">
      {s.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("")}
    </span>
  );
}
function Heading({ s, editorial = false, explore }) {
  const words = (s.headline || s.name).trim().split(" ");
  const split = words.findIndex((w) => /[.!?]$/.test(w));
  const end = words
    .splice(
      split >= 0 && split < words.length - 1
        ? split + 1
        : Math.ceil(words.length / 2),
    )
    .join(" ");
  return (
    <div className="copy">
      <div className="brand">
        <Logo key={s.id} s={s} />
        <div>
          {!explore && <strong>{s.name}</strong>}
          <small>{s.category}</small>
        </div>
      </div>
      <h1 className={s.inlineHeadline && !explore ? "inlineHeadline" : undefined}>
        {explore ? s.name : <>{words.join(" ")} <em>{end}</em></>}
      </h1>
      <div className="summary">
        <p>{editorial ? s.tagline || s.overview : s.overview || s.tagline}</p>
        {explore && <div className="quickFeatures">{s.features.slice(0,3).map((item,i)=>
          <button key={item.key || i} onClick={()=>explore(i)}><span className="quickLabel">{item.title}</span><span aria-hidden="true">↓</span></button>
        )}</div>}
        <div className="actions">
          <Visit s={s} />
          <Ask />
        </div>
      </div>
    </div>
  );
}
function Gallery({ s, open }) {
  const first = s.shots.findIndex(shot => shot?.src);
  if (first < 0) return null;
  return <div className="gallery"><Shot s={s} i={first} open={open} /></div>;
}

function Start({ s }) {
  return (
    <Sec title="Getting started" when={!!s.steps?.length}>
      <ol className="steps">
        {s.steps?.map(([t, d], i) => (
          <li key={i}>
            <small>{num(i)}</small>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </Sec>
  );
}
function Showcase({ s, open, a, set, choose, ask }) {
  const feature = s.features[a];
  return (
    <>
      <section className="hero">
        <Heading s={s} />
        <Gallery s={s} open={open} />
      </section>
      <Benefits s={s} />
      <Paths s={s} choose={choose} />
      {feature && (
        <section id="walk" tabIndex={-1} className="sec showcaseTour reveal">
          <h2>Inside {s.name}</h2>
          <div className="choices">
            {s.features.map((x, i) => (
              <button key={i} aria-pressed={i === a} onClick={() => set(i)}>
                <small>{num(i)}</small>
                <b>{x.title}</b>
              </button>
            ))}
          </div>
          <FeaturePanel f={feature} i={a} ask={ask} />
        </section>
      )}
      <Start s={s} />
    </>
  );
}

function Explorer({ s, open, a, set, choose, ask }) {
  const f = s.features[a];
  const [compact, resize] = useState(() => matchMedia("(max-width:900px)").matches);
  useEffect(() => {
    const mq = matchMedia("(max-width:900px)");
    const sync = () => resize(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return (
    <>
      <section className="hero">
        <Heading s={s} explore={choose} />
        <Gallery s={s} open={open} />
      </section>
      <Paths s={s} choose={choose} />
      {f && (
        <section id="walk" tabIndex={-1} className="sec tour reveal">
          <div className="index">
            <h2>Explore {s.name}</h2>
            {s.features.map((item, i) => (
              <div key={i} className="topic">
                <button aria-pressed={i === a} onClick={() => set(i)}>
                  <FeatureIcon f={item} i={i} />
                  <span>{item.title}</span>
                </button>
                {compact && i === a && <FeaturePanel f={f} i={a} ask={ask} />}
              </div>
            ))}
          </div>
          {!compact && <div className="sticky">
            <FeaturePanel f={f} i={a} ask={ask} />
          </div>}
        </section>
      )}
      <Benefits s={s} />
      <Sec title="How to begin" when={!!s.steps?.length} className="how">
        <div className="pane">
          {s.steps?.map(([t, d], i) => (
            <details key={i} name="path" open={i === 0}>
              <summary>
                {num(i)}　{t}
              </summary>
              <p>{d}</p>
            </details>
          ))}
        </div>
      </Sec>
    </>
  );
}
function Editorial({ s, open, a, set, choose }) {
  const x = useRef(null),
    n = s.features.length,
    f = s.features[a];
  const move = (d) => set((a + d + n) % n);
  return (
    <>
      <section className="edHero">
        <Heading s={s} editorial />
        <Gallery s={s} open={open} />
      </section>
      <Benefits s={s} />
      <Paths s={s} choose={choose} />
      {f && (
        <section
          id="walk"
          className="arcStory sec reveal"
          tabIndex={0}
          aria-label="Feature stories"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
          onTouchStart={(e) => (x.current = e.touches[0])}
          onTouchEnd={(e) => {
            if (!x.current) return;
            const d = e.changedTouches[0].clientX - x.current.clientX;
            if (
              Math.abs(d) > 55 &&
              Math.abs(d) >
                Math.abs(e.changedTouches[0].clientY - x.current.clientY)
            )
              move(d < 0 ? 1 : -1);
          }}
        >
          <div className="storyText">
            <small>
              {s.name} · Feature {a+1} of {n}
            </small>
            <div className="featureCopy" aria-live="polite">
              {s.features.map((item,i)=>(
                <article key={item.key || i} aria-hidden={i!==a}>
                  <h2>{item.title}</h2>
                  <p>{item.long || item.short}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="storyArt" key={a}>
            <FeatureScene feature={f} />
          </div>
            {n > 1 && (
              <div className="storyNav" role="group" aria-label="Feature navigation">
                <button aria-label="Previous feature" onClick={() => move(-1)}>
                  ←
                </button>
                <div className="storyProgress">{s.features.map((item,i)=>
                  <button key={item.key || i} aria-label={item.title} aria-pressed={i===a} onClick={()=>set(i)}/>
                )}</div>
                <button aria-label="Next feature" onClick={() => move(1)}>
                  →
                </button>
              </div>
            )}
        </section>
      )}
      <Start s={s} />
    </>
  );
}
const layouts = [Showcase, Explorer, Editorial];
export default function Detail({ s: input, layout = 0, fail, back }) {
  const s = {
    ...input,
    shots: input.shots ?? [],
    features: input.features ?? [],
    socials: input.socials ?? [],
  };
  const L = layouts[layout] || Showcase,
    [box, setBox] = useState(null),
    root = useRef();
  const [a, setActive] = useState(0);
  const [topic, changeTopic] = useState("General question");
  function set(i) {
    setActive(i);
    changeTopic(s.features[i].title);
  }
  function choose(i, scroll = true) {
    set(i);
    if (!scroll) return;
    requestAnimationFrame(() => {
      const walk = root.current.querySelector("#walk");
      const node =
        layout === 1 && window.matchMedia("(max-width:900px)").matches
          ? walk.querySelector(".featurePanel")
          : walk;
      node?.focus({ preventScroll: true });
      node?.scrollIntoView({ block: "start" });
    });
  }
  function ask(title) {
    changeTopic(title);
    const form = root.current.querySelector("#enquiry");
    form.querySelector("select").focus({ preventScroll: true });
    form.scrollIntoView({ block: "start" });
  }
  useEffect(() => {
    const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    );
    root.current.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [layout, input]);
  return (
    <div ref={root} className={"page l" + (layout + 1)}>
      <header className="top">
        <button onClick={back}>
          ←　Back<span className="wide">to showcase</span>
        </button>
        <b>{s.name}</b>
        <nav>
          {s.socials
            .filter((x) => x.enabled !== false && safe(x.url))
            .map((x) => (
              <a
                key={x.label}
                href={x.url}
                target="_blank"
                rel="noreferrer"
                aria-label={x.label}
              >
                <Icon name={x.label.toLowerCase()} />
              </a>
            ))}
          {safe(s.url) && (
            <a
              className="domain"
              href={s.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Open website"
            >
              <span>{new URL(s.url).hostname}</span>
              <Icon name="arrow" />
            </a>
          )}
        </nav>
      </header>
      <main key={s.id}>
        <L s={s} open={setBox} a={a} set={set} choose={choose} ask={ask} />
        <Evidence s={s} />
        <div className="support">
          <div className="answers">
            <Faq s={s} />
            <Visit s={s}>Visit {s.name}</Visit>
          </div>
          <Enquiry s={s} fail={fail} topic={topic} changeTopic={changeTopic} />
        </div>
      </main>
      {box !== null && <Lightbox s={s} i={box} set={setBox} />}
    </div>
  );
}
