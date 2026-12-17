I need build complete HTML. I'll respond HTML only. Should think design implementation robust QA.

I need create polished responsive app, no ext except Google fonts. Use plain. Should have data localStorage. People names unique trim, empty error. Expense required desc trimmed? yes required. Amount >0 max 2 decimals valid numeric. payer one, split >=1. Inline messages data-testid form-error while shown. Preserve invalid expense. Keep amount text? use input type text inputmode decimal to allow regex. All defaults everyone selected, when new people added default selected perhaps for expense form, yes. Payer select options values names. On adding person re-render selects preserving? I'll manage.

Expenses newest first, remove. Balances cents per person. Split leftovers by selected order added to trip. store id, desc, amountCents, payer, split array perhaps shares? Should compute shares deterministic order via people current order. People no removal required. Use integer cents. Parse amount strict regex allowing commas? Keep simple /^\d+(?:\.\d{1,2})?$/, allow .50? Could support (?:\d+(?:\.\d{1,2})?|\.\d{1,2}), disallow negatives, exponential. Amount >0. Number safe. parse remove dot. Trim. If invalid clear error. Should preserve what typed, select values and checked states on failed submission; rendering might overwrite. Best handle submit validate before render, no state change on fail. Use DOM form submit event and button. People form error and expense errors separate data-testid both possibly shown. Any inline validation while shown data-testid. Good.

Settle algorithm max n-1 transfers for nonzero balances. Standard greedy two-pointer debtors/creditors, at most n-1 unless zero rounding (all sums zero) good. Sort deterministic? People order, perhaps biggest. Balances exact cents. Positive owed. Use arrays creditors positive and debtors negative in people order. Greedy two pointer. Number transfers <= m+n-1 <= nonzero-1. Each positive transfer. Show "Ana pays Ben" with amount. data attributes exact.

Accessibility: visible labels, focus visible. People list perhaps list. Split checkboxes each visible label. Buttons keyboard. Remove named aria. Expense list newest first. data-testid. Live messages role alert. Balance signs text, class color but readable. Money formatter. Empty states. Design high-quality: Harbour navy #1F3A4D, signal #C2462B. Warm cream background #F7F4EE, cards white/offwhite, sea glass accent #DDE7E3, muted #5C6B72 must contrast. Typeface Google fonts e.g. "DM Sans" body and "Newsreader" headings? Brand quietly confident, trustworthy. Perhaps "Manrope" body + "Fraunces" title? Strong product designer: use "Source Sans 3" and "Lora"? Google fonts external stylesheet only allowed. Could use "DM Sans" for UI and "Instrument Serif" for title? Instrument Serif has nice editorial but tool personality. "Sora" too tech. "IBM Plex Sans" and "IBM Plex Serif" feels steady. Use "DM Sans" and "Lora" perhaps. Heading "Even Keel" serif in "Newsreader" (calm editorial), body "DM Sans". Hero top compact brand. Logo simple CSS/SVG? Inline svg allowed. Boat/keel icon line with waves. Header brand small, main app max 1180. Hero headline "Sort out the trip, not the friendships." perhaps marketing-ish? Scope tool not marketing, keep utility heading "Trip expenses, all even." and sub "Add your crew, log what you paid, and see who owes whom." Balanced. Tool sections.

Layout: header top brand with icon and "Even Keel" and small CAD indicator perhaps. main with trip summary. Left column people and expense entry, right summary and expense list? Should mobile order sensible. Desktop top grid perhaps people card (left narrow) + balances card right, add expense wide? Better 2-column main workspace: left 5fr contains add expense and expenses, right 7? Let's imagine.

At 1180:
header brand top 28. main intro title and small status pill (n people · n expenses).
grid 12 columns: left column 4 (People card then Balances card), right 8 (Add expense card then Expenses card then Settle up? Balances and settle should visible). Could do:
top row grid: People panel 4, Add expense panel 8
bottom: Balances 5, Settle up 7? expenses below full.
But UX: add people, add expense. Summary right? Design deliberate:
App grid desktop:
left sidebar .rail (people, balances)
right .flow (add expense, expenses)
settle up full or in rail after balances. On desktop with many people okay. On mobile stacked people -> add expense -> balances -> settle -> expenses perhaps summary after entry. Use CSS grid named areas with cards.
At >900:
main workspace grid columns minmax(280, .78fr) minmax(0,1.6fr); areas:
"people entry"
"balances expenses"
"settle expenses"
align start. At mobile single: people, entry, balances, settle, expenses.
Cards with border #dedfd8, box shadow subtle. Page warm background with subtle radial perhaps no gradients? Avoid default look. Header top border/keel accent. Top intro.
People card add inline flex input + button. Add button signal. Each person row initial avatar color? initial circles navy light, name. Person count small. List no delete.
Payer select; split chips checkboxes in bordered 2-column? Container grid each label with input. Use accent-color harbour, all checked. Select all / clear? Optional buttons "Everyone" link type button. Should handle when re-render preserving check states. Initial no people empty state and disabled expense inputs? If no people, adding expense invalid. Better expense form disabled fieldset until people? Tests may add person first. Disabled inputs potentially testers locate okay. But when no people clear empty state. If disabled all with no people, appropriate. Yet form amount and desc typed? Not necessary. Avoid fieldset disabled because automated tests might attempt invalid expense before people; could show error "Add at least one person..." and preserve. Keep controls enabled except payer no options. Split container has empty text. Add expense button works error. When people exist defaults all checked.

