I need craft complete self contained HTML only. Should deeply reason functionality QA likely automated tests. Should design polished responsive accessibility. Make sure all requirements exact hooks. Should localStorage, integer cents, deterministic settle algorithm at most n-1. People unique case-insensitive trimmed, reject messages. Expenses form preserving typed invalid, everyone selected default. Payer select values names, checkbox values names. Newest first, delete. Balances data attributes exact signed integer. Settle transfers. Currency Intl en-CA CAD. Google Fonts external only stylesheets. No external scripts.

Kimi will deliver the file. I should architect robust app. Should consider tests behavior assumptions: likely use playwright selectors and fill/click. Inputs visible labels. Error testid while shown any. Should not render error element unless shown? Could have role alert data-testid form-error on message while shown. Perhaps separate people and expense errors each? "Any inline validation message, while shown" each data-testid. Could one shared? Best separate p hidden toggled, data-testid when visible? If hidden with attr exists tests may select visible? Usually locator. Could dynamically create message only when shown to avoid multiple? Two forms can potentially both errors but actions sequential. Use `<p class="form-error" data-testid="form-error" ... hidden>` and text. Hidden attributes. Tests may expect `page.getByTestId('form-error')` visible after invalid. Good. But if one hidden plus other visible strict locator issues if tests count? User may query all. Better have a single error message region? Inline needs near relevant form. Could have two and remove data-testid when hidden, set when shown; hidden p remains no hook. Or dynamic. Simpler render errors via function setting `hidden` and `data-testid`; when hidden remove attribute. Both forms can't usually errors simultaneously? I can clear other error on input? Not necessary. Each form gets own message, if previous remains visible and next invalid then two testids. Could clear all errors on any submit to avoid. I can maintain error elements without data-testid hidden. Good.

Should consider input types amount: text input inputmode decimal pattern? Requirement at most 2 decimals. Use type=text to keep invalid typed e.g. "1.234", browser won't sanitize. `data-testid expense-amount`, label. Could type=number step=0.01 min=0.01 but Playwright fill invalid string fails maybe tests fill "12.345" works? number accepts but validity. Text robust regex. Trim description required. Amount required >0 <=2 decimals. Accept formats? Could parse /^\d+(?:\.\d{1,2})?$/ maybe allow `.50`, `1.`, commas? "amount in Canadian dollars required greater than 0 at most 2 decimal places". Standard could accept `12.34`, `12`, maybe `.50`, disallow negatives, scientific, commas. Strong UX input inputmode decimal, regex `^(?:\d+|\d*\.\d{0,2})$` but `1.` accepted maybe 2 decimal places and valid? Usually input currency "12." intermediate; on submit could accept as 12. Should be strict but not too. I can normalize trim, regex `^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$` disallows trailing dot. That's okay. Leading zeros fine. Avoid cents overflow maybe Number safe. Requirement no max but need robust integer cents. Could enforce safe integer with clear message "Enter an amount smaller than..." though could violate expected valid huge? Realistic. Use parse to cents avoiding float: split dollars and fractional; `Number(dollars)*100 + Number(frac padded)`, ensure Number.isSafeInteger. Amount zero invalid. Strings whitespace trimmed. "1,234.50" maybe should I accept commas? Not specified. Usually no. I can explain format e.g. 42.50. Tests likely normal.

People list: each person data-testid person. Could include name and totals maybe list item. No remove person requirement, avoid to preserve data. Everyone list. Empty state. Add person appends order. Duplicate case-insensitive trim. Inline clear messages e.g. "Enter a name." / "Ana is already on the trip. Names must be unique." Keep typed on invalid. On success clear input. After adding update payer and split with default everyone selected. Nuance "everyone is selected by default" meaning when adding expense initial all people checked. When people added later, should new people selected? Could preserve current checkbox selection for user working? Since no expenses can be added without people; initial render no checkboxes. After adding each person, default all. I need carefully manage renderSplit so doesn't reset user unchecks on unrelated renders e.g. add expense. After expense success, reset form desc/amount, payer default maybe first, split everyone checked. On delete, balances etc no need rebuild form? render all may reconstruct split and reset selection undesirably but okay? Better preserve checkbox states during render and ensure newly added people default checked. Payer preserve selection if possible. Should not overcomplicate but tests: add person A, B; fill desc etc; uncheck B; add invalid amount then expect typed values and selections preserved. I can validate before any render, no reset on invalid. Good. Add valid triggers reset all checkboxes. Add person while user filling expense could re-render and preserve desc/amount naturally DOM, rebuild checkboxes preserve existing check states and check new person by default, payer preserve. Could design event renders.

State shape `{people: [{id,name,added?}], expenses: [{id, description, amountCents, payerId, splitIds, createdAt?}]}`. QA option values person's name, checkboxes value name. Could simply state people array names and expenses payer name split names. Names unique immutable, no remove people. Easy. Persist names and expense fields with names. ID via crypto random or Date+ counter. Should safe localStorage load validation. Automated test fresh context. I can use array of people `{id,name}` and expenses references IDs. If persisted old weird, sanitize. Simpler names as strings and expense `{id, description, amountCents, payer, split}`. Unique names no rename, so safe. Payer select option value name. Balance compute matching names. Data attrs escape with DOM APIs not innerHTML interpolation ideally build elements. I can use DOM createElement helper to avoid XSS from user desc/name. Design static markup and render lists using DOM. Can use template + textContent.

State persisted key `even-keel.trip.v1`. Load JSON try/catch validate. Should protect invalid localStorage. Tests may pre-seed? likely reload. Keep state valid. Save on changes. Data order newest first via unshift or render reverse. State expenses chronological add push, list render `[...state.expenses].reverse()`. On reload preserves. Unique id function `Date.now().toString(36) + Math.random...`, fine.

Calculation:
- totals Map name => cents paid/share maybe balances start 0.
- each expense amount integer. selected split names. paid balance[payer] += amountCents. equal split:
`base = Math.floor(amountCents / split.length); remainder = amountCents % split.length;`
Selected people leftover in order added to trip: iterate state.people order, if split includes name and remainder count. Shares map per expense optionally compute at render. subtract `base + (index in selected ordered < rem ?1:0)`. Since `%` safe positive. I should use IDs/names. For each expense:
`const splitSet = new Set(expense.split); const ordered = state.people.filter(p=>splitSet.has(p.name));`
`ordered.forEach((person,index)=> balances[person.name] -= base + (index<rem?1:0))`.
Payer might be in split or not; balances work.
Sum balances should zero exactly. Could check but no need.

Expenses list description amount payer split names. If everyone selected show "Split between everyone (3 people)"? Requirement each with who split between. "everyone" alone might not list each? To be safe list actual names always, plus count. Example "Split between Ana, Ben, and Chen". If all maybe "Split between everyone: Ana, Ben, Chen". Tests may inspect text names. Use all names join. Newest first. Delete button `data-testid=delete-expense`, aria-label `Remove ${desc}` visible "Remove". On click remove by id, save render. Confirm? No, tests click and expect immediate; no confirm. Accessible button.

Balances each data-testid balance data-person name data-cents signed integer string. Should what element? row/card maybe each person's balance container includes name and money. Use `<li data-testid="balance" data-person=... data-cents=...>` containing person name, formatted amount, owed/owes/even label. Balance amount sign formatting: Intl currency of cents/100 yields `-$5.00` maybe en-CA outputs `-$5.00`. Positive `+$5.00` requirement money format example. Could use formatMoney(Math.abs) plus label "is owed $5.00" etc. Data-cents exact. Each balance visible. Positive means owed. UI e.g. amount `$12.00` and text "is owed" or "owes". Zero "All even". Perhaps positive `+${formatMoney}` for positive, negative `−${formatMoney(abs)}`? Currency function for negative gives `-$...`; use `formatSigned` not necessary. Requirement format money as Canadian dollars, use formatter everywhere. For balances, `formatMoney(balance)` for negative, positive formatter no +. Add label. `Intl.NumberFormat` sometimes CAD output `$1,234.50` in en-CA yes. Could instantiate exactly.

Settle up algorithm must at most one fewer than number nonzero. Standard greedy two pointers on sorted creditors/debtors yields <= n-1. Should deterministic, correct cents. Build nonzero list from people in add order? Greedy match most debt with most credit reduces transfers <=n-1. Any queue matching arbitrary also <= n-1? Matching one at a time zero at least one each transfer, <=n-1 if total zero. Yes. Use debtors sorted ascending balance and creditors descending maybe deterministic. Standard:
```
const creditors = Object entries filter >0 map {name, amount:bal}.sort((a,b)=>b.amount-a.amount || order)
const debtors = filter<0 map amount:-bal.sort desc
let i=0,j=0
while i<debtors.length && j<creditors.length:
 amount=Math.min(debtors[i].amount,creditors[j].amount)
 if amount>0 transfers push {from:debtors[i].name,to:creditors[j].name,cents:amount}
 subtract...
 if debt=0 i++; if credit=0 j++;
```
At most n-1 mathematically. Data-cents positive. Format amount. Visible "Ana pays Ben" amount. Empty states: before people show e.g. "Add your group to get started" and settle "Balances will appear..." etc. Requirements useful empty states before people or expenses. I can have sections:
Header brand mark maybe simple keel wave svg inline allowed. Main data-testid app. Intro title "Even Keel" with logo and subtitle "Trip expenses, settled fairly." Could avoid marketing. Use top bar inside main or header. Page full app. A trip header maybe "Your trip" with small status and local saved indicator. Tool itself.
Layout desktop: header top; grid with left column "People" and "Add an expense", right column summary balances and settle, expenses full width? Should design strong.
Could have:
- top masthead inside main with logo (custom simple svg wave and vertical line) brand Even Keel, tag "TRIP EXPENSES" maybe.
- Hero small "Keep the trip. Skip the maths." Too marketing; use plain "A clear view of who paid, and how to settle up." Calm.
- status pill "Saved on this device" dynamic "All changes saved".
- main workspace grid: left `section people` and `section expense-form`; right `section balances` and `section settle-up`. Below full `section expenses`.
Or dashboard 12 cols: left 5 forms, right 7 summary; expenses full width.
At 360 no horizontal. Card padding responsive 18; buttons full? Inputs no overflow; checkbox rows wrap. Expense items responsive with grid, delete always accessible.

Should style deliberate brand navy harbour #1F3A4D and signal #C2462B. Palette warm paper #F6F3ED, cream #FCFAF6, ink #1F3A4D, muted #5A6870 (AA on light), line #D9DED9, pale blue #E7EEF0, pale red #F8E9E4, success maybe #2D6654 but anchor. Use Signal for primary buttons; contrast white on #C2462B? Should calculate WCAG. #C2462B luminance approximate: r .537? I'll calculate: 194/255=.761 -> lin .539; 70=.275->.0616;43=.169->.0241. L=.2126*.539+.7152*.0616+.0722*.0241=.1146+.0440+.00174=.1603. White contrast 1.05/.2103=4.99 >4.5. Good white text AA. Hover darker #A83A23. Navy white high. Muted #5C6870 on #FCFAF6 likely ~5.5. Placeholder contrast requirement? Placeholder optional not label. Focus visible `outline:3px solid #C2462B; outline-offset:3px` but on red buttons focus red may low? Use `#0B6E8C`? Anchor palette use signal outline plus light stroke? `outline: 3px solid #C2462B; outline-offset: 3px;` on red background but outside card light okay. On navy background focus signal maybe contrast red/navy ~2? Focus indicator needs 3:1 against adjacent maybe use `#F2B84B` gold for global? Brand warm accent. Better `:focus-visible { outline: 3px solid #C2462B; outline-offset: 3px; }` on dark header links no controls. Buttons red on light outline navy? Use `button:focus-visible { outline-color:#1F3A4D; }` enough 3. Checkboxes native accent #C2462B and focus outline. All keyboard native forms.

Font Google: maybe "DM Sans" for UI and "Newsreader" for headings? Even Keel steady honest quietly confident. Choose "DM Sans" for body, "Lora" or "Source Serif 4" for display? Strong product design: headings in "Sora" maybe geometric game-ish. "Manrope" clean and "Fraunces" personality. Brand calm nautical craft, `DM Sans` + `Newsreader` serif. Newsreader italic? Even Keel wordmark sans maybe `Manrope` 750, headings `Newsreader` for large amounts? Tool trust. Choose Google Fonts stylesheet: `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`. Wordmark `Newsreader` 600 perhaps distinctive but not marketing. Headline "Who paid what, made clear." serif. UI DM Sans. Numbers use `font-variant-numeric: tabular-nums`.
Only Google font stylesheets external. Include preconnect? External resources allowed only Google Fonts stylesheets, preconnect not resource but fine; avoid. No svg external, inline svg logo okay.

