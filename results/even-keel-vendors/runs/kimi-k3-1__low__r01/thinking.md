I need deliver complete HTML only. Should build polished app meeting specs, QA. Should think design robust. Perhaps localStorage, validations preserving expense inputs. People add duplicate clear inline. People remove not required. Split remainder trip order. Expenses newest. Settle at most n-1 greedy. Accessible inputs labels, errors role alert. Money formatting exact. No external except fonts. Mobile no overflow. Persistent.

I need design deliberate Even Keel. Anchor colors navy #1F3A4D red-orange #C2462B. Perhaps fonts "DM Sans" and "Newsreader" or Manrope/Source Serif? Brand steady honest. Use Fraunces? "Instrument Serif" nice but calm. Use "DM Sans" UI + "Lora" display perhaps. Google Fonts: @import/link only external stylesheet. "Manrope" and "Newsreader" for headings. Colour off-white warm paper, blue tinted panels. Layout top header logo custom wave/keel, title. Header top app brand Even Keel with simple line icon, tagline "A fair trip, all the way home." App main container width 1180. Status card balances maybe two column with add people/expenses and summary.

I can make sections:
Header nav brand icon "EVEN KEEL" + pill "TRIP LEDGER". Top main title "Keep the trip. Lose the awkward maths." perhaps tool itself no marketing. Better h1 "Your trip, in balance." subtitle "Add everyone, log shared costs, and settle up when you’re ready." Header brand.

Grid: left .workspace card forms, right summary card sticky? At desktop forms and summary 1.1fr .9fr. People full-width top section card. Actually layout main:
hero summary top maybe .hero with title and small note "CAD · Shared expenses" etc.
.trip-grid columns:
left flow: section people, section expenses
right aside: balance panel and settle panel. Expense history full width bottom or left after expense.
Could have people and add expense cards in left, summary right, expense history full width. This supports tool.

Should have no blank right too much; summary settles. People list chips with avatar initial and names. Empty states.

Expense form: description, amount, payer, split checks. Amount prefix $. Input type text inputmode decimal to handle 2 decimals robust; number might accept e etc. Use input type="text" required maybe validation own. Default no value placeholder 0.00. Payer select option name. Split container checkboxes accessible fieldset legend "Split between" visible label via legend. Everyone selected default: when new person added, should checked true. On re-render forms don't overwrite typed expense after person added? Add person function can call render preserving current expense fields. easiest only render people, expense controls not full form except split/payer. Should preserve checked states when re-render. State UI split selections initialized when person add all selected. On initialization render all checked. Payer selected prior or first person. Add person re-render people and controls, all new selected, existing checked state keep. Payer no people placeholder "Add a person first". Add expense validation:
- people at least one (payer etc)
- desc trim required
- amount required valid regex positive <=2 decimal. Accept formats? "$" no. /^(?:\d+|\d*\.\d{1,2})$/ but "." invalid. Allow .50 perhaps. Reject 1.234, negatives, comma. amount cents Math.round(Number*100) but safe digits parse. parseAmount using trim regex /^(?:\d+)(?:\.\d{1,2})?$|^\.\d{1,2}$/ perhaps no leading constraints. split dollars and pad. MAX safe? Not specified. Could guard Number safe cents to avoid weird. Clear error "Enter an amount like 24.50." greater 0.
- payer must valid state
- selected at least 1.
Store expense id via crypto.randomUUID or Date.now random. desc trimmed (preserve case). amountCents int payer and split names? People cannot be removed so names stable. Use ids preferable state people objects id name addedOrder, expenses payerId splitIds. But select values names and check values names. Balances data-person names. Storage schema with ids. Name duplicate ignore case. Use ids robust. Add expense newest unshift. Render.

Validation messages inline while shown data-testid form-error. I can have separate p error in each form hidden; only visible messages. CSS [hidden]{display:none!important}. For add person errors role alert. On input clear errors. On add success clear name and refocus. Expense invalid keep all fields. On success clear desc, amount, payer remains first? split all selected default after success, requirement everyone selected by default. yes select all true and payer perhaps current. Focus desc. Could show subtle toast live "Expense added" not necessary. Error focus? User clicked button, error visible; aria-describedby input. Focus first invalid to help. Tests may click and read. Fine.

