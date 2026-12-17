I'll deliver complete HTML only. I'll build polished app. Should reason requirements robust. I'll design with navy signal fonts e.g. DM Sans + Fraunces? Personality steady tool. Use "Manrope" body + "Newsreader" display perhaps. Header wordmark Even Keel icon waves. Responsive mobile 360. Cards forms people expenses balances settle. Use localStorage robust IDs names unique case. Rendering dynamic safe. Inline validation testid form-error, perhaps separate person/expense. Keep typed invalid expense. Checkboxes one each, labels visible. Payer default first, split all. Focus visible. Currency formatter exact. Integer cents parsing amount up to 2 decimals, >0, required. Should avoid exponential? input type=text inputmode decimal to validate strict e.g. 10.10, .50? Valid pattern ^\d+(?:\.\d{1,2})?$ maybe .50 acceptable? Use ^(?:\d+|\d+\.\d{1,2})$ no commas. Numeric extremely high cents safe integer check. trim description nonempty. Person name trim; perhaps multi whitespace left? uniqueness ignoring case via lower. Preserve names. On add, selection all existing plus new by default. If payer previously, preserve. Forms rendering could wipe typed expense whenever people changes only fine. Add expense reset desc amount split all payer same or first. Newest first unshift.

Balances include each person data attrs. cents = paid - share. Sum zero. Expense selected people can no longer be removed (no remove persons required). Settle algorithm debtors and creditors, at most n-1; sorted deterministic maybe insertion order and absolute amounts. Could optimize sorting descending. Transfer data positive. Show balances with signed status and format abs. Balance cents. Sum verify. Settle empty state. Header trip stats counts total. localStorage save state schema. Data loaded robust (validation?) good. Storage key.

Design: background #f5f1ea off white. Top header navy perhaps all upper full. Main max 1180. Header inside main? main data-testid app entire app. Header top dark with icon. Hero "Every shared cost, squared away." quiet. Stats. Add person in top card. Layout: left expenses forms/list (larger), right people and balances? Requirement add people first. Could use grid: main forms at top "1. Who's on the trip?" card with name inline and list chips. Second main grid expense entry left and summary right, then expenses full. Nice.Need likely tests interact expected values. Ensure messages role alert data-testid form-error. Buttons disabled? Add expense enabled but validation if no people. Payer required. Dynamic selects. Split container checkboxes. Empty split text. Inputs visible labels. Delete button type button aria-label remove description. HTML semantics lists. Dialog no need confirm maybe instant remove. Keyboard fine. Could include status live.

Potential validation messages one per form. Person message duplicate clear. Expense amount parse invalid required vs >0 at most 2 decimals. Required desc. Who paid. Split >=1. Error keeping values because no reset until success. All data saved. Add people list dynamic no testid duplicates.

Total share calculation splitting selected in trip order. Expense split array names sorted original order. For selected checkboxes checked in people render. cents base Math.floor(amount/n), remainder, in selected order as people added, assign base+1 first rem. Re-render summary after. Save raw expense amount cents, paid, split. Names strings.

Settle algorithm:
creditors positive, debtors negative map owed -bal. Sort maybe descending cents then trip index. While both. amount min. transfers push. zero no transfers. Floating none.

Money Intl enCA output could `$1,234.50` (NB perhaps). data signed. Format negative displayed `-$` by Intl? User example and positive owed. Balances could use formatter.format(cents/100), negative as -$; at zero $0.00. For balance UI show +$ for owed? Requirement total; use formatBalance function positive `+${money}` negative `−${money(abs)}`. data raw. Expenses money. Settlement exact.

Could add reset trip? Not required, no need.

No external icons except inline svg. Use CSS.

I'll plan markup:
<!doctype html><html lang=en><head meta viewport... fonts preconnect + Google css2 Fraunces? "Instrument Sans" and "DM Serif Display" perhaps trustworthy. Use "DM Sans" and "Fraunces" title. Google external allowed. Logo wordmark in DM Sans. Heading Fraunces 44. Background navy top. main app includes top masthead.
<header class=masthead> container brand icon + label "Trip ledger" ... hero. Wordmark icon abstract two horizontal waves inside orange square. Hero title "Good trips. Even shares." subtitle. Stats with counts etc maybe hero right compact summary card tinted.
</header>
<div class=workspace>
<section card people aria-labelledby...><div heading eyebrow "THE GROUP" h2 Who's on the trip? count.
<form id personForm novalidate> label input, button. error container.
<ul peopleList class=people-list> maybe empty p separate.
</section>
<div class=primary-grid>
<section card expense composer> h2 Add an expense ... fields two columns desc amount. payer full select. fieldset legend split between + button? "Everyone is included by default." check grid. error. submit.
<aside summary stack>
<section card balances h2 Balances ... list and empty.
<section settle card dark perhaps harbour? h2 Settle up ... list transfers. Use dark balances? Right cards.
</aside>
</div>
<section expenses card h2 Trip expenses total ...
<ol list>.
Footer calm text.
</div>
</main>
script.

