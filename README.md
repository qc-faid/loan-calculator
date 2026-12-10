# Queens College 2026–27 Federal Direct Loan Estimator

A free calculator that helps Queens College students estimate how much they may be able to borrow in **Federal Direct Subsidized and Unsubsidized Loans** for the 2026–27 school year. Starting in 2026–27, federal Direct Loans are reduced for students taking fewer than full-time credits, and this tool shows students what that means for them before they register or change their schedule.

**Live calculator:** https://qc-faid.github.io/loan-calculator/

It is maintained by the Queens College Office of Financial Aid Services and linked from the office's loans page.

---

## What students see

The calculator asks **one question at a time**, with a progress bar at the top. Answers are large cards students can tap on a phone or click on a computer. Picking an answer moves to the next question automatically, and a **Back** button lets them go back.

**The questions:**

1. **Undergraduate or graduate?**
2. **Undergraduates:** FAFSA dependency status (dependent or independent), then **credits earned so far**. The grade level for loans is worked out from credits earned and shown right away (see the table below). **Graduate students:** program type (graduate or professional).
3. **Do any of these situations apply to you?** Students must pick at least one:
   - None of these apply to me (most students)
   - I only want a Subsidized loan (undergraduates)
   - I only need a loan for one semester, and I'm not graduating (undergraduates)
   - I'm graduating this school year and only need a loan for my last semester (graduate students)

   Professional-program students skip this question, since none of these apply to them.
4. **How many credits are you taking?** Fall and Spring, or just one semester if they chose a one-semester loan.
5. **How much would you like to borrow?** Optional. Leaving it blank shows the most they can borrow.

**The results screen shows:**

- The **total** they may be able to borrow, in large type, and how much less it is than the full amount if they are part time
- Each loan (**Subsidized**, **Unsubsidized**, **Total**) with a one-line explanation
- The **Fall** and **Spring** amounts
- Plain-language notes, such as "Fall is below half time"
- **See how we calculated this:** a step-by-step worksheet
- **Your answers**, each with a **Change** link
- **What do these words mean?:** a short glossary
- **Print or save as PDF** and **Start over**

Below the questions on every screen are two expandable sections, **How this estimate works** and **Important information**, followed by the office's contact details.

> **This is an estimate, not a loan offer.** A student's actual loan also depends on cost of attendance, other aid, financial need, remaining borrowing limits and the amount they choose to borrow. The Office of Financial Aid Services makes the final determination.

---

## How the estimate is calculated

### 1. Yearly loan limits (2026–27)

**Undergraduates.** The first number is the total yearly limit. The amount in parentheses is the most of that total that can be Subsidized.

| Grade level | Credits earned | Dependent | Independent |
|---|---|---|---|
| First-year | 0–29 | $5,500 ($3,500 Sub) | $9,500 ($3,500 Sub) |
| Second-year | 30–59 | $6,500 ($4,500 Sub) | $10,500 ($4,500 Sub) |
| Third-year | 60–89 | $7,500 ($5,500 Sub) | $12,500 ($5,500 Sub) |
| Fourth-year | 90+ | $7,500 ($5,500 Sub) | $12,500 ($5,500 Sub) |

**Graduate and professional students** (Unsubsidized only):

| Program | Yearly limit |
|---|---|
| Graduate | $20,500 |
| Professional | $50,000 |

### 2. Enrollment percentage

Full time is **24 credits a year for undergraduates** (12 per semester) and **18 credits a year for graduate students** (9 per semester).

(Fall credits + Spring credits) ÷ full-time credits gives the enrollment percentage, rounded to the nearest whole percent and capped at 100%. The yearly limit is multiplied by that percentage.

*Example: a dependent second-year student taking 9 + 12 = 21 credits is at 21 ÷ 24 = 88%, so the estimate is 88% of $6,500 = $5,720 ($3,960 Sub + $1,760 Unsub).*

### 3. Half-time rule

