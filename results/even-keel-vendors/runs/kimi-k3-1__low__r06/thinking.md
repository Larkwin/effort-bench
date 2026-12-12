I need craft full HTML only. Should think requirements thoroughly, robust QA. I'll design polished. Make sure localStorage, validation, checkboxes defaults, order, transfers <= nonzero-1. Money integer. Inputs visible labels focus etc responsive 360. External Google fonts allowed. Should decide fonts e.g. DM Sans + Fraunces? Brand quietly confident. Could use "Manrope" and "Source Serif 4"? Expense tool strong. Perhaps Google fonts "DM Sans" + "Newsreader" for display? Even Keel nautical without cliche. Use "Manrope" for UI and "Instrument Serif" or "Lora". Font stylesheets only. I'll self contained. I can provide comprehensive app.

Should pay attention testing exact attributes: main data-testid app, person input, add person, person each. Expense input amount maybe inputmode decimal type text to preserve typed values and allow strict regex. payer option value name. split container input checkboxes values names. expense list newest first. balances data. transfers data. form-error any while shown. Should avoid hidden error with attr. Use role alert etc.

State people array strings, expenses objects id description amount cents payer split. localStorage. Should sanitize loaded values possibly robust. Render UI.

Adding person unique trim. Inline rejection clear. Input whitespace trimming. No need remove people. Keep expenses input on invalid, payer and split preserve. On success reset desc amount and default split all, payer maybe first. New person automatically selected. Everyone default. Expense form disabled when no people? Add expense button disabled so no message if tests attempt without people? Fine. I should perhaps show form but fields disabled until people. Split empty prompt.

Balances positive owed negative owes. Sum paid - share. Use selected order based people array not selection order. remainder distribution. Implement shares = floor, remainder cents, iterate people filter split. For each expense add to balance payer, subtract per split.

Settle greedy debtors ascending/creditors? At most n-1 with zero handling. Build debtors negative and creditors positive, while both, transfer min. Zero exact. Standard at most n-1. Order deterministic maybe people order then sorting amount. QA may expect specific? Often tests verify not exact sequence. Could use sort descending. Should have data attributes signed ints and positive. Format currency exact Intl en-CA CAD. Negative balances display e.g. `−$...` Intl handles "-$10.00". Text "owes $X"/"is owed $X". Could show amountsigned. data cents. Each balance could be article includes name and amount. All even empty state.

Design page with top brand header, summary metrics? Scope tool. Nice. Layout left people and add expense, right balances settle. At desktop 2 columns maybe main max-width 1180. Header brand simple wordmark mark (CSS). Top "TRIP LEDGER" and "Everyone square. Friendships intact." Calm not marketing. Add person card, expense card. Live expenses list separate. Perhaps layout: header, intro + status pill, grid main: left column people+expense, right ledger balances/settle, expenses full width below. Or expense ledger on left wide and forms right. User flow people expense balances. Use 12-col grid. At desktop first row people 4 col and add expense 8 col. Second expenses 7 col and side 5 col balances/settle. Mobile stacked. Good.

Should inline errors any while shown. One person error and one expense error each data-testid form-error. Automated `.getByTestId('form-error')` could expect unique when no errors okay; when person error only expense error absent. Good. render errors create attributes only if messages. Use DOM APIs to prevent XSS. Could static p hidden with data attr only when shown. Better dynamic.

No people empty state list. People list each item data test person, name text, perhaps expense counts. Initial person checkboxes all checked after render.

Forms submission accessible. Buttons type submit data test. Enter. Delete button. Confirmation? no. Delete immediate. Focus management after deletion perhaps button focus to add expense? Can preserve? Not required. Add person success focus input, clear. Add expense clear desc amount, maintain payer, all splits checked, focus desc. Live status polite perhaps visually hidden announcements.

localStorage key. State load with try catch. Validation storage ensure names and expense consistency. Could simple. Name length no requirement; allow huge may break layout, CSS overflow-wrap. amount parse strict at most 2 decimals. Accept "12", "12.3", ".50"? Regex `(?:\d+|\d*\.\d{1,2})` allowing .50. Must reject commas/currency. trim. Very large > Number safe integer need cap/validate. Requirement only >0 at most 2 decimals; arbitrary huge potentially unsafe. Use regex and parse segments with Number, `Number.isSafeInteger(cents)`. Clear message "Enter an amount greater than $0 with no more than 2 decimal places." If huge "That amount is too large." Fine. Leading zeros. `0.00` reject. Negative reject. "1." should reject (at most decimals arguably valid amount? Usually input 1. might invalid). Regex `/^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$/`; simpler `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`.

