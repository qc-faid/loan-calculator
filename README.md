# Queens College 2026–27 Federal Direct Loan Estimator

A free, one-page calculator that helps Queens College students estimate how much they may be able to borrow in **Federal Direct Subsidized and Unsubsidized Loans** for the 2026–27 school year.

**Live calculator:** https://tasfiahossain.github.io/qc-loan-calculator/

It is linked from the Queens College Office of Financial Aid Services loans page.

---

## What students can do with it

The calculator walks students through **one question at a time**, with a progress bar at the top ("Question 2 of 6"). Answers are large cards students can tap on a phone or click on a computer. Picking an answer moves to the next question automatically, and a **Back** button lets them go back. It takes about a minute. Nothing is submitted or sent anywhere.

**The questions:**

1. **Undergraduate or graduate?**
2. **Undergraduates:** FAFSA dependency status (dependent or independent), then class level (freshman to senior).
   **Graduate students:** program type (graduate or professional).
3. **Do any of these apply?** Students check any that fit, or just continue:
   - Parent was denied a Parent PLUS Loan (dependent undergraduates get the higher independent limits)
   - Subsidized loan only
   - Loan for one semester only (undergraduates who are not graduating)
   - Last semester before graduating (graduate students)

   Professional-program students skip this question, since none of these apply to them.
4. **How many credits?** Fall and spring, or just one semester if they chose a one-semester loan.
5. **How much would you like to borrow?** Optional. Leaving it blank shows the most they can borrow.

**The results screen shows:**

- The **total** they may be able to borrow in large type
- A panel listing each loan (**Subsidized**, **Unsubsidized** and the **total**) with a one-line explanation of each. Loans that don't apply, such as Subsidized for graduate students, are hidden.
- Plain-language notes, such as "Fall is below half time" or "The amount you want fits within your limit"
- **See how we calculated this**: a step-by-step worksheet with every calculation
- **Your answers**, each with a **Change** link that jumps back to that question
- **What do these words mean?**: a short glossary of *subsidized*, *unsubsidized*, *half time* and *prorated*
- **Print or save as PDF** (prints just the worksheet) and **Start over**

Answers are remembered in the student's own browser, so their choices are still filled in if they come back. **Start over** clears them.

> **This is an estimate, not a loan offer.** A student's actual loan also depends on cost of attendance, other aid, enrollment and loan history. Official amounts appear on the student's financial aid offer.

---

## How the estimate is calculated

### 1. Yearly loan limits (2026–27)

**Undergraduates.** The first number is the total yearly limit. The amount in parentheses is the most of that total that can be Subsidized.

| Class level | Dependent | Independent (or parent denied PLUS) |
|---|---|---|
| Freshman | $5,500 ($3,500 Sub) | $9,500 ($3,500 Sub) |
| Sophomore | $6,500 ($4,500 Sub) | $10,500 ($4,500 Sub) |
| Junior / Senior | $7,500 ($5,500 Sub) | $12,500 ($5,500 Sub) |

**Graduate and professional students** (Unsubsidized only):

| Program | Yearly limit |
|---|---|
| Graduate | $20,500 |
| Professional | $50,000 |

### 2. Adjusting for enrollment (proration)

Full time is **24 credits a year for undergraduates** and **18 credits a year for graduate students**.

- **Full year:** (fall credits + spring credits) ÷ full-time credits gives a percentage. At 100% or more, the student gets the full limit. Below 100%, the limit is reduced to that percentage, rounded to the nearest whole percent.
  *Example: 9 + 9 = 18 credits ÷ 24 = 75%, so a dependent freshman gets 75% of $3,500 Sub and $2,000 Unsub.*
- **Only one semester has credits:** the credits are still divided by a full year (24 or 18).
- **One-semester or last-semester loan:** the limit is cut in half, and the credits are divided by one semester of full time (12 for undergraduates, 9 for graduate students). This fraction is not rounded.

### 3. Half-time rule

A loan can only be paid out for a semester in which the student is at least **half time**: 6 credits for undergraduates and 4.5 for graduate students. If neither semester is half time, the student is shown as not eligible.

### 4. Amount requested

If the student enters an amount, the calculator says whether it fits. Subsidized is used first and the rest is Unsubsidized. If the request is over the limit, the student sees the most they can borrow.

### What it does not check

The calculator does not check lifetime (aggregate) limits or the rules for legacy borrowers. A student who is close to their lifetime limit, or who keeps the older limits as a legacy borrower, may be offered a different amount.

---

## Updating the calculator for a new school year

Everything is in one file, `index.html`. All loan limits are grouped near the top of the `<script>` section under the comment **"Update these numbers each award year"**:

```js
var UG = { dep:{...}, ind:{...} };            // undergraduate yearly limits: [total, Subsidized max]
var GR = {graduate:20500, professional:50000}; // graduate yearly limits (Unsubsidized only)
var UG_FT = 24, GR_FT = 18;                    // full-time credits per year
```

To update for a new year:

1. Open `index.html` on GitHub and click the pencil icon (**Edit**).
2. Change the numbers above, and update the year in the page title, headings and labels (search for `2026`).
3. Update the tables in this README so they match.
4. Click **Commit changes**. The live page updates within a minute or two.

---

## Technical details

- **One self-contained file.** Plain HTML, CSS and JavaScript, with no frameworks, build step or server.
- **Hosting:** GitHub Pages, served from the `main` branch.
- **Privacy:** no data is collected or sent anywhere. Answers are saved only in the student's own browser (`localStorage`) and can be cleared with **Start over**.
- **Accessibility:** keyboard friendly with visible focus outlines, labeled fields, results announced to screen readers, and large touch targets for phones.
- **Works on phones, tablets and computers.** Everything sits in one centered column.
- **Design:** minimal and centered, with Queens College branding: the official QC + CUNY logo, a grey title band with the red QC chevrons, and the dark QC-style footer. Queens College red is used for accents.
- **Logo:** loaded directly from the Queens College website, so it always matches the approved file. If that image ever moves, the page shows "Queens College" in text instead. To change it, update the logo address near the top of `index.html`.
- **Fonts:** Aptos on devices that have it (such as Windows with Microsoft Office). Everywhere else it uses Figtree, a free Google font with a very similar look. Aptos itself can't be hosted on a website because it is licensed by Microsoft.

## Questions

Contact the Queens College Office of Financial Aid Services: https://www.qc.cuny.edu/faid/contact-us/