Newest first list expenses. Each expense card not nested card heavy: article row with desc + amount top, metadata "Paid by Ana · Split 3 ways", list names. Remove button with accessible label. data-testid expense article. Names split all visible. Could show "Split between Ana, Ben, and..." but requirement who split between => full names. Use <p>. Amount formatted. Delete text "Remove" with icon optional. Keyboard.
Balances list data-testid balance plus data-person cents. Each item includes name and amount. Positive "+$..." vs formatter negative "-$". Requirement balance total; could use money formatter on abs and prefix + for positive, "−" for negative. data cents signed. Text label "is owed" / "owes" / "even". Zero state. Total check "Balances always add up to $0.00" footer perhaps.
Settle empty if no balances nonzero: before expenses "Log an expense to see how to settle up." If everyone even "You're all even. No transfers needed." Owing normal note "A transfer is just a way to get back to even." Use list transfers with numbering? Rows "Ana → Ben" and amount, description "Ana pays Ben". Data attrs.
Header perhaps "CAD · Canadian dollars" tag.

localStorage key even-keel-v1. State {people: [], expenses: []}. Save every add/delete. Expense IDs using crypto.randomUUID fallback Date.now + random. Load robust validate data. Could preserve arbitrary XSS? use textContent everywhere, no innerHTML with state. Static innerHTML okay but can build DOM. Use template? I'll create helper el. Avoid injection.

Rendering:
const peopleList, etc. state loaded. Functions renderPeople perhaps re-render all and dependent form options. Should preserve user input on unrelated actions. People add calls syncPeopleDependentControls; preserve payer previous value if still exists (people only add) and checked states? Requirements everyone selected by default. After add person, should new person selected default; preserve unchecked existing perhaps yes. Build selected set from current checkboxes, then append all? On initial form all selected. When add, checked = !hadControls ? true : existingSelection.has(name) OR new person true? "everyone is selected by default" likely every render all selected? Automated tests after adding multiple people may inspect all checked. If each add re-render and preserve checks, new checked true, existing all initially true. Fine. If user unchecks someone then adds new person, keep unchecked. Reasonable.
Payer default first person if no previous valid.
renderFormPeople:
const previousPayer = payer.value;
const previouslyHadPeople = payer.options.length>0 perhaps.
const selected = new Set(checkbox checked values);
const hadCheckboxes = query length>0;
payer.replaceChildren options state.people. If previous exists use it else first. split container empty state or checkboxes; checked = hadCheckboxes ? selected.has(name) : true. But on page reload state people exists and DOM none => all selected, correct. After adding person, previous checked values all previous, new name not selected -> would false. Should track previousPeople names and checked = previousPeople.includes(name)? selected.has(name): true. Could simply checked = hadCheckboxes ? (!previousPeople.includes(name) || selected.has(name)) : true. priorPeople set from payer options. Good.
After successfully adding expense, reset desc, amount, set payer first or keep payer? Keep payer perhaps convenience, set all split checked, focus desc. Error cleared. render all lists and balances but avoid re-render people form unexpectedly? Add expense calls renderTrip() and reset then sync controls? Should structure.

Central render():
renderPeople()
renderExpenseControls() preserving
renderExpenses()
renderBalances()
renderSettlement()
renderHeaderStats()
Could call after state changes. On people add, name input cleared, render. On expense add, state update, save, clear inputs, clear error, render with a flag resetSplits? If renderExpenseControls preserving existing selections from submission (perhaps subset) but after successful expense perhaps should reset everyone default. Set a `resetExpenseSplit` or manually after render check all. Easiest `render({resetSplit:false})`; on expense add after state update and clear call renderAll({resetSplit:true}). `renderExpenseControls(resetSplit)` checked = resetSplit true. Payer keep previous if valid.
On page load renderAll resetSplit true.

When person add, clear person error. Name invalid show message inline and aria-invalid true, focus input. Reject duplicate case insensitive. Names trimmed whitespace internal unchanged. `nameInput.value.trim()` only ends. Message "Enter a name." / "Ana is already on the trip. Names are not case-sensitive." Should clear error on input? Could clear when typing to not stale. On input hide error. Requirement clear inline while rejected. If clear on input standard. Message container dynamic `<p class=form-error data-testid=form-error role=alert hidden>`; "while shown" attribute perhaps when hidden should not have data-testid? They might query and hidden? It says any inline validation message, while shown data-testid. Keeping hidden attribute plus testid okay likely, but tests could locate visible. Better single p with data-testid always hidden when none. Automated test after invalid uses getByTestId and sees. If two forms messages, duplicates only when both shown. Fine.
setError(form,type,message). I'll have `<p id="people-error" class="form-error" data-testid="form-error" role="alert" hidden></p>`, same expense.
On input clear associated. On select change no need. Expense split change clear error perhaps.
`aria-describedby` includes hint and error; when hidden okay.

Expense validation order:
if state.people.length===0 error "Add at least one person before logging an expense."
desc trim empty "Add a description for this expense."
amount raw trim. regex and safe. "Enter an amount greater than $0, with no more than 2 decimal places." differentiate. amountCents <=0 message.
payer value exists. If no "Choose who paid."
split from checked values. If none "Select at least one person to split this expense."
Should keep typed on reject. Do not render on invalid. Good.
Amount parse to cents exact: raw `^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$` but \d+ alternative covers integer. Could allow "1."? at most 2 decimals, `1.` could be acceptable? Use `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`; 1. not accepted. clear. cents: const [whole, frac=''] = raw.split('.'); if starts '.' whole='0'; cents=Number(whole)*100+Number(frac.padEnd(2,'0')||0); Number safe < MAX. Avoid amount huge causing invalid state; require safe integer and <= perhaps 1e12? `Number.isSafeInteger(cents)` else error "Enter a smaller amount." Amount required >0. `"0001.20"` okay. `parse` no commas. type text no browser validation blocking custom. `novalidate` on forms.

