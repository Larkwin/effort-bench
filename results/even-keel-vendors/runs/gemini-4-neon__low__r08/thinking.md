**Planning "Even Keel": A Calm, Trustworthy, Single-File HTML App**

My primary goal here is to craft a robust, user-friendly web application for managing shared trip expenses, specifically designed as a single, self-contained HTML file. The core philosophy for "Even Keel" is to foster a sense of calm and trust, especially around the often-sensitive topic of money. This means a clean, intuitive design, clear feedback, and reliable calculations.

I've meticulously broken down the requirements into a checklist to ensure every aspect is covered:

*   **Structure**: It absolutely must be a single HTML file, starting with `<!doctype html>` and containing all the necessary HTML, CSS, and JavaScript within it. No external files except for Google Fonts.
*   **People Management**:
    *   I need to allow users to add people by name. These names must be unique (case-insensitive and trimmed) and any invalid entries should be met with clear inline error messages.
    *   A list of all people involved in the trip needs to be readily visible.
*   **Expense Tracking**:
    *   Each expense requires a description and an amount in CAD. The amount must be a positive number with at most two decimal places. Validation here is key.
    *   I need to specify who paid for the expense. This will be a dropdown populated with the names of the people added to the trip.
    *   Expenses need to be split among one or more people. By default, everyone added to the trip will be included in the split. The splitting mechanism needs to handle equal distribution of integer cents, with any leftover cents being distributed one by one to selected individuals in the order they were added to the trip.
    *   Expenses will be listed in a log, with the newest entries appearing first. Each entry should clearly display the description, amount, payer, and who it was split amongst. Crucially, each expense must have a delete button.
    *   Similar to adding people, invalid expense entries must be rejected with clear, inline error messages, and importantly, the user's entered data (description, amount, payer, split selection) must be preserved so they can correct it.
*   **Balance and Settlement**:
    *   The app needs to calculate each person's balance: total paid minus their total share. A positive balance means they are owed money, while a negative balance means they owe money.
    *   These balances will be displayed in a dedicated section, clearly indicating the person and their balance in cents.
    *   The settlement-up feature is critical. It needs to propose a series of transfers to bring everyone's balance to zero. The requirement is to achieve this in at most `k - 1` transfers, where `k` is the number of people with non-zero balances. This strongly suggests a greedy algorithm, likely matching the largest debtor with the largest creditor, as this approach guarantees resolving at least one person per transfer.
    *   These proposed transfers will also be clearly displayed, showing who owes whom and the exact amount in cents.
*   **General Design and Accessibility**:
    *   All monetary values will be formatted using `Intl.NumberFormat` for Canadian currency (`en-CA`).
    *   Persistence is essential. The trip data must be saved to `localStorage` so that a page reload doesn't lose any progress.
    *   The application should have helpful empty states to guide users when there are no people or expenses yet.
    *   Responsiveness is a must. It needs to look and function well on screens as small as 360px wide, without horizontal scrolling, and scale up to desktop views.
    *   Accessibility will be a priority, adhering to WCAG AA contrast ratios, with visible labels, keyboard navigability, and clear focus indicators.
    *   The design language itself needs to be calm and trustworthy. I've selected a palette of deep navy (`Harbour`), warm red-orange (`Signal`) for accents, a warm off-white (`Canvas/Paper`), a crisp white for cards (`Surface`), muted ink for text, and specific tones for positive (`sea-pine green`) and negative (`warm amber/ochre` or `harbour-slate`) balances. The negative balance color is intentionally NOT an alarming red, reflecting the philosophy that owing money is normal among friends.
    *   Typography will be a thoughtful pairing of `Fraunces` for headings and `DM Sans` for body text, with `tabular-nums` enabled for clean number alignment.
    *   The layout will be clean and intuitive. A header with the app name and summary, and a two-column layout on desktop that stacks neatly on mobile.
*   **Quality Assurance Hooks**: I've also noted down all the required `data-testid` attributes, which are crucial for automated testing and ensuring the application behaves as expected across all features.

I've also identified several potential edge cases that require careful handling:

*   **Amount Parsing**: This needs to be robust. I'll use a regular expression to validate the input and a precise method for converting string amounts to integer cents to avoid floating-point inaccuracies. Rejection for non-positive amounts or invalid formats is necessary.
*   **Split Calculation**: The logic for distributing leftovers must be deterministic and follow the order of people as they appear in the trip's state.
*   **Default Selections and State Preservation**: New people added should automatically be checked for expense splits, and crucially, when an expense submission fails validation, the form state must be preserved.
*   **Form Errors**: The error messages (`data-testid="form-error"`) should only be present or visible when there's an actual error to display.
*   **Settle Up Algorithm**: The greedy approach needs to be implemented carefully, sorting debtors and creditors appropriately and handling the transfer amounts correctly to ensure the `k - 1` transfer limit is met.
*   **LocalStorage Reliability**: `localStorage` operations, especially parsing, will be wrapped in `try...catch` blocks to handle potential errors gracefully.

With these requirements and design considerations firmly in mind, I'm ready to proceed with writing the complete, self-contained HTML file for "Even Keel."