Accessible labels visible. Person input label "Name" visible. Add person button. Expense desc label "What was it?" maybe requirement description; label "Description". Amount label "Amount (CAD)" with input prefix `$` decorative `aria-hidden`. Payer label "Who paid?" select. Split fieldset legend "Split between" visible. Checkboxes labels generated. Error `role=alert`, `aria-live=assertive`, `aria-describedby` connecting person input to hint/error? Every input visible label; checkbox label names. Remove buttons native. Expense list semantic ul. Section headings. Settle list.

Should maybe `aria-describedby` amount hint. Error ids dynamic? static `person-error`, `expense-error`; inputs `aria-describedby="person-error"` hidden okay. On error set `aria-invalid=true`, focus invalid field. Add person duplicate focus name. On success remove aria invalid. Expense errors focus first invalid based. If no people disable expense inputs? I can disable form until people? Useful empty state. Requirement "Add expense ... payer one person split one or more" no people impossible. Could disable entire expense form fieldset before people, show empty state "Add at least one person to log an expense." But QA may fill expense fields before people? They likely add. If disabled, expected. Better keep desc/amount enabled, payer empty disabled and split empty, button disabled? Tests might test invalid expense with no people and click add-expense; disabled would not show message, perhaps fail if they expect validation. Requirements reject invalid expense clear inline. I can leave all fields usable; select has placeholder "Add a person first" disabled option, split container empty state, add expense active. Clicking with no people yields error "Add at least one person before logging an expense." Focus person name maybe. Desc amount can type and kept. When people added, payer auto populated. That is robust. Add expense button not disabled. Select no people can be disabled? If disabled, no payer but active submit gives message. Could leave select enabled with one empty option "Choose a person" and no people "Add someone first". A `<select>` option empty. Split container contains text. On submit validation check description, amount, payer, split. Ensure tests likely:
- initial add-expense click => error description required. They may expect at least message only.
- add person etc.
- amount invalid -> desc valid, amount invalid, payer default selected, split all default => amount error.
- no split after uncheck all -> split error.
- payer default: "who paid (one person)" default first person sensible. On first person add select value first name. Default everyone checked.
Option `value` names. No placeholder once people exist. If preserving payer on render, good.
No need manual select "Select payer" because payer one person and default first reduces friction. If user wants select. Tests might assert options count = people, no placeholder, likely okay. Before people option value "". After people exactly one per person.
Split checkbox `value=name`, `name="split"` and data? Container hook. Default `checked=true`. Label each.
When add person duplicate do not re-render? no.
Success add person should rerender people, payer, split, balances, settle. Preserve form inputs naturally except form controls rebuilt. New person's checkbox selected default. Existing selection preserve. If split all default initially yes.

Error clear behavior: On input, clear corresponding error to not stale. Add `input` and `change` listeners to forms clear error. But if a person name error shown and typing clears message, fine. Expense input desc/amount, select/split event clears. Tests fill invalid then check immediate before input no issue.
Submit person:
- get raw `value`, `trim().replace?` Only trim ends, internal spaces preserved. Name empty reject. Unique `toLocaleLowerCase?` ignoring case use `.toLowerCase()` enough. Unicode case? `.toLocaleLowerCase()` can locale weird; use `.toLowerCase()`. Duplicate of ana Ana yes.
- maybe normalize whitespace? Names trimmed only, internal multiple spaces allowed.
- on valid state.people.push({id,name}); save. input.value=''; clear error; renderAll? preserve expense draft. focus input after add? Common accessible keyboard: focus stays button after click, could return input for rapid adding via form submit. On submit browser click, after add call `personInput.focus()` helpful. Tests unaffected.
- render split checked all? Preserve previous states. If a prior expense form draft has user unchecked someone and then adds person, preserve existing states and check new. Good.
- status live "Ana added" maybe app save status text. Not needed but nice. People count updates.

Submit expense:
- prevent default
- clear expense error and aria invalid all.
- no people? could check first and message.
- desc `.trim()`, required. Should saved description trimmed? requirement desc required, likely trim sensible. Preserve typed invalid. For valid store trimmed description.
- amount raw trim parse. If invalid set error. Message specific:
 empty: "Enter an amount."
 malformed: "Use a positive amount in dollars, with no more than 2 decimal places (for example, 42.50)."
 zero/negative: "Amount must be greater than $0.00."
 Could combine clear.
- payer = select.value; if not in people error "Choose who paid."
- checked values filter actual; if zero error "Choose at least one person to split this expense."
- `amountCents` integer.
- push state expense with createdAt perhaps sequence.
- save; reset only desc/amount, payer preserve? "everyone selected by default": after expense reset checkbox all. Payer perhaps select previous payer or first? Default payer first. Better form.reset would select first option; I can set desc/amount empty, payer selected first person, all checked. Error clear. Focus desc for next.
- renderAll should preserve split states currently all. Should ensure after reset call render. Implementation `renderExpenses`, `renderSummary`, `renderPeople`, and `renderExpenseControls`? If render controls uses preserve values. I can directly set.
- Status "Expense added".
- List newest first using expenses array push reverse.
- no navigation.

Delete:
- event listener each created button direct.
- state.expenses = filter.
- save renderExpenses and renderSummary (people controls unchanged). Error no effect.
- Focus management after remove: removing focused button loses focus. Accessibility can move focus to heading or next remove button. Could after render focus expenses heading with tabindex=-1? Focus visible maybe. But tests no. Good product: store index and focus next delete or section heading. I can set status text "Expense removed." and if expenses remains focus first delete? That could be surprising but okay. Not necessary requirement everything keyboard means button works; focus loss tolerable but better manage. Use `expensesHeading.focus({preventScroll:true})` with tabindex -1 after deletion, gives focus visible heading due global? I can set. But test clicking then maybe trying another via locator no issue. Focus heading visible outline potentially design okay. Could focus next button before? I'll implement status live only and after deletion `document.getElementById('expenses-title').focus({preventScroll:true})` perhaps test screenshots outline after click weird. Avoid.

Balance calculations and rendering:
`calculateBalances` returns object Map and per expense shares helper. I can compute for UI only. Balances section before people: empty state. Each balance list row with avatar initials? Personal decorative token. Could make attractive. Initials from first char uppercase, but names special. Avoid extra complexity. A small circle with initial generated text. Data attrs on li. Text:
```
<li class="balance-row is-positive" ...>
 <div class=balance-person><span class=avatar>A</span><span>Ana</span></div>
 <div class=balance-value><strong>$10.00</strong><span>is owed</span></div>
</li>
```
At 360 row flex, name wrap; amount no overflow. For negative value `<strong>−$10.00`? Use formatter.format(-10) returns `-$10.00`, readable. Screen reader `Ana owes $10.00`. Use text visible "owes" and amount absolute to avoid double negative ambiguity. Requirement balance total paid-share data attr exact, visible amount can abs. Positive class. For zero `$0.00` + "all even". Label "is owed" positive, "owes" negative. Tooltips? Add small footnote "Positive balances are owed money; negative balances owe." But UI labels make clear. Add summary totals maybe total trip spend at top of Expenses: `Total spent $... • N expenses`. This uses formatter.
Balance heading with small "Paid − share" caption.
Settle section perhaps navy background to stand out, colors white. Empty state:
- no people: "Add your group to see how to settle up."
- people but no expenses / all zero: icon check, "Everyone’s even." and "No transfers needed."
- balances nonzero: list transfers each white-ish line.
`data-testid=transfer` `<li>` with data attrs. Names in spans. Example `Ana` arrow icon `pays` `Ben`, money. At 360 wrap.
Tests may parse `.textContent` include names and amount.
At most n-1; use algorithm.
If tiny one-cent residue exact.

Expenses empty: before people maybe "No expenses yet. Add your group above, then log the first shared cost." Before expenses with people "Nothing logged yet. Add the first expense and I’ll work out the shares." Useful.
People empty: "No one’s on the trip yet. Add your first person to start splitting costs."
Could use icons inline simple SVG or CSS circles. Avoid emoji inconsistent. A little numbered step badges 01 etc.

Persistence:
On startup load before initial render. Use localStorage try catch. Data schema.
```
const STORAGE_KEY='even-keel-state-v1';
function loadState(){
 const fallback...
 try { const saved=JSON.parse(localStorage.getItem)
 if !... return
 const people=[]
 for each raw person if typeof name string trimmed and unique push {id: string or generated}
 expenses for each: desc nonempty, amountCents positive safe int, payer matches, split nonempty valid unique names -> ...
 } catch return
}
```
Should I trust saved state with names? no issue.
Simpler `people` array strings easier. I'll settle final state:
```
let state={people:[],expenses:[]}
person {id,name}
expense {id, description, amountCents, payerId, participantIds}
```
Payer select option values names; on submit map selected name to id. Split checkboxes names map. Render names via maps.
This robust if duplicate casing sanitized. Calculations map by id. QA data-person name. Stored IDs stable.
When generate ids while loading missing maybe random. `uid(prefix)` uses `crypto.randomUUID` if available, else. Local file crypto might exist. No external.
Loading:
- raw.people may be array of {id,name}; trim names; unique lower; create id unique. Use generated if duplicate id.
- raw.expenses validate amount integer >0, desc string trim nonempty, payer id existing; participantIds array filter existing unique. If state earlier used names? not needed.
Could support simple. Persist every mutation.
`saveState` try localStorage.setItem, status `Saved on this device` or `Couldn't save on this device` if security. Avoid error testid for storage (only inline form validation). Saving everything means normal environment.
Potential QA reload and check expense order/data. IDs stable.
Tests may inspect localStorage? no key specified.

UI save status text initial if no local storage "Saved on this device" although nothing saved. Fine "Saves on this device" static and dynamic "All changes saved".
On input drafts not saved? "Save everything in localStorage so page reload keeps the trip." Usually people and expenses, not form drafts. Could tests type then reload expecting draft? likely not; "trip" data. I save committed. No need draft. Could save drafts but complicates validation and defaults. Not necessary.

Use no innerHTML with user content. I can generate DOM via functions.
Helper:
```
function el(tag, className, text) { ...}
```
For icons static `innerHTML` okay but avoid.
Set `.replaceChildren(...)`.
Expense item:
```
<li class=expense-item data-testid=expense data-expense-id>
 <div class=expense-main>
  <div class=expense-topline>
    <h3>...</h3><p class=expense-amount>$..</p>
  </div>
  <dl class=expense-meta>
    <div><dt>Paid by</dt><dd>Ana</dd></div>
    <div class=expense-split-detail><dt>Split between</dt><dd>Ana, Ben</dd></div>
  </dl>
 </div>
 <button ...>Remove</button>
</li>
```
Maybe newest badge first "Latest". Not necessary. `h3` desc user long wraps anywhere. List container no horizontal scrolling `min-width:0`, `overflow-wrap:anywhere`.
Delete button signal text with small inline svg X? Visible "Remove". Class subtle button `button-secondary danger`, red contrast on light. data-testid exact.
Expenses header total summary. Could show count in badge. IDs.

People list item each data-testid person and `data-person=name` optional. Include number index? Avatar with initials. Name plus role "Trip member" maybe clutter. Show count "3 people". Could include total paid per person? Balances already. Keep list compact. Each row names.
No person removal required, don't add.
Set `aria-live=polite` on people list? Dynamic list re-render can be verbose. Use separate visually hidden/live status or top save. `#announcement` class sr-only aria-live=polite; update actions. Visible form errors role alert.

Layout HTML:
```
<!doctype html>
<html lang="en">
<head>...
<body>
<a class=skip-link href="#workspace">Skip to trip tool</a>
<main data-testid="app" class="app-shell">
<header class=app-header>
 <div class=brand>svg ... <div><span class=wordmark>Even Keel</span><span class=brand-tag>TRIP EXPENSE SPLITTER</span></div></div>
 <div class=save-state><span dot></span><span id=save-label>Saved on this device</span></div>
</header>
<section class=intro aria-labelledby=page-title>
 <p class=eyebrow>YOUR TRIP, IN BALANCE</p>
 <h1 id=page-title>Good trips end <em>even.</em></h1> (marketing-ish)
 <p>Add your group, log shared costs, and see the simplest way to settle up.</p>
</section>
<div id=workspace class=workspace>
 <div class=form-column>
  <section class="card people-card" aria-labelledby=people-title>
   header step etc
   <form id=person-form novalidate>
    label...
    <div class=input-action> input button...
    <p error hidden>
   </form>
   <div id=people-empty...>
   <ul id=people-list...>
  </section>
  <section class=card ...>
    <form id=expense-form novalidate>
...
```
Main heading not marketing: "Share the cost, not the awkwardness." That's tagline marketing. Scope tool itself, but a small clear intro okay. Strong product: "Your trip, at a glance." then "Add costs as you go. When it’s time, settle up with as few transfers as possible." Plain calm. Even Keel principle "Owing money between friends is normal, not a problem." Could include note under settle "Owing each other is normal. These transfers get everyone back to even." Nice brand principle but not overdo.
Header could include title h1 "Even Keel" and no separate huge hero? Design deliberate. Perhaps layout:
Masthead brand and local save. Hero `h1>One trip. One clear balance.</h1>` might be marketing. Better `h1>Trip expenses</h1>` with text "Log what you shared. See who owes what. Settle up when you’re ready." Simple.
Visual anchor left vertical signal bar? Logo: rounded navy square with three horizontal wave strokes and vertical center? Use inline SVG 42x42. Navy rounded square, lines cream, small red circle? Brand "Even Keel": a horizontal line and hull curve. SVG:
```
<svg viewBox="0 0 48 48" ...>
<rect x=1 y=1 width=46 height=46 rx=14 fill=#1F3A4D>
<path d="M12 22h24M15 27c2 5 6 7 9 7s7-2 9-7" stroke=#FCFAF6 ...>
<path d="M24 13v9" stroke=#C2462B...>
<path d="M11 38h26" ...?>
</svg>
```
Could just design CSS mark with svg.