Balances:
Map person =>0. For each expense if payer exists add amount. Determine selected = expense.split.filter(p=>state.people includes). If no selected skip legacy. amount split base Math.floor(cents/n), rem cents%n. Iterate state.people order and if selected includes, share base + (leftover>0?1:0), leftover--; balances p -= share. This satisfies.
Use expense.amountCents numeric.
Could store shares? no.
Sum balances 0. Settle:
creditors = people map bal >0, debtors bal<0. Use while. Amount min(credit,debt). push; subtract. Deterministic. If one side ends increment. Use objects {name,cents} and indices. Avoid infinite. Number nonzero with zero balance excluded. <= n-1.
Display `formatCurrency(cents/100)` using formatter.format(cents/100). For large but safe okay. Negative `formatter.format(Math.abs(cents)/100)`. Positive label `+${...}`, negative `−${...}` (typographic minus), zero format 0. Data-cents String.
Accessible balance item data attrs on li itself. Name visible.
People each `<li data-testid=person>`.
Expenses `<article data-testid=expense>` perhaps li article. delete button data. Amount. Include `<time>`? no date required. Could store createdAt and display nothing. Newest first state.expenses order? Push then render slice().reverse. Removal find id.
Summary stats n people etc. Status in intro perhaps `<p id="trip-stats">No one added yet</p>`. Brand header "CAD" badge.
Empty states:
People list section if none div "No one on the trip yet" and "Add your first travel companion above." Once list.
Expenses none "No expenses yet" and if people "Add the first shared cost above. Everyone selected by default." else "Once your crew is here, you can log the first shared cost."
Balances none "Balances will appear once you add people." If people but no expenses all zeros? Requirement show each person's balance. Yes if people show zero. Settle text no expenses "You're all even. Add an expense when you're ready." This is okay.
Expense split container if no people `<p class=mini-empty>Add people to choose who shares each cost.</p>` no checkboxes.
Should fieldset/legend visible label for split: `<fieldset class=split-field><legend>Split between</legend><p id split-hint>Everyone is selected by default.</p><div data-testid=...>...` Payer label etc.
Buttons styles with hover, active, focus. `:focus-visible {outline:3px solid #C2462B; outline-offset:3px;}` Signal on white contrast? #C2462B contrast against white around 4.8 perhaps yes. White text on C2462B ratio compute ~5? Good. Harbour white 11. Muted #52636C on #F7F4EE ratio likely >5. Balance positive use #1D6455 dark green; negative #A13724 (red darker) on white. Positive doesn't rely color text "is owed". Settle signal.
Body no horizontal scroll. `min-width:0` all. expense amount can wrap. names long: overflow-wrap:anywhere. Inputs width 100%, min-width 0. Desktop button groups. On 360 padding 16. cards padding 20 perhaps content 288. Person add inline at 360 input and button perhaps stack @max520. Good.
Font imported link preconnect? Only Google Fonts stylesheets allowed. Preconnect external resource? User says only external resources allowed Google Fonts stylesheets. Avoid preconnect (fonts actual loaded by css inherently). `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap" rel="stylesheet">`. Font files loaded via stylesheet allowed implied.

Visual details:
body background #F5F2EC with subtle background image radial? not necessary. top `.topbar` background harbour, color white? Could have navy header strip to anchor. Main app header within topbar: brand with icon, tagline? Hero on warm.
Header: full width white or warm with border bottom. `.shell header-inner` max 1180. logo mark rounded navy square with simple waves signal. Brand word Newsreader 30. right "Canadian dollars · CAD" pill. Top 4px signal line? Brand confidence.
Main intro with eyebrow "TRIP LEDGER" small uppercase letter spacing. h1 Newsreader 42 "Keep the trip on an even keel." This is somewhat marketing but directly tool. paragraph "Add your crew, log shared costs, and see the simplest way to settle up." status summary.
Potential heading product Even Keel in header, h1 "One trip. One fair total." but no marketing. Use h1 "Trip expenses, made even." Fine.
A small note under settle "Owing money between friends is normal. These transfers get everyone back to even." directly principle.

People card heading "People" count badge. Add name label "Name" and placeholder "e.g. Ana". Add button "Add person". Input autoComplete off. Enter submits.
Card header kicker numbers perhaps "01 / YOUR CREW" too stylized. Use card-heading h2, helper. People list avatars first letter. Could display person order small number? Initial.
Add expense card header with "New expense" and tiny "CAD" pill. Form grid description and amount, payer full. Amount input prefix `$` absolutely. Visible label "Amount (CAD)". Input aria. Payer. Split.
Submit full or right. Add button "Add expense". Helper "Shares are divided to the cent. Any leftover cents go to people in the order they were added." Good transparent.
Expenses card h2 "Expenses" count. Newest first note. Rows.
Balances h2 "Balances", helper "Paid minus share". Perhaps small dot legend.
Settle card background harbour dark? Use highlight card navy with white. But empty states and transfer rows. This can add visual emphasis. `.settle-card {background:var(--harbour);color:white;border-color...}` heading white. transfer rows background rgba(255...). Amount signal light? Signal #C2462B on navy insufficient contrast perhaps avoid. Use pale #F6D8CF. Transfer amount white. Muted #D2DEE4 contrast. Focus outline #F2A78F. Buttons none.
But data tests no styling issues. Settle card on mobile. Transfer direction arrow inline svg aria-hidden. `span from`, "pays", `span to`. Good.
On dark card error none.
Expenses card white.
Footer small "Even Keel saves this trip on this device." + currency.

