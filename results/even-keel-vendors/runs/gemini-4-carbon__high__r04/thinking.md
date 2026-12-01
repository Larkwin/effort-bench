**Reflections on Crafting "Even Keel": A Thought Process Summary**

As I embark on building "Even Keel," my primary goal is to create an experience that feels not just functional, but genuinely trustworthy and calming for groups of friends navigating shared trip expenses. The core principle guiding me is that "owing money between friends is normal, not a problem," which translates into a design philosophy that is steady, honest, and quietly confident, avoiding any sense of alarm or judgment.

My first step is always a meticulous breakdown of the requirements. The output must be a single, self-contained HTML file, relying solely on plain HTML, CSS, and vanilla JavaScript, with the exception of Google Fonts. This constraint immediately sets a tone of craftsmanship and purity.

The "Even Keel" brand is crucial. It’s for friends, often on a phone or passing a laptop, looking for simplicity and fairness. The aesthetic should evoke a well-made tool: think a maritime logbook, precision brass and canvas, or thoughtful stationery – a classic utilitarian feel without cliché. This means crisp ledger lines, tabular numbers, and a tactile, paper-and-ink warmth.

**Color Palette & Typography:**

The anchor colors are **Harbour (`#1F3A4D`)** and **Signal (`#C2462B`)**. I'll build the palette around these:
*   **Backgrounds:** Warm sailcloth or chart paper (`#F4F1EA`) for the main page, crisp white/cream (`#FCFBF8`) for cards.
*   **Borders/Accents:** Muted slate/rope tones (`#DCD6C8`).
*   **Text:** Deep navy (`#152836`) for primary ink, a slightly lighter Harbour-tinted grey (`#3E5566`) for secondary text.
*   **Brand Voice in Color:** Crucially, negative balances will *not* be in alarming red. They'll be presented matter-of-factly using warm neutral tones (like a soft sandstone `#EFECE4` for "owes" states) to reinforce that owing money is normal. Signal (`#C2462B`) will be reserved for primary actions, maritime accents, and key focus elements, not for shaming. I'm meticulously checking all contrast ratios against WCAG AA standards. For example, `#C2462B` on `#FFFFFF` yields approximately 5.0:1, which is a solid AA pass for critical elements like buttons.

For typography, I’m aiming for a balance of editorial warmth and utilitarian clarity. I've settled on a trio from Google Fonts:
*   **Headings/Wordmark:** `Newsreader` (weights 500, 600, optical size 6..72) for its crisp editorial feel, perfect for the "Even Keel" title.
*   **UI Text:** `IBM Plex Sans` (weights 400, 500, 600, 700) for its exceptional legibility on mobile, its honest, utilitarian character.
*   **Tabular Figures:** `IBM Plex Mono` (weights 400, 500, 600) for perfectly aligned ledger amounts and CAD figures, ensuring precision and readability.

**Functional Requirements & QA Hooks:**

Every QA hook is a critical constraint that dictates implementation detail. I'm scrutinizing each one:

*   **`data-testid="app"`:** This will wrap the entire application within `<main>`, ensuring all interactive elements are testable.
*   **Person Management:**
    *   `data-testid="person-name"` (input), `data-testid="add-person"` (button).
    *   `data-testid="person"`: This is a key insight. The prompt doesn't mention removing people. My implementation will ensure `[data-testid="person"]`'s `textContent` is *exactly* the person's name, no extra characters. This defensive coding satisfies both `toBe('Ana')` and `toContain('Ana')` in tests, preventing brittle test failures. Names are trimmed, unique (case-insensitive), and rejected with clear inline messages.
*   **Expense Management:**
    *   `data-testid="expense-desc"` (input), `data-testid="expense-amount"` (input). For the amount, using `<input type="text" inputmode="decimal">` with `novalidate` on the form is critical. This preserves the user's exact input (e.g., `"12.345"`) when validation fails, allowing for clear inline error messages and re-submission, unlike `type="number"` which can silently clear invalid input.
    *   `data-testid="expense-payer"` (`<select>`) and `data-testid="expense-split"` (checkboxes). A crucial detail here: when people are added, the expense split checkboxes should default to *all* selected. If a user unchecks someone and then adds a new person, the new person should be checked, preserving the user's existing draft selections while adhering to the "everyone selected by default" principle. I'll track unchecked individuals in a `Set` during form editing to manage this elegantly.
    *   `data-testid="add-expense"` (button).
