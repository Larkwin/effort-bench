I need craft full self-contained HTML only. Make sure functionality, QA hooks, accessible, design thoughtful responsive, localStorage. Should reason through edge cases tests.

I need implement app.

Plan HTML with styles Google fonts e.g. "DM Sans" body and "Fraunces" heading? Brand steady calm, perhaps "Manrope" and "Source Serif 4" for heading. Should have no external other than fonts. Typefaces suit. Could choose "Instrument Sans" and "Newsreader" heading. Should contrast. Navy background? Page off-white. Header with logo mark custom CSS/SVG inline okay. App main data-testid. Sections people and expenses, summary. Should have all visible labels and errors inline. Error data-testid only while shown. If static hidden? "Any inline validation message, while shown | data-testid" tests likely query text after invalid. Could use p id person-error class error data-testid form-error role alert hidden. While hidden still data-testid perhaps requirement while shown okay. But multiple form-error elements could confuse locator tests expecting unique when invalid? Better dynamically assign? Usually tests use page.getByTestId('form-error') maybe strict when two hidden still counts. If both always in DOM data-testid causes 2 matches. Should use one shared error? Separate errors necessary inline and can dynamically create or remove data-testid on hidden messages. Could have each error p no data-testid hidden, when shown set data-testid form-error and remove on hide, ensuring only active one. If simultaneous errors? only one form at time, clear other perhaps. Better create p with class form-error hidden no data-testid, show sets attr; hide removes attr and hidden. Only one visible ideally. Person invalid shows person error. Expense invalid shows expense error. On successful or input perhaps clear relevant. If other remains visible? Clear all errors on any submission? Could result 2 only if person error persists then expense attempted; hide other on show. Implement showError(element,msg) clears all .form-error then sets. hideError(el). Input events hide relevant? Keep typed yes. Message clear.

State people array strings order, expenses array {id, desc, amount cents, payer, split: [names]? createdAt}. Save localStorage key. Load sanitize? Handle malformed gracefully. Names Unicode case? trim, duplicate ignoring case via toLocaleLowerCase perhaps. Keep original names. Expense description trimmed required, amount required >0 at most 2 decimal places. Input type text inputmode decimal is easier preserve invalid and test fill. Pattern validation custom. Regex /^(?:\d+|\d+\.\d{1,2})$/ perhaps allow .50? Requirement amount in CAD, at most 2 decimals. Usually '12.' invalid perhaps clear. Could allow 12, 12.3, 12.34, .5? Better regex /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/; trim. Reject commas, negatives, scientific, zero. Convert to cents reliably by split. Max? Number safe integer. Could cap amount to avoid overflow? Not required, but malicious huge. I can validate digits length and cents <= Number.MAX_SAFE_INTEGER perhaps clear error. Typical tests 10.005 reject, 0 reject, abc. Keep input values. Payer one person select. Split checkboxes default everyone selected whenever people list changes? "everyone is selected by default." On initial render all checked. When adding person after expense form partially typed, render splits preserving currently checked? Tests: add people then default all. If add new person, likely should be checked default. I can renderExpenses form each render? Avoid wiping desc amount. Render controls separate. On state changes renderPeople, renderPayerAndSplit, renderExpenses, balances. Payer options values names. Preserve selection if possible. Split checkbox state: need default all on initial and when adding person? Keep a Set of previous selections, if people added, select new too. Simpler renderSplit: capture existing checked values; if no existing checkboxes -> all true. For each person, checked = hadCheckboxes ? previous.has(name) || !previousPeople? Should new person default checked. Track existing values set and checked set. New people not in existing values => checked true. On delete person not supported. After expense submit all checked default. Removal expense rerender may preserve. Good. Payer preserve or default first person. Add person then rerender and preserve.

People list each data-testid person. Could show index/avatar initials and "Person 1" etc. No removal required (avoid complexity). Empty state.

Expenses newest first. On unshift. Render text via DOM not innerHTML with user strings to avoid XSS. I can use helper el or template with escaping. Better create DOM using document.createElement and textContent. Can set static innerHTML for icons. Dynamic expense list built nodes. Expense description amount payer split list. Each expense has remove button data-testid delete-expense aria-label `Remove ${desc}`. Confirmation? Not required, avoid blocking tests. Click removes directly. Newest first.

Balances: For each person total paid - share integer cents. split algorithm amount cents; q=Math.floor(total/n), remainder total % n. Selected people in order added. Expense.split should store list selected in people order? At creation selected based DOM order people order. distribute base + (index<remainder?1:0), matching selected order. Balance paid cents for payer then subtract each share. People with no expenses balance 0. data-testid balance data-person name data-cents signed string. Each balance element perhaps row includes data attrs on row. Test likely inspect text. Provide sign and formatted absolute? "Show each person's balance total ... Positive owed negative owe." Use formatted signed? Money formatter $ etc. For positive "+$5.00", negative "−$5.00", zero "$0.00". data-cents exact. Text explanatory "is owed" or "owes". For person with zero "is even". No separate person if no people empty state.