Responsive desktop main top stats; 900 grid 1.15 0.85, 700 stack. Forms at mobile. People chips. At 360 padding 16 no overflow, amount etc min-width 0, button can fit. Long names wrap anywhere. Delete touch.
AA contrast: signal #C2462B with white text contrast? C2462B luminance ~0.14, white 5.4 yes. Dark text muted #56646c on offwhite >5. Accent #a83a22. Pale orange backgrounds text #94351f. Dark navy white. Focus outline #c2462b with offset, on navy perhaps #ffb29f? CSS :focus-visible outline 3 #C2462B globally, on dark perhaps #ffd3c7. Buttons.

Balance list row avatar initials? safe generated textContent. Data-testid on each row or output? Each person's balance data-testid balance data-person data-cents. Put li attributes and inner. Good. Person li data-testid person text. Expense article li data-testid expense. Remove button attr. Transfers li attrs. Tests text content. Person list only added people no other testids.

Payer select value names. options. Checkboxes value name. After person add rerender expense controls with preserve state. On initial render, defaults all. `renderPeople` and `renderExpenseControls` separate. renderAll call controls with current state but after add preserve checks perhaps if new default all selected requirement everyone selected default. Could handle `renderExpenseControls({ selectAll:true})` on person add, preserve desc/amount untouched. payer preserve. On initial loaded expense form, all checked. On delete expense just rerender expenses summary not controls. On add success render controls resets to all and payer previous. General render initial.

Form field error only while shown. Use `<p class=form-error data-testid=form-error role=alert hidden>`. hidden attribute CSS `[hidden]{display:none !important}`. User says any inline message while shown. Good. Separate errors.

Local storage `even-keel-trip-v1`. JSON parse. `state = {people: [], expenses: []}`. Validate data from storage to avoid errors:
people names array strings trimmed unique; expenses object desc string amountCents positive integer payer included split array nonempty names included unique. Could map. localStorage save catch ignore perhaps show? not necessary. Use IDs with crypto.randomUUID if available else Date random. Using id in keys not necessary DOM. Expense removal id.

Description sanitize using textContent never innerHTML dynamic. Static template dynamic created helper. Could use innerHTML for static structure? Build DOM helper. Simpler render lists using DOM methods to avoid XSS. I can write `el(tag,className,text)`. Use icons via innerHTML static for remove? Buttons "Remove" visible perhaps use icon plus "Remove". Each expense:
top desc h3, amount strong
meta `Paid by <b>` etc, split chips. newest first.
Date not required and not collected; no fake.
Total expenses stats derived.
Header stats totalSpend; total count; people.
Empty states helpful.
People empty: "No one yet. Add your first travel companion above."
Balances empty "Balances appear once you add people." If people but no expenses all zero rows with "All even" and zeros. This satisfies show each balance. Settle no nonzero: if no people "Add people and expenses..." else if no expenses "Nothing to settle yet. Everyone starts even." else "You're all even. No transfers needed."
Expenses empty "No expenses yet. Add the first shared cost and we'll keep the maths tidy."

Perhaps add per person list balances summary. Each balance line visual sign tags `is owed` `owes` `even`; ensure positive interpretation.

Settlement text "Ana pays Ben" amount.
Header wordmark "Even Keel" and "TRIP EXPENSE SPLITTER". Hero summary total. Could use main app no body horizontal. CSS box sizing.

Accessibility: select visible label; fieldset legend visible; every input including checkbox has label via wrap. Remove buttons labels. forms novalidate custom. Required indicated text. no placeholder only. Error linked via aria-describedby and aria-invalid. Set and clear appropriately. person error id, expense error id generic. On invalid set aria-invalid true for offending input. For split container perhaps fieldset aria-describedby error. On valid clear all. On input clear? Good optional. Message clear inline. If person rejected name empty duplicate. Names trimmed. For names whitespace between? `trim()` only spec. Duplicate `.toLocaleLowerCase()` ignoring case perhaps use toLowerCase. Unicode okay.

Amount pattern: Should at most 2 decimal. Accept "10."? Usually amount "10." perhaps at most decimals valid? Requirement amount >0 at most 2 decimals. Could parse `^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$`, allowing .5 and 10. That is user friendly. Convert:
const [d,f=''] = normalized.split('.'); dollars = d||'0'; cents=Number(dollars)*100+Number(f.padEnd(2,'0')||0). Check safe. Reject scientific. >0. Whitespace trimmed. "0.001" clear 2 decimals. Number amount max safe. Message "Enter an amount greater than $0.00, with no more than 2 decimal places." Required separate.
Description required and trim. Expense description stored trimmed. Keep user typed invalid incl desc untouched. Payer select one person. split default all. `new FormData` not necessary.
Add expense button inside form submit.

Order remainder uses selected sorted by state.people. expense.split = state.people.filter(p => checked.includes(p)); then compute each expense by index. paid maps. balance calc each expense: paidCents[payer]+= cents, split foreach share base + (i<rem ?1:0). correct.

At most one fewer transfers number nonzero. Standard greedy <= n-1. Sorting by cents desc then insertion. Great.

Potential tests after reload expect checkboxes all. yes.

Persistence save after add delete. Could expose? no.

Fonts CSS fallback. Load Google fonts URL for DM Sans and Fraunces. Only external allowed.

No explanatory output.

I'll craft around 700 lines perhaps enough. I should ensure exact doctype start.