**Building "Even Keel": A Thoughtful Approach to Shared Trip Expenses**

Alright, the prompt lays out a very specific, deeply considered vision for "Even Keel," and my primary goal is to ensure I translate every single requirement into a functional, robust, and delightful user experience. My thought process starts by dissecting the requirements layer by layer, always with an eye towards the user's goals and the specific technical constraints.

**1. Understanding the Core Requirements & Constraints:**

First, I'm looking at the fundamental deliverables and constraints: a single HTML file containing plain HTML, CSS, and JavaScript. No frameworks, no build steps. Only Google Fonts are allowed as external resources. This means everything must be self-contained and directly rendered. The core functionality revolves around adding people, logging expenses, displaying balances, and generating minimal, efficient settlement transfers.

**2. Embodying the "Even Keel" Brand and Design Philosophy:**

This is where the product really comes alive. "Even Keel" isn't just an expense tracker; it's designed to feel steady, honest, and quietly confident. Think of a maritime ledger or a field logbook – tactile, warm, and built for reliability.

*   **Color Palette:** The anchor colors `#1F3A4D` (Harbour) and `#C2462B` (Signal) are key. I've spent considerable time verifying contrast ratios for WCAG AA compliance, ensuring readability across all elements. This involves creating a cohesive palette: warm off-whites for backgrounds (`#F6F4EF`), crisp dark inks (`#142634`), muted secondary inks (`#475A68`), and strategically using Signal for accents and active states, but *never* for shaming negative balances.
*   **Brand Tone:** The crucial principle is that owing money between friends is normal, not a problem. This means avoiding alarming reds for negative balances and instead opting for calm, nautical/ledger tones. Signal (`#C2462B`) is reserved for key actions and highlights, not for creating a sense of debt or failure.
*   **Typography:** I'm aiming for a blend of warmth, clarity, and technical precision. `Fraunces` or `Source Serif 4` for headings and the brand mark offers that sturdy, editorial feel. `Plus Jakarta Sans` or `IBM Plex Sans` for UI elements provides excellent legibility on various screen sizes. Critically, `IBM Plex Mono` with `font-variant-numeric: tabular-nums` is essential for currency figures, ensuring alignment like a true ledger.
*   **Visual Elements:** The product should feel like a well-made tool. This translates to crisp hairline rules, tactile paper tones, clear hierarchy, and a subtle, non-kitschy maritime accent. The brand mark itself should be a minimal SVG emblem: a balanced hull cross-section or Plimsoll line, a direct nod to the "even keel" concept.

**3. Deconstructing Functional & QA Requirements:**

This is where the meticulous detail work happens. I'm going through *every single QA hook and functional requirement* to understand precisely what is expected and how it might be tested.

*   **People Management:**
    *   Adding people requires specific input (`data-testid="person-name"`) and button (`data-testid="add-person"`) hooks.
    *   Validation is key: trimmed names, non-empty, and case-insensitive uniqueness (`"Ana"` vs `"ana"`). Errors must be inline (`data-testid="form-error"`) and clear, *while preserving user input* for easy correction.
    *   The list of people (`data-testid="person"`) must contain *only* the person's name, so that `textContent` checks in tests are clean. I've realized that decorative elements can be handled via CSS `::before`/`::after` to avoid polluting `textContent`.
*   **Expense Management:**
    *   Inputs for description (`data-testid="expense-desc"`) and amount (`data-testid="expense-amount"`) are required.
    *   The amount input is crucial: I've identified that `<input type="text" inputmode="decimal">` is far more robust for user input and testing than `<input type="number">`, especially for preserving user-typed invalid values and preventing browser sanitization. I also recognize the need for `novalidate` on forms to ensure *all* validation is handled by my JavaScript, which then renders the custom `data-testid="form-error"` messages.
    *   **Amount Validation:** Parsing amounts needs to be precise, working in integer cents to avoid floating-point issues. My custom `parseCents` function is designed for this, handling different decimal formats and ensuring positive values.
    *   Payer selection (`data-testid="expense-payer"`) must use `<select>`, with `<option>` values matching the person's name.
    *   The split logic (`data-testid="expense-split"`) is complex:
        *   Checkboxes must be accessible and styled correctly, and I've noted the critical detail of styling the `<input type="checkbox">` directly with `appearance: none` rather than hiding it behind overlays.
        *   The "everyone is selected by default" rule needs careful state management, especially when adding new people while an expense draft is in progress. I've decided to track unchecked people in a `Set` for this purpose.
        *   Crucially, the split amount calculation must be done in integer cents, and the remainder handled by giving one cent at a time to selected people *in the order they were added to the trip*. This order dependency is critical and requires careful filtering of `tripPeople` based on the selected names.
*   **Balances and Settle Up:**
    *   Balances (`data-testid="balance"`, `data-person`, `data-cents`) are calculated as `paid - share`. The `data-cents` attribute must store the *signed integer cents* directly, which `String(cents)` will produce correctly (`"-500"`, `"0"`, `"500"`).
    *   Settle-up transfers (`data-testid="transfer"`, `data-from`, `data-to`, `data-cents`) must bring all balances to zero with minimal transfers. I've confirmed that a greedy approach (matching largest debtors to largest creditors, prioritizing exact matches) guarantees at most `nonZeroCount - 1` transfers and is completely deterministic. The `data-cents` here is *positive* integer cents, as direction is explicit via `data-from` and `data-to`.
*   **`localStorage` Persistence:** All data (people and expenses) must be saved and restored reliably, with error handling for corrupted data.
*   **Validation Messages (`data-testid="form-error"`)**: These must be shown *only while active*. Critically, the strict mode requirement in testing frameworks like Playwright means there should be *at most one* `data-testid="form-error"` element in the DOM at any given time, implying a need to clear previous errors when a new one is displayed or when input is valid.
*   **Empty States:** Thoughtful, calm empty states are required when there are no people or expenses, guiding the user effectively.

**4. Architecting the Layout and User Flow:**

I'm considering how the app will feel on different screen sizes, from a phone on the go to a shared laptop screen.

*   **Mobile-First (360px):** A clean vertical stack is essential. The workflow naturally follows: Add People -> Log Expense -> View Balances & Settle Up -> Review Expenses. Touch targets must be generous, and text/content must not overflow horizontally. `overflow-wrap: anywhere` is noted for handling long names/descriptions.
*   **Desktop (900px+):** A two-column layout emerges. The left column for input (People, Log Expense) and the right for output (Settle Up, Balances, Expenses). This configuration is perfect for friends gathered around a laptop, seeing ledger updates live as receipts are entered.
*   **Key Components:**
    *   A clear masthead with the brand mark and core trip summary.
    *   A dedicated "Settle Up" section that is visually prominent, as it's the ultimate payoff.
    *   Balance displays that offer a clear breakdown of Paid vs. Share, reinforcing the "normalcy" of owing.
    *   A clean, chronological expense log.

**5. Deep-Dive into Edge Cases and Specific Interactions:**

This is where the robustness of the application is tested.

*   **Names & Descriptions:** Whitespace-only inputs, special characters, and potential XSS vulnerabilities require strict DOM manipulation via `textContent` and `setAttribute` rather than `innerHTML`.
*   **Single Person / No Split:** The logic must correctly handle scenarios with only one person or when a person unchecks themselves from a split.
*   **Zero Selected for Split:** A clear error must prevent expense submission if no one is selected.
*   **Adding Expense Before People:** The app shouldn't break; it should display an error but *preserve typed data* and prompt the user to add people first.
*   **Deleting Expenses:** This must trigger immediate recalculation of balances and transfers.
*   **Focus & Keyboard Accessibility:** Ensuring all interactive elements are keyboard navigable, have visible focus states, and that focus management is correct after actions like deleting an item are paramount.
*   **Live Previews:** Subtle enhancements like real-time split cent breakdowns or "Select All" toggles add delight without interfering with `data-testid` hooks or core functionality.