Persistence feedback not needed. localStorage failures should app still work; wrap get/set try catch. Perhaps announce if save fails? not required. Use safe storage load:
function loadState() {try JSON.parse; if object; sanitize people strings, trim unique; expenses array map valid: id string else, desc, amountCents positive safe int, payer valid, split array valid at least one. Filter. Could retain createdAt. Order.} catch default.
Potential if old stored malicious names containing etc textContent safe.
State save after load? no.

Form errors rendering and focus. `showError(errorEl,input,msg)` remove hidden set textContent. Set `aria-invalid`. clear error hides and text empty remove attr on all expense inputs? Keep simple.
People form `nameInput.addEventListener('input',()=>clearError(...))`; expense desc/amount input clear, payer change clear, split change event clear.
Error `role=alert` with hidden toggling; should announce.
Buttons type submit and testid on button.

On people submit:
e.preventDefault; trimmed. Validate. Duplicate. state.people.push(name); save; nameInput.value=''; clear; renderAll(); nameInput.focus(); Might focus back input allows adding. On mobile okay.
If person added then expense controls sync. People default everyone selected logic with new.
Should avoid visible error on duplicate name text reflecting malicious? textContent.

On expense submit:
valid values. state.expenses.push({id,description,amountCents,payer,split:[...state.people.filter(p=>selected.has(p))]}); This orders split by trip order. Requirement split between selected. Then save; reset values; clear; renderAll({resetSplit:true}); desc focus.
Rendering expenses `state.expenses.slice().reverse()`. data expense id optional. Use data-expense-id.
Delete click delegate on list: button.closest. Find id, confirm? No confirm because automated tests and quick. Immediately remove, save render. Focus management: after delete, focus add expense description or next delete? Accessibility best focus next remove or heading. Keep easy `descInput.focus()` after removal perhaps surprising but okay. Better before render determine index in displayed and after render focus same index delete if exists else previous else add expense button. But render destroys. Implement event direct per button and after removal render; `const nextId = ...`; optional. Requirement keyboard everything works, deletion reachable. Focus can go body after node removed but "focus always visible" not management explicit. I can manage:
on click get id; const visible = reversed; idx; state...; renderAll(); const buttons=...; target buttons[Math.min(idx,buttons.length-1)] || addExpenseButton; target.focus();
Render all will preserve form split etc, no issue.
No removal people required.
Balance nonzero map based current people. Expenses payer might legacy unknown skip but all current.

Header stats perhaps `state.people.length === 1 ? '1 person'...` and expenses. no data.
Use `aria-live=polite` on counts? not necessary. lists could `aria-live=polite` but too verbose. Settlement perhaps.
Person count badge `<span id=people-count>0</span>` accessible h2 text includes? fine.

No external scripts. Inline JS at bottom. HTML semantic. `<main data-testid="app" class=app-shell>` wraps intro/workspace. Header outside main allowed. Footer perhaps inside main.
Title.

Make sure h1 contrast etc. Font fallback.
CSS responsive:
:root vars.
* box-sizing border-box.
body margin 0 min-width 320? At 360 good. Avoid min-width 360 if viewport narrower not req. `overflow-x:hidden` perhaps hides issue but no horizontal. Better no.
button,input,select font inherit.
`.shell {width:min(1180px, calc(100% - 40px));margin:auto;}` at max600 width calc100%-32.
topbar padding 20 0.
`.brand-mark` 40 square with svg.
`.intro {display:flex;justify-content:space-between;align-items:end;gap; padding:42px 0 28px}` h1 clamp(2.25,4vw,3.4) line-height 1.02 max 650; p.
`.trip-summary` perhaps box inline on right white; `white-space:nowrap`; at mobile align start.
`.workspace {display:grid; grid-template-columns:minmax(0, .85fr) minmax(0,1.45fr); grid-template-areas ...; gap:20; align-items:start;}`
Potential grid explicit card heights: people and entry row auto same row height? CSS grid row height max, people card stretches? align-items start prevents stretch? grid items align start, row height max but card not fill. Next balances row begins after entry height causing huge blank under people on left but acceptable? I want independent columns not grid area row. Could use `.workspace` grid columns; `.left-column`, `.right-column` flex; easier source order mobile: left contains people balances settle, right entry expenses -> mobile people balances settle then entry, but desired add expense second. Can use CSS display contents or grid areas. Row gap blanks. Add expense around 500 high, people 250, left blank 250 before balances. Not great.
Alternative grid areas:
"people entry"
"balances entry"
"settle expenses"
"settle expenses"? Hmm entry form taller than people+balances perhaps.
Use workspace grid two columns and each direct card grid with `grid-template-rows:auto auto 1fr` no. Better use columns containers and mobile order via `display:contents` at mobile with cards order. `.workspace` two columns; `.rail`,`.flow` display:flex flex-dir column gap20. Desktop left people balances settle; right entry expenses. Mobile workspace block; `.rail,.flow {display:contents}` and assign order people1 entry2 balances3 settle4 expenses5. Works display contents supported. Desktop rail flow.
At >900. At mobile card margin-bottom20.
Source HTML left rail then right flow. display contents keyboard DOM order on mobile is people balances settle entry expenses despite visual reorder, problematic accessible keyboard visual order mismatch. Better source order direct cards and CSS grid placement areas, but blank issues. Could source `people`, `entry`, `balances`, `settle`, `expenses`, desktop use grid with masonry-ish:
workspace grid columns, areas:
"people entry"
"balances entry"
"settle expenses"
perhaps entry spans 2 rows, so its height can distribute; row1 people, row2 balances. Entry tall ~600; people ~250 + balances ~250 + gap =520, good. Settle then left expenses right. Great. `grid-template-areas:"people entry" "balances entry" "settle expenses"; align-items:start;` Grid item entry spans rows and height max; cards no stretch. balances row if left balances height 200. This works. expenses perhaps taller than settle, no issue after. On mobile areas linear. Desktop form entry 600, left people 260 + balances 230 =510, leaves slight.
At huge people list left taller, entry expands row total okay.
Grid cards `align-self:start`.
Source order matches mobile.
`.card {border... border-radius:16px; padding:24px; box-shadow:0 1px 2px ...}` avoid generic floating too much. headers.
People form `.person-form-fields {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8;align-items:end}` label above. Button height 46.
Expense `.form-grid` 2 cols amount 160, desc bigger: `grid-template-columns:minmax(0,1fr) 150px;` payer grid-column 1/-1? Could payer and amount same? Layout:
description full width (grid col all)

