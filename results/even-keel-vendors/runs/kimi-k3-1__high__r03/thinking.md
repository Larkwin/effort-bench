I need craft full self contained HTML. Should think requirements, QA. I'll output only html. Should design polished responsive accessible. Should have functionality robust. Should have no external except google fonts. Should use localStorage. Should consider tests interactions expected. Should structure and ids labels. Validation errors data-testid form-error while shown. Add people unique case trim. Expense desc required, amount >0 max2 decimal. preserve on rejection. Payer one select options values names. split checkboxes default all selected, update on people additions, on render expense form etc. Remove. Split integer cents leftover in people order added. Newest first. Balances and settle greedy at most n-1. Empty states. localStorage. WCAG, keyboard, visible focus. Mobile 360 no horizontal scroll. Type from google fonts only external allowed. Should probably use fonts "DM Sans" and "Fraunces" or "Manrope"/"Newsreader"? Brand calm steady, tool. Deep navy Harbour, signal. Product design. Perhaps font "DM Sans" body and "Fraunces" headings? Financial app might use "Manrope" for sans and "Newsreader" for title; give editorial marine touch. Title Even Keel with icon simple SVG inline okay external not scripts. Use anchor colours. Background warm paper #F5F4EF, white surfaces, navy text. Signal used accents/buttons. Layout max-width 1200. Header with brand logo boat/water custom SVG, top right trip summary perhaps. Main data-testid app. Intro small eyebrow "TRIP LEDGER", heading "Keep the trip. Split the cost." Not marketing? Scope tool not marketing. Better title "Your trip, in balance." Subtitle "Add everyone, log shared costs, and settle up when you’re ready." Functional. Three sections perhaps People & add expense on left, balances/settle on right? Layout: top brand, header trip dashboard with title and total summary. Grid left people/expenses and right overview. Ensure logical tab order. Could use sections:
- Header brand
- Hero "Shared costs, fairly split." (less marketing)
- stats total spent, people, expenses perhaps.
- content .workspace grid main:
  left column:
   people card
   expenses card add form & list
  right .summary sticky? balances card and settle up.
But if people/expense sequential, right balances.
At desktop left 1.4fr right .8fr. On mobile one.
Perhaps People card compact, expense card, recent activity separate full width? Should design not default.

Could use header summary band navy with total. Then grid.

Important QA: data-testid person per each list, may expect text names. Render person list with person token including name and paid/share? Fine.
Balances data-testid balance data-person exact data-cents signed integer. Should have each balance item perhaps li. Text positive/negative. Show amounts. Each expense data-testid expense. Delete buttons accessible. Settle transfers data from etc.
Payer select option value names.
Split checkboxes value name. Container data-testid expense-split. Default all checked: Initially no people no checkboxes and disabled add expense perhaps? Tests add people then inspect all checked. Rendering split whenever people changes and set all checked by default. When user checks/unchecks and expense invalid, keep typed and selections (must preserve user typed all fields). Don't re-render form on failed expense. On people changes rerender payer and split perhaps preserve existing selections and select all new by default? requirement everyone selected by default. Implement renderExpenseForm preserving if possible. Add person: after success reset name and re-render payer/split. To preserve expense typed while adding people? Could keep. New people selected default. Existing checkbox states preserve. Payer select previous if still exists. Since no person deletion no options disappear. Good.

Could avoid render on input except state modifications. On initial render, create. Add expense invalid: show error in error area (p) data-testid form-error. Keep fields untouched. Add person invalid show in own error p. QA any message while shown. Should remove attribute when hidden or remove element. If one p hidden no data? requirement any while shown. I can have containers div id person-error class form-error hidden (no testid when hidden? Can still data-testid but hidden tests may get confused). Use render function setting `error.dataset.testid` only when text, remove otherwise. But HTML static no attr. Good. Use role=alert and aria-live polite. Inputs aria-describedby and aria-invalid set. For expense errors set relevant fields? all perhaps amount/desc. Could set group. Make sure clear inline message and style. On input clear error perhaps if person/expense. For add expense errors do not clear inputs. After valid add expense reset description/amount, payer perhaps first, split everyone selected default. focus desc? Good. After adding person focus input and success? no need.

