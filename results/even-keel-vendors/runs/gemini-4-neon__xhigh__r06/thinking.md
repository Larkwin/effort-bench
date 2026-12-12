**My Thought Process for Designing "Even Keel"**

My primary goal throughout this design process has been to meticulously fulfill every requirement, ensuring a robust, user-friendly, and accessible single-file HTML application. I approached this by first breaking down the requirements into actionable checklists and then deeply considering the user experience and brand identity.

**1. Deconstructing Requirements & QA Hooks**

My first step was to create a rigid checklist of all functional and QA requirements. This involved scrutinizing the specified `data-testid` attributes to ensure precise implementation.

*   **Output Format:** I understood that the final deliverable must be a single, self-contained HTML document, strictly starting with `<!doctype html>`, with no preamble or postamble text.
*   **QA Hooks:** I created a detailed mapping of each required `data-testid` attribute to its corresponding HTML element. This ensures that automated tests can reliably locate and interact with all critical UI components. A particular focus was placed on `data-testid="form-error"`: I decided to implement it as a dynamically inserted element within an `aria-live="polite"` region. This ensures it's only present in the DOM when an error is actually shown, which is crucial for robust testing (preventing Playwright strict mode issues with multiple matching elements) and for screen reader accessibility.
*   **Empty State & Form Visibility:** A key consideration was the behavior of the expense form when no people are added. I concluded that keeping the expense form (inputs, buttons) always present, but with clear contextual messaging and disabled/placeholder states where appropriate (e.g., payer select), would provide the best user experience and testing surface. This ensures that users immediately understand the app's workflow and that automated tests can always target the form elements, even in an initial empty state.

**2. Deep Dive into Functional Specifications**

I then systematically went through each functional area:

*   **People Management:**
    *   Emphasis on trimming whitespace, requiring non-empty names, and case-insensitive uniqueness checks using `toLocaleLowerCase()` for robust comparisons.
    *   The prompt explicitly states *not* to include person removal, which simplifies the data model and UI. I noted the potential for a "New Trip"/ "Reset" feature, which I planned to implement discreetly with an inline confirmation.
    *   **Visualizing People Chips:** I made a crucial design decision regarding the display of people. Instead of embedding text like "A" inside the `data-testid="person"` element, I opted to render *only* the person's name. Any decorative elements like a colored dot would be handled via CSS pseudo-elements (`::before`). This approach guarantees that strict `toHaveText` assertions in automated tests will pass, as the `textContent` will be exactly the person's name.
*   **Expense Logging & Splitting:**
    *   **Amount Input:** I recognized the pitfalls of `type="number"` for currency and opted for `type="text"` with `inputmode="decimal"`. This provides better control over input and ensures our custom JavaScript validation runs before browser defaults interfere.
    *   **Amount Parsing:** I developed a robust string-to-integer-cents parsing strategy. This involves splitting on the decimal, padding the cents part, and performing integer arithmetic (`dollars * 100 + centsPart`). This method completely avoids floating-point inaccuracies. I also defined a clear order of validation checks for description, amount (format, range, decimal places), payer, and split selections, ensuring user-friendly and specific error messages appear in the single `[data-testid="form-error"]` slot.
    *   **Split Logic:** The core requirement for splitting was to distribute cents precisely. I meticulously traced the algorithm: `base = floor(amount / n)` and `remainder = amount % n`. The key insight is that the `i < remainder` logic, applied to people ordered by their original addition to the trip, ensures the exact distribution, with leftovers going to the first `remainder` people in that specific order. This deterministic approach is critical for accuracy and testing.
    *   **Expense Submission State:** I determined that upon successful expense submission, the description and amount fields should clear, but importantly, all split checkboxes should reset to `checked` and the payer should default to the first person in the list for maximum consistency and ease of logging multiple expenses. Upon *failed* submission (validation error), all user inputs (description, amount, payer, checkbox selections) must be preserved exactly as typed/selected.
*   **Balances & Settle-Up:**
    *   **Balance Calculation:** The `balance = totalPaid - totalShare` logic is straightforward using integer cents. The `data-cents` attribute will store the raw integer value.
    *   **Settle-Up Algorithm:** The requirement for "at most one fewer transfer than the number of people with a non-zero balance" (`k-1` transfers for `k` non-zero participants) was a significant point. I planned a greedy algorithm that first matches exact payer-debtor pairs (eliminating two participants per transfer) and then iteratively matches the largest remaining debtor with the largest remaining creditor. This strategy is mathematically proven to satisfy the `k-1` bound and also often produces fewer transfers, enhancing efficiency and clarity.