amount and payer two columns
split full
button bottom.
At 360 card content 280, 2 cols amount 120 + payer rest fine. At <480 form-grid one col perhaps amount & payer stacked. Use @max520.
Split checks grid repeat2 minmax; at 360 card inner 280, 2 cols 132 each names wrap. okay perhaps 1 col at max420? Use auto-fit minmax(120px,1fr).
Checkbox label `.split-option` display flex align start padding10 background; input margin2 0 0 flex none width18 height18. Focus visible input outline.
"Select everyone" small button type button optional with data none. If clicked set all true. Could include to restore defaults, useful. Add "Select everyone" button in legend row? Fieldset header flex not legend easy. Add after hint `<button type=button class=text-button id=select-everyone>Select everyone</button>` disabled if no people. Everything keyboard. Not required. Could avoid complexity. Include in split title row with `span` etc.
Use actual `<fieldset>` reset margin border0 padding0 min-width0. legend visible. hint flex? okay.
Error styles `background:#FCEAE5;border-left:3px solid #A93B25;color:#8B2E1D;padding:10px 12px;border-radius:6px;margin...` on white contrast.
Hidden global `[hidden]{display:none!important}`.
`.input` border #89969A? need AA for borders not text, placeholder #6C7679 contrast around 4.6 perhaps. Use #68757A. Background white. Focus border Harbour.
Form `select` custom? default arrow fine. CSS appearance perhaps background inline SVG not external, but unnecessary.
Money `font-variant-numeric:tabular-nums`.
Balance item plus etc. `.balance-row` grid name and amount, sub text under amount perhaps name status. Each li data. `<div class=balance-person><span class=avatar small>A</span><span>Ana</span></div><div class=balance-value><strong>+$...</strong><span>is owed</span></div>`.
No people empty.
Settle transfers data li. Row display flex justify. `.transfer-route` text with wrap. Amount.
Expenses list gap 0 with border-top. `.expense-item` padding 18 0; first. Top desc amount. Delete button on metadata row right. Use text "Remove" signal dark #A93B25. Focus.
Delete button 36 min height but touch 44 ideal. All buttons min-height44. Remove padding 8.
`expense-list` list-style none margin.
Badge count background #EDF0EC.

Footer border top margin 28 padding 24 0 36 display flex. Fine.
Dark card with no transfer perhaps min height.
Logo wave. Inline svg strokes currentColor, signal line.

Potential test interactions:
They might `page.getByTestId('expense-payer').selectOption({label:'Ana'})` value exact yes.
Split checkboxes values names. Each wrapped label.
They might add people by fill and click. After click rerender DOM input? Name input static, okay.
Expenses invalid keep desc amount. My render on validation not invoked.
They may add valid expense amount "10.01", split between 3, expect shares [334,334,333] by people order. balances yes.
Algorithm: Ana paid 1001 split Ana,Ben,Cam; base333 rem2; Ana share334 Ben334 Cam333. balances Ana 667, Ben -334, Cam -333. Sum0. settle Cam pays Ana 333, Ben pays Ana334? My debtors order Ben,Cam, creditor Ana; Ben amount334 then Cam333. at most2. fine.
They may delete newest etc IDs robust.
Newest first state push reverse.
They may check selected defaults after add expense yes all.
They may remove person? no.
They may expect amounts locale `$1,234.50` en-CA Intl returns `$1,234.50` likely. Good.
Money on expense always formatter.
Zero balances data cents "0".
Transfer cents positive string.
Validation duplicate case insensitive uses toLocaleLowerCase? `name.toLowerCase()` okay Unicode case; trim. Names uniqueness ignoring case. Could use `toLocaleLowerCase('en-CA')`. Simple lower.
Name empty spaces rejected. Person name input perhaps maxLength 80 not specified; could limit but not required. Avoid unexpected rejection. no max length, layout wrap.
Expense description required trim and store trimmed. Fine.
Amounts "0.001" rejected. "1,000" rejected clear message. Required >0. Input type text. `-1` rejected. `"1e2"` rejected. Good.
`"NaN"` rejected.
Decimals "0.10" 10 cents.
At most 2 decimals.
Integer cents all calculations.