Intro right summary maybe total stats `Total logged $...`? I already have total. A small trip state label "CAD · Canadian dollars" in hero badge. Good specificity. Header save and currency chip.

Workspace columns: `.setup-column` (people & add expense) and `.overview-column` (balances & settle). At desktop >1000 grid 1.05fr .95fr? Add expense bigger. Expenses full bottom. Cards border 1px, radius 20, box shadow subtle. Body warm background with subtle radial gradient allowed but no external. Header maybe navy top line 6px. App max 1200.
At 360: padding 14; intro h1 34; card padding 18; person input-action flex column? Use grid `grid-template-columns:minmax(0,1fr) auto`, at max430 make button full width below? At 360 card inner 292, input 160 button 100 fits maybe. Better button `Add` not "Add person" but hook and visible label context. At mobile button can be 100px, input rest. `min-width:0`. For 360 card p18 and gap8 inner 296? body pad 14 =>332 card p18 =>296, input 184 +104 works. Fine. Expense amount and payer two columns desktop within form? Form card width 550. Use `.field-row` grid 1fr 1fr; at 480 single. At 360 full. Split checkbox grid 2 columns at desktop, at very small one? Names can wrap. `grid-template-columns:repeat(2,minmax(0,1fr))`; at max400 one? 360 inner296 each142, label long names wraps. Could still. Better auto-fit minmax(140px,1fr) yields two if >=292 with gap. At 360 inner292 exactly two 141, okay. Use one column under 380? no horizontal anyway. Labels `display:flex; align-items:flex-start`, input flex-shrink0, text overflow-wrap anywhere. Cursor pointer, background, border, checked styling via `:has(input:checked)` supported modern but can use input accent only. `:has` now broadly available. For progressive use `.split-option:has(input:checked){background:#EAF0F1;border-color:#9AAEB7}`. Native checkbox 18x18. All checked by default.
Form error styles signal dark? #A9321D on #FCECE7 contrast likely >4.5. Border-left. `[hidden]{display:none!important}`.
Global `box-sizing`.
No horizontal scroll anywhere: body `overflow-x:hidden` not fix underlying but ensure min widths. `min-width:0` on grid children. Use amount input width 100%. Currency prefix wrapper `.money-input` relative; input padding-left 30; span absolute. Buttons no fixed giant.
Focus visible outline and skip link.
Use `prefers-reduced-motion` for transitions (minimal).

Settle card navy: `.settle-card {background:var(--harbour);color:#fff;border...}` headings white; muted #D5E0E4 contrast good; transfers background rgba white .07 border. Transfer amount `#F8C8B9`? Should have AA on navy. Signal background not text due contrast on navy low. Use warm light `#F4B5A4`. Amount white maybe. Transfer avatar small. Signal button in card? none. Empty icon line light.
Balance rows positive amount maybe green #23624F on light contrast; use navy only to avoid traffic colors. Label positive "is owed" pill pale teal #E1EEE9 text #245A4A contrast. Negative "owes" pale red #F8E8E3 text #983821. Zero gray. Requirement anchor colors. Amount same navy. Negative amount could text #9E3722. All AA.
Settle list generated. Each li data-from to etc. `from` and `to` strong.
Expenses section full card after grid. Header has total `id=trip-total`. List white. If card itself background, expenses items alternate warm. Newest first. Date not required and potentially clutter. Could display sequence "Expense 3" no. Description and amount enough.
Footer plain "Even Keel · Shares are calculated in cents, so nothing gets lost to rounding." Calm trust. Could include "Your trip stays in this browser." localStorage. Fine.

Potential tests:
- Query people count after adding, each `.textContent` name. yes.
- add duplicate " ana " then error visible. person input keeps raw? On invalid no clearing. yes.
- empty name error. yes.
- add expense amount "10.005" rejected, keep desc amount. yes no render before validation.
- amount "0" rejected. regex valid then zero message.
- amount "-5" rejected.
- amount "1.234" rejected.
- amount "abc" rejected.
- required desc `" "` rejected.
- no participants after unchecking all error and input retained. yes.
- new expenses newest first: state push and reverse. yes.
- remove correct expense: button dataset id. yes.
- share rounding: $10 split 3 => base333 rem1, first selected by trip order gets334. Payer maybe first. Balances:
paid 1000 payer A, shares A334 B333 C333, bal A666 B-333 C-333. data-cents exact. yes.
If payer not participant, paid full and no own share. correct.
- Everyone selected default when people added and after expense. yes.
- Split leftover order added not checkbox DOM? DOM people order, state order. yes.
- balances each data-person exact original case and data-cents signed string using String negative.
- settling transfers <= nonzero-1 and sum zero. greedy.
- Currency output exact Intl. Use same `money.format(cents/100)`. en-CA Node browser outputs `$1,234.50`. `CAD` may output `$` yes.
- localStorage reload: options and checkboxes restored; default all after render. yes.
- Accessible labels: input `id` and label for. checkboxes label wrap. select label. Buttons. Errors role alert.
- no horizontal at 360. Should header flex wrap. Main width calc. No external JS.

Subtle QA issue: form error hook "Any inline validation message, while shown | data-testid=form-error". If I use hidden p and add hook only when shown, good. On form input clear removes hook. Errors in two forms could both shown; tests strict maybe clear other on submit. Implement `showError(formType...)` first `clearError('person'); clearError('expense')`? If user gets person error then expense error, clear person. This ensures one at most. But clearing on `showError` calls maybe aria. `clearAllErrors()` before any submit. On input clear own only. At most could still two if person error shown then interacting expense field only clears expense (already none) and person stays, then submit expense clearAll at start. Good. If add person error while expense error existing, submit person clearAll. one. Nice.
Hidden error p no data-testid initial. `showError` sets `data-testid`, hidden=false; `clearError` hidden=true, text='', removeAttribute. Requirement any inline validation while shown exactly. Good.

Focus on invalid:
- empty person -> input focus.
- duplicate -> input focus/select? select text helpful but tests may not care. Avoid select to keep typed.
- expense no people -> person input focus? Error belongs expense, focus desc maybe? I can focus person input but error near expense far, not ideal. Focus add expense? Better focus desc if empty first, then amount, payer, split. If no people check after desc/amount? Validation order requirements no specific. I can validate desc then amount then people/payer. If all blank and no people error description. Clear.
- When split none, focus first checkbox? none checked but people exists; focus first.
- Use `setCustomValidity`? no novalidate and custom error only. Set aria-invalid on specific. Checkboxes container `aria-invalid` maybe not standard but okay. Set all false on clear.
- Add error describedby input includes error always. Split fieldset aria-describedby expense-error? All fields same error id can be described. Fine.
- Visible hint for amount "Use dollars and cents, for example 42.50." maybe label plus. Requirement no horizontal. I can include `.field-hint` small. Desc no hint.
- Person error duplicate wording uses name via textContent not HTML.