**6. The "Secret Sauce" - Reconciling Testing Hooks with User Experience:**

I'm constantly thinking about how the `data-testid` attributes will be used by automated tests, and how that might interact with the user interface. For instance:
*   The `data-testid="person"` element must contain *only* the name.
*   The `data-testid="form-error"` must be conditionally rendered and unique.
*   The `data-cents` attributes require careful mapping to `String(cents)` for signed balances and `String(positiveCents)` for transfers, ensuring tests can match expected string values.
*   The distinction between `<signed integer cents>` for balances and `<positive integer cents>` for transfers is a subtle but important detail that informs how the data will be stored and tested.

By meticulously going through each requirement, considering the brand, anticipating edge cases, and thinking about the testing implications, I'm building a mental model of the complete application, ensuring that when I translate this into code, it will be accurate, robust, and fully compliant with the "Even Keel" vision.```html
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Even Keel - Shared Trip Ledger</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        /* CSS Variables for Brand Colors and Typography */
        :root {
            --bg-canvas: #F6F4EF; /* Warm sailcloth / heavy ledger paper */
            --bg-surface: #FCFBF8; /* Slightly warmer ledger sheet */
            --bg-recessed: #ECE8DF; /* Subtle inset well for summaries */
            --bg-harbour: #1F3A4D; /* Harbour deep navy */
            --bg-harbour-deep: #162A38; /* Hover state on Harbour buttons */
            --bg-harbour-tint: #EBF0F3; /* Cool mist tint for positive/owed badges */
            --signal: #C2462B; /* Signal warm red-orange - Plimsoll accent, active focus */
            --signal-dark: #9C331C; /* High contrast signal text for alerts */
            --signal-tint: #FDF2EF; /* Warm subtle wash for validation alert box */
            --ink-primary: #142634; /* Primary ink: deeper than Harbour for crisp body copy */
            --ink-harbour: #1F3A4D; /* Harbour ink for headings & strong labels */
            --ink-secondary: #4A5D6B; /* Muted ink for supporting labels */
            --border-subtle: #D8D3C8; /* Rule lines / subtle borders */
            --border-strong: #BEB6A5; /* Stronger borders */

            --font-heading: 'Fraunces', serif; /* Warm, sturdy, editorial */
            --font-body: 'Plus Jakarta Sans', sans-serif; /* Clean, friendly, legible */
            --font-mono: 'IBM Plex Mono', monospace; /* Tabular numbers */

            --focus-ring-color: var(--signal);
        }

        /* Basic Reset & Global Styles */
        body {
            margin: 0;
            font-family: var(--font-body);
            line-height: 1.6;
            color: var(--ink-primary);
            background-color: var(--bg-canvas);
            display: flex;
            justify-content: center;
            min-height: 100vh;
            padding: 16px; /* Mobile padding */
            box-sizing: border-box;
        }

        h1, h2, h3, h4, h5, h6 {
            font-family: var(--font-heading);
            font-weight: 600;
            margin-top: 0;
        }

        p {
            margin-top: 0;
            margin-bottom: 1em;
        }

        input, select, textarea, button {
            font-family: var(--font-body);
            font-size: 1rem; /* min 16px for iOS zoom */
            line-height: 1.5;
            box-sizing: border-box;
            color: var(--ink-primary);
        }

        input[type="text"],
        input[type="number"],
        input[type="search"],
        input[type="email"],
        input[type="tel"],
        textarea {
            border: 1px solid var(--border-subtle);
            border-radius: 4px;
            padding: 8px 12px;
            min-height: 44px; /* Touch target size */
            width: 100%;
            background-color: var(--bg-surface);
        }

        input:focus, select:focus, textarea:focus {
            outline: none;
            border-color: var(--signal);
            box-shadow: 0 0 0 2px var(--signal); /* Focus ring for inputs */
        }

        input[type="text"]:focus-visible,
        input[type="number"]:focus-visible,
        input[type="search"]:focus-visible,
        input[type="email"]:focus-visible,
        input[type="tel"]:focus-visible,
        textarea:focus-visible,
        button:focus-visible,
        select:focus-visible {
            outline: 2px solid var(--focus-ring-color);
            outline-offset: 2px;
        }

        button {
            cursor: pointer;
            border: none;
            border-radius: 4px;
            padding: 10px 16px;
            min-height: 44px; /* Touch target size */
            font-weight: 500;
            transition: background-color 0.2s ease, opacity 0.2s ease;
        }

        .btn-primary {
            background-color: var(--bg-harbour);
            color: white;
        }
        .btn-primary:hover {
            background-color: var(--bg-harbour-deep);
        }

        .btn-secondary {
            background-color: var(--bg-recessed);
            color: var(--ink-primary);
            border: 1px solid var(--border-subtle);
        }
        .btn-secondary:hover {
            background-color: var(--border-subtle);
        }

        .btn-remove {
            background-color: transparent;
            color: var(--signal);
            font-weight: 500;
            padding: 4px 8px;
            min-height: auto; /* Override for smaller remove buttons */
            line-height: 1.2;
            border-radius: 2px;
        }
        .btn-remove:hover {
            background-color: var(--signal-tint);
            color: var(--signal-dark);
        }

        .field-label {
            display: block;
            margin-bottom: 4px;
            font-weight: 500;
            color: var(--ink-secondary);
            font-size: 0.875rem;
        }

        /* App Shell */
        .app-shell {
            max-width: 1120px; /* Max width for desktop layout */
            width: 100%;
            margin: 0 auto;
            background-color: var(--bg-surface);
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); /* Subtle elevation */
            display: flex;
            flex-direction: column;
        }

        /* Masthead */
        .masthead {
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 16px 24px;
            border-bottom: 1px solid var(--border-subtle);
            background-color: var(--bg-surface);
            border-top-left-radius: 8px;
            border-top-right-radius: 8px;
            flex-wrap: wrap; /* Allow wrapping on smaller screens */
        }

        .masthead-logo {
            display: flex;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            color: var(--ink-harbour);
        }

        .masthead-logo-svg {
            width: 32px;
            height: 32px;
            display: block;
        }

        .masthead-brand {
            font-family: var(--font-heading);
            font-size: 1.5rem;
            font-weight: 700;
        }

        .masthead-subtitle {
            font-size: 0.875rem;
            color: var(--ink-secondary);
        }

        .masthead-summary {
            margin-left: auto; /* Push to the right */
            display: flex;
            align-items: center;
            gap: 20px;
            flex-wrap: wrap;
            font-size: 0.875rem;
            color: var(--ink-secondary);
        }

        .summary-item {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .summary-item-value {
            font-family: var(--font-mono);
            font-weight: 500;
            color: var(--ink-primary);
            font-size: 1rem;
        }

        .clear-trip-button {
            font-size: 0.875rem;
            font-weight: 500;
            color: var(--signal);
            background: none;
            border: none;
            padding: 0;
            cursor: pointer;
            text-decoration: underline;
            text-underline-offset: 2px;
        }
        .clear-trip-button:hover {
            text-decoration-color: var(--signal-dark);
        }

        /* Main Content Layout */
        .main-content {
            display: flex;
            flex-grow: 1;
            gap: 24px;
            padding: 24px;
            flex-direction: column; /* Stacked on mobile */
        }

        @media (min-width: 900px) {
            .main-content {
                flex-direction: row; /* Two columns on desktop */
            }

        /* Column Layout */
        .column {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 24px;
            min-width: 0; /* Crucial for flex shrink */
        }

        /* Card Styling */
        .card {
            background-color: var(--bg-surface);
            border: 1px solid var(--border-subtle);
            border-radius: 6px;
            padding: 20px;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04); /* Subtle card shadow */
            display: flex;
            flex-direction: column;
            gap: 16px;
            flex-shrink: 0; /* Prevent shrinking below content */
        }

        .card-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 16px;
            margin-bottom: -8px; /* Adjust for gap */
        }
        .card-header h2 {
            font-size: 1.25rem;
            margin-bottom: 0;
            color: var(--ink-harbour);
        }
        .card-header .count {
            font-size: 0.875rem;
            color: var(--ink-secondary);
            font-weight: 500;
        }

        /* People List */
        .people-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .person-chip {
            background-color: var(--bg-recessed);
            color: var(--ink-primary);
            padding: 8px 12px;
            border-radius: 16px; /* Pill shape */
            font-weight: 500;
            text-align: center;
            display: inline-block; /* Allows centering with text-align */
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            min-height: 36px;
            display: flex; /* For potential alignment needs */
            align-items: center;
            justify-content: center;
        }

        .people-form {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .people-form label {
            color: var(--ink-secondary);
            font-size: 0.875rem;
            margin-bottom: 4px;
            display: block;
        }
        .people-form-input-group {
            display: flex;
            gap: 8px;
        }
        .people-form-input-group input {
            flex-grow: 1;
        }

        /* Expense Form */
        .expense-form {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        .expense-form-row {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        @media (min-width: 520px) { /* Enable two columns for input groups */
            .expense-form-row.two-columns {
                flex-direction: row;
            }
            .expense-form-row.two-columns > div {
                flex: 1;
            }

        .expense-amount-input-wrapper {
            position: relative;
        }
        .expense-amount-input-wrapper::before {
            content: 'CAD $';
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--ink-secondary);
            pointer-events: none;
            font-size: 1rem;
            z-index: 1;
        }
        .expense-amount-input-wrapper input {
            padding-left: 60px; /* Make space for "CAD $" */
        }

        .expense-split-options {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .split-header-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
        }
        .split-header-row .legend {
            color: var(--ink-secondary);
            font-size: 0.875rem;
            font-weight: 500;
        }
        .split-header-row .select-all-btn {
            background: none;
            border: none;
            color: var(--signal);
            font-size: 0.875rem;
            text-decoration: underline;
            cursor: pointer;
            padding: 0;
            font-weight: 500;
            line-height: 1.2;
        }
        .split-header-row .select-all-btn:hover {
            text-decoration-color: var(--signal-dark);
        }

        .split-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); /* Responsive grid of checkboxes */
            gap: 12px;
        }

        .split-option {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            margin-right: 8px; /* Space for the visual checkbox */
            position: relative; /* For the visual checkbox positioning */
            border-radius: 4px;
            padding: 4px; /* Padding around the whole label */
            transition: background-color 0.2s ease;
        }
        .split-option:hover {
            background-color: var(--bg-recessed);
        }

        .split-option input[type="checkbox"] {
            position: absolute; /* Position it to control size */
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            appearance: none; /* Remove default styling */
            width: 1.15rem; /* Size of checkbox */
            height: 1.15rem;
            border: 2px solid var(--border-subtle);
            border-radius: 3px;
            background-color: var(--bg-surface);
            cursor: pointer;
            margin: 0; /* Remove default margin */
            transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .split-option input[type="checkbox"]:checked {
            border-color: var(--bg-harbour);
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white' width='24px' height='24px'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.42L9 19l8-8-1.42-1.42z'/%3E%3C/svg%3E");
            background-size: 14px; /* Size of checkmark */
            background-repeat: no-repeat;
            background-position: center center;
        }

        .split-option input[type="checkbox"]:focus-visible {
            outline: 2px solid var(--focus-ring-color);
            outline-offset: 2px;
        }

        .split-option .split-name {
            margin-left: 28px; /* Space for the visual checkbox */
            flex-grow: 1; /* Allow name to take up space */
            overflow-wrap: break-word; /* Break long names */
            word-break: break-word;
        }

        .expense-split-preview {
            font-size: 0.875rem;
            color: var(--ink-secondary);
            margin-top: 8px;
            padding: 8px;
            border-radius: 4px;
            background-color: var(--bg-recessed);
            display: none; /* Hidden by default */
            min-height: 36px; /* Align height */
        }

        .expense-split-preview.visible {
            display: block;
        }

        /* Form Error Message */
        .form-error-container {
            background-color: var(--signal-tint);
            color: var(--signal-dark);
            padding: 12px 16px;
            border-radius: 4px;
            border: 1px solid var(--signal-dark);
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.875rem;
            margin-top: -8px; /* Pull up to align with form fields */
        }
        .form-error-container::before {
            content: '⚠️'; /* Warning icon */
            display: inline-block;
            font-size: 1.1rem;
        }

        /* Expense List */
        .expenses-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        .expense-item {
            background-color: var(--bg-surface);
            border: 1px solid var(--border-subtle);
            border-radius: 6px;
            padding: 16px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            flex-wrap: wrap;
        }

        .expense-item-details {
            flex-grow: 1;
            min-width: 0; /* Allows flex item to shrink */
        }

        .expense-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 10px;
            margin-bottom: 4px;
            flex-wrap: wrap;
        }

        .expense-desc {
            font-weight: 500;
            font-size: 1.1rem;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            max-width: 250px; /* Limit width to allow amount to show */
        }

        .expense-amount {
            font-family: var(--font-mono);
            font-weight: 500;
            font-size: 1.1rem;
            color: var(--ink-primary);
            white-space: nowrap;
        }

        .expense-meta {
            font-size: 0.875rem;
            color: var(--ink-secondary);
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            width: 100%; /* Ensure meta wraps */
        }
        .expense-meta strong {
            color: var(--ink-primary);
            font-weight: 500;
        }
        .meta-sep {
            color: var(--border-subtle);
        }
        .expense-share-note {
            color: var(--ink-secondary);
            font-size: 0.8125rem;
            margin-left: 4px; /* Space after split names */
        }

        @media (max-width: 480px) {
            .expense-item {
                flex-direction: column;
                align-items: stretch;
            }
            .expense-desc {
                max-width: none;
                width: 100%;
            }
            .expense-amount {
                width: 100%;
                text-align: right;
            }
            .expense-item-details {
                 width: 100%;
            }

        /* Balances Section */
        .balances-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .balance-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            padding: 12px 16px;
            border-radius: 4px;
            background-color: var(--bg-recessed);
            flex-wrap: wrap;
        }

        .balance-who {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }

        .balance-name {
            font-weight: 500;
            font-size: 1.1rem;
            color: var(--ink-primary);
        }

        .balance-sub {
            font-size: 0.8125rem;
            color: var(--ink-secondary);
        }

        .balance-right {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-left: auto; /* Push to the right */
            flex-wrap: wrap;
        }

        .balance-status {
            font-size: 0.875rem;
            font-weight: 500;
            padding: 4px 8px;
            border-radius: 12px; /* Pill shape */
            color: white;
        }
        .balance-status.status-owed {
            background-color: var(--bg-harbour-tint);
            color: var(--bg-harbour);
        }
        .balance-status.status-owes {
            background-color: #5A3E2B; /* Warm deep slate-umber */
            color: white;
        }
        .balance-status.status-even {
            background-color: var(--bg-recessed);
            color: var(--ink-secondary);
        }

        .balance-figure {
            font-family: var(--font-mono);
            font-weight: 500;
            font-size: 1.1rem;
        }
        .balance-figure.figure-owed {
            color: var(--bg-harbour);
        }
        .balance-figure.figure-owes {
            color: #5A3E2B; /* Warm deep slate-umber */
        }
        .balance-figure.figure-even {
            color: var(--ink-secondary);
        }

        /* Settle Up Section */
        .settle-up-card {
            border-top: 4px solid var(--bg-harbour); /* Plimsoll accent */
            background-color: var(--bg-surface); /* Ensure it's on surface */
        }
        .settle-up-card .card-header {
            border-bottom: 1px solid var(--border-subtle);
            padding-bottom: 12px;
            margin-bottom: 0;
        }
        .settle-up-card h2 {
            font-size: 1.25rem;
            color: var(--ink-harbour);
        }
        .settle-up-card .count {
            font-size: 0.875rem;
            color: var(--ink-secondary);
        }

        .transfers-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .transfer-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            padding: 12px 16px;
            background-color: var(--bg-recessed);
            border-radius: 4px;
            flex-wrap: wrap;
        }

        .transfer-parties {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
        }

        .transfer-person {
            font-weight: 500;
            color: var(--ink-primary);
        }

        .transfer-verb {
            font-size: 0.875rem;
            color: var(--ink-secondary);
        }

        .transfer-arrow {
            font-size: 1rem;
            color: var(--signal);
        }

        .transfer-amount {
            font-family: var(--font-mono);
            font-weight: 500;
            font-size: 1rem;
            color: var(--signal-dark); /* Use signal for transfer amounts */
            margin-left: auto; /* Push to the right */
        }
        @media (max-width: 480px) {
            .transfer-amount {
                width: 100%;
                text-align: right;
            }

        /* Empty States */
        .empty-state {
            text-align: center;
            color: var(--ink-secondary);
            padding: 20px;
            font-size: 0.9375rem;
        }

        /* Footer for Clear Trip */
        .footer-actions {
            display: flex;
            justify-content: center;
            padding: 20px 0;
            border-top: 1px solid var(--border-subtle);
            background-color: var(--bg-surface);
            border-bottom-left-radius: 8px;
            border-bottom-right-radius: 8px;
            margin-top: auto; /* Push to bottom */
        }

        /* Confirmation Modal for Clear Trip */
        .confirm-clear-modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s ease, visibility 0.3s ease;
        }
        .confirm-clear-modal.visible {
            opacity: 1;
            visibility: visible;
        }
        .confirm-clear-modal-content {
            background-color: var(--bg-surface);
            padding: 24px;
            border-radius: 6px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 360px;
            width: 100%;
        }
        .confirm-clear-modal-content h3 {
            color: var(--signal-dark);
            margin-bottom: 12px;
            font-size: 1.25rem;
        }
        .confirm-clear-modal-content p {
            margin-bottom: 20px;
        }
        .confirm-clear-modal-actions {
            display: flex;
            justify-content: center;
            gap: 12px;
        }

        /* Scrollbar styling (subtle) */
        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }
        ::-webkit-scrollbar-track {
            background: var(--bg-canvas);
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb {
            background: var(--border-subtle);
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: var(--border-strong);
        }

        /* Ensure content doesn't overflow horizontally */
        .card, .main-content, .app-shell, body {
            overflow-wrap: anywhere;
            word-break: break-word; /* Forcing breaks if needed */
        }

    </style>
</head>
<body>
    <main class="app-shell" data-testid="app">
        <header class="masthead">
            <a href="#" class="masthead-logo" aria-label="Even Keel Home">
                <svg class="masthead-logo-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 31C7.79 31 1 24.21 1 16S7.79 1 16 1s15 6.79 15 15-6.79 15-15 15zm0-28C8.9 3 3 8.9 3 16s5.9 13 13 13 13-5.9 13-13S23.1 3 16 3z" fill="#1F3A4D"/>
                    <path d="M16 15.999v-13c-3.866 0-7 3.134-7 7s3.134 7 7 7h0z" fill="#C2462B"/>
                    <path d="M16 17.001v13c3.866 0 7-3.134 7-7s-3.134-7-7-7h0z" fill="#1F3A4D"/>
                </svg>
                <span class="masthead-brand">Even Keel</span>
            </a>
            <div class="masthead-subtitle">Shared trip ledger — log who paid, split fairly, settle in one pass.</div>
            <div class="masthead-summary">
                <div class="summary-item">
                    <span class="field-label">Total logged</span>
                    <span class="summary-item-value" data-testid="total-spent">--.--</span>
                </div>
                <div class="summary-item">
                    <span class="field-label">Entries</span>
                    <span class="summary-item-value" data-testid="expense-count">0</span>
                </div>
                <div class="summary-item">
                    <span class="field-label">Crew</span>
                    <span class="summary-item-value" data-testid="people-count">0</span>
                </div>
                <button type="button" class="clear-trip-button" data-testid="clear-trip-button" style="display: none;">Clear trip</button>
            </div>
        </header>
        <div class="main-content">
            <div class="column">
                <!-- People Section -->
                <section class="card people-card">
                    <div class="card-header">
                        <h2>People</h2>
                        <span class="count" data-testid="people-count-header">0 people</span>
                    </div>
                    <form id="person-form" class="people-form" novalidate>
                        <div class="people-form-input-group">
                            <label for="person-name-input">Add someone by name</label>
                            <input type="text" id="person-name-input" data-testid="person-name" autocomplete="off" placeholder="e.g. Ana">
                            <button type="submit" data-testid="add-person" class="btn-primary">Add</button>
                        </div>
                        <div id="person-form-error" class="form-error-container" style="display: none;" data-testid="form-error" role="alert"></div>
                    </form>
                    <ul class="people-list" data-testid="people-list">
                        <li class="empty-state" data-testid="people-empty-state">No one is on the ledger yet. Add yourself and the friends on your trip above.</li>
                    </ul>
                </section>

                <!-- Expense Form -->
                <section class="card expense-card">
                    <div class="card-header">
                        <h2>Log an expense</h2>
                    </div>
                    <form id="expense-form" class="expense-form" novalidate>
                        <div class="expense-form-row">
                            <label for="expense-desc-input">What was it for?</label>
                            <input type="text" id="expense-desc-input" data-testid="expense-desc" autocomplete="off" placeholder="e.g. Groceries in Tofino">
                        </div>
                        <div class="expense-form-row two-columns">
                            <div class="expense-amount-input-wrapper">
                                <label for="expense-amount-input">Amount (CAD)</label>
                                <input type="text" id="expense-amount-input" data-testid="expense-amount" autocomplete="off" placeholder="0.00" inputmode="decimal">
                            </div>
                            <div class="expense-payer-select-wrapper">
                                <label for="expense-payer-select">Paid by</label>
                                <select id="expense-payer-select" data-testid="expense-payer">
                                    <option value="">-- Select --</option>
                                </select>
                            </div>

                        <div class="expense-split-options">
                            <div class="split-header-row">
                                <legend class="legend">Split equally between</legend>
                                <button type="button" class="select-all-btn" data-testid="expense-split-select-all" style="display: none;">Select all</button>
                            </div>
                            <div class="split-grid" data-testid="expense-split">
                                <!-- Checkboxes will be populated here -->
                            </div>
                            <div class="expense-split-preview" data-testid="expense-split-preview"></div>
                        </div>

                        <div id="expense-form-error" class="form-error-container" style="display: none;" data-testid="form-error" role="alert"></div>

                        <button type="submit" data-testid="add-expense" class="btn-primary">Add expense</button>
                    </form>
                </section>
            </div>

            <div class="column">
                <!-- Settle Up Section -->
                <section class="card settle-up-card" data-testid="settle-up-section">
                    <div class="card-header">
                        <h2>Settle up</h2>
                        <span class="count" data-testid="transfer-count">0 transfers</span>
                    </div>
                    <div id="settle-up-empty-state" class="empty-state" data-testid="settle-up-empty-state">
                        Add your group and log expenses to see the simplest way to settle up.
                    </div>
                    <ul class="transfers-list" data-testid="transfers-list" style="display: none;">
                        <!-- Transfers will be populated here -->
                    </ul>
                </section>

                <!-- Balances Section -->
                <section class="card balances-card">
                    <div class="card-header">
                        <h2>Balances</h2>
                        <span class="count" data-testid="balance-count">0 people</span>
                    </div>
                    <div id="balances-empty-state" class="empty-state" data-testid="balances-empty-state">
                        Each person’s total paid, fair share, and balance will appear here.
                    </div>
                    <ul class="balances-list" data-testid="balances-list" style="display: none;">
                        <!-- Balances will be populated here -->
                    </ul>
                </section>

                <!-- Expenses List -->
                <section class="card expenses-card">
                    <div class="card-header">
                        <h2>Expenses</h2>
                        <span class="count" data-testid="expense-log-count">0 entries</span>
                    </div>
                    <div id="expenses-empty-state" class="empty-state" data-testid="expenses-empty-state">
                        No expenses logged yet. Add meals, gas, groceries, or stays as you go — newest entries appear at the top.
                    </div>
                    <ul class="expenses-list" data-testid="expenses-list" style="display: none;">
                        <!-- Expenses will be populated here -->
                    </ul>
                </section>
            </div>

        <div id="confirm-clear-modal" class="confirm-clear-modal">
            <div class="confirm-clear-modal-content">
                <h3>Are you sure?</h3>
                <p>This will permanently clear all people and expenses from the trip.</p>
                <div class="confirm-clear-modal-actions">
                    <button type="button" class="btn-secondary" data-testid="cancel-clear-trip">Cancel</button>
                    <button type="button" class="btn-primary" data-testid="confirm-clear-trip">Clear Trip</button>
                </div>
    </main>

    <script>
        const APP_KEY = 'even-keel-trip-data';

        // --- Utility Functions ---
        const cadFormatter = new Intl.NumberFormat('en-CA', {
            style: 'currency',
            currency: 'CAD'
        });

        function formatCAD(cents) {
            const safeCents = cents === 0 ? 0 : cents; // Ensure no -0
            return cadFormatter.format(safeCents / 100);
        }

        function formatSignedCAD(cents) {
            if (cents > 0) {
                return '+' + cadFormatter.format(cents / 100);
            }
            if (cents < 0) {
                return cadFormatter.format(cents / 100); // e.g. "-$12.50"
            }
            return cadFormatter.format(0); // "$0.00"
        }

        function parseCents(rawAmount) {
            const trimmed = rawAmount.trim();
            if (trimmed === '') return { ok: false, reason: 'empty' };
            if (/^-\d/.test(trimmed)) return { ok: false, reason: 'nonpositive' };
            if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) {
                return { ok: false, reason: 'format' };
            }

            const parts = trimmed.split('.');
            const wholeStr = parts[0] || '0';
            const fracStr = parts[1] || '';

            if (fracStr.length > 2) {
                return { ok: false, reason: 'decimals' };
            }

            // Cap at 999,999,999.99 to avoid exceeding Number.MAX_SAFE_INTEGER cents
            if (wholeStr.replace(/^0+/, '').length > 9) {
                 return { ok: false, reason: 'too_large' };
            }

            const whole = parseInt(wholeStr, 10);
            const frac = parseInt(fracStr.padEnd(2, '0'), 10);
            const cents = whole * 100 + frac;

            if (!Number.isSafeInteger(cents) || cents <= 0) {
                return { ok: false, reason: 'nonpositive' };
            }

            return { ok: true, cents };
        }

        function clamp(value, min, max) {
            return Math.max(min, Math.min(value, max));
        }

        function debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }

        // --- DOM Elements ---
        const appShell = document.querySelector('.app-shell');
        const personForm = document.getElementById('person-form');
        const personNameInput = document.getElementById('person-name-input');
        const addPersonBtn = document.querySelector('[data-testid="add-person"]');
        const peopleList = document.querySelector('[data-testid="people-list"]');
        const peopleCountHeader = document.querySelector('[data-testid="people-count-header"]');
        const peopleCountApp = document.querySelector('[data-testid="people-count"]');
        const peopleEmptyState = document.querySelector('[data-testid="people-empty-state"]');

        const expenseForm = document.getElementById('expense-form');
        const expenseDescInput = document.getElementById('expense-desc-input');
        const expenseAmountInput = document.getElementById('expense-amount-input');
        const expensePayerSelect = document.getElementById('expense-payer-select');
        const expenseSplitGrid = document.querySelector('[data-testid="expense-split"]');
        const expenseSplitPreview = document.querySelector('[data-testid="expense-split-preview"]');
        const expenseSplitSelectAllBtn = document.querySelector('[data-testid="expense-split-select-all"]');
        const addExpenseBtn = document.querySelector('[data-testid="add-expense"]');

        const expenseLogList = document.querySelector('[data-testid="expenses-list"]');
        const expenseLogCount = document.querySelector('[data-testid="expense-log-count"]');
        const expensesEmptyState = document.querySelector('[data-testid="expenses-empty-state"]');

        const balancesList = document.querySelector('[data-testid="balances-list"]');
        const balancesCountHeader = document.querySelector('[data-testid="balance-count"]');
        const balancesEmptyState = document.querySelector('[data-testid="balances-empty-state"]');

        const transfersList = document.querySelector('[data-testid="transfers-list"]');
        const transferCountHeader = document.querySelector('[data-testid="transfer-count"]');
        const settleUpEmptyState = document.querySelector('[data-testid="settle-up-empty-state"]');

        const totalSpentDisplay = document.querySelector('[data-testid="total-spent"]');

        const clearTripButton = document.querySelector('[data-testid="clear-trip-button"]');
        const confirmClearModal = document.getElementById('confirm-clear-modal');
        const cancelClearTripBtn = document.querySelector('[data-testid="cancel-clear-trip"]');
        const confirmClearTripBtn = document.querySelector('[data-testid="confirm-clear-trip"]');

        // --- State Management ---
        let tripData = {
            people: [], // Array of strings, original casing preserved, order matters
            expenses: [] // Array of expense objects, newest first
        };

        // --- Helper for DOM manipulation and state updates ---
        function saveTripData() {
            try {
                localStorage.setItem(APP_KEY, JSON.stringify(tripData));
            } catch (e) {
                console.error("Failed to save trip data to localStorage:", e);
            }

        function loadTripData() {
            const savedData = localStorage.getItem(APP_KEY);
            if (savedData) {
                try {
                    const parsedData = JSON.parse(savedData);
                    // Basic validation: ensure structure
                    if (parsedData.people && Array.isArray(parsedData.people) && parsedData.expenses && Array.isArray(parsedData.expenses)) {
                        tripData = parsedData;
                        // Ensure expenses are sorted newest first on load
                        tripData.expenses.sort((a, b) => b.timestamp - a.timestamp);
                    } else {
                        console.warn("Corrupted trip data found in localStorage. Starting fresh.");
                        tripData = { people: [], expenses: [] };
                    }
                } catch (e) {
                    console.error("Failed to parse trip data from localStorage:", e);
                    tripData = { people: [], expenses: [] }; // Reset on parse error
                }
            } else {
                tripData = { people: [], expenses: [] }; // Start fresh if no data
            }

        function updateDOM() {
            renderPeopleList();
            renderExpenseFormOptions();
            renderExpensesList();
            renderBalances();
            renderSettleUp();
            updateSummary();
            updateClearTripButtonVisibility();

            // Ensure expense form options are correct if people list changes
            handleExpenseFormState();
        }

        function hideFormError(containerId) {
            const errorContainer = document.getElementById(containerId);
            if (errorContainer) {
                errorContainer.style.display = 'none';
            }

        function showFormError(containerId, message) {
            const errorContainer = document.getElementById(containerId);
            if (errorContainer) {
                errorContainer.innerHTML = message;
                errorContainer.style.display = 'flex';
            }

        function clearAllFormErrors() {
            hideFormError('person-form-error');
            hideFormError('expense-form-error');
        }

        // --- Rendering Functions ---

        function renderPeopleList() {
            peopleList.innerHTML = ''; // Clear existing
            peopleCountHeader.textContent = `${tripData.people.length} people`;
            peopleCountApp.textContent = `${tripData.people.length}`;

            if (tripData.people.length === 0) {
                peopleEmptyState.style.display = 'block';
                peopleList.appendChild(peopleEmptyState);
            } else {
                peopleEmptyState.style.display = 'none';
                tripData.people.forEach(name => {
                    const li = document.createElement('li');
                    li.className = 'person-chip';
                    li.dataset.testid = 'person';
                    li.textContent = name; // Pure text content
                    peopleList.appendChild(li);
                });
            }

        function renderExpenseFormOptions() {
            // Clear existing options except the placeholder
            expensePayerSelect.innerHTML = '<option value="">-- Select --</option>';
            expenseSplitGrid.innerHTML = ''; // Clear existing checkboxes

            if (tripData.people.length === 0) {
                // Show placeholder/hint if no people added
                expensePayerSelect.disabled = true;
                expenseSplitGrid.style.display = 'none'; // Hide grid if no people
                if (!document.getElementById('expense-split-no-people-hint')) {
                    const hint = document.createElement('p');
                    hint.id = 'expense-split-no-people-hint';
                    hint.className = 'empty-state';
                    hint.textContent = 'Add people to the trip to assign payers and splits.';
                    expenseSplitGrid.parentNode.insertBefore(hint, expenseSplitGrid);
                }
                document.getElementById('expense-split-no-people-hint').style.display = 'block';

            } else {
                // Enable payer select and show grid
                expensePayerSelect.disabled = false;
                expenseSplitGrid.style.display = 'grid';
                const hint = document.getElementById('expense-split-no-people-hint');
                if (hint) hint.style.display = 'none';

                // Populate payer select and split checkboxes
                tripData.people.forEach(personName => {
                    const payerOption = document.createElement('option');
                    payerOption.value = personName;
                    payerOption.textContent = personName;
                    expensePayerSelect.appendChild(payerOption);

                    const label = document.createElement('label');
                    label.className = 'split-option';
                    const checkbox = document.createElement('input');
                    checkbox.type = 'checkbox';
                    checkbox.name = 'split';
                    checkbox.value = personName;
                    checkbox.checked = true; // Default to checked

                    // Add the name span for styling
                    const nameSpan = document.createElement('span');
                    nameSpan.className = 'split-name';
                    nameSpan.textContent = personName;

                    label.appendChild(checkbox);
                    label.appendChild(nameSpan);
                    expenseSplitGrid.appendChild(label);
                });

                // Set default payer to the first person if not already set
                if (expensePayerSelect.value === "") {
                    expensePayerSelect.value = tripData.people[0];
                }

                // Show/hide select all button
                expenseSplitSelectAllBtn.style.display = tripData.people.length > 1 ? 'inline-block' : 'none';
            }

        function renderExpensesList() {
            expenseLogList.innerHTML = ''; // Clear existing
            expenseLogCount.textContent = `${tripData.expenses.length} entries`;

            if (tripData.expenses.length === 0) {
                expensesEmptyState.style.display = 'block';
                expenseLogList.appendChild(expensesEmptyState);
            } else {
                expensesEmptyState.style.display = 'none';
                // Expenses are already sorted newest first in state
                tripData.expenses.forEach(exp => {
                    const li = document.createElement('li');
                    li.className = 'expense-item';
                    li.dataset.testid = 'expense';
                    li.dataset.expenseId = exp.id; // For deletion targeting

                    // Construct inner HTML carefully
                    li.innerHTML = `
                        <div class="expense-item-details">
                            <div class="expense-header">
                                <span class="expense-desc">${escapeHTML(exp.desc)}</span>
                                <span class="expense-amount">${formatCAD(exp.amountCents)}</span>
                            </div>
                            <div class="expense-meta">
                                <span>Paid by <strong>${escapeHTML(exp.payer)}</strong></span>
                                <span class="meta-sep" aria-hidden="true">·</span>
                                <span>Split between ${exp.split.map(name => `<strong>${escapeHTML(name)}</strong>`).join(', ')}</span>
                                <span class="expense-share-note" data-testid="expense-share-note"></span>
                            </div>
                        <button type="button" class="btn-remove" data-testid="delete-expense" aria-label="Remove expense: ${escapeHTML(exp.desc)}">Remove</button>
                    `;

                    // Populate share note if it exists
                    const shareNoteSpan = li.querySelector('[data-testid="expense-share-note"]');
                    if (exp.splitShareNotes && exp.splitShareNotes.length > 0) {
                        shareNoteSpan.textContent = exp.splitShareNotes.join(', ');
                    }

                    expenseLogList.appendChild(li);
                });
            }

        function renderBalances() {
            balancesList.innerHTML = ''; // Clear existing
            balancesCountHeader.textContent = `${tripData.people.length} people`;

            if (tripData.people.length === 0) {
                balancesEmptyState.style.display = 'block';
                balancesList.appendChild(balancesEmptyState);
                balancesList.style.display = 'none';
            } else {
                balancesEmptyState.style.display = 'none';
                balancesList.style.display = 'flex';

                const { balances } = computeLedger(tripData.people, tripData.expenses);

                // Sort balances by original trip order for consistency
                balances.sort((a, b) => {
                    const indexA = tripData.people.indexOf(a.person);
                    const indexB = tripData.people.indexOf(b.person);
                    return indexA - indexB;
                });

                balances.forEach(balanceInfo => {
                    const li = document.createElement('li');
                    li.className = 'balance-row';
                    li.dataset.testid = 'balance';
                    li.dataset.person = balanceInfo.person;
                    li.dataset.cents = balanceInfo.net; // Signed integer cents

                    let statusClass = '';
                    let statusText = '';
                    let figureClass = '';

                    if (balanceInfo.net > 0) {
                        statusClass = 'status-owed';
                        statusText = 'is owed';
                        figureClass = 'figure-owed';
                    } else if (balanceInfo.net < 0) {
                        statusClass = 'status-owes';
                        statusText = 'owes';
                        figureClass = 'figure-owes';
                    } else {
                        statusClass = 'status-even';
                        statusText = 'even';
                        figureClass = 'figure-even';
                    }

                    li.innerHTML = `
                        <div class="balance-who">
                            <span class="balance-name">${escapeHTML(balanceInfo.person)}</span>
                            <span class="balance-sub">Paid ${formatCAD(balanceInfo.paid)} · Share ${formatCAD(balanceInfo.share)}</span>
                        </div>
                        <div class="balance-right">
                            <span class="balance-status ${statusClass}">${statusText}</span>
                            <span class="balance-figure ${figureClass}">${balanceInfo.net === 0 ? formatCAD(0) : formatSignedCAD(balanceInfo.net)}</span>
                        </div>
                    `;
                    balancesList.appendChild(li);
                });
            }

        function renderSettleUp() {
            transfersList.innerHTML = ''; // Clear existing

            if (tripData.people.length === 0 || tripData.expenses.length === 0) {
                settleUpEmptyState.style.display = 'block';
                transfersList.style.display = 'none';
                transferCountHeader.textContent = '0 transfers';

                // Update empty state message based on context
                if (tripData.people.length === 0) {
                    settleUpEmptyState.textContent = 'Add people to the trip and log expenses to see the simplest way to settle up.';
                } else if (tripData.expenses.length === 0) {
                    settleUpEmptyState.textContent = 'No transfers needed yet. Once you log expenses, you’ll see who pays whom here.';
                }
                return;
            }

            const { balances, transfers } = computeLedger(tripData.people, tripData.expenses);

            // Check if all balances are zero
            const allEven = balances.every(b => b.net === 0);

            if (allEven) {
                settleUpEmptyState.style.display = 'block';
                settleUpEmptyState.textContent = 'Everyone is on an even keel — nobody owes anything right now.';
                transfersList.style.display = 'none';
                transferCountHeader.textContent = '0 transfers';
            } else {
                settleUpEmptyState.style.display = 'none';
                transfersList.style.display = 'flex';
                transferCountHeader.textContent = `${transfers.length} transfer${transfers.length === 1 ? '' : 's'}`;

                transfers.forEach(transfer => {
                    const li = document.createElement('li');
                    li.className = 'transfer-row';
                    li.dataset.testid = 'transfer';
                    li.dataset.from = transfer.from;
                    li.dataset.to = transfer.to;
                    li.dataset.cents = transfer.cents; // Positive integer cents

                    li.innerHTML = `
                        <div class="transfer-parties">
                            <span class="transfer-person">${escapeHTML(transfer.from)}</span>
                            <span class="transfer-arrow">→</span>
                            <span class="transfer-person">${escapeHTML(transfer.to)}</span>
                        </div>
                        <span class="transfer-amount">${formatCAD(transfer.cents)}</span>
                    `;
                    transfersList.appendChild(li);
                });
            }

        function updateSummary() {
            const totalSpentCents = tripData.expenses.reduce((sum, exp) => sum + exp.amountCents, 0);
            totalSpentDisplay.textContent = formatCAD(totalSpentCents);
        }

        function updateClearTripButtonVisibility() {
            const hasData = tripData.people.length > 0 || tripData.expenses.length > 0;
            clearTripButton.style.display = hasData ? 'inline-block' : 'none';
        }

        // --- Core Logic Functions ---

        /**
         * Computes shares for an expense.
         * @param {number} amountCents - The total amount in cents.
         * @param {string[]} splitNames - Array of names who are splitting.
         * @param {string[]} tripPeople - All people on the trip, in order.
         * @returns {Map<string, number>} Map of personName -> shareInCents.
         */
        function computeShares(amountCents, splitNames, tripPeople) {
            const selectedSet = new Set(splitNames);
            const orderedSelected = tripPeople.filter(person => selectedSet.has(person));
            const count = orderedSelected.length;
            const shares = new Map();

            if (count === 0) return shares; // Should not happen with validation

            const base = Math.floor(amountCents / count);
            const remainder = amountCents % count;

            const shareNotes = []; // For rendering in the expense item

            orderedSelected.forEach((person, idx) => {
                const share = base + (idx < remainder ? 1 : 0);
                shares.set(person, share);
                shareNotes.push(formatCAD(share));
            });

            return { shares, shareNotes };
        }

        /**
         * Computes all balances and the minimal set of transfers.
         * @param {string[]} tripPeople - All people on the trip, in order.
         * @param {object[]} expenses - Array of expense objects.
         * @returns {{balances: Array<{person: string, index: number, paid: number, share: number, net: number}>, transfers: Array<{from: string, to: string, cents: number}>}}
         */
        function computeLedger(tripPeople, expenses) {
            const paidMap = new Map();
            const shareMap = new Map();

            // Initialize maps with all people
            for (const person of tripPeople) {
                paidMap.set(person, 0);
                shareMap.set(person, 0);
            }

            // Accumulate paid amounts and shares
            for (const exp of expenses) {
                if (paidMap.has(exp.payer)) {
                    paidMap.set(exp.payer, paidMap.get(exp.payer) + exp.amountCents);
                }
                const { shares } = computeShares(exp.amountCents, exp.split, tripPeople);
                for (const [person, shareCents] of shares.entries()) {
                    if (shareMap.has(person)) {
                        shareMap.set(person, shareMap.get(person) + shareCents);
                    }

            // Calculate net balances
            const balances = tripPeople.map((person, index) => {
                const paid = paidMap.get(person) || 0;
                const share = shareMap.get(person) || 0;
                const net = paid - share;
                return { person, index, paid, share, net };
            });

            // Prepare for settlement: debtors (net < 0) and creditors (net > 0)
            // Use objects to allow modification of amounts
            const debtors = balances
                .filter((b) => b.net < 0)
                .map((b) => ({ person: b.person, index: b.index, amount: -b.net })); // Positive debt amount

            const creditors = balances
                .filter((b) => b.net > 0)
                .map((b) => ({ person: b.person, index: b.index, amount: b.net })); // Positive credit amount

            const transfers = [];

            // Greedy settlement algorithm
            while (debtors.length > 0 && creditors.length > 0) {
                // 1. Prefer an exact match (debtor amount === creditor amount)
                let debtorIndexToMatch = -1;
                let creditorIndexToMatch = -1;
                outer: for (let i = 0; i < debtors.length; i++) {
                    for (let j = 0; j < creditors.length; j++) {
                        if (debtors[i].amount === creditors[j].amount) {
                            debtorIndexToMatch = i;
                            creditorIndexToMatch = j;
                            break outer;
                        }

                // 2. If no exact match, pair largest debtor with largest creditor (stable sort by index)
                if (debtorIndexToMatch === -1) {
                    // Sort debtors by amount descending, then index ascending
                    debtors.sort((a, b) => b.amount - a.amount || a.index - b.index);
                    // Sort creditors by amount descending, then index ascending
                    creditors.sort((a, b) => b.amount - a.amount || a.index - b.index);
                    debtorIndexToMatch = 0;
                    creditorIndexToMatch = 0;
                }

                const debtor = debtors[debtorIndexToMatch];
                const creditor = creditors[creditorIndexToMatch];
                const transferCents = Math.min(debtor.amount, creditor.amount);

                transfers.push({
                    from: debtor.person,
                    to: creditor.person,
                    cents: transferCents
                });

                debtor.amount -= transferCents;
                creditor.amount -= transferCents;

                // Remove from arrays if their amount becomes zero
                if (debtor.amount === 0) {
                    debtors.splice(debtorIndexToMatch, 1);
                }
                if (creditor.amount === 0) {
                    creditors.splice(creditorIndexToMatch, 1);
                }

            return { balances, transfers };
        }

        // --- Event Handlers ---

        // Person Form Submission
        personForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllFormErrors();

            const name = personNameInput.value.trim();
            if (name === '') {
                showFormError('person-form-error', 'Enter a name to add someone to the trip.');
                personNameInput.focus();
                return;
            }

            const lowerCaseName = name.toLowerCase();
            if (tripData.people.some(p => p.toLowerCase() === lowerCaseName)) {
                const existingName = tripData.people.find(p => p.toLowerCase() === lowerCaseName);
                showFormError('person-form-error', `${escapeHTML(existingName)} is already on the trip. Add an initial or nickname so you can tell them apart.`);
                personNameInput.focus();
                return;
            }

            // Add person and update state
            tripData.people.push(name); // Keep original casing
            personNameInput.value = ''; // Clear input
            tripData.expenses.forEach(exp => {
                // Ensure if new person is added, they are checked by default in split
                // This is handled by re-rendering split options which defaults new people to checked.
            });
            saveTripData();
            updateDOM();
        });

        // Expense Form Submission
        expenseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllFormErrors();

            // Validate description
            const desc = expenseDescInput.value.trim();
            if (desc === '') {
                showFormError('expense-form-error', 'Enter a short description so everyone knows what this expense was for.');
                expenseDescInput.focus();
                return;
            }

            // Validate amount
            const amountParseResult = parseCents(expenseAmountInput.value);
            if (!amountParseResult.ok) {
                let errorMessage;
                switch (amountParseResult.reason) {
                    case 'empty': errorMessage = 'Enter the amount in Canadian dollars (for example, 24.50).'; break;
                    case 'nonpositive': errorMessage = 'Enter an amount greater than $0.00.'; break;
                    case 'decimals': errorMessage = 'Enter an amount with at most 2 decimal places (for example, 18.75).'; break;
                    case 'format': errorMessage = 'Enter a valid dollar amount using digits and an optional decimal point (for example, 42.00).'; break;
                    case 'too_large': errorMessage = 'Enter a valid dollar amount. Amounts this large are not supported.'; break;
                    default: errorMessage = 'Invalid amount.'; break; // Fallback
                }
                showFormError('expense-form-error', errorMessage);
                expenseAmountInput.focus();
                return;
            }
            const amountCents = amountParseResult.cents;

            // Validate payer
            const payer = expensePayerSelect.value;
            if (payer === '' || !tripData.people.includes(payer)) {
                showFormError('expense-form-error', 'Choose who paid for this expense.');
                expensePayerSelect.focus();
                return;
            }

            // Validate split selection
            const selectedSplitterElements = expenseSplitGrid.querySelectorAll('input[type="checkbox"]:checked');
            const splitNames = Array.from(selectedSplitterElements).map(checkbox => checkbox.value);

            if (splitNames.length === 0) {
                showFormError('expense-form-error', 'Check at least one person to split this expense between.');
                expenseSplitGrid.querySelector('input[type="checkbox"]')?.focus(); // Focus first checkbox if available
                return;
            }

            // Check for zero people on trip BEFORE adding expense (should be caught by payer validation)
            if (tripData.people.length === 0) {
                showFormError('expense-form-error', 'Add at least one person to the trip first so you can record who paid.');
                // This state should ideally not be reachable if payer validation works
                return;
            }

            // Calculate shares and determine share notes for display
            const { shares, shareNotes } = computeShares(amountCents, splitNames, tripData.people);

            // Add new expense
            const newExpense = {
                id: Date.now() + Math.random(), // Simple unique ID
                desc: desc,
                amountCents: amountCents,
                payer: payer,
                split: splitNames, // Names of who split
                splitShareNotes: shareNotes, // Notes for display e.g. "$X.XX each"
                timestamp: Date.now() // For sorting
            };
            tripData.expenses.unshift(newExpense); // Add to front (newest first)

            // Clear expense form and state for next entry
            expenseDescInput.value = '';
            expenseAmountInput.value = '';
            expensePayerSelect.value = tripData.people.length > 0 ? tripData.people[0] : ''; // Reset payer to first person

            // Reset split checkboxes: select all by default
            const allCheckboxes = expenseSplitGrid.querySelectorAll('input[type="checkbox"]');
            allCheckboxes.forEach(cb => cb.checked = true);

            // Clear split preview
            expenseSplitPreview.textContent = '';
            expenseSplitPreview.classList.remove('visible');

            saveTripData();
            updateDOM();
            expenseDescInput.focus(); // Focus description for next entry
        });

        // Handle expense amount input formatting and preview
        const handleExpenseAmountInput = debounce(() => {
            const amountStr = expenseAmountInput.value;
            const previewTextElement = expenseSplitPreview;
            previewTextElement.classList.remove('visible');
            previewTextElement.textContent = '';

            const amountParseResult = parseCents(amountStr);
            if (!amountParseResult.ok || tripData.people.length === 0 || expenseSplitGrid.querySelectorAll('input[type="checkbox"]').length === 0) {
                return; // Don't show preview if input is invalid or no split options
            }

            const amountCents = amountParseResult.cents;
            const selectedSplitterElements = expenseSplitGrid.querySelectorAll('input[type="checkbox"]:checked');
            const splitNames = Array.from(selectedSplitterElements).map(checkbox => checkbox.value);

            if (splitNames.length === 0) return; // No one selected to split

            const { shares, shareNotes } = computeShares(amountCents, splitNames, tripData.people);

            if (shares.size > 0) {
                previewTextElement.textContent = `Split: ${shareNotes.join(', ')}`;
                previewTextElement.classList.add('visible');
            }
        }, 200); // Debounce for 200ms

        expenseAmountInput.addEventListener('input', handleExpenseAmountInput);
        expenseSplitGrid.addEventListener('change', handleExpenseAmountInput); // Re-calculate preview if splitters change

        // Handle "Select All" for split checkboxes
        expenseSplitSelectAllBtn.addEventListener('click', () => {
            const allCheckboxes = expenseSplitGrid.querySelectorAll('input[type="checkbox"]');
            const allAreChecked = Array.from(allCheckboxes).every(cb => cb.checked);

            allCheckboxes.forEach(cb => cb.checked = !allAreChecked);
            handleExpenseAmountInput(); // Update preview
            expenseForm.querySelector('button[type="submit"]').disabled = false; // Ensure submit button is enabled
        });

        // Person name input focus for accessibility
        personNameInput.addEventListener('focus', () => hideFormError('person-form-error'));
        // Expense input focus for accessibility
        expenseDescInput.addEventListener('focus', () => hideFormError('expense-form-error'));
        expenseAmountInput.addEventListener('focus', () => hideFormError('expense-form-error'));
        expensePayerSelect.addEventListener('focus', () => hideFormError('expense-form-error'));
        expenseSplitGrid.addEventListener('focus', () => hideFormError('expense-form-error'));

        // Handle state changes when people are added/removed (e.g. payer select, split options)
        function handleExpenseFormState() {
            const peopleExist = tripData.people.length > 0;
            addExpenseBtn.disabled = !peopleExist; // Disable add expense if no people

            renderExpenseFormOptions();
            handleExpenseAmountInput(); // Update preview if options changed

            // If people are added, ensure payer is set to the first person if it's empty or invalid
            if (peopleExist && expensePayerSelect.value === '') {
                expensePayerSelect.value = tripData.people[0];
            }

        // Deletion of Expenses
        expenseLogList.addEventListener('click', (e) => {
            if (e.target.dataset.testid === 'delete-expense') {
                const expenseIdToDelete = e.target.closest('[data-expense-id]').dataset.expenseId;
                // Filter out the expense and re-save
                tripData.expenses = tripData.expenses.filter(exp => exp.id != expenseIdToDelete);
                saveTripData();
                updateDOM();
            }
        });

        // Clear Trip functionality
        clearTripButton.addEventListener('click', () => {
            confirmClearModal.classList.add('visible');
            cancelClearTripBtn.focus();
        });

        cancelClearTripBtn.addEventListener('click', () => {
            confirmClearModal.classList.remove('visible');
        });

        confirmClearTripBtn.addEventListener('click', () => {
            tripData = { people: [], expenses: [] };
            saveTripData();
            confirmClearModal.classList.remove('visible');
            updateDOM();
        });

        // Helper to escape HTML for security
        function escapeHTML(str) {
            const div = document.createElement('div');
            div.appendChild(document.createTextNode(str));
            return div.innerHTML;
        }

        // --- Initialization ---
        function initialize() {
            loadTripData();
            updateDOM();

            // Initial state check for expense form
            handleExpenseFormState();

            // Add event listeners for dynamic elements if needed (e.g., form submission)
            // Many are handled by delegation or direct assignment above.
        }

        // Run initialization on page load
        document.addEventListener('DOMContentLoaded', initialize);
    </script>
</body>
</html>