Description trim required; preserve user typed on invalid, use trimmed saved. payer must in people, split one or more. Check disabled no people. On submit if no people "Add at least one person before logging an expense." else etc. Error order desc, amount, payer, split.

Render people and split every state update. Problem while user filling expense and adding person: rerender splits defaults all; desc stays as not touched render. payer rebuild retains selection if still exists. Good. Delete expense rerender only expenses and calculations not splits needed. Could unified render but avoid wiping fields.

Use event listeners setup. initial load renderAll. Rendering payer: options only people. On initial if no people disabled and one disabled option "Add people first" with value "" (option value not person but no people, okay). When people select current payer if valid else first. The split container fieldset? Requirement container data attr containing input checkboxes. Could use `<fieldset class...>` `<div data-testid=...>`. Each label. Visible label for select etc. Checkbox label each. Description etc.

Money inputs labels with CAD suffix visual but not extra unlabeled. `aria-describedby` hints. visible "Amount (CAD)". no placeholder dependence.

CSS polished. Root palette:
--harbour #1F3A4D
--harbour-dark #142B3A
--signal #C2462B; for white text contrast? #C2462B luminance perhaps 0.16, white contrast ~5.1, good. Buttons signal white.
--paper #F5F2EB / #F7F5F0
--surface #fff
--ink #1F3A4D
--muted #5B6870 contrast on white >4.5
--line #D9DDD9
--sea #DCE7E5, teal #2F6B63
--positive #23604f contrast.
Focus #C2462B outline 3 offset.
Body subtle gradient? Use backgroundwith radial gradients. Header top border signal.
Wordmark icon CSS circle with horizontal line / sails? Simple `.keel-mark` 38x38 background harbour border-radius 50%, :before horizontal cream line rotated? Nautical minimal: svg inline allowed not external. Could use icon with 3 lines and circle. Inline svg decorative. Wordmark Even Keel serif Newsreader 36. Small eyebrow "SHARED TRIP LEDGER". Header right saved status with dot "Saved on this device". localStorage availability perhaps show "Saved on this device"; if fail can say "Couldn't save..." not required. Good.

Intro heading "A fair trip, down to the last cent." Could be marketing-ish but compact. "Everyone’s costs, clearly accounted for." Plain. Intro summary trip total + people. "Owing money between friends is normal. I’ll make the maths clear." Nice one principle. Show small total pill "Trip total". Not essential. Could header title "Keep the trip even." and desc. Scope tool okay.

People card numbered "01 People", add form. Person items initial letters avatar, name, remove not required. no remove. Count badge. Empty icon.

Expense card "02 Add an expense" two columns desc amount; payer select and split fieldset. selected all default. Expense list "Expenses" total. Newest first. Each expense article top description amount, metadata Paid by X · Split N ways; split names chips or line "Between Ana, Ben". Delete button with accessible label "Remove expense [desc]" and visible "Remove". Could be text button, keyboard. Each has data test.

Balance card each person list. Data on row. Amount classes. Text row with name, amount, small status. Test may inspect text? Fine. data-person exact. Amount `formatMoney(balance)` includes negative. zero "Even". Positive "Owed to them" negative "They owe". Use `Math.abs`? Show signed money is clear. Positive Intl no plus. Could prepend "+" to positive to clarify. Requirement format money as CAD, plus `$` fine. `+${money}`. Negative Intl gives `-$5.00`. Balances aria. Sum check all even? For no people empty.

Settle up card perhaps same side separate warm background. transfer row "Ana pays Ben" amount. use arrow icon decorative. Data attrs. at most n-1. Empty "No transfers needed" based on no nonzero or no people. If expenses but no balances "Everyone isalready even." Distinguish.

Footer small "Amounts in Canadian dollars · Shared fairly, rounded by cent." localStorage note.