Persistence:
state loaded with expenses. `loadState` sanitize, maintain state people. If localStorage empty initial. After state updates `saveState`.
Could tests set localStorage? key unknown not issue reload. Save immediately.
No dates needed.
If localStorage file origin denied catch.
If invalid expense split references people loaded filter.
`id` duplicates? no concern.
Use global `crypto.randomUUID` may be undefined non-secure file. `makeId()` `window.crypto && typeof...` else `Date.now().toString(36)+Math.random...`.

Rendering helper:
```
function node(tag,className,text) {const n=document.createElement(tag); if(className)n.className=...; if(text!==undefined)n.textContent=text; return n;}
```
No innerHTML dynamic.
For avatar initial `Array.from(name)[0].toUpperCase()` handle Unicode. Name could begin emoji works. `name.trim().charAt(0).toUpperCase`.
People list replaceChildren. Empty state perhaps outside ul with id. `peopleEmpty.hidden = ...`.
Render count with text.
Stats.
Form controls static split container. Rebuild on every render including delete; this resets focus if delete was in expenses no matter. But if render after people add, focus name unaffected. `renderExpenseControls(resetSplit)` payer static children rebuilt.
When renderAll after expense deletion, current form typed values unaffected except checkboxes/payer preserved. selected set from current checkboxes. Good. On load reset true.
`renderExpenses` list replace.
`renderBalances` etc.

Error on no people and expense form: `splitContainer` has no inputs. Valid fails early no people. Message. Once people added renderAll but expense error remains? Add person should perhaps clear expense "add person" error since resolved. `renderAll` does not clear; show stale error while now can submit. I can clear expense error when adding person if it was no people. Simpler clearError(expenseError, expense inputs) on person successful? That could clear unrelated error while user has invalid expense typed but no need. Better clear only always when state changed perhaps okay. Add person clear expense error to reflect. Not required. On renderPeople controls changed payer etc, error stale possible. Clear in people add.
Do not clear user expense typed.
Select everyone button if no people disabled; after render enable.

Balance list data-person names exact attributes with setAttribute.
Expense button aria-label `Remove ${description}` text.
Settle transfer data attr names.

`renderSettlement` differentiates expenses=0 and people=0. If no people "Add people and expenses to see transfers." If all zero "You're all even" etc.
`transfers` calculate every render.
`settleCount` perhaps header pill "0 transfers" or n. Card header on dark badge.
Heading right. Footer note.

CSS focus on dark `:focus-visible` global outline signal may ratio against navy? Signal #C2462B vs navy perhaps low. Use outline #E56B4F globally? On white light orange could low visibility (WCAG focus not text 3:1) #C2462B white good. Dark card no interactive except none transfers. So okay.

Visible labels: name input label; desc; amount; select; checkboxes label; buttons text. Search none. Good.
Error aria describedby:
person input `aria-describedby="person-error"` (hidden no issue)
desc `aria-describedby="expense-desc-hint expense-error"` but no hint desc. amount hint etc. Sharing same error id in all. Fine.
Expense form fieldset no disabled.
Use `aria-label` main? h1.

Responsive 360: shell 328, card padding20 ->288. Intro h1 38. Top CAD badge perhaps brand + badge 40+ word150+ badge110 =300 fits328 with gap perhaps. brand text Even Keel 120, logo40+gap10=170; badge CAD only at mobile hide "Canadian dollars" via span class. `.currency-badge .currency-long`; @max500 display none, badge "CAD" via separate always. Markup `CAD <span class=currency-long>· Canadian dollars</span>` total ~180 perhaps mobile hide. Header shell 328 fits.
Workspace no horizontal. Trip stats white-space normal mobile.
Expense top description long wrap, amount no wrap, grid minmax 0.
Remove button.
Footer stack.

Perhaps design no marketing site. Intro small.

I'll respond HTML only, no explanation. Ensure doctype lowercase exactly start `<!doctype html>`.
Could include meta color scheme.
No external SVG resources.

I'll construct complete ~1000 lines? Fine.

I'll detail HTML structure:
```
<body>
<div class=top-accent></div>
<header class=topbar>...
<main data-testid=app class="shell app">
<section class=intro aria-labelledby=page-title>...
<div class=trip-summary><span class=status-dot>... <p id=trip-stats>...</p><span>Trip total <strong id=trip-total>$0.00</strong></span> perhaps trip total useful. Summary shows people/expense and total.
<div class=workspace>
<section class="card people-card" area...>
...
<section class="card expense-form-card">
...
<section class="card balances-card">
...
<section class="card settle-card">
...
<section class="card expenses-card">
...
</div>
<footer...>
</main>
```
Trip total total expenses. Requirement no but useful. `trip-total`. Summary card perhaps align. On mobile shows stats inline.
Expense form button row includes note exact split and button. On mobile button full width.
Card title small icon? Keep.
People list count.
Expenses header `Newest first`.
Balance note.

Empty state class with small decorative line icon? Could use CSS small circle, no need. `empty-state` background #F7F8F5 border dashed. For people, concise. Dark settle no empty border perhaps.
Expense empty.

Settle card dark card `grid-area:settle`.

Amount input wrapper prefix $; label visible "Amount (CAD)" and input placeholder "0.00" aria. Prefix aria hidden. padding left28. Amount input inputmode decimal autocomplete off.

`select` no placeholder if people? If no options add `<option value="">Add people first</option>` but requirement option value = person's name pertains payer person options; placeholder value "" okay. Tests after people no placeholder. Render no people option disabled selected. On people options no placeholder, first selected. This ensures selected payer first default.
If previous payer selected keep.
split `value=name`, id generated safe index not name e.g. `split-person-${index}` but rebuilding IDs stable by index. Labels for.
Names duplicated not allowed.
All split defaults reset true.
Select everyone visible if people? always button disabled if none.

