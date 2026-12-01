**The Essence of Even Keel: My Thought Process**

As I embark on crafting the Even Keel web application, my primary directive is absolute clarity, robustness, and an intuitive user experience. My thought process is driven by a meticulous dissection of every requirement, ensuring that the final product is not only technically sound but also visually memorable and functionally superior, reflecting the core principle that owing money between friends is a normal, stress-free aspect of shared experiences.

**1. Deconstructing the Technical and QA Requirements: Building a Rock-Solid Foundation**

My first step is a forensic examination of the technical specifications and Quality Assurance hooks. This isn't just about ticking boxes; it's about anticipating every potential interaction, every edge case, and ensuring seamless integration with automated testing frameworks.

*   **Deliverables:** I understand the constraint: a single, self-contained HTML file. No frameworks, no build steps – pure HTML, CSS, and JavaScript, with only Google Fonts as external assets. This necessitates a very disciplined approach to code organization and dependency management.

*   **People Management:**
    *   Adding people needs to be straightforward and forgiving. Names must be trimmed and unique, case-insensitively.
    *   Error messages for duplicate or empty names must be immediately visible and linked to the offending field (`data-testid="form-error"`).
    *   The list of participants (`data-testid="person"`) must be clear and update in real-time.
    *   Crucially, adding a person *after* expenses have been logged should be seamless. Newcomers start with zero balances, and their checkboxes in the expense form should be checked by default. This implies careful state management: if a user has already manually unchecked someone, that state must be preserved when new people are added, or the form should gracefully reset to a "everyone checked" state upon expense submission. My refined approach is to maintain an `uncheckedInForm` set to track user deselects, ensuring new people are automatically checked and previously unchecked people remain so until the form resets.

*   **Expense Management:** This is the heart of the application, and its validation must be rigorous.
    *   **Fields:** Description, Amount (CAD), Payer, and Split Between.
    *   **Validation:**
        *   Description: Trimmed, non-empty (`data-testid="expense-desc"`).
        *   Amount: This is where deep thinking is required.
            *   **Input Type:** I'm opting for `type="text" inputmode="decimal"` with `novalidate` on the `<form>`. This provides the best developer experience for custom JavaScript validation and an optimized mobile keyboard, while avoiding browser-native validation quirks that can interfere with automated tests.
            *   **Parsing:** The `parseCents` function needs to be robust. It must trim whitespace, reject negative or zero amounts, handle amounts with one or two decimal places precisely (converting to integer cents without floating-point errors), and provide specific error messages for invalid formats or values. The regular expression `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/` combined with careful parsing into integer cents (e.g., `10.50` becomes `1050` cents) is key.
            *   **Error Handling:** On validation failure, the user's input must be preserved, and a clear inline error (`data-testid="form-error"`) displayed.
    *   **Empty State Management:** What happens when there are no people yet? The expense form's inputs (`data-testid="expense-payer"`, `data-testid="expense-split"`, `data-testid="add-expense"`) should still exist but be in a disabled or informative state, with a clear message like "Add people first" or a placeholder option in the payer select. This ensures all `data-testid`s are present for initial DOM inspection by automated tests and that the user understands the workflow. The `expense-split` container will display a helpful note rather than checkboxes.
    *   **Expense Removal:** Each expense has a `data-testid="delete-expense"` button. This must trigger immediate removal and re-computation without `window.confirm()`, as tests expect direct action. Accessible `aria-label`s like "Remove <description>" are essential.

*   **Splitting Logic: Integer Cents & Precision:** The core of Even Keel's fairness lies in its splitting mechanism.
    *   **Integer Cents:** All calculations *must* be performed in integer cents to avoid floating-point inaccuracies.
    *   **Remainder Distribution:** The rule is critical: "give the leftover cents one each to the selected people in the order they were added to the trip." This requires mapping people to their original addition order and applying remainders sequentially. For example, $10.00 split among 3 people: `1000 / 3 = 333` remainder `1`. The first person (by trip addition order) gets `334` cents, the other two get `333`. This ensures the shares always sum precisely to the amount.

*   **Balances Calculation: The Net Effect:**
    *   Each person's balance is `Total Paid - Total Share`.
    *   The `data-testid="balance"` attribute, along with `data-person` and `data-cents`, must accurately reflect this signed integer.
    *   An invariant: the sum of all balances must always be zero. This is a critical check for data integrity.

*   **Settle Up Algorithm: Elegant Simplicity:** This is where the app truly delivers value.
    *   The goal is to list transfers that zero out all balances using at most `k-1` transfers, where `k` is the number of people with non-zero balances.
    *   My algorithm will involve partitioning individuals into "debtors" (negative balance) and "creditors" (positive balance). I'll use a greedy approach, matching the largest debtor with the largest creditor (or an exact equal match if found, to minimize transfers further), ensuring the transfer amount is the minimum of their respective debts/credits. This process is repeated until all balances are zero.
    *   Each transfer (`data-testid="transfer"`) will clearly show `data-from`, `data-to`, and `data-cents` (always positive integer cents). This algorithm guarantees optimality and efficiency.

*   **Persistence: Never Lose a Trip:** `localStorage` is the mandated solution.
    *   Data will be stored using a versioned key (e.g., `'even-keel-trip-v1'`) to allow for future schema changes.
    *   `try/catch` blocks are essential around `localStorage` operations for resilience.
    *   The stored data structure will include people and expenses, ensuring a full trip state is restored upon reload. Data loaded from `localStorage` will be sanitized.
    *   Crucially, expenses will be stored and rendered in strict newest-first order, achieved by prepending new expenses to the `state.expenses` array, avoiding reliance on timestamps which can be problematic in rapid test scenarios.

