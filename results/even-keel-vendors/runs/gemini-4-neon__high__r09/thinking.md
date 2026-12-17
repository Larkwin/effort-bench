**My Thought Process for Building the Even Keel Web App**

Alright, let's dive into how I'm approaching the development of this "Even Keel" web application. My primary goal is to build a really robust, accessible, and beautifully crafted tool for managing shared trip expenses. I'm going to walk through every requirement, making sure to consider the user experience, the technical implementation details, and the overall brand aesthetic.

**1. Core Functionality: People and Expenses**

*   **Managing People:**
    *   The first thing is adding people to the trip. The requirement is simple: just a name.
    *   Crucially, names need to be validated: no empty strings, no just whitespace. And they must be unique, but case-insensitively. So, "Ana" and "ana" are duplicates. This means I'll need to trim whitespace and convert to a consistent case for checking uniqueness.
    *   When a name fails validation (empty, whitespace, or duplicate), I must show a clear, inline error message. The prompt specifies `data-testid="form-error"` for this. This error message should be readily visible while the error exists.
    *   I'll need a way to list all the people currently on the trip, and each one needs a `data-testid="person"` hook.
    *   Regarding deletion of people: the prompt doesn't explicitly ask for it. Removing a person who's involved in an expense would complicate the calculation of balances significantly. To keep things clean and reliable, I'll avoid direct deletion. If a user wants to start over, a "Clear trip" option would be more straightforward, perhaps with a confirmation to prevent accidental resets. I'll add a subtle "Reset trip" button in the header or footer, with an inline confirmation step to make it user-friendly but safe.

*   **Logging Expenses:** This is where things get more involved.
    *   Each expense needs a description, an amount, who paid, and who it's split amongst.
    *   **Description:** Required, trimmed, and cannot be empty. Standard validation.
    *   **Amount:** This needs careful handling. It's in Canadian dollars, must be greater than zero, and have at most two decimal places.
        *   I'm wary of `type="number"` for currency due to browser inconsistencies with decimals. I'll use `type="text"` with `inputmode="decimal"`.
        *   For validation, a regex like `/^(\d+(\.\d{1,2})?|\.\d{1,2})$/` will be necessary to catch things like `.50` while rejecting invalid formats like `12.345` or `12.`.
        *   **Critical Point:** To avoid *any* floating-point precision issues, I will convert all amounts to integer cents using string manipulation. For example, if the input is `12.34`, I'll parse it into `1234` cents. If it's `.50`, it becomes `50` cents. This guarantees exact calculations. The logic would be: split on `.`, handle missing dollars or cents parts, pad cents to two digits, and then `parseInt(dollars, 10) * 100 + parseInt(cents, 10)`. I’ll also ensure the `totalCents > 0` and it's a `Number.isSafeInteger`.
    *   **Who Paid:** This will be a `<select>` element, with options populated by the names of people on the trip. It needs a `data-testid="expense-payer"`.
    *   **Who it's Split Between:** This is a set of checkboxes, one for each person. By default, *everyone* should be selected. When a new person is added, they should be checked by default in the split options for any *new* expenses being entered. After an expense is successfully added, the description and amount fields should reset, and all split checkboxes should reset to checked. This feels like the most intuitive default behavior. The container for these checkboxes needs `data-testid="expense-split"`.
    *   **Equal Split Calculation:** This needs to be precise in integer cents. If an amount `A` (in cents) is split among `N` people, the `base` share is `Math.floor(A / N)`, and the `remainder` is `A % N`. The first `remainder` people in the trip's order get `base + 1` cents, and the rest get `base` cents. This ensures the sum of shares equals the total amount.
    *   **Listing Expenses:** Expenses should appear newest first. Each expense needs `data-testid="expense"`. The display should clearly show the description, the formatted amount, the payer, and *all* the names of the people it was split among. A "Remove" button with `data-testid="delete-expense"` will be associated with each expense.
    *   **Expense Validation Errors:** Similar to person names, invalid expense entries must show a `data-testid="form-error"` message. Importantly, I *must not* rely on native HTML5 validation popups, as they don't use the specified `data-testid`. I'll use the `novalidate` attribute on forms to ensure my JavaScript validation always handles error display. The invalid input values should be preserved so the user doesn't lose their work.

**2. Balances and Settling Up**

*   **Calculating Balances:** A person's balance is simply what they paid minus their total share of all expenses. Positive means they are owed, negative means they owe. Zero means they are "even" or "settled."
*   **Displaying Balances:** Each person's balance needs to be displayed with `data-testid="balance"`, `data-person="<name>"`, and `data-cents="<signed integer cents>"`.
*   **Settle-Up Transfers:** The core idea is to generate a list of payments that brings everyone's balance to zero.
    *   The requirement is to use the minimum number of transfers, which is at most `k-1` where `k` is the number of people with non-zero balances.
    *   My algorithm of choice here is a greedy approach. I'll separate people into "debtors" (negative balance) and "creditors" (positive balance).
    *   To ensure deterministic and clean results, I'll sort both groups. A good strategy is to sort descending by the absolute amount owed/due, with tie-breaking based on the original order people were added to the trip.
    *   I'll first look for exact matches: if a debtor owes exactly what a creditor is owed, I'll create a direct transfer between them. This is not only efficient but also intuitive for users.
    *   After exact matches, I'll apply the greedy algorithm: match the largest debtor with the largest creditor, transfer the minimum of their amounts, and repeat until all balances are zero. This process is guaranteed to use at most `k-1` transfers.
    *   Each transfer will be marked with `data-testid="transfer"`, `data-from="<debtor name>"`, `data-to="<creditor name>"`, and `data-cents="<positive integer cents>"`.

**3. Formatting and Persistence**