Amount validation: string trim required. Accept regex `^(?:\d+|\d*\.\d{1,2})$`? Amount "0.5", ".50", "1.", "1.234". Requirement at most 2 decimals, required >0. Should accept "1."? Input type text inputmode decimal to preserve exactly and custom. Could use type="text" to avoid browser validation issues and allow QA fill. Regex `/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/`; this accepts "1." though arguably valid at most 2 decimals. Could reject trailing dot for clarity `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`. Thousands not accepted. Clear message "Enter an amount greater than $0, with no more than 2 decimal places." Negative invalid. Amount cents via split '.' and pad. Avoid float. `const [whole, frac='']`; Number whole safe? huge amounts perhaps >MAX; validate safe integer. `Number.isSafeInteger(cents)` and <= perhaps. No explicit max. Handle.
description trim required, uniqueness not. amount. payer required and state person. split at least 1. Errors priority desc amount payer split. Clear messages specific.
People names trim. whitespace all. case-insensitive use `toLocaleLowerCase` perhaps `toLowerCase`.
IDs for people/expenses for internal robust. State schema people array `{id,name}` expenses `{id,description,amountCents,payerId,splitIds,createdAt}`. QA payer option value person's name. Internal payer id. Old saved local storage perhaps simple no need but robust validate. Names stored in insertion order. Balances derived by ids. Shares compute selected in order they were added to trip (not checkbox DOM? DOM in people order). Filter `state.people.filter(p=>splitIds.includes(p.id))`; base Math.floor(amount/n), remainder, share base+(index<rem?1:0). Expense amount exact.
Payer total paid amount, shares subtract. Balance cents paid-share.
Settle algorithm at most one fewer than number non-zero. Greedy debtors negative sorted ascending perhaps creditors descending. For each, transfer min(-debt, credit), push. Then update, skip zeros. transfers <= n-1 for exact zero sum? Greedy can at most n-1 if total zero yes (each transfer zeros at least one and final zeros 2). Deterministic order by people addition perhaps sort debtors by balance asc, creditors desc tie by order. Use objects {id,name,balance}. `debtors = balances.filter(b<0).sort((a,b)=>a.balance-b.balance || order)`, creditors desc. transfer cents positive integer. All good. If rounding total zero.
Persist after modifications and removal. Load try parse, validate arrays. localStorage may unavailable catch. Data names perhaps. I'll use key `even-keel-trip-v1`.
No reset trip required. Could add not necessary perhaps avoid. Should useful empty states: people none "No crew yet" etc; expense form disabled if no people? QA tests might attempt expense no people expects message rather than disabled button? Requirements add expense with who paid one person etc. Better allow form but select disabled and split empty and add expense active. Clicking no people error "Add at least one person before logging an expense." But button could be disabled would prevent clear message. Better not disable. On page no people, payer select has placeholder "Add a person first", split fieldset empty with small "People you add will appear here, selected by default." Add expense can clicked show error. People required inline. The select can disabled? if disabled okay until people. Add expense not disabled. Should preserve typed.

People list perhaps tags with numbering and total paid? Use `<ol>` and person item with avatar initials and name, label "Person 1"? No person deletion needed. Each item data-testid person. Empty state id.
Stats total expenses etc updates. Top .trip-summary values, might use data not test. "Total logged" formatted CAD, count people, count expenses. All zero display $0.00. Ensure accessible dynamic values aria-live perhaps not entire page.

Expenses newest first. New unshift? state.expenses push then render slice().sort created descending; createdAt can same. Use id unique and unshift newest. Keep state expenses newest first; persist. On load render as array state order. Add unshift. For each expense article:
 header icon receipt? description h3, amount
 metadata `Paid by <strong>name</strong>` and split names
 Remove button `data-testid=delete-expense`, aria-label "Remove {description}" type button click event delegation. Since every expense newest first. On delete focus management: if focused delete button, after removal focus add expense or next delete. Implement click handler gets expense id, remove, save/renderAll? renderExpenses and update balances/stats but avoid render form to preserve user input. Focus add-expense perhaps. Tests no concern.
Amounts formatted via Intl exact specified. `new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'})`. In en-CA outputs `$1,234.50`. negative balances formatting: for negative owe use formatter.format(Math.abs(cents)/100) with text. Positive + perhaps `+${money}`. Zero money.
Balances show each person list even zero. Person balance item data-cents signed. "is owed" positive; "owes" negative; "is even" zero. Visual with class positive negative. Perhaps total paid and share small line. Requirement balance paid minus share; expose figures `Paid $... · Share $...`. Show amount on right. Data-cents integer string e.g. negative `-500`. Balance list empty state "Balances will appear once you add people." Settle empty based no nonzero: before expenses "Add an expense to see how to settle up." If people and expenses all even "Everyone is even. No transfers needed." Good one principle "Owing money between friends is normal." Include a small footer note.

