**My Thought Process for Building "Even Keel"**

My primary goal here is to meticulously craft a web application for "Even Keel" that feels exceptionally reliable, user-friendly, and calm, all while being presented as a single, self-contained HTML file. This isn't just about functionality; it's about creating a tactile, trustworthy experience for managing trip expenses.

Here's how I've broken down the requirements and my thought process for each aspect:

**Core Structure and Externalities (Requirement 1):**
I know it has to be a single HTML file, starting with `<!doctype html>` and nothing before or after it. The only exception for external resources is Google Fonts. This means all CSS and JavaScript will be inlined, which is a key constraint for portability and testability.

**Managing People (Requirement 2):**
*   **Adding People:** The process needs to be straightforward. Users will type a name into an input field marked with `data-testid="person-name"` and click a button labeled `data-testid="add-person"`.
*   **Validation:** Names must be trimmed, cannot be empty, and must be unique, ignoring case. So, "Ana" and "ana" are the same.
*   **Inline Errors:** If a name is invalid (empty, duplicate), I need to show a clear error message *inline*. Crucially, the `data-testid="form-error"` attribute should *only* be present on the element when an error message is actually being displayed. This means removing the `data-testid` or the element itself when there's no error, to ensure tests querying for this attribute only find visible issues.
*   **Displaying People:** Once added, everyone will be listed, with each person's entry having `data-testid="person"`.
*   **Removability:** The requirements *don't* explicitly ask for people to be removable. I've considered the complexity of handling expenses if someone is removed, and decided against it for now to keep things simple and robust. However, a "Clear trip" or "Start a new trip" function, perhaps with a subtle inline confirmation or `confirm()` dialog, would be useful for users, and I'll add a simple, unobtrusive version.

**Handling Expenses (Requirement 3):**
*   **Description & Amount Inputs:**
    *   Description (`data-testid="expense-desc"`): Must be trimmed and non-empty.
    *   Amount (`data-testid="expense-amount"`): This is critical. It must be in CAD, greater than 0, and have at most two decimal places. I'm leaning towards `type="text"` with `inputmode="decimal"` rather than `type="number"`. This gives me more control over validation, especially for the "at most 2 decimal places" rule, and prevents browser-native validation messages from interfering with my custom `data-testid="form-error"` messages. I'll also add `novalidate` to the form so that invalid test submissions trigger my custom error handling.
*   **Amount Parsing Logic:** I've thought deeply about how to handle currency. Floating-point math is notoriously tricky for exact cents. So, I'll parse the amount as a string, split it at the decimal, and convert it to integer cents. This ensures `19.99 * 100` doesn't become `1998.9999999999998`. The regex will be something like `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` to handle various valid inputs like `12`, `12.5`, `12.50`, and `.50`, while rejecting invalid formats. I'll also ensure the parsed cent value is strictly greater than zero.
*   **Payer Selection:** A `<select>` dropdown (`data-testid="expense-payer"`) will list all added people. Its `value` will be the person's name. It must be one of the people on the trip. It will default to the first person added.
*   **Split Between:** A container (`data-testid="expense-split"`) will hold checkboxes, one for each person. By default, *everyone* should be checked. When a new person is added, they should automatically be checked in any new expense forms. When an expense is successfully added, the split selection should reset to "all checked."
*   **Form Rejection:** If an expense submission fails validation (e.g., invalid amount, no one selected for split), the form should retain the user's input (description, amount, payer, and split selections) and display the `data-testid="form-error"`.
*   **Adding Expenses:** A button with `data-testid="add-expense"` will trigger the addition.
*   **Expense List:** Expenses will be listed chronologically (newest first), each with `data-testid="expense"`, showing description, amount, payer, and who it was split among. Each expense will also have a delete button (`data-testid="delete-expense"`).