Error IDs unique. `data-testid=form-error` two hidden.
Button add expense static testid.

JS `const $ = id...`
All DOM loaded since bottom script.

Load:
```
function loadState() {
 let raw;
 ...
 const people=[]
 ...
 const expenses=...
 return ...
}
```
If saved expenses newest order? I store chronological. Reverse render.
Sanitize amount integer `Number.isSafeInteger`.
`description` could be empty filter.
`split` unique to avoid double count: `[...new Set(e.split.filter(...))]` and people order? store filter via people.filter(splitSet.has).
`payer` must in people.
`id` string else make.
No optional date.
No migration needed.
Potential localStorage `people` values with whitespace trimmed and duplicates remove. Good.

`state` const object, arrays mutable.
`saveState` catches perhaps footer update "This browser couldn't save..." not required. Could show error? no.

RenderStats:
```
const totalCents=state.expenses.reduce...
tripTotal.textContent=money(totalCents)
stats.textContent = `${...} · ${...}`
```
safe total might exceed safe if many; practical.
`formatMoney(cents)` formatter.format(cents/100).
Negative amounts not in total.

Render people empty and ul.
`peopleCount.textContent = String(length)` with aria-label perhaps title.
Set `peopleList.hidden=empty`.
When empty empty.hidden false.

renderExpenseControls:
```
const oldPayerNames=[...payer.options].filter(o=>o.value && state? ).map
const oldPayer = payer.value;
const selected = new Set([...container.querySelectorAll('input...')].filter(...));
const hadPeopleBefore = oldPayerNames.length>0;
...
if no people...
state.people.forEach...
split checked = resetSplit || !hadPeopleBefore || !oldPayerNames.includes(name) || selected.has(name)
```
Potential on initial page load `resetSplit=true`.
After valid add reset true.
After people add new name checked true, existing checked preserve. Good.
After delete expense all existing checkboxes had old names and selected preserve.
After adding person if no checkboxes because no people, had false => all true.
Payer previous `previousPayer` perhaps from option placeholder "". If valid existing preserve. otherwise first.
Select everyone event sets all checked and clear errors. Focus stays.
No call renderExpenseControls inside select.

Balances calculation `selectedSet` and leftover based state order.
```
const participants=state.people.filter(name=>expense.split.includes(name))
```
Set for perf.
payer paid full regardless participant.
Return balances array objects.
Format signed:
```
if cents>0 amountText='+'+formatMoney(cents)
else if cents<0 amountText='−'+formatMoney(Math.abs(cents))
else formatMoney(0)
```
`formatMoney(abs)` no negative.
Class `.positive` etc. data-cents signed using String (negative).
Each balance li test.
Empty state if no people.

Settlement algorithm:
```
const debtors=balances.filter(b<0).map({name,cents:-b});
const creditors=...;
let d=0,c=0,guard...
while...
const amount=Math.min...
if(amount>0) transfers...
debtors[d].cents-=amount...
if ===0 d++ ...
```
Some balances zeros skip. At most nonzero-1 standard.
Ordering debtors people order and creditors people order. Could optimal n-1 always. yes.
Display count perhaps `transferCount.textContent = n===1?'1 transfer':...`.
Dark `.count-badge`.
List empty hidden appropriately.
For no transfers, settleEmpty visible. Text depends.
No need total.

Expenses list rendering:
`state.expenses.slice().reverse()`.
`const splitNames = expense.split` current. text `Split between ${formatList}`.
Natural list with joining commas:
```
function formatNames(names) {
 if length<=1...
 if 2 `${a} and ${b}`
 return `${slice(0,-1).join(', ')}, and ${last}`
}
```
Full.
Payer `Paid by ${payer}`.
Perhaps use separate spans and middot.
Top `h3`.
Amount.
Second `<div class=expense-bottom><div><p...></p>...</div><button...>Remove</button>`.
Use newest badge for first? optional "Latest" small, not necessary.
Data expense attr id.
Remove delegation:
```
expenseList.addEventListener('click', e=>{
 const btn=e.target.closest('button[data-testid="delete-expense"]');
...
})
```
`e.target` could text etc Element yes.
After render focus. Should preserve render split selections.
No animation that tests issues.

Form submit errors:
`clearError` helper:
```
function clearInlineError(errorEl, controls) { errorEl.hidden=true; errorEl.textContent=''; controls.forEach(remove aria-invalid);}
```
`showInlineError(errorEl,message,control)` set; control aria-invalid true; control.focus().
If split none focus first checkbox if exists; for no people focus name? But show expense error then focus desc? Better no people: show and personNameInput.focus? User clicked add expense and moved far. Focus error control desc perhaps. `showError(expenseError,msg,descInput)`. Error role alert. For no split first checkbox focus.
Amount `aria-invalid`.
Desc on missing.
Payer.
When clear one input event, remove invalid from all? `clearExpenseError()` all. Fine.
People duplicate focus name.
Error clear on expense input.

Person form Enter.
No browser constraint validation due novalidate, required attributes could still semantics but novalidate custom. Add `required` to name desc amount payer; checkbox can't required all. good.
Autocomplete name off? `autocomplete=off`.
Button type submit.

