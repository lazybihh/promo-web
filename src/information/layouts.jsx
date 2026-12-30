// Five information panel layouts. All share one stylesheet: information.css.
export function Editorial({ title, heading, logo, category, description, features, stats, actions, socials, d }) {
  return <>
    <div className="i-row">{logo}{category}</div>
    {heading(title)}
    {d.tagline && <p className="i-script">{d.tagline}</p>}
    {description}{features}{stats}{actions}{socials}
  </>
}

export function Glass({ title, heading, logo, category, description, features, stats, actions, socials }) {
  return <>
    <div className="i-row">{logo}{category}</div>
    {heading(title)}{description}{features}{stats}{actions}{socials}
  </>
}

export function Grid({ title, heading, logo, category, description, features, stats, actions, socials }) {
  return <>
    <div className="i-row">{logo}{category}</div>
    {heading(title)}{description}{features}{stats}{actions}{socials}
  </>
}

export function Impact({ title, heading, logo, category, description, features, stats, actions, socials, d }) {
  return <>
    <div className="i-row">{logo}<div>{d.tagline && <b>{title}</b>}{category}</div></div>
    {heading(d.tagline || title)}{description}{features}{stats}{actions}{socials}
  </>
}

export function Identity({ title, heading, logo, category, description, features, stats, actions, socials, domain }) {
  return <>
    <div className="i-profile">
      {logo || <span aria-hidden="true">{title.split(/\s+/).slice(0, 2).map(w => w[0]).join('')}</span>}
      <div>{category}{domain && <small>{domain}</small>}</div>
    </div>
    {heading(title, true)}{description}{stats}{features}{actions}{socials}
  </>
}
