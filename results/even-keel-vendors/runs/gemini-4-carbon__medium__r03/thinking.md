**My Thought Process for Building "Even Keel"**

My primary objective is to create a single, self-contained HTML web application for "Even Keel," a trip expense splitter. This means I'm aiming for a clean, portable solution with no external JavaScript dependencies, only allowing Google Fonts for typography. The project has a strict set of requirements, including comprehensive `data-testid` attributes for testing, robust accessibility, a responsive design that works from 360px width upwards, proper Canadian Dollar (CAD) formatting, precise integer-based cent math to avoid floating-point errors, a specific greedy/minimal transfer settlement algorithm, and persistent data storage using `localStorage`.

**Brand and Design Direction:**

The brand "Even Keel" evokes a sense of calm, honesty, and quiet confidence, which I want to reflect in the design. The color palette will lean into nautical themes: a deep navy, `#1F3A4D` (let's call it "Harbour"), for primary elements and headings, and a warm, signal red-orange, `#C2462B` (let's call it "Signal"), used sparingly as an accent. I'm avoiding stark, gamified red/green indicators for debt. Instead, I'll use subtle, calm ledger-like tones, like warm canvas backgrounds (`#F6F4EF`) and slate/stone neutrals. Crucially, all text color combinations must meet WCAG AA contrast standards; for instance, `#C2462B` on `#FFFFFF` provides about 5.06:1 contrast, which is sufficient for normal text. `#1F3A4D` on `#F6F4EF` offers a much higher contrast of about 10.5:1.

For typography, I'll leverage Google Fonts. I'm considering pairing a serif font like *Newsreader* or *Fraunces* for a calm, editorial heading feel with a sans-serif like *Plus Jakarta Sans* or *Inter* for the main UI. To ensure numbers align like a ship's logbook, I'll use a monospaced font like *IBM Plex Mono* for currency amounts. The combination of *Newsreader* for headings, *Plus Jakarta Sans* for UI, and *IBM Plex Mono* for amounts feels particularly steady, tactile, and trustworthy.

**Core Requirements and QA Hooks:**

I need to meticulously implement specific `data-testid` attributes for every interactive and informational element to facilitate automated testing. This includes:

*   The main application container: `<main data-testid="app">`.
*   The person name input field: `<input data-testid="person-name">`, ensuring it has a visible `<label>`.
*   The "Add Person" button: `<button data-testid="add-person">`.
*   Each individual person listed: `<li data-testid="person">`.
*   Expense description input: `<input data-testid="expense-desc">`, with its own label.
*   Expense amount input: `<input data-testid="expense-amount">`, also with a label.
*   The payer `<select>` dropdown: `<select data-testid="expense-payer">`, where each `<option>`'s `value` will be a person's name.
*   The container for split checkboxes: `<div data-testid="expense-split">`, which must contain exactly one `<input type="checkbox">` per person, with the `value` being their name. By default, everyone should be checked.
*   The "Add Expense" button: `<button data-testid="add-expense">`.
*   Each expense item in the list: `<li data-testid="expense">`, displayed newest first, with a "delete-expense" button inside.
*   Each person's balance: displayed with `<li data-testid="balance" data-person="<name>" data-cents="<signed integer cents>">`.
*   Each settlement transfer: shown with `<li data-testid="transfer" data-from="<name>" data-to="<name>" data-cents="<positive integer cents>">`.
*   Any inline validation message *while shown*: `<div data-testid="form-error">`. A critical detail here is that this element should *not* be present in the DOM when there are no active errors, ensuring tests only find it when it's visible and relevant.

**Core Logic and Edge Cases:**

*   **Money Formatting:** I'll use `Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for displaying currency. This will ensure amounts are formatted correctly for Canada, including negative values. The plan is to format `cents / 100` directly, so `-$12.50` is displayed as intended.
*   **Amount Validation:** This is crucial for maintaining data integrity.
    *   Amounts must be required, greater than $0.00, and have at most two decimal places.
    *   I'll use `type="text" inputmode="decimal"` for the amount input. This provides better control over user input than `type="number"`, especially for handling non-numeric characters or trailing decimals.
    *   I'll implement a robust parsing function that handles trimming, optional leading `$`, ensures no negative values or zero amounts, checks for more than two decimal places, and validates against a strict decimal pattern. This function will parse raw input into integer cents, preventing floating-point inaccuracies entirely. For example, `12.5` becomes `1250` cents, and `0.05` becomes `5` cents.