Potential data-testid query form-error: There are always 2 hidden. After one invalid there is one visible and one hidden. Testing `locator('[data-testid=form-error]')` might strict mode fail due 2 elements even hidden. QA says "Any inline validation message, while shown | data-testid=form-error" implies should attribute only while shown to avoid hidden duplicate locators. Better dynamically add/remove `data-testid` when showing/hiding. Markup no data-testid initial? Requirement while shown, yes. `showError`: errorEl.setAttribute('data-testid','form-error'); hidden=false. `clear`: removeAttribute data-testid; hidden true. This ensures one at a time generally. If both errors shown then two visible valid. Tests after invalid uses one. Do this. HTML p id class role hidden no testid. When shown attribute. Good. If person error shown then expense invalid both two visible, test may strict but that's expected any messages. Could clear other form error on submit? Not necessary. To minimize, clear other? Usually errors can coexist. Tests likely fresh. Fine.
`role=alert` hidden, when unhidden with text set before unhide? For announce set text then hidden false. data attr.
No global error.

Delete testid static all.

Accessibility focus after show duplicate.
`aria-live` no need.

Contrast:
- muted #53636B on white >5.
- signal button background #B84028 perhaps anchor #C2462B exact use background C2462B. White contrast likely 5.08.
- text signal #A73A24 for links.
- small uppercase #52636B.
- count badge text Harbour.
- dark muted #D4DFE4.
- empty dark border #577080 and text white.
- avatar background #E3EBE8 text #1F3A4D.
- negative #9C3423.
- positive #21634F.
No text light grey.

Could add `::selection`.
No animations perhaps subtle hover only and `prefers-reduced-motion`.
Button active translate 1px, transitions 150ms with reduced motion.

Input `min-height:46`.
At 360 no overflow due top `shell`.
At desktop 1180.

Footer local save.
No reset trip button required (could risk). Don't add.

Do I need "everyone ends up even" explanation in settle. yes.

I'll start formulate final response. Make sure no comments excessive okay. HTML only.

Double-check data attrs data-cents integer on balance and transfer. set.
Expense remove button inside article yes.
Payer select option value name yes.
split container contains one input per person and empty p when no people. When people, exactly one each no other inputs. Good.
`data-testid=expense-split` on div. Fine.
Each person `li`.
Expenses list article inside li; each expense article data-testid. Tests count okay.
Balance each li.
Transfer li.
Main testid.
Button types.

Local storage after removal save. Newest first even reload.
No people deletion means order stable.
Shares leftover state.people order.

Potential settling transfers "at most one fewer than number people with nonzero balance." Standard greedy with all balances sum zero. If nonzero count=1 impossible if sum0 unless calculation bug. Good.

Input amount with leading/trailing whitespace trimmed; stores. Invalid keep exact original because raw trimmed only for parse but don't change. Desc store trimmed but invalid unchanged.
Name duplicate check ignoring case trimmed. Inline message clear.
Expense amount at most 2 decimal and required. Message clear.
Split defaults all selected after person additions. New people checked.
Expenses show who split between full.
CAD format.
Mobile.
Fonts only external.

One subtlety: `.workspace` grid areas rows: expenses source last, areas okay. Mobile order exactly.
`min-width:0` on cards.

One subtle focus "focus always visible" browsers focus on inputs outline via :focus-visible. Button remove focus. Checkboxes. Select. Good.
Hover only not necessary.

CSS use `color-scheme:light`.
Google Fonts `Newsreader` optical size syntax valid: family=Newsreader:opsz,wght@6..72,500;6..72,600. Google API axis tuples should `family=Newsreader:opsz,wght@6..72,500;6..72,600` yes. DM Sans. Could use href ampersand escaped `&family` and `&display`. In HTML href should `&amp;` for validity. Do.
Logo svg title? aria-hidden.

Error styles margins in form. Person error below fields.
All `p` margins set context.

Footer no main width overflow.

Use `input[type=checkbox]` accent-color harbour. Width 18 no flex shrinking.

State functions in IIFE to avoid globals.

renderAll definition uses reset split optional.
Initial `renderAll({resetSplit:true})` signature simpler `function renderAll(resetSplit=false)`.
Call `renderAll(true)` load and after expense; people `renderAll(false)`.
Delete `renderAll(false)`.

People add clears expense error `clearExpenseError()` which removes aria invalid from controls but no values changed. Good.
After name error show then typing clears.
On expense input clear entire error.

Form description helper no text? Label enough.
Payer required if no option browser novalidate.

renderExpenseControls previousPeople based payer options excludes "". If page state no people and options placeholder then old empty. Good.
On reload reset true.
On adding new person previousPeople list existing; new checked true.
When no people split container `mini-empty`; selectEveryone disabled.

Selection default after expense all checked.
After removal re-render checkboxes and selected preserve. Focus after delete to next remove; if user typed desc/amount kept.
When people add `renderAll` recreates payer, focus name remains.
No full app rerender static inputs.

Expense split event delegation change clear.
Select everyone sets checked all.
Delete description aria label with potential long okay.
HTML `aria-labelledby` IDs.

Money total uses formatter.

Total share algorithm:
```
let remaining = expense.amountCents % participants.length;
for (const name of state.people) {
 if !set continue;
 let share=base;
 if(remaining>0){share++;remaining--;}
 map -=share;
}
```
All cents assigned. Great.

Status settle positive means owed. Balance labels positive "is owed", negative "owes", zero "even".
Expense paid amount from map if exists.

One potential loaded state `split` order saved but participants based people. good.

Format list 3 uses "Ana, Ben, and Cal" (Oxford). good.

Use `<output>`? no.

Could show expense index IDs no.

I'll respond now.