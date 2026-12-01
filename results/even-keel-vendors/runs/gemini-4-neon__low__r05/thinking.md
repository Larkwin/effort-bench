**Planning the "Even Keel" Application: A Self-Contained HTML Solution**

My primary objective is to construct a robust, single, self-contained HTML file for an application named "Even Keel." This means no external HTML, CSS, or JavaScript files; everything needs to be embedded directly within the HTML document. The core functionality revolves around managing shared expenses among a group of people, calculating balances, and facilitating settling up.

Here’s a breakdown of my thought process in approaching this:

**I. Core Requirements - The Foundation**

My first step is to meticulously dissect the stated requirements to ensure I cover every essential feature:

*   **Single HTML File:** This is paramount. The file must start with `<!doctype html>` and contain all logic and styling. No preamble or postamble text outside the `<html>` tags.
*   **People Management:**
    *   Adding people: I need an input for their name. The system must trim whitespace and enforce uniqueness, ignoring case. If a duplicate name is entered, I’ll need to display a clear error message (`data-testid="form-error"`).
    *   Listing people: Each added person will be displayed in a list, marked with `data-testid="person"`.
*   **Expense Management:**
    *   Input fields: Description (required), amount (required, positive, max 2 decimal places, in CAD), who paid (a dropdown `<select>`), and who the expense is split among (multiple checkboxes, defaulting to everyone).
    *   Splitting logic: This is a critical piece. Expenses must be split equally in integer cents. Any leftover cents will be distributed one by one to the selected individuals in the order they were added to the trip.
    *   Displaying expenses: A list of expenses will be shown, newest first. Each entry should include the description, amount, payer, and who it was split with. Crucially, each expense needs a way to be deleted (`data-testid="delete-expense"`).
    *   Validation: Similar to adding people, invalid expense entries will trigger an inline error message (`data-testid="form-error"`), and the user's input will be preserved.
*   **Balances and Settling Up:**
    *   Calculating balances: For each person, I need to compute their balance (total paid minus total share). A positive balance means they are owed money, and a negative balance means they owe money.
    *   Displaying balances: Each balance will be displayed with specific `data-testid` and `data-person` attributes, and a `data-cents` attribute holding the signed integer value of their balance.
    *   Settling up algorithm: This is a core algorithmic challenge. The goal is to generate a minimal list of transfers (at most `k-1` transfers for `k` people with non-zero balances) that brings everyone’s balance to zero. Each transfer will be tagged with `data-testid="transfer"`, `data-from`, `data-to`, and `data-cents`.
*   **General Application Behavior:**
    *   **Currency Formatting:** All monetary values must be displayed in Canadian Dollars using `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })`.
    *   **Persistence:** Data must be saved to and loaded from `localStorage` to maintain state between sessions.
    *   **Empty States:** The UI should provide helpful messages when there are no people or no expenses yet.
    *   **Responsiveness:** The application must adapt from small mobile screens (360px) to desktop without horizontal scrolling.
    *   **Accessibility:** This is non-negotiable. I need to ensure visible labels, keyboard navigability, visible focus states, and WCAG AA contrast ratios for all elements.
    *   **Plain HTML, CSS, JS:** Only Google Fonts will be allowed as an external resource. Everything else, including CSS and JavaScript, must be embedded.

**II. Brand and Visual Design - "Even Keel" Aesthetics**

The "Even Keel" branding dictates a specific color palette and typography. I'll need to integrate these carefully:

*   **Anchor Colors:**
    *   `#1F3A4D` (Harbour): My primary brand color for headings, buttons, and strong accents.
    *   `#C2462B` (Signal): Used for active accents, error messages, and subtle emphasis. I need to be mindful that negative balances aren't inherently errors, so I'll use more subdued visual cues for them, reserving Signal for true validation failures.