Settle transfers algorithm at most n-1: debtors negative, creditors positive. Use cents arrays, two pointers; transfer min. Skip zeros. Push from debtor to creditor. This yields <= creditors+debtors-1 <= nonzero-1. deterministic sort? Keep people order to stable. Build paid etc map by names. Names unique case. Map by exact name. Data from/to. Positive cents. format money. Empty state when no nonzero "Everyone is even. No transfers needed." Before people perhaps "Add people and expenses to see how to settle up." Should handle if no expenses all zero, message.

Currency Intl.NumberFormat en-CA CAD. It outputs "$1,234.50" likely. money(cents) using cents/100. signed: for balance abs.

localStorage save on every mutation. Loading validate schema and ignore invalid? state = parsed if object, arrays. Ensure loaded values safe. Can just robust sanitize. Storage failure caught, perhaps no message necessary. Could show storage notice? Not needed.

Accessibility: form labels visible, fieldset legend for split, select disabled if no people, add expense disabled? If disabled tests after people okay. Empty states. Buttons keyboard native. Focus visible outline 3px signal with offset. Contrast: colors. Harbour #1F3A4D on offwhite. Signal #C2462B white contrast? Calculate roughly C2462B luminance: R .539? C2=194 -> .539 lin, G70 .061, B43 .024; lum .114+.044+.002=.16 contrast white 5.0 perhaps ~4.96 yes passes. Use dark signal #A93A23 for text if needed. Anchor exact for buttons. White on C2462B perhaps 4.85. Good. Muted text #526575 on #F7F5F0 passes ~5.5. Background #F4F1EA. Cards white. Border #D8DEDA. Harbour dark. Accent pale #FCEAE4. Fonts Google: "DM Sans" and "Lora"? Calm strong product. Perhaps use "Sora" or "Manrope" plus "Source Serif 4" to convey warmth. Header logo "Even Keel" in "Fraunces" perhaps too editorial. "Newsreader" brand gives warmth, body "Inter"? Google external allowed. Use `@import`? link preconnect also external resources? preconnect fine but only fonts stylesheet allowed. Link href fonts.googleapis.com css2 family=DM+Sans:wght@...&family=Newsreader:opsz,wght@6..72,600... . Body DM Sans. Heading Newsreader. Deliberate brand with top navy header band and waves? Scope tool no marketing. Header compact with brand icon two horizontal balance lines. App intro "Trip expenses, kept fair." could be marketing-ish but tool context. Use top app bar navy, logo and "CAD · Trip ledger" perhaps. Main max width 1180. Layout 2 columns left entry (people, add expense) right summary (balances, settle up) but expenses full width? Mobile ordering important. People first, expense second, expenses list third, balances fourth? Desktop grid: main header trip overview counts; workspace grid two columns: left column people + expense form, right column balances + settle up, expenses list full width below. Or expense log left and summary right. User workflow: add people, add expense, view expense and summary. Design:
main data app
header class app-header inside main? Top level header brand, main wrap. Requirement main wrapping app. Put header inside main perhaps body > main. Header with brand.
section hero/title: h1 "Keep the trip even." and short "Add your crew, log what you paid, and settle up without the awkward maths." It's okay tool not marketing. Could simply h1 "Trip expenses" and status pill.
Grid:
div class layout
div class primary-column:
section card people
section card expense form
section card expenses
aside summary-column:
section card balances
section card settle.
On desktop expense log perhaps primary and aside sticky? Fine.
Mobile 360 width no horizontal. Grid minmax(0,1fr), padding 16. Expense item grid avoid overflow, description overflow-wrap anywhere. Amount no wrap but widths okay. Settle transfer rows wrap gracefully.

Better desktop 2 columns: left 1.55fr, right .9fr. People and add expense left. Expense list left. Balances and settle right. Aside `align-self:start; position:sticky; top:24px` perhaps on tall. Mobile order summary after expenses (DOM aside after left), good.

Top summary bar with 3 stats: people count, expenses total, outstanding? Could be nice but not necessary. Avoid complexity. Header brand + "CAD" badge. Intro h1 "A fair trip, down to the cent." supportive. Small eyebrow "YOUR SHARED TRIP LEDGER". This may be tool.

People UI chips/cards list with numbered avatar. Add form inline input/button responsive. Each person data test. Person count. No remove.

Expense form visible labels. Description input. Amount with prefix $ visual and label "Amount (CAD)". Input data id. Payer select. Split fieldset container data-testid on div containing checkboxes, one per person. Legend visible "Split between" and helper "Everyone is included by default." Each label includes custom checkbox native. When no people, container empty plus p outside "Add at least one person first." Add expense button disabled when no people. Potential tests expect invalid expense with no people? They add first.

