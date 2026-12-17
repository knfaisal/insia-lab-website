/* INSIA Academy: course data + renderer for academy.html (design.md §6p).
   Source: Course AAI/course-outline.md (kept out of git). Edit the data here; the page rebuilds itself. */
(() => {
  "use strict";
  /* For now the page hides the calendar (dates, days, times) and all fees.
     Set these to true to show them again; the data below is kept. */
  const SHOW = { dates: false, fees: false };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const MODULES = [
    {
      id: "ai01", no: 1, code: "AI 01", title: "Neural Foundry", sub: "Deep learning foundations: neural networks, CNNs, encoder–decoders, attention, sequence models & segmentation",
      intro: "The deep learning toolkit, built from the ground up: training neural networks, convolution and CNNs, encoder–decoder models, attention, sequence modelling, and segmentation and detection. Labs use real image, text and time-series data, and the cohort ends with a team project.",
      facts: [["8 classes", "2 h each · 16 h"], ["Sun & Wed", "6–8 pm", "date"], ["13 Dec – 6 Jan", "2026–27", "date"], ["Every class", "theory + hands-on lab"], ["60 seats", "per cohort"]],
      fees: [["MIST students", "2,500 ৳"], ["Others", "3,000 ৳"]],
      prereq: "Python programming, and basic linear algebra (vectors, matrices), calculus (derivatives) and probability.",
      outcomes: [
        "Explain core ML and deep learning concepts (loss, optimization, generalization) and choose suitable evaluation metrics.",
        "Implement and train MLPs and CNNs in PyTorch, including transfer learning.",
        "Use attention and sequence models (RNN / LSTM) on text and time-series data.",
        "Apply encoder–decoder models (autoencoder, U-Net) to denoising and segmentation.",
        "Build, evaluate and present a small end-to-end deep learning project.",
      ],
      classes: [
        ["Sun 13 Dec", "From ML to Deep Learning", ["AI vs ML vs DL; the recipe: data → model → loss → optimizer", "Regression vs classification; gradient descent; overfitting and bias–variance", "Train / validation / test splits; accuracy, precision, recall, F1"], "Set up Colab and PyTorch, and code logistic regression with gradient descent from scratch."],
        ["Sat 19 Dec", "Neural Networks & Training", ["Perceptron → MLP; activation functions; backpropagation", "Loss functions (MSE, cross-entropy); SGD, momentum, Adam", "Regularization: weight decay, dropout, batch norm, early stopping"], "Train an MLP with a PyTorch training loop and plot the learning curves."],
        ["Sun 20 Dec", "Convolution & CNNs", ["What convolution does; 1D and 2D conv layers", "Kernels, stride, padding, pooling; LeNet → VGG → ResNet", "Transfer learning, fine-tuning and data augmentation"], "Fine-tune a pretrained ResNet, then train a small CNN from scratch and compare the two."],
        ["Wed 23 Dec", "Encoder–Decoder Models", ["Autoencoders (undercomplete, denoising) and latent space", "Upsampling, transposed convolution and the U-Net", "A short intro to VAEs"], "Build a denoising autoencoder for noisy images."],
        ["Sun 27 Dec", "Attention", ["Why attention: focusing on the parts of the input that matter", "Query, key and value; dot-product attention and self-attention", "Attention maps for interpretability; a preview of the Transformer"], "Implement self-attention from scratch and visualize the attention maps on a small text or image task."],
        ["Wed 30 Dec", "Sequence Modelling: RNN, LSTM, GRU", ["Text and time series; RNNs and vanishing gradients", "LSTM, GRU, BiLSTM; seq2seq encoder–decoder", "Sequence models with attention; CNN-LSTM hybrids"], "Train an LSTM with attention for text sentiment or time-series forecasting. Project teams formed."],
        ["Sun 3 Jan", "Segmentation & Detection", ["Classification vs detection vs semantic and instance segmentation", "U-Net segmentation; Dice and BCE losses; IoU and Dice metrics", "Object detection overview and the YOLO family"], "Train a U-Net on a small medical or remote-sensing dataset and report IoU and Dice. Project check-in."],
        ["Wed 6 Jan", "Project: Build, Present & Wrap-up", ["Team project demos and presentations", "Feedback: how a project grows into research", "Cohort wrap-up and a preview of Cohort 2"], ""],
      ],
      eval: [["Lab notebooks (best 3 of 4)", 30], ["Online quizzes ×2", 20], ["Team project: code + 2-page report", 30], ["Project presentation", 20]],
      dateNote: "Wed 16 Dec (Victory Day) is a holiday, so Class 2 is on Sat 19 Dec.",
      tools: "Python, NumPy, pandas, scikit-learn, PyTorch, Google Colab / Kaggle notebooks.",
    },
    {
      id: "aai02", no: 2, code: "AAI 02", title: "Attention & Beyond", sub: "Advanced AI: Transformers, generative AI & LLMs",
      intro: "From attention to the models behind today's AI: Transformers, BERT and GPT, large language models, efficient fine-tuning, diffusion, vision foundation models, and LLM agents. Every class pairs theory with a hands-on Colab lab, and the cohort ends with a research proposal and a paper-style project.",
      facts: [["8 classes", "2 h each · 16 h"], ["Sun & Wed", "6–8 pm", "date"], ["10 Jan – 3 Feb", "2027", "date"], ["Every class", "theory + hands-on lab"], ["30 seats", "per cohort"]],
      fees: [["MIST students", "3,000 ৳"], ["Others", "3,500 ৳"]],
      prereq: "Cohort 1 (Neural Foundry), or equivalent experience: you can train a CNN or LSTM in PyTorch and understand attention.",
      outcomes: [
        "Explain the Transformer and how encoder-only, decoder-only and encoder–decoder models differ.",
        "Fine-tune pretrained Transformers and LLMs, including parameter-efficient fine-tuning (LoRA / QLoRA).",
        "Use generative and vision foundation models: diffusion, SAM and CLIP.",
        "Build LLM applications with retrieval (RAG) and agents, and explain how RL is used in modern LLMs.",
        "Write a research proposal and a short paper-style report with a sound evaluation plan.",
      ],
      classes: [
        ["Sun 10 Jan", "Transformers (Encoder + Decoder)", ["Scaled dot-product and multi-head attention", "Positional encoding; encoder and decoder blocks; masking", "Vision Transformer (ViT); Transformers beyond text: images and time series"], "Implement multi-head attention from scratch, then fine-tune a small ViT."],
        ["Wed 13 Jan", "Pretrained Language Models: BERT & GPT", ["Tokenization (BPE, WordPiece) and embeddings", "Encoder-only (BERT), decoder-only (GPT) and encoder–decoder (T5)", "Pretraining vs fine-tuning; the Hugging Face ecosystem"], "Fine-tune BERT for text classification and generate text with a small GPT."],
        ["Sun 17 Jan", "Large Language Models", ["Scaling; pretraining → instruction tuning → preference alignment (RLHF, DPO)", "Prompting, in-context learning, decoding (temperature, top-p), hallucination", "Case studies: LLaMA, DeepSeek (mixture-of-experts, reasoning models)"], "Run a small open-weight LLM and compare prompting and decoding settings."],
        ["Wed 20 Jan", "Efficient Fine-Tuning: LoRA & QLoRA", ["Why full fine-tuning is expensive; adapters and LoRA", "8-bit and 4-bit quantization; QLoRA", "Building instruction datasets and evaluating a fine-tuned model"], "QLoRA fine-tune a small LLaMA-family model on a custom dataset, on a free GPU."],
        ["Sun 24 Jan", "Generative Models & Diffusion", ["VAE → GAN → diffusion", "DDPM forward and reverse process; latent / Stable Diffusion", "Conditioning (text, ControlNet); FID; diffusion for data augmentation"], "Generate images with diffusers, then try a small customization or image-to-image task."],
        ["Wed 27 Jan", "Vision Foundation & Multimodal Models: SAM & CLIP", ["Foundation models for vision", "SAM: promptable, zero-shot segmentation", "CLIP: image–text contrastive learning; vision-language models"], "Compare SAM with a trained U-Net, and try CLIP zero-shot classification."],
        ["Sun 31 Jan", "RL + Agents", ["RL essentials: MDP, reward, policy, value (concepts)", "RL in LLMs: RLHF and RL for reasoning", "LLM agents: tool calling, ReAct, RAG, memory, multi-agent setups"], "Build a RAG pipeline over a set of papers and wrap it in a simple agent. Research proposal due."],
        ["Wed 3 Feb", "Project Presentations & Research Directions", ["Final project presentations", "Turning a project into a paper: gap, baselines, ablations, reproducibility", "Responsible AI: bias, privacy, licences, disclosing AI use"], ""],
      ],
      eval: [["Lab notebooks (best 3 of 4)", 25], ["Online quizzes ×2", 15], ["Research proposal (2–3 pages)", 20], ["Final project: code + 4-page IEEE-format report", 25], ["Final presentation", 15]],
      evalNote: "An approved research proposal is your entry ticket to Cohort 3.",
      tools: "Python, PyTorch, Hugging Face (transformers, peft, diffusers), Google Colab / Kaggle notebooks.",
    },
    {
      id: "project", no: 3, code: "M 03", title: "Paper Studio", sub: "Research project: from proposal to submitted paper",
      intro: "Turn your Cohort 2 proposal into a paper. Teams of 1–3 students meet a mentor once a week and work through fixed milestones, from literature review to submission. Papers carry the MIST affiliation.",
      facts: [["Weekly", "mentor consultation"], ["1–3", "students per team"], ["From 7 Feb", "2027", "date"], ["2 tracks", "conference · journal"]],
      tracks: [
        { name: "Conference track", fee: "5,000 ৳", length: "1 month", steps: [["Week 1", "Problem statement, related work, dataset ready"], ["Week 2", "Baseline reproduced, with results"], ["Week 3", "Proposed method, experiments, ablations"], ["Week 4", "Paper in the IEEE conference template, internal review, submission"]] },
        { name: "Journal track (Q1 / Q2)", fee: "10,000 ৳", length: "3 months", steps: [["Month 1", "Systematic literature review, baseline replication, research gap"], ["Month 2", "Method, full experiments, ablations, statistical comparison"], ["Month 3", "Manuscript, internal review, journal selection, submission, response-to-reviewers plan"]] },
      ],
      deliver: ["The manuscript", "A code repository", "A reproducibility checklist"],
      note: "We guide you toward submission to good conferences and Q1/Q2 journals. Acceptance is decided by the venue's peer review and cannot be guaranteed.",
    },
  ];

  const facts = f => `<div class="facts acad-facts">${f.filter(x => SHOW.dates || x[2] !== "date").map(([b, s]) => `<div class="fact"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>`;
  const list = (items, cls = "acad-list") => `<ul class="${cls}">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const classes = m => m.classes.map(([date, title, topics, lab], i) => `
    <details class="course">
      <summary><span class="code">Class ${i + 1}</span><span class="acad-ct">${esc(title)}</span>${SHOW.dates ? `<span class="acad-date">${esc(date)}</span>` : ""}</summary>
      <div class="body">${list(topics)}${lab ? `<p class="acad-lab"><b>Lab:</b> ${esc(lab)}</p>` : ""}</div>
    </details>`).join("");
  const evalTable = m => `<table class="acad-table"><tbody>${m.eval.map(([c, v]) => `<tr><td>${esc(c)}</td><td>${v}</td></tr>`).join("")}<tr class="total"><td>Total</td><td>100</td></tr></tbody></table>${m.evalNote ? `<p class="acad-small">${esc(m.evalNote)}</p>` : ""}${SHOW.dates && m.dateNote ? `<p class="acad-small">${esc(m.dateNote)}</p>` : ""}`;

  const block = (m, n) => {
    const head = `<div class="sec-head reveal"><span class="num">${String(m.no).padStart(2, "0")}</span><h2>Cohort ${m.no}: <em>${esc(m.title)}</em></h2></div>
      <p class="acad-sub reveal"><span class="acad-code">${esc(m.code)}</span>${esc(m.sub)}</p>
      <p class="lede acad-intro reveal">${esc(m.intro)}</p>
      <div class="reveal">${facts(m.facts)}</div>`;
    if (m.tracks) {
      return `<section class="acad-module" id="${m.id}">${head}
        <div class="acad-tracks reveal">${m.tracks.map(t => `<div class="acad-track">
          <span class="label">${esc(t.length)}</span><h3>${esc(t.name)}</h3>${SHOW.fees ? `<p class="acad-fee">${esc(t.fee)}</p>` : ""}
          <ol>${t.steps.map(([w, s]) => `<li><b>${esc(w)}</b>${esc(s)}</li>`).join("")}</ol></div>`).join("")}</div>
        <div class="cols reveal acad-cols">
          <div><h3>You finish with</h3>${list(m.deliver)}<p class="acad-small">Entry: an approved Cohort 2 research proposal.</p></div>
          <div><h3>Good to know</h3><p class="acad-small">${esc(m.note)}</p></div>
        </div></section>`;
    }
    return `<section class="acad-module" id="${m.id}">${head}
      <div class="cols reveal acad-cols">
        <div><h3>What you'll be able to do</h3>${list(m.outcomes, "acad-list acad-out")}</div>
        <div><h3>Before you join</h3><p class="acad-small">${esc(m.prereq)}</p>
          ${SHOW.fees && m.fees ? `<h3>Fee</h3><table class="acad-table"><tbody>${m.fees.map(([w, f]) => `<tr><td>${esc(w)}</td><td>${esc(f)}</td></tr>`).join("")}</tbody></table>` : ""}
          ${m.tools ? `<h3>Tools</h3><p class="acad-small">${esc(m.tools)}</p>` : ""}</div>
      </div>
      <h3 class="acad-h reveal">Class by class</h3>
      <div class="reveal acad-classes">${classes(m)}</div>
      <div class="cols reveal acad-cols"><div><h3>Assessment</h3>${evalTable(m)}</div>
        <div><h3>Each class</h3><p class="acad-small">10 minutes of recap and questions, about an hour of theory, then a 45-minute guided lab in a Colab notebook that you finish at home. Expect 2–3 hours of self-study a week.</p></div></div>
    </section>`;
  };


  /* ---------- Animated intro: a small neural network with signal pulses (design.md §6p, step 95) ---------- */
  const WORDS = ["neural networks", "attention & Transformers", "large language models", "a published paper"];
  function intro(hero) {
    if (!hero) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hero.classList.add("go");

    /* rotating line */
    const word = hero.querySelector(".acad-rot-word");
    if (word && !still) {
      let k = 0;
      setInterval(() => {
        if (document.hidden) return;
        word.classList.add("out");
        setTimeout(() => {
          k = (k + 1) % WORDS.length; word.textContent = WORDS[k];
          word.classList.remove("out"); word.classList.add("enter");
          requestAnimationFrame(() => requestAnimationFrame(() => word.classList.remove("enter")));
        }, 320);
      }, 2600);
    }

    /* network canvas: rapid firing, theme accent + its complementary colour */
    const cv = hero.querySelector(".acad-net"); if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const SIZES = [4, 7, 8, 9, 8, 7, 4];
    let W = 0, H = 0, dpr = 1, nodes = [], layers = [], pulses = [], born = [];
    let C = { acc: [91, 123, 255], comp: [255, 196, 80], ink: [255, 255, 255] }, colourKey = "";

    const toRGB = c => { ctx.fillStyle = "#000"; ctx.fillStyle = c; const h = ctx.fillStyle;
      if (h[0] === "#") return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const m = h.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [91, 123, 255]; };
    const toHSL = ([r, g, b]) => { r /= 255; g /= 255; b /= 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
      if (!d) return [0, 0, l];
      const s = d / (1 - Math.abs(2 * l - 1));
      const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return [h * 60, s, l]; };
    const fromHSL = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
      const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
      return [r, g, b].map(v => Math.round((v + m) * 255)); };
    const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    function readColours() {
      const cs = getComputedStyle(document.documentElement);
      const key = cs.getPropertyValue("--blue") + cs.getPropertyValue("--paper");
      if (key === colourKey) return; colourKey = key;
      const acc = toRGB(cs.getPropertyValue("--blue").trim() || "#5B7BFF");
      const paper = toRGB(cs.getPropertyValue("--paper").trim() || "#000");
      const dark = lum(paper) < 0.5;
      const [h, sat] = toHSL(acc);
      C = { acc, comp: fromHSL((h + 180) % 360, Math.max(sat, 0.7), dark ? 0.64 : 0.4), ink: toRGB(cs.getPropertyValue("--ink").trim() || "#fff") };
      hero.style.setProperty("--acad-comp", `rgb(${C.comp.join(",")})`);
    }
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const narrow = W < 760;
      const x0 = narrow ? W * 0.04 : W * 0.42, x1 = narrow ? W * 0.96 : W * 0.97;
      nodes = []; layers = []; pulses = []; born = [];
      SIZES.forEach((n, li) => {
        const x = x0 + (x1 - x0) * (li / (SIZES.length - 1)), ids = [];
        for (let j = 0; j < n; j++) {
          const y = H * (0.1 + 0.8 * ((j + 0.5) / n)) + (li % 2 ? 12 : -12);
          ids.push(nodes.length);
          nodes.push({ x, y, bx: x, by: y, ph: Math.random() * 6.28, glow: 0, col: C.acc, li });
        }
        layers.push(ids);
      });
    }
    const pick = a => a[(Math.random() * a.length) | 0];
    let flip = 0;
    const fire = (from, kind) => { const L = nodes[from].li; if (L >= layers.length - 1 || pulses.length + born.length > 180) return;
      born.push({ a: from, b: pick(layers[L + 1]), t: 0, v: 0.034 + Math.random() * 0.03, k: kind == null ? (flip++ % 2) : kind }); };

    function frame(time) {
      ctx.clearRect(0, 0, W, H);
      const tt = (time || 0) / 1000;
      nodes.forEach(n => { n.x = n.bx + Math.sin(tt * 0.9 + n.ph) * 3; n.y = n.by + Math.cos(tt * 0.8 + n.ph) * 4; });
      ctx.lineWidth = 1; ctx.strokeStyle = rgba(C.ink, 0.06); ctx.beginPath();
      for (let L = 0; L < layers.length - 1; L++) for (const a of layers[L]) for (const b of layers[L + 1]) {
        ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y);
      }
      ctx.stroke();
      const kept = pulses.filter(p => {
        p.t += still ? 0 : p.v;
        const A = nodes[p.a], B = nodes[p.b], t = Math.min(p.t, 1), t0 = Math.max(0, t - 0.3), col = p.k ? C.comp : C.acc;
        const sx = A.x + (B.x - A.x) * t0, sy = A.y + (B.y - A.y) * t0, hx = A.x + (B.x - A.x) * t, hy = A.y + (B.y - A.y) * t;
        const g = ctx.createLinearGradient(sx, sy, hx, hy); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.95));
        ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = rgba(col, 0.22); ctx.beginPath(); ctx.arc(hx, hy, 6, 0, 6.283); ctx.fill();
        ctx.fillStyle = rgba(col, 1); ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, 6.283); ctx.fill();
        if (p.t >= 1) {                              /* neuron fires: lights up and passes the signal on, sometimes branching */
          B.glow = 1; B.col = col;
          if (Math.random() < 0.85) fire(p.b, p.k);
          if (Math.random() < 0.35) fire(p.b, 1 - p.k);
          return false;
        }
        return true;
      });
      pulses = kept.concat(born); born = [];   /* new signals join after the frame, so none are lost */
      nodes.forEach(n => {
        if (n.glow > 0.03) { ctx.fillStyle = rgba(n.col, 0.25 * n.glow); ctx.beginPath(); ctx.arc(n.x, n.y, 5 + 13 * n.glow, 0, 6.283); ctx.fill(); }
        ctx.fillStyle = n.glow > 0.06 ? rgba(n.col, 0.6 + 0.4 * n.glow) : rgba(C.ink, 0.3);
        ctx.beginPath(); ctx.arc(n.x, n.y, 3 + 1.8 * n.glow, 0, 6.283); ctx.fill();
        n.glow *= 0.92;
      });
    }

    readColours(); layout();
    if (still) {                                     /* one calm frame for reduced motion */
      layers[0].forEach((i, k) => fire(i, k % 2)); layers[2].forEach((i, k) => k % 2 && fire(i, 1));
      pulses = born; born = []; pulses.forEach(p => { p.t = 0.65; }); [3, 12, 20, 27].forEach((i, k) => { if (nodes[i]) { nodes[i].glow = 0.8; nodes[i].col = k % 2 ? C.comp : C.acc; } });
      frame(0); return;
    }
    let on = true, last = 0, tick = 0;
    new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(hero);
    let rw = 0; const relayout = () => { if (cv.clientWidth !== rw) { rw = cv.clientWidth; layout(); } };
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(cv); else window.addEventListener("resize", relayout);
    const loop = time => {
      requestAnimationFrame(loop);
      if (!on || document.hidden) return;
      if (time - last > 90) { last = time; fire(pick(layers[0])); if (Math.random() < 0.6) fire(pick(layers[0])); }
      if (++tick % 20 === 0) readColours();          /* follows the visitor's theme and light/dark switch */
      frame(time);
    };
    requestAnimationFrame(loop);
  }

  window.INSIA_ACADEMY = {
    intro,
    render(el, jumpEl) {
      el.innerHTML = MODULES.map((m, i) => block(m, i + 1)).join("");
      if (jumpEl) jumpEl.innerHTML = MODULES.map(m => `<a href="#${m.id}"><span>C${m.no}</span>${esc(m.title)}</a>`).join("") + `<a href="#path"><span>→</span>Certificates</a>`;
    },
  };
})();