*   **Color Palette:**
    *   Background (`#F6F4EF`): A warm, paper-like canvas.
    *   Surfaces (`#FFFFFF`): Crisp white for cards and distinct areas.
    *   Subtle Surfaces (`#EFECE4`): A slightly recessed feel.
    *   Borders (`#D8D3C8`): Soft, warm lines.
    *   Text: High contrast for primary text (`#172631`) and secondary text (`#4B5B67`).
    *   Balance Tints: Specific, calming colors for positive (`#EBF3EE` with `#1D5B3A` text) and negative (`#F4EFEA` with `#6E4730` text) balances to convey a sense of normalcy rather than alarm.
*   **Typography:**
    *   Headings (`Fraunces`): A warm, trustworthy serif for display text.
    *   Body/UI (`Plus Jakarta Sans`): A clean, legible humanist sans-serif for general content.
    *   Numbers (`tabular-nums` in Plus Jakarta Sans): Essential for aligning monetary values in columns. I'll load `Fraunces` (weights 600, 700) and `Plus Jakarta Sans` (weights 400, 500, 600, 700).

**III. Edge Cases and Logic Details - The Devil is in the Details**

To build a truly robust application, I need to anticipate and precisely handle various logical nuances:

*   **Amount Parsing:** I must create a robust parser for monetary amounts. It should accept formats like `12`, `12.5`, `12.50`, `0.01`, and even `.50`. The validation regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` seems appropriate. Converting to integer cents is crucial to avoid floating-point errors, likely by splitting the string and carefully constructing the cent value. Amounts must be strictly greater than zero.
*   **Splitting Logic Refinement:** The order of people selected for splitting matters. It will be based on their index in the `state.people` array (their addition order). The distribution of remainder cents needs to follow the formula: `base = floor(amount / n)`, `remainder = amount % n`. The first `remainder` people in the selected list receive `base + 1` cent, others get `base`.
*   **Settling Up Algorithm:** My plan is a greedy approach:
    1.  Calculate all individual balances.
    2.  Categorize people into `debtors` (negative balance, storing the absolute amount) and `creditors` (positive balance, storing the amount).
    3.  Sort both `debtors` and `creditors` lists in descending order by their amounts (using trip order as a tie-breaker for deterministic results).
    4.  Iteratively match the largest debtor with the largest creditor, transferring the minimum of their amounts. Update their respective amounts. Advance the pointer in the list for whichever person's balance hits zero. This process guarantees the `k-1` transfer limit.
*   **Adding People Dynamically:** A key interaction: if a user is in the middle of filling out an expense form and then adds a new person, that new person must seamlessly be added to the payer dropdown and appear as a checked option in the split checkboxes, without losing the current input for description, amount, payer, or split selections.
*   **Validation Error Display:** Inline error messages (`data-testid="form-error"`) should only be present in the DOM (or at least have the `data-testid`) when there's an actual error. They should be cleared on successful submission or when the input becomes valid.
*   **HTML Escaping:** To prevent XSS vulnerabilities and ensure proper rendering, all user-generated content (names, descriptions) must be displayed using `textContent` or other secure escaping methods.

**IV. QA Hooks - Ensuring Testability**

The extensive list of `data-testid` attributes is critical for automated testing. I'll meticulously place these on all interactive elements and data display components:

*   Main app container: `<main data-testid="app">`
*   Person form: `data-testid="person-name"`, `data-testid="add-person"`
*   People list: `data-testid="person"` for each entry
*   Expense form: `data-testid="expense-desc"`, `data-testid="expense-amount"`, `data-testid="expense-payer"`, `data-testid="expense-split"` (and child checkboxes), `data-testid="add-expense"`
*   Expense list: `data-testid="expense"` for each entry, `data-testid="delete-expense"` on the delete button
*   Balances: `data-testid="balance"`, `data-person`, `data-cents`
*   Transfers: `data-testid="transfer"`, `data-from`, `data-to`, `data-cents`
*   Form errors: `data-testid="form-error"` on inline validation messages.

By systematically addressing each of these points, I'm confident I can construct a clean, functional, and user-friendly "Even Keel" application that meets all specified requirements within a single HTML file.

