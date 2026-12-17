**My Thought Process for Building "Even Keel"**

Okay, so the core task here is to create a single, self-contained HTML file that functions as a trip expense splitter called "Even Keel." It needs to be robust, user-friendly, and visually appealing, adhering to specific requirements for functionality, UI, and accessibility. I've broken down the process into understanding the requirements, designing the visual and structural elements, and then diving into the intricate logic and edge cases.

**1. Deconstructing the Requirements: The Blueprint**

First and foremost, I need to ensure the final output is *exactly* one HTML file, starting with `<!doctype html>` and containing everything – HTML, CSS, and JavaScript – without any surrounding explanations. This is critical for the delivery format.

**People Management:**
*   Adding people is straightforward: a name, trimmed, unique (case-insensitive), and with clear error feedback if it's invalid or a duplicate.
*   The list of current trip members must be displayed, with each person identifiable.

**Expense Tracking:**
*   Expenses need a description, a required amount (positive, two decimal places, CAD).
*   A payer must be selected from the list of people.
*   Crucially, I need to define *who* an expense is split between. By default, everyone is included, but users should be able to select specific individuals.
*   The splitting logic is key: equal division in integer cents, with any leftover cents distributed one by one to the selected people in the order they were added. This ensures perfect accuracy.
*   Expenses should be listed chronologically (newest first) and each must be removable.
*   Invalid expense entries need to be clearly flagged with inline error messages, while retaining the user's input for correction.

**Balances and Settlement:**
*   The core of the application is showing each person's balance: what they've paid minus their share of expenses. Positive means they are owed, negative means they owe. These balances need to be clearly represented with specific data attributes for testing.
*   The "Settle up" feature is essential. I need to generate a list of minimal transfers (ideally `k-1` for `k` people with non-zero balances) to bring everyone to zero. The prompt hints at a greedy algorithm, which is a reliable approach for this.

**General Functionality & Design Constraints:**
*   **Currency Formatting:** All money must be displayed in Canadian dollars using `Intl.NumberFormat`.
*   **Persistence:** `localStorage` is a must for saving trip data between sessions.
*   **User Experience:** Useful empty states, responsive design (working from 360px up), and accessibility (labels, keyboard nav, focus, contrast) are non-negotiable.
*   **Code Structure:** Plain HTML, CSS, and JS in one file. External fonts are allowed.
*   **QA Hooks:** A comprehensive set of `data-testid` attributes are specified for testing, covering all major UI elements and interactions. I'll need to meticulously implement these.

**2. Visual Design & Branding: "Even Keel" Persona**

The name "Even Keel" evokes a sense of stability and trustworthiness. The brand personality should be steady, honest, and quietly confident, like a well-crafted tool. The maritime theme should be subtle, not kitschy.

*   **Color Palette:** I'm drawn to the provided "Anchor colours."
    *   `#1F3A4D` (Harbour Navy) for primary elements – text, headers, actions.
    *   `#C2462B` (Signal Red-Orange) for key call-to-actions and alerts.
    *   `#F6F4EF` (Paper/Canvas) as the main background, giving it a warm, chart-paper feel.
    *   `#FFFFFF` (Card Surface) for contained elements.
    *   `#ECE9E1` (Subtle Tint) for less prominent UI areas.
    *   `#D6D1C7` (Border) for clean lines.
    *   `#4A5965` (Ink Secondary) for less critical text.
    *   For balances, `positive/owed` should be a calm `#1E6B52` (sea-green). For `negative/owes`, I'll lean towards the primary Harbour Navy (`#1F3A4D`) or a muted rust (`#8C3B2B`) rather than a jarring red, to keep the tone of "owing money is normal."
*   **Typography:** A combination of `Fraunces` (600) for brand/section titles and `Plus Jakarta Sans` (various weights) for UI elements and body text is an excellent choice – cohesive, legible, and distinctive. `JetBrains Mono` or tabular figures in `Plus Jakarta Sans` for numbers will ensure currency alignment.
*   **Layout:**
    *   A clean header with the "Even Keel" wordmark and perhaps a subtle trip summary. A "Reset trip" button with inline confirmation is good.
    *   A responsive two-column layout for larger screens (`>= 860px`): left for people and expense input, right for balances and the expense list.
    *   A single-column flow for mobile (`360px` to `859px`), prioritizing the logical order of operations.
    *   Strict CSS (`box-sizing`, `min-width`, `overflow-wrap`) is vital to prevent horizontal scrolling, especially at the minimum width.

**3. Edge Cases and Logic Details: The Nitty-Gritty**

This is where the "expert in their field" part really comes in. I need to meticulously handle:

*   **Integer Cents Handling:**
    *   A robust regex (`/^\d+(\.\d{1,2})?$/`) for amounts, plus a check for `> 0`.
    *   Converting amounts to cents needs to be precise. Splitting by the decimal, padding cents with a zero if needed (`padEnd(2, '0')`), and then calculating `dollars * 100 + cents`. No floating-point inaccuracies allowed!
    *   Rejecting invalid formats like `-5`, `0`, `0.00`, `12.345`, and non-numeric strings is essential.

*   **Split Logic with Remainders:**
    *   When calculating shares, I'll use `Math.floor(amountCents / numberOfSelectedPeople)` for the base amount and the modulo operator (`%`) for the remainder.
    *   The remainder cents will be distributed to the *first* `remainder` people in the `state.people` ordered list. This ensures consistent, predictable distribution.
    *   The sum of calculated shares *must* equal the total amount in cents.

*   **Balance Calculation:**
    *   Initialize everyone's balance to zero.
    *   Iterate through expenses: add the amount to the payer's balance.
    *   For each expense, calculate the shares for the `splitBetween` individuals (again, ordered by `state.people`) and *subtract* that share from each person's balance.

*   **Settle Up Algorithm:**
    *   Filter out people with zero balances.
    *   Partition the remaining people into `debtors` (negative balance) and `creditors` (positive balance).
    *   Sort both lists by the absolute value of their balance (descending).
    *   A two-pointer approach (one for debtors, one for creditors) will work. In each step, determine the minimum transfer amount between the current debtor and creditor, record the transfer, update their balances, and advance the pointer(s) if a balance is zeroed out. This guarantees the `k-1` transfer limit.

*   **Default Split Selection:**
    *   When a new person is added, their checkbox in the expense split list should be checked by default, *without* resetting other form inputs (desc, amount, payer).
    *   Upon successful expense addition, the form should clear and *all* split checkboxes should be reset to checked.

*   **Validation Message Rendering:**
    *   The `<p data-testid="form-error">` element should only exist (or have the `data-testid` attribute) when an error message is actually being displayed. This means dynamically adding/removing it or its attribute, rather than leaving an empty element in the DOM.

*   **HTML Escaping:**
    *   Any user-generated content (names, descriptions) must be properly escaped or handled using `textContent` to prevent XSS vulnerabilities and ensure correct rendering of special characters. I'll likely create a helper function for this.

With all these considerations in mind, I can now proceed to assemble the complete HTML file, integrating the design, functionality, and rigorous logic into a single, cohesive unit.