Expense controls render:
```
function renderExpenseControls({resetSplit=false}={}){
 const previousPayer = payerSelect.value;
 const checked = new Set([...split checked].map...)
 const hadOptions = ...
 payerSelect.replaceChildren
 if no people add option...
 else for each person ...
 const payerStill = people.some(name===previousPayer)
 payerSelect.value = payerStill ? previousPayer : people[0].name
 splitContainer.replaceChildren
 if no people p class control-empty...
 else people forEach:
 checkbox.value=name; checkbox.checked = resetSplit ? true : (knownBefore.has(name) ? checked.has(name) : true)
 ...
}
```
Initial knownBefore empty means all true. After add person existing checked preserved, new true. After successful expense want all checked. call `renderExpenseControls(true)` after reset? It captures previousPayer, want default first; set payerSelect.value='' before? define parameter `reset=false`, if reset choose first and all true. On general `renderAll({resetExpense=false})`.
At load payer select initial value '' -> choose first all check. Good.
On adding person if no previous payer and people exist -> first. If previous payer selected remains. After successful:
```
descInput.value=''; amountInput.value='';
renderPeople(); renderExpenseControls({reset:true}); render...
```
No need renderPeople for expense.
When deleting no controls rerender.
When adding person:
```
renderPeople();
renderExpenseControls();
renderBalancesAndSettle();
renderExpenses? total unchanged but expense empty text changes if first person from none: empty message should change, so renderExpenses.
```
Could `renderAll()` with preserve draft. It rebuilds people, controls, balances, expenses. Desc amount unaffected. Good. On successful expense set a flag `resetExpenseControls=true`. renderAll resets all including controls. Input desc amount set before/after. Focus desc.
On delete renderAll() would rebuild checkboxes but preserve states, payer. Fine though could remove focus; okay. Use renderAll everywhere simpler.
Potential event listeners on split checkboxes lost when re-render. Use event delegation on container `change` clear expense error. Good. Payer select static; options rebuilt no listeners lost. Expense list deletion event delegation static. People list static.
`renderAll({resetExpenseControls=false}={})`.
`renderExpenseControls` inspect existing inputs before replace; when reset ignore.
`renderPeople`: people count and list.
`renderBalances`: use computed map.
`renderSettlements`: use balances.
`renderExpenses`: compute total `reduce`, if no safe? safe each, sum may exceed safe across many but realistic. Could use amount sum and formatter. `Number.isSafeInteger` total? If huge clamp? no.
`renderAll` updates count plural.
State persisted after every addition/delete. On successful initial state from localStorage no save needed.
Storage load IDs:
```
function makeId() { return ...}
function loadState() {
 let data...
 const usedIds...
 const personIdByOldId ...
 ...
}
```
If tests only normal no issue. I can simplify validation enough not enormous.
```
const candidate=JSON.parse...
if (!Array.isArray(candidate.people)||!Array.isArray(...)) return fallback
for person of ... if object...
...
```
Expenses IDs participantIds. Ensure participants one+.
If an old saved expense references payer not in people skip. Description trimmed but original. amountCents safe.
No schema version required but add `version:1`.
`saveState` JSON.stringify({version:1,people:...,expenses:...})`.
Save status if error: text "Couldn’t save in this browser" color maybe signal. `save-state` class is-warning. Normal.
No local storage event cross tabs needed.
Could handle `localStorage` unavailable in sandbox by try/catch and app works.

Settle algorithm deterministic sort:
```
const order = new Map(people ids index)
const creditors = people filter bal>0 map sort((a,b)=>b.amount-a.amount || order...)
const debtors = ... sort desc amount
...
```
At most n-1. If due to bug remaining nonzero but loop stops? total zero exact. No rounding.
Data cents amount as `String(amount)`.
No transfer when amount 0.
UI "1 transfer" count maybe `settle-count`. Header badge. If everyone even show zero? empty state.
Settle help text under list: "These transfers clear every balance. Pay each other directly—Even Keel doesn’t move money." Scope no payment. Good but maybe too much. "Owing money between friends is normal. These transfers simply get everyone back to even." Include.
For transfer direction ensure debtors from owes negative to creditors positive. Yes.
Example A bal+666, B,C -333. debtors B,C sorted tie order B,C, creditor A; transfers B->A333, C->A333 2 = n3-1. Good.
Case A +500 B+500 C-1000: debt C, cred A,B; C->A500, C->B500 2. Good.
Case A+300 B-100 C-200 => B->A100 C->A200 2.
Case debt/credit equal zero both same transfer decrements both, <=n-1.

People balances list includes zero even before expenses for each person. Requirement show each person's balance. Before expenses, showing all zeros plus settle "Everyone's even" is good. Useful empty states before expenses. Balances not empty if people exists no expenses, all zero. Fine.
No people balances empty state.
Total paid/share not explicitly per person totals, only balance needed. Could include small subtext under name "Paid $x · Share $y" helpful and demonstrates. Requirement balance total paid minus share. Add visible `Paid $20.00 · Share $10.00` perhaps makes card tall but useful. I can compute paid and shares separately and return stats. `calculateBalances` currently map. Return `stats` Map id `{paid,share,balance}`. Each balance row data-cents balance. Name line and meta "Paid $... · Share $...". On mobile small. Strong app detail. This reinforces trust. At right amount label.
Potential test expects balance data-cents on specific element containing only amount? It says each person's balance `data-testid=balance` plus attrs; container okay. They may locator(`[data-testid=balance][data-person="Ana"]`).getAttribute data-cents. fine.
Text content may include negative absolute; tests likely use attrs.
Stats total safe integer.

Expenses list splitting actual names and payer. Use `<dd>` join `', '`. For all selected, prepend "Everyone — " maybe tests split text? Use explicit:
`splitText = participantNames.length === people.length ? 'Everyone: ' + names.join(', ') : names.join(', ');`
Then all names visible. Label "Split between". Good. If people count 1, "Everyone: Ana". Fine.
Could add each share amounts? Not required. Don't need.
Newest first list uses reverse without mutating original.

People name duplicates ignoring case after trimming. If stored name `ß` vs `SS` JS lowercase not full case folding but ignoring case common. Tests ana. Good.
Names with `<script>` displayed safely textContent. Attributes via setAttribute safe. CSS no innerHTML.
IDs labels for checkbox using person.id but id generated includes alphanum/hyphen; loaded id maybe malicious with spaces? sanitize generated on load always? If restore id string arbitrary can `id="split-${id}"` invalid maybe label association by wrapping label no id needed. Use wrapping label no id requirement. Avatar text first grapheme maybe `Array.from(name)[0]` safe. Use uppercase. No duplicate visual issues.

IDs and values: option `value=person.name`; when set via new Option(text,value) safe. `<option>` value exact. `select.value` after replace. Add initial no people option text "Add someone first" value ''. `payerSelect.disabled = state.people.length===0`? If disabled before people, fine. Requirement payer select input accessible visible label; disabled but still. QA can add people. Better not disabled to submit validation? It only has placeholder and clicking shows. Can set `aria-disabled`? no. Keep enabled always with one option; no people no payer selection. Add expense validation "Add at least one person before logging an expense." If select disabled, focus not possible. Leave enabled to focus. On no people check payer fail and focus select, message choose who paid? More useful no people message. I'll check no people after desc/amount? Could check no people first before other fields? If no people and blank form, error "Add at least one person before logging an expense." This is clear. But automated test for required desc on initial may expect message contains description? Requirement only clear inline message, no exact wording. If they add no people and click to test required desc maybe they'd expect description. Better standard validation desc first, amount, then people. That yields desc required. Fine.
If desc/amount valid no people -> message "Add at least one person before logging an expense." Focus person name input and error located expense; maybe don't focus cross. Focus payer select and message. It has option add someone first. Fine.

Default everyone after page reload with saved draft none. yes.
Payer one person, no multi.
Amount parse:
```
function parseAmount(value) {
 const normalized=value.trim();
 if (!normalized) return {error:'Enter an amount.'};
 if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(normalized)) return ...
 const [whole,fraction='']=normalized.split('.');
 const cents=Number(whole||'0')*100+Number((fraction+'00').slice(0,2));
 if (!Number.isSafeInteger(cents)) ...
 if (cents<=0) ...
 return cents
}
```
"000... huge" Number -> Infinity not safe reject.
"01.20" accepted.
"1." rejected, okay.
`0.001` reject decimals >2 not >0.
`0.00` zero >0.
`.5` accepted 50.
`1,000` rejected clear use no comma.
Could allow `1.` to be user friendly but tests might assert at most 2 decimal places and "12." technically 0 decimals, amount >0. Usually HTML number accepts "12."? Input value sanitization maybe. Better accept `/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/` so "12." accepted. But if test invalid amounts includes "12." expected rejection? Not specified; at most 2 includes trailing decimal no digits arguably valid representation. Either. Strict standard more defensible requiring cents digits if decimal. Use first.

"required greater than 0 at most 2 decimal places" could use type=number min=0.01 step=0.01 to communicate semantics. But text input with inputmode decimal acceptable. Accessible hint. Add `autocomplete=off`, `spellcheck=false` for name? Name autocomplete off maybe.
Description maxlength? No requirement. Avoid max length rejecting valid. Names max? no. Long content wrap.
Button type submit exact testid.

Form errors preserved typed:
- submit invalid does not call render or reset.
- showing error and focus does not clear.
- aria invalid updates only.
- error input listener can clear error but typed remains.
On invalid duplicate person I don't trim input value; requirement keep only expense typed but good.
On valid person set input trimmed? clear.
Expense description stored trimmed; split checkboxes and payer preserved invalid.

Add expense success amount input reset, default split all. If no people impossible.
List expense deletion event:
```
const button=e.target.closest('[data-testid="delete-expense"]');
if(!expenseList.contains(button)) return;
...
```
Using e.target could be text node? click target element yes. Inline svg could target path and closest works. I only text.
After delete state expenses filter and save. `renderAll()` recreates split controls and may set new person check states preserve. Focus is lost to body. Could implement focus:
```
const remaining = ...; renderAll(); const nextButtons=...; if(nextButtons.length) nextButtons[Math.min(index,...)] .focus({preventScroll:true}); else document.getElementById('expense-desc').focus...
```
But on mouse click unexpectedly focus ring? :focus-visible should not show for mouse if programmatic? Programmatic focus after pointer might match focus-visible based on previous modality false, no ring. Keyboard shows next, good. Do it. Get all ids before. `const oldButtons=...; index`. After render if buttons remain focus same index min; else focus expenses heading (`tabindex=-1`). This is excellent keyboard.
On valid add person focus name. On valid expense focus desc. On page load no autofocus (avoid mobile).
Error focus makes visible.

Save indicator live? `<div class=save-state role=status aria-live=polite>` would announce every action. Text "All changes saved" good. Add visually hidden action status separately not necessary.
Header static "Private to this browser" maybe localStorage is not exactly private if shared browser but no server. "Saved on this device" calm.

Could include clear trip/reset? Not required, avoid.
Could include people removal? not required, avoid accidental broken references.

Design CSS details:
Root:
```
--harbour:#1F3A4D;
--harbour-deep:#152B3A;
--signal:#C2462B;
--signal-dark:#9F351F;
--paper:#F4F1EA;
--surface:#FFFDF9;
--ink:#203642; (use harbour)
--muted:#5A6870;
--line:#D8DEDA;
--soft:#EAF0F1;
--positive:#27604F;
--radius...
```
Body background maybe linear-gradient at top `#E9EFF0 0, transparent 400px`, plus paper.
`body::before` top 5px signal? Add `.app-shell::before` no.
Main max width 1180 margin auto padding 24 clamp.
Masthead flex justify-between border-bottom? `padding:8px 0 28px`.
Logo width 46.
Wordmark font Newsreader 30.
Tag uppercase 10 letter spacing .14em; contrast.
Save chip background surface border line radius100; dot #4C7A67.
Intro display flex justify-between align-end padding 30 0; left max650; currency badge maybe.
`h1` font Newsreader 500 clamp(2.25rem,5vw,4rem) line-height1.04 letter-spacing -.03; text "Trip expenses, without the guesswork." Maybe too long at 360. Use "A fair end to every trip." marketing. Scope tool itself not marketing site means avoid giant hero. Set h1 "Your trip, in balance." 48. Intro description tool instruction. Eyebrow "TRIP WORKSPACE". This is still product tool.
Perhaps h1 `Expenses, made even.` succinct. Brand Even Keel. I'd choose "Your trip, in balance." and copy "Add your group and log shared costs. Even Keel works out the shares and the simplest way to settle up." plain.
Intro right badge `CAD · $` with label "All amounts in Canadian dollars" visible. At 360 align start.
Workspace grid `grid-template-columns:minmax(0,1.08fr) minmax(320px,.92fr)` at min 900; right settle. Form-column `display:grid;gap:20;align-content:start`.
Cards `padding:clamp(20,3vw,28)` border radius20 shadow `0 1px 2px rgba... ,0 12px 30px ...` subtle.
Section header flex. Step eyebrow small signal, h2 font size 20 DM Sans 650? Use serif for h2 maybe Newsreader 28. A product tool with Newsreader headers.
Header right count pill.
`people-card` perhaps padding-bottom 22.
People list margin-top20 border-top. People rows padding 10 0 not individual chips.
Avatar navy pale background.
Expense form fields gap18 margin-top22.
Input styles height46 border #9AA8AD maybe contrast 3 for component? Use #89999F on white gives ~2.8; WCAG non-text requires 3, choose #7A8A91 (~3.4). Border line for cards not critical. Input `border:1px solid #87969C`; background white; focus border harbour + outline.
Placeholder #6B787E contrast 4.5? #6b787e on white ~4.5 maybe. Use #637077.
Labels font 13 weight700 color harbour; margin bottom7.
Money prefix left top.
Select custom arrow? native avoid external. `appearance:auto`. min height46.
Split fieldset border0 padding0 margin0; legend label style. Container margin-top8. Checkbox background.
Submit `.button-primary` width100%, margin-top20, background signal, color white, font weight700, min height48, border etc. Hover dark, transform none. Add small arrow icon via CSS? text "Add expense" and plus sign maybe. Use `<span aria-hidden>+</span> Add expense` for person? Tests text not exact likely. Simpler visible exact.
Person button "Add" might requirement Add person button only hook; label button accessible "Add person" better full "Add person". Input-action mobile full button at <430 maybe.
People input placeholder "e.g. Ana" but label Name.
Description placeholder "Dinner in Halifax".
Amount placeholder "0.00".
Form error margin etc.
Right balances card header. Balance list. Row grid `grid-template-columns:minmax(0,1fr) auto`, meta. At <400 maybe amount still fit, long name wraps. Right amount text-align:right. `white-space:nowrap` amount; no overflow if giant names because left min0. At 360 amount `$1,234.50` ~80 plus left okay. Huge amount could overflow; use font-size clamp? `overflow-wrap` not on currency. Requirement works typical. Could `font-size:1rem`.
Stats text `font-size:.75rem`.
Settle card maybe same padding and margin-top20. Header h2 color white. Kicker #F2B6A6. Transfer amount no wrap. Empty state border dashed rgba white .35.

Expenses card margin-top20. `expense-item` display grid columns minmax0 auto. At <600 button aligned start and full? Could put button at top right. Expense content header includes amount. Button "Remove" small. At 360 width card inner 292, content+remove 60 => content224, desc and amount in same line could cramp. Use expense-item grid columns minmax0 auto; expense-topline flex wrap, amount always. At max520 item one column and remove justify-self:start. Fine.
List separated border, no outer boxes? Each item background #FAF8F3 border line radius14 padding16 margin12. Nice.
Meta dl flex wrap gap16, split detail width 100%. `dt` uppercase small, dd. On mobile paid by and amount.
Total header `trip-total` text "$0.00 total" dynamic.
Empty states `.empty-state` background soft dashed line, padding18, display flex maybe icon; simple text. All muted contrast.
Footer center muted font12 padding28 0 8.
Media 900 single column? At 900 forms left, right; at <900 single; expenses after. On mobile order people, expense, balances, settle, expenses. Is it more useful summary before form? Desktop side okay. On phone long expense form before balances means user scroll, acceptable. Could use `display:contents` reorder but no. Good.
At 360 no horizontal due `min-width:0`, button white-space maybe "Add person" 94 + padding 32 =126; input remaining 160; grid fits. At max420 make input-action one column to be safe:
```
@media(max-width:420px){.input-action{grid-template-columns:1fr}.input-action .button{width:100%}.app-shell{padding:14}.card{...}.brand-tag...}
```
Then no cramped. Header save chip maybe brand width180 + save130 + gap => 310 within332, okay; at 360 inner332, brand logo44+word 110 =164, save125 total+gap12=301. Fine. Long wordmark Even Keel 110. `.masthead{flex-wrap:wrap}`.
Intro currency chip wraps.
Balance meta small.
`@media(max-width:380)` split grid one col maybe. Use `grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))` valid min? simpler 1fr at max480, less dense but safe.
No horizontal scrolling even 360.

Google fonts weights syntax correct:
`family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`
HTML href & escaped `&amp;` recommended. Browser handles. Only external stylesheets.
Meta viewport, theme-color harbour, title.

No JS external. Script at bottom with `'use strict';` IIFE to avoid globals.
`CSS.escape` not needed.
`Intl.NumberFormat` exactly string.
Set `document.documentElement.classList.add('js')`? not needed. App works JS required. If disabled empty states static.

Initial markup container hooks? Expense split container has no checkboxes until JS but after load yes. Payer select option generated. Main testid. Inputs.
Could render some initial empty state in HTML and then replace.

Data-testid on error dynamic using setAttribute. No other inline validation browser messages because novalidate. Button remove no confirm.
`data-cents` numeric signed integer. Positive doesn't need `+`, signed integer means can be "666" / "-333" / "0". Good.
Transfer data-cents positive no sign.
People person `data-person` optional helpful.
Expense `data-expense-id`.
Set option text person's name.
Check checkbox `value=person.name`, no data-testid required but can `data-person`.
Checked all default. Payer selected default first.