Design details:
Google fonts link preconnect? Only external resources allowed Google Fonts stylesheets; preconnect not resource perhaps allowed but can avoid. `@import`? Use `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;...&family=Fraunces:opsz,wght@9..144,600&display=swap" rel="stylesheet">`. Only stylesheet. Fraunces headings warm confidence. DM Sans body. Perhaps use "Instrument Sans" and "Lora"? "DM Sans" familiar. Product feel strong use "Sora" too geometric. "Source Serif 4" title for calm? Even Keel nautical could use "Newsreader" wordmark italic? Choose "DM Sans" body and "Fraunces" 600 for headings. Brand wordmark serif "Even Keel". Numeric DM Sans tabular.
Body background #F4F3EE. Navy #1F3A4D. Darker text #18303f perhaps contrast. Muted #5B6870 on off-white ~4.8. Signal #C2462B white contrast? I'll calculate white on #C2462B roughly 5? RGB 194,70,43; luminance perhaps .166; contrast 4.87 yes white meets. Hover #A63820. Light signal #F9E9E4 with dark signal #8F321F.
Borders #D8DDD9. surfaces #FFFFFF. Teal positive #17634A (contrast). Negative #A13B28 not necessarily error semantics. Harbour backgrounds. Focus #C2462B with 3px outline offset 3.
Cards border radius 18px, box shadow subtle. Buttons signal for add expense, navy for add person? Anchor use both. Primary add person navy? Add expense signal. Consistent primary signal perhaps both. Secondary delete text.
Header navy band? Could make top page background and white brand. A top brand bar white with logo and "CAD · Trip ledger". Hero navy panel with texture CSS radial, stats. Nice. Main max 1180 padding.
Logo SVG simple 36x36: circle background signal and boat/horizontal waves. Inline accessible hidden. brand text.
Main starts header `.app-header` display flex. brand title. right `CAD · Canadian dollars` with coin icon perhaps.
Intro section `.hero`: small "A SHARED LEDGER FOR YOUR TRIP" perhaps marketing-ish. h1 "Keep everyone on an even keel." brand apt. p. Stats along bottom in navy lighter lines. On mobile stack. Tool itself fine.
Workspace:
left flow.
People section card:
section-heading icon step `01`, h2 "Who’s on the trip?" subtext.
form `people-form` inline label visible. On desktop label above then input+button row. Use label "Person’s name". placeholder "e.g. Ana". button "Add person".
people list as ul grid two columns? At mobile one? names chips. `<ol class=people-list>`. each li flex icon initial and name, small `#1`. People order important; show number.
Empty `div class empty people-empty`: simple icon users, "No one added yet" "Start with everyone sharing costs."
Expense section:
heading "Log a shared cost" `02`
form fields. Description full width, amount and payer grid. Visible labels. Amount input prefix `$` with wrapper, but label for. CAD small. Input no horizontal. Field split fieldset with legend "Split between" and hint "Everyone is selected by default." container checkboxes grid. Custom checkboxes accent-color signal; labels visible each with input. Every input visible label (person checkboxes labels wrap). Payer label. Error under form fields perhaps before actions. Add button and note "Split equally, down to the last cent."
Expenses list could separate section `Recent expenses` within same card or separate card after form separated. If h3. Empty receipt icon and message.
Right summary:
balance card h2 "Where everyone stands" small "Paid minus share".
Each balance item.
Settle card dark? Use harbour background, transfers on lighter navy. But data contrast. Heading white. Settle list transfers. A quiet light card with signal line? Perhaps settle up in pale green/paper with prominent transfers. Use navy background to anchor and transfer white text. Positive/negative balances colors must meet on white.
Summary right `.summary-column` desktop sticky top 20? If long left and summary right sticky good. `.summary-stack { position: sticky; top: 24px; }` mobile static. Balances card, settle card navy. Settle row "Ana → Ben" amount. data-testid transfer on li with data attrs. Includes small icon arrow. aria perhaps. Empty in navy with border.
Footer "Owing money between friends is normal. Even Keel just helps you square things up." and saved local icon "Saved on this device". Should be honest localStorage catch? Footer static "Your trip is saved on this device." If localStorage unavailable inaccurate but normal. Could update status `save-status` to "Saved on this device" after save; load no change. Add icon.

