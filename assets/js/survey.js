/* INSIA Academy Pulse Survey (academy-survey.html, design.md §6q).
   Questions live in STEPS below. Answers are POSTed to a Google Apps Script web app
   that appends one row per response to a Google Sheet (see tools/academy-survey.gs).
   Until ENDPOINT is set, the form runs in preview mode and saves nothing. */
(() => {
  "use strict";
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbwefydqCMgLxo2VDlfp8GFRuifXmTvTkuVTKeo-N0PC1-NGNGMpmBTCH3_dvVGLHIte/exec";   // Google Apps Script web app (tools/academy-survey.gs)
  const DRAFT_KEY = "insia-survey-draft-v1";

  const STEPS = [
    { title: "About you", blurb: "So we know who is interested and can reach you when registration opens.", fields: [
      { id: "name", label: "Full name", type: "text", req: true, auto: "name" },
      { id: "email", label: "Email", type: "email", req: true, auto: "email" },
      { id: "phone", label: "WhatsApp or phone", type: "tel", hint: "Optional. Only used for course updates.", auto: "tel" },
      { id: "institution", label: "Where are you now?", type: "single", req: true, options: ["MIST", "Another university", "Working professional"] },
      { id: "university", label: "Which university?", type: "text", req: true, when: a => a.institution === "Another university" },
      { id: "stage", label: "Your current stage", type: "single", req: true, options: ["Level 1", "Level 2", "Level 3", "Level 4", "Recent graduate", "M.Sc", "PhD", "Faculty / professional"] },
      { id: "dept", label: "Department or field", type: "text", req: true, placeholder: "e.g. EECE, CSE, ME, Physics" },
    ]},
    { title: "Your background", blurb: "There are no wrong answers. This helps us pitch each class at the right level.", fields: [
      { id: "python", label: "How comfortable are you with Python?", type: "single", req: true, options: ["Never used it", "Basics", "Comfortable", "Advanced"] },
      { id: "math", label: "Linear algebra, calculus and probability", type: "single", req: true, options: ["Rusty", "Okay", "Strong"] },
      { id: "ml", label: "Your experience with machine learning or deep learning", type: "single", req: true, options: ["None yet", "Online course(s)", "Built a project", "Thesis or research work"] },
      { id: "frameworks", label: "Tools you have used", type: "multi", options: ["PyTorch", "TensorFlow / Keras", "scikit-learn", "Hugging Face", "None yet"] },
      { id: "papers", label: "Research papers so far", type: "single", req: true, options: ["None yet", "Working on one", "Conference paper", "Journal paper"] },
      { id: "gpu", label: "Computing you can use", type: "single", req: true, options: ["Laptop + my own GPU", "Laptop, Colab / Kaggle for GPU", "No laptop of my own"] },
    ]},
    { title: "What you want", blurb: "Tell us what you would come for, so the cohorts match it.", fields: [
      { id: "cohorts", label: "Which cohorts interest you?", type: "multi", req: true, cards: true, options: [
        ["Cohort 1 · Neural Foundry", "Deep learning foundations"], ["Cohort 2 · Attention & Beyond", "Transformers, GenAI & LLMs"],
        ["Cohort 3 · Paper Studio", "A mentored research paper"], ["Not sure yet", "Help me choose"]] },
      { id: "goals", label: "Your main goals", type: "multi", req: true, max: 2, hint: "Pick up to 2.", options: ["Strong AI skills", "Publish a paper", "Thesis / final-year project", "Higher study abroad", "Industry job", "Start-up idea"] },
      { id: "topics", label: "Topics you are most excited about", type: "multi", options: ["CNNs & computer vision", "Segmentation & detection", "Sequence models", "Transformers", "LLMs & prompting", "Fine-tuning (LoRA / QLoRA)", "Diffusion & image generation", "RAG & AI agents", "SAM, CLIP & multimodal", "Research writing"] },
      { id: "track", label: "For Paper Studio, which track appeals to you?", type: "single", options: ["Conference paper", "Journal paper (Q1 / Q2)", "Not for now"] },
      { id: "idea", label: "A research area or idea you would like to work on", type: "textarea", hint: "Optional. One or two lines is plenty." },
    ]},
    { title: "Fitting it in", blurb: "Last step. This decides the schedule, format and fee.", fields: [
      { id: "format", label: "Preferred format", type: "single", req: true, options: ["In person", "Online, live", "Hybrid"] },
      { id: "days", label: "Days that suit you", type: "multi", req: true, options: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"] },
      { id: "time", label: "Times that suit you", type: "multi", req: true, options: ["Morning", "Afternoon", "Evening (6–9 pm)", "Night (after 9 pm)"] },
      { id: "start", label: "When could you start?", type: "single", req: true, options: ["As soon as possible", "In 1–2 months", "After my exams", "After Eid", "Not sure"] },
      { id: "hours", label: "Self-study time you can give each week", type: "single", req: true, options: ["Under 2 h", "2–4 h", "4–6 h", "6 h +"] },
      { id: "fee", label: "A fair fee for one cohort (8 classes with labs)", type: "single", req: true, options: ["Under 2,000 ৳", "2,000–3,000 ৳", "3,000–4,000 ৳", "4,000–5,000 ৳", "Over 5,000 ৳"] },
      { id: "pull", label: "What would make you sign up?", type: "multi", hint: "Pick all that apply.", options: ["Certificate", "Paper opportunity", "Hands-on labs", "Small batch", "Mentor's track record", "Class recordings", "Pay in instalments", "Group discount"] },
      { id: "heard", label: "How did you hear about us?", type: "single", options: ["Facebook", "Friend or classmate", "A teacher", "LinkedIn", "This website", "Other"] },
      { id: "likely", label: "How likely are you to join?", type: "scale", req: true, low: "Just curious", high: "Count me in" },
      { id: "comments", label: "Anything else we should know?", type: "textarea", hint: "Optional. Questions are welcome too." },
      { id: "consent", label: "INSIA Lab may contact me about the Academy. My answers are used only to plan the cohorts and are not shared.", type: "consent", req: true },
    ]},
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; } },
    set(v) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(v)); } catch {} },
    clear() { try { localStorage.removeItem(DRAFT_KEY); } catch {} },
  };

  const opt = o => Array.isArray(o) ? o : [o, ""];
  function field(f) {
    const req = f.req ? ' <span class="sv-req" aria-hidden="true">*</span>' : "";
    const hint = f.hint ? `<span class="sv-hint">${esc(f.hint)}</span>` : "";
    const err = `<span class="sv-err" id="${f.id}-err" role="alert"></span>`;
    const wrap = inner => `<div class="sv-field" data-field="${f.id}"${f.when ? " data-when" : ""}>${inner}${err}</div>`;
    if (["text", "email", "tel"].includes(f.type))
      return wrap(`<label class="sv-label" for="f-${f.id}">${esc(f.label)}${req}</label>${hint}
        <input class="sv-input" id="f-${f.id}" name="${f.id}" type="${f.type}"${f.auto ? ` autocomplete="${f.auto}"` : ""}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""} aria-describedby="${f.id}-err">`);
    if (f.type === "textarea")
      return wrap(`<label class="sv-label" for="f-${f.id}">${esc(f.label)}${req}</label>${hint}
        <textarea class="sv-input" id="f-${f.id}" name="${f.id}" rows="3" aria-describedby="${f.id}-err"></textarea>`);
    if (f.type === "consent")
      return wrap(`<label class="sv-consent"><input type="checkbox" name="${f.id}" value="Yes"><span>${esc(f.label)}${req}</span></label>`);
    if (f.type === "scale")
      return wrap(`<fieldset><legend class="sv-label">${esc(f.label)}${req}</legend>
        <div class="sv-scale">${[1, 2, 3, 4, 5].map(n => `<label class="sv-chip"><input type="radio" name="${f.id}" value="${n}"><span>${n}</span></label>`).join("")}</div>
        <div class="sv-scale-ends"><span>${esc(f.low)}</span><span>${esc(f.high)}</span></div></fieldset>`);
    const kind = f.type === "multi" ? "checkbox" : "radio";
    return wrap(`<fieldset><legend class="sv-label">${esc(f.label)}${req}</legend>${hint}
      <div class="sv-options${f.cards ? " sv-cards" : ""}">${f.options.map(o => { const [v, d] = opt(o);
        return `<label class="sv-chip"><input type="${kind}" name="${f.id}" value="${esc(v)}"><span>${esc(v)}${d ? `<small>${esc(d)}</small>` : ""}</span></label>`; }).join("")}</div></fieldset>`);
  }

  function init(root) {
    let step = 0;
    root.innerHTML = `
      ${ENDPOINT ? "" : `<p class="acad-demo sv-preview"><b>Preview</b> The survey isn't collecting answers yet. You can try it; nothing will be saved.</p>`}
      <ol class="sv-steps" aria-label="Survey progress">${STEPS.map((s, i) => `<li data-i="${i}"><span>${i + 1}</span>${esc(s.title)}</li>`).join("")}</ol>
      <div class="sv-bar" aria-hidden="true"><i></i></div>
      <form class="sv-form" novalidate>
        <input type="text" name="website" class="sv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${STEPS.map((s, i) => `<section class="sv-step" data-step="${i}"${i ? " hidden" : ""} aria-labelledby="sv-h-${i}">
          <h2 id="sv-h-${i}" tabindex="-1">${esc(s.title)}</h2><p class="sv-blurb">${esc(s.blurb)}</p>
          ${s.fields.map(field).join("")}</section>`).join("")}
        <div class="sv-nav">
          <button type="button" class="btn sv-back" hidden>← Back</button>
          <span class="sv-count"></span>
          <button type="button" class="btn btn-dark sv-next">Next →</button>
        </div>
      </form>
      <div class="sv-done" hidden tabindex="-1"></div>`;

    const form = $("form", root);
    const fields = STEPS.flatMap(s => s.fields);
    const answers = () => {
      const a = {};
      fields.forEach(f => {
        const els = $$(`[name="${f.id}"]`, form);
        if (["multi"].includes(f.type)) a[f.id] = els.filter(e => e.checked).map(e => e.value);
        else if (["single", "scale", "consent"].includes(f.type)) a[f.id] = (els.find(e => e.checked) || {}).value || "";
        else a[f.id] = els[0].value.trim();
      });
      return a;
    };
    const restore = a => fields.forEach(f => {
      const v = a[f.id]; if (v == null) return;
      $$(`[name="${f.id}"]`, form).forEach(e => {
        if (e.type === "checkbox" || e.type === "radio") e.checked = Array.isArray(v) ? v.includes(e.value) : e.value === v;
        else e.value = v;
      });
    });
    const conditions = () => { const a = answers(); fields.filter(f => f.when).forEach(f => { $(`[data-field="${f.id}"]`, form).hidden = !f.when(a); }); };
    const setErr = (id, msg) => { const box = $(`[data-field="${id}"]`, form); box.classList.toggle("bad", !!msg); $(`#${id}-err`, form).textContent = msg || ""; };
    const validate = i => {
      const a = answers(); let first = null;
      STEPS[i].fields.forEach(f => {
        let msg = "";
        if (f.when && !f.when(a)) return setErr(f.id, "");
        const v = a[f.id], empty = Array.isArray(v) ? !v.length : !v;
        if (f.req && empty) msg = f.type === "consent" ? "Please tick this to send your answers." : (["text", "email", "tel", "textarea"].includes(f.type) ? "Please fill this in." : "Please choose an option.");
        else if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "That email doesn't look right.";
        else if (f.max && Array.isArray(v) && v.length > f.max) msg = `Pick at most ${f.max}.`;
        setErr(f.id, msg); if (msg && !first) first = f.id;
      });
      if (first) { const box = $(`[data-field="${first}"]`, form); box.scrollIntoView({ block: "center", behavior: "smooth" }); ($("input, textarea", box) || box).focus({ preventScroll: true }); }
      return !first;
    };
    const show = i => {
      step = i;
      $$(".sv-step", form).forEach((s, k) => { s.hidden = k !== i; });
      $$(".sv-steps li", root).forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); });
      $(".sv-bar i", root).style.width = `${((i + 1) / STEPS.length) * 100}%`;
      $(".sv-back", form).hidden = i === 0;
      $(".sv-next", form).textContent = i === STEPS.length - 1 ? "Send my answers" : "Next →";
      $(".sv-count", form).textContent = `Step ${i + 1} of ${STEPS.length}`;
    };
    const go = i => { show(i); root.scrollIntoView({ behavior: "smooth", block: "start" }); $(`#sv-h-${i}`, form).focus({ preventScroll: true }); };

    form.addEventListener("change", e => {
      const f = fields.find(x => x.id === e.target.name);
      if (f && f.max && e.target.checked && answers()[f.id].length > f.max) { e.target.checked = false; setErr(f.id, `Pick at most ${f.max}.`); }
      else if (f && $(`[data-field="${f.id}"]`, form).classList.contains("bad")) setErr(f.id, "");
      conditions(); store.set(answers());
    });
    form.addEventListener("input", () => store.set(answers()));
    $(".sv-back", form).addEventListener("click", () => go(step - 1));
    $(".sv-next", form).addEventListener("click", async () => {
      if (!validate(step)) return;
      if (step < STEPS.length - 1) return go(step + 1);
      await submit();
    });

    async function submit() {
      const btn = $(".sv-next", form);
      if (form.website.value) return;                       // honeypot: bots fill hidden fields
      const a = answers();
      const row = { submitted: new Date().toISOString() };
      fields.forEach(f => { if (!(f.when && !f.when(a))) row[f.id] = Array.isArray(a[f.id]) ? a[f.id].join(", ") : a[f.id]; });
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        /* Apps Script can take 5–10 s to answer. Wait at most 3 s, then thank the student;
           keepalive lets the request finish even if they close the tab. A quick network error still shows. */
        if (ENDPOINT) await Promise.race([
          fetch(ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(row) }),
          new Promise(r => setTimeout(r, 3000)),
        ]);
        store.clear();
        const done = $(".sv-done", root);
        form.hidden = true; $(".sv-steps", root).hidden = true; $(".sv-bar", root).hidden = true;
        done.hidden = false;
        done.innerHTML = `<span class="label">Thank you</span><h2>You're on the <em>list</em>, ${esc(a.name.split(" ")[0])}.</h2>
          <p>${ENDPOINT ? "We've received your answers. We'll email you when the schedule and registration open." : "This was a preview, so your answers were not saved."}</p>
          <p class="sv-picked">You showed interest in: <b>${esc(a.cohorts.join(", "))}</b></p>
          <a class="btn btn-dark" href="academy">Back to INSIA Academy</a>`;
        done.focus();
      } catch {
        btn.disabled = false; btn.textContent = "Send my answers";
        setErr("consent", "Couldn't send. Check your connection and try again.");
      }
    }

    restore(store.get()); conditions(); show(0);
  }

  window.INSIA_SURVEY = { init };
})();