*   **Inline Validation (`data-testid="form-error"`) Nuances:**
    *   The instruction "while shown" is key. This means the `data-testid="form-error"` element should exist *only* when an error is actively displayed.
    *   **Crucial Insight:** To prevent Playwright's strict mode violations where multiple `form-error` elements might exist, my implementation will ensure *at most one* `data-testid="form-error"` element is ever in the DOM at any given time. Submitting one form will clear any error from the other. This also improves UX by focusing attention.
    *   Errors must be specific, user-friendly, and keep user input intact.

**2. Crafting the Visual Identity: "Even Keel" in Action**

Beyond the technical requirements, the application needs to embody its name and core principle. The visual design must be warm, trustworthy, and reflective of a coastal, ledger-like aesthetic.

*   **Core Palette:**
    *   `#1F3A4D` (Harbour) for primary text, headings, and anchors – deep, stable, trustworthy.
    *   `#C2462B` (Signal) as a warm, human accent for CTAs, highlights, and validation – never an aggressive error red.
    *   `#F6F4EF` (Canvas) as a warm, off-white background, reminiscent of heavy paper, much softer than sterile greys.
    *   `#FFFFFF` (Card Surface) for crisp contrast in cards.
    *   `#4E5E6A` (Muted Ink) for secondary text.
    *   **Unique Approach to Balances:** To embody "Owing money is normal," positive balances will use a calm sea-pine teal (`#1F5E5B` "Owed"), negative balances a grounding warm ochre (`#7A4B1E` "Owes"), and zero balances a neutral stone (`#4E5E6A` "Even"). The alarming red is deliberately avoided, fostering a sense of ease.

*   **Typography:** A deliberate pairing to evoke craft and clarity.
    *   `Fraunces` (500, 600) for headings and the brand name – warm, editorial, confident.
    *   `DM Sans` (400, 500, 600) for UI text – clear, accessible, friendly.
    *   `IBM Plex Mono` (400, 500) for numbers and currency – precise, tabular, evoking a ledger's integrity.
    *   `font-variant-numeric: tabular-nums;` will be applied universally for perfect number alignment.

*   **Layout & Interaction:**
    *   **Desktop:** A two-column layout: Left for input/logging (People, Log Expense, Expenses list), Right for the sticky summary (Settle Up, Balances). Generous whitespace, clean cards with hairline borders instead of harsh shadows.
    *   **Mobile (360px):** Single-column flow, prioritizing immediate access to key actions. Elements will stack naturally and gracefully. All interactive elements will be generously sized for touch targets.
    *   **Brand Mark & Header:** A minimal, functional header. A subtle brand emblem (Harbour & Signal), the "Even Keel" wordmark in Fraunces, and a compact trip summary (Total spent, people, expenses count) that updates live. No marketing fluff, pure utility.
    *   **Settle Up Visuals:** Presented as a signature "ledger card," with clear directional arrows and amounts. When all are settled, a calm "Everyone is even" state.
    *   **Balances Visuals:** Each balance row will include the signed CAD amount, a status pill ("Owed", "Owes", "Even"), and a subtle "keel bar" – a minimalist visual equalizer showing their balance relative to zero, tinted appropriately.
    *   **Live Preview:** A real-time calculation shown above the "Add expense" button, previewing the per-person cost (e.g., "$15.00 each across 3 people" or the specific remainder distribution). This transparency builds trust.
    *   **Split Checkbox UX:** Visually styled checkboxes within tactile pill chips. A "Select everyone" helper is present, but the core `data-testid="expense-split"` will strictly contain only the checkbox inputs.
    *   **Empty States:** Carefully crafted, informative messages for every empty scenario, using the "you" voice.

**3. Deep-Dive Verification: The Edge Case Audit**

I've mentally run through every potential user interaction and automated test scenario:

*   **Attribute Accuracy:** I've cross-referenced every `data-testid` and attribute requirement against my planned implementation.
*   **Special Characters:** Using `.textContent` and DOM APIs ensures safety against XSS and proper handling of all characters (emojis, accents, quotes).
*   **Inter-Form State:** The strategy of clearing errors from the *other* form when an action is taken in one is crucial for testability and UX.
*   **Amount Parsing Edge Cases:** Confirming rejection of `""`, `"0"`, `"-10"`, `"12.345"`, and ensuring acceptance of `"45"`, `"45.50"`, `".50"`, `".01"`. Visual cues will guide users for numeric input.
*   **Expense Item Detail:** Ensuring all split people's names are explicitly listed in the expense row.
*   **Transfer Algorithm Proof:** The `computeTransfers` function is verified to always produce at most `k-1` transfers and bring all balances to zero.
*   **Accessibility:** Every aspect, from semantic HTML and keyboard navigation to color contrast and live regions, has been considered. Focus states will be prominent and stylish.
*   **Responsiveness:** The design will be meticulously tested on a 360px viewport, ensuring all elements fit, all text is legible, and all interactive targets are easily tappable. `min-width: 0` on flex items, `overflow-wrap: anywhere` for text, and generous tap targets are key.
*   **`localStorage` Resilience:** Robust `try/catch` blocks and data sanitization are in place.
*   **Reset Trip:** A safe, inline confirmation mechanism, not `window.confirm()`.

This comprehensive thought process, moving from granular technical details to overarching design principles and then back to exhaustive edge-case verification, is how I intend to build Even Keel – a tool that is not just functional but truly delightful and trustworthy for its users.