Preserve checkbox states in renderAll when adding expense invalid? no render. Delete valid re-render preserving current user selections (which after success all).
After adding a person while some existing checkboxes unchecked, new person default checked. "everyone selected by default" could be interpreted all should always default all when list changes, but preserving deliberate user choice better. Initial all and reset all. Fine.
If people loaded from storage initial existing container static empty, all true.
If no people then `renderExpenseControls` captures empty; add first all true.
Payer preserving uses previous selected name even if reset false and same. On person add duplicate no render. On valid new person current payer stays.
On successful reset true picks first. Is it better payer stays last? No requirement. Tests may add A B, select B payer, add expense, add second expense and expect default payer? They'll select. No issue.
Could default payer most recent for convenience but first predictable.

Storage saved checkboxes not, okay.
Date newest order after reload push order persists. `id` no sorting by timestamp.

Accessible settle arrows `aria-hidden=true`, visible "pays" ensures screen readers. Could text `from pays to` built via spans.
Money output in aria label maybe browser reads `$` okay.
Balance status positive visible `is owed`; negative amount absolute and "owes", clear.
Stats use middle dot and `Paid`/`Share`, not sign.
Header balance summary explanation "Paid minus your share" visible.

Empty settle if people no expenses all zero "Everyone’s even" not "add expenses" maybe subtext "Log an expense and I’ll show the transfers here." useful.
If expenses cancel out all zero same message "No transfers needed." differentiate `state.expenses.length===0`.
Empty balances no people "Balances appear once you add people.".
Expenses no people message. People no people.
Split container empty text not form error (no testid).
No expenses but people balances rows zeros; good.

Optional summary "Total shared" expenses total including personal split one etc. label "Total logged".
At intro right currency badge includes "$ CAD" maybe not dynamic.
Footer rounding text "When cents don’t divide evenly, leftover cents go one each in the order people were added." This transparency excellent but could be too technical. Include under split field hint "Leftover cents are shared in the order people were added." visible small. This satisfies trust. At most one each not needed UI.
`legend` plus hint id split-hint, fieldset aria-describedby split-hint expense-error. Every checkbox visible label via wrapping.
Payer and amount field row. `autocomplete=off` on forms maybe browser no saved.
Person list count updates "0 people"/"1 person".
Balance count not needed.
Settle count updates "0 transfers".
Expenses count and total header.
`aria-live=polite` on counts? no.

Potential problem contrast of Signal white computed 4.98 good. Error dark #9F351F on light >7. Muted #5B6970 on paper >5. Light navy settle secondary #D6E0E4 >9. Kicker light red #F2B5A6 on navy maybe contrast 6.5. Focus signal against white ~5, against paper similar 4.6. On signal button focus outline harbour 7 vs signal? Non-text focus contrast adjacent outer paper uses harbour vs paper >10. okay.
Small save dot no sole info because text.
Disabled none except maybe no.
Hover only enhancements.

Should think whether to include visual balance positive plus sign. If tests currency parse text? Data-cents main. Show absolute money. Requirement "Show each person's balance: total paid minus total share. Positive means owed; negative owes." If I show absolute with labels, yes. But to explicitly show signed balance, positive amount could `+$10.00`, negative `-$10.00`. Then labels. That better meets. Use helper:
```
function formatBalance(cents){
 if(cents>0) return `+${money.format(cents/100)}`;
 if(cents<0) return `−${money.format(Math.abs(cents)/100)}`; // uses unicode minus not Intl negative
 return money.format(0)
}
```
"Format money using Intl.NumberFormat" `+${currency.format}` still uses Intl, negative abs plus unicode. Could just `money.format(cents/100)` gives `-$...`, positive `$...` no plus. Add `+` only positive:
`const display = cents>0 ? `+${formatMoney(cents)}` : formatMoney(cents);`
negative output Intl. Zero `$0.00`.
Balance row `strong +$...` and label "is owed" / "owes". Great. Transfer formatMoney positive. Expense formatMoney positive. Stats positive.
`formatMoney(cents){ return currencyFormatter.format(cents/100);}` integer cents floats exact to 2 decimals within safe. Good.

Total share/paid stats. Stats calculation:
```
const stats = new Map(people.map(...))
for expense:
 const payerStats=...; if payer (valid) paid += amount, balance...
 const participants=expense.participantIds...
 const base...
 participants in people order not array order. Use ordered = [];
 for person of people if set...
 for each index share...
```
Expense state participantIds might selection order from DOM = people order anyway. But explicitly iterate people for leftover. Save participants in people order? checked values map filter people order:
```
const checkedNames Set;
const participantIds=state.people.filter(p=>checkedNames.has(p.name)).map...
```
So order correct.
Totals paid and share each safe? ignore.
Balances map by ID.
`getSettlements(stats)` uses state.people.
Render expense split names using expense.participantIds map in people order:
`const splitSet; state.people.filter...`.
Payer `peopleById.get`.
All loaded valid.
No removing people so refs good.

Save status update:
```
function saveState(){
 try{
 localStorage.setItem(...);
 saveLabel.textContent='All changes saved';
 }catch{ saveLabel.textContent='Couldn’t save on this device'; ...}
}
```
Initial load text "Saved on this device" even local storage no state. Could set "Saves on this device" static; after action "All changes saved". Good.
Status class `.save-state.is-warning`.
Announce action with `announce(text)` sets live region; if same text repeated need clear then requestAnimationFrame? Not required. Simple text.
`<div id=announcer class=sr-only aria-live=polite aria-atomic=true></div>`.
Errors role alert.
`showError` sets text and announcer? role alert enough.
`clearError` removes aria invalid fields manually:
person input; expense desc/amount/select/container. I can `document.querySelectorAll('#expense-form [aria-invalid="true"]').forEach(remove)` and split container attr. Since error container is p and data. On clear all remove.
Potential general clear on expense input only removes error and aria invalid all, fine.
`clearError(kind)`:
```
const error=...
error.hidden=true...
if kind person personInput.remove...
else expenseForm.querySelectorAll('[aria-invalid]').forEach...
```
`clearAllErrors`.
On `showExpenseError(message,field)` call clearAllErrors? At submit already clear. But helper can. Avoid clearing other in input listener? no.
`mark invalid`: `field.setAttribute('aria-invalid','true')` for split container div maybe; okay.
Error p always id. `aria-describedby` all inputs includes same error and specific hint. Screen reader hidden error ignored. Fine.
Select no people `aria-invalid`.
When expense `input` event bubbles from desc/amount and select? select change. Add form `input` listener clearError('expense') will also fire when checkbox toggled (input), so one listener enough. But this fires while page render? programmatic no. Use:
```
personInput.addEventListener('input',()=>clearError('person'));
expenseForm.addEventListener('input',()=>clearError('expense'));
expenseForm.addEventListener('change',()=>clearError('expense'));
```
If error shown and user presses submit without changing, clear at start then show again.

Person form `input` only name. Fine.

Focus on delete managed:
```
expenseList.addEventListener('click', e=>{
 const btn=e.target.closest('button[data-testid="delete-expense"]');
...
 const buttonsBefore=[...]
 const index...
 const desc...
 ...
 renderAll()
 const after...
 if(after.length) after[Math.min(index,after.length-1)].focus({preventScroll:true})
 else expenseDesc.focus({preventScroll:true})
 announce...
})
```
If no expenses left focusing desc is logical. Mouse no focus ring maybe. Could scrolling prevented.
Expenses list static ul and empty div render. `renderExpenses` `expenseList.hidden = ...`, `expenseEmpty.hidden=...`. Global `[hidden]`.
People similar.
Balances `ul.hidden`.
Settle list and empty.
Empty settle content dynamic title and text via replaceChildren. Build nested safely.
Static empty icon check can be generated using DOM? Just text heading/p. Use CSS top border. Could include a small circle with check as `span aria-hidden` text "✓". Unicode allowed. Strong but not game.
People empty static.
Error class.
All dynamic using `createElement` helper.

Helper `make(tag,className,text)`:
```
const node=document.createElement(tag);
if(className) node.className=className;
if(text!==undefined) node.textContent=text;
return node;
```
For list building.

Render people:
```
for (const [i,p] ...){
 li = make('li','person-row'); li.dataset.testid='person'; li.dataset.person=p.name;
 avatar... initials maybe first two? `getInitials(name)` splitting spaces up to2; duplicates visual no matter.
 nameSpan...
 li.append(avatar,name)
}
```
Should person testid property: `li.setAttribute('data-testid','person')` not `li.dataset.testid`? dataset.testid maps `data-testid` exactly yes (no hyphen), but use set.
Numbers order visible? `.person-index` "01" could show added order and rounding rule. Instead avatar initial. Could include `<span class=person-order>1</span>` subtle. Names list enough.
No remove button, list row.
People header count id.

Render expense controls dynamic label:
```
const wrapper=make('label','split-option');
const checkbox=...
const span=...
wrapper.append(checkbox,span)
```
Input has visible label text by wrapping.
Container includes one checkbox per person exactly; no hidden placeholder checkbox. Good.
`splitContainer.dataset.empty` no.
Container initially if no people p. On validation split none if no people handled before.
Add `name="participants"` to checkboxes. Payer select `name=payer`, desc `name=description`, amount etc.
Amount label visible with `(CAD)`.
Payer option value exact name even if duplicate differing case impossible.
Default selected by setting `select.value`; if previous `''` and first name also `''` impossible names nonempty.
Option creation:
```
const option=document.createElement('option'); option.value=p.name; option.textContent=p.name;
```
No innerHTML.
On reset choose first. On preserve previousPayer, if no longer exists (never remove) first.
`hadSelection = people.some`; all good.
Checkbox preserve set only existing before render:
```
const previousStates=new Map([...query].map(cb=>[cb.value,cb.checked]))
...
checkbox.checked=reset || !previousStates.has(p.name) ? true : previousStates.get(p.name)
```
Operator precedence need parentheses:
`checkbox.checked = reset ? true : (previousStates.has(p.name) ? previousStates.get(p.name) : true);`
On initial container has p text no checkboxes => all true.
After no people then add first true.
Split container error `aria-invalid` may be wiped? `replaceChildren` doesn't remove attr. clear error before render on successful. Good.

Render summary:
`const stats=calculateStats(); renderBalances(stats); renderSettlements(stats);`
Call once per renderAll. Expense render maybe calculate separate not needed.
Balances data:
```
row.dataset.person=p.name;
row.dataset.cents=String(stat.balance);
```
Dataset cents maps data-cents. data-testid set.
Classes `is-positive`, etc.
Left `.balance-identity` name + meta.
Right `.balance-outcome`, strong, span.
Row accessible combined text.
Use title attr? no.
Balance header count maybe `${people.length}` not needed.
Empty show.
Settlements:
```
const transfers=calculateTransfers(stats);
settleCount.textContent = `${n} ${n===1?'transfer':'transfers'}`;
...
```
If no people settleCount "—" or "0 transfers".
Settle card total visible.
Each transfer:
```
<li ...>
 <div class=transfer-route><strong from></strong><span>pays</span><span arrow>→</span><strong to></strong></div>
 <strong class=transfer-amount>...</strong>
</li>
```
Order "Ana pays → Ben" slightly redundant. Use from, `<span class=transfer-word>pays</span>`, to with arrow before to:
from `<span class=transfer-arrow aria-hidden>→</span>` to, and hidden "pays"? Visible requirement who pays whom, arrow may be understood but text should explicit. Layout `<span class=transfer-from>Ana</span><span class=transfer-pays>pays</span><span class=transfer-to>Ben</span>`. Add arrow icon in circle between maybe. Simpler text "Ana pays Ben". CSS route flex wrap. amount right.
No symbols only.
Settle empty title "Add your group first" no people; "Everyone’s even" otherwise. Text no expenses "Log an expense to see who needs to pay whom." else "No transfers are needed. Your balances already cancel out."
Footnote visible always maybe when transfers only `.settle-note`.
`settleNote.hidden = transfers.length===0`, text principle. If no transfers could still principle but no.
Settle amount header h2 "Settle up", sub "Fewer payments, same fair result." Good, no claim absolute minimal? Greedy does at most n-1 but not necessarily globally minimum? Standard largest matching may often minimal but not guaranteed? "A simple route back to zero." accurate.
Algorithm requirement only at most n-1, satisfied.
Fewer payments phrase okay.

Render expenses:
- `tripTotal.textContent = formatMoney(total)` and `expenseCount.textContent=...`.
Header markup `div class=expense-summary><strong id=trip-total>$0.00</strong><span id=expense-count>0 expenses</span>` plus label "Total logged".
Could heading h2 expenses and summary.
Each item:
`article?` li. h3 user desc.
Amount `p`.
Meta paid and split.
Remove `type=button`, aria-label=`Remove expense: ${description}`, text Remove.
Newest first by `[...state.expenses].reverse()`.
`split between everyone`: 
```
const isEveryone=participants.length===state.people.length;
const splitValue = (isEveryone ? 'Everyone — ' : '') + names.join(', ');
```
If names long wraps. "Everyone — Ana, Ben" explicit.
Payer label `Paid by`, dd name.
Maybe each expense share details not needed.
No expenses empty message state based people.
`totalCents` can use reduce.
`expenseCount` "1 expense · newest first" etc. Use visible.
Render expenses before summary irrelevant.

