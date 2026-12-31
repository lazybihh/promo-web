import { useState, useEffect, useRef } from "react"
import { safe } from "../information/settings.js"
import Icon from "../information/Icon.jsx"
import Enquiry from "./Enquiry.jsx"
import { Lightbox, layouts, Visit, Faq } from "./Layouts.jsx"
import { Evidence } from "./Guide.jsx"

export default function DetailView({ s: input, layout = 0, fail, back }) {
  const s = {
    ...input,
    shots: input.shots ?? [],
    features: input.features ?? [],
    socials: input.socials ?? [],
  };
  const L = layouts[layout] || layouts[0],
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