Error placement. person form p after controls. expense form p before submit or top. `aria-live=polite`; role alert when shown. Inputs aria-describedby to helper/error. Set `aria-invalid=true` on relevant invalid field(s), clear when editing. Amount input type text. Autocomplete off? fine.
When adding person success clear input, render all, focus input. Inline success not needed. On duplicate case show `"Ana" is already on the trip.` For empty "Enter a name to add someone." Keep typed? requirement only name rejected clear inline, can keep input. Trim on success. If input " ana " duplicate error shows. Names could be enormous; CSS wrap. Could limit? no maxlength because not required; can set 80 perhaps hidden constraints could reject tests long? Don't add.
Expense invalid priority: desc empty -> "Add a description for this expense."; amount -> "Enter an amount greater than $0, with no more than 2 decimal places."; payer -> "Choose who paid."; split none -> "Select at least one person to split this expense between." Keep typed. If no people -> add person. Focus first invalid for usability. Tests may click and check error. Do focus input. On success clear desc & amount, payer default previous? reset to first? Native form reset could checkbox. I can set desc/amount empty, rebuild split all checked, payer current perhaps preserve. Requirement everyone selected by default each new expense, set all checked. Focus desc. Show perhaps status live "Expense added." Not needed. Render all could reconstruct splits and wipe typed on deleting expense? renderForm preserving.
State render() calls renderPeople, renderExpenseControls, renderExpenses, renderSummary, update counts. On expense success set a `resetSplit=true` flag? Simpler functions accept {resetSplit=false}; after success manually clear desc amount and call render({resetSplit:true}); controls render checked all. Add person call render normal new checked. Remove expense normal preserve.

Payer select dynamic DOM. Setting value previous if still exists else first. If current value blank and people -> first. On initial no people add disabled option "Add someone first" value "". Option value person's name exactly. For all options text name.
Split container checkbox values exact. Each id using index not name safe. label wraps input and span. New checkbox default all. `checked` property. Should have tests locate `[data-testid=expense-split] input[type=checkbox]` values.

Balances compute each render. Use map name -> {paid, share}. Since exact names. For each expense if payer valid. split entries stored. Could store shares? At add, create split array and amount. Loaded state sanitize. Distribution function:
function sharesFor(expense) {
 const selected = state.people.filter(name => expense.split.includes(name)); // guarantees trip order even loaded
 const base=Math.floor(amount/selected.length), rem=amount%selected.length
 map selected.forEach((name,i)=> base+(i<rem?1:0))
}
If person order same and split selected in order. good.
If stored old split missing current no removal of people. Use selected.
Total shares add exact.

Balance formatting:
const value=document.createElement('strong'); value.className...
if cents>0 value.textContent=`+${formatMoney(cents)}`; desc "owed to you"? Should have each person balance: "Ana is owed +$..." clear. Row name + small "is owed" + amount.
data-testid balance on article row and data-person, data-cents. Tests may do textContent expecting format. Fine.
Positive wording "is owed", negative "owes", zero "is even".
Top balance heading "Balances" and caption "Paid minus each person's share."
Could include net group check "Balances always add up to $0.00."

Settle list:
div data-testid transfer data...; visual names and amount. E.g. `<span><strong>Ben</strong> pays <strong>Ana</strong></span><strong>$...</strong>`. Add arrow icon aria hidden. At mobile wrap.
If nonzero but transfers works.
Total expenses display in log header. format money.

Expenses item: article with top desc amount; meta `Paid by Ana` and `Split 3 ways: Ana, Ben, Cid` plus shares perhaps user wants who split between. Show all names. Newest first. Each amount format. Remove button icon + "Remove" visible; at mobile. `data-testid expense`.
Each split equal but remainders could be useful not needed.
Empty states with icon inline svg? Use CSS simple.

Design details: top navy strip body. Main max width. Header dark navy block extends full viewport? body header outside main? Requirement main wrapping app. Could `main data-testid=app` entire. `header.topbar` full width via background; inside .shell. Main background. Header logo white, mark signal. Sub badge. Content shell. Header h? h1 in content. Body no horizontal. Card border-radius 18, subtle shadow, border. Signal for primary actions. Secondary button navy? Add person navy. Add expense signal. Different hierarchy. Use buttons same .button .button-primary. Add person perhaps harbour to keep signal for final. Icons inline svg decorative.
Fonts link preconnect optional. Use `font-family:'DM Sans',...`.
Amount field prefix position and padding. Ensure accessible visible label.
Header top small CAD badge contrast.
Custom checkbox accent-color #1F3A4D; width 18.
Focus `:focus-visible {outline:3px solid #D95A3C; outline-offset:3px}` on navy perhaps contrast? Signal against navy perhaps low; add white box shadow? `outline: 3px solid #D86A4E; outline-offset: 3px` visible enough. Could use #C2462B on white contrast ~4.8. On navy header no focusable perhaps.
Buttons hover transform none calm, darkens.
Responsive breakpoint 900 grid 1 col, aside not sticky. 560 padding and forms stack. At 360 no horizontal. Use min-width:0 all.
No horizontal due `.amount-wrap` etc.
Use `overflow-wrap:anywhere` on user content.
Touch targets min 44px.