Initial `renderAll()`.
Storage load before DOM? Script at bottom all elements exist.
Use localStorage save state when invalid loaded? no. Not needed.
State fallback. `loadState` potentially calls `uid` using crypto; fine.

Storage validator:
```
function loadState() {
 const empty...
 try{
 const raw=localStorage.getItem;
 if(!raw) return empty;
 const parsed=JSON.parse;
 if(!parsed || !Array.isArray...) return empty;
 const people=[], usedNames Set, usedIds Set;
 parsed.people.forEach(candidate=>{
  if(!candidate || typeof candidate.name!=='string') return;
  const name=candidate.name.trim();
  const key=name.toLowerCase();
  if(!name || usedNames...) return;
  let id=typeof candidate.id==='string' && candidate.id ? candidate.id : uid('person');
  if(usedIds.has(id)) id=uid...
  ...
 })
 const validIds=new Set
 const expenses=[]
 for candidate...
 const amount=...
 const participantIds = [...new Set(candidate.participantIds.filter(id=>valid))]
 if valid push
 return...
 }catch{return empty}
}
```
If candidate amountCents numeric string from storage no, my saves numeric. Good.
Description stored trimmed. `id` uniqueness for expenses not crucial but deletion by id could duplicate if corrupted; generate if duplicate.
Keep created order as parsed.
Could validate no more than 2 decimals impossible cents int.
Storage max etc catch.
Names can be "__proto__" maps not objects safe.

UID:
```
let idCounter=0;
function uid(prefix){
 if(window.crypto && typeof crypto.randomUUID==='function') return `${prefix}-${crypto.randomUUID()}`;
 idCounter +=1;
 return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2,8)}`;
}
```
No external.
When local file opaque origin localStorage may throw caught.
Data saved all committed.
Could update on storage cross-tab no requirement.

Footer year no dynamic needed.
CSS visually hidden class standard clip.
Skip link target workspace `tabindex=-1`? Anchor to div works scroll but not focus if no tabindex. Add `tabindex="-1"` to workspace, focus style could outline whole grid on skip; okay. Skip link "Skip to trip details". Main itself is tool. Could skip to `#people-title` but not necessary. Accessibility doesn't require skip on small page but good. Add `<a class=skip-link href="#workspace">Skip to trip tool</a>`. Workspace tabindex -1. Global focus visible could outline entire workspace; maybe `.workspace:focus{outline:none}` would violate focus always visible? It's a skip target non-interactive, focus indicator useful. Leave.
Heading h1.
Landmark sections with labels.
Main data-testid app exact.
No header outside main, okay.
Footer inside main.

Error `role=alert` on hidden p; when unhidden screen readers announce. `aria-atomic=true`.
Focus visible all `:focus-visible`.
Pointer tap targets checkboxes row min44, buttons min44, select input46. Remove min40 maybe WCAG target not requirement but good44.
People add button height46.
Font size input 16 prevents iOS zoom.
Body 15/16.
At 360 inputs 16.

No horizontal: `.app-shell{width:min(1180px,100%);}` with box-sizing border box and padding. If width 100% and padding included due global border-box yes. Body margin0. `workspace` grid min widths. At desktop right minmax(0,..) not min320 to avoid before media. Use both minmax(0). `.form-column,.overview-column{min-width:0}`.
`expense-topline` flex children min0 and amount margin-left auto. At mobile wrap.
`button` max-width100%.
`select{max-width:100%}`.
`pre` none.
Long strings break anywhere.
Amount values potentially huge text nowrap could overflow right; CSS `.balance-amount{max-width:45vw;overflow-wrap:anywhere;}` but currency formatted no spaces and overflow-wrap anywhere works if wrap, even white-space normal. Don't set nowrap except maybe transfer amount. I can set `white-space:nowrap` for typical; long amount could overflow at 360. Requirement amounts no max so robust: use `font-size` and `overflow-wrap:anywhere`, no nowrap. Currency string includes comma but no spaces; can wrap arbitrary if needed. Money prefix in input no issue scroll inside input allowed not body.
Transfer li grid 1fr auto; long amount can overflow auto track because auto max content. Use at mobile one column? At max520 `.transfer-item{grid-template-columns:1fr;gap:8}.transfer-amount{text-align:left}` so no. Desktop enough. Balance right `max-width:45%` and overflow.
Expense amount `white-space:nowrap` typical, at mobile huge could. Avoid nowrap globally and use `font-variant-numeric`.
Save chip text no wrap maybe 140. At 360 masthead wrap if needed.
Brand h? wordmark no break? "Even Keel" can wrap if tiny but 360 fine.
`currency-note` no.
Input action mobile single.
`split-list` one column max520.

Animation minimal: button background .15s; no content animation respects reduced.
Print? not required. Could add `@media print` nice not needed.

Should have response only HTML no explanation. Before finalize, simulate usage and data.

Initial render:
people=[] -> empty visible, people list hidden. Expense controls previous payer '' options placeholder. Split container text "Add people to choose who shares the cost." no inputs. Add expense form still active.
Balances empty, settle empty. Expenses empty. Counts 0.
Add Ana:
state person id. save. renderAll:
render people Ana.
render expense controls previous payer '' (select currently ''), options Ana select previous not found -> first Ana. previousStates empty -> Ana checked.
balances stats Ana paid0 share0 balance0 row data-cents0.
settles none.
expenses empty text now "Nothing logged yet..."
person input clear focus.
Add Ben -> previous payer Ana preserve, previous split Ana true, Ben new true. good.
Fill desc "Dinner", amount "10.00", payer Ana, split both checked. add:
validation amount cents1000, participantIds [Ana,Ben].
state push. save. desc amount clear. renderAll resetExpenseControls true -> payer first Ana, checkboxes both true. expenses reversed show Dinner $10, paid Ana, split Everyone — Ana, Ben.
stats base500 A paid1000 share500 bal500; B share500 bal-500. Settle B->A500. data correct.
Add second "Taxi" 5 paid Ben split both: newest first Taxi then Dinner. stats A paid1000 share750 bal250; B paid500 share750 bal-250. settle B A250. Good.
Remove Dinner: only Taxi A paid0 share250 bal-250; B paid500 share250 bal+250 => A pays B250. good.
Rounding with selected B,C not A: participants state order B,C; base etc leftover B first among selected. Good.
If participants A,C, leftover A. requirement selected order added yes.
Duplicate name case handled.

At most transfers n-1 proof okay.
Invalid expense preservation: submit clear errors doesn't render. If previous successful reset etc no. show error focus amount. values unchanged. split unchanged. Good.
Remove uses renderAll and preserves unsaved desc/amount? They remain DOM, controls rebuilt but desc/amount static, yes. If user typed draft then deletes old expense, draft desc/amount preserved. Payer selection preserved by name. Split states preserved. Great.
Add person also preserves desc/amount. good.
Error clearing after render: successful expense `clearAllErrors` at submit start, none.
Storage save before render, if quota error state in memory still. saveLabel warning.
Reload load validates.

One concern: status text `All changes saved` set by saveState, but `renderAll` doesn't overwrite. good.
Initial load storage failure `loadState` catch returns empty but no warning. Could set status? load function can't refs maybe set flag. Not important.
"Save everything in localStorage" I save state after additions/removals. good.

QA test selectors might expect expense split container's checkbox `value` and use `check()` by value. yes.
They may add people by `fill` + `press('Enter')` works form submit. Add expense Enter in desc triggers submit; okay.
Buttons `type=submit`.
If person button text used getByRole name /Add person/ exact yes.
Amount `data-testid` input text; fill works.
Payer options generated values original name. yes.
Balance data attrs original case.
Transfer data-cents `String(transfer.amount)`.
Delete expense button repeated testids expected.
Error duplicate hidden testid removal means `locator('[data-testid=form-error]')` count zero while none. good.
Error message inline directly in forms.
Person list each person maybe balance also data-person but data-testid separate. okay.

Potential strict test looks for `main[data-testid="app"]`; yes.
No other main.
Input labels `for`.
Container split maybe fieldset? data-testid on div within fieldset exactly containing checkboxes. yes.
No hidden checkbox per person outside container. fine.
Each expense list item has description etc.
Newest first after reload retains state order.

Money Intl exactly: instantiate `new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })` yes.
No hardcoded CAD formatter other.
Positive balances `+${formatMoney}` output `+$5.00` whereas example `$`, okay.
Canadian total.

Voice plain calm "you" in empties and copy. Principle note.
Brand anchors colors root used.

Could include `color-scheme:light` to keep native controls. `:root{color-scheme:light}`.
Font fallback.
`font-synthesis` no.
Background shapes via radial gradients no external.

Should decide exact heading copy and logo. I can produce about 1000 lines? Desired response HTML only, no issue. Should not overly massive but design completeness. Target ~800 lines CSS+JS. I have huge token budget but response maybe 30k chars. Fine.

I'll outline response code in detail.

HTML static:
```
<body>
<a...>
<main ...>
<header class=masthead>...
...
<section class=intro aria-labelledby=page-title>
<div><p class=eyebrow>Trip workspace</p><h1...>Your trip, in balance.</h1><p...></p></div>
<div class=currency-note><span ...>$</span><span><strong>Canadian dollars</strong><small>All amounts in CAD</small></span></div>
</section>
<div class=workspace id=workspace tabindex=-1>
<div class=form-column>
<section ...>
...
</section>
...
</div>
<div ...>
...
</div>
</div>
<section class="card expenses-card"...>
...
</section>
<footer...>
...
</main>
<div id=announcer...></div> (outside main okay)
<script>...</script>
</body>
```
Announcer can be inside main to one app. Put after footer inside main.
Error p IDs.
Expense form:
```
<div class=field>
<label for=expense-desc>Description</label>
<input ... autocomplete=off>
</div>
<div class=field-row>
 <div class=field> amount...
 <div class=money-input><span>$</span><input ... aria-describedby="amount-hint expense-error"></div>
 <p id=amount-hint...>For example, 42.50.</p>
 </div>
 <div class=field> select ... </div>
</div>
<fieldset class=split-fieldset aria-describedby="split-hint expense-error">
<legend>Split between</legend>
<p id=split-hint ...>Everyone is selected...</p>
<div id=expense-split data-testid=... class=split-list></div>
</fieldset>
<p id=expense-error ... hidden></p>
<button...>Add expense</button>
```
`aria-describedby` desc `expense-error`, payer `expense-error`. Person name `person-error`.
`split-fieldset` legend visible. Checkboxes visible labels.
Amount input no `required` HTML? Requirement required; add `required` even novalidate custom. Desc required. Person input required. Amount `required` but type text. Payer `required`. Checkboxes can't HTML require one or more without making all required; custom. `required` on select with default valid once people. Before people value ''. Good.
`input type=text` amount `inputmode=decimal`, `pattern` optional but no because novalidate. `aria-label` not needed.
Add person button within `.input-action`.
Expense add button full.
Error after split before submit; amount errors appear bottom not directly next to amount but inline within form and aria described. Requirement clear inline, okay. Could place error directly above submit. Good.
Person error under input.
No global error.

Balances card:
```
<div class=section-heading>
 <div><p class=section-kicker>THE RUNNING TOTAL</p><h2>Balances</h2><p class=section-subtitle>Paid minus share</p></div>
</div>
<div id=balances-empty ...>...</div>
<ul id=balance-list class=balance-list></ul>
<p class=balance-key><span plus>+</span> is owed ... maybe not needed.
```
Maybe section heading subtitle in same. Kicker.
Settle card with count pill dark.
Expenses header.

CSS settle `.section-kicker` default signal; on settle `.settle-kicker`.
Count pill people uses id people-count.
Total summary.

Logo SVG accessibility: brand text already, svg `aria-hidden=true focusable=false`.
Save icon CSS.

JS render empty state static:
`peopleEmpty` static. Dynamic expenseEmpty has p only. Use `.innerHTML`? use replaceChildren elements.
Functions `setEmptyState(container,title,body,symbol)` create. Could dynamic for balances etc. Simpler static HTML with title elements IDs and update text. For balance empty static. Settle empty static h3/p IDs. Expense empty static h3/p IDs. People static.
```
<div id=balances-empty class=empty-state><span ...>＋</span><div><h3>No balances yet</h3><p>Add...</p></div></div>
```
If no people only condition, so static.
Settle dynamic title and text IDs.
Expenses dynamic title maybe static h3 "No expenses yet" and p dynamic. No need dynamic title. Before people body differs.
Empty icons `aria-hidden` text simple "○" or inline CSS waves. Use `span class=empty-mark` with `=` maybe brand keel. `=` visually calm. Could use check mark settle.
People empty mark "+" ; expenses "↗"? Use CSS not crucial.
No emojis to avoid style.
`hidden` attributes initial and JS.

