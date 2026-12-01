**My Thought Process for Building Even Keel**

Okay, let's meticulously unpack my entire thought process for designing and building this Even Keel application, going through every requirement, potential pitfall, and design decision.

**1. Deconstructing the Core Requirements & Constraints**

First, I'm zeroing in on the absolute non-negotiables. The delivery constraint is paramount: "Deliver one complete, self-contained HTML file. Reply with the HTML document only, starting at `<!doctype html>`. No explanation before or after it." This means no frameworks, no build steps, just pure HTML, CSS, and JavaScript within a single file, with Google Fonts being the only exception for external resources. This immediately tells me I need to be self-sufficient and think about modularity *within* the script and styles.

Then, I'm systematically dissecting the functional requirements and QA hooks. My primary goal here is to avoid any blind spots, no matter how small.

**2. Functional Requirements Deep Dive & Edge Case Identification**

*   **People Management:**
    *   **Adding:** Names must be trimmed, non-empty, and unique (case-insensitive).
    *   **Validation Feedback (`data-testid="form-error"`):** This is a critical point. I need a clear inline message. Crucially, the prompt states "don't render an empty hidden element... or make sure `data-testid="form-error"` is ONLY present on visible active error messages." This is vital for testing frameworks like Playwright that might query for the *presence* of the element. My solution: dynamically create and remove the error message element within a `role="alert" aria-live="polite"` container. This ensures screen readers announce it properly when shown, and the element only exists when needed, satisfying the `data-testid` constraint.
    *   **Listing (`data-testid="person"`):** People need to be listed.
    *   **Order Matters:** The prompt specifies, "give the leftover cents one each to the selected people in the order they were added to the trip." This is a massive flag: I *must* preserve the insertion order of people. No sorting alphabetically unless explicitly requested; the trip order is key for the cent-splitting algorithm.
    *   **Removals?** The prompt *doesn't* ask for person removal. Adding complexity here could introduce edge cases with existing expenses. I'm sticking strictly to the requirements: add and list. A "reset trip" action is more appropriate for clearing everything.
    *   **Resetting:** A "Start a new trip" or "Reset trip" button is practical for real-world use. I'll implement this with an inline confirmation (avoiding `window.confirm` which can break automated tests) to prevent accidental clears.

*   **Expense Management:**
    *   **Adding Details:** Description (required, trimmed, non-empty, `data-testid="expense-desc"`), Amount (required, > 0, max 2 decimals, `data-testid="expense-amount"`), Payer (one person, `<select data-testid="expense-payer">`), Split Between (one or more, default all, `data-testid="expense-split"` with checkboxes).
    *   **Amount Input (`data-testid="expense-amount"`):** This is a HUGE trap. Using `type="number"` with HTML5 validation (`required`, `step="0.01"`, `min="0.01"`) can prevent the `submit` event from firing, bypassing my custom inline validation. My decision: Use `type="text" inputmode="decimal"` and `novalidate` on the `<form>`. This allows my JavaScript `submit` handler to *always* run, ensuring my specific validation messages appear.
    *   **Amount Validation Logic (The Cents Problem):** How do I handle `$10.5`, `$25`, `0.01`, `10.123`, `0`, `-5`, `abc`? I need a robust parsing function that works with *integer cents* to avoid floating-point precision issues (like `19.99 * 100` not being exactly `1999`). My approach:
        *   A custom `parseCents(raw)` function that:
            *   Trims input.
            *   Explicitly checks for negative signs (`-`).
            *   Explicitly checks for > 2 decimal places using regex.
            *   Uses regex to capture dollars and cents strings separately: `/^(?:(\d+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/`.
            *   Pads cents with trailing zeros (`padEnd(2, '0')`).
            *   Converts dollars and cents strings to numbers to calculate total cents, guarding against overflow.
            *   Returns `{ ok: true, cents }` or `{ ok: false, error: 'message' }`. This function will be the source of truth for validation messages and the raw cent value.
    *   **Splitting Defaults & Behavior:**
        *   "Everyone selected by default." This means when the form loads, all checkboxes should be checked.
        *   When a *new person is added*, they should *also* be checked by default in the expense split section, while preserving the checked state of existing people. The payer selection should also be preserved if valid, otherwise default to the first person. This is crucial for a smooth user experience.
        *   When an expense is *successfully added*, the form should reset: description/amount cleared, split checkboxes reset to "everyone checked", payer to first person.
        *   When an expense is *invalidly submitted*, all user input (description, amount, payer, split selections) must be *kept* so they can correct it.
    *   **Splitting Algorithm (Integer Cents):** "Split equally... leftover cents one each... in order they were added." This is where `Math.floor(amountCents / n)` and `amountCents % n` come in. The key is using the *original trip order of people* for distributing the remainder. I'll filter the `state.people` array by the selected `splitBetween` set and use that filtered, ordered list to distribute the cents. This ensures mathematical exactness and adherence to the order requirement.
    *   **Expense List & Deletion (`data-testid="expense"`, `data-testid="delete-expense"`):** Expenses listed newest first. Deletion should be immediate (no `confirm()`), update balances/settle-up, and save to `localStorage`. Focus management after deletion is important for accessibility.
    *   **Split Between Display:** For tests that might check for names, I need to list *all* names in the split, e.g., "Split between Ana, Ben, and Cara" or "Everyone (Ana, Ben, Cara)". This is more informative and testable.