localStorage load initial. If corrupted state fallback. Data IDs using crypto.randomUUID if available else Date+random. Newest first unshift. Rendering newest as state order. On loaded perhaps preserve.
Storage key `even-keel:trip:v1`.
Could offer reset trip? Not required avoid.
Footer "Nothing leaves this browser. Saved on this device." good trust. Local storage explicitly. A tiny dot "Saved locally" status. Save failure could change "Couldn't save on this device" but not necessary; implement persistent status with id save-status. On load header says "Saved on this device"; when save catch "Couldn’t save on this device". aria-live polite.

Potential automated tests and semantics:
- They may add person via fill and click then count. render people updates.
- Add person duplicate error selection `data-testid=form-error` unique. On person error p data attr. Expense error hidden no attr. Good.
- They may query error after valid expect count 0. Success calls hideError(personError) etc. Add success clear all errors? show/hide. I'll have `clearErrors()` at start each submit? On person submit, clearErrors removes both. On expense submit, clearErrors. On input, hide specific. If hidden errors no data-testid. Great.
- Add expense amount type fill via locator. type=text accepted.
- `expense-split` container persists. On render controls children replaced. test handles reacquire.
- Selected all by default after add person: previous existing none => all. Add second person: existing values [Ana], checked [Ana]; new Bob not in existing => checked true. Great.
- If user unchecked Bob then adds person Carla: existing values Ana Bob, checked Ana; Ana true, Bob false, Carla true. good.
- After successful expense reset all true.
- Payer option value exact, good.
- If expense invalid due no split, render not called so typed preserved.
- Remove button in each expense data attr.
- balances data-person exact case, cents signed.
- transfer algorithm exactly <= n-1. Positive transfer data-cents.
- Names case duplicate uses `.toLocaleLowerCase()` perhaps Turkish edge not tested. Use `.toLowerCase()`.
- Amount regex accepts "01.00" cents 100. Fine. "1." rejected. At most 2 decimals. `1e2` reject. Whitespace trim accepted. Negative rejected. zero .00 rejected. `.50` accepted. Input required attributes? Desc `required`, amount `required`; native browser validation could intercept submit and no custom error if using form submit and attributes. I should use `novalidate` on forms to control. Add required for semantics but novalidate. Name input required. Amount pattern perhaps no need.
- If tests call click Add expense with blank, custom shows desc. good.
- Buttons type submit.
- Forms inline.
- Enter in person field works. Enter in desc submits expense; good.
- Expense payer select options when no people disabled and add disabled.
- LocalStorage save after state changes. On reload, desc amount typed not required. State safe.

Potential strict balance total using integer: Paid and share. Example amount 100 split 3 in order Ana,Bob,Cid => base33 rem1 Ana34. payer Bob: balances Ana -34, Bob 67, Cid -33. transfers Ana->Bob34, Cid->Bob33. yes. At most 2 vs 3 nonzero n-1. Greedy people order debtors and creditors. Should have no zero transfer.

Settle algorithm arrays: balances positive credit, negative debt. debtors = {name, amount:-cents}, creditors {name, amount:cents}. while i/j; if 0 advance. transfer min. decrement. push. Floating none.

Load sanitization robust:
function loadState(){
 try parse; if !obj return empty;
 const people=[]; for p of raw.people if typeof string and trim and unique case. Should preserve original trimmed.
 const expenses=[]; for e raw.expenses if object and desc string trim, amount integer positive safe, payer in people, split array at least1 valid unique; use people.filter(p=>split.includes(p)), if none skip. id string or random. unshift? preserve array. Use e.amount perhaps property cents. I'll call amountCents consistently.
} catch ...
}
State people no rename/removal.
Storage parse no version issues.

render functions text. Use utility:
function node(tag,className,text) ...
Avoid repeated innerHTML dynamic. Static icons can `button.innerHTML` fixed plus span dynamic? aria-label dynamic set, text simple. Build `span` etc.

Could include avatar initials `Array.from(name.trim())[0].toUpperCase()` handles. Each person list `ol`. `data-testid person` on li. Display count index "1" perhaps initial. Names order clear (leftover distribution order). Add helper "Share remainders follow this order." That conveys fairness. People list shows numbers, supports brand. Use avatar initials and order? Could just number index small, name. The split remainder rule uses order added; helper "If cents don't divide evenly, extras go one each in this order." Calm specific. Good.

Expense split UI checkboxes list in grid 2 columns desktop, 1 narrow. Every checkbox label visible. Container data-testid. fieldset no error data.
No checkboxes if no people and helper outside. Fieldset disabled if none? Add button disabled. Could disable select.

Header total stat? Add overview strip under title:
h1 "Your trip, in balance."
p "Add people, log shared costs, and see exactly who owes whom."
Stats `.trip-meta` "0 people" "No expenses yet" "$0.00 logged". Not needed but polished. Use title row with pill "Canadian dollars".
Perhaps avoid duplicate CAD badge header. Header brand with simple scales icon. Right status "Saved locally". Intro h1 "Trip expenses, without the guesswork." Voice calm.
Product designer: Warm neutral background, navy header, large serif title, orange accent line. Cards with section numbers.
Section headings h2 and counts.