Responsive desktop grid:
`.layout {display:grid;grid-template-columns:minmax(0, 5fr) minmax(0,7fr);gap:24px;align-items:start}` people left, expense right. `.lower {grid-template-columns:minmax(0,7fr) minmax(0,5fr)}` expenses left, right stack. main max 1160.
At 760 all 1. Expense form two cols at >500. At 360 padding 16. wordmark etc. Expense item flex wrap. transfer layout. No horizontal scroll: min-width:0, overflow-wrap:anywhere, grid minmax. Amount type. Avoid fixed widths.
Typography Google fonts link preconnect external? only Google Fonts stylesheets allowed, preconnect not resource perhaps okay but skip. `@import` or link `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`. fonts stylesheets allowed. Use fallback. No scripts external.

JS strict. Escape not needed DOM. Should have no external icons, inline svg. Buttons icon.

localStorage save each modifications. IDs use crypto.randomUUID if available fallback Date.now + random. On stored expenses id. Use functions.
Storage validation:
```
function loadState() {
 try {
 const parsed=JSON.parse(localStorage.getItem(KEY));
 if (!parsed || !Array.isArray...) return ...
 const people = parsed.people.filter strings trimmed... unique;
 const expenses = parsed.expenses.filter(e... payer included split all included etc).map...
 } catch return ...
}
```
Amount cents integer positive. Newest order state expenses already newest. Remove by id.
Potential duplicate id no issue.
Save after add etc. `save()` catches and update saved indicator. DOM initial element exists. During initialization save not called.

Rendering:
```
const personForm...
let state=loadState()
function renderPeople() {
 list.replaceChildren()
 count...
 if no ... 
 people.forEach ...
 renderPayerAndSplit()
}
function renderPayerAndSplit() {
 const previous=payer.value;
 payer.replaceChildren();
 if no ...
 ...
 const previouslyChecked = new Set([...split.query...].filter...);
 const hadOptions=split.query...
 people foreach checkbox.checked = hadOptions ? previous.has(name) : true;
 // New person should checked by default even when previous render exists. requirement everyone selected default when adding expense initial; after add person during filling likely checked. checkbox.checked = !hadControls || !previousNames? previous.has(name) || !previousNames.has(name)
```
Could simplify all checked every renderPeople (only person additions) matches everyone default. Good. Payer preserve previous. `renderPeopleControls()` invoked initial and add. All checked. No expense modification triggers. Fine.
`updateEmptyExpense` fieldset no people p.

After person add:
state.people.push(name); save; personInput.value=""; clear error; renderPeople(); renderBalances(); renderExpenses? expense list unaffected, header count update. updateOverview. Focus. The balance new zero. `renderSummary`.
Message perhaps live announcer. Don't use data-testid form-error for success. Inline success not required. Could have live sr-only.

Errors set:
```
function showError(container,msg){ container.textContent=msg; container.dataset.testid='form-error'; container.hidden=false;}
function clearError(...){...removeAttribute...hidden=true}
```
Static `<p class=form-error id=person-error hidden></p>`. `aria-describedby` input references always okay. role alert perhaps role only while shown static. `aria-live=polite`. When hidden remove testid. Use `aria-invalid`. Clear on input? Inline message rejected shown; clear when user types useful. For expense clear on any form input. Should avoid immediate hide? standard.
`setPersonError` input aria-invalid. expense aria invalid per all fields? mark desc amount based but general. set false clear.

Add expense:
```
if desc empty error "Add a description..."
if amount invalid...
if no payer...
const split=...
if zero...
const expense = ...
state.expenses.unshift
save
expenseForm.reset() // resets select first option, checkboxes markup checked all if created with checked attribute. Set all true manually. amount etc.
renderAllData...
desc.focus
```
`form.reset()` resets desc amount. Use desc.value=amount.value=""; set payer previous? Typically payer remains convenient? requirement no. all selected. Keep payer selected. `renderExpenses(); renderBalances(); renderTransfers(); renderSummary()`.
Use disable add expense? `updateFormAvailability` disables inputs if no people? If disabled tests fill impossible before people but logically. Could leave description amount enabled no people and only payer disabled, buttonenabled to show error. Better no disabled entire; user can type description before people. Payer disabled no options. Add button enabled. Split no people hint. Good.
Delete:
```
button.addEventListener click => state.expenses = filter...
save...
render...
announce...
```
Focus: deleting focused button removes node; set focus add-expense or next delete. Not necessary but nice. Determine next list remove button and focus, else desc? Could focus add expense? Use addDesc focus perhaps jarring. Focus heading with tabindex -1? Simpler after delete focus expense description, keyboard okay.
No people deletion.

