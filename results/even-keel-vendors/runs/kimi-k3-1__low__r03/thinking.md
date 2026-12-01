I'll deliver a single HTML file with full functionality, a polished responsive accessible design. Should carefully meet hooks and split cents order added. localStorage robust. Design Even Keel sophisticated navy signal, Google Fonts allowed. I'll produce HTML only. Should reason edge cases and tests.

Plan layout: header small brand icon, title tagline perhaps "Keep the trip. Even the costs." tool. Main app data-testid app. Desktop top trip summary card and grid: left add people + add expense, right overview and expenses, settlement. Mobile stacked.

Make sure everything is keyboard-accessible and focus-visible. Inputs visible labels. Amount decimal input text inputmode decimal to preserve invalid typed and test value. Expense validation messages role alert data-testid form-error only when present. Names unique ignoring case. People list names perhaps remove not required no remove. Payer select options values names, split checkboxes value names, default checked all whenever add new person: re-render defaults all selected unless user is entering expense? Requirement everyone selected default. Could maintain selection? Easier render people controls after people updates and resets, all checked. While adding person typed form expense preserved? If adding person after input expense should keep values. renderPeopleControls storing current desc etc, payer previous if exists, split previous + new default checked? Reasonable.

State schema people array names, expenses id, desc, amount cents, payer, split array names, shares? Should save cents, split. Splitting calculation based current people order? Selected people order in added order, calculate from people filter selected. I should store split and shares? User only no removal people so stable. Balance derive each expense share by state.people order filter split. Validate old data. ID Date now random.

Expenses newest first via array unshift or render copy reverse. Keep state.expenses append and reverse. remove confirm? Avoid confirmation friction/testing; immediate with undo? Scope no. Accessible button aria-label. Use delete.

Settle up algorithm <= n-1. Standard greedy max debtor max creditor; each iteration one zero, number <= n-1. data cents positive integer. Sort deterministic: balances nonzero; debtors sort ascending balance (most negative) perhaps people added order; creditors desc. Use pointers and transfer min. Floating no. Sum rounding ensures zero. Render "Ana pays Ben" amount. Balances sign classes, text positive "is owed", negative "owes", zero "settled". Balance data-cents signed. Money format absolute. Ensure balances section data hooks.

Summary total, count, per etc. Empty states before peopleand expenses. Expense form can be disabled until people? Tests likely add people then. Could allow controls disabled and add expense error "Add at least one person..." Better initial select no options, split empty message. Add expense button still enabled to show validation if no people? Not necessary but nice. Use fieldset disabled? If disabled no test initial issue. I can leave form active, show prompt.

No horiz scroll 360. CSS word-break names, grids minmax(0,1fr). Header etc. Design not marketing: app bar, card surfaces, background warm #f5f2ec, white. Font "DM Sans" body and "Fraunces" headings perhaps trust steady editorial. Use @link Google fonts (Fraunces 600, DM Sans). Brand icon CSS keel lines svg inline okay. Use semantic sections, h2. A top live summary hero dark navy with amount, status count and horizontal accent, not huge marketing.

People section compact with chips list numbered/avatar initials. Each person data-testid person, perhaps data-person. Inline error below input.

Expense form labels, amount prefix visual but input aria. Select, split checkbox group fieldset legend visible. Custom checkboxes accessible native accent-color. Validation message for all form errors data-testid form-error. Potential person and expense messages both data hooks okay. Use p hidden? only create while shown to comply. I'll use innerHTML conditional with escape.

Expense list cards: desc, amount, payer, split list. newest first. Remove button. Empty state icon. Balance list. Settle up green? Palette. Balances positive harbour teal, negative signal (AA). Transfer row.

