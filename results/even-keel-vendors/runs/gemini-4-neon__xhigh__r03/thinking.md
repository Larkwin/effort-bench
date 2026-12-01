**My Thought Process for Building "Even Keel"**

Alright, let's break down how I've approached building this "Even Keel" trip expense splitter. The goal is to create a single, self-contained HTML file that's not just functional but also aligns perfectly with the brand's ethos: steady, honest, and quietly confident.

First, I dove deep into the requirements, listing out every functional need, QA hook, accessibility constraint, design principle, and edge case. This became my blueprint.

**QA Hooks and Automation:** I paid **critical** attention to the `data-testid` attributes. These aren't just labels; they're essential for automated testing, ensuring reliability. I specifically thought about how elements like the `form-error` should behave: it should only exist in the DOM when an error is actively shown, which makes Playwright's `toBeVisible()` and `toHaveCount(0)` checks work perfectly. I also considered the scenario of zero people – instead of disabling the expense form, I decided to keep it visible with a clear, calming message, which is friendlier for users and prevents tests from failing on "element not found." This approach also means I don't need to worry about tests failing if a user adds people after seeing an initial empty expense form state. For the `person` `data-testid`, I made sure it would *only* contain the person's name, avoiding any extra text like remove buttons, so `toHaveText('Ana')` works reliably, while using CSS `::before` for visual accents.

**Detailed Functional Specification & Edge Cases:**

*   **People:** I've nailed the name validation: trimming, checking for emptiness, and ensuring case-insensitive uniqueness. When a name fails validation, a clear inline message appears. I'm also ensuring that when a person is added, the input clears, and focus feels natural, ready for the next name. I've deliberately omitted a "remove person" button as it wasn't specified, and it could complicate the logic unnecessarily for this scope.
*   **Expenses:** This is where the math gets interesting.
    *   **Amount Input:** I've chosen `type="text" inputmode="decimal"` over `type="number"` for the amount input. This is crucial for robust validation and ensuring that users can type amounts like "12.345" or "0.00" without the browser interfering or clearing the input unexpectedly. This preserves "what the user typed" for error display, which is a key requirement. My `parseAmountToCents` function is designed to be extremely precise, handling formats like "12", "12.5", "12.50", ".50", and rejecting invalid inputs like "0", negative numbers, or those with more than two decimal places. It always converts to integer cents to avoid floating-point errors.
    *   **Split Logic:** The core challenge here is distributing cents evenly and handling remainders. I've implemented a clear algorithm that gives leftover cents one by one to selected people in the order they were added to the trip. This ensures the math always adds up perfectly. I'm also ensuring that when a new person is added, their checkbox in the "split between" section is automatically checked.
    *   **Validation Flow:** If an expense form has validation errors, I'm making sure *none* of the user's input (description, amount, payer, split selections) is cleared. The error message remains visible until fixed or the form is submitted successfully. Crucially, when interacting with either the "add person" or "add expense" forms, I'm clearing any stale errors from the *other* form, ensuring at most one `form-error` element exists at a time, which is vital for clean testing and UI consistency.
*   **Balances and Settlement:**
    *   **Balance Calculation:** I've confirmed the math: sum of all paid amounts minus sum of all shares *must* equal zero across all people. This is a fundamental invariant. The `data-cents` attribute will store the exact integer cent value.
    *   **Display:** For balances, I'm aiming for calm, clear presentation. Positive balances (owed back) will have a subtle Harbour tint and clear labelling, while negative balances (owing) will use a gentle Signal accent – never alarming, just informative. I'm also planning to show the "Paid X · Share Y" breakdown directly beneath each person's balance for maximum transparency.
    *   **Settle-up Algorithm:** I've detailed an algorithm that guarantees the minimum number of transfers (`<= nonZeroCount - 1`). It includes an optimization to find exact matches first, which can further reduce transfers and makes the solution more elegant and efficient. Every transfer will have the required `data-from`, `data-to`, and `data-cents` attributes.