Rendering expenses: `<ol>` with li data-testid expense. Newest first. Amount `formatMoney`. Description. payer etc. split all names. time not required, no dates. Perhaps shares per person could display "3 ways · $x each" but uneven share caveat; just split names. Display exact names. amount strong. Remove.
List semantics with article.
Empty "No expenses yet" and clear instruction.

Balance calculation:
```
const centsByName = new Map(people.map 0)
for expense:
 paid + cents
 const participants = people.filter(p=>split.includes(p))
 const base=Math.floor(amount/n)
 let remainder=amount-base*n
 participants.forEach(name => share=base+(remainder>0?1:0)...)
```
Important expense.split stored selected order maybe selection. Always reorder people. Good.
`data-cents=String(balance)`.
Positive negative classes. cents sum 0.
Settlement copies:
```
const debtors = balances.filter<0 map ... sort((a,b)=>a.cents-b.cents || order) // more negative first
const creditors >0 sort desc.
while i<j:
 amount=Math.min(-debtor.cents, creditor.cents)
 ...
 debtor.cents += amount
 creditor.cents -= amount
 if 0 i++ ...
```
<=n-1. Exact safe.
Transfer DOM `li` data attributes. text visible. Amount positive. Could include number badge.
No transfers when <2.

Header overview trip total = reduce amount. Count. `summary-total`, `summary-people`. Format.

CSS detail. Make sure error red contrast: signal dark #A63822 perhaps. Signal #C2462B on white contrast likely 5.17. Use --signal. `button:hover` dark #A73922. Disabled not used. Secondary button white harbour border. Muted #56636B. Surface alt#F8F6F1. Border #D5DBD9.
Cards border radius 18, subtle shadow. Eyebrow uppercase letter spacing. Inputs 48px border. Checkbox custom accent-color harbour width 18. `.split-options` grid 2 columns; on 360 1? at 480 2. Checkbox chips background. :has perhaps modern but can use input checked label not possible parent without :has; use `.split-option:has(input:checked)` modern okay but avoid compatibility. Accent enough. Labels with border.
Required marker aria hidden. Fieldset legend visible label, helper "Everyone is included by default.".
Error p min not shown hidden. `[hidden]{display:none!important}`.

Empty state simple dashed inner box or no.
Buttons minimum 44px. Delete min 40 perhaps accessible.

Saved indicator green dot. If fail saved status message. DOM `.save-status-text`.

Accessibility visible h1 etc. `aria-live` results? Settlements update no need. `section aria-labelledby`. delete labels. Checkboxes have wrapping labels. Payer options value name.
Every input visible label yes. Search no.
Focus global `:focus-visible`.
Color text AA. placeholder avoid or muted enough.
Amount input `autocomplete=off`, desc perhaps off.
No horizontal `body overflow-x:hidden` could mask but layout works. Don't rely.
Main data test app wraps app all including header? `<main data-testid=app>` top with header inside. Good.
Footer outside.
`meta viewport`.
Only HTML response.