*   **Balances & Settlement (`data-testid="balance"`, `data-testid="transfer"`):**
    *   **Balances:** Show "Paid - Share". Positive = owed, Negative = owes. `data-cents` must be a signed integer. For display, I'll use `Intl.NumberFormat` for Canadian dollars. Positive balances will be styled subtly (Sea Pine `#236152`) and labelled "Gets back", negative balances (Signal `#C2462B`) "Owes", and zero "Even". A subtle breakdown (Paid $X · Share $Y) adds transparency.
    *   **Settle-up Algorithm:** This is a classic problem. The requirement is "at most one fewer transfer than the number of people with a non-zero balance." My chosen algorithm:
        1.  Identify debtors (negative balance) and creditors (positive balance).
        2.  Sort them by amount descending.
        3.  Repeatedly match the largest debtor with the largest creditor.
        4.  Crucially, I'll add a step to look for *exact matches* first (debtor amount === creditor amount). If found, that's one transfer that clears two people!
        5.  If amounts differ, transfer `min(debtor_amount, creditor_amount)`.
        6.  Update amounts and remove anyone who reaches zero.
        7.  This algorithm *guarantees* $\le k-1$ transfers for $k$ non-zero people. My proof confirms this: each step removes at least one person, and the final step (when only two people remain) must be an exact match.
    *   **Display:** `data-from`, `data-to`, `data-cents` must be positive integers for transfers. The display should be plain English: "Ben pays Ana $45.00".

*   **Formatting Money:**
    *   Strictly `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. I'll create a helper function `formatCAD(cents)` that handles division by 100 correctly and safely. For signed balances, I'll prepend a `+` to positive formatted numbers for absolute clarity against negative ones.

*   **Persistence (`localStorage`):**
    *   Store the entire trip state (`people` and `expenses`) in `localStorage` under a versioned key (`'even-keel-trip-v1'`).
    *   Wrap `localStorage` access in `try/catch` and validate the loaded data to prevent corruption from crashing the app.
    *   Save state immediately after any change (add person, add expense, delete expense, reset trip).

*   **QA Hooks Verification (The Devil in the Details):**
    *   I'm going through the QA hooks table meticulously. Every `data-testid` must match exactly.
    *   **Crucial Catch 1: Multiple `data-testid="form-error"` elements.** Playwright's strict mode will break if multiple elements have the same `data-testid`. This reinforces my decision to *only* render an error element when active and to clear errors from *other* forms when a new one appears or a form is submitted. My `showFormError` function will handle this by clearing all errors first, then showing the specific one.
    *   **Crucial Catch 2: HTML special characters in names.** User-provided names (`O'Brien`, `Ana & Ben`) must never be inserted via `innerHTML`. I will use DOM APIs like `textContent`, `setAttribute`, and `Object.assign` to ensure safe, direct manipulation and preserve exact string values in `data-person`, `data-from`, `data-to`, `option.value`, and `checkbox.value`.
    *   **Crucial Catch 3: `data-testid="person"` content.** If I add a visual avatar (like an initial) inside the person list item, `toHaveText('Ana')` in tests would fail if the DOM element's `textContent` becomes "AAna". Solution: use CSS `::before` pseudo-elements for visual dots, keeping `textContent` clean and exactly the person's name.
    *   **Crucial Catch 4: Expense split text.** Ensure *all* split people's names are rendered and testable, not just generic text.
    *   **Crucial Catch 5: `data-cents` format.** For balances, it's a signed integer string (`"500"`, `"-500"`, `"0"`). For transfers, it's a positive integer string (`"500"`).