Useful empty state before no people: right balances empty, settle prompt, expenses. Fine.
At mobile 360: body min width no; `* box-sizing`. hero h1 clamp. `grid-template-columns:minmax(0,1.45fr) minmax(0,.85fr)`. all min-width 0. forms amount payer 2 columns at >=500 within? default one for mobile, @min 600 two. people-form row perhaps input flex and button width, at 360 card padding 18 gives 288; input 160+button 130 gap fits ~298 perhaps slight. Use grid `grid-template-columns:minmax(0,1fr) auto`; button "Add" perhaps requirement button could text Add person. at 360 content 286, input min0 152 button 120 gap8 =>280 fine. Good. Amount prefix. split options two columns at min450? Each labels may long names, use minmax; at mobile one? default grid 1fr, min 480 2. Expense items header wraps. Delete button always visible.
No horizontal scroll from long names/descriptions: overflow-wrap:anywhere. transfer grid minmax. data names long. buttons white-space perhaps. checkbox min-width 0.
Use `<meta name=viewport>`.
Native controls with min height 44. Focus visible global `:focus-visible`.
Reduced motion.
Error role alert hidden via `hidden`. CSS `[hidden]{display:none!important}`. Set data-testid only visible. Error under relevant forms. `aria-live` even hidden insertion. On person error add `aria-invalid=true`; clear on input. Expense errors: keep typed. Clearing error on any expense input/change. I should not clear selections by re-render after errors.
Form submissions: buttons type submit inside forms. QA add person button clicks. form submit. Enter works. Add expense.
Validation person error when name duplicate exactly ignoring case after trimming. `state.people.some(p=>p.name.toLowerCase()===name.toLowerCase())`. Message includes `“${name}” is already on the trip.` Empty "Enter a name before adding someone." Inline visible.
Perhaps test expects general data-testid form-error while shown one only. Both forms can have errors simultaneously? Clear other error when one submitted to avoid multiple? Tests might count 1. It's good to clear both on submit? If invalid person and existing expense error, multiple but normal. Could define `showError(type...)` hides other form error first, ensuring one at time. But UX fine. Simpler functions separate; initial hidden. Automated likely uses locator text. No issue. Better one active at a time to avoid test strict selectors after sequences. `clearErrors()` both on any submission and input? On add person clear expense error? Could not needed. Use each clear own. Tests typically fresh page. But when testing duplicate after empty error same p updates.
`data-testid` value set property `el.setAttribute('data-testid','form-error')`. On hidden remove attribute. If CSS class form-error.
Accessible error linked via static id even hidden okay. fieldset aria-describedby expense-error? add form all? use `aria-describedby`.
LocalStorage state:
```
function blankState(){return {people:[],expenses:[]};}
function loadState() {
 try {
 const parsed=JSON.parse(localStorage.getItem(KEY));
 if (!... ) return ...
 const people = parsed.people.filter valid... map id string etc unique names
 const ids...
 expenses = parsed.expenses.filter ... amountCents positive integer payer valid split at least one ...
 return ...
 } catch {return...}
}
```
Could keep straightforward. id generation `crypto.randomUUID` perhaps available; fallback `Date.now().toString(36)+...`. Since file can run browser. Use `globalThis.crypto?.randomUUID?.() || ...`.
No dates needed? Each expense display perhaps "Just now" not after reload. Use createdAt and format date with Intl? Money only format requirement. Display date perhaps adds complexity. Use `new Date(createdAt).toLocaleDateString('en-CA',{month:'short',day:'numeric'})`, useful. If no date invalid. Newest first unshift. QA might read expense text expects split names. Good.
Data payer referencing missing person after load excluded.
Name initials: `Array.from(name.trim())[0].toUpperCase()`, perhaps names with spaces get first characters first two words. helper:

```
return name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
```
Text via DOM APIs to avoid injection. Never innerHTML with user input. I can use `innerHTML` for static templates but user values with textContent. Build DOM with helper `el(tag,class,text)`. Render via replaceChildren. This is verbose but safe. Can use template static and query text, safe. For people item create DOM. Should complete code not insane ~800 lines perhaps okay.

Rendering:
`renderAll({preserveForm=true})` initial:
- `renderPeople()`
- `renderPayerAndSplits()` preserving flags
- `renderExpenses()`
- `renderSummary()`
- `renderStats()`
Calls on person add; expense add after reset can `resetExpenseForm` separately.
Better:
initial `renderPeople(); renderExpensePeople(false); renderExpenses(); renderDerived();`
On person add:
 `renderPeople(); syncExpensePeople({selectNew:true}); renderDerived(); updateStats()`
On expense add:
 renderExpenses; renderDerived; updateStats; reset inputs and set checkboxes all checked. Payer preserve or first? "everyone selected by default", payer default first. Set desc amount blank; payer value first person's id? Option value name. `payerSelect.value=state.people[0].name`. If previous payer still, after adding expense could preserve payer convenient. Default initial first. Reset select all. Focus desc. No renderExpensePeople needed.
On delete same.
`renderPeople` empty and list.
`syncExpensePeople`:
 capture `previousPayer = payer.value`, existing selected map by value; `hadOptions = payer.options.length...`.
 payer replaceChildren. If people no: option value "" text "Add a person first", disable true. Else placeholder? Requirement who paid one person. Default first. Options each person value name text name. `payer.disabled=false`; if previous payer matches keep else first value.
 split container replace. For each person:
 label.split-option > input type checkbox value person.name checked:
  if existingInputs.has(name) use old checked; else true (new person default)
 input.id `split-${id}` but id may random safe; label wrapping no need for.
 span check-ui? Native simple.
 text name.
 if none append p split-empty.
 I need read old inputs before replace.
 On initial no people. after add first old none -> checked.
 After second first old state preserved, new checked. Good.
 After failed expense no sync.
 Add person with duplicate no sync.