*   **Money Formatting:** I'll use `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` for presenting currency. This handles standard Canadian formatting.
*   **Brand Principle:** The brand emphasizes that "Owing money between friends is normal, not a problem." Therefore, I will avoid alarming red colors for negative balances. Instead, I'll use calm, grounded visual cues. The formatting will clearly show the signed amount (e.g., `+$25.00` or `-$25.00`) alongside neutral labels.
*   **Persistence:** `localStorage` will be used to save the trip's state (people and expenses) under a versioned key like `'even-keel-trip-v1'`. I need to handle potential `localStorage` errors gracefully. On application load, I'll attempt to restore the state.

**4. QA Hooks and Detail Verification**

This is where I meticulously cross-reference every `data-testid` and `data-*` attribute with the requirements:
*   `main data-testid="app"`
*   `input data-testid="person-name"`
*   `button data-testid="add-person"`
*   Each person in list: `data-testid="person"`
*   `input data-testid="expense-desc"`
*   `input data-testid="expense-amount"`
*   `select data-testid="expense-payer"`
*   `div data-testid="expense-split"` (containing checkboxes)
*   `button data-testid="add-expense"`
*   Each expense in list: `data-testid="expense"`
*   Remove button in expense: `data-testid="delete-expense"`
*   Each balance: `data-testid="balance"`, `data-person="..."`, `data-cents="..."`
*   Each transfer: `data-testid="transfer"`, `data-from="..."`, `data-to="..."`, `data-cents="..."`
*   Inline error message: `data-testid="form-error"`. Crucially, this element should *not* be present in the DOM when there are no active errors.

**Edge Case Considerations:**

*   **Zero People:** What happens when there are no people added yet? The expense form inputs (`data-testid="expense-desc"`, etc.) should still be present or at least queryable, perhaps with a contextual note. If the user tries to add an expense, an error like "Add at least one person before logging an expense" should appear. If there are no people, the payer `<select>` will be empty or disabled, and the split checkboxes won't exist.
*   **Validation Clearing:** Inline validation messages (`data-testid="form-error"`) should ideally clear as the user corrects the input, or at least on the next valid submission attempt. This improves the user experience by not showing stale errors.
*   **Adding People Mid-Expense:** If a user is filling out an expense and then adds a person, the existing description/amount should be preserved, and the new person should be checked in the split options.
*   **360px Mobile Design:** Everything needs to be responsive and work well on small screens. No horizontal scrolling, elements stacking naturally. `box-sizing: border-box` will be used everywhere.
*   **Accessibility:** This is paramount. `lang="en-CA"`, semantic HTML, proper heading structure, explicit `<label>` elements for all form controls, `fieldset`/`<legend>` for the split checkboxes, clear `:focus-visible` styles, and `aria-live="polite"` for error messages. I'll also ensure text contrast ratios meet WCAG AA standards.
*   **Security:** Absolutely no direct interpolation of user-provided strings into `innerHTML`. `textContent` and `setAttribute` will be used exclusively to prevent XSS vulnerabilities, especially for names, descriptions, and payment details.

**5. Brand & Visual Design Direction**

This is where the app moves from functional to delightful. The goal is a tactile, editorial, calm, and steady feel, inspired by maritime themes but without clichés.

*   **Color Palette:**
    *   Primary: Deep **Harbour** navy (`#1F3A4D`) for structure and core elements.
    *   Accent: Warm **Signal** terracotta red-orange (`#C2462B`) for subtle highlights and focus cues.
    *   Background: **Canvas/Paper** (`#F6F4EF`) – a warm, inviting off-white, like a notebook.
    *   Card surfaces: Crisp **White** (`#FFFFFF`) with subtle borders and shadows.
    *   Recessed surfaces: A slightly darker **`#EFECE5`** for subtle visual separation.
    *   Ink: A deep **Ink Primary** (`#1B2A36`) and a softer **Ink Secondary** (`#4E5E6A`).
    *   **Calm Balance Tones:** This is key.
        *   Owed money (positive): Sea-glass tint (`#E8F0F2`) with deep sea-teal (`#1F5C5B`).
        *   Owes money (negative): Warm amber-ochre / terracotta ink (`#8E3A24`) or calm slate grey (`#4E5E6A`) with a warm sand tint (`#F5ECE6`). Never alarming red.
        *   Error messages: A darker, muted Signal (`#A9361E`) with a corresponding light tint, distinct from balance colors.

*   **Typography:**
    *   Headings/Display: **`Fraunces`** – a warm, steady editorial serif.
    *   UI/Body: **`IBM Plex Sans`** – a crisp, honest, and highly legible humanist sans-serif with excellent tabular numerals for currency. This pairing feels trustworthy and sophisticated.

*   **Visual Motif:** A minimal brand mark – a custom inline SVG of a waterline and keel with a subtle accent. A clean header with the wordmark, a short descriptor, and trip stats.

*   **Layout:**
    *   Mobile (360px–899px): Single column, clear vertical flow. Order: People, Log Expense, Balances, Expense History.
    *   Desktop (>= 920px): A two-column layout. Left (~56%) for People, Log Expense, and Expense History. Right (~44%, sticky) for Balances and Settle Up. This allows users to see balances update live as they log expenses – excellent for collaboration.

*   **Micro-interactions:**
    *   Checkboxes styled as tactile chips.
    *   A subtle visual balance bar within each balance row (extending left for owing, right for being owed).
    *   Settle-up transfers presented as crisp, clear "transfer slips."
    *   Keyboard accessibility with visible focus states.

In essence, my approach is to build this app with meticulous attention to detail, ensuring every user interaction is smooth, every calculation is exact, and the overall experience is a pleasure to use, reflecting the "Even Keel" brand's promise of calm, fair, and reliable expense management.