Should have final HTML perhaps 1000 lines but desired manageable. I have enough. Ensure no explanation.

I'll design CSS carefully:

:root colors
--harbour #1F3A4D;
--harbour-dark #142B3A;
--signal #C2462B;
--signal-dark #9F351F;
--paper #F5F2EC;
--card #FFFEFA;
--ink #1F3A4D;
--muted #536672;
--line #D8DFDC;
--soft-blue #EAF0F2;
--soft-signal #F9E9E3;
--positive #21614F (green?) Palette around navy/orange. Positive owed use harbour or green #23614F contrast. Negative owes signal-dark. Zero muted.
* box-sizing border-box
body margin0 min-width:320? Requirement 360; avoid min width perhaps.
button,input,select font inherit.
button cursor pointer disabled not-allowed opacity.
:focus-visible outline...
.topbar background harbour color white border-bottom 4px solid signal perhaps.
.topbar-inner maxwidth 1180 margin auto min-height 76 display flex.
.brand display flex.
.logo-mark width 40 etc inline SVG currentColor. Brand text Newsreader 30.
.brand-tag perhaps uppercase 11 letter spacing.
.local-status background rgba white .1 border. At mobile hide status detail? Text "Saved locally" fits 360 with logo width 150 + status 110 + gap/padding 32 = 292 good.
.content max-width 1180 padding 36 24 64.
.intro margin-bottom 28 max width. eyebrow.
h1 clamp 2rem..3.1 font Newsreader weight 600 letter -.02 margin.
.intro p.
.layout display grid grid-template-columns minmax(0,1.55fr) minmax(280px,.9fr) gap24 align start.
.primary display grid gap24 minwidth0
.summary display grid gap24 position sticky top20
.card background etc padding 24 border radius 18 box shadow 0 8px 24px rgb(... .04).
.section-head display flex justify-between align-start gap; margin bottom.
h2 DM Sans 19 weight700 perhaps not serif.
.section-kicker small.
.count-badge etc.
.people-form .field-row display grid columns 1fr auto. label above full? form label visible. Markup label then div controls. `.inline-controls`.
.input min-height 48 border 1px solid #A9B6B8 background white color ink border radius10 padding.
.input:hover border etc. focus border perhaps.
button minheight 46 padding 12 18 border radius 10 fontweight 700.
.button-signal etc.
.person-list list-style none display grid gap 8 margin. person item display flex align center gap 12 padding 10 12 background soft etc. order badge width 32. people empty dashed area.
.empty padding etc.
.divider? expense form fields gap18.
.form-grid two columns desc full? desc full; amount and payer two col.
.field label display block font 13 weight700 margin-bottom7. `.hint`.
.amount-control position relative, prefix absolute left 14; input width100 padding-left30.
select appearance? Native arrow okay. background white.
fieldset border0 padding0 margin0 min-width0; legend label style. split-list display grid columns repeat(2,minmax(0,1fr)) gap8 margin-top10.
.split-option display flex etc border background, cursor pointer; input flex none width18 height18 margin0 accent-color. `:has(input:checked)` supported modern but can add for style. Use `.split-option:has(input:checked)` border navy background. Accessibility doesn't rely. Could avoid compatibility but fine. JS class? CSS :has now. no issue.
.split-option span overflow-wrap anywhere.
.expense-actions border-top etc display flex justify-between align center; hint.
.form-error background soft signal border-left 3px solid signal color #8C2F1C padding 10 12 margin etc font-size14. [hidden]{display:none!important}.
Expense list display grid gap12.
.expense-item border 1px solid line border-radius14 padding16 background white.
.expense-top flex justify-between gap. h3 font size16 overflow.
.expense-amount font variant tabular, white-space nowrap fontweight700.
.expense-meta display grid gap4 margin top 10 font size14 color muted.
.meta strong color ink.
.expense-footer display flex justify-between align center margin top12; split detail perhaps meta. Remove at top right? Each item top amount and remove button. Layout:

div expense-top: div title+paid, div amount
div split line
div actions: small "Equal split · 3 people" and remove. Fine.
Delete button background transparent color #943A28 border etc min-height 38 (accessibility target 44 recommended use 44).
Balance list no bullet.
.balance-item display grid grid-template-columns minmax(0,1fr) auto align center gap; padding 14 0 border-bottom. data attrs.
.balance-person strong and small display. balance-value text-align right font.
Zero etc.
.settle-card background harbour color white perhaps distinct and strong. If dark, h2 white, muted #D7E1E6. Transfer cards white-ish. Empty text. Anchor colour. Settle up card dark; transfers data rows background #FFFEFA color ink. Great.
.settle-list display grid gap10.
.transfer padding14 background #fff border-radius12 display flex justify-between gap; color ink.
.transfer-route etc.
.transfer small label "pays". transfer amount signal dark.
.dark .empty border color rgba etc.
Totals small.
Footer .privacy-note display flex etc.
Media <=920 one col summary static; summary grid 2 cols? At tablet 900 summary 2 cards columns could be nice; at 600 one. `.summary { position:static }` and at 920 `grid-template-columns:repeat(2,minmax(0,1fr))`; then <=640 one. But DOM aside balances+settle. Works.
At mobile content padding 24 14, card padding18. h1 34. inline controls grid 1 col, button full width. form-grid 1. split list 1 perhaps at 360. Expense top flex wrap. topbar padding 16.
At 360 amount, no overflow. Long names wrap.