State saves names case, IDs.
`renderStats`: total = expenses.reduce amount, `stat-total.textContent=money(total)`, counts. hero labels.
`getPerson(id)` helper.
`calculateBalances()` returns map id with paid/share/balance. Initialize all. For each expense payer exists paid += amount. ordered splits from expense.splitIds. I already store exact split ids order? Set ordered from state people at expense creation. n. For each index. Update share. Then balance. Return array people order.
Potential total if massive amount >safe but validate.
`renderBalances`: each `li.balance-row` data-testid balance, dataset person, cents. Avatar, details with name and `Paid X · Share Y`. amount group sign and caption.
Balance amount for positive `+${money}`; negative `−${money(abs)}` using Unicode minus; zero money. Text below perhaps "owed to them"/"they owe"/"all even". Screen readers perhaps signs plus captions. Include class.
Balance overall paid and share perhaps requirement just balance. Good.
`renderTransfers`: calculate from balances. Expenses nonzero but balance all zero -> everyone even. Empty before no people or no expenses. `settleSubtitle` text dynamic.
Transfer list data. Structure `li.transfer` data. left names with `.transfer-route` spans, arrow svg or Unicode →; amount. caption `pays`. Text content accessible e.g. `${from} pays ${to}` visible perhaps from and arrow and to with hidden "pays". Use `<span class=transfer-from>Ana</span><span class=transfer-arrow aria-hidden=true>→</span><span...>Ben</span><span class=sr-only>pays</span>` order weird sr. Simpler text `Ana pays Ben` with spans and arrow hidden. Visible design "Ana → Ben", separate small "pays" perhaps `<span class=transfer-word>pays</span>` between: Ana → Ben. Screen reader aria-label on li `${from} pays ${to}, ${money}` and contents aria-hidden true? But li with aria-label not reliably read if no role. Use text with `<span>Ana</span><span class=transfer-pays>pays</span><span>Ben</span>` no arrow? Could use route text "Ana" "pays" "Ben" and amount. Nice. Requirement who pays whom. Use visible "Ana pays Ben".
At bottom settle note `At most n−1 transfers` not need.
`renderDerived` calls both. `settleCount.textContent = transfers.length ? `${n} transfer...` : "No transfers";` perhaps badge.

Expenses list:
section header count `expense-count`.
Empty div based no people vs people no expenses: if no people "Your shared costs will appear here." else "No expenses yet" "Add the first cost above. I’ll keep the shares exact."
Each article includes top, desc, amount. Paid by and split list. Delete with small trash inline svg (no external). Event delegation.
Potential QA find delete expense by data test and click. Add event to button individually easiest.
Date `<time dateTime=...>`.
On remove, `state.expenses = state.expenses.filter`, save, render etc. Newest first maintained.
Could include confirm? no, immediate.
Local storage save in every action. `saveState` catches; save status text "Couldn’t save on this device" color? not needed but nice.
Person error is clear.
Amount error handling input type text no browser native.
No people and expense description blank error would say desc first not add person. Fine.
Validation splits read checked. Payer selected option name. Map by name exact; unique case. Use selected names then filter people. State person IDs. If one payer but not split valid allowed. Amount split only selected. Expense payer not necessarily in split, balance handles.
Total shares exact. Example 100 split 3, shares [34,33,33]. leftover assigned addition order independent of checkbox selection order. Good.
Settlement data-cents integers.
QA might reload and check checkboxes all selected default: after valid expense reset all. On reload `syncExpensePeople` no old inputs so all selected. Good.
localStorage saved as JSON.

Could add sample? no, empty.

Fonts only external link. CSS details need ensure contrasts:
- muted #5C6870 on white ratio? #5C6870 luminance ~.14, contrast ~5.6.
- on background #F5F4EF ~5.2.
- navy hero muted #C7D2D8 contrast high.
- signal button #C2462B white ~5.0.
- positive #146148 on white ~7.
- negative #9C3624 white ~7.
- placeholder #68757C ratio 4.5? placeholder text WCAG perhaps #657179.
- step badge signal light dark.
- disabled perhaps #738? fine.
- dark card settle muted #CDD8DE.
- focus outline signal on navy perhaps contrast? signal vs navy ~2.1 not 3 perhaps outline #F4B39F on dark? Global outline 3 #C2462B against offwhite okay >3? signal vs white 4.9. On navy signal contrast perhaps 2? For settle no interactive. button focus outline #172? use `outline:3px solid #C2462B` and box-shadow white? focus visible regardless.
Delete focus signal.
Links none.

Layout:
```
<body>
<main data-testid=app class=app-shell>
<header...>
...
</header>
<section class=hero aria-labelledby...>
...
</section>
<div class=workspace>
<div class=ledger-column>
<section ...>
...
</section>
...
</div>
<aside class=summary-column aria-label="Trip summary"> ...
</aside>
</div>
<footer...>
</main>
</body>
```
main wraps all app. aside inside main.
Perhaps h1 "A fair split, down to the last cent." That's specific. Subtext. Brand tagline hero no marketing heavy. Use `h1>Keep the trip<br><em>on an even keel.</em>` em serif accent? Whole Fraunces. Could make h1 "Shared costs, settled fairly." Quiet. Strong product designer: "Your trip, on an even keel." Small calm. No gradient? Use subtle radial background and wave line svg decorative. Hero stats. Fine.

Icons inline repeated with SVG. I can use CSS simple numbered markers. No need huge.

Accessibility landmark section headings, fieldset. Form error role alert. Buttons aria. `autocomplete=off` name? person name `autocomplete=off`, desc. amount `spellcheck=false`.
`aria-label` main not needed.
Stats `<dl>`.
Person list `<ol aria-label="People on the trip">`.
Balances `<ul>`.
Settle transfers `<ol>`? order not meaningful use ul.
All dynamic count `aria-live=polite` perhaps.
Focus after render person: since only people list render no focus disruption (name input remains), reset then focus.
Add expense reset, render list, focus desc. User keyboard clicking add then jumps desc good.
Delete focus: after button clicked capture all expense ids index; after render focus next delete or add expense. Implementation:
```
const remaining = ...
render...
const buttons = expensesList.querySelectorAll...
(buttons[Math.min(index,buttons.length-1)] || addExpenseButton).focus()
```
Nice.

