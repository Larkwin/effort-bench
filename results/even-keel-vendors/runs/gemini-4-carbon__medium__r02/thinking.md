**An Integrated Approach to Trip Expense Splitting: Crafting "Even Keel"**

My core objective is to build "Even Keel," a single-file, responsive, and accessible web application for splitting trip expenses. The vision is to create a user experience that embodies our brand identity: a calm, honest, and steady voice, emphasizing that "Owing money between friends is normal, not a problem." This requires not just functional robustness but also meticulous adherence to all QA `data-testid` hooks and exact business logic requirements, ensuring a seamless integration into any testing or product ecosystem.

My thinking process has been structured to address every facet of this project, from fundamental data handling to the nuances of user interface design and accessibility.

**1. Understanding and Implementing Core Requirements with Rigor:**

My first priority is to get the foundational data structures and interactions right.

*   **People Management:** Names must be trimmed, non-empty, and case-insensitively unique. Rejections will use an inline `data-testid="form-error"` mechanism. Crucially, I've devised a strategy for this error display: only *one* error will ever be present in the DOM at any time, ensuring that automated tests querying `getByTestId('form-error')` won't encounter strict-mode failures. The error element will be removed from the DOM as soon as the error is resolved, either by correction or by the resolution of another form's error.

*   **Expense Logging:**
    *   **Description:** A trimmed, non-empty string.
    *   **Amount:** This is a critical area requiring extreme precision. The amount must be in Canadian dollars, greater than zero, and at most two decimal places. To avoid floating-point bugs, all calculations will be performed using integer cents. I've opted for `type="text" inputmode="decimal"` for the amount input to better control user input and enable precise validation using a regex like `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`. I will also explicitly use `novalidate` on forms to ensure our custom JavaScript validation, which renders `data-testid="form-error"`, takes precedence over native browser validation. A robust `parseCents` helper function will handle conversion, rejection of invalid formats, and conversion to integer cents accurately.
    *   **Payer & Split:** The payer will be selected via a `<select data-testid="expense-payer">`. The "split between" selection will use checkboxes within `<div data-testid="expense-split">`. A key UX and implementation detail is that when new people are added, they will automatically be included in the payer select and have their split checkboxes checked by default. When a new expense is successfully added, the form will reset to have all participants checked by default for the next expense. Crucially, if an invalid expense is rejected, I will preserve the user's typed description, amount, payer selection, and split checkbox states.
    *   **Share Calculation (Integer Cents Math):** The core logic here is to ensure that the total amount of an expense is split precisely. For a given amount in cents, I'll calculate the base share per person (`Math.floor(totalCents / count)`) and the remainder (`totalCents % count`). The first `remainder` people, ordered by their addition to the trip, will receive `base + 1` cents, while the rest receive `base` cents. This guarantees exact sum-up.
    *   **Expense List:** Expenses will be displayed in a list, newest first. Each expense item will have `data-testid="expense"` and will clearly show the description, the formatted CAD amount, the payer, and who it was split between. Importantly, the names of everyone it was split between will be explicitly listed to satisfy QA checks for text content. A `data-testid="delete-expense"` button will be available for each, triggering immediate recalculation.

*   **Balances and Settling Up:**
    *   **Individual Balances:** I will calculate each person's balance as their total paid minus their total share. This will be rendered in a clear, calm manner with `data-testid="balance"`, `data-person`, and `data-cents` attributes. The displayed balance will use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for precise formatting, alongside human-readable labels like "Owes," "Gets back," or "Even," avoiding alarming colors and reinforcing the "normal, not a problem" ethos.
    *   **Settle-Up Transfers:** This is where the mathematical elegance of the algorithm shines. The requirement is to guarantee at most `k - 1` transfers, where `k` is the number of people with non-zero balances. I've verified that a standard two-pointer greedy matching algorithm (debtors sorted descending, creditors sorted descending) mathematically guarantees this. To further refine it, I will prioritize matching exact debit/credit pairs first. Each transfer will be clearly marked with `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents` (always positive).

