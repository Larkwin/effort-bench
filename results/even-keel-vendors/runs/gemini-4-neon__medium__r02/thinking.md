**My Comprehensive Thought Process for Building "Even Keel"**

Alright, let's dive deep into how I'd construct "Even Keel," breaking down every requirement and design consideration. This is about more than just code; it's about crafting an experience that's intuitive, visually appealing, and functionally robust.

**I. Deconstructing the Core Requirements: The Foundation**

My first step is always a meticulous review of the core requirements, treating them as my blueprint.

*   **Single HTML File:** This is non-negotiable. The entire application – HTML structure, CSS styling, and JavaScript logic – must reside within a single `<!doctype html>` file. No external stylesheets or scripts, except for Google Fonts. This constraint forces me to be incredibly organized and efficient with my code.
*   **People Management:**
    *   Adding people needs to be clean: trim whitespace, enforce uniqueness (case-insensitive), and provide immediate inline feedback (`data-testid="form-error"`) if validation fails.
    *   The list of people (`data-testid="person"`) must be visible and update dynamically.
*   **Expense Management:** This is the heart of the application.
    *   **Description:** Required, trimmed, and non-empty.
    *   **Amount:** Must be a positive Canadian dollar value, with at most two decimal places. This is where precision matters, and I'll be thinking about how to handle currency precisely.
    *   **Payer:** A dropdown (`<select>`) linking directly to the listed people (`data-testid="expense-payer"`).
    *   **Split Between:** This is critical. A group of checkboxes (`data-testid="expense-split"`), one for each person, all selected by default.
    *   **Splitting Logic:** The core challenge here is handling the exact split. It needs to be done in integer cents to avoid floating-point errors. The remainder logic is key: distribute leftover cents one by one to selected people in the order they were added to the trip. This ensures the total of shares perfectly matches the expense amount.
    *   **Expense Listing:** Expenses should appear newest first (`data-testid="expense"`), displaying all details (description, amount, payer, split group). Each must have a visible delete option (`data-testid="delete-expense"`).
    *   **Error Handling:** Invalid expense submissions need clear inline errors (`data-testid="form-error"`) without losing the user's input.
*   **Balances and Settling Up:** This is where the "Even Keel" truly comes into play.
    *   **Balance Display:** Each person's balance (paid - share) needs to be shown with `data-testid="balance"`, `data-person`, and `data-cents`. Positive means owed, negative means owes.
    *   **Settle-Up Algorithm:** The goal is to minimize transfers. The prompt explicitly mentions the greedy approach of matching the largest debtor with the largest creditor, which guarantees achieving the minimum `N_nonzero - 1` transfers. This requires careful sorting and iteration. The output will use `data-testid="transfer"` with `data-from`, `data-to`, and `data-cents`.
*   **General Requirements:**
    *   **Money Formatting:** The specified `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` is non-negotiable. I need to be mindful of how negative values are displayed clearly.
    *   **Persistence:** `localStorage` is the go-to for keeping trip data intact between sessions. I'll need to handle potential errors during storage access and loading.
    *   **Empty States:** The application must provide a welcoming and informative experience when there are no people or expenses.
    *   **Responsiveness:** From 360px to desktop, no horizontal scrolling. This implies careful use of flexbox, grid, and media queries.
    *   **Accessibility:** Labels, keyboard navigation, visible focus states, and WCAG AA contrast are paramount. This isn't an afterthought; it's integrated from the start.
    *   **Plain HTML/CSS/JS:** As mentioned, everything in one file.
*   **QA Hooks:** A thorough checklist of `data-testid` attributes to ensure testability. I'll be double-checking these against the requirements table later. The requirement for `data-testid="form-error"` to *only* exist/be visible when an error is present is a key detail for automated testing.

**II. Brand and Visual Design Direction: "Even Keel" Personality**

This is where I translate the functional requirements into a cohesive aesthetic. The brand personality – "Steady, honest, quietly confident, nautical-adjacent utility" – is my guiding star.

*   **Core Principle:** Owing money isn't inherently bad. The design should reflect this calm, reassuring message, avoiding alarming error states for negative balances.
*   **Color Palette:**
    *   **Harbour (`#1F3A4D`):** The grounding primary color. I'll use this for headers, primary actions, strong typography, and for indicating money owed *to* the user (positive balance).
    *   **Signal (`#C2462B`):** A warm, confident accent. Sparingly used for brand mark details, active states, and importantly, for indicating money *owing* (negative balance) or transfer arrows.
    *   **Background (`#F6F4EF`):** Warm, sea-salt linen – a soft, inviting canvas.
    *   **Card Surface (`#FFFFFF`):** Crisp, like a ledger sheet.
    *   **Subtle Surfaces (`#EDEAE2`):** For hierarchy and visual separation.
    *   **Borders:** Hairline (`#D8D3C7`) and strong (`#1F3A4D`).
    *   **Ink:** Primary (`#172A38` for high contrast) and secondary (`#4B5B66` for less critical text).
    *   **"Even" State (`#2B6257`):** A calm sea-sage for when everything is balanced.
*   **Typography:** This combination is excellent:
    *   **Fraunces:** For the title and key section headings – adds warmth and character.
    *   **IBM Plex Sans:** For UI body text and labels – highly legible and honest.
    *   **IBM Plex Mono:** For tabular monetary figures – ensures crisp, precise alignment.
*   **Layout and Information Architecture:**
    *   **Top Bar:** A clean header with the emblem, title, tagline, and summary stats. A "Clear trip" button needs careful implementation to prevent accidental data loss, likely with an inline confirmation dialog.
    *   **Main Workspace (`<main data-testid="app">`):**
        *   **Desktop (>= 920px):** A balanced two-column layout.
            *   **Left Column (Input & Log):** People card, Expense log card, Expenses list card. This prioritizes data entry.
            *   **Right Column (Sticky Summary):** Balances card, Settle up card. Keeping these visible while logging expenses is key for context.
        *   **Mobile (360px–919px):** A single, natural flow. The exact order needs consideration: People -> Log Expense -> Balances/Settle Up -> Expenses feels like a logical data-entry flow.

**III. Edge Cases and Algorithmic Precision: The Devil is in the Details**

This section is about anticipating and rigorously handling potential issues and implementing core algorithms perfectly.

*   **Person Name Validation:** Trim, unique (case-insensitive), and clear error messages. When a person is added, the payer dropdown and split checkboxes need to update intelligently, preserving existing selections where possible. The new person *must* be checked by default in the split list.
*   **Expense Validation:**
    *   **Number of People:** Cannot log an expense if there are no people. This needs an inline error.
    *   **Description:** Trimmed, non-empty.
    *   **Amount:** This is critical. I'm leaning towards `type="text"` with `inputmode="decimal"` for maximum control over input and validation, rather than `type="number"`. This avoids browser interference and allows precise inline error messages for invalid formats (empty, non-numeric, >2 decimals, zero/negative). The `parseCents` function using string manipulation to convert to integer cents is the only way to guarantee accuracy.
    *   **Payer/Split:** Must reference valid people. At least one person must be selected in the split.
    *   **Error Handling:** For invalid expenses, preserve input and show inline errors.
*   **Equal Split Math (Integer Cents):** The `Math.floor(amountCents / n)` and `amountCents % n` logic, distributing the remainder based on the order people were added, is the correct approach for exact splits.
*   **Balances Calculation:** A simple accumulation of paid amounts versus shared amounts for each person. The sum of all balances *must* always be zero. The display needs to clearly indicate "gets back" or "owes."
*   **Settle-Up Algorithm:** The greedy approach (largest debtor to largest creditor) is well-defined and guarantees the minimal number of transfers. I need to manage the lists of debtors and creditors carefully, updating their amounts and removing them when they hit zero.
*   **Currency Formatting:** Standardized using the provided `Intl.NumberFormat`. I'll use `Math.abs()` for negative amounts when formatting and pair it with clear "owes"/"gets back" phrasing.
*   **Persistence:** `localStorage` needs robust `try/catch` blocks. Defensive JSON parsing is also essential to prevent corrupted data from breaking the app.
*   **XSS/Safety:** Crucially, I will *never* use `innerHTML` for user-generated content. Standard DOM APIs like `textContent` and `setAttribute` will be employed to prevent any cross-site scripting vulnerabilities.

**IV. Visual Polish and Micro-interactions: The User Experience**

This is where the application comes alive and feels polished.

*   **Header:** A slim, dark Harbour bar with the crisp emblem. The "Start fresh" button needs a carefully designed, non-disruptive two-step confirmation.
*   **Cards:** Crisp white with subtle shadows and rounded corners, ample padding.
*   **Section Headers:** Clean typography, perhaps with subtle dividers.
*   **People List:** Clean, ordered chips or rows with initials.
*   **Split Checkboxes:** Large, touch-friendly targets with clear focus states and checked indicators. "Select all" / "Clear" buttons are useful but must be outside the `data-testid="expense-split"` element itself to maintain its integrity.
*   **Balances:** The centered balance meter is a key visual metaphor for "Even Keel." Clear labels are essential.
*   **Settle Up:** Direct, clear transfer statements with the Signal arrow.
*   **Expenses List:** Well-organized, with clear metadata and a consistent "Remove" button.
*   **Responsiveness (360px):** Every element must shrink and stack gracefully. `box-sizing: border-box` and `overflow-wrap: anywhere` will be my allies. I'll mentally walk through how content fits on a 328px-wide content area.
*   **Accessibility:** Every interactive element needs a visible label. Focus states will be prominent and styled for contrast. Fieldsets and legends for grouped inputs (like the split checkboxes). Error messages will use `aria-live="polite"`.

**V. Final QA Hook Verification:**

A last pass to ensure every `data-testid` from the prompt is accounted for and correctly implemented in its intended place. This is crucial for automated testing and my own validation.

This detailed breakdown ensures that every aspect of "Even Keel," from its foundational logic to its visual presentation and accessibility, is thoroughly considered. It's a methodical approach designed to build a robust, user-friendly, and aesthetically pleasing application.

