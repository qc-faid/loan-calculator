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
   - "Legacy" borrower who keeps the limits from before July 1, 2026
   - Has borrowed federal student loans before
4. **How many credits?** Fall and spring, or just one semester if they chose a one-semester loan.
5. **How much have you borrowed so far?** Only shown if they said they've borrowed before. Used to check lifetime (aggregate) limits.
6. **How much would you like to borrow?** Optional. Leaving it blank shows the most they can borrow.

**The results screen shows:**

- The **total** they may be able to borrow in large type, split into **Subsidized** and **Unsubsidized**
- Plain-language notes, such as "Fall is below half time" or "You're close to your lifetime limit"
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

| Program | Yearly limit | Program lifetime limit |
|---|---|---|
| Graduate | $20,500 | $100,000 |
| Professional | $50,000 | $200,000 |
| Legacy borrower (either type) | $20,500 | $138,500 ($224,000 for eligible health programs), including undergraduate loans |

The lifetime limit for all federal student loans combined is **$257,500**. It does not apply to legacy borrowers while they finish their program on time.

**Undergraduate lifetime limits:** $31,000 for dependent students and $57,500 for independent students. No more than $23,000 of either can be Subsidized.

### 2. Adjusting for enrollment (proration)

Full time is **24 credits a year for undergraduates** and **18 credits a year for graduate students**.

- **Full year:** (fall credits + spring credits) ÷ full-time credits gives a percentage. At 100% or more, the student gets the full limit. Below 100%, the limit is reduced to that percentage, rounded to the nearest whole percent.
  *Example: 9 + 9 = 18 credits ÷ 24 = 75%, so a dependent freshman gets 75% of $3,500 Sub and $2,000 Unsub.*
- **Only one semester has credits:** the credits are still divided by a full year (24 or 18).
- **One-semester or last-semester loan:** the limit is cut in half, and the credits are divided by one semester of full time (12 for undergraduates, 9 for graduate students). This fraction is not rounded.

### 3. Half-time rule

A loan can only be paid out for a semester in which the student is at least **half time**: 6 credits for undergraduates and 4.5 for graduate students. If neither semester is half time, the student is shown as not eligible.

### 4. Lifetime (aggregate) limits

If the student enters what they have already borrowed, the calculator subtracts it from their lifetime limits. If that leaves less than the yearly amount, the estimate is lowered and the student sees how much will be left for future years.

### 5. Amount requested

If the student enters an amount, the calculator says whether it fits. Subsidized is used first and the rest is Unsubsidized. If the request is over the limit, the student sees the most they can borrow.

---

## Updating the calculator for a new school year

Everything is in one file, `index.html`. All loan limits are grouped near the top of the `<script>` section under the comment **"Update these numbers each award year"**:

```js
var UG = { dep:{...}, ind:{...} };       // undergraduate yearly limits
var UG_AGG = {dep:31000, ind:57500};     // undergraduate lifetime limits
var UG_SUB_AGG = 23000;                  // undergraduate Subsidized lifetime limit
var GR = {graduate:[20500,100000], professional:[50000,200000]};
var GR_LEGACY_YEARLY = 20500, GR_LEGACY_AGG = 138500, GR_LEGACY_HEALTH_AGG = 224000;
var LIFETIME = 257500, UG_FT = 24, GR_FT = 18;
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
- **Accessibility:** keyboard friendly with visible focus outlines, labeled fields, live-updating results announced to screen readers, and large touch targets for phones.
- **Works on phones, tablets and computers.** The layout stacks into one column on small screens.
- **Fonts:** Open Sans and Ubuntu from Google Fonts, to match the Queens College website.

## Questions

Contact the Queens College Office of Financial Aid Services: https://www.qc.cuny.edu/faid/contact-us/