**3. Brand, Aesthetic, and Product Design (Even Keel's Soul)**

This is where the "feel" comes in. The prompt describes it as "steady, honest and quietly confident: a well-made tool people trust, not a game and not a bank."

*   **Color Palette:**
    *   **Anchor:** `#1F3A4D` (Harbour - deep navy) and `#C2462B` (Signal - warm red-orange).
    *   **Palette Building:** I'm aiming for a warm, coastal, paper-like aesthetic.
        *   Background: `#F5F2EC` (warm linen/off-white) - more human than stark white.
        *   Card surfaces: `#FDFCFA` (crisp paper) - subtly elevated.
        *   Subtle accents: `#ECE7DE` (mist/drift).
        *   Borders: `#D7D0C4` (rope/stone).
        *   Ink: `#182935` (deep charcoal) for primary text, `#4A5C68` (slate ink) for secondary.
        *   **Contrast Audit:** I'm meticulously calculating WCAG AA contrasts for *every* color combination (text on background, UI elements). The Signal red-orange (`#C2462B`) needs careful application; it's great for "Owes" indicators, focus, and accents, but I've adjusted it or added darker variations (`#A83820`) for text on certain backgrounds to ensure AA compliance. Sea Pine (`#236152`) for "Gets back" adds a harmonious, calm positive indicator.
*   **Typography:**
    *   **Headings:** `Fraunces` (warm, editorial serif) for wordmarks and section titles – feels like a crafted ledger.
    *   **Body/UI:** `DM Sans` (clean, friendly sans-serif) for labels, inputs, buttons.
    *   **Numbers:** `IBM Plex Mono` (with `font-variant-numeric: tabular-nums`) for ALL financial figures ($1,234.50) – this is crucial for that honest, ledger-like alignment and readability.
    *   **Google Fonts Link:** As required, a single `link` tag.
*   **Visual Signature:**
    *   The name "Even Keel" is about balance. I'll create a minimal SVG emblem (a balanced waterline) in the header.
    *   Header Design: Harbour navy (`#1F3A4D`) with a crisp Signal red-orange (`#C2462B`) waterline accent. It will feature the wordmark, a live summary (Total spent, People count, Expense count), and the "Start fresh" button.
*   **Layout & Information Architecture:**
    *   **Mobile-First (360px+):** Single-column, sequential flow (Add people -> Log expense -> View balances/settle-up). Forms need to stack elements cleanly.
    *   **Desktop (900px+):** Two-column layout. The left column for inputs (People, Log Expense), and a sticky right column for real-time outputs (Balances, Settle Up). This allows users to make entries on the left and see the immediate financial impact on the right without scrolling.
    *   **Responsiveness:** Every element must adapt gracefully. Input groups (Amount, Paid By) will stack on narrow screens. Split checkboxes (chips) will wrap. Text elements will have `overflow-wrap: anywhere` or `break-word` to prevent horizontal overflow.
    *   **No Hidden Tabs:** Everything must be visible without tabs, especially for the "passing a laptop around a table" use case and for automated testing.
*   **Interaction & Polish:**
    *   **Cards:** Soft shadows, rounded corners, warm paper backgrounds.
    *   **Inputs:** Crisp borders, clear focus states (`focus-visible` with high contrast).
    *   **Split Chips:** Visually distinct checked/unchecked states, accessible via click and keyboard.
    *   **Buttons:** Clear hierarchy (primary Harbour, secondary tinted Harbour/Signal).
    *   **Settle-up:** Calming Signal arrows `→` and clear "pays" text.
    *   **Remove Button:** Subtle but unmistakable.
    *   **Empty States:** Helpful, encouraging messages.
    *   **Animations:** Minimal and respectful of `prefers-reduced-motion`.
    *   **Accessibility:** Semantic HTML, ARIA roles (`alert`, `dialog` for confirmation, `navigation`), keyboard focus management, high contrast text/UI elements, `aria-invalid` for form errors.

**4. JavaScript Architecture (Clean, Modular Plain JS)**

To manage complexity within a single file, I'm planning a modular structure within an IIFE:

1.  **Constants & Helpers:** `STORAGE_KEY`, `cadFormatter`, `formatCAD`, `formatSignedBalance`.
2.  **Pure Logic:** `parseAmountCents`, `computeExpenseShares`, `computeBalances`, `computeTransfers`. These are pure functions that take data and return data, no DOM manipulation.
3.  **State Management:** `state` object (`people`, `expenses`), `loadState()`, `saveState()`.
4.  **DOM Manipulation & Rendering:**
    *   `showFormError`, `clearFormError`, `clearAllFormErrors` (handling the multiple `data-testid="form-error"` issue).
    *   `renderPeopleList`, `renderExpensesList`, `renderBalances`, `renderTransfers`, `renderHeaderSummary`.
    *   `syncExpenseFormPeople` (critical for managing payer select and split checkboxes when people are added/removed).
5.  **Event Handling:**
    *   Event delegation for dynamic elements (expenses list, delete buttons).
    *   Direct listeners for forms (`submit`), inputs (`input`, `change`), and specific controls (e.g., "Start fresh" confirmation).
    *   Logic for handling user input, triggering validation, updating state, saving, and re-rendering.

**5. Final Sanity Checks & Refinements**

*   **Double-check `data-testid` adherence:** I'll do one last pass over the QA hook list against my planned DOM structure.
*   **Responsiveness at breakpoints:** Ensure elements correctly reflow at 360px, 600px, 900px, etc.
*   **Keyboard navigation flow:** Test tabbing through all interactive elements.
*   **Error handling consistency:** Are error messages clear and specific? Is focus managed correctly?
*   **Data integrity:** What happens if `localStorage` data is malformed? My `loadState` will be robust.
*   **`window.confirm` avoidance:** Inline confirmations for "Start fresh."
*   **Semantic HTML:** Using `<header>`, `<main>`, `<section>`, `<fieldset>`, `<legend>`, `<label>` correctly.
*   **Accessibility:** Every interactive element should have a visible label or `aria-label`. High contrast everywhere. `role="alert"` for errors.

By going through this exhaustive process, I'm building a robust, user-friendly, accessible, and highly testable application that meets all specified requirements and adheres to the "Even Keel" brand identity. The detail in parsing amounts, splitting cents, managing state across interactions, and ensuring accurate QA hook implementation are key to avoiding common pitfalls.