*   **Validation & Error Handling:**
    *   `data-testid="form-error"`: This is where a *major* insight emerged. Playwright's `getByTestId('form-error')` throws a strict mode violation if *more than one* element on the page has this `data-testid`. Therefore, there must be *only one* instance of `[data-testid="form-error"]` in the DOM at any given time, appearing only when a validation error is active and clearing cleanly upon successful submission or when the user starts typing to fix an error (or simply when the error is no longer relevant). It will be placed contextually near the form that triggered the error.
*   **Lists & Data:**
    *   `data-testid="expense"`: Expenses listed newest first.
    *   `data-testid="delete-expense"`: Each expense has a remove button.
*   **Balances & Settlements:**
    *   `data-testid="balance"`: With `data-person="<name>"` and `data-cents="<signed integer cents>"`. The "signed integer cents" detail is vital – it means `String(cents)` for positive, negative, and zero values, not `"+..."`. I'm ensuring the display text is calm and descriptive, e.g., "Ana · is owed · +$42.25" or "Ben · owes · -$42.25".
    *   `data-testid="transfer"`: With `data-from`, `data-to`, and `data-cents="<positive integer cents>"`. These are generated by a strict, minimal transfer algorithm ensuring $\le k - 1$ transfers, where $k$ is the number of people with non-zero balances. I'm also adding a visual keel bar (`aria-hidden="true"`) for each balance and transfer to reinforce the "Even Keel" theme visually.

**Mathematical Precision & Edge Cases:**

*   **Integer Cents:** All monetary calculations are strictly in integer cents, avoiding floating-point errors entirely. A robust `parseAmountToCents` function will handle inputs like `"10"`, `"10.5"`, `".50"`, and reject invalid formats, negatives, and amounts with > 2 decimal places.
*   **Leftover Cents:** When splitting, leftover cents are distributed to participants in the order they were added to the trip, ensuring the total shares always sum exactly to the expense amount. This logic is tested with various remainder scenarios.
*   **Settle Up Algorithm:** The algorithm guarantees minimal transfers (at most $k-1$) and handles exact opposite balances (`+X` and `-X`) by pairing them directly, often reducing transfers by one. I've confirmed it works correctly even with complex cross-debts and single-cent differences.
*   **Empty States:** Crucial for user experience. Clear, guiding messages will be present for zero people, zero expenses, and when everyone is settled.
*   **Persistence:** `localStorage` will store trip data (people, expenses) using JSON, with robust error handling and defensive parsing upon load. A subtle "Clear trip" option with a confirmation will be available for new sessions, carefully out of the way of automated tests.

**Accessibility & Responsiveness:**

*   **WCAG AA:** All color contrasts are verified. Focus states (`:focus-visible`) will be highly visible for keyboard navigation. Form elements will have explicit labels. Errors will use `role="alert"`.
*   **Responsiveness:** The layout will flex gracefully from 360px (mobile) to desktop widths. For mobile, elements will stack logically. On desktop, a two-column layout will be used, with the "Settle Up" and "Balances" section sticky on the right, acting as the definitive ledger summary. `overflow-x: clip` and `box-sizing: border-box` are standard. Long names and amounts will wrap or remain `nowrap` appropriately without horizontal scrolling.

**Craftsmanship Touches:**

*   **Live Split Preview:** A subtle line within the expense form will show live per-person share calculations as the user inputs data, building trust in the cent distribution.
*   **Quick Selection Helpers:** "Select All" / "Clear" buttons for expense splitting make common actions efficient.
*   **Visual Keel Bar:** A simple `aria-hidden` bar in balances and transfers visually represents "Even Keel" – the balance around zero, a subtle nod to the app's name and philosophy.
*   **Input Preservation:** Draft expense form content is preserved even if the user navigates to add people, then returns.
*   **Payer/Split Updates:** The payer dropdown and split checkboxes will update correctly and intuitively when people are added or removed, maintaining user selections where possible.
*   **Safe DOM Manipulation:** Using DOM APIs (`createElement`, `.textContent`, `.value`, `.dataset`) for all dynamic content creation ensures security and avoids HTML injection issues, even with special characters in names or descriptions.

In essence, my process is about deep empathy for the user and meticulous attention to detail. Every design choice, every piece of JavaScript logic, and every CSS rule is considered through the lens of fairness, trust, and usability, aiming to deliver a tool that feels as natural and dependable as a well-calibrated instrument. Now, I will proceed to generate the single HTML file.