Balance total paid minus share. Determine shares on expense add using split people ordered trip order. amount split evenly integer cents: base floor total/n leftover cents one each in trip order. Store no shares needed compute from expense splitIds sorted people state. For each expense, payer += amount. selected ordered = people.filter(ids). base and remainder. owed map. Balances data-cents signed. Show all people perhaps zero. balance styles positive green/blue and negative warm red, zero neutral. Use signs: +$ etc; money formatter produces "$1.00"; negative likely "-$1.00". Positive display "+" + money. data-cents String. Labels name plus amounts paid/share sub detail helpful. balance list data-testid on each person's balance. Could structure li data-testid balance data-person data-cents. within includes text. Ensure hook.

Settle: balances nonzero cents. Greedy debtors sorted ascending and creditors descending; transfers while both. At most n-1 naturally. deterministic order based balances. Should avoid cents issues exact. data positive. Empty state "Everyone is even." when people and balances zero; before people "Balances will appear here". Could say "No transfers needed. Everyone is even." List.

Persistence localStorage key even-keel:v1. try parse validate enough. Save people expenses. Since only add no modifications. handle corrupted data defaults. Names from saved used. Could no remove person.

Expense list newest first. each with data-testid expense, description, formatted amount, payer, split names. Remove button aria label. Delete using event delegation data-id, confirm? Not needed immediate. No edit. Expense date not required. Could include ordinal "Dinner • Paid by" etc. Should list nice with icon receipt, colored amount. Delete keyboard focus. Accessible.

Empty states before expenses. "No expenses yet. Add the first shared cost above." People list empty. Expense form perhaps disable payer and button until people? Requirement invalid expense clear message. If disable button no validation but logical. Better don't disable add expense, select disabled no people. On submit shows "Add at least one person before logging an expense." split fieldset empty. Disabled inputs? Description usable so they could fill before adding. Keep.

General polished CSS responsive 360, box-sizing, min-width 0, no horizontal. body margin 0 background #F5F3EE. Accessibility contrast. Signal #C2462B white text contrast? C2462B relative luminance likely .17, white contrast ~4.9 good. Hover #a63721. Navy #1F3A4D white ~11.7. Muted text #596770 on white ~6.0. Warm border #D8DDD9. Focus 3px #C2462B offset 3. Checkboxes native accent. Buttons 44px. Header logo.

Decorative design: top header has brand and "CANADIAN DOLLARS" perhaps small CAD chip. Main intro eyebrow "SHARED COSTS, CLEAR FRIENDSHIPS" h1. Serif "Newsreader" headline 52, Manrope body. Add thin line decorative keel graphic. Summary top balance status perhaps "THE TRIP AT A GLANCE" total shared amount and count. Not required but helpful. Right panel navy summary with total spent and expense/people counts, then balances white below? Visual sophistication:
.summary-shell background navy border-radius 20 padding 26 color white; title "Trip balance" h2; .total-spent 34 serif; summary stats. balance-list on navy with separators, names white and paid/share muted #BCC9CF. positive amount #BDE3D0, negative #FFC2B4, zero white. settle panel separate light warm below with h2 "Settle up" and transfer rows with arrow icon.
On mobile order: people form expense form summary? If right after forms users need scroll to summary. Good. Could use main .layout with left forms right summary, expenses full below. Desktop sticky summary top. Header brand top. h1 and intro.

People section card: step label "01 · THE CREW", h2 "Who’s on the trip?" perhaps plain calm. Form horizontal input+button. People list pills. Empty people show icon + "No one added yet" etc. Add person button "Add person". Data test.
Expense section card step 02, h2 "Log a shared cost". Form two columns desc and amount; payer full perhaps. split grid. Add expense button signal. Hint "Cents are shared as evenly as possible." Might specify remainder fairness.
Expenses section card full h2 "Trip ledger" with count. expense list.

Should have all label visible. Amount label visible. Payer select. Split legend visible. Checkboxes label names. People name input visible label. Buttons.

Footer short principle "Owing money between friends is normal. Even Keel just makes it easy to square things away." plus saved local badge. Nice.

LocalStorage saves on changes. Could display "Saved on this device" with dot. No external icons scripts; inline svg.