`showError` using hidden:
```
function setError(el,message) {
 el.textContent=message;
 el.hidden=!message;
 if(message) el.dataset.testid... else remove...
}
```
When hidden text perhaps blank.
On input clear person error and aria invalid. Expense clear all aria invalid on any input. But if invalid expense and user modifies only split, clears message okay.
Error priorities mark fields:
 desc missing sets aria-invalid desc.
 amount invalid sets amount.
 payer perhaps select.
 split zero set fieldset aria-invalid? fieldset supports. Set split container class? `splitFieldset.setAttribute('aria-invalid','true')`.
Clear all.
Expense form error `<p id=expense-error class=form-error hidden role=alert></p>` add button after error? Inline message before action. `aria-describedby` on desc includes hint? desc error. Amount error. All same id.
People input described person-error.
Payer option value name as required.
Check boxes in container exact one per person, no extra input.
Data cents as signed balance: `String(balance.balance)` negative naturally, positive no plus (signed integer includes positive digits acceptable). Transfer positive.
Delete expenses update total.
No person remove so all fine.

LocalStorage data import no user interface. validate:
```
function loadState(){
 const fallback={people:[],expenses:[]};
 try {
 const raw=localStorage.getItem; if(!raw) return fallback
 const value=JSON.parse(raw)
 if(!Array.isArray...)...
 const seen = new Set
 value.people.forEach... name trim, id string or uid; ensure id unique
 ...
 const splitIds = [...new Set(exp.splitIds)].filter(idset)
 if valid...
 amountCents integer >0
 description string trim
 createdAt finite ...
 result.expenses.push({...})
 return
 } catch return fallback
}
```
If payerId from previous versions? no.
Keep expense order as saved (newest). IDs duplicates regenerate perhaps.
No local storage saving initial blank to avoid? no.
Cross tab no need.
`window` script at end DOM loaded.
Safe money formatter could format cents/100 up to max. okay.
Current year not needed.
`dateFormatter` potential invalid fallback ''. Expense display not essential.
Save status initially `Saved on this device` though if empty no save yet. "Saves automatically on this device" static better honest. After save "Saved on this device". Use span.
Footer lock icon.

CSS split options:
```
.split-options {display:grid; gap:8px; margin-top:10px}
.split-option {display:flex; align-items:center; gap:10px; border:1px solid; padding:10px 12px; border-radius:10px; cursor:pointer; background:#FBFBF8;}
.split-option:has(input:checked) {border-color:#8DA0AB; background:#F1F5F6;}
.split-option input {width:18px;height:18px;accent-color:#1F3A4D; flex:none;margin:0}
.split-option:focus-within {outline...} 
```
Global focus outline on checkbox plus label perhaps double? `input:focus-visible` outline; label focus-within optional border no outline. Fine.
`:has` support modern but fallback labels still functional. Could avoid rely.
Buttons hover only @media hover.
Touch min height.
People chips `.person-index`.
Hero stats grid 3; mobile 3 still at 360 each ~90 fine; labels small. "People" etc.
Header badge CAD might overflow with brand? brand 160 + badge 140 + gap within 328 =300 okay. at max 380 hide badge detail? Use badge "CAD" only with text "Canadian dollars" perhaps at mobile hidden span. `<span class=currency-badge><span>CAD</span><span class=currency-long>Canadian dollars</span></span>` @max480 long display none.
Main padding 20 at 360 content320. hero padding24 content272. h1 clamp 2rem perhaps line. Works.
Cards padding 24 desktop 20 mobile.
Expense item delete top right may shrink description; grid `grid-template-columns:minmax(0,1fr) auto`; amount below desc. Could structure:
top flex desc+delete, amount line. At 360 long amount could. `.expense-top` flex wrap, `.expense-amount` font 1.25. Delete button text "Remove" 44 high. Header description with flex. Should have no horizontal.
Recent expense list max? no.
Summary transfer `display:grid;grid-template-columns:minmax(0,1fr) auto`.
Balance row similar amount text.
Totals stats no overflow with huge amounts `overflow-wrap:anywhere`, font clamp.

Would adding visually hidden text `CAD` satisfy. Fine.

I'll respond with only HTML. Should not explain.

I'll plan code exact.

HTML static:
- error p hidden no data-testid initially.
- peopleEmpty static rendered by JS.
- expensePayer select has label.
- split fieldset id and container.
- add-expense button perhaps span plus icon.
- expense form `novalidate` to custom and preserve.
- expense list section h3.
- balances etc.
- templates? no.

JS helper:
```
const $ = id => document.getElementById(id)
const nodes = {...}
const moneyFormatter...
function money(cents) { return moneyFormatter.format(cents /100)}
function make(tag,className,text){...}
function svg? use static innerHTML for icons? not needed dynamic delete text only.
```
Dynamic avatars.