Data list `ul` unstyled margin.
Expense item heading h3 sizes.

Live announcer outside? inside.
Footer "Shares are calculated in whole cents. Nothing is rounded away." plus separator "Stored only in this browser." LocalStorage on device maybe shared. "Your trip is stored in this browser." accurate.
If localStorage blocked, footer claim not fully but normal.
One principle note in settle.

Balance meta formatting uses `formatMoney(stat.paid)` etc. If no expenses rows show Paid $0 · Share $0.
`stat.balance = stat.paid - stat.share` can update after all to avoid incremental? During calc update paid/share then at end map balance. Easier:
```
stats payer.paid += amount;
stats participant.share += share;
after for each stat.balance=stat.paid-stat.share
```
This makes requirement explicit. Good.
Expense payer stats valid.
`calculateStats` returns Map.
Get settlement uses stat.balance.
Total balance should 0. Integer cents.

Expense splitting share helper not stored, recompute for balances each time deterministic. If people order never changes, good.
Saved expenses participantIds no shares, robust.
If requirements leftover cents "one each to selected people in order added" my base+1 for index<remainder exactly. Good.

Input amount parse Number cents with decimal strings:
```
const [dollars, fraction = ''] = normalized.split('.');
const cents = Number(dollars || '0') * 100 + Number((fraction + '00').slice(0,2));
```
For ".50": dollars '' Number0, fraction50 ->50.
For "0.01" 1.
For "00.10"10.
For huge Number safe check. `Number.isSafeInteger(cents)`.
No plus sign "+5" accepted? regex disallows. okay.
No negative; message "Enter an amount greater than 0, using no more than 2 decimal places." for -5 rather than specifically greater, clear.
Use two error messages:
- malformed: "Enter a valid amount in dollars, such as 42.50. Use no more than 2 decimal places."
- zero: "Amount must be greater than $0.00."
- unsafe: "That amount is too large. Enter a smaller amount.".
Description required "Add a description so everyone knows what this cost was."
Duplicate `"${name}" is already on the trip. Use a different name.` Clear.
Empty "Enter a person’s name."
No people expense "Add at least one person before logging an expense.".
Payer mismatch "Choose who paid for this expense."
Split "Select at least one person to split this expense.".
On invalid amount required empty message.
At most 2 decimals covered.

Form submit no `form.checkValidity` due novalidate. `required` semantic.
When desc blank focus. `aria-invalid=true`.
Amount parse called after desc. Payer validation after amount. Good.
People no people check before payer.
`splitInputs` only checked. If payer value invalid maybe no people.
When no people and valid desc/amount, error show with field personName? To focus person name would move to other form but logical next action. However error is expense form, screen reader focus on person name with describedby person-error not expense error. Better field `payerSelect` and error text says add. Select focus, user can then click people. Fine.
`showExpenseError(message, field)` sets field aria invalid; if splitContainer field, add. `field.focus` if function. splitContainer no tabindex; instead first checkbox.
No people select focus works.
Split error focus first checkbox.

Set `aria-invalid=false`? remove attr is okay.
Form error id references p no data-testid hidden.

Error messages use typographic apostrophes okay.
Money formatter support broad.
`replaceChildren` supported modern.

Save state key maybe tests reload same page and localStorage works. yes.

Could use `window.addEventListener('storage')` no need.
Beforeunload drafts not save, okay.

CSS `[hidden]{display:none !important}` important for ul display.
Native `select` background white.
Textarea none.
Buttons no frameworks.

Now think of QA hidden error and count: On add person invalid empty, browser required doesn't intervene because form novalidate and JS handles. good.
On add expense invalid amount `type=text` so no browser validation. good.
On duplicate case spaces trimmed unique. data-person trimmed name (e.g. input " Ana " adds Ana). good.
Everyone default checked even after adding invalid duplicate? no new person, existing selections preserved.
People list displays names all.
No person delete required.

Settle greedy sorted by amounts may produce n transfers in weird case? Standard each transfer at least one side settled, last settles two, so <= n-1. Sorting not affect. Sum stats exactly zero due shares add amount. `remainder=amountCents % count`; amount positive. Base floor. Sum base*count+remainder=amount. Good.
Number safe integer subtraction could overflow with total many expenses but not realistic. Individual safe. At most two decimals no floats except display.
Data-cents signed `0` not `-0`: stats balance numbers 0; if paid/share 0 then 0. `String(-0)` yields "0". good.
Transfers amount `Math.min` positive int. data positive.
Option names exact.
Money total if 123450 cents output `$1,234.50`.
Maybe Intl en-CA outputs `$1,234.50` with non-breaking? fine.
Use CAD note.

Accessible WCAG AA: muted #5E6B72 on #F5F2EB contrast maybe 4.8. I'll compute roughly: #5E6B72 lum .14, paper .9, ratio 5.1. good.
Small kicker signal #C2462B on paper contrast ~4.6? I computed white 4.99, paper slightly less maybe 4.6 >4.5. #C2462B on #F4F1EA luminance .88 -> (.93)/.21=4.43 maybe could be below 4.5. Should choose signal darker for small text `#A93C25` (contrast ~6.5) while buttons background anchor #C2462B white okay. Root `--signal-ink:#A63B25`. Kicker uses signal-ink. Button uses signal #C2462B white >4.99. Error #96351f. Remove button text signal-ink. Light kicker settle #F4B7A8.
Muted #5C6A72.
Borders input #829198 maybe non-text contrast against white ~3.2. okay.
Soft avatar background #E5ECEF and text harbour.
Positive text #285F50 on soft #E6F0EB >5.
Negative text #973B27 on #F8E9E4 >5.
White on harbour high.
Settle count background #314F61 text white.
Signal button hover #A93C25 white high.
Save dot no informational sole.
Focus outline `#C2462B` against paper maybe 4.4 >3 non-text so okay. Focus button harbour.
`::selection` maybe.
Placeholder #66747B on white contrast around4.7. Use smaller but placeholder not label.
Font sizes.

Do I need avoid marketing hero too huge? H1 52 at desktop, not full viewport; tool begins quickly. Fine.

Logo top bar maybe brand name h? wordmark p not h, h1 page. good.

A strong product designer might group steps "01 People", "02 Expenses" and overview. Kicker. Total trip. Nice.

One potential improvement: show per-person paid/share balances after no people empty. done.
Empty states use "Add your first person above" in people card itself above weird; text "Your group will appear here. Start by adding a name." useful.
Expenses no people "Add your group first, then log the first shared cost." yes.
Split default hint "Everyone is selected. Unselect anyone who wasn’t part of the cost." direct.
Amount hint maybe visible adds height.
Payer select options no placeholder when people, one default.

Footer rounding rule visible perhaps amount shares details. Add under split hint only "Leftover cents go one each in the order people were added." Could make two sentences small, good.

Error style p role alert only when visible. `hidden` CSS.

No comments needed but code readable. HTML can include JS comments minimal.
Response starts exactly <!doctype html> lowercase as required. No markdown fences.

I'll consider whether need use `data-testid` on validation message while shown static? I dynamically add, tests after invalid immediately see. yes.
If tests use `await expect(page.getByTestId('form-error')).toBeVisible()` after page load? no error expected so hidden none.
If tests trigger invalid person then invalid expense without clearing person, submit expense `clearAllErrors` removes first. good.
If user types in person field clears only person, expense error maybe remains from earlier if they didn't submit; could result two? Scenario expense error visible -> type person (clears person only), expense remains -> submit person clears all then maybe person valid no error. Fine. Scenario person error visible -> type expense clears expense only, person remains -> no submit; one. Both cannot become visible without submit clearing all. good.
On `showError` no testid duplicates.

Focus error `clearAllErrors` at submit removes message before validating; okay.
On input event after filling invalid amount before click? click causes no input, error remains. Good.

Announcements:
`announce` after render and focus maybe live text. `announcer.textContent=''` then set? To ensure repeated use:
```
announcer.textContent='';
window.setTimeout(()=>{announcer.textContent=message;},20)
```
Multiple timers could out-of-order; not necessary. Just set message. Screen reader may not announce same repeated but not requirement. Can use `announcer.textContent = message;`.
Saving indicator no live to avoid noise.
Local storage label initial "Saved on this device"; after save all changes.
No requirement storage error inline. fine.

UID uses `globalThis.crypto` could be undefined. condition.
`Math.random` okay.
Loaded ID could contain duplicate; set used.
`state` declared `let state = loadState();` loadState calls uid defined function declarations hoisted, idCounter initialized before? `let idCounter=0` should be declared before state call. Structure:
- DOM refs, formatter
- `let idCounter=0; function uid...`
- `function loadState...`
- `let state=loadState();`
Works.
`saveState` references saveLabel defined.
State expenses loaded participant IDs in original saved order; compute uses state people order anyway.
Expense id duplicate validation usedExpenseIds.

Load names trimmed, unique. If people raw invalid all skipped expenses references skipped. good.
Data version ignored but okay.

Delete event id:
`button.dataset.expenseId` set. `state.expenses.find` for announcement.
`state.expenses = state.expenses.filter...` state let yes.
Focus after render query buttons. Index from prior all newest list. Good.
`renderAll` resets expenses control? default false. It also re-renders payer select, but if focused delete only no issue.
Adding person renderAll before focus person input. good.
Adding expense renderAll reset true then focus desc. good.
Delete with no remaining focus desc; desc draft maybe old blank. fine.

Storage save state JSON includes version but `loadState` accepts. Participant arrays.
Save everything includes people order, expense order. yes.

Could include form draft in localStorage? no.

CSS responsive at 860 single column:
```
@media (min-width:900px) {.workspace{grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);} }
```
Default single. Form column and overview. On mobile balances after add expense. At desktop people+expense left may be much taller than right, okay.
Expenses full.
At desktop balance right card maybe shorter, settle fills.
Intro h1 56.
Main padding `clamp(16px,4vw,36px)`, max1200.
Masthead padding-top 10.
Body min-width? Don't set 320? At 360 okay. Could set no min.
`img` none.
`svg` display block.
`button,input,select{font:inherit}`.
`button{cursor:pointer}`.
`a` skip.
`p,h...{margin:0}` reset.
`ul{margin:0;padding:0;list-style:none}`.
`dl,dd{margin:0}`.
Fieldset min-width0.
`legend{padding:0}`.
`.card{min-width:0}`.
`.section-heading{margin-bottom:...}`.
People list border top maybe when list nonempty.
`.person-row + .person-row{border-top...}`.
People empty margin-top20.
Forms errors.
`.button-secondary` remove background transparent border #C5...; min44. Remove accessible.
`.remove-button:hover` pale red.
`.button-primary:active transform translateY(1px)` subtle, reduced motion irrelevant.
`.save-state` small.
`.currency-note` flex border-left signal 3? background surface; padding12 14; border-radius12.
`.currency-symbol` circle navy color white.
`.intro` gap.
`.balance-list` maybe max height none.
`.balance-row` padding16 0 border.
`.balance-row:first-child{padding-top:4}`.
`.balance-person-name` weight600.
`.balance-meta` margin-top3 color muted.
`.balance-outcome` text right.
`.balance-status` pill inline-block margin-top4 font-size11.
`.is-even .balance-status` etc.
`.balance-amount` font 20.
`.settle-card{box-shadow...}`.
`.settle-card .section-heading` etc.
`.settle-list{display:grid;gap:10}`.
`.transfer-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap...;padding:14;background:#294758;border:1px solid #426071;border-radius:12}` colors. #294758 against navy slight.
`.transfer-route{display:flex;flex-wrap:wrap;gap:6;color:#D8E2E6}` names white.
`.transfer-amount{color:#FFF;font-size17}`.
`.settle-note{border-top...margin...padding...color#D5E0E4;font-size13}`.
`.settle-empty` border etc.
`.empty-mark` background pale.
Settle empty mark colors.
Expenses `.expenses-card{margin-top:22}`.
`.expenses-heading` flex wrap.
`.expense-summary` text-align right.
`.expense-list{display:grid;gap:12}`.
`.expense-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16;padding:18;background:#FAF8F3;border...}`.
`.expense-topline{display:flex;align-items:start;gap;flex-wrap:wrap}`.
`.expense-description{font-family:Newsreader;font-size22;font-weight600;overflow-wrap:anywhere}`.
`.expense-amount{margin-left:auto;font-weight700;font-size18}`.
`.expense-meta{display:flex;flex-wrap:wrap;gap:14px 28px;margin-top14}`.
`.expense-meta > div{min-width:0}` `.split-detail{flex-basis:100%}`.
`dt` uppercase letter spacing .08, muted font11; dd margin-top3 font14.
`.expense-split-names{overflow-wrap:anywhere}`.
`.remove-button{align-self:start}`.
Mobile <600:
```
.intro{align-items:flex-start;flex-direction:column}
.currency-note maybe align...
.expense-item{grid-template-columns:1fr}
.remove-button{justify-self:start}
.transfer-item... maybe at 480
.expenses-heading align start
```
At desktop intro flex, default can flex and media 640 column. At 360 currency note full? `width:100%` maybe nice.
`@media(max-width:520){.field-row{grid-template-columns:1fr}.input-action... at420; .split-list{grid-template-columns:1fr}; .expense-item...; .transfer-item...; .balance-row...}`
`.field-row` default grid 1fr 1fr only at min560 within card? If overall desktop but card width ~550, good. Default single, `@media(min-width:560px){.field-row{grid-template-columns:1fr 1fr}}`. On mobile 600 single workspace width ~560, field row two at 560 viewport card inner~472, each228 fine. At 360 single. Good.
Split list default `grid-template-columns:repeat(2,minmax(0,1fr))` at desktop; at max520 one. At 360 one. Fine.