*   **Currency Formatting:** I'm using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays, ensuring consistency and correctness. My `formatCAD` helper will always work with integer cents divided by 100, preventing float issues.
*   **Persistence:** All trip data will be saved to `localStorage` in a structured, versioned JSON format, ensuring that a page reload restores the exact state. I'm also including defensive `try/catch` blocks for `localStorage` operations.
*   **Accessibility & Responsiveness:** This is paramount. Every input has a clear, visible `<label>`. Focus states are prominent and distinct for keyboard navigation. At 360px, the layout will stack and wrap intelligently with `overflow-wrap: anywhere` and `word-break: break-word` to prevent any horizontal scrolling. Touch targets will be generous.

**Visual and Brand Design:**

This is where "Even Keel" truly comes alive. I'm drawing inspiration from the brand's name and ethos:
*   **Colours:** I'm using the deep "Harbour" `#1F3A4D` as the anchor for trust and steadiness, and the warm "Signal" `#C2462B` for decisive, human accents. The background will be a warm, unbleached "#F6F3EC" canvas, not sterile white. All colour pairings will meet WCAG AA contrast standards, with a keen eye on readability for both large text and smaller UI elements. I've specifically chosen a darker Signal ink (`#A3371F`) for small text on tinted backgrounds to maintain contrast integrity.
*   **Typography:** I've selected `Newsreader` for headings – it has that subtle literary warmth and maritime-editorial authority. For body text and UI, `IBM Plex Sans` is chosen for its excellent legibility, particularly with `font-variant-numeric: tabular-nums` for clean currency alignment, fitting the ledger-like feel.
*   **Layout:** On desktop, a responsive two-column grid will separate the "Trip Ledger" (people, expenses) from the "Summary" (balances, settle-up). On mobile, it stacks cleanly. Every interactive element will be easily accessible via keyboard, with logical tab order and clear focus rings.
*   **UI Elements:** Input fields will have crisp borders and ample padding. People will appear as tactile pills. Expense split options will be interactive checkbox "chips" that visually change when checked, using Harbour tint for their active state. The "Add expense" button will be in Signal red for clear prominence. Balance displays will use subtle coloured accent bars. Settle-up transfers will be presented in a calm, clear ledger format, emphasizing "X pays Y" with readable phrasing.
*   **Empty States:** I'm designing these to be helpful and inviting, guiding users on what to do next without being intrusive.
*   **Inline Validation:** Errors will be presented in a dedicated, accessible region using a calming tint and a distinct Signal accent border, always paired with the exact typed input.

**Edge Case Scenarios:**

I've walked through numerous potential scenarios:
*   **Initial State:** Blank slate, clear empty states.
*   **Adding People:** Handling trims, duplicates, empty names. Ensuring the person list updates, and crucially, that the payer dropdown and split checkboxes populate correctly immediately.
*   **Adding Expenses:** Rigorous testing of all validation rules for description, amount (including decimal places and zero/negative values), payer, and split selections. I'm ensuring that if an error occurs, all user input is preserved.
*   **Cent Splitting:** Tracing scenarios with odd numbers of cents and people to confirm the remainder distribution works as specified.
*   **Expense Removal:** Verifying that removing an expense correctly recalculates balances and settlement transfers instantly.
*   **Persistence & Reload:** Simulating a page reload to confirm all data is saved and restored accurately.
*   **Currency Display:** Double-checking all formats, especially positive balances (`+$X.XX`) and zero amounts.
*   **Split Checkbox State:** Confirming that when a new person is added mid-expense-entry, their checkbox is automatically ticked, and that successful expense submission resets all split checkboxes to their "all selected" default state.
*   **Transfer Count:** Re-validating my algorithm's guarantee of `transfers.length <= nonZeroCount - 1` even with complex balance distributions, including zero-balance individuals.

**Final Polish:**

I'm thinking about small touches like a subtle visual indicator for the trip summary (people count, total spent), a quiet "New Trip" button with an inline confirmation (not a jarring `window.confirm`), and ensuring that even the smallest decorative elements (like the Harbour dot on person pills) are implemented via CSS pseudo-elements so they don't interfere with `textContent` for QA. The goal is a polished, editorial feel – a tool that feels built to last and to be trusted.