renderPeople:
```
nodes.peopleList.replaceChildren();
nodes.peopleEmpty.hidden = state.people.length>0;
nodes.peopleList.hidden = state.people.length===0;
state.people.forEach((person,index)=>{
 const li=make('li','person-item');
 li.dataset.testid='person';
 // perhaps dataset.person = name optional
 ...
 nodes.peopleList.append(li)
});
nodes.peopleCount.textContent = `${...}`
```
Count badge in section header perhaps `id=people-count` with "0 people".
Expense count.
`syncExpensePeople` capture:
```
const priorChecks = new Map([...container.querySelectorAll('input[type=checkbox]')].map(input=>[input.value,input.checked]));
...
```
payer old before replace. If no people add option; value ""; selected. Disabled. else for person. if old name exists exact. Use `some`.
Split labels. Add hint count? `splitHint.textContent = people.length ? "Equal shares. Any leftover cents follow the order people were added." : ...` Static general plus empty. Container p may be fine no input.
I shouldn't overwrite selection of existing when render from initial? all true.
No render sync on expense addition needed.
`renderStats` total may overflow safe sum? amounts safe individually but sum could exceed safe; not realistic. Could cap input max `Number.isSafeInteger` and total safe? I can reject amount if > `Number.MAX_SAFE_INTEGER` but sum may. Fine.
`calculateBalances` map objects:
```
const byId = new Map(state.people.map(p=>[p.id,{person:p,paid:0,share:0,balance:0}]));
...
return [...byId.values()].map(entry=>({...entry,balance:entry.paid-entry.share}))
```
Expense split order:
```
const selected = state.people.filter(p=>expense.splitIds.includes(p.id));
if (!selected.length) return
...
```
Payer matching.
`buildTransfers(balances)` uses clones.
```
const order=new Map(...);
let debtors=...
let i=0,j=0;
while(i<...&&j<...){
 const debtor=..., creditor...
 const cents=Math.min(-debtor.balance, creditor.balance);
 if(cents>0) push...
 debtor.balance += cents;
 creditor.balance -= cents;
 if(debtor.balance===0)i++;
 if(creditor.balance===0)j++;
}
return
```
If names weird safe.
`renderDerived`:
```
const balances=calculate...
...
nodes.balanceList.hidden=!people
...
const transfers=...
nodes.transferList.hidden=transfers.length===0
nodes.settleEmpty.hidden=...
if transfers 0:
 title text people/expenses conditions
...
nodes.settleKicker.textContent = ...
```
Balances paid/share perhaps positive money. balance row data-cents. amount class.
Text positive: "owed to them", negative "they owe", zero "all even". Overall balance amount `+` etc. Accessible amount aria-label? visible enough.
`data-person` exact name.
Expenses:
```
nodes.expenseEmpty...
state.expenses.forEach(expense => {
 const payer=state.people.find...
 const splitNames=state.people.filter(...).map...
 const article...
 const top...
 const textWrap...
 desc h4? Section h3 Recent expenses then h4 valid. Article amount.
 metadata p `Paid by ` append strong payer
 split p `Split between ` + names.join(', ')
 bottom time and split count perhaps no.
 delete btn...
});
```
Date at top eyebrow.
Use `article.setAttribute('aria-labelledby', `expense-title-${expense.id}`)` IDs may UUID safe. Good.
Delete button includes `aria-label=Remove expense: description`.
Click handler closure. Focus logic. `removeExpense(expense.id)`.
Newest first state. Date perhaps `dateFormatter.format(new Date())`.
`renderExpenses` each time preserves user form fields.
`resetExpenseForm`:
```
desc.value=''; amount.value='';
if people payer.value=people[0].name (or preserve? default first)
all checked true
clearExpenseError()
```
Description focus.

Validation:
```
function parseAmount(value){
 const trimmed=value.trim();
 if(!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(trimmed)) return null;
 const [w,f='']=...
 const cents=Number(w||'0')*100+Number(f.padEnd(2,'0')||0);
 if(!Number.isSafeInteger(cents)||cents<=0)return null;
 return cents;
}
```
Different required vs invalid message:
- desc empty "Add a description so everyone knows what this cost was."
- amount empty "Enter the amount paid."
- invalid or <=0 "Enter an amount greater than $0, using no more than 2 decimal places."
- people 0 "Add at least one person before logging an expense."
- payer missing "Choose who paid for this expense."
- split 0 "Select at least one person to split this expense between."
Description typed whitespace gets rejection, keep typed.
On success use trimmed description. Amount input user value cleared.
Person input trim accepted and shows canonical trimmed. Duplicate message.
Add expense get payer by `p.name===payerSelect.value`. selected people from checked values:
```
const selectedNames=new Set(...);
const selected=state.people.filter(p=>selectedNames.has(p.name));
```
If checkbox manipulated unknown names ignore. payer must exist.
`splitIds=selected.map`.
`createdAt=Date.now()`.
`id=createId`.
`state.expenses.unshift`.
save, render etc.
`clearExpenseError` on form input event:
```
nodes.expenseForm.addEventListener('input', clear)
nodes.expenseForm.addEventListener('change', clear)
```
This fires each typed and clears. Good.
`showExpenseError(message,field)` sets `clearExpenseError()` first; then error, field aria-invalid. clear function hides p and removes attributes on fields. If no people splitFieldset perhaps.
`clearPersonError`.
Submission calls `event.preventDefault`.
Global error data-testid: set when visible.
When person form submits clearExpenseError? Perhaps not. Could `clearPersonError` only. Fine.
Save status:
```
function saveState(){
 try {localStorage.setItem...;nodes.saveStatus.textContent='Saved on this device';}
 catch {nodes.saveStatus.textContent='Couldn’t save on this device';}
}
```
On initial load if parse fail save status "Saves automatically on this device" static. No need.