*   **Persistence:** All trip data (people and expenses) will be saved to `localStorage` using a specific key (`even_keel_trip_v1`). This will be wrapped in `try/catch` blocks to gracefully handle potential storage restrictions. On application load, the data will be read and validated, ensuring the app remains functional even with slightly corrupted storage. A "Reset trip" button will also be available, with a gentle inline confirmation.

**2. Crafting the "Even Keel" Brand Identity and User Experience:**

Beyond pure functionality, the brand identity must be palpable.

*   **Color Palette:** I'm committed to using Harbour `#1F3A4D` for its depth and trustworthiness, Signal `#C2462B` for primary actions and crisp accents, and a range of warm, subtle tones like `#F5F2EB` (canvas background) and `#FCFBF8` (card surface) to evoke a calm, logbook-like feel. All color combinations will be rigorously checked against WCAG AA contrast ratios (at least 4.5:1). The Signal `#C2462B` button background with white text achieves a 5.01:1 contrast ratio, comfortably meeting AA.

*   **Typography:** A blend of `Fraunces` for headings, `Plus Jakarta Sans` for UI text, and `IBM Plex Mono` for ledger amounts will provide a tactile, readable, and polished feel, reminiscent of a well-kept ship's log.

*   **Layout & Hierarchy:**
    *   **Mobile-First:** A clean, single-column layout will ensure usability on smaller screens, with generous tap targets.
    *   **Desktop:** A two-column layout within a single `<main data-testid="app">` element will balance input forms (left) with summary information (right). The left column will house "Add person" and "Log an expense" forms, followed by the list of people and expenses. The right column will prominently feature the "Settle up" section and individual balances.
    *   **Visual Cues:** I'll use subtle geometric shapes and clean lines, avoiding overwhelming graphics. The "even keel" concept will be visually reinforced, perhaps with balance bars subtly centered on a zero line.

*   **Interactive Elements & QA Hooks:** My design process actively integrates the required `data-testid` attributes. For example, each person's chip will have `data-testid="person"`, but its text content will be precisely the person's name. This is crucial for tests like `expect(page.getByTestId('person')).toHaveText(['Ana', 'Ben'])`. If I were to add extra text or icons directly to the DOM element, these tests would fail. I'll use CSS pseudo-elements (like `::before` for decorative dots) to enhance visual appeal without impacting `textContent`. Similarly, the container for split checkboxes (`data-testid="expense-split"`) will contain only the checkbox inputs themselves, ensuring accurate selection by testers using `getByLabel` or `getAllByRole('checkbox')`. Live split previews will be rendered *outside* this specific `data-testid` to maintain its integrity.

**3. Refined Edge Case Handling and Robustness:**

*   **Form Error Management:** The single `data-testid="form-error"` element is key. It will be dynamically added and removed from the DOM, ensuring strict mode in testing frameworks is respected. Error messages will be specific and helpful, guiding the user.
*   **Data Integrity:** Using integer cents for all monetary calculations prevents floating-point errors. `Intl.NumberFormat` ensures accurate CAD currency display.
*   **Accessibility:** All interactive elements will have visible labels. Focus states (`:focus-visible`) will be clearly styled. Custom checkboxes will utilize native `<input type="checkbox">` elements styled to meet design requirements, preserving keyboard and assistive technology compatibility.
*   **XSS Prevention:** I will exclusively use DOM manipulation APIs (`.textContent`, `.setAttribute`, `.dataset`) when inserting user-generated content into the DOM. This is the most robust defense against XSS attacks, especially with names or descriptions that might contain special characters or potentially malicious code. Using `el.value = name` and `el.dataset.person = name` inherently handles these complexities safely.

**4. Iterative Refinement and "Ship's Log" Polish:**

The application will offer a "live split preview" below the split checkboxes, dynamically updating as the user types amounts or selects/deselects participants. This preview will show how the current amount would split among selected individuals, enhancing transparency without interfering with the primary input fields or their focus states during user interaction. This commitment to detailed feedback and precise data handling, all while adhering to the strict requirements of the QA test hooks and the calm, honest brand voice, forms the backbone of my approach to building "Even Keel."

By meticulously planning and executing each of these points, I am confident that "Even Keel" will be a robust, user-friendly, and fully compliant application, truly embodying its name by ensuring trip finances are managed with steady, transparent fairness.

