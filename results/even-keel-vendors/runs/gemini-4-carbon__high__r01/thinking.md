**My Thought Process for Building "Even Keel"**

My primary directive is to design and engineer **Even Keel** to an exceptional standard, adhering rigidly to every functional requirement, edge case, QA hook, accessibility guideline, and aesthetic principle. This means dissecting the prompt meticulously and ensuring the final output is a perfect, self-contained HTML document.

First, I'll tackle the **Output Format**: It must be a single, complete HTML file, starting with `<!doctype html>` and containing only plain HTML, CSS, and JavaScript. No frameworks, build tools, or external scripts – except for Google Fonts stylesheets. This constraint emphasizes a pure, unadulterated web component.

Next, I'll immerse myself in **Brand & Product Philosophy: Even Keel**.
*   **Who it's for**: Groups of friends on trips, often using phones or passing a laptop around. This immediately tells me the UI needs to be incredibly simple, intuitive, and robust across various screen sizes, especially mobile.
*   **What it should feel like**: Simple, fair, steady, honest, and confident. The aesthetic inspiration is a maritime logbook or a well-printed field ledger: warm off-white paper, deep navy (`#1F3A4D`), warm red-orange (`#C2462B`), crisp tabular numerals, understated rules, and calm language. It's a tool people trust, not a game or a bank.
*   **The Core Principle**: "Owing money between friends is normal, not a problem." This is paramount. I must avoid any visual cues that shame or alarm users when they have a negative balance. Debt should not be portrayed in scary "danger red" with warning icons. The Signal red-orange (`#C2462B`) is reserved for purposeful accents, interactive elements, or clear directional cues, while balances (positive and negative) should feel neutral, matter-of-fact, and legible. I'll use deep navy or slate tones for this, employing clear language like "gets back $X" or "owes $X," and calm badges instead of alarming ones. All text and color combinations must meet WCAG AA contrast ratios.

**Anchor Colours**:
*   `#1F3A4D` (Harbour - deep navy): My primary branding color, conveying stability and depth.
*   `#C2462B` (Signal - warm red-orange): My accent color for interactive elements, highlighting crucial actions or status indicators. I've done the math: `#C2462B` on white is `4.995:1` (passes AA for interactive elements, borderline for text). On a warmer paper like `#F8F6F1`, it's `4.62:1`. For small text on warmer paper, I'll use a slightly deeper shade like `#AC3920` for better contrast (e.g., `5.8:1`). For buttons with white text on Harbour (`#1F3A4D`), contrast is a solid `11.9:1`. Every foreground/background pair will be meticulously checked for `>= 4.5:1` (normal text) and `>= 3:1` (UI components/large text).

**Typography**:
*   For headings/display: **Newsreader** (optical size `6..72`, weights `500/600`) provides a crisp, steady, maritime-almanac clarity. Alternatively, **Fraunces** or **Instrument Serif** or **Source Serif 4** or **Baskervville** could work. Newsreader feels the most aligned with a "literary logbook" feel.
*   For UI/body and figures: **IBM Plex Sans** is wonderfully crisp, honest, and utilitarian, with excellent legibility. **IBM Plex Mono** (or `font-variant-numeric: tabular-nums`) will ensure Canadian dollar figures align cleanly, like a ship's logbook.
*   The combination of **Newsreader**, **IBM Plex Sans**, and **IBM Plex Mono** strikes a perfect balance between warmth and functional clarity, avoiding the sterile feel of corporate accounting software.

Then, I'll meticulously examine the **Functional Requirements & Edge Cases**. This is where the rigorous testing aspect comes in, and every QA hook is a contract.

*   **The `<main>` element**: It will be wrapped with `data-testid="app"` to ensure `within(getByTestId('app'))` can find all sub-elements for robust testing.
*   **Person name input (`data-testid="person-name"`)**: Needs a visible `<label>`. Adding a person will work via a form submission (Enter key or button click) using `.trim()` and checking for uniqueness (case-insensitive). Input will be cleared on success, but retained on error, showing an inline message (`data-testid="form-error"`). This error message element will *only* exist in the DOM when an error is actually displayed, crucial for avoiding test collisions.
*   **People list (`data-testid="person"`)**: Each person's name will be the *exact* text content. No extraneous characters will be added within this `data-testid` element to ensure automated tests checking `toHaveText('Ana')` pass. If a person is added, they'll appear in the list in the order they were added. Deleting people is not requested, simplifying state management.
*   **Expenses Form & Behavior**:
    *   `data-testid="expense-desc"`: Required, trimmed, non-empty.
    *   `data-testid="expense-amount"`: This is crucial. To keep what the user typed on invalid input (e.g., `12.345`, `-10`, `abc`), it MUST be `type="text" inputmode="decimal"`. `type="number"` sanitizes invalid input to `""`, breaking the requirement. I'll use a robust custom parser to convert input strings to integer cents, avoiding floating-point issues entirely. It must be greater than 0 and have at most 2 decimal places.
    *   `data-testid="expense-payer"`: A `<select>` element, with options corresponding to people on the trip.
    *   `data-testid="expense-split"`: A container for checkboxes. Each person added to the trip will have a corresponding checkbox (`<input type="checkbox" value="PersonName">`). By default, ALL people will be checked, and this state will be managed intelligently so new people added are automatically included in splits unless explicitly deselected.
    *   `data-testid="add-expense"`: The submit button.