Input enter works. Person button inside form. Expense Enter on checkbox? normal.

Could add person by name containing `<script>` safe textContent. duplicate case with accents only ignoring case no canonical normalization required. Trimming JS removes whitespace ends. Names uniqueness exactly lower case.
Balances using people even without expenses all zero. Settle empty says "Log an expense and I’ll work out the simplest way to settle." If expenses and all zero "Everyone is even. No transfers needed."
Hero stats total includes all expenses even if no people? impossible valid.
Empty expense form split note no people.

CSS use hidden selectors.

Check WCAG text small all labels. Primary button #fff. Signal on light pale for step. `.text-button` delete #913620 contrast. Hover background.
Hero total stats color white. CAD badge navy border #CBD5D5.
`outline-offset:3px`.
No horizontal: `.app-shell{width:min(1180px,calc(100% - 40px));margin...}` at 360 width320. At max480 width calc(100%-28px)=332. body overflow-x? Requirement no horizontal; don't hide problems, but `overflow-x:hidden` not necessary. `min-width:0` grids.
Long names could force select width? select width 100 min-width0. Grid fields minmax0.
Button no long user content except delete aria only. transfer amount can wrap perhaps white-space nowrap but long large amount width perhaps 130, route rest wraps. Good.
Balance amount max.
People avatar initial, names wrap.
Use word-break.

Responsive:
```
.workspace{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,.85fr);gap:24px;align-items:start}
@media(max-width:900px){grid-template-columns:1fr; .summary-column{position:static;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}}
@media(max-width:640){.summary-column{grid-template-columns:1fr} ...}
```
At width 901 with app ~861, columns min right 300 + left perhaps537 gap okay. At 360 single. Hero title/stats.
People form row at mobile.
Summary column sticky desktop `.summary-column{position:sticky;top:20px}` but at 900 override.
Expenses form grid `form-grid` two columns; description full. On max560 one. `field-full`.
Payer default first and required. Amount wrapper input with padding-left 28.
`legend` visible. Fieldset reset min-inline-size 0.
No external icons.

Potential user asks "Build small web app" and HTML only. Good.

I'll now compose carefully. Could be around 1000 lines but desired manageable 700. Should test mentally.

Example:
People Ana, Ben, Cal.
Expense 10 paid Ana split all: amount1000 base333 rem1 shares [334,333,333].
Balances Ana 1000-334=666, Ben=-333 Cal=-333. transfers sorted debtors Ben/Cal tie addition; creditor Ana. Ben->Ana333, Cal->Ana333 n-1=2. correct.
Example one creditor 2 debtors etc.
Example balances [500,-200,-300] transfers 2.
At most n-1.

If expense split one and payer one same all zero settle "Everyone even".
Newest list unshift.
localStorage key.
Money formatter exactly construction.
`data-cents` on balances signed integer positive no +; okay.

Visible inline errors p with red left border perhaps. Use `role=alert`. While hidden no testid, while shown yes.
On duplicate name with same error p already visible `role alert` text updates.
All inputs visible labels: person, desc, amount, payer, checkboxes. Buttons not inputs. `select` label.
Autocomplete labels.
Checkboxes every default selected after person add. Existing user selections preserved when adding new person; default requirement everyone selected by default at initial. good.
Rejected expense keep values; error function doesn't render. Good.
Rejected person keeps typed? requirement only rejected expense keep; person also keep.
Clear error on input but no changes.
Date newest time.
Use `button type=submit` data-testid.

No reset trip feature, no way clear storage but not required.
Do expenses persist selection? saved yes.

One concern `input id=split-${person.id}` not needed wrap. no IDs.
`renderPayerAndSplits` replaces payer options when person add. Browser select prior name. Expense desc/amount untouched. good.

One concern `localStorage` load with blank but static payer no options until script; script end immediate. fine.

ARIA `role=status` save status.
Icon logo `<svg viewBox...>` visual. Google fonts href query escaped `&amp;` correct HTML.

Use amount input `autocapitalize=off`.
Currency stat dl dt dd proper.
Hero p max width.
Footer small.

I'll write response.