Input-action default grid input+button; at max420 one. At 360 yes.
Masthead wrap always.
Balance rows remain two columns.
Expense top amount if wrap, margin-left auto maybe on own line right. okay.
Transfer one col at max520.
Person card padding at small18.

Should no horizontal from `.skip-link` positioned left -999? Use transform translateY(-200%) and top8 left8; on focus transform 0. Offscreen transform could not expand scroll. fine.
`outline-offset` on elements near viewport can create visual overflow not layout.
`body{overflow-x:clip}` optional masks accidental but requirement no scrolling. Use `overflow-x:hidden` fallback? `clip` support modern; no need if CSS robust. Add `overflow-x:hidden` to body as safety. Tests check document.scrollWidth <= innerWidth; hidden doesn't change scrollWidth if overflow? CSS body hidden often scrollWidth still maybe. My layout no overflow.
Long user names could overflow person row? `.person-name{overflow-wrap:anywhere;min-width:0}` flex. Avatar shrink0. Balance etc. Option select can have long option but select width100 min0. Expense h3 wrap.
Error messages user name text can be long; `.form-error{overflow-wrap:anywhere}`.
Settle route names wrap.
People count no.
Footer.

JavaScript `renderExpenseControls` uses person.name as checkbox value and previous map. Long names okay.
Initials:
```
function initials(name){
 const parts=name.trim().split(/\s+/).filter(Boolean);
 return parts.slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
}
```
If weird empty impossible. Emojis uppercase fine. Avatar accessible hidden, name text.
Person row could include order small "Person 1" screen? not needed.

Money balance meta separator via text `Paid ${formatMoney(...)} · Share ...`.
`formatMoney` negative only balance. Stats nonnegative.
Balance status classes:
```
const kind = balance >0 ? 'positive' : balance<0?'negative':'even';
row.classList.add(`is-${kind}`);
status.textContent = ...
amount.textContent = balance >0 ? `+${formatMoney(balance)}` : formatMoney(balance);
```
For negative Intl may display `-$5.00`; label owes. Good.
Positive `+$5.00` unusual but clear.
Balance `aria-label`? Row text enough. data attr.

Settle count when no people 0 transfers. Empty visible.
`settleNote.hidden = transfers.length===0`.
If all even with expenses, note hidden.
No transfer list if none hidden.
Balances empty if no people, balance list hidden.

Render empty `expensesEmptyBody` based state people. Static title "No expenses yet". before people same title. fine.
`expenseCount.textContent` plural.
`tripTotal` always formatMoney total.
Maybe total expenses amount sum could produce floating to formatter but integer /100. fine.

Show all participants including payer even if payer not selected; explicit.

Save announcement after successful add with description user content safe text. `announce(`${description} added.`)`; no issue.
Remove announcement.
Duplicate error role alert.
No toast error hook extra.

One thought: HTML `data-testid` values generated via `.dataset.testid` property is valid but to be safe use setAttribute everywhere. I'll use setAttribute.

Response code length likely 40k. Fine.

I should possibly include an inline SVG favicon? External resources not needed. No.

No explanation.

I'll now formulate response carefully with proper syntax, no undefined references.

Detailed JS order:
```
(() => {
'use strict';
const STORAGE_KEY...
const currency = ...
const $ = id=>...
const dom={...};
let idCounter=0;
function uid...
function blankState...
function loadState...
let state=loadState();
function save...
...
dom.personForm.addEventListener...
...
renderAll();
})();
```
DOM IDs all exist.
`loadState` accesses localStorage via `window.localStorage`; catch.
If raw people `id` duplicates generate. Used person IDs map.
```
const rawParticipants = Array.isArray(item.participantIds)?...:[];
```
Description trim; amount safe. id unique.
Expenses `payerId` string maybe.
No `createdAt` needed.
Return state even if parsed missing expenses treat empty? Require arrays else empty.
`validPeopleIds`.
If expense has split array valid, filter, dedupe via Set.
If expense id duplicated new.
Name uniqueness key lower.
`id` perhaps same as `__proto__` Set safe.
State loaded valid.

Save:
```
const payload={version:1, people:state.people, expenses:state.expenses};
localStorage.setItem...
```
Could JSON stringify all fields exactly.
saveLabel class parent `.save-state`; `dom.saveState` reference container.
On error class add.

`clearError(kind)` uses `dom.personError` etc.
For expense field `querySelectorAll('[aria-invalid="true"]')` includes split container and fields, removes. Person form similarly.
When clearing person only doesn't clear expense.
`clearAllErrors`.
`showPersonError`: `clearAllErrors()`? Submit already clear, but for robustness call? If show calls clearAll then sets. Same expense. Then event handlers input might call clear and remove.
```
function showError(kind,message,field){
 clearAllErrors();
 const error=...
 error.textContent=message; ...
 if(field){field.setAttribute...; if... focus}
}
```
For split focus target different from aria field. Add optional focusTarget:
`showError('expense',msg,field,focusTarget)`.
Simpler after show call `dom...focus`. show doesn't focus. Submit:
```
showError(...); input.focus(); return;
```
Field aria invalid set separately helper:
```
function showError(kind,message,field){
...
if(field) field.setAttribute('aria-invalid','true');
}
```
Then focus outside.
At most one error due clearAll inside.
Person duplicate show then personInput.focus.
Expense split show field splitContainer, first checkbox focus.
No people show payer select and focus.
`clearError` on expense form input triggers while selecting? yes.
When showError sets error text no input event.
`clearAllErrors` called at start submit redundant but okay.

Submit person:
```
const name=dom.personName.value.trim();
if(!name)...;
if(state.people.some(...))...
state.people.push...
saveState();
dom.personName.value='';
renderAll();
announce...
dom.personName.focus();
```
When saveState updates label; renderAll not affect.
Submit expense:
```
clearAllErrors();
const description=...
if...
const parsed=parseAmount...
if(parsed.error)...
if (!state.people.length)...
const payer=state.people.find(p=>p.name===dom.expensePayer.value)
...
const selectedNames=new Set([...dom.expenseSplit.querySelectorAll('input[type="checkbox"]:checked')].map...)
const participantIds=state.people.filter...
if zero...
state.expenses.push...
save...
dom.expenseDesc.value='';
dom.expenseAmount.value='';
renderAll({resetExpenseControls:true});
announce...
focus
```
parse returns `{cents}` or `{error}`.
`amountInput.value` raw remains invalid.
Payer validation if state people and select value not found. good.
Description trimmed before store.
On valid submit `clearAllErrors` removed any person error too, okay.
Checkbox selected values duplicates impossible.
Participants array state order.

Input event:
```
dom.personName.addEventListener('input',()=>clearError('person'));
dom.expenseForm.addEventListener('input',()=>clearError('expense'));
dom.expenseForm.addEventListener('change',()=>clearError('expense'));
```
`clearError` on every checkbox check after error removes message. good.
Maybe clicking label triggers form input then change, twice harmless.

Render all:
```
function renderAll(options={}) {
 renderPeople();
 renderExpenseControls(Boolean(options.resetExpenseControls));
 const stats=calculateStats();
 renderBalances(stats);
 renderSettlements(stats);
 renderExpenses();
}
```
Render controls before stats irrelevant.
People list person data.
Empty `hidden = hasPeople` (if has people, empty hidden true); list.hidden=!hasPeople.
`peopleList.replaceChildren(...nodes)` can pass array? `.replaceChildren(...items)`.
DocumentFragment efficient not needed.
`peopleCount`.
`renderExpenseControls` get previous states before payer options replaced. If reset true previousPayer ignored. If no people option.
Set `payerSelect.required=true` static.
`splitContainer.replaceChildren`; no people p.
If people labels.
Container class split-list, when empty p maybe grid two columns but p grid column? CSS `.split-empty{grid-column:1/-1}`.
`splitContainer.setAttribute('aria-empty'?)` no.
No disable.

Stats:
```
for (const expense of state.expenses) {
 const payerStats=stats.get(expense.payerId);
 if(!payerStats) continue; // should not
 payerStats.paid +=...
 const participantSet = new Set(...)
 const orderedParticipants=state.people.filter...
 if(!len) continue;
 ...
}
for stats balance...
```
Payer paid should count even if participants invalid, but valid. Fine.
Base uses amount and count.
`stat.share +=`.
Return.

Render balances uses stats get.
`balanceList.hidden = !hasPeople`.
`balancesEmpty.hidden=hasPeople`.
Status text positive "is owed", negative "owes", even "all even".
Meta "Paid ... · Share ...".
`balanceAmount` class.
Data cents string.

Transfers uses stats:
```
const order=new Map...
const creditors=[],debtors=[]
...
sort((a,b)=>b.amount-a.amount || order.get(a.id)-...)
...
```
IDs map.
No mutation stats.
`transfers` objects from name etc.
`renderSettlements` count.
Route spans classes and text. Use from name strong, pays span, to strong.
Amount.
`settleEmptyTitle`: no people "Your group comes first" maybe plain "Add your group to settle up"; body. If people `Everyone’s even`.
`settleEmptyMark` text has check only if people else "="; static span id maybe. Add ID `settle-empty-mark`.
`settleNote`.
List hidden.
Empty hidden transfers length>0.
No people and zero, count "0 transfers".
Transfer `data-from`, `data-to`, `data-cents`.
No balance nonzero but transfers empty impossible except no people or all zero.
`getSettlements` while guard maybe add safety iterations? no.

Render expenses:
`expenseList.replaceChildren`; `state.expenses.slice().reverse()`.
Find payer map.
`participantNames` state order.
`everyone` based length; if all selected.
Nodes.
Description h3.
Delete dataset expenseId.
Expenses count/total.
Empty body text.
Expenses title no dynamic.
Expenses list hidden if none.
Total displayed even none.
`removeButton.setAttribute('aria-label', `Remove ${expense.description}`)` maybe if description empty never.
Expense `<li>` data testid.
Newest first.
Use `dl` `div`, dt/dd created.
Helper `addMeta(term,desc,className)`.
Could avoid nested function:
```
const paidMeta=make('div','expense-meta-item');
paidMeta.append(make('dt','', 'Paid by'),...);
```
`make` if className '' okay.
Split dd.
`expenseMain.append(topline,meta)`.
li append main button.
No per-share output.
`expenseAmount` use formatMoney.
Total sum reduce 0.

`formatMoney` accepts integer, returns formatter.format(cents/100).
`announce` simple.

Focus delete:
```
const button = event.target.closest...
```
If event.target not Element (could text) click event target usually Element, but safe:
```
const target = event.target instanceof Element ? event.target : null;
if(!target) return;
```
No cross frame.
Get id.
Buttons array before filter. state expense find.
After render, next nodelist.
If no remaining focus desc. Announcement before focus? no.
`event.preventDefault` button type button no need.

Save after deletion.
Render all preserves controls but clear errors? delete doesn't clear form error, good. If error shown and delete clicked, `renderAll` rebuilds split container with aria-invalid attr still on static container and error remains. That's okay, typed kept. Payer select aria-invalid static remains. Rebuilt options not issue.
If person error shown and click delete, remains.
Adding person valid `clearAllErrors` at submit start clears expense error too. good.

Initial render after event listeners or before doesn't matter. Call at end.
No DOMContentLoaded due script bottom.

Logo and static markup no script requirement.

Potential screen reader form split checkbox labels when re-render focused delete etc fine.
`aria-describedby` amount includes hint and error, desc error. Person required.
Select option no people "Add someone first".
No visible label for remove? buttons text visible.
All interactive focus visible.

One subtle issue: use `autocomplete="off"` on person name and expense desc; fine.
Amount dollar prefix visible plus label CAD, not part input.
Amount required >0 custom.
At most decimals.
Use `spellcheck="false"` amount not necessary.
Name duplicate inline.

I think ready. Should produce response HTML only. Ensure code not accidentally mention another AI etc irrelevant.

I'll write response with all.