A loan can only be paid for a semester in which the student is at least **half time**: 6 credits for undergraduates, 4.5 for graduate students. Credits in a below-half-time semester still count toward the enrollment percentage. If neither semester is half time, the student is shown as not eligible.

### 4. How the loan is divided between Fall and Spring

- **Both semesters at least half time:** Fall gets a share based on its credits (estimate × Fall credits ÷ total credits), but no more than half the yearly maximum. Spring gets the rest.
  *Example above: Fall = $5,720 × 9 ÷ 21 = $2,451, Spring = $5,720 − $2,451 = $3,269.*
- **Only one semester at least half time:** the whole loan is for that semester, up to half the yearly maximum.
- **One-semester or last-semester loan:** the yearly limit is cut in half, and the semester's credits are divided by one semester of full time (12 or 9). This fraction is not rounded.

### 5. Amount requested

If the student enters an amount, the calculator says whether it fits. Subsidized is used first and the rest is Unsubsidized. If the request is over the limit, the student sees the most they can borrow.

### What it does not check

The calculator does not check lifetime (aggregate) limits, the rules for borrowers who had a loan for their program before July 1, 2026, or the extra Unsubsidized amount for students whose parent was denied a Parent PLUS Loan. The Important information section tells those students to contact the office.

---

## Files

| File | What it holds |
|---|---|
| `index.html` | The page: questions, results screen, How this estimate works, Important information, contact details |
| `css/styles.css` | The look: Queens College colors, fonts, spacing and the phone/tablet/desktop layout |
| `js/calculator.js` | The loan limits, the questions' logic and all the math |

## Updating the calculator

Edit a file on GitHub by opening it and clicking the pencil icon (**Edit**), then **Commit changes**. The live page updates within a minute or two.

**After any change to `css/styles.css` or `js/calculator.js`, also update the version number in `index.html`.** The files are loaded like this:

```html
<link rel="stylesheet" href="css/styles.css?v=1.2">
<script src="js/calculator.js?v=1.2"></script>
```

Change `1.2` to the next number (for example `1.3`) in both places, and in the "Estimator version" line in the footer. This makes students' browsers load the new files right away instead of an older saved copy.

**For a new school year:**

1. In `js/calculator.js`, update the loan limits near the top, under the comment **"Update these numbers each award year"**:

   ```js
   var UG = { dep:{...}, ind:{...} };            // undergraduate yearly limits: [total, Subsidized max]
   var GR = {graduate:20500, professional:50000}; // graduate yearly limits (Unsubsidized only)
   var UG_FT = 24, GR_FT = 18;                    // full-time credits per year
   ```

2. Update the years shown on the page (search each file for `2026` and `2027`).
3. Bump the version number in `index.html` as described above.
4. Update the tables in this README so they match.

---

## Technical details

- **Plain HTML, CSS and JavaScript.** No frameworks, build step or server.
- **Hosting:** GitHub Pages, served from the `main` branch of the `qc-faid` organization.
- **Privacy:** nothing a student enters is saved or sent anywhere. Answers are cleared when the page is closed or refreshed.
- **Works on phones, tablets and computers.** Tested at widths from 320 to 1440 pixels with no sideways scrolling.
- **Accessibility:** keyboard friendly with visible focus outlines, labeled fields, results announced to screen readers, and large touch targets.
- **Design:** minimal and centered, with Queens College branding: the official QC + CUNY logo, a grey title band with the red QC chevrons, and the dark QC-style footer.
- **Logo:** loaded directly from the Queens College website, so it always matches the approved file. If that image ever moves, the page shows "Queens College" in text instead.
- **Fonts:** Aptos on devices that have it (such as Windows with Microsoft Office). Everywhere else it uses Figtree, a free Google font with a very similar look.

## Questions

Queens College Office of Financial Aid Services · Dining Hall, Room 128
FinancialAid@qc.cuny.edu · (718) 997-5102