**Balances and Settling Up (Requirement 4):**
*   **Individual Balances:** For each person, I need to calculate their balance: total paid minus their total share. This will be in integer cents. The element displaying this will have `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer>"`. A positive `data-cents` means they are owed money, negative means they owe money, and zero means they are even.
*   **Settle Up Transfers:** The goal is to generate a list of transfers that brings everyone's balance to zero using the minimum number of transactions (at most `k-1`, where `k` is the number of people with non-zero balances). I'll use a greedy algorithm:
    1.  Separate people into "debtors" (negative balance) and "creditors" (positive balance).
    2.  Sort both lists descending by the absolute amount owed/to be received.
    3.  Iteratively match the largest debtor with the largest creditor, transferring the minimum of their amounts. This guarantees efficiency. Each transfer will have `data-testid="transfer"`, `data-from="<debtor name>"`, `data-to="<creditor name>"`, and `data-cents="<positive integer>"`.

**General Application Enhancements (Requirement 5):**
*   **Money Formatting:** I'll use `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for consistent and user-friendly currency display. For balances, I'll use clear language like "Owed $X" or "Owes $X" alongside the formatted amount to convey warmth and reduce any stigma around owing money.
*   **Persistence:** `localStorage` is key for saving the trip state on every change and loading it on startup. I'll implement robust JSON parsing and validation to handle potential corruption gracefully.
*   **Empty States:** The app needs helpful, calm empty states when there are no people or expenses yet.
*   **Responsiveness:** It must work flawlessly from 360px wide without horizontal scrolling, all the way up to desktop screens.
*   **Accessibility:** This is non-negotiable. Every input will have a visible `<label>`, keyboard navigation will be fully supported, focus states will be clear (`:focus-visible`), and WCAG AA contrast ratios will be maintained for all text.
*   **Root Element:** The entire application will be wrapped in `<main data-testid="app">`.

**Brand and Visual Design Direction:**
This is where I focus on making "Even Keel" feel special. I want it to be:
*   **Personality:** Steady, honest, and quietly confident. I'm picturing a beautifully printed maritime logbook or a linen-bound ledger.
*   **Color Palette:** Centered around a deep "Harbour navy" (`#1F3A4D`) and a sparing "Signal red-orange" (`#C2462B`). Other colors include a warm "Canvas" off-white (`#F6F3EC`), clean "Surface" white (`#FFFFFF`), subtle "Surface Subtle" (`#EFECE3`), and refined "Border/Hairline" shades. For balances, I'll use calming "Sea Pine" green (`#1F6B5C`) for positive amounts and a warm, non-alarming "Warm Ochre/Slate-Amber" (`#8A4B2A`) for negative amounts, reinforcing the idea that owing money is normal.
*   **Typography:** A sophisticated pairing of **Fraunces** (for headings, adding a soft, timeless editorial feel) and **DM Sans** (for UI and body text, ensuring legibility and friendliness). I'll enable `font-variant-numeric: tabular-nums` on currency figures for perfect ledger-like alignment.
*   **Layout:**
    *   A concise top bar with a minimal brand mark, the app name, subtitle, and perhaps a summary stat and a subtle reset action.
    *   A two-column desktop layout (collapsing to one column on smaller screens) with the left column for inputs (people, expense form) and the expense log, and the right column (sticky on desktop) for balances and the settle-up plan.
*   **Elevating Details:** No horizontal scroll at 360px, generous touch targets, clear focus indicators, and live regions for screen reader users.

**Edge Cases and Testability:**
I'm performing a mental walkthrough of every QA scenario:
*   **People:** Testing trimming, empty input, case-insensitivity, and the error message behavior precisely.
*   **Expenses:** Rigorous testing of all amount formats, required fields, payer selection, and the default/reset behavior of split checkboxes. I'll also confirm that invalid submissions keep all entered data.
*   **Splitting Math:** I've detailed how to handle remainders to ensure exact splits, using the order people were added.
*   **Deleting Expenses:** This action needs to immediately trigger recalculations.
*   **Balances & Settle Up:** Ensuring the `data-cents` attribute is correctly formatted and that the settlement algorithm produces the minimal, correct transfers.
*   **Persistence:** Verifying that `localStorage` saves and loads the state correctly.
*   **XSS Safety:** Absolutely crucial. I'll use `textContent` and `setAttribute` exclusively, never injecting raw HTML from user inputs. This also handles special characters in names gracefully.

My overall approach is to build this with a focus on precision, user experience, and robust testing, ensuring every interaction feels deliberate and trustworthy.