Potential QA tests expect exact list text? Use semantic. Ensure button types submit. Data-testid form-error while shown only (hidden still in DOM counts if query selector? Requirement "while shown" best remove text/hide. They may query all and hidden considered? Use hidden. data-testid stays though hidden. "Any inline validation message, while shown" okay. Could create dynamic one per form. Usually tests locate and check visible. Good.

No horizontal scroll due long names/descriptions. overflow-wrap:anywhere. input width 100% min-width:0. grid minmax(0...). Buttons no nowrap issues on 360: person-form flex desktop within, at max 520 stack. amount. payer. Long checkbox values wrap. Transfer rows grid auto but can wrap.

Accessible focus always visible using :focus-visible. Contrast muted on navy check. Use selection.

Should code carefully. Full document only. I can include JS IIFE strict. Rendering with innerHTML safely escape names/desc. Should have robust XSS escaping function. Could build DOM using template strings and escapeHtml for text and attrs. Escape ' too. IDs generated safe but escape. data names encode. money no unsafe. Use functions.

State:
const STORAGE_KEY...
let state = loadState();
function normalize loaded: Array people map if id etc. If old shape irrelevant. Keep only valid. ensure unique. Expenses filter amountCents positive integer, desc etc payer exists split valid. ids.
If storage absent blank.
No initial demo.

DOM refs.
renderAll({preserveForm=true}) etc:
renderPeople -> empty or ul.
renderPayerAndSplits -> capture current selected split: checked values mapped names to ids. initial/expense success flags all.
Simpler function renderExpensePeople(selectAll=false) {
const currentPayer = payer.value;
const checkedNames = new Set([...split.querySelectorAll...].filter...).map values)
payer.innerHTML...
if no people option...
payer.value = state.people.some name === current ? current : first name.
split.innerHTML = state.people... checkbox checked selectAll || (had previous DOM ? checkedNames.has : true). Should have initial split has none and no people. When new person add, spec everyone selected by default. If existing user unchecked some then adding person: preserve existing selections and new checked. Determine hadControls = split.querySelector checkbox length >0. For each person checked = selectAll || !hadControls || (existingSet has name) || (!existingNames.has(name)). Existing names set of previous checkbox values; new person default true.
Avoid payer option duplicate case no.
After render no balance needed? renderAll calls.

add person submit:
name input.value.trim()
if empty error "Enter a name..."
duplicate locale lower case using toLocaleLowerCase('en-CA') perhaps simple.
state.people.push({id: uid(), name})
save; renderPeople, renderExpensePeople(false), renderBalances (no change but new zero) renderSettle, renderSummary.
input value ''; hide error; focus.
Could call renderAll(false).
renderSummary counts/total.
renderExpenses unaffected.
renderAll function parameters selectAllSplits false initial true.
init renderPeople etc.

Person list initials using Array.from(name)[0].toUpperCase and avatar perhaps duplicate first okay. list data-testid person li. Could include total count.

Expenses:
on form submit no state mutation until valid.
clearError. if no people. desc = descInput.value.trim(); amountRaw. payerName. checked = inputs.
desc errors. amount. valid payer.
Split selection one. Push unshift {id, description: desc, amountCents, payerId, splitIds based names}
save
descInput.value = ''; amountInput.value='';
renderAll(true) but this also person list. hideError. desc focus.
Clear error on input (both forms) and change payer/split perhaps clear.
On invalid focus appropriate. Description retained trim? Don't overwrite typed. good.
Amount parsing extremely long can Number unsafe; check digits length or cents safe. regex and Number.isSafeInteger. Message "Enter an amount between $0.01 and ...". Spec no max but can allow up to safe. parse cents via BigInt? Could support arbitrary up to Number safe only; sensible. Use Number(`${d}.${p}`)? simpler dollars Number, cents = dollars*100+fraction; Number.isSafeInteger. Format Intl can handle. no stated max but not important. Accept 0001. Split exact.
Delete:
expensesList.addEventListener click closest [data-testid=delete-expense], state.expenses = filter; save render all preserve. Focus after deletion: if focus was button, focus next delete or add desc? Accessibility manage. Determine index old; after render query delete buttons and focus min(index,new length-1), else desc input focus. renderAll could render expense form controls causing checked preserve. Fine.

Render expenses descriptions using `<article class=expense-item data-testid...>` perhaps li. Payer find.
Split names in order people trip. Include split everyone label if split all: "Everyone" plus sub names? Requirement who split between; Everyone may be clear but tests may check names. Best text `Split between ${names.join(', ')}` even all.
Payer "Paid by X".
Newest first state unshift and map.
Delete label `Remove ${description}`.
Icon decorative.

Balances:
Map ids to {paid share balance}
expenses each payer
splitOrdered people.filter splitIds includes
base, remainder
for i share base+(i<rem?1:0)
balance paid-share
state.people map li data-person etc data-cents balance. Positive display +. Negative money formatter on negative value. formatMoney(cents) new Intl.NumberFormat(...).format(cents/100). Floats division perhaps e.g. 100000000000 cents /100 okay typical; exact integer cents and formatter. For positive `+${formatMoney(cents)}` (formatMoney positive).
Balance small paid/share. zero class.
Total summary all expense amount cents.
Settle:
working arr balance nonzero. debtors filter <0 sort balance ascending then trip order, creditors >0 sort desc. Use amount = min(-debtor.balance, creditor.balance), push from/to names. mutate. debtors/creditors sorted initial and pointers. Transfer cents positive integer. A person could both no.
Order perhaps creditor and debtor greedy. at most n-1.
render transfer row data attributes. Use avatar from. aria text. Money.
Empty state when no transfers. If no people "Add people to see balances and transfers." For settle "Nothing to settle yet."
Total "Total shared" all expenses even payer excluded etc.

Saved on device perhaps localStorage failure message not required. I can catch.

Font links preconnect count as external? only Google fonts stylesheets allowed; preconnect external resources technically? They say only external resources allowed Google Fonts stylesheets. Use link href fonts.googleapis.com CSS no preconnect to avoid. @import one link with families. `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`. Good.

CSS many lines but okay. h1 max. Header white/ivory.
Main max 1180.
Layout .top-grid display grid 1.15fr .85fr gap 24 align start. .left-stack.
Cards border 1 #dde2df, box shadow subtle.
Right .side-stack position sticky top 20? side-stack itself position sticky but height perhaps >viewport. Use .summary-card etc no sticky perhaps.
Dark card rounded.
Settle transfers on cream.
Ledger card margin-top.
Responsive @media max 860 grid 1; side no sticky; @media max 580 main padding 18, header, h1 40, cards padding 20, form row stack, expense item grid etc. 360 fits main 18 each content 324, card padding 20 ->284, add person button okay. Buttons min height 46.
Top brand header content max same. Brand logo icon 36. CAD chip text.
Status dot.
Visually hidden class for live etc.
Errors color #a9321d on light contrast. Error box light red background border. On dark no errors.
Required visible perhaps labels required with asterisk and small. No need.
Split container min height, background #f7f8f6, check labels. No people empty message.

Potential accessible duplicate `data-testid=form-error` two hidden errors allowed. Role alert. aria-live.
People list uses ul no list-style.
Total summary aside has h2. Aside label.

No reset trip required.
All state local storage.

Could include status live region to announce add/delete. Good, `role=status class=sr-only`. announce function.

Should escape attr `'` for data in single? Use double attr and escape all. IDs safe.

No names editing removal.

Inline messages person error, expense error. Validation error person duplicate show clear with name perhaps `“Ana” is already on the trip.` escape via textContent not html. `showError(element,msg)` textContent. Hidden false. input aria-invalid true etc clear.
Set aria-invalid for name only, expense set relevant. clear resets all.

Add person button disable? no.
Payer select option value person's name exact. Check value exact. Good.
Description required attr but native validation would block my custom inline if using required. Do not use HTML required? Requirements required, can `aria-required=true` and no native `required` to ensure custom messages. If required attr browser catches before submit and no inline. Better use novalidate on forms and required attr for semantics, custom works because novalidate. `<form novalidate>`. Amount input required. Name required. Checkboxes no required since dynamic.
Payer required.

On tests setting input values then click works.

Date no need.

At least one fewer transfers exact. Balance rounding correct.

Data test balance on li, signed int zero "0".
Expense amount perhaps data-cents not needed.

Focus delete event after render calls renderExpensePeople and rebuilds checkboxes, if current focus delete fine. Focus next after.

Potential state load XSS from names escaped.
Normalize duplicates and trimmed.
localStorage persistence.
Load if ID missing uid called before function definition fine. But const state load after uid declared. function declarations hoisted.
expense splitIds if stored strings. use valid id set.
Id fallback.

Input amount placeholder `0.00`, autocomplete off.

CSS only no horizontal using `overflow-x:hidden` not as fix? Should not need but body overflow-x clip can ensure. Better avoid body hiding but set minwidth 0.

Now respond with the full HTML only. Aim around 700 lines? Fine.