*   **Form State Preservation**: When adding a person, any existing expense description or amount typed will be preserved. If an expense form has an error, and then a person is successfully added, that expense error message should be cleared to provide immediate user feedback.
*   **Splitting Logic & Integer Cents**: This requires careful implementation. The amount will be split equally. Any cents that don't divide evenly will be distributed one by one to selected people *in the order they were added to the trip*. This distribution must be precise, using integer math to avoid floating-point inaccuracies. Every balance calculation must be recomputed dynamically from scratch when any change occurs (adding/deleting expenses, adding people).
*   **`data-cents` format**: For balances (`data-testid="balance"`) and transfers (`data-testid="transfer"`), values will be signed integer cents (e.g., `"-334"`, `"0"`, `"667"`). No `"+"` prefix for positive numbers, and no `"-0"`. This aligns with standard JS integer string conversion and how testing libraries assert numeric attributes.
*   **Settle Up Algorithm**: This is a critical piece. I need to implement a greedy algorithm that minimizes transfers, ensuring at most `nonZeroCount - 1` transfers are generated. This will involve pairing debtors and creditors efficiently, potentially with an initial pass to match exact amounts for even faster settlement. The output will be a clear list of `From -> To : $Amount` transfers, each with `data-testid="transfer"`.
*   **Money Formatting**: Strict adherence to `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for all monetary displays. This means no manual string concatenation for currency formatting; the formatter will handle it precisely.
*   **Expenses List Order & Contents**: Newest expenses first. Each expense item (`data-testid="expense"`) must clearly display description, formatted amount, payer, and *all* names of people it was split between. No abbreviations like "everyone"; the exact names are required for testing. Each expense will have a `data-testid="delete-expense"` button for removal.
*   **Balances & Settle Up Empty States**: When there are no people, no balances, and no transfers, clear, helpful empty-state messages will be shown. When all balances are zero, a "Everyone is on an even keel" message will appear, and zero transfers will be listed.
*   **`localStorage` Persistence**: All state (people, expenses) will be saved to `localStorage` using a robust `try-catch` block, and validated upon loading to prevent corrupted data from crashing the app.

Now, the **Product Design & Aesthetic Craft**. This is where I translate the technical requirements into a user experience that embodies the "Even Keel" personality.

*   **Visual Metaphor**: Maritime logbook, brass & sailcloth, field ledger. The core principle about owing money between friends being normal must be visually represented by a balanced, neutral feel, not alarmist debt indicators. Balances will have a subtle visual "waterline" or balance track, with zero being the central point.
*   **Palette**: Building upon Harbour (`#1F3A4D`) and Signal (`#C2462B`), I'll define a full palette: warm off-whites and subtle grays for paper and surfaces (`#F5F2EB`, `#FFFFFF`, `#FAF8F4`), a cool tint for positive balances (`#EBF0F3`), a warm tint for validation (`#FBF0ED`), deep ink (`#152836`), muted grays for secondary text (`#465A69`, `#596D7C`), and specific border colors (`#D8D3C8`, `#7C8A94`). All must meet WCAG AA contrast.
*   **Typography**: Confirmed: **Newsreader** for headings, **IBM Plex Sans** for body text, and **IBM Plex Mono** for numbers and tabular data. This blend is key to the logbook feel.
*   **Masthead**: A calm, informative header with the brand mark, name, tagline, and key trip stats (People, Expenses, Total Spent) displayed using tabular numerals.
*   **Cards as Ledger Sheets**: UI elements will be styled as distinct "cards" on a warm paper background, with subtle depth and borders.
*   **Non-Judgmental Balances**: Each balance row will show the person's name, a breakdown of paid vs. share, and a status badge (`Gets back`, `Owes`, `Even`) with a neutral color scheme, plus a subtle visual balance track.
*   **Settle Up Transfers**: Styled as clear, actionable tickets with directional arrows, using Signal accents, showing exact amounts and names.
*   **Expense Log**: Clean, chronological (newest first) logbook entries with descriptions, amounts, payers, and split details.
*   **Form Validation**: Errors will appear as alerts within the relevant form section, with a distinct Signal red border and clear, actionable messages explaining how to fix the problem.

Finally, I'll perform a **Deep-Dive Verification of Edge Cases and Validation**:

*   **Person Name Validation**: Handling spaces, empty strings, exact duplicates, and case-insensitive duplicates is vital. Names with special characters must be handled safely, using `textContent` and `setAttribute` to prevent XSS or attribute injection.
*   **Expense Validation**: This is complex. I'll test every invalid scenario for description, amount (empty, zero, negative, too many decimals, non-numeric characters), payer, and split checkboxes. Crucially, all typed input must be preserved on invalid submission.
*   **Single-Person Expense / Self-Paid**: Ensuring calculations are correct when a person pays for themselves or only one person is on the trip.
*   **Leftover Cents Order**: The critical requirement for distributing leftover cents to people in the *order they were added to the trip*. This means the internal `people` array must maintain insertion order and be used for this calculation.
*   **Deleting Expenses**: When an expense is deleted, all balances and transfers must be recomputed dynamically from the remaining expenses and people.
*   **`localStorage` Loading**: Persisted data must be loaded and validated correctly.

This exhaustive process, from the broad strokes of brand philosophy to the granular details of edge-case validation and accessibility contrast ratios, ensures that "Even Keel" will be a robust, user-friendly, and aesthetically aligned application that perfectly meets all stated requirements. I'm ready to construct the HTML.