*   **Money Formatting:** I noted the use of `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays, ensuring correct Canadian dollar formatting. I also planned a small workaround for displaying zero balances to avoid `-$0.00`.
*   **Persistence (`localStorage`):** I committed to using `localStorage` for persistence, wrapping reads/writes in `try/catch` blocks and including robust JSON validation to prevent data corruption from crashing the app.

**3. Weaving in Brand Identity: "Even Keel"**

The brand brief—"steady, honest, quietly confident"—was paramount. This guided every aesthetic and interaction decision:

*   **Color Palette:** I built the palette around the provided Harbour (`#1F3A4D`) and Signal (`#C2462B`) anchors. The goal was to evoke a sense of maritime calm, craftsmanship, and grounded honesty, avoiding sterile banking blues or flashy neon. I carefully selected neutral tones and derived secondary colors that harmonize with the anchors, ensuring excellent contrast ratios (WCAG AA+, often AAA) for readability and accessibility. Signal (`#C2462B`) was reserved for warm accents, directional cues (like settle-up arrows), and clear validation messages, never for alarming error states.
*   **Typography:** I selected a combination of `Fraunces` for distinctive headings and the brand mark (evoking craft and editorial quality) and `IBM Plex Sans` for highly legible body text and controls. Crucially, I chose `IBM Plex Mono` (or `tabular-nums` in Plex Sans) for all monetary figures. This ensures numbers align perfectly in columns, like a meticulous ledger, reinforcing honesty and precision.
*   **Layout & Information Architecture:** I designed a responsive layout prioritizing clarity on both mobile (360px) and desktop.
    *   **Desktop:** An asymmetric two-column layout was chosen. The left column houses the dynamic input forms and the expense log, representing the "recording" phase. The right column, set as `position: sticky`, provides a persistent summary of balances and the crucial "Settle up" section, offering an immediate overview and solution. I iterated on the order of "Settle up" and "Balances" in the right column, deciding that "Settle up" should be visible at the top (framed by a subtle accent color) because it's often the primary answer users seek at the end of a trip, with "Balances" directly below providing the supporting detail.
    *   **Mobile:** A single, clean vertical stack ensures logical flow. I also planned for subtle "jump links" in the masthead summary to quickly navigate to key sections like "Settle up."
*   **Visual Craftsmanship:** I envisioned a clean, tactile aesthetic with subtle shadows, warm paper backgrounds, and crisp borders. Each UI element, from person chips to expense items to balance rows, was designed for scannability and clarity. The "Settle up" section received a particular accent to highlight its importance.
*   **Voice & Empty States:** The brand's "plain, calm, and specific" voice guided the wording of all labels, instructions, and empty states. These messages aim to be informative and reassuring, directly addressing the user ("you") and normalizing the concept of owing money between friends.

**4. Rigorous Edge-Case & Accessibility Auditing**

Before writing a single line of code, I conducted a thorough audit:

*   **Data Integrity:** I considered potential issues like HTML injection in names (mitigated by using `textContent` and avoiding `innerHTML`), casing variations in names, and the precise handling of negative/zero amounts and decimal places.
*   **Validation & State Management:** I detailed how errors would be displayed, cleared, and how user input would be preserved on validation failures versus cleared on success. The critical "single `[data-testid='form-error']`" rule for Playwright strict mode was a key insight I addressed by ensuring cross-form error clearing.
*   **Dynamic UI Updates:** I traced the rendering logic for when new people are added (ensuring checkboxes and payer selects update correctly) and when expenses are removed (verifying state and UI refresh).
*   **Accessibility:** I made a point of listing all standard accessibility requirements: semantic HTML, keyboard navigation, visible focus states, live error regions, proper labeling, and crucially, comprehensive color contrast checks for all text and UI elements.
*   **Responsiveness:** I specifically considered the behavior of elements at 360px width, ensuring elements like the add person button and expense description would wrap or adapt gracefully without horizontal scrolling.
*   **Settle-Up Logic Deep Dive:** I re-verified the settle-up algorithm against various scenarios, including exact matches, cases with only a few non-zero balances, and potential floating-point traps (which the integer cent math avoids).

**5. Structuring the Single File**

My plan for the HTML structure was to create a well-organized, self-contained document:

*   **HTML5 Standard:** Strict doctype and `lang` attribute.
*   **`<head>`:** Essential meta tags, title, custom SVG favicon, and the carefully chosen Google Fonts stylesheet.
*   **`<style>`:** All CSS would be inlined, leveraging CSS custom properties for theming, media queries for responsiveness, and `:focus-visible` for accessible focus indicators.
*   **`<body>`:** A semantic structure with a compact `<header>`, a `<main>` element with the `data-testid="app"` attribute, and logical sections (`<section class="card">`) for each functional area. These sections would use ARIA attributes (`aria-labelledby`) for improved screen reader navigation. The order of elements in the `<body>` would be maintained for predictable keyboard tab order.
*   **`<script>`:** All JavaScript would be contained within a single `<script>` tag at the end of the `<body>` (wrapped in an IIFE and `'use strict'`). This script would encompass constants, helper functions (for calculations, rendering, validation), event handlers, and the main initialization logic.

By meticulously following these steps, I aimed to create not just a functional application, but a well-crafted tool that embodies the "Even Keel" brand and provides a seamless, trustworthy experience for its users.

