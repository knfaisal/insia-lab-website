# INSIA Lab website: workflow and handover

**Read this first.** It is the handover for any new Claude session working on this project: what the project is, how the owner likes to work, everything done so far, and what is still open.
**Last updated:** 2026-12-27 (after work-log step 106, cache `v=69`).
**More detail:** [design.md](design.md) has the full design history: sections §1–§6q plus a numbered work log (steps 1–92). This file summarises it and adds the working rules.

---

## 1. Quick facts

| Item | Value |
|---|---|
| Live site | https://www.insia-lab.com (GitHub Pages) |
| Repo | `knfaisal/insia-lab-website`: public, branch `main`, served from `/` |
| Domain | Registered at Namecheap. `www` CNAME → `knfaisal.github.io`; bare domain → 4 GitHub A records |
| Owner | Dr. Kazi Newaj Faisal ("Dr. Faisal"), founding director of the INSIA Lab, Associate Professor in EECE at MIST, Bangladesh |
| Stack | Hand-built static HTML + CSS + vanilla JS. No build step, no framework |
| Local preview | `python tools/serve.py`, port 8080. In the desktop app: `preview_start` with name `insia-site` (from `.claude/launch.json`) |
| Typeface | **Calibri only**, everywhere |

### Files

| Path | What it is |
|---|---|
| `index.html`, `research.html`, `director.html`, `team.html`, `publications.html`, `contact.html`, `404.html` | Main pages. Links use clean addresses (`/team`, not `/team.html`) |
| `academy.html` | INSIA Academy page (cohort-based AI learning), §6p |
| `academy-survey.html` | Academy pulse survey, §6q |
| `news.html`, `home/`, `newajfaisal/`, `meet-the-team/`, `insia-lab-publications/` | Redirect stubs for old Google Sites addresses |
| `assets/js/data.js` | **All content:** news, `bench` ("On the bench"), publications, team (mentors + groups), achievements, funding, bios |
| `assets/js/main.js` | Shared header/nav (`NAV`), footer, renderers (`INSIA_RENDER.*`), reveal animation, https redirect |
| `assets/js/academy.js` | Academy content (`MODULES`) + renderer. `SHOW = { dates: false, fees: false }` hides the schedule and fees for now |
| `assets/js/survey.js` | Survey questions (`STEPS`) and logic. `ENDPOINT` = the Google Apps Script web app |
| `assets/js/hero-wave.js` | Animated hero wave on the home page |
| `assets/css/style.css` | All styles, in versioned blocks appended over time (v4 retro … v17 team cards, v18 Academy, v19 survey) |
| `assets/img/team/` | Member photos: 720×900 WebP, 4:5, quality 80, cropped to head and shoulders |
| `join.html` | Short link **insia-lab.com/join** → the survey. Used on every social post and poster |
| `tools/social/creative.html`, `tools/social/render.py` | Social creatives template + renderer: `python tools/social/render.py [posters\|video]`. Writes to `Social/INSIA-Academy/` |
| `tools/social/reel.html`, `tools/social/music.py`, `tools/social/render_reel.py` | Beat-synced reels with an original soundtrack: `python tools/social/render_reel.py [15] [11]` (about 4 min). Needs ffmpeg; uses KMPlayer's bundled `ffmpeg.exe` if none is on PATH |
| `tools/social/modules-page.html`, `tools/social/render_modules.py` | One-page A4 course-modules overview (white and dark, vector PDF + PNG) into `Social/INSIA-Academy/survey-form-final/`. Update its class list if `academy.js` changes |
| `tools/social/survey-poster.html`, `tools/social/render_survey.py` | Survey-launch posters + the link-preview card (`assets/img/og/survey-1200x630.jpg`): `python tools/social/render_survey.py`. Copy kit: `Social/INSIA-Academy/survey/survey-launch-kit.md` |
| `tools/social/promo3.html` | **Main promo v3** (18.75 s, paced, 128 BPM): `python tools/social/render_reel.py promo3` (about 3.5 min). Scenes, chords and tempo are set in the page (`SECTIONS`, `CHORDS`, `BPM`) |
| `tools/social/promo2.html`, `tools/social/music2.py`, `tools/social/vfx.py` | Promo v2 (fast cut): no faces, hype 140 BPM track, sound design and camera effects: `python tools/social/render_reel.py promo2` (about 3 min) |
| `tools/social/promo.html` (+ `tools/social/assets/phone-*.png`) | Earlier promo built from real material (mentor, paper figures, team photos, live site on a phone) with sound design: `python tools/social/render_reel.py promo` (about 2.5 min) |
| `tools/academy-survey.gs` | Google Apps Script that writes survey answers to the owner's Google Sheet |
| `tools/serve.py`, `tools/make_*.py`, `tools/layout-audit.js` | Local server, hero-art generators, layout audit |
| `design.md` | Design decisions + numbered work log. **Add a row for every change** |
| `workflow.md` | This handover file |