Google fonts URL: `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap`. In HTML href ampersand should `&amp;`. Only external resource allowed. Preconnect perhaps to fonts.gstatic.com external resource? It's not resource per se, allowed Google Fonts. Fine can omit preconnect to strict only stylesheet.
Inline SVG icons no external.

JS structure in IIFE 'use strict'. DOM references after body script end.

Save status update perhaps saveState called initial? Do not save at load. `saveState` set text. Header icon. `statusText.textContent = 'Saved on this device'` default. On success after mutation set same. On failure message. Fine.

Error management:
const errorRegions=[personError,expenseError];
function clearErrors(except) {
 for each if !== except hideError
}
function showError(region,message,fields){
 clearErrors(region)? If I clear except then previous region perhaps active remains if previous same. set text, hidden false, attr. region.setAttribute('role','alert') static role fine.
 fields for aria invalid set true. Could clear aria invalid on all form inputs at start of submission.
}
function hideError(region){ region.hidden=true; region.removeAttribute('data-testid'); region.textContent=''; }
`clearErrors()` all.
Input listeners: personInput input -> hideError(personError); remove aria-invalid. Expense desc/amount input -> if expense error visible hide. payer change, split change delegate hide. Clearing error when any edit okay.
If show new expense error clear person errors. This means only one active. Good.
After person success clearErrors and person aria false.
On expense submit clearErrors then validate. When `showError` calls clearErrors? Could simply clearErrors before and show doesn't. Fine.
`showError` sets data attr. If two? no.
Error region has `aria-live=polite`, hidden. role alert perhaps inserted. good.
`aria-describedby="person-name-hint person-error"` hidden referenced allowed.
Expense error shared description. Add `aria-describedby` on desc includes error. Amount hint etc. Payer.
Focus invalid after show.
Set `aria-invalid` only field relevant. Clear in clearFormInvalid().

Person duplicate error message uses name trimmed: if empty; duplicate `Someone named “${name}” is already on the trip. Names must be unique.` Inline. For case preserving, textContent via error safe. Keep input as typed.
Success state.people.push(name), save, personInput.value='', render(); focus.

renderExpenseControls(resetSplit=false):
const select=...
const previousPayer=select.value;
const oldBoxes=Array.from(splitContainer.querySelectorAll('input'));
const had=oldBoxes.length>0;
const previouslyChecked = new Set(oldBoxes.filter.checked.map.value)
const known=new Set(oldBoxes.map.value)
select.replaceChildren()
if no people option...
else for ...
select.disabled = no
let payer = state.people.includes(previousPayer)? prev : state.people[0]||''
select.value=payer
splitContainer.replaceChildren()
state.people.forEach((name,index)=>{
 label...
 checkbox.value=name; checkbox.checked= resetSplit || !had || previouslyChecked.has(name)||!known.has(name)
...
})
addExpenseButton.disabled = no.
If resetSplit after success payer preserved previous. okay.
splitContainer event delegation persists container.
On initial no old boxes and no people then add first: oldBoxes 0 => had false all checked.
If state people but no old boxes initial all.
When remove expense render controls resets? previous states preserve.
People list count update `peopleCount.textContent = `${n} ${n===1?'person':'people'}``.
Expense header total count.
Intro stats perhaps IDs tripPeopleStat, tripTotalStat. Could update. Perhaps header title side trip stats.
Markup intro bottom `.ledger-strip` with total etc:
- peopleStat strong id
- expenseTotalStat
- outstanding? Avoid duplicative. Could show simple `"Canadian dollars"` badge next to h1. Enough.

renderExpenses:
list.replaceChildren
empty.hidden = len>0, list.hidden = len===0? if hidden test count unaffected. Use no hidden list? fine.
for exp of state.expenses (newest first)
article set dataset.testid='expense' => `expense.dataset.testid` maps data-testid? DOMStringMap key `testid` yields data-testid yes. Safer setAttribute.
Title h3 text desc.
Amount.
Paid by: create p with text `Paid by ` then strong name.
Split line: `Split between ` then strong names.join(', ') perhaps all in strong.
Bottom small `${expense.split.length} ${...} · equal shares`; split array perhaps store order. 
Delete click closure exp.id state.expenses=filter save render. Focus management after remove: ideally focus add expense or next remove? Requirement focus always visible not focus management. Set focus to log heading? Could be disruptive tests. Just button click removes focused node and focus body, okay. Better focus section h2 with tabindex -1 perhaps not needed.
Each expense IDs unique.

