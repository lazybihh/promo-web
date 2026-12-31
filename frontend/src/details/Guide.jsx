import { useState } from "react";
import Icon from "../information/Icon";
import { safe } from "../information/settings";

export function Benefits({ s }) {
  if (!s.about && !s.benefits?.length) return null;
  return (
    <section className={"reasons reveal sec" + (s.aboutImage ? " pictured" : "")}>
      <div className="reasonIntro">
        <small>About {s.name}</small>
        <h2>{s.why || "Why choose " + s.name + "?"}</h2>
        <p>{s.about}</p>
      </div>
      {s.aboutImage && (
        <img className="aboutShot" src={s.aboutImage} alt={s.name + " website"} loading="lazy" />
      )}
      {s.benefits?.length > 0 && (
        <div className="perks">
          {s.benefits.map(([icon, title, text], i) => (
            <div className="benefit" key={title} style={{"--delay":i*85+"ms"}}>
              <div className="perkTitle">
                <span className="jewel">
                  <Icon name={icon} />
                </span>
                {title}
              </div>
              <p>{text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function Paths({ s, choose }) {
  const [index, set] = useState(0);
  if (!s.paths?.length) return null;
  const active=Math.min(index,s.paths.length-1);
  const [, title, text, key] = s.paths[active];
  const target = s.features.findIndex((f) => f.key === key);
  return (
    <section className="paths reveal">
      <div>
        <small>Find your starting point</small>
        <h2>What brings you here?</h2>
        <div
          role="group"
          aria-label="Choose your audience"
          className="pathOptions"
        >
          {s.paths.map(([label], i) => (
            <button
              key={label}
              aria-pressed={i === active}
              onClick={() => {
                set(i);
                const feature = s.features.findIndex(f => f.key === s.paths[i][3]);
                if (feature >= 0) choose(feature, false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        <article key={active}>
          <h3>{title}</h3>
          <p>{text}</p>
          {target >= 0 && (
            <button className="go" onClick={() => choose(target)}>
              Explore {s.features[target].title}{" "}
              <span aria-hidden="true">↓</span>
            </button>
          )}
        </article>
      </div>
    </section>
  );
}

export function Evidence({ s }) {
  if (!s.proof?.[1]) return null;
  const [heading, text, label, url] = s.proof;
  return (
    <aside className="evidence">
      <Icon name="book" />
      <div>
        <b>{heading}</b>
        <p>{text}</p>
      </div>
      {safe(url) && (
        <a className="go" target="_blank" rel="noreferrer" href={url}>
          {label}
          <Icon name="arrow" />
        </a>
      )}
    </aside>
  );
}

const symbols = {
  post: "play", connect: "people", profile: "people", rewards: "star",
  design: "grid", search: "search", social: "share", training: "book",
  workshops: "people", cv: "book", advice: "people", updates: "check", popular: "search"
};
export function FeatureIcon({ f, i }) {
  return (
    <span className="dimIcon" aria-hidden="true">
      <Icon name={f.icon || symbols[f.key] || "grid"} />
    </span>
  );
}
export function FeaturePanel({ f, i, ask }) {
  return (
    <article key={i} className="featurePanel" tabIndex={-1} aria-live="polite">
      <FeatureIcon f={f} i={i} />
      <div>
        <h3>{f.short || f.title}</h3>
        <p>{f.long || f.short}</p>
        <FeatureActions f={f} ask={ask} />
      </div>
    </article>
  );
}

export function FeatureActions({ f, ask }) {
  return (
    <div className="featureActions">
      {ask&&<button className="go" onClick={() => ask(f.title)}>
        Ask about this <Icon name="arrow" />
      </button>}
      {safe(f.url) && (
        <a target="_blank" rel="noreferrer" href={f.url}>
          {f.link} ↗
        </a>
      )}
    </div>
  );
}

// Decorative vector layers share the theme palette and require no extra WebGL context.
const artwork = {
  post: "M15 20h70v60H15z M15 66l20-21 15 14 12-12 23 23 M61 34a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
  connect: "M29 34l42 0-21 39z M16 34a13 13 0 1 0 26 0a13 13 0 1 0-26 0 M58 34a13 13 0 1 0 26 0a13 13 0 1 0-26 0 M37 73a13 13 0 1 0 26 0a13 13 0 1 0-26 0",
  profile: "M35 35a15 15 0 1 0 30 0a15 15 0 1 0-30 0 M20 80q0-22 30-22t30 22z",
  rewards:"M29 17h42v17q0 30-21 30T29 34z M29 25H13q0 25 19 25 M71 25h16q0 25-19 25 M50 64v18M32 83h36",
  cv:"M25 13h35l15 15v59H25z M60 13v16h15 M37 43h26M37 55h26M37 67h15",
  design:"M10 20h80v60H10z M10 36h80M22 28h1M30 28h1M21 48h24v21H21zM55 50h22M55 62h14"
}
export function FeatureScene({feature}) {
  const path=feature.icon?null:artwork[feature.key]
  return <div className="featureScene" aria-hidden="true">
    <span className="orbitLine"/>
    <div className="scenePlate">
      {path ? <svg viewBox="0 0 100 100"><path d={path} stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" fill="none"/></svg> :
        <Icon name={feature.icon || symbols[feature.key] || "grid"}/>}
    </div>
    <span className="sceneChip"><Icon name={{post:"play",connect:"people",profile:"check",rewards:"star",cv:"check",design:"link",popular:"grid"}[feature.key] || "star"}/></span>
    <span className="sceneGem"/>
  </div>
}
