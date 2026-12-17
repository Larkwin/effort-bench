I need craft full self-contained HTML only. Should think deeply requirements, robust QA. Should deliver polished app responsive accessible. Should implement state localStorage, validations, cents rounding allocation order added. Settlements at most n-1 greedy. UI design brand Even Keel, deep navy #1F3A4D and signal #C2462B. Google fonts allowed perhaps stylesheet for Manrope + Source Serif 4? Type personality quietly confident. Could use "DM Sans" and "Fraunces" but well-made utilitarian perhaps "Manrope" body and "Newsreader" display? Financial tool no marketing. Brand wordmark with balance mark, subtle sea motif. No external scripts. Full CSS and JS.

Make sure tests can manipulate after rendering. Forms proper IDs visible labels. Inline error data-testid while shown. People add duplicate ignoring case trimmed. Keep expense typed upon invalid. On successful reset desc amount and split default all, payer perhaps first or same? Everyone selected default. Re-render selects preserving typed state on people addition? State UI. Could build render app static forms then dynamic. localStorage robust.

Should decide persistence includes only people/expenses. IDs perhaps crypto.randomUUID fallback. Names are option value. Delete by data id. Expenses newest first unshift. Store amount cents integer, payer string, split array. Compute. When remove balances recompute. Empty states useful. Balances data-cent signed. Empty no balances? person each balance even if zero. transfer data attributes positive cents. amounts. Expense list display description amount payer split names. Person names HTML escape via DOM not innerHTML unescaped ideally create elements. Could templating escape. Simpler helpers el; render via DOM APIs and innerHTML only escaped. Tests likely query. I can create robust.

Make sure WCAG contrast with orange #C2462B on white ~4.5? #C2462B luminance around .174 => ratio 4.76, okay. On light warm #FCFAF7 ratio perhaps 4.5? likely #b23b24 for buttons perhaps anchor exactly accent. Use Signal button with white likely contrast 4.61 yes. Could darken hover. Navy strong. muted #526575 contrast 6. Body #263743. Surface. Focus 3px #C2462B + offset.

Design desktop: header max width 1180, subtle grid. Header wordmark left icon horizontal lines/keel. Right "A fair ending to every trip." and local save badge. Main top intro compact with title "Keep the trip. Lose the math." perhaps marketing? tool not marketing. Better "Trip expenses" eyebrow, H1 "Everyone home. Everyone even." Brand calm. Summary panel overall trip spend and people count perhaps nice. Layout: left column Add person / people & Add expense; right Balances and Settle up. But mobile proper sequence people, expense, balances. Expense list full width bottom. I can use two columns primary forms left, overview right. Cards. Intro with navy summary hero perhaps strong design: H1 "A fair split, down to the cent." sub "Add your crew, log what was paid, and see exactly how to settle up." Then stats. Scope tool okay. Keep concise.

Potential automated test expects adding people, fields IDs etc. All stable. People list initially empty useful message. Add expense when no people: disable payer/select add? Requirements works. Tests add people then. If disable add expense no people could show? Better not disabled? Button could be active and validate no people. Payer select with disabled placeholder "Add people first". Split empty message. Form can submit. Error clear. Inputs amount input type=text inputmode decimal to allow >2 decimals and preserve. Browser number could weird. Use type=text and pattern? Visible labels. Amount "$" prefix. Name.

Expenses list newest first. Each expense remove button data-testid. Should accessible label includes description. Error messages role alert, aria-live. One per form with data-testid=form-error only while shown. Person error clear on input? Could clear on input to prevent stale. Expense error clear only on submit or perhaps fields input clear. Preserve what typed on errors. On person success clear and reset focus. On expense success clear desc amount, re-render selects/checks all selected. Could preserve payer? Set first person default, check all. Focus description.

Potential on people addition, re-render expense dependent fields but preserve desc amount unaffected. Should preserve previous selections/payer where possible; new person selected default? Everyone selected default; on adding new person after selections perhaps select all? Best preserve checks, new person checked true. Payer preserve selection. If previous no payer choose first. Use updatePeopleDependentFields.

localStorage schema validate. On corrupt ignore gracefully. save every change. Names duplicates legacy handling? Not needed but robust parse filter.