renderSummary:
const balances=calculateBalances() returns state.people.map.
list empty hidden etc.
for balance create li set attr.
value class negative/positive.
row person details: strong name; small text. For positive `${name} is owed`? small just "is owed". Negative "owes". Show amount plus or minus.
If zero value `$0.00`.
Note group total "Paid − shared costs" etc.
Settle empty:
if no people "Add people to see transfers."
else if no expenses "Log an expense to see who owes whom."
else "Everyone is even. No transfers needed."
Even if expenses but all balances zero.
Settle list hidden accordingly.
Header transfer count perhaps settleCount `0 transfers` etc.
Balance empty with text "Add people to see balances." When people all zero list still show everyone balances.
Expense total = reduce cents, safe perhaps > safe no.
Stats total perhaps `tripTotal` at intro "0.00 logged". I'll include compact `overview` with total and counts? More JS not hard.
Markup title area right `.trip-total`: span "Trip total" strong id trip-total "$0.00". This adds visual hierarchy. On mobile fits. Intro display flex justify-between align-end. Total card no need.
h1 "A fair trip, down to the cent." Calm specific and brand. p "Add your people, log shared costs, and settle up in Canadian dollars." Good.
Trip total box white border left perhaps.
Main top eyebrow "SHARED EXPENSE LEDGER". Header brand Even Keel. App itself.

Could make expense list before add form? Workflow add form then list. Fine.

Potential tests identify visible balance text sign; no issues.
Money format `formatter.format(cents/100)` uses `-CAD`? I use absolute for signed.
`formatMoney` for all amounts positive.
No floating math inaccuracies beyond /100 formatter okay.
Amount parse:
function parseAmount(raw) {
 const value=raw.trim();
 if(!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value)) return null;
 const [wholePart, frac=''] = value.split('.');
 const whole=wholePart || '0';
 const cents=Number(whole)*100 + Number(frac.padEnd(2,'0')||0);
 if(!Number.isSafeInteger(cents)||cents<=0) return null;
 return cents;
}
If giant Number whole infinity, not safe. Good.
Expense description `.trim()`, store trimmed. Keep typed if invalid. On success cleared.
Name duplicates ignoring case after trim. Unicode lower. local state.
No remove person, okay.

Accessibility:
- each input has label: person name label for; desc label; amount label; payer label; checkboxes labels. Buttons text.
- visible focus.
- errors aria.
- section headings.
- list use ol/ul.
- color contrast: `.hint` #586B76 on white ~5.3. Dark card `.section-subtitle` #D9E3E8. Badge on dark. Positive #1E6651 on white >6.4. Negative #A33B25 >6 perhaps. Error #8F311E.
- Placeholder contrast not crucial, labels visible.
- Remove button signal dark.
- disabled opacity but no content requirement.

At 360 `.topbar-inner` brand status perhaps fit: padding 0 16 leaves328. Brand icon 34 + gap10 + word ~102 =146; save status icon 8 + text ~106 + padding20=134; gap12 total292 fits. Great.
Main padding 28 14 =>332. Card padding18 =>296. Split list one col. Amount+payer stack at <=560. Person input controls stack. Expense amount and title top flex could amount push; `.expense-top {flex-wrap:wrap}` amount margin-left auto. Long desc max width. Remove button full? no.
Transfer row flex wrap; amount no overflow.
Currency huge values could overflow due nowrap; use font-size and overflow-wrap? A valid huge amount `$...` could exceed. requirement 360 normal. Set `.expense-amount {white-space:nowrap; max-width:100%;}` at small flex. Can overflow if 20 digits but Number safe ~16, formatted 22 char ~200px fits 296.
Balance long name min width 0, value max. okay.

Use `min-width:0` in grid children.

Could include `autocomplete="off"` on name and desc? person's name autocomplete name perhaps not relevant. Amount input inputmode decimal.
Form submit add person and expense.

Footer "Saved only in this browser · Amounts in CAD" perhaps repeated.

Should have final output only. Should inspect for invalid use `data-testid` static errors. Markup `<p class="form-error" id="person-error" aria-live="polite" hidden></p>` no attr initially. Show sets. Good.
If tests expect `form-error` while shown, yes.
Role alert perhaps set static role; hidden no issue.

One subtle issue default split checkboxes after adding a person: person form render -> renderExpenseControls. old checkboxes from previous, newly added checked. Good.
When loading page, `render()` previous controls no boxes and all checked. localStorage.
Payer option values can duplicate? names unique.
Expense list split between names data from storage valid.
Order expenses newest first using unshift.
Deletion saves.

At most n-1 transfer: If rounding zeros and floating none.
All balances net zero mathematically.
Remainder one each selected order: base+1 for i<remainder, yes if remainder less n. expense.split built state.people.filter checked ensures order.
If split all and amount cents 100, shares 34,33,33.
Total share map.

Settle greedy list people order. Example creditors [A100], debtors [B60,C40] -> B->A60 C->A40 2 n-1.
Data transfer cents positive.
Text amount.