### Kept out of git (in `.gitignore`)

- `Theme/`: third-party reference artwork. **Never publish it.**
- `screenshots/`
- `.claude/`
- `New Members/`: raw member sign-up files and photos.
- `Social/`: rendered social media files (video, posters, banners, `captions.md`). Re-create them with `tools/social/render.py`.
- `Course AAI/`: the owner's private course planning (`course.md`, `course-outline.md`, photos of handwritten notes).

---

## 2. How we work (the owner's standing rules)

### Change workflow (every change)

1. **Edit** the files. Use Python or `sed` (Bash) for scripted edits, or the Edit tool. **Never PowerShell `Get-Content`/`Set-Content`**: it once re-encoded UTF-8 as cp1252 and garbled `–`, `·` and `৳` (work log step 28).
2. **Check it in the browser pane.** Start `preview_start` with name `insia-site`, open `http://localhost:8080/<page>.html`, and check desktop (1280×900) and phone (`resize_window` preset `mobile`, no horizontal overflow). Reset with preset `desktop` afterwards.
   - Screenshot tip: `.reveal` elements fade in and look dim. Add class `in` and `transition:none` before taking screenshots. In an emulated viewport, scroll with `scrollTo` after setting `document.documentElement.style.scrollBehavior='auto'`.
3. **Bump the cache version** whenever CSS or JS changes. Every HTML page loads `?v=N`; it is now **69**.
   ```bash
   grep -rl "v=69" --include=*.html . | grep -v -e Theme -e screenshots -e "New Members" -e "Course AAI" | xargs sed -i 's/?v=69/?v=70/g'
   ```
4. **Log it** in design.md: a new work-log row `| 107 | | **Owner: …** what changed. Cache v=… |` after the last row (rows sit around line 230), plus a § section for anything big.
5. **Commit** with a short message ending in
   `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`
6. **Push:** `git pull --rebase -q && git push -q`. Always pull first, because GitHub sometimes auto-commits `CNAME`. The internet here sometimes drops; retry in a loop, or in the background.
7. **Wait for live**, then tell the owner it is live:
   ```bash
   for i in $(seq 1 30); do curl -s "https://www.insia-lab.com/team.html?x=$RANDOM" | grep -q "v=69" && { echo LIVE; break; }; sleep 10; done
   ```
   (Use background runs or loops. Foreground `sleep` chains get blocked.)

The owner expects the whole cycle (change → verify → log → commit → push → confirm live) without being asked each time.

### Preferences and limits

- **Style:** simple and elegant, not "AI-looking". White/black themes plus 3 colour themes (Blue / Red / Golden, picked by visitors). Accent colour = `var(--blue)`. Calibri only.
- **Team cards:** no role line under names (the section heading says it), no arrows. The "current role" (`now`) line uses the accent colour, and each `" · "` part goes on its own line.
- **Social videos: no human faces** (owner, 2026-12-20). Use motion graphics, the logo, paper figures and UI shots instead.
- **Photos:** crop to head and shoulders, 720×900 WebP. HEIC files: decode with Windows WPF `BitmapDecoder` via PowerShell → PNG → PIL.
- **Links:** remove tracking parameters. Scholar becomes `https://scholar.google.com/citations?user=ID`. LinkedIn and ResearchGate profile URLs lose their query strings.
- **Privacy:**
  - Never put the owner's personal email or other private details in external requests or public files.
  - Don't search LinkedIn: the owner declined it.
  - Don't bypass bot checks: Google Scholar returned 429 once, and we left it.
- **Ask first** before downloading files. The owner approved specific Google Drive photo downloads once; ask again for new ones.
- **Never type passwords.** The owner signs in themselves.
- **Browsers:**
  - The built-in pane **cannot keep a Google sign-in**. Two attempts failed, so Google Sheets and Apps Script work has to be done by the owner.
  - Claude in Chrome has **never been connected**: `list_connected_browsers` returns an empty list.
- **The owner's Google UI is in Bangla** (e.g. Extensions = এক্সটেনশনসমূহ). Give menu names in English plus the Bangla where helpful.
- **The owner writes short, quick messages with typos.** Read them for intent; if a reading is risky, do the safe version and say so (e.g. "remove for now" means hide or comment out, not delete).

---

## 3. History (condensed)

| When | What happened | Details |
|---|---|---|
| 2026-11-22 | Audited the old Google Sites site (6 pages + hidden PI pages). Studied reference labs (NSA Lab, CSAIL). Wrote the design system. Built the static site with `data.js` as the single content source. Added redirect stubs for old URLs | design.md §1–§4, steps 1–16 |
| 2026-11-22 | Migrated all images off Google Sites (signed URLs returned 403) to local WebP, about 12 MB → 2.5 MB. Re-traced the logo 1:1 | steps 17–22 |
| 2026-11-22/23 | Design rounds driven by owner feedback: v2 "simple and elegant" → v3 NSA-style → v4 retro, Calibri only → v5 white, no news page, "On the bench" + recent-work slider → v6 engraving → v7 black hole → v8 MMLab-style cards → v9 smooth → v10/v11 heroes → golden-ratio spacing → 3 colour themes → animated hero wave → mission & vision | §6b–§6n, steps 23–73 |
| 2026-11-24 | Launched on GitHub Pages and moved the domain. `www` has HTTPS. Clean URLs | §9, steps 74–75 |
| 2026-11-24 → 28 | "Not secure" on the bare domain: GitHub certificate stuck. A JS redirect from `http:` to `https://www…` was added in `main.js` | step 76 |
| 2026-11-28 | Added 16 new undergraduates (8 Level 3, 8 Level 2) in sign-up order, with level badges, shown as unlabelled rows Level 4 / 3 / 2 | §6o, steps 77–78 |
| 2026-11-28 | News + achievement: MIST research grant approved (privacy-preserving handheld fingerprint attendance system), **K. N. Faisal as PI** | step 79 |
| 2026-11-28 | Current roles ("where are they now") for 4 graduates + 4 alumni, supplied by the owner. Cards simplified (no role line, no arrow, accent-coloured `now`, line break at each "·") | steps 80–83 |
| 2026-11-28 | Dr. Rishi Raj Sharma hidden from Mentors (commented out in `data.js`, not deleted). Maisha Tabassum added to Level 2 | steps 84–85 |
| 2026-11-30 → 12-01 | **INSIA Academy** page built from the private `Course AAI/` plan. Iterations: Modules 2–4 → added Module 1, removed Module 4 (Research Methods) → "Waves" → **Cohorts**. Cohort 1 renamed **Neural Foundry** (no signal content). Dates and fees hidden | §6p, steps 86–90 |
| 2026-12-01 | **Pulse survey** built, then connected to the owner's Google Sheet through Apps Script. Live test passed; the thank-you appears within 3 s | §6q, steps 90–92 |

---

## 4. Conversation log (latest sessions, in order)

The owner's requests, close to their words, and what was done. Earlier sessions are covered by design.md steps 1–75.

| # | Owner said | Done | Step |
|---|---|---|---|
| 1 | Site shows "Not secure" | Bare domain moved to A records and a certificate requested (stuck at `new`). Added an http→https JS redirect. HTTPS-only can't be enforced until the certificate exists | 76 |
| 2 | "See New Members folder, add them serially, chronological order, Level 2 and 3 should be distinguishable" | Parsed the sign-up sheets, cropped photos, added 16 members with level badges | 77 |
| 3 | "1yes" (download Level 3 photos from Drive) + "don't give titles of level 3, 2, 4, just separate rows" | Downloaded the photos. One Undergraduate section with 3 rows | 78 |
| 4 | "launch here, lets see" | Showed the site in the browser pane | — |
| 5 | "Commit. And add news: … fingerprint attendance system … approved by MIST Research grant committee" + "Dr. Faisal as PI" | First item in the bench, plus an achievement entry crediting K. N. Faisal (PI) | 79 |
| 6 | "Search what graduates and alumni do now" → "use the pane" → "do it without LinkedIn" | ORCID/ResearchGate searched in the pane; little found | 80 |
| 7 | Owner gave roles: Irtiza (Asst. Engineer, Grameen Shakti), Simin (Lecturer, Prime Univ. + M.Sc. IICT BUET), Siam, Pretom (+ RA at MIST), Arshean (M.Sc. BUET), Raisul Islam ×2 (MTO EPIC Group / Trainee Engineer Fiber@Home), Farhan (Neural Semiconductor) | Added as `now` lines | 81 |
| 8 | "I don't like the arrow. Give the colour of alumni. Remove 'alumni'-like text as heading already says it. Same for others" | Removed the arrow and role line; `now` in the accent colour | 82 |
| 9 | "Proper line breaks … Sadman change colour like them" | Line break at each " · "; Sadman's text moved to `now` | 83 |
| 10 | "Remove Rishi Sir for now!" | Mentor entry commented out (easy to restore) | 84 |
| 11 | Photo + links for **Maisha Tabassum**, Level 2 | Added at the end of the Level 2 row | 85 |
| 12 | "Separate page named INSIA Academy, demo course page … module 2, 3, 4 only for now. Inquiry survey later" | `academy.html` + `academy.js`, nav link "Academy" | 86 |
| 13 | "Give module 1 also, remove the methods" | Module 1 (AI 01) added, Module 4 Research Methods removed | 87 |
| 14 | "Don't want to call them typical course … something unique e.g. Cohorts … first course name is very common" | Tried "Waves": Signals to Neurons / Attention & Beyond / Paper Studio | 88 |
| 15 | "give cohort" | Renamed to Cohorts 1–3 | 89 |
| 16 | "Don't give Signals to Neurons, I'm not teaching signal here" + "for now hide the timelines and money" + "top class survey form, data helpful to launch" | Cohort 1 → **Neural Foundry**, all signal wording removed; `SHOW` switch hides dates and fees; 4-step pulse survey page + Apps Script receiver | 90 |
| 17 | "Walk me through it" → shared the Sheet link → "Do it by yourself" | The pane couldn't hold the Google sign-in; Chrome extension not connected; the owner did the 5 steps | — |
| 18 | Apps Script "An error occurred" dialog | Advised: run `doGet` in the editor first to get the permission screen, then deploy (works); Incognito with one account if it fails | — |
| 19 | Sent the web-app `/exec` URL | Connected `ENDPOINT`; 3 test rows sent and confirmed by the owner ("rows are there"); send-speed fix | 91–92 |
| 20 | "Make a workflow.md … so another Claude session can continue" | This file | 93 |
| 21 | "Neural Foundry 1–4 good; 5th attention, 6th sequence modelling, 7th segmentation, 8th project … survey too redundant, 2 pages, don't ask what money they want, but give the necessary information" | Classes reordered; survey cut to 2 pages with an info strip; fee question removed | 94 |
| 33 | "I really liked their image showing idea with animations (ieeensusb.org/panels). Do it for me, don't push, first let me see" → "Publish it" | Animated full-photo team cards | 106 |
| 32 | "Sadman, Pretom, Siam, Simin, Aabira: Lecturer in EEE, MIST" | Role added as the first line of the five cards | 105 |
| 31 | "Omio name changed: Md. Mehedi Hasan Bhuiyan / Aabira graduate lab member / Sadman also graduate lab member" | Name updated; both moved to Graduate Lab Members; Research Assistant section removed | 104 |
| 30 | "Update website: Level 3 Students" (Tasfia Rahman Priyota, Nusaiba Ahmed Naisha) | Both added to the Level 3 row | 103 |
| 29 | "Where is the 19 second video, give me a subfolder, submission ready" / "Submission ready folder for survey form" / "Give white versions also" / "Course module also in one page" | `registration-video-final/` and `survey-form-final/` folders, white posters, one-page course modules (A4, white and dark) | 102 |
| 28 | "This video will be used for registration. For now a poster and link with amazing copywriting for post and WhatsApp msg to deliver the survey" | Survey posters, link previews, per-channel tracked links, a full EN/বাংলা copy kit and a launch plan | 101 |
| 27 | "Great, use it" → "too fast, let it be 18-20 sec, a little slow with breathing space" | Paced 18.75 s promo v3 with a new build bar and slower drop | 100 |
| 26 | "No human face … use other animation, hook, intros … mediocre music, no visual and audio effects that capture the audience" | Face-free promo v2 with a new produced-sounding track, glitch/shake/flash camera effects, logo sting and a beat-drop word sequence | 99 |
| 25 | "This is just random animation and scrolling" + reference promo + video-skills list | Real-material promo (`promo-15s`) with a problem hook, mentor proof, paper b-roll, cohort cards, team faces, phone tap, whip-pans and sound design | 98 |
| 24 | "Add proper music, open and closed loop hook + attention, 10–15 second videos … top high quality reel fully engineered to make people click" | 15 s and 11 s reels at 60 fps with an original beat-synced track, open-loop hook, seamless loop, hook covers, click-focused captions | 97 |
| 23 | "Make a 5 second shorts … posters and banners … captions … final link" (+ links to three skill repos) | `insia-lab.com/join`; 5-second short, 8 posters/banners and captions in `Social/INSIA-Academy/` | 96 |
| 22 | "Give a cool animated style intro to academy at top. No preview now, it will be live" + "bg rapid neurons, complementary colouring for every scenario" | Animated neural-network hero with rapid pulses in accent + complementary colours for every theme; Preview note removed | 95 |

---

## 5. Current state (2026-12-07)

- **Live and working:** all pages, 3 colour themes, animated hero, team with Level 4/3/2 rows, Academy page, pulse survey.
- **Team mentors:** only Dr. Faisal is shown. Dr. Rishi Raj Sharma is commented out in `data.js` (`team.mentors`); remove the `/* … */` markers to restore him.
- **Academy (`academy.html` + `assets/js/academy.js`):**

| Cohort | Name | Code | Content | Hidden data (in the file, not shown) |
|---|---|---|---|---|
| 1 | **Neural Foundry** | AI 01 | Deep learning foundations, 8 classes | 13 Dec – 6 Jan, Sun & Wed 6–8 pm, fee 2,500 (MIST) / 3,000 ৳, 60 seats |
| 2 | **Attention & Beyond** | AAI 02 | Transformers, GenAI, LLMs, 8 classes | 10 Jan – 3 Feb 2027, fee 3,000 / 3,500 ৳, 30 seats |
| 3 | **Paper Studio** | M 03 | Mentored research paper: conference or journal track | from 7 Feb, 5,000 / 10,000 ৳ |

  - **Top of page:** animated hero (`.acad-hero`): a canvas neural network with rapid firing pulses in the theme accent plus its complementary colour (works in all 3 themes, light and dark), rise-in text, rotating "From zero to …" line. No Preview note: the page is official.
  - **Neural Foundry class order:** 1 ML→DL, 2 Neural networks, 3 CNNs, 4 Encoder–decoders, 5 Attention, 6 Sequence modelling, 7 Segmentation & detection, 8 Project.
  - The seat counts are still shown.
  - Research Methods (old Module 4) and the optional ML module are **not** on the page. Their plan is in `Course AAI/course-outline.md` §4 and §8.
- **Survey (`academy-survey.html` + `assets/js/survey.js`):**
  - Live and collecting answers into the owner's Google Sheet **"INSIA Academy – Pulse Survey"**, tab **Responses**.
  - **Two pages, about 2 minutes** (step 94):
    1. About you: name, email, WhatsApp, institution, stage, department, Python/AI experience, computer
    2. Your plan: cohorts (with what/for-whom text), main goal, in person / online / either, days, times, start, likelihood 1–5, how heard, comments, consent
  - **No money question:** the owner doesn't want to ask what fee students want, or show prices yet. An info strip at the top says what each cohort gives, and that the schedule and fees will be shared later.
  - **Channel tracking:** links like `insia-lab.com/join?s=wa` save `src:wa` in the Sheet's `track` column. Codes: wa, dm, cr, st, fb, ig, li, em, qr, mod (course-modules page QR).
  - Field ids reuse the Sheet's existing columns. Columns such as `fee`, `topics`, `hours` stay empty for new answers. `ml` now means overall Python/AI experience.
  - Includes a honeypot field, draft autosave and a 3-second thank-you.
  - Only the owner can open the Sheet. Claude cannot see the answers unless the owner shares or exports them.
- **HTTPS:**
  - `www.insia-lab.com` is fine.
  - The certificate for `insia-lab.com` (bare domain) is **still `new`** as of 2026-12-07. Pages `https_enforced` is false.
  - The JS redirect covers http visitors on the www host. https://insia-lab.com itself does not connect.

---

## 6. What's next (open items)

**Waiting on the owner**
1. **Survey results:** when responses come in, the owner exports the Sheet (File → Download → CSV) or shares it. Then summarise:
   - demand per cohort,
   - level and background,
   - GPU access,
   - preferred format, days and times,
   - start dates,
   - sign-up drivers,
   - channels,
   - likelihood.

   Use the summary to set the schedule and fees.
2. **Turn dates and fees back on** once decided: set `SHOW = { dates: true, fees: true }` in `academy.js`, update the dates and fees in `MODULES`, then bump the cache, log, commit and push.
3. **Registration:** after the survey, the owner may want a registration or payment flow. Not designed yet. Ask before building anything that takes payments.
4. **Current roles still missing** for: Nur Md Atiquzzaman, Arnob Ghosh, Anindya Tirtha, Nasiruddin Himel (add `now: "…"` in `data.js`).
5. **Spellings to confirm:** "Farhan" = Saquib Farhan; "Neural Semiconductor"; "Grameen Shakti"; "Management Trainee Officer @ EPIC Group".
6. **Rishi Sir:** restore when the owner asks.

**Technical**

7. **Bare-domain certificate stuck since 2026-11-24.** Check with:
   ```bash
   gh api repos/knfaisal/insia-lab-website/pages --jq '{status, https_enforced, cert: .https_certificate.state}'
   ```
   Next try: in repo Settings → Pages, remove the custom domain, save, re-add `www.insia-lab.com`. Or the owner contacts GitHub Support. When the state is `approved`/`issued`:
   ```bash
   gh api -X PUT repos/knfaisal/insia-lab-website/pages -F https_enforced=true
   ```
   Then test `https://insia-lab.com`.
8. **Changing survey questions:** edit `STEPS` in `survey.js` **and** `HEADERS` in `tools/academy-survey.gs`. The owner pastes the new script in Apps Script, then Deploy → Manage deployments → ✎ → **New version**. The URL stays the same.
9. **Optional:** a figure for the "Single-Channel Wearable EEG" news item. design.md §7 (go-live checklist) is outdated: everything except HTTPS on the bare domain is done.

**Course planning (private, in `Course AAI/course.md`):** these are the owner's decisions, not website tasks:
- Module 3 fee for MIST vs others
- eligible MIST levels
- authorship, affiliation and no-guaranteed-acceptance policies
- TAs and GPUs
- what "IEEE Sensors June 18" refers to
- the Ramadan and Eid plan

---

## 7. Recipes

| To… | Do |
|---|---|
| Add a team member | Crop the photo to 720×900 WebP into `assets/img/team/<name>.webp`. Add `{ name, photo, links: [...] }` to the right group or row in `team.groups` (`data.js`); Undergraduate uses `rows: [{level, people}]`. Optional `now: "Role @ Org · Second line"` |
| Add news / bench item | Add an object to the top of `news` or `bench.items` in `data.js`. News images go in `assets/img/news/` |
| Add a paper | Add an object to `publications` in `data.js` |
| Change Academy content | Edit `MODULES` in `assets/js/academy.js`. Page-level text, the path strip and the certificate table are in `academy.html` |
| Change survey questions | Edit `STEPS` in `assets/js/survey.js`. Reuse an existing column id from `HEADERS` in `tools/academy-survey.gs` when you can (no redeploy needed); a brand-new id needs `HEADERS` updated and the owner to redeploy a new version (see §6, item 8) |
| Add a nav page | Add it to `NAV` in `assets/js/main.js`. Give the new page `data-page="<name>"` and the same head/script tags as the other pages (current `?v=`) |
| Colours / fonts | `:root` tokens at the top of `style.css`. Theme overrides are in later blocks. Keep Calibri |
| Check the deploy | `gh api repos/knfaisal/insia-lab-website/pages`, and curl the live file for the new `v=` |