LocalStorage key even-keel-state-v1 try catch, status "Saved on this device" small header. No external scripts. Use escapeHtml to prevent XSS. Rendering via template strings safe. Names preserve case trim internal whitespace allowed. Duplicate lowerCase perhaps locale. `name.toLocaleLowerCase()` unique ignoring case. amounts regex `/^(?:\d+|\d*\.\d{1,2})$/` but .5 allowed? amount greater zero and max 2 decimals. Accept whitespace trim. Could accept `1.`? Usually invalid perhaps clear. parse cents without floats: normalize regex `/^(\d+)(?:\.(\d{1,2}))?$/`; disallow `.5`? Users may expect .5 valid. use `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`. cents parse with split. Must prevent huge numbers overflow integer safe. Requirement no upper max but JS safe. Validate `Number.isSafeInteger(cents)`, clear "Enter a smaller amount." Input amount name etc. `01.20` okay. Description trim required, keep typed on rejection. Payer valid, split >=1. Amount required. On successful expense reset description amount, payer first? Split everyone selected. Focus desc. Error keep all typed. Native no `required` to avoid native preventing custom? I can use novalidate form and JS. Buttons type submit hooks. Tests click. Add person form. Input name autocomplete off.

People added update rerender all. Avoid whole main rerender to preserve focus. Distinct render functions. `renderAll` people, expense people controls, expenses balances transfers summary. `renderPeopleControls(preserve = true)`: capture desc/amount not touched since separate DOM static; only payer and split containers innerHTML. On initial selected defaults all. On expense success `resetExpenseForm`: desc amount clear; render controls(false) all. On add person preserve current selections and default new checked. Existing payer value preserve. HTML escaping attributes.

Remove event delegation or inline onclick not best. Expense list add listener closest. Remove then save render expenses summary balances etc. Focus after removal ideally add expense or next delete. Keyboard focus management: determine next button then focus. I can after render focus same index min. aria-live perhaps expenses region not whole to avoid noisy.

People cannot remove per requirements fine.

Top summary displays total and count. Settlement empty "Add people and expenses..." vs all settled. Balances empty.

Should consider tests after reload. State load sanitized and IDs. Save. data cents string negative with minus. Payer select option value names.

Error inline: add person on success clears. Expense errors `showExpenseError`. Multiple same testid if both shown possible okay "Any". Add person error role alert.

AA contrast: muted #59636a on white; on warm. signal #C2462B white contrast? Compute perhaps #C2462B luminance ~0.15, white 5.2 good. Buttons. Focus outline #C2462B 3 px + offset.

Desktop layout max 1180. Main `.workspace` grid `minmax(300px, .85fr) minmax(0,1.4fr)`. Left forms cards stacked. Right summary etc. Hero summary full. Balances and settle 2 columns in right perhaps. At 800 single. Mobile padding 16. Expense item header flex can wrap. `min-width: 0`. Amount no wrap. check grid 2 at >400 perhaps one. No horizontal.

Perhaps top people count and "CAD · Equal splits". Use icon.

HTML complete. JS in IIFE. Could add toast on delete not needed.

Ensure split newest expense split label names join; if all "Everyone (3)" but requirement each who split between. Explicit "Ana, Ben, Chen". Use `split.join(', ')`. Paid amount formatter. Balance share paid cents from expenses. `computeShares(expense)` filter state.people names included in expense.split; base Math.floor, remainder, distribute order. If legacy unknown selected ignore. sum exact. Use payer total regardless split. Balance map initial. Settlement list with objects name, cents; debtors balance <0. Algorithm:
creditors positive sort b.cents-a, debtors negative sort a.cents-b. While, transfer min(credit, -debt). push, update. If one zero increment corresponding. if both both. no infinite.
Order data.

Tests might expect number of transfer <= nonzero-1 yes.

People balance item data-person exact. data-cents numeric. Money positive formatting with +? use `+${money}`; negative `−${money(abs)}`. data signed.

Accessible validation link? error p id describedby inputs always reference perhaps. Person input aria-describedby person-hint person-error, error only missing okay. Expense fields describedby common error. Visible label. Fieldset legend. Remove button visible "Remove" with aria.

Storage parse fail use default. preserve valid state perhaps robust sanitizer:
if !Array people return. Names unique. Expenses filter amount integer etc. Could simple try parse and check. Not overdo.

No ability edit people. Fine.

Initial form expense no options, split empty "Add people first..." Container data-testid split includes p. HTML checkbox labels. Native selected default. Adding expense no people error after description? show "Add at least one person before logging an expense." Good.

Amount label Canadian dollars with hint "CAD". Description "What was it?" People "Add people" form.

Summary phrase "Everyone ends up even." brand principle "Owing each other is normal. Settling up should be simple." Not marketing, one line.

Use logo SVG no external.

I should output only HTML.