Splitting: amount cents = parse strict regex. Amount trim, /^(?:\d+|\d+\.\d{1,2})$/ perhaps allow ".50"? Typical allow .50; requirement required amount >0 max2. /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/; reject commas dollar. Number safety safe integer. Could parse parts to integer avoid floating. `const normalized = raw.startsWith('.') ? '0'+raw : raw; const [d,f='']=...; const cents = Number(d)*100 + Number(f.padEnd(2,'0')); if !safe >0. Leading zeros fine. Huge amounts Number not safe reject "Enter a smaller amount." Need clear inline message general "Enter an amount greater than $0 with no more than 2 decimal places." if parse. Could include CAD. Description trimmed nonempty, perhaps preserve typed on invalid. Store desc trimmed. Max length optional 100? No need, set max length 120. Person maxlength 60. Amount max length 20.

Allocation: split in selected names but order according people. const selected = state.people.filter(p=>split.includes(p.name)); base = Math.floor(cents/n), rem=cents%n; share base+(index<rem?1:0). This yields leftover selected order added. compute paid for payer then subtract. Store split. cents exact.

Settlement greedy: positive creditors and negative debtors sorted? Any deterministic. At most n-1 standard greedy two pointers. Sort debtors ascending balance, creditors descending. Transfer min. Avoid floating. Output each. It can produce <=n-1 as each transfer zeroes one side. Balances includes all. Transfer show "Ana pays Ben" amount. Include from/to attrs names. Zero state "Everyone is even. No transfers needed." Before expenses "Add an expense to see how to settle up." If one person expense zero no transfers. Should positive transfer data cents. Format.

Summary total spend, total participants perhaps top status. `Intl.NumberFormat` exactly. Format money with sign balances: positive "+" before formatted, negative unicode minus replacing $? `−$12.00`. data-cents signed. Balance visual label "is owed" positive, "owes" negative, "even" zero. Color green perhaps #1E6B51 contrast. Negative Signal #A53A24 perhaps. zero grey. "Positive means owed; negative owes" include text perhaps. Cards.

People chips/rows numbering? list each data-testid person, content name and "Paid $0 · Share $0" helpful but calculations perhaps. Requirement list everyone. Could show avatar initials and name. Delete people not requested, avoid.

Expenses details design: each article data-testid expense; top description and amount; meta "Paid by X", split "Split between A, B (n)" with shares perhaps equal allocation exact display when uneven useful. Could show breakdown chips "Ana $3.34, Ben $3.33" but requirement only who split. Nice quiet detail and fairness. Use `<details>`? Could show "Ana, Ben" and "Equal split · leftover cents shared in join order" if remainder. Simpler list. Include date? no need and persistence no date required. Could timestamp createdAt. Newest first unshift. Use expense index numbers? Not needed.

ARIA live summary? Use `aria-live=polite` on dynamic status perhaps avoid. Form errors role alert. Lists use `<ul>`. Checkbox labels names. Fieldset legend visible "Split between" (counts as visible labels each checkbox label). Select visible label. Buttons.

Icons inline SVG no external. CSS no horizontal overflow. On 360 use padding 16. Header brand. Stats responsive.

Can add "Reset trip" functionality? Not requested, potentially tests unaffected but unnecessary. Could include local storage indicator. No clearing people. I can add footer "Saved on this device". No external resources except fonts. Use preconnect technically external resource? allowed Google fonts stylesheets only; preconnect fine but avoid. Link fonts: `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`. Newsreader display expressive. Brand tool title. Use font fallbacks.

Aim polished ~800 lines? Could produce 600 lines. Should complete.

I'll lay HTML:

<!doctype html><html lang=en><head...>
<body>
<a skip>
<header class=site-header>
<div header-inner>
<div brand><svg mark><path etc> <span>Even Keel</span></div>
<div class=save-note><span dot>...</span>Saved on this device</div>
</div>
</header>
<main id=app data-testid=app>
<section class=intro aria-labelledby=page-title>
<div><p eyebrow>TRIP EXPENSES · CAD</p><h1>A fair split,<br class perhaps> down to the cent.</h1><p>...</p></div>
<div class=trip-pulse aria-label trip summary><div total etc...></div>
</section>
<div class=workspace>
<div class=setup-column>
<section card id=people-section>
header step etc
<form id=person-form novalidate>
label ...
div input-action input + button
<div id=person-error class=form-error-slot aria-live...> dynamic
</form>
div people-content with heading? h3 "On this trip" count. `<ul data... id=people-list>` and empty.
</section>
<section card expense-form-card>
header number...
form ...
payer select
fieldset split...
error
button full Add expense
</section>
</div>
<aside class=results-column>
<section balances card dark? Could do navy card with white rows. Data balance attr on each row. Should contrast. Balances perhaps white card with top navy. Settle card tinted orange light. Sticky? results.
</aside>
</div>
<section expenses card>...
<footer note...
</main>
<footer...>Even Keel ... "Owing money between friends is normal. Settling it should be simple."</footer>
Perhaps footer not necessary.

CSS body bg #F5F3EE with radial subtle? no default gradients? deliberate. background linear perhaps subtle. Use fine line top? `body::before` not needed.
Cards border #DDDCD6 shadow 0 1px 2px etc radius 18. Heading fonts Newsreader for h1, h2 perhaps DM Sans for product card? H1 Newsreader 50. h2 22 DM sans.
Header navy with logo white? Brand anchor. Top strip signal 4px. Header background #1F3A4D. Content.
Intro max 1180 display flex.
Stats white/70 card.

Input 46px border #A9B1B4, labels. Orange focus. Buttons signal white. Add person alongside input but 360 fit? Grid 1fr auto, button text "Add"; requested button no exact text. At 360 inner card width 296, input 160 and add 74 okay. Use "Add person" perhaps input shrinks; set flex and @max400 stack? Could stack at 420. No horizontal scroll.
People list tags with number index circle.
Split checkboxes grid 2 columns at desktop form left ~500; at 360 one? minmax 120 can fit 2 within 296? 2*120+8 248 okay. Labels no overflow names: overflow-wrap anywhere. Native checkbox 18. New person selected.
Settle transfer with from-to row and arrow; amount. Should mobile wrap no horizontal. Use grid `grid-template-columns:minmax(0,1fr) auto` and line break.

JS:

const STORAGE_KEY = 'even-keel-trip-v1';
let state = loadState();
DOM refs.
function loadState() {
 try parse. state people array strings? choose `{people: [], expenses: []}` people names array. Save.
 validate `Array.isArray`. map strings trim; unique ignoring. expenses filter desc nonempty cents safe positive payer/split valid, keep names. IDs string fallback `Date.now...`.
}
`saveState()` localStorage set catch -> saved note text "Couldn't save on this device" perhaps error not form error (avoid QA extra error). storage status role status.

`render()` calls renderPeople, renderExpenseOptions perhaps not on every render to preserve current form. Better separate:
- initial renderAll: populate controls default, renderData
- add person: state push, save, updateExpensePeople({selectNew:true}); renderData; name clear.
- delete expense: save renderData (controls same)
- add expense success: state unshift save renderData, form.reset then updateExpensePeople default all.
renderData = summary people list balances settle expenses.
Expense options must update when people change. On initial `syncExpensePeople()` uses existing checkbox values; selects.
select create option: if no people add disabled value "" "Add people first". If people, placeholder? Requirement payer one person. Could default first person so no placeholder. `select.value = current if valid else people[0]`.
Checkbox container inner content. Should empty message within data-testid=expense-split. Tests query input only. When people, labels. all selected default except preserve existing checks. For new person new true. `const previouslyChecked = new Set([...query]); const hadPeople=...`. If form pristine initial all. checked = previousInputs.length===0 ? true : previous.has(name) OR new name not present. On people addition if some previously unchecked new selected by default. Fine.
When rerender after successful expense all checked.
Preserve what typed invalid: no sync called on submit before validation. Expense submit desc/amount unchanged. Selection unchanged. Good.
Adding person clears name only, desc amount unaffected.
On duplicate case error and keep input. trim validation. `showError(slot, message)` creates p data-testid form-error role alert text. Perhaps icon. `clearError`.
On input person clear error. Expense input/change clear error.
Form native novalidate so my validation.
Validation order: desc, amount, people/payer, split. Clear previous then first.
No people desc perhaps empty message desc first, okay.
desc required whitespace reject. Amount required separate clear.
Use `showError(expenseError, "...")` and focus relevant field for accessibility. For split focus first? no selection container tabindex? fieldset no. Focus first checkbox if none selection perhaps. For no people focus person-name? perhaps expense desc. Not important.
Person list content:
`peopleList.replaceChildren`; hidden toggles.
empty text with small icon perhaps.
Each li class person-row data-testid person; `<span class=person-index>` two letter? Index ensures join order. Title "Added 1st" not necessary. name and "Trip member 1" small. Could show paid and share based computed balances. But balances computed separately. Simpler index and name plus "Person 1" weird. `<span class=person-order>01</span><span class=person-name>` enough.

Summary: total expenses cents, `totalPaidEl.textContent=money`, expenseCount text with plural, peopleCount. Top trip pulse perhaps 3 columns. At mobile.
Balance calculation return map with paid/share and net. `computeBalances` initialize each. For each expense if payer map add paid, selected order get shares. Map. sum expenses consistent.
renderBalances: each li data test balance, data-person, data-cents. Header person and status. Amount right. Paid/share foot details perhaps include small. Visual status dot. For positive class owed. Use actual sign display. Text "owed" with aria? `+${money}` positive. Negative `−${money(abs)}`. zero money.
Balance empty people show "Your balances will appear here." Requirements useful.
Settle: if no people or no expenses show specific. If expenses and all zero even. Could just all even message. Empty no expenses show.
renderTransfers algorithm. `settlements` list. Include small "3 people · 2 transfers" summary? header badge count dynamic. Use `transferCount`.
Algorithm:
```
const debtors = balances.filter(net<0).map({name, amount:-net}).sort((a,b)=>b.amount-a.amount || order)
const creditors = ... sort desc
let i=0,j=0;
while...
const cents=Math.min...
push
...
```
Data attributes direct dataset safe.
Potential float no.

renderExpenses: total count and list. if no empty. article li. Newest first array. Use expense id to delete. `button.addEventListener`.
Split share details compute with people current; selected all still. names map. `getShares(expense)` selected in state people. On stored expense if people unchanged. Use cents.
Description text. Amount. Payer meta with little label. Split names joined. If 1 "Only Ana" perhaps "Split between Ana". Detail `Equal split: Ana $x · Ben $y` perhaps useful. Show `<p class=share-breakdown>` if split count>1. Could make verbose but okay.
Button remove text "Remove" with icon. data test. Keyboard native. Confirm? Automated tests click remove expecting immediate no confirm. no confirm.
Expense list item DOM. For icons create innerHTML static okay.

Should ensure use no `innerHTML` with user content. Static clear helper via replaceChildren. Helper `node(tag,className,text)`.
Could create svg via string for buttons static but use text simpler.

Focus after deletion? button removed leads body focus. Accessibility ideally focus next remove or add expense heading. Could capture list next and focus appropriate after render. I can determine index and after render query all delete and focus same or previous or expense desc. But not necessary, good to implement.

Save note initially "Saved on this device". localStorage unavailable message. localStorage on file can work. `loadState` catch.

Date display perhaps `new Intl.DateTimeFormat` no requirement. Avoid.

`window` tests perhaps localStorage state from previous run. Key unique. Data persists reload.

QA data cents signed `String(balance.net)` negative integer positive no plus. transfer positive.

Name duplicate normalization ignoring case `toLocaleLowerCase('en-CA')` or toLowerCase. trimmed only outer. uniqueness. Names with case preserved. whitespace internal allowed. Could collapse internal? not required. Keep.

Option value person's name. Checkbox value. Good.

Inline errors data-testid any while shown. Both forms may theoretically one each, okay. Error slot aria-live. Person error clears on success. Expense errors.

Visible label amount and desc. Person input autocomplete off. Payer. Checkbox visible.
Add expense button button type submit. Add person.

No horizontal at 360. CSS min-width 0, overflow-wrap anywhere, inputs min-width 0, `.input-action` etc. Body overflow-x not use hidden as patch; design.
At desktop `.workspace grid-template-columns:minmax(0,1.06fr) minmax(330px,.94fr)` gap24. left card. `.results-column {display:grid; align-content:start; gap:24px;}` perhaps position sticky impossible two cards.
Expenses full width.
Header max width 1160.
Intro h1 48 with line.
Card border etc.

Balance positive colour green #176148 on white. Orange negative #A83B25 (AA). Navy. Light signal bg #FFF4EF and dark #9C351F.
Error bg #FFF1ED border #C2462B text #8E2F1C. role alert.
Empty states bg #F7F8F7 border dashed.
Settle card perhaps navy background? Transfer amounts white; contrast. Anchor palette. Could make balances card navy header and list white, settle pale. Design:
section summary card `.balances-card` background #1F3A4D color white border navy. labels light #D7E0E5. balance rows border rgba. Positive amount #AEE5CB, negative #FFC0AE. status. data contrast.
Empty text light. h2 white. count badge.
Settle white with orange top icon. transfers.
Trip stats intro white.

People and expenses cards white.
Expenses list row subtle.

Perhaps header logo mark: 36x36 with two paths. Brand text. Tiny subline "TRIP EXPENSE SPLITTER" in header? header text Even Keel and "Fair shares, calm goodbyes." not needed.

Footer note "Amounts are in Canadian dollars. Shares are calculated in cents." and saved. Good.

Do I include reset? no.

Should have response only html. Ensure JavaScript safe DOM methods. `crypto.randomUUID` may unavailable file old browser fallback. `createId` global.
Load parse amount as `cents`; state format. Filter payer/split and description. `id` unique. If no ID create.
When storage malformed amounts > etc. Fine.
Total amounts potentially > safe when sum but normal.

`renderAllData` summary people balances etc. `renderPeople()` count. Update expense header split count perhaps `splitHint` text "Everyone is selected by default." static. `splitCount` dynamically "3 selected" update on change. Nice.
`syncExpensePeople(selectAll=false)`:
```
const oldPayer=payer.value;
const oldBoxes=[...]
const known=new Set(oldBoxes.map...)
const checked=new Set...
payer.replaceChildren...
splitContainer...
state.people.forEach(name => checked = selectAll || !oldBoxes.length || checked.has(name) || !known.has(name))
```
On initial oldBoxes 0. After adding first oldBoxes 0 => checked. On adding second known contains first, new true. On invalid check none then adding new? not issue.
After success call `expenseForm.reset()` resets select/check current defaults HTML checked statuses generated property? When created `input.checked=true` and `input.defaultChecked=true` perhaps set both. `form.reset(); syncExpensePeople(true)` ensures.
No need `updateSplitSelectedCount` on people and change.

People add calls sync before render or after either. Error focus.
Expense remove no sync.
load initial sync then render.

Clear error on `expenseForm.addEventListener('input', clearError)` and `change`, though when user changes after error clearing good.
Submit no people and split container no checkboxes.

Validation amount error helper returns null; distinguish empty and invalid. Clear messages:
- "Add a description for this expense."
- "Enter an amount."
- "Enter an amount greater than $0, with no more than 2 decimal places."
- "Add at least one person before logging an expense."
- "Choose who paid."
- "Select at least one person to split this expense."
If payer no longer possible only if storage weird.
Person: "Enter a name." / "That person is already on the trip. Names must be unique." include name perhaps.
Could reject name over max native but my form no native; max length stops.

Focus visible global `:focus-visible {outline:3px solid...; outline-offset:3px}`. Dark card no focus elements. Buttons. Checkbox native focus.

Use `@media(prefers-reduced-motion)` no animations aside hover.
No need toast.

Settlement count at most n-1 proven. Zero all.

One issue at most one fewer than number nonzero includes if only one nonzero impossible with consistent balances. Good.

CAD format exactly `new Intl.NumberFormat('en-CA', { style:'currency', currency:'CAD'})`. In en-CA output `$1,234.50`.
Could sign output `+$` not strict examples okay.

Expense list shares uses base order. data.
ARIA form errors: input aria-describedby fixed hints and dynamic id. On show set `aria-describedby`? easiest each input permanent `aria-describedby="person-error"` where empty slot. error slot id. For expense description/amount same shared error all `aria-describedby=expense-error`, payer etc. Visible labels. `role=alert` on p. `aria-live=polite` container.

People list names and order. Empty states.

Could include `<noscript>` message but data-testid form-error? no. not needed.

I'll compose. Should be meticulous no explanatory.