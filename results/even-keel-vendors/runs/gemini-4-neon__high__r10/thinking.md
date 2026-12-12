**Even Keel: My Thought Process for Building the Trip Expense Splitter**

Here's a summary of my thought process in meticulously crafting the "Even Keel" web application. My goal is to create a tool that's not just functional, but also embodies a specific brand personality and offers a seamless, trustworthy user experience.

**1. Understanding the Core Identity: "Even Keel"**

*   **Who is this for?** My primary audience is groups of friends handling trip expenses. They'll likely be using it on phones or passing a laptop around. This means the interface needs to be intuitive, quick, and forgiving, especially when dealing with potentially complex financial calculations.
*   **What's the vibe?** "Steady, honest, quietly confident." This isn't a flashy game or a sterile bank app. It should feel like a modern, well-crafted digital ledger or a nautical logbook – reliable and easy to trust.
*   **The Brand Palette is Crucial:**
    *   I immediately latched onto the anchor colors: `#1F3A4D` (deep navy, "Harbour") and `#C2462B` (warm red-orange, "Signal"). These will define the core aesthetic.
    *   I built out a cohesive palette:
        *   A warm, parchment-like background (`#F6F4EF`) evokes the feel of a ledger.
        *   Card surfaces (`#FFFFFF` or `#FCFBF8`) with subtle, warm borders (`#DDD8CE`) for clear separation.
        *   A slightly recessed, soft feel for inputs (`#F1EEE8`).
        *   Typography:
            *   Primary ink (`#172A38`) for excellent contrast.
            *   Secondary ink (`#4B5E6B`) for less critical text, ensuring AA contrast.
        *   Accents:
            *   A calm, steady sea-pine/sage-teal (`#236B58`) for positive balances (money owed *to* the user). This is vital: it needs to be reassuring, not alarming.
            *   For negative balances (money the user *owes*), the principle "Owing money between friends is normal, not a problem" is paramount. I decided *against* alarming error colors. Instead, I'll use the deep Harbour navy (`#1F3A4D`) or a muted terracotta/amber (`#8C4A27`) to signify "owes" or "gets back" – making it feel calm and part of the normal transaction. The warm terracotta offers a subtle grounding, while the navy keeps it professional.
            *   The "Signal" red-orange (`#C2462B`) is reserved for brand accents: the logo, primary call-to-action buttons, and critical inline validation alerts. I've already calculated its contrast ratios (around 5.0:1 on white) to ensure it meets WCAG AA for normal text. For error text on a tinted background, I'll use a deeper Signal shade (`#A63820`) for greater safety.
*   **Typography & Voice:**
    *   I'm leaning towards a pairing of **Fraunces** (for headings, a touch of editorial warmth) with **IBM Plex Sans** (for body text, clean and legible) and **IBM Plex Mono** (for numbers, crucial for ledger-like alignment). The `font-variant-numeric: tabular-nums` will be key for monetary figures.
    *   The voice should be direct and friendly: "You," "your trip," "add your first expense." No jargon.

**2. Deconstructing Functional Requirements: The Nitty-Gritty**

This is where I break down every single feature, considering edge cases and how they'll be tested.

*   **People Management:**
    *   Adding a person: needs `trim()`, must not be empty, and must be unique (case-insensitive). Crucially, I need to preserve the user's input on error and keep the input focused, while clearing it on success. The order of people added is critical for deterministic remainder distribution.
    *   Removing people? The spec doesn't explicitly ask for it, and it can complicate state (what if they're in expenses?). For now, I'll focus on the core requirements, but note that a "Start a new trip" option with an inline confirmation is a good, non-blocking fallback for resetting.
*   **Expense Logging – The Heart of the App:**
    *   **Description:** Simple required text (`data-testid="expense-desc"`).
    *   **Amount:** This needs careful handling. I'll use `type="text" inputmode="decimal"` instead of `type="number"` to have full control over validation and prevent browser-native interference. I'll validate for:
        *   Required.
        *   Greater than 0.
        *   At most two decimal places.
        *   Numeric format.
        *   **Crucially, I'll parse amounts into integer cents to avoid floating-point errors.** This means `10.00 * 100` becomes `1000` directly, not `999.999...`. This is a fundamental stability guarantee.
    *   **Payer:** A `<select>` populated by the list of people (`data-testid="expense-payer"`). If no people exist, it should be disabled or show a placeholder.
    *   **Split Between:** A container (`data-testid="expense-split"`) with a checkbox for each person.
        *   **Default:** All people are checked by default.
        *   **New People:** When a new person is added to the trip, they *must* be automatically checked for new expenses, and their state should be preserved if they were already selected.
        *   **Validation:** At least one person must be selected. On submission error, all fields (description, amount, payer, split) must retain their user's input.
*   **Validation & User Feedback:**
    *   **`novalidate` attribute:** Essential on forms to prevent native browser popups.
    *   **`data-testid="form-error"`:** This attribute will be applied to an element (e.g., a `<p role="alert">`) *only* when an error is visible. This is critical for testability. The element will be removed from the DOM when there are no errors. Errors should clear when the user starts typing in the relevant field or when a form is successfully submitted.
    *   **Keeping User Input:** This is a non-negotiable UX principle. On validation failure, nothing should be cleared.
*   **Expense Splitting Math (Integer Cents & Deterministic Remainder):**
    *   The core rule: "split equally... give the leftover cents one each to the selected people in the order they were added to the trip."
    *   Example walkthrough: $10.00 among Ana, Ben, Cara. Base share is 333 cents. Remainder is 1 cent. Ana (first added) gets 333 + 1 = 334 cents; Ben gets 333; Cara gets 333. The sum is exactly 1000 cents. This order-preservation is key.
*   **Expense List:**
    *   Newest first. Each item has `data-testid="expense"`.
    *   Display: description, formatted CAD amount, payer, and who it was split between (listing names is clearer than "Everyone (4)").
    *   **Remove Button:** `data-testid="delete-expense"`. It must function instantly and without blocking modals, so automated tests can reliably remove items.
*   **Balances:**
    *   `balanceCents = totalPaidCents - totalShareCents`.
    *   **QA Hooks:** `data-testid="balance"`, `data-person="<name>"`, `data-cents="<signed integer cents>"`. This is a direct, machine-readable summary of the financial state.
    *   **Display:** Show name, formatted CAD, and clear labels ("owed", "owes", "even"). I'm also planning to add a "Paid vs Share" breakdown for complete transparency.
*   **Settle-Up Transfers:**
    *   The goal: minimal transfers ($\le k-1$ where $k$ is non-zero balances) to bring everyone to zero.
    *   **Algorithm:** I'll use a greedy algorithm, likely with an initial pass to match exact opposite balances (e.g., someone owes $50 and someone is owed $50) to minimize transfers further.
    *   **QA Hooks:** `data-testid="transfer"`, `data-from="<name>"`, `data-to="<name>"`, `data-cents="<positive integer cents>"`.
*   **Money Formatting:**
    *   Strictly `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`. I'll create helper functions to format cents correctly (e.g., `formatCAD(cents / 100)`). For display, I'll combine the formatted amount with clear labels like "owes", "is owed", or "even", or use the `+/-` prefix if formatting the raw cents directly.
*   **Persistence (`localStorage`):**
    *   Store `people` and `expenses` under a versioned key (`'even-keel-trip-v1'`).
    *   Structure will be a simple JSON object.
    *   Crucially, I'll wrap `localStorage` operations in `try/catch` and perform defensive validation on loaded data to prevent crashes from corrupted storage.

**3. Visual Craft and User Experience: Polishing the Experience**

This is where "Even Keel" truly comes to life.

*   **Refined Color Usage:** I've mapped the core palette to specific uses:
    *   `--harbour` (deep navy): Primary text, backgrounds, "owes" indicator.
    *   `--signal` (warm red-orange): Brand accents, CTAs, key alerts.
    *   `--canvas` (warm off-white): Main background.
    *   `--surface` (white): Cards, distinct UI elements.
    *   `--owed` (sea-pine green): Positive balances.
    *   `--even` (slate): Neutral state for $0.00.
*   **Visual Signatures:**
    *   **Header:** Instead of a heavy navbar, I'm envisioning a calm, editorial-style header band with a subtle rule. The brand mark will be a custom SVG: a balanced keel arc over a waterline with a Signal accent, evoking the "Even Keel" name and nautical theme. A compact summary of trip totals will be integrated subtly.
    *   **Keel Balance Meter:** Within the Balances panel, a subtle horizontal meter will visually represent each person's standing: a track with a central "keel" line. Positive balances extend right in `--owed`, negative left in `--harbour`. This reinforces the brand and makes scanning intuitive.
    *   **Settle Up Panel:** This section will have a distinct Harbour accent to signify its importance as the "solution" to trip finances.
    *   **Typography for Money:** `IBM Plex Mono` with `tabular-nums` is non-negotiable for clarity.
*   **Responsive Design & Accessibility:**
    *   **360px minimum width:** No horizontal scrolling! This requires careful flexbox/grid layout and `min-width: 0` / `overflow-wrap: break-word` on text containers.
    *   **Mobile/Desktop Layout:**
        *   On larger screens, a two-column layout: Left for input/log (people, expenses), Right for sticky summary (balances, settle-up).
        *   On smaller screens, a single, stacked column.
    *   **Accessibility Checklist:**
        *   All form elements have associated `<label>`s.
        *   Full keyboard navigation (tab order, Enter, Space, Escape).
        *   Visible `:focus-visible` rings with high contrast.
        *   Live feedback using `aria-live="polite"` for screen readers.
        *   Rigorous contrast checks for all color pairings (WCAG AA).
*   **Touch Target Sizes:** Minimum 44px height for interactive elements.
*   **Micro-interactions:** Subtle transitions that respect `prefers-reduced-motion`.

**4. Final QA Hook Review and Edge Cases**

Before coding, I meticulously reviewed every single QA hook specified, ensuring they map directly to the UI elements and are applied correctly (`data-testid`, `data-person`, `data-cents`, etc.).

I then anticipated and addressed potential edge cases:
*   **HTML Special Characters in Names:** Using `textContent` and DOM manipulation, never `innerHTML`, to prevent XSS.
*   **Empty People List:** The expense form remains visible, but inputs are either disabled or show a clear validation error if submitted prematurely.
*   **Adding People Mid-Expense Entry:** No data loss for description/amount; only payer/split options update, preserving user selections.
*   **Post-Expense Submission State:** Clear description/amount, reset payer to default, re-select *all* split participants, clear errors, and focus the description input for the next entry.
*   **Amount Parsing Robustness:** Testing a wide array of valid and invalid inputs for the amount field to ensure the regex and parsing logic are impeccable.
*   **Duplicate Person Handling:** Strict case-insensitive checks with clear, informative error messages (e.g., "Ana is already on the trip.").
*   **Split Order Determinism:** Reconfirming the filtering and ordering logic for remainder distribution.
*   **Split Checkbox Container:** Ensuring *only* person checkboxes are within `data-testid="expense-split"`.
*   **Settle-Up Algorithm Verification:** Double-checking the greedy approach with exact-match pass for minimal transfers, ensuring it always meets the $\le k-1$ condition.

This comprehensive breakdown ensures that every facet of "Even Keel" is considered, from its core brand identity to the most granular functional and accessibility requirements, guaranteeing a robust, user-friendly, and testable application.