"Total they paid minus their total share" balances include expenses where not split. yes.
People with zero included data balance.

"Useful empty states before there are people or expenses." People empty, expense form no people message, expense empty, balances empty, settle empty. Good.

No marketing overkill.

Potential localStorage tests start with existing weird storage from previous test. They may clear. Fine.
Storage key perhaps they reload and expect. Good.

Should status "Saved locally" even localStorage unavailable initial, but save updates after mutation. fine.

No external scripts, only Google Fonts link.

Could use inline SVG for remove etc. Simpler text × with aria-hidden. Button content `Remove` no icons needed.

I'll compose the response. Ensure JS no template injection except textContent. Static `innerHTML` not needed.

Helper `make`:
function make(tag, className, text) { const n=document.createElement(tag); if(className)n.className=className; if(text!==undefined)n.textContent=text; return n; }

Rendering expense meta:
const paidLine = make('p','expense-meta-line'); paidLine.append('Paid by ',strong)
`append` supported.
Split list names all.
Title attribute? no.

People list ol; each li data.
Empty person uses div.

Counts plural helper.
`list.hidden=...` global CSS `[hidden]`.
Balance list hidden empty.
`settleList.hidden`.
Section `aria-labelledby`.
`trip-total` update.

Local load generating IDs using `makeId` uses crypto perhaps on file:// crypto exists. `globalThis.crypto && typeof`.
Parse raw e.id duplicates irrelevant. amount integer. Description required.
If raw expenses newest order saved.
When localStorage access throws state fallback.
Save status reference defined before load? Script refs then load state. Good.

Clear error when input:
personName.addEventListener...
expenseDesc/amount.
payerSelect change.
splitContainer change.
`clearFieldValidity` sets all [aria-invalid] false in app. When input just own false.
On submit expense clearErrors and invalid all.
When error no people focus desc? Validation order people first perhaps:
if state.people.length===0 show "Add at least one person before logging an expense." and personName.focus. But add button disabled means not called. Fine.
Then desc, amount, payer, selected.
If desc invalid set desc. amount invalid parse. selected computed after payer.
Description input required attribute, amount required, payer required but form novalidate.
Expense button disabled no people.
Person name input max? none.

After successful expense state.expenses.unshift({id,...}) and save. Clear values then render(true). `render` signature options? Define `function render(resetSplit = false)` and calls. Person success render(false). Expense success render(true). remove render(false). Initial render(true) all.
When render sets `document.title` no need.

Focus after add expense desc. Good.
After add person input.
On delete no error clear, okay.

Form errors on remove remain perhaps not issue.
ARIA live saved status on every save same text perhaps no announce.

Balance value negative uses Unicode minus `−` (not hyphen). data-cents regular negative.
Positive `+`.
`balance-item.classList.add`.
Row small e.g. "owes overall" and "is owed overall". Good.
Settle card subtitle "A short path to everyone being even." at most n-1. Could explicitly "No extra transfers.".
Settle header badge with transfer count perhaps contrast on dark.

Footer text.

CSS for button signal white contrast check C2462B luminance perhaps I'll calculate exact: #C2 194 srgb .7605 -> lin ((.7605+.055)/1.055=0.773)^2.4=.539; G70 .2745 -> (.311)^2.4=.0605; B43 .1686 ->(.2119)^2.4=.0241. lum .2126*.539=.1146 + .7152*.0605=.0433 + .0722*.0241=.0017 total .1596, contrast (1.05)/(.2096)=5.009. good.
Signal dark #9F351F white high.
Harbour white high.
Muted #536672 luminance ~.13 =>5.9.
Soft signal background.
Focus outline signal on signal button not visible same color; outline offset 3 with paper gap perhaps visible. Add `box-shadow:0 0 0 2px #FFFEFA`? Global focus `outline:3px solid #C2462B; outline-offset:3px`, on signal button outline separated by paper 3px, visible. Good.
Dark settle card no focusable.
Links none.

Responsive aside at 920 grid two; `.settle-card` dark.
At 640 one.
Desktop main width 1180. Header content same.

Do I need app `main` element exactly wrapping entire app, yes body <main data-testid app> ... </main>. No other outer content. Good.

Potential semantics main contains header topbar okay.
H1 one.

QA selectors exactly:
- data-testid="person" each li
- expense-payer select
- expense-split container div containing checkboxes value name
- expense each article
- delete-expense button
- balance each li plus attrs
- transfer each li
- form-error dynamically
All exact.

No data-testid app elsewhere.

One issue tests may inspect option value using selectOption('Ana'), works.
Tests may use check({force?}) labels.
Newest first after add render state unshift.

"Amount required >0 at most 2 decimal places": `.5` okay. "1,000" rejected though formatter examples comma; typical numeric entry no commas expected.
Could allow leading +? no.
Name all whitespace rejected.
Case-insensitive duplicates trimming.
Error keeps amount desc and selections on invalid (no render). yes.
If invalid desc and amount, first error only clear.
Successful expense resets all default.

Storage saves people and expenses. Great.

Now output code.