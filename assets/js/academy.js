/* INSIA Academy: course data + renderer for academy.html (design.md §6p).
   Source: Course AAI/course-outline.md (kept out of git). Edit the data here; the page rebuilds itself. */
(() => {
  "use strict";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const MODULES = [
    {
      id: "aai02", no: 2, code: "AAI 02", title: "Advanced AI", sub: "Transformers, Generative AI & LLMs",
      intro: "From attention to the models behind today's AI: Transformers, BERT and GPT, large language models, efficient fine-tuning, diffusion, vision foundation models, and LLM agents. Every class pairs theory with a hands-on Colab lab, and the module ends with a research proposal and a paper-style project.",
      facts: [["8 classes", "2 h each · 16 h"], ["Sun & Wed", "6–8 pm"], ["10 Jan – 3 Feb", "2027"], ["30 seats", "per batch"]],
      fees: [["MIST students", "3,000 ৳"], ["Others", "3,500 ৳"]],
      prereq: "AI 01 (Module 1), or equivalent experience: you can train a CNN or LSTM in PyTorch and understand attention.",
      outcomes: [
        "Explain the Transformer and how encoder-only, decoder-only and encoder–decoder models differ.",
        "Fine-tune pretrained Transformers and LLMs, including parameter-efficient fine-tuning (LoRA / QLoRA).",
        "Use generative and vision foundation models: diffusion, SAM and CLIP.",
        "Build LLM applications with retrieval (RAG) and agents, and explain how RL is used in modern LLMs.",
        "Write a research proposal and a short paper-style report with a sound evaluation plan.",
      ],
      classes: [
        ["Sun 10 Jan", "Transformers (Encoder + Decoder)", ["Scaled dot-product and multi-head attention", "Positional encoding; encoder and decoder blocks; masking", "Vision Transformer (ViT); Transformers for time series and signals"], "Implement multi-head attention from scratch, then fine-tune a small ViT."],
        ["Wed 13 Jan", "Pretrained Language Models: BERT & GPT", ["Tokenization (BPE, WordPiece) and embeddings", "Encoder-only (BERT), decoder-only (GPT) and encoder–decoder (T5)", "Pretraining vs fine-tuning; the Hugging Face ecosystem"], "Fine-tune BERT for text classification and generate text with a small GPT."],
        ["Sun 17 Jan", "Large Language Models", ["Scaling; pretraining → instruction tuning → preference alignment (RLHF, DPO)", "Prompting, in-context learning, decoding (temperature, top-p), hallucination", "Case studies: LLaMA, DeepSeek (mixture-of-experts, reasoning models)"], "Run a small open-weight LLM and compare prompting and decoding settings."],
        ["Wed 20 Jan", "Efficient Fine-Tuning: LoRA & QLoRA", ["Why full fine-tuning is expensive; adapters and LoRA", "8-bit and 4-bit quantization; QLoRA", "Building instruction datasets and evaluating a fine-tuned model"], "QLoRA fine-tune a small LLaMA-family model on a custom dataset, on a free GPU."],
        ["Sun 24 Jan", "Generative Models & Diffusion", ["VAE → GAN → diffusion", "DDPM forward and reverse process; latent / Stable Diffusion", "Conditioning (text, ControlNet); FID; diffusion for data augmentation and signals"], "Generate images with diffusers, then try a small customization or image-to-image task."],
        ["Wed 27 Jan", "Vision Foundation & Multimodal Models: SAM & CLIP", ["Foundation models for vision", "SAM: promptable, zero-shot segmentation", "CLIP: image–text contrastive learning; vision-language models"], "Compare SAM with a trained U-Net, and try CLIP zero-shot classification."],
        ["Sun 31 Jan", "RL + Agents", ["RL essentials: MDP, reward, policy, value (concepts)", "RL in LLMs: RLHF and RL for reasoning", "LLM agents: tool calling, ReAct, RAG, memory, multi-agent setups"], "Build a RAG pipeline over a set of papers and wrap it in a simple agent. Research proposal due."],
        ["Wed 3 Feb", "Project Presentations & Research Directions", ["Final project presentations", "Turning a project into a paper: gap, baselines, ablations, reproducibility", "Responsible AI: bias, privacy, licences, disclosing AI use"], ""],
      ],
      eval: [["Lab notebooks (best 3 of 4)", 25], ["Online quizzes ×2", 15], ["Research proposal (2–3 pages)", 20], ["Final project: code + 4-page IEEE-format report", 25], ["Final presentation", 15]],
      evalNote: "An approved research proposal is your entry ticket to Module 3.",
      tools: "Python, PyTorch, Hugging Face (transformers, peft, diffusers), Google Colab / Kaggle notebooks.",
    },
    {
      id: "project", no: 3, code: "M 03", title: "Research Project", sub: "From proposal to submitted paper",
      intro: "Turn your AAI 02 proposal into a paper. Teams of 1–3 students meet a mentor once a week and work through fixed milestones, from literature review to submission. Papers carry the MIST affiliation.",
      facts: [["Weekly", "mentor consultation"], ["1–3", "students per team"], ["From 7 Feb", "2027"], ["2 tracks", "conference · journal"]],
      tracks: [
        { name: "Conference track", fee: "5,000 ৳", length: "1 month", steps: [["Week 1", "Problem statement, related work, dataset ready"], ["Week 2", "Baseline reproduced, with results"], ["Week 3", "Proposed method, experiments, ablations"], ["Week 4", "Paper in the IEEE conference template, internal review, submission"]] },
        { name: "Journal track (Q1 / Q2)", fee: "10,000 ৳", length: "3 months", steps: [["Month 1", "Systematic literature review, baseline replication, research gap"], ["Month 2", "Method, full experiments, ablations, statistical comparison"], ["Month 3", "Manuscript, internal review, journal selection, submission, response-to-reviewers plan"]] },
      ],
      deliver: ["The manuscript", "A code repository", "A reproducibility checklist"],
      note: "We guide you toward submission to good conferences and Q1/Q2 journals. Acceptance is decided by the venue's peer review and cannot be guaranteed. Consultations may move online or to daytime during Ramadan.",
    },
    {
      id: "methods", no: 4, code: "M 04", title: "Research Methods", sub: "How to plan, write and publish research",
      intro: "A theory course with a weekly workshop on your own project: literature review, writing tools, datasets and journals, designing a novel method, experiments, writing and peer review, ethics, and building a research profile. Open to everyone starting research, including M.Sc students. Optional for Module 3 students.",
      facts: [["8 classes", "2 h each · 16 h"], ["Sun & Wed", "6–8 pm · in person"], ["21 Mar – 18 Apr", "2027"], ["Fee", "to be announced"]],
      prereq: "None. A project idea helps; your AAI 02 research proposal works well.",
      outcomes: [
        "Turn a topic into a research question, run a systematic literature search and identify a research gap.",
        "Choose suitable datasets and publication venues, and spot predatory or hijacked journals.",
        "Design a novel method with a fair evaluation: baselines, ablations and statistics.",
        "Write and format a paper in LaTeX or Word and take it through submission and peer review.",
        "Apply publication ethics and research integrity, and work well in research collaborations.",
      ],
      classes: [
        ["Sun 21 Mar", "The Research Process & Literature Review", ["Research contributions and paper types; from topic to research question", "Searching Scholar, IEEE Xplore, Scopus, arXiv; citation chaining", "Reading papers efficiently; the literature matrix; Zotero and Mendeley"], "Build a Zotero library and a literature matrix of 10 papers on your topic."],
        ["Wed 24 Mar", "Writing Tools: LaTeX, Overleaf & Word", ["Overleaf templates (IEEE, Elsevier, Springer), equations, figures, tables", "BibTeX and citation styles; Word styles and reference plug-ins", "Vector figures; AI writing tools and disclosure rules"], "Set up an IEEE paper in Overleaf with a figure, table, equation, algorithm and bibliography."],
        ["Sun 28 Mar", "Finding Datasets & Choosing Journals", ["Kaggle, UCI, PhysioNet, IEEE DataPort, Hugging Face; licences and data quality", "Indexing, quartiles, impact factor; journal finder tools; open access and APCs", "Spotting predatory and hijacked journals"], "Shortlist 2 datasets and 3 target venues for your project."],
        ["Wed 31 Mar", "Designing a Novel Method", ["Kinds of novelty; from gap to hypothesis", "Moving methods across fields and modalities (e.g. image → signal)", "Prior-art checks, fair baselines, ablation plans, contribution statements"], "Write a novelty statement and 3 contributions, then let peers hunt for prior work."],
        ["Sun 4 Apr", "Experiments, Results & Figures", ["Splits, cross-validation, subject-wise splits, repeated seeds", "Mean ± std, confidence intervals, significance tests", "Experiment tracking, reproducibility, publication-quality figures"], "Turn a raw results log into a publication-ready table and figure."],
        ["Wed 7 Apr", "Writing the Paper, Start to Finish", ["Anatomy of a paper; the order to write it in", "Abstracts, introductions, cover letters, submission systems", "Peer review, responding to reviewers, preprints"], "Draft and swap abstracts; answer a sample reviewer comment."],
        ["Sun 11 Apr", "Publication Ethics & Research Integrity", ["COPE guidelines; fabrication, falsification, plagiarism", "Authorship (ICMJE, CRediT), conflicts of interest, paper mills", "AI tools: what is allowed and what must be disclosed"], "Discuss 6 short scenarios and decide what is acceptable."],
        ["Sun 18 Apr", "Networking, Collaboration & Presenting Research", ["Research profiles: ORCID, Scholar, GitHub, LinkedIn", "Writing to professors; working in a research team", "Talks, posters, and M.Sc / PhD applications"], "3-minute research pitches."],
      ],
      eval: [["Literature matrix + Zotero library", 20], ["Dataset and venue shortlist", 15], ["Peer review of a published paper", 15], ["Paper draft in Overleaf (IEEE template)", 35], ["Research pitch", 15]],
      evalNote: "Wed 14 Apr (Pohela Boishakh) is a holiday, so the last class is on Sun 18 Apr. Your paper draft can become the start of your Module 3 manuscript.",
    },
  ];

  const facts = f => `<div class="facts acad-facts">${f.map(([b, s]) => `<div class="fact"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>`;
  const list = (items, cls = "acad-list") => `<ul class="${cls}">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const classes = m => m.classes.map(([date, title, topics, lab], i) => `
    <details class="course">
      <summary><span class="code">Class ${i + 1}</span><span class="acad-ct">${esc(title)}</span><span class="acad-date">${esc(date)}</span></summary>
      <div class="body">${list(topics)}${lab ? `<p class="acad-lab"><b>${m.no === 4 ? "Workshop" : "Lab"}:</b> ${esc(lab)}</p>` : ""}</div>
    </details>`).join("");
  const evalTable = m => `<table class="acad-table"><tbody>${m.eval.map(([c, v]) => `<tr><td>${esc(c)}</td><td>${v}</td></tr>`).join("")}<tr class="total"><td>Total</td><td>100</td></tr></tbody></table>${m.evalNote ? `<p class="acad-small">${esc(m.evalNote)}</p>` : ""}`;

  const block = (m, n) => {
    const head = `<div class="sec-head reveal"><span class="num">${String(m.no).padStart(2, "0")}</span><h2>Module ${m.no}: <em>${esc(m.title)}</em></h2></div>
      <p class="acad-sub reveal"><span class="acad-code">${esc(m.code)}</span>${esc(m.sub)}</p>
      <p class="lede acad-intro reveal">${esc(m.intro)}</p>
      <div class="reveal">${facts(m.facts)}</div>`;
    if (m.tracks) {
      return `<section class="acad-module" id="${m.id}">${head}
        <div class="acad-tracks reveal">${m.tracks.map(t => `<div class="acad-track">
          <span class="label">${esc(t.length)}</span><h3>${esc(t.name)}</h3><p class="acad-fee">${esc(t.fee)}</p>
          <ol>${t.steps.map(([w, s]) => `<li><b>${esc(w)}</b>${esc(s)}</li>`).join("")}</ol></div>`).join("")}</div>
        <div class="cols reveal acad-cols">
          <div><h3>You finish with</h3>${list(m.deliver)}<p class="acad-small">Entry: an approved AAI 02 research proposal.</p></div>
          <div><h3>Good to know</h3><p class="acad-small">${esc(m.note)}</p></div>
        </div></section>`;
    }
    return `<section class="acad-module" id="${m.id}">${head}
      <div class="cols reveal acad-cols">
        <div><h3>What you'll be able to do</h3>${list(m.outcomes, "acad-list acad-out")}</div>
        <div><h3>Before you join</h3><p class="acad-small">${esc(m.prereq)}</p>
          ${m.fees ? `<h3>Fee</h3><table class="acad-table"><tbody>${m.fees.map(([w, f]) => `<tr><td>${esc(w)}</td><td>${esc(f)}</td></tr>`).join("")}</tbody></table>` : ""}
          ${m.tools ? `<h3>Tools</h3><p class="acad-small">${esc(m.tools)}</p>` : ""}</div>
      </div>
      <h3 class="acad-h reveal">Class by class</h3>
      <div class="reveal acad-classes">${classes(m)}</div>
      <div class="cols reveal acad-cols"><div><h3>Assessment</h3>${evalTable(m)}</div>
        <div><h3>Each class</h3><p class="acad-small">${m.no === 4 ? "About 80 minutes of theory, then a 40-minute workshop applied to your own project." : "10 minutes of recap and questions, about an hour of theory, then a 45-minute guided lab in a Colab notebook that you finish at home. Expect 2–3 hours of self-study a week."}</p></div></div>
    </section>`;
  };

  window.INSIA_ACADEMY = {
    render(el, jumpEl) {
      el.innerHTML = MODULES.map((m, i) => block(m, i + 1)).join("");
      if (jumpEl) jumpEl.innerHTML = MODULES.map(m => `<a href="#${m.id}"><span>M${m.no}</span>${esc(m.title)}</a>`).join("") + `<a href="#path"><span>→</span>Certificates</a>`;
    },
  };
})();
