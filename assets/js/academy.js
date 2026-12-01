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
      id: "ai01", no: 1, code: "AI 01", title: "Neural Foundry", sub: "Deep learning foundations: neural networks, CNNs, encoder–decoders & sequence models",
      intro: "The deep learning toolkit, built from the ground up: training neural networks, convolution and CNNs, encoder–decoder models, segmentation and detection, sequence models and attention. Labs use real image, text and time-series data, and the cohort ends with a team mini-project.",
      facts: [["8 classes", "2 h each · 16 h"], ["Sun & Wed", "6–8 pm", "date"], ["13 Dec – 6 Jan", "2026–27", "date"], ["Every class", "theory + hands-on lab"], ["60 seats", "per cohort"]],
      fees: [["MIST students", "2,500 ৳"], ["Others", "3,000 ৳"]],
      prereq: "Python programming, and basic linear algebra (vectors, matrices), calculus (derivatives) and probability.",
      outcomes: [
        "Explain core ML and deep learning concepts (loss, optimization, generalization) and choose suitable evaluation metrics.",
        "Implement and train MLPs and CNNs in PyTorch, including transfer learning.",
        "Apply encoder–decoder models (autoencoder, U-Net) to denoising and segmentation.",
        "Model sequential data (text and time series) with RNN / LSTM and attention.",
        "Build, evaluate and present a small end-to-end deep learning project.",
      ],
      classes: [
        ["Sun 13 Dec", "From ML to Deep Learning", ["AI vs ML vs DL; the recipe: data → model → loss → optimizer", "Regression vs classification; gradient descent; overfitting and bias–variance", "Train / validation / test splits; accuracy, precision, recall, F1"], "Set up Colab and PyTorch, and code logistic regression with gradient descent from scratch."],
        ["Sat 19 Dec", "Neural Networks & Training", ["Perceptron → MLP; activation functions; backpropagation", "Loss functions (MSE, cross-entropy); SGD, momentum, Adam", "Regularization: weight decay, dropout, batch norm, early stopping"], "Train an MLP with a PyTorch training loop and plot the learning curves."],
        ["Sun 20 Dec", "Convolution & CNNs", ["What convolution does; 1D and 2D conv layers", "Kernels, stride, padding, pooling; LeNet → VGG → ResNet", "Transfer learning, fine-tuning and data augmentation"], "Fine-tune a pretrained ResNet, then train a small CNN from scratch and compare the two."],
        ["Wed 23 Dec", "Encoder–Decoder Models", ["Autoencoders (undercomplete, denoising) and latent space", "Upsampling, transposed convolution and the U-Net", "A short intro to VAEs"], "Build a denoising autoencoder for noisy images."],
        ["Sun 27 Dec", "Segmentation & Detection", ["Classification vs detection vs semantic and instance segmentation", "U-Net segmentation; Dice and BCE losses; IoU and Dice metrics", "Object detection overview and the YOLO family"], "Train a U-Net on a small medical or remote-sensing dataset and report IoU and Dice."],
        ["Wed 30 Dec", "Sequence Models: RNN, LSTM, BiLSTM", ["Text and time series; RNNs and vanishing gradients", "LSTM, GRU, BiLSTM; seq2seq encoder–decoder", "CNN-LSTM hybrids"], "Train an LSTM for text sentiment or time-series forecasting. Mini-project teams formed."],
        ["Sun 3 Jan", "Attention", ["Why plain seq2seq struggles with long inputs", "Bahdanau and Luong attention; query, key and value; self-attention", "Attention maps; a preview of the Transformer"], "Add attention to a seq2seq / LSTM model and visualize the attention weights."],
        ["Wed 6 Jan", "Mini-project Presentations & Wrap-up", ["Team presentations and demos", "Cohort wrap-up", "A preview of Cohort 2"], ""],
      ],
      eval: [["Lab notebooks (best 3 of 4)", 30], ["Online quizzes ×2", 20], ["Mini-project: code + 2-page report (team)", 30], ["Mini-project presentation", 20]],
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

  window.INSIA_ACADEMY = {
    render(el, jumpEl) {
      el.innerHTML = MODULES.map((m, i) => block(m, i + 1)).join("");
      if (jumpEl) jumpEl.innerHTML = MODULES.map(m => `<a href="#${m.id}"><span>C${m.no}</span>${esc(m.title)}</a>`).join("") + `<a href="#path"><span>→</span>Certificates</a>`;
    },
  };
})();