Should consider automated tests click Add person then use people count etc. `person` list items no hidden duplicates. split checkboxes not person. Good.
Validation duplicate ignoring case after trim. `" Ana "` duplicate. Inline data error. Keep person input on rejection (I don't clear). On success clear.
Amount `"10.000"` error retains. Description required. Invalid paid impossible. Split all uncheck error keeps values.
After valid expense, all expenses list newest. deletion.
Storage reload state UI.
Potential amount formatter en-CA output `$1,234.50`, yes.
No external scripts.
Could include "C$" in some browsers but required Intl exact so okay.

I'll plan HTML structure in detail:
body
<div class app-shell>
<header class topbar>...
<main data-testid app class container>
<section intro>...
<div class trip-stat>...
<div class primary-grid>
<section class card people-card>...
<form id person-form novalidate>
<label...>Name</label>
<div class input-action><input ...><button...>Add person</button></div>
<p hint perhaps "Use names your group will recognise."
<p error...
</form>
<div list header>On this trip <span count>
<ul id people-list class people-list></ul>
<div id people-empty ...> perhaps within dynamic
</section>
<section card expense-form-card>...
<form id expense-form novalidate>
...
<div class form-grid>
<div field wide> desc
amount
payer
split wide fieldset etc
</div>
<p expense-error>
<div actions button>Log expense</button><span helper>Split equally in Canadian dollars.</span>
</form>
</section>
</div>
<div lower-grid>
<section card expenses-card>
header h2...
<p id expenses-empty>
<ol id expenses-list>
</section>
<div side-stack>
<section card balances>
<ul...
</section>
<section card settle>
<ol...
</section>
</div>
</div>
<p id announcer sr-only aria-live polite>
</main>
<footer...
</div>
script.

Could h1 "Keep the trip even." Eyebrow "YOUR SHARED LEDGER". Description.
Overview stat in intro top on right with `Trip total` and people count. At mobile stacked.

People input action on mobile input + button stack? At >480 flex; at small stack. Desktop people card 5fr ~400, button fit. Good.
Expense form grid two cols, desc full, amount/payer side, split full.
Expenses card list. Split list names in small text.
Balance each row display name and right.
Settlement li grid amount etc.

Should perhaps total paid etc not necessary.

Dynamic icon functions using innerHTML? Can static `createElement` and svg via `innerHTML` with fixed strings. Safe. For data names use textContent. Create helper:
```
function el(tag,className,text){...}
```
Delete svg could use × text not ideal. Visible Remove.

Save status id. load errors not relevant.
`window` no DOMContentLoaded since script end.

Strict ID stable loaded. `Date.now().toString(36)...`.
Store description string, amountCents, payer, split.
State version key.

Potential localStorage test manually populates with expected key unknown they just reload. Fine.

Validation storage if old names: use canonical trimmed. Unique ignoring case. Could ensure expense description. Not necessary but good.
`saveState` update indicator text with `setTimeout`? Static "Saved on this device" enough. On modifications text "Saving…" then synchronous "Saved on this device". Could not need. Avoid timer.
`announce` text resets to ensure repeated perhaps.

Delete state newest preserved.

Error role:
```
function setError(el,input,msg)...
```
Expense form error aria-live. On any `input` event clear all. On payer `change` included with form input? select input event yes plus change.
Payer has visible label.

Checkbox `value = name`, `name="split"`, `checked = true`, setAttribute('checked','') to reset. Use `checkbox.checked=true` plus defaultChecked true.
After adding a person all default selected.
No selected people empty container.

Balances `data-person` assigned via dataset.person. data-cents signed zero "0".
Transfer cents positive.

One fewer transfer bound: greedy exact. Good.

Remainder distribution order added trip uses `state.people.filter` and splitSet. Great.

Focus on delete: calling `elements.expenseDesc.focus()` okay.

Contrast signal as background with white. Newsreader heading font nice.
Touch responsive.

I can now compose. Should have no explanation. Ensure CSS no syntax issue. JS format:
```
const money = new Intl.NumberFormat...
function formatMoney(cents) { return money.format(cents / 100); }
```
Very large safe cents /100 formatting.
Zero balance positive not.
Negative class.

`renderSummary` names. Trip total stat `formatMoney`.
`expense-total` perhaps same.
No animation excessive; subtle transitions. prefers reduced motion.

Perhaps total expense count singular. update.
Button Add expense exact data test.
Remove button exact.
Use `aria-label` with description.

One issue if test selects payer via name and split checkboxes all, after adding expense rerenderPeople not called so select values good.
On local reload payer defaults first.
On person add new all selected.
Expenses form retains values on state renders from delete etc.
Validation clear form error on input after rejection, message disappears while shown only required.

When no people submit desc empty errors description not no people. Clear enough.
Input amount `type=text` to allow strict preserving and no browser validation. `inputmode=decimal`, `spellcheck=false`.
Name max length not requirement no limit.
localStorage save errors announced? save status text.

Expense split names perhaps long. CSS overflow.

Kimi will produce the full HTML, around 1000 lines.