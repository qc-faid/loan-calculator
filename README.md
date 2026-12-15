# Queens College Federal Loan Estimator

A free, step-by-step calculator that helps Queens College students estimate how much they may be able to borrow in **Federal Direct Subsidized and Unsubsidized Loans** for a Fall/Spring school year. Under the federal loan rules in the One Big Beautiful Bill Act (OBBBA), Direct Loans are reduced for students who take fewer than full-time credits. This tool shows students what that means for them before they register or change their schedule.

**Live calculator:** https://qc-faid.github.io/loan-calculator/

It is maintained by the Queens College Office of Financial Aid Services and linked from the office's loans page. It is an **estimate only**. Final eligibility and loan amounts are always determined by the Office of Financial Aid Services after a student submits a Direct Loan application.

---

## Contents

1. [What students see](#what-students-see)
2. [How the estimate is calculated](#how-the-estimate-is-calculated)
3. [The printout](#the-printout)
4. [Files in this project](#files-in-this-project)
5. [How to make changes](#how-to-make-changes)
6. [Checking a change before and after it goes live](#checking-a-change-before-and-after-it-goes-live)
7. [Technical details](#technical-details)

---

## What students see

### The top of the page

- Queens College / CUNY logo
- **Federal Loan Estimator** title
- Two short paragraphs: what the calculator does, and an **Important:** note that it is for planning only and is not a loan offer

### The questions (one per screen)

A "Question X of 6" progress bar sits at the top. Answers are large cards that work on a phone or a computer. Each question screen has a **Back** button and a small **Disclaimer** under the Continue button.

| # | Question | Who sees it | Notes |
|---|----------|-------------|-------|
| 1 | Are you an undergraduate or a graduate student? | Everyone | |
| 2 | FAFSA dependency status (Dependent or Independent) | Undergraduates | Hint points students to their FAFSA Submission Summary |
| 3 | Class level: Freshman, Sophomore, Junior, Senior, or **I'm not sure** | Undergraduates | "I'm not sure" opens a box for **credits earned**; the class level is worked out right away (0–29 Freshman, 30–59 Sophomore, 60–89 Junior, 90+ Senior) |
| 4 | Do any of these situations apply to you? | Everyone | Students must pick at least one (see below) |
| 5 | How many credits are you taking? | Everyone | Fall and Spring boxes, or one box if the loan is for one semester only |
| 6 | How much would you like to borrow? | Everyone | Optional; leave blank to see the most they can borrow |

Graduate students skip questions 2 and 3 and go straight to question 4.

**Question 4 options**

| Option | Who sees it | What it does |
|--------|-------------|--------------|
| I only want a Subsidized loan | Undergraduates | Shows only the Subsidized amount |
| I only need a loan for one semester (Fall or Spring) | Undergraduates | Calculates a loan for that one semester |
| I'm graduating this school year (Fall or Spring) | Undergraduates | Fall: Fall credits are measured against a full year. Spring: works like a normal year |
| I'm graduating this school year (Fall or Spring) | Graduate students | Calculates a loan for the last semester only |
| None of these apply to me | Everyone | Normal Fall + Spring estimate; always the last option |

"One semester" and "graduating" (undergraduate) cannot both be chosen; picking one clears the other. Picking "None of these apply to me" clears everything else.

### The results screen

- **Headline:** the most the student may be able to borrow. If they entered an amount, it says whether they can borrow it, shows "You asked for" next to "The most you can borrow", and explains the difference in a green (fits) or orange (over the limit) line.
- **Status line:** for example "Full time · 100% of the yearly limit" or "Graduating in Fall · 63% of the yearly limit". If part time, a line explains how much lower the limit is than the full amount.
- **Your loans for the school year:** Subsidized, Unsubsidized and Total, each with a one-line explanation. When the whole loan is paid in one semester, this reads "Your loans for the Fall semester" / "Total for the Fall semester" instead.
- **Your loan by semester:** a card for Fall and a card for Spring (red border, light red fill). If the loan is paid in only one semester, only that semester's card is shown.
- A short note that the amounts are estimates, pointing students to **Important information**.
- **See how we calculated this:** four numbered steps (yearly limit, enrollment, loan, split between semesters), the Subsidized/Unsubsidized/Total table and the disclaimer.
- **Your answers**, each with a **Change** link back to that question.
- **What do these words mean?** A short glossary.
- **Print or save as PDF** and **Start over** buttons, followed by the full disclaimer.

### The bottom of every screen

- **Important information** (expandable) — eligibility, enrollment, other loan types, fees, and notes about the calculator, in five groups
- **How this estimate works** (expandable) — full-time enrollment, enrollment percentage, estimated loan amount, half-time requirement, how the loan is divided, and undergraduate grade levels
- Footer: office name and address, **Contact Financial Aid** link, and **Version X · Last updated** line

Answers are **not saved** anywhere. Nothing is sent to a server, and refreshing the page starts over.

---

## How the estimate is calculated

All of the math lives in `js/calculator.js`, in the function `compute()`.

### 1. Yearly loan limits

Set at the very top of `js/calculator.js`.

| Student | Class level | Yearly total | Of which Subsidized (max) |
|---------|-------------|-------------:|--------------------------:|
| Dependent undergraduate | Freshman | $5,500 | $3,500 |
| | Sophomore | $6,500 | $4,500 |
| | Junior / Senior | $7,500 | $5,500 |
| Independent undergraduate | Freshman | $9,500 | $3,500 |
| | Sophomore | $10,500 | $4,500 |
| | Junior / Senior | $12,500 | $5,500 |
| Graduate student | — | $20,500 | Unsubsidized only |

If a student chooses **Subsidized only**, their yearly limit is the Subsidized maximum for their class level.

### 2. Full time and the enrollment percentage

| | Full time per semester | Full time per year | Half time per semester |
|---|---:|---:|---:|
| Undergraduate | 12 | 24 | 6 |
| Graduate | 9 | 18 | 4.5 |

**Enrollment percentage** = (Fall credits + Spring credits) ÷ full time for the year, rounded to a whole percent and capped at 100%. Extra credits in one semester can make up for fewer in the other.

**Estimated loan** = yearly limit × enrollment percentage, worked out separately for Subsidized and Unsubsidized.

Example: dependent freshman, 9 + 9 credits → 18 ÷ 24 = 75% → $5,500 × 75% = **$4,125**.

### 3. Half-time rule

A loan can only be paid for a semester in which the student is at least half time. Credits in a semester below half time still count toward the enrollment percentage, but that semester gets no loan money. If neither semester is at least half time, the student is shown as not eligible with those credits.

### 4. How the loan is divided between Fall and Spring

- **Both semesters at least half time:** the loan is split **equally**. If it does not split evenly, **Spring gets the extra $1** (for example $4,125 → Fall $2,062, Spring $2,063).
- **Only one semester at least half time:** the whole loan is paid in that semester, and it cannot be more than **half** the yearly limit.

### 5. Special situations

- **One semester only (undergraduate):** the limit is half the yearly limit; the percentage is that semester's credits ÷ 12.
- **Graduating in Fall (undergraduate):** Fall credits ÷ **24** (a full year), the whole loan is paid in Fall, and it **may be more than half** the yearly limit. Example: independent senior, 15 credits → 15 ÷ 24 = 63% × $12,500 = **$7,875**.
- **Graduating in Spring (undergraduate):** works like a normal year (Fall + Spring credits ÷ 24, split equally).
- **Graduating (graduate student):** the limit is half the yearly limit; the percentage is the last semester's credits ÷ 9.

### 6. Amount requested (optional)

If the student enters an amount, it is compared with the most they can borrow. If it fits, the estimate shows the amount they asked for, using Subsidized first. If it is more than the limit, the estimate shows the limit.

### What it does not check

The calculator does **not** check cost of attendance, other aid, financial need for Subsidized Loans, remaining annual or lifetime (aggregate) borrowing limits, Satisfactory Academic Progress, program eligibility, Parent PLUS, Grad PLUS, summer, or Pell/TAP/Excelsior and other aid. The **Important information** section tells students this.

---

## The printout

**Print or save as PDF** (or the browser's own Print) produces a formal, usually two-page document:

1. Header: **Federal Loan Estimator** and the office name, with a red line
2. **Your answers** — a two-line summary
3. The four numbered calculation steps and the Subsidized/Unsubsidized/Total table
4. The disclaimer, in a box
5. **Important information** and **How this estimate works**, as numbered, left-aligned points
6. A footer on every page: "Queens College Office of Financial Aid Services · Estimate only — not an official financial aid offer" and "Page X of Y"

Printing opens these sections automatically and closes them again afterwards. Page numbers in the footer appear in Chrome, Edge and Safari (Firefox prints without them).

---

## Files in this project

| File | What it holds |
|------|---------------|
| `index.html` | All of the wording: title and intro paragraphs, questions and answer choices, results labels, Important information, How this estimate works, disclaimers, footer |
| `css/styles.css` | Look and layout: Queens College colors and font, spacing, phone/tablet/desktop sizes, and the printout layout (the `@media print` sections) |
| `js/calculator.js` | Loan limits, the step-by-step question flow, the math, the results screen, the worksheet, and print behavior |
| `README.md` | This guide |

There is no build step and nothing to install. The three files are served as they are.

---

## How to make changes

You can edit any file directly on GitHub (open the file, click the pencil icon, edit, then **Commit changes**), or in VS Code:

1. Clone the repository: `https://github.com/qc-faid/loan-calculator.git`
2. Make your edit and save.
3. In **Source Control**, write a short message, click **Commit**, then **Sync Changes**.

The live site updates about a minute after a commit.

### Always raise the version number

Browsers keep copies of the style and script files. Every time you change **`css/styles.css`** or **`js/calculator.js`**, open **`index.html`** and raise the version number in **three places** so students get the new files:

```html
<link rel="stylesheet" href="css/styles.css?v=1.51">
<script src="js/calculator.js?v=1.51"></script>
<p class="f-ver">Version 1.51 · Last updated December 2026</p>
```

For example, change all three from `1.51` to `1.52`. Update "Last updated" when the month changes.

### Common edits

| To change… | Edit… |
|------------|-------|
| Title or intro paragraphs | `index.html`, the `<section class="band">` near the top |
| A question, hint or answer choice | `index.html`, the `<section class="step" data-step="…">` for that question |
| Important information / How this estimate works | `index.html`, the `<div class="info">` near the bottom (one `<li>` per point; `class="gap"` starts a new group) |
| Disclaimers | `index.html`: `q-disc` (question screens), `disclaimer` (under Start over), `ws-disc` (in the worksheet), `disc-sm` (under the semester cards), `print-foot` (printout) |
| Footer | `index.html`, the `<footer>` at the bottom |
| Yearly loan limits or full-time credits | Top of `js/calculator.js` (`UG`, `GR`, `UG_FT`, `GR_FT`) |
| The credits question hint | `js/calculator.js`, search for `credHelp` |
| Worksheet wording | `js/calculator.js`, the `sheet()` function |
| Colors, sizes, spacing | `css/styles.css` (colors are at the top as `--red`, `--ink`, etc.) |
| Printout layout | `css/styles.css`, the `@media print` sections at the end |

---

## Checking a change before and after it goes live

After committing, wait about a minute, then open the live calculator and press **Ctrl + Shift + R** (Windows) or **Cmd + Shift + R** (Mac) to load the newest version. Confirm the footer shows the new version number.

A quick check that covers the main paths:

| Try | Expect |
|-----|--------|
| Dependent freshman, 12 + 12 credits | $5,500: Fall $2,750, Spring $2,750 |
| Dependent freshman, 9 + 9 credits | $4,125: Fall $2,062, Spring $2,063 |
| Dependent freshman, 12 + 3 credits | $2,750 in Fall only (half the yearly limit); only the Fall card shows |
| Class level "I'm not sure", 45 credits earned | Shown as Sophomore; dependent full time = $6,500 |
| Independent senior, graduating in Fall, 15 credits | $7,875 in Fall |
| One semester only (Spring), 12 credits | $2,750; "Total for the Spring semester"; only the Spring card shows |
| Any result → Print | Two pages with answers, math, disclaimer box, numbered Important information |
| Narrow the browser window to phone width | Nothing runs off the side of the screen |

---

## Technical details

- Plain HTML, CSS and JavaScript; no frameworks and no build tools.
- Hosted free on **GitHub Pages** from the `main` branch of `qc-faid/loan-calculator`. GitHub may keep a copy of a page for up to 10 minutes, so a change can take a few minutes to appear for everyone.
- Fonts: Aptos where installed, otherwise Figtree (loaded from Google Fonts), then system fonts.
- The Queens College logo and icon are loaded from qc.cuny.edu.
- Nothing is stored in the browser and nothing is sent anywhere.
- Works on phones, tablets and computers.

## Questions

Contact the Queens College Office of Financial Aid Services:
https://www.qc.cuny.edu/faid/contact-us/
