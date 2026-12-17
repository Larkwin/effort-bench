Kimi needs to produce complete HTML only. I'll implement polished responsive accessible localStorage cents distribution settle algorithm max n-1. Should think QA likely browser. I must use all exact testids unique errors while shown. Design.

Now plan HTML CSS fonts external allowed. Use Fraunces perhaps display serif and Inter or Source Sans. Brand steady. Fonts "DM Sans" + "Newsreader" perhaps elegant. Use Newsreader for title and DM Sans UI. Header compact logo icon waves/keel. Background warm #f5f1e8, navy cards etc. Tool.

People section add input, inline error. People chips list data-testid person with name perhaps initials. No remove required. Keep selected after addition? all default selected for new expense. Expenses payer. Split checkboxes. Expense list newest first. Balances. Settle.

Layout 2 columns desktop: left people+add expense, right balances? Trip summary. Could make header, grid with main activity left (people, expense), summary sticky right balances/settle. Expense history full width left. At mobile one col.

Use form labels visible. Error role alert data-testid form-error; separate p for each, hidden unless errors. Could only display one at a time per form. Ensure no form-error hidden in DOM? QA "Any inline ... while shown". Hidden with attribute could find false; tests often locator visible. Better create dynamic messages via JS replacing content and hidden. data-testid on both but hidden. Fine. User may expect one error count. Use <p ... hidden>. For name duplicate clear. Keep expense values on invalid. Select and split updated rendering might preserve values. No submit page reload.

localStorage state schema {people:[names], expenses:[{id,description,amountCents,payer,split:[names]}]}. Parsing robust sanitization. Payer select option value names. checkbox names. Selection defaults everyone: upon people changes, preserve currently checked and check new person, but initial all. If a re-render due to errors? don't rerender expense form unnecessarily. add person triggers render people and form options. New person checked. If no people disable expense fields? Requirements add. Could disable add expense and inputs until people to avoid complexity. But automation perhaps tries invalid expense no people and expects message. Better leave description amount active, payer select disabled with option "Add someone first", split empty state, add expense button active to show "Add at least one person before logging an expense." This retains typed. Add expense disabled only if perhaps no. Keep active.

Input amount text input inputmode decimal not number to control 2 decimal. required and label. Regex /^(?:\d+|\d*\.\d{1,2})$/ but ".50" acceptable? Amount required greater 0 max2. Better /^(?:\d+)(?:\.\d{1,2})?$/ and perhaps allow .50 standard. Accept /^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$/; trim. Reject exponential, commas. Amount huge avoid unsafe integer. Require cents <= Number.MAX_SAFE_INTEGER and dollars perhaps input. parse split and Math.round. cents = whole*100+fraction. Regex capture /^(\d+)(?:\.(\d{1,2}))?$|^\.(\d{1,2})$/ easier. const match /^(\d+)(?:\.(\d{1,2}))?$/. if .50 not necessary. Could allow /^(?:(\d+)(?:\.(\d{1,2}))?|\.(\d{1,2}))$/.
leading zeros okay. 0 rejected. max safe message.
desc trim required perhaps max length 100. Names max length? no requirement could add 60 with message. Unique case insensitive. Unicode? name.toLocaleLowerCase. IDs crypto random fallback. State loaded values. Keep exact names.

Shares: selected in state people order, expense.split perhaps selected names but store in people order. const total = cents; base Math.floor(total/n), remainder. map state.people filter selected. Each person receives base+(index<rem?1:0). balances aggregate paid and share in Map. Use integers.

Settle: balances cents nonzero. debtors negative sorted ascending (most negative first), creditors positive descending. Two pointers transfer min(-debt,credit), record. At most n-1 naturally. Rounding net 0. Deterministic tie order addition. sort amount descending then order. If float none. Ensure data-cents positive integer. Names data attrs safely via DOM creation. No innerHTML user values. Can use innerHTML static markup only. Create elements helper.

Balances each data-testid balance data-person data-cents signed. Include all people zero. Visual paid/share details perhaps "Paid $ • Share $" and amount. Positive class. Settle empty state before expenses "Add an expense to see how to settle up." If no nonzero but people and expenses "Everyone is even. Nothing to settle." No transfer if no.

Expenses newest first unshift. Each shows desc, amount, paid by, split "Ana, Ben" perhaps avatars. delete button aria-label `Remove ${desc}`. data-testid. On click state filter save renderAll; focus after deletion to add-expense or next delete ideally. Can focus next remove or add. Clear form after success desc amount, payer current? selected all default reset all. Requirement everyone selected default. after add, check all. focus desc. Show status toast live "Expense added". People added clear input, keep focus. Duplicates message.

Expense invalid keep typed including split: no render before validate. Validation priority no people desc amount etc. "Enter a description." etc. checkbox none "Select at least one person to split this expense." Payer invalid. Error p role alert. On input clear respective entire error. Name on input clear.

Totals header perhaps summary showing trip total and per person count. Desktop sidebar. Use main data-testid app. No main nested.

Accessibility focus visible outlines. checkboxes custom but native. min touch 44. Contrast muted #59666d on #fff. Signal #C2462B with white contrast? #C2462B approximate 5.2 good. Harbour. background. Error #a3291b. Success. Data amount.

Avoid horizontal 360: box sizing, min-width 0, overflow-wrap anywhere, grid minmax(0,..). Body width. Inputs max. Buttons full at small. Header. 360 padding 16. Expense header flex wraps.

localStorage failure still app. Save try catch perhaps show status if unavailable? no need.

Inline SVG icon. Google fonts link. All one file.

QA tests might use `page.getByTestId('expense-split').locator('input[type=checkbox]')`, good. Checkbox value name. Payer options. Add person button type submit. People list testid exact li.

Expense amount formatted Intl. `fmt.format(cents / 100)` safe.

On load empty. Local storage key. State migration. Render select options should value names. Container always fieldset? data-testid on div within fieldset. Use legend visible label "Split between" and hint. Every input visible label: checkboxes label wrappers yes. Name and amount/desc labels. Payer label. button.

"Everyone is selected by default" initial after person added all. If user unchecks someone then add another person should previous remain and new selected; fine. Could add "Select everyone" button optional keyboard. Not needed.

Perhaps reset all checkboxes after add.

Clear errors hidden. Use hidden attr plus CSS.

ARIA balances list labels. Transfer text.

I'll generate ~900 lines perhaps 500. Ensure complete. Use JS no template injection.

Potential local storage expenses split include removed people no removal. valid.

Date not needed.

Delete confirm? no.

No marketing.

Respond now.