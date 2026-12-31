import { useState, useEffect, useRef } from "react"

export default function Enquiry({ s, fail, topic, changeTopic }) {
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