*   **Expense Validation:**
    *   If no people are added to the trip, submitting an expense should display an error (`data-testid="form-error"`) indicating that at least one person needs to be added. The form inputs should retain their values.
    *   An empty description (after trimming) will trigger a `form-error`.
    *   If no payer is selected (e.g., if the select list is empty because there are no people), an error will show.
    *   If no one is selected in the split checkboxes (zero checked), a `form-error` will appear.
    *   All form inputs and selections should be preserved when validation errors occur, allowing users to correct them easily.
*   **Splitting Cents:** When splitting an expense, I need to ensure that the `amountCents` are distributed as evenly as possible among the selected people. The division will be based on the order people were added to the trip. For example, if an expense is $10.00 (1000 cents) split between three people, each gets a base of 333 cents, and the remaining 1 cent is given to the first person in the split list. This ensures the total sum of individual shares always equals the total expense amount.
*   **Settling Up Algorithm:** The requirement is to bring all balances to zero using the minimum number of transfers, specifically "at most one fewer transfer than the number of people with a non-zero balance." This strongly suggests the standard greedy algorithm: sorting debtors by amount owed and creditors by amount they are owed, then pairing the highest debtor with the highest creditor, transferring the minimum of their amounts, and repeating. This process guarantees that at least one balance becomes zero with each transfer, and the final transfer resolves two balances, fulfilling the `<= k - 1` transfer count for `k` non-zero balances. I'll ensure the sorting considers the order people were added as a tie-breaker for intuitive results.
*   **Persistence (`localStorage`):** The application's state (people and expenses) will be saved to `localStorage` using a versioned key (e.g., `even_keel_trip_v1`) on every change. When the app loads, it will attempt to retrieve and parse this data. All `localStorage` operations will be wrapped in `try/catch` blocks for resilience, and the loaded data will be defensively validated.
*   **Expense List Order:** Expenses will be stored with a unique ID, description, amount, payer, split details, and timestamp. They will be displayed in the list with the newest expense at the top.

**Refining UX and Visual Design:**

*   **Color Palette Refinement:**
    *   `--harbour` (`#1F3A4D`): For headers, primary buttons, strong headings, and balance bar backgrounds.
    *   `--signal` (`#C2462B`): For accent borders, error callouts, subtle badges, and secondary action emphasis.
    *   `--canvas` (`#F5F2EB`): A warm, off-white background.
    *   `--surface` (`#FFFFFF`): For cards and content areas.
    *   `--border` (`#D8D3C8`): A subtle, warm rule line.
    *   Contrast ratios will be checked and adjusted to ensure AA compliance, even for secondary text.
*   **Layout:**
    *   **Desktop (`>= 900px`):** A two-column layout. The left column will house "The Crew/People" management and the "Log an Expense" form. The right column will display "Balances & Settle Up" prominently, followed by the "Expense Log."
    *   **Mobile (`360px` to `899px`):** A clean, single-column stack. I'll use `box-sizing: border-box` and `min-width: 0` on flex/grid children, along with `overflow-wrap: anywhere`, to prevent any horizontal scrolling, even with long names or descriptions.
*   **Split Checkboxes UX:** The "Split between" section will use styled, accessible native checkboxes within labels. I'll include "All" / "None" helper buttons *outside* the `data-testid="expense-split"` div for better semantic structure and add real-time previews of individual shares as the amount is typed.
*   **Person Addition and Form State:** When a user adds a person, the "Payer" select options and "Split" checkboxes must update dynamically without clearing the current expense form inputs. New people will be checked by default in the split options if all previous people were also checked, ensuring the "everyone selected by default" rule remains intuitive.
*   **Accessibility:** All form controls will have explicit `<label>` elements. Keyboard navigation will be smooth, with clearly visible focus indicators using `:focus-visible`. Color contrast will be a high priority, especially for text and interactive elements.
*   **Voice and Copy:** The language used will be plain, calm, and specific, addressing the user directly ("you"). Empty states and confirmations will be handled with clear, friendly messages.
*   **Clear Trip Functionality:** A subtle "Start a new trip" or "Clear trip" option will be available, likely in the header, with a simple two-step confirmation (e.g., "Confirm clear" / "Cancel") to prevent accidental data loss.

**Final Review of All Requirements:**

I'll perform a final check to ensure all `data-testid` attributes are precisely as specified, that DOM elements are structured logically, and that all logic—especially math and state management—is sound. The use of `el.dataset` for setting attributes like `data-person`, `data-cents`, etc., will be prioritized over string interpolation to prevent potential XSS or quoting issues with names or values. I'm committed to delivering a robust, user-friendly, and testable application that meets every single one of these detailed requirements.

