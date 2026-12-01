Kimi needs to deliver one complete self contained HTML only. I'll plan robust app with design brand. I'll fulfill all QA and functionality. Should deliberate visual design polished. Make sure localStorage, integer cents distribution order added, settlement max n-1, validations, forms preserve typed expense invalid, people unique. Accessibility labels visible, keyboard, focus, contrast, responsive no horizontal scroll 360. Google Fonts allowed. I can import stylesheet link. Should have no external scripts. Use HTML CSS JS.

Should carefully think tests expectations: IDs testids, error while shown only likely text. Input type amount perhaps text to retain invalid entry and regex. Person add validation duplicate inline. Expense payer select option value person name. Split checkboxes value name. Expenses newest first. Remove. Balance elements data attrs. transfers positive cents. Empty states.

I should craft aesthetic perhaps warm parchment #F7F5F0, harbour, signal, seafoam accents. Typography "Manrope" body and "DM Serif Display" for display? Quiet confident could use "DM Sans"/"Newsreader" display. Even Keel trustworthy, type e.g. "Instrument Sans" and "Fraunces" serif. Should product feel not marketing. Use "Manrope" and "DM Serif Display" or "Source Sans 3" + "Lora". Brand steady and quietly confident. Use "DM Sans" for UI, "Lora" for title/numbers? Could choose "Sora" perhaps too geometric. "Public Sans" UI + "Source Serif 4" brand. External fonts loaded, fallback.

Visual app: full viewport light sand background, thin top header with wordmark icon custom inline SVG wave/keel. Main max width 1180. Header intro "Even Keel" small logo and trip title "Trip expenses, made fair." Perhaps marketing? Tool itself. Header top logo and local saved indicator. Main overview greeting "Keep the trip. Skip the maths." But should not marketing. "Your trip, in balance." Plain calm specific. Summary card perhaps total spent / people / all square. Two-column workspace: left forms/people expenses, right sticky summary balances settle. Should desktop order intuitive: People and Add expense left, summary right; expenses full width left perhaps. Main layout two columns (minmax(0,1.45fr) minmax(300, .85fr)). Top trip summary horizontal with 3 stats. Header title "Trip ledger" perhaps default trip fixed. Should not trip names feature.

Design: 
Body bg #F4F1EB (warm off-white) harbour text.
Top app bar white-ish border bottom. .shell max 1180.
Logo: icon 38x38 rounded harbour square with simple lines? brand word "Even Keel" in Source Serif 4 semibold 25. tagline "Trip expense splitter" small. On right "Saved on this device" with dot and lock? Should dynamic status "Saved locally" visible, mobile hide supporting.
Main heading row with eyebrow "TRIP LEDGER", h1 "Keep everyone even." and p "Add your crew, log what you paid, and settle up without the awkward maths." This slightly marketing but okay. Better h1 "Your trip, at a glance." Calm.
Overview card harbour dark: left total expenses and amount, right "X people • Y expenses" perhaps accent small illustrated waves. Could be visually nice but summary numbers in right as well. Make sure not overbuild.

Layout: main header then .stats-strip (Total spent, People, Expenses) perhaps cards. Then .workspace with left sections:
- People card: number label 01, title "Who’s on the trip?" description "Add each person once. You’ll use these names when logging costs."
 Form label "Name" input + Add person button. Inline error role alert data-testid. People list pill cards each initial avatar and name. No person removal required (don't add because expenses references complicate). Empty state icon and text.
- Add expense card disabled? Form fields should always visible. Description, amount CAD, Paid by select, split between fieldset container. Button. If no people, expense form inputs perhaps enabled but payer none, split message. Adding yields message "Add at least one person before logging an expense." Description preserved. Could disable button? Tests may add people then expense. Better no disabled fields except? All accessible. Default payer first, split all checked. On adding new person default split all selected: requirement "everyone selected by default" means initial and after people add if user hasn't touched? Should interpret. On each render expense split, all people checked by default; after adding a person, should select new person as well preserving existing checks if user changed. Could maintain selection Set and default select newly added people. If user unchecked some and adds person, new person default selected, preserving unchecked. Payer defaults first and preserved by value.
- Expenses card perhaps in left below form or full width. Expense newest first. Each expense article description, amount, payer, split names and removal button icon accessible. Empty state. With totals.

Right summary card .balances: heading "Where everyone stands" with subtext positive owed negative owes. List each balance with name, amount and badge. data-testid balance can be row or amount? Each person's balance with data-cents. Set on row. data-person exact name. Text includes. Positive green/harbour? Colour plus sign. Negative signal dark enough #A63B24 on light. Zero muted. Should have WCAG.
Settle up: list transfer cards "Ana pays Ben" amount. data attributes. Empty states: no people "Balances will appear once you add your crew." people but no balances "Everyone starts even." if all zero "You’re all even. Nothing to settle.".
Perhaps settlement explanation "These transfers settle every balance. No one pays more than they owe.".
Total check sum.

Footer privacy note.

Interactions:
State = {people: [], expenses: []}, persisted localStorage key. Expenses {id, desc, amount cents int, payer name, split [names], shares perhaps calculate on fly}. Since people cannot remove names references stable. Unique case.
Load robust JSON validate; handle corrupt. Could sanitize loaded. Could support old no id. Persist on changes only. localStorage errors shouldn't crash, show save indicator "Couldn’t save on this device" perhaps.
Rendering: Avoid replacing active form inputs on every render? Render called after additions. People add re-renders people + expenses + balances + split etc. Should preserve expense fields invalid; on invalid don't full render except error. On person add, description and amount shouldn't reset. renderSplit preserving focus perhaps. I can structure targeted render functions.

Add person form submit:
trim perhaps normalize whitespace? Names trimmed only, no requirement collapse internal; do trimmed exactly. empty error. duplicates case insensitive using locale? toLocaleLowerCase perhaps. Set error in person-error data-testid form-error. Ensure only one error visible at time? "Any inline validation message, while shown" use same attr for each error; hidden errors must not have attr? I can have p data-testid always but hidden when no shown? Wording "Any inline validation message, while shown" hidden empty perhaps tests might locate and see hidden. Better create/remove element or toggle data attr. I can have <p class=form-error id=... hidden> and set data-testid only when show. On valid remove attr/hide. Accessible aria-describedby fixed IDs, aria-invalid. showError sets text, hidden=false, data-testid="form-error". If both errors simultaneously impossible except stale person error remains then expense error could yield two. Clear person error on input or success. Fine.
Name input trimmed on add. Keep user typed on reject? requirement clear inline message. Could preserve, yes. success reset input and focus. When duplicate case message `“Ana” is already on the trip. Try a different name.`; empty `Enter a name to add someone.` Clear inline message.
List person testid on li. Include avatar initials function first char uppercase. Name.

Expense inputs:
desc type text label "What was it for?" placeholder "Dinner in Halifax" autocomplete off perhaps.
amount type text inputmode decimal, not number because strict 2 decimals and retain exact; visible label "Amount (CAD)" with prefix $ in wrapper. data-testid. Regex: trimmed. Accept formats: `1234.50`, `1,234.50`? Requirements amount Canadian dollars required >0 max2 decimals. Could accept commas? Simpler `/^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$/` and no commas. To avoid overflow and inaccurate, parse string integer cents manually. amount max safe perhaps ensure <= Number.MAX_SAFE_INTEGER cents. Regex `/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/`. If `1.` invalid max decimals? Could allow `1.`? Usually amounts allow but tests may test `10.999` rejection, negative. `01.20` okay. no $, commas. Message "Enter an amount greater than $0, with no more than 2 decimal places." If empty "Enter an amount." separate. Very huge > safe show "That amount is too large." Should preserve typed. parse cents: split '.', dollars remove leading? Number(dollars ||0), cents padded. if !safe. `Number(dollars)*100 + ...`. Can compare BigInt to safe to avoid Infinity; use BigInt components and <= 9007199254740991n. Intl can format huge but not needed.
desc required trimmed, should stored trimmed? Requirement required only; use trim. Empty message.
payer must valid in people. split at least one checked. Amount validation order perhaps description, people, amount, payer, split. Tests likely one at time.
On valid create shares based on selected people sorted by people order. Checkboxes DOM order matches. Compute `base = Math.floor(amountCents / splitNames.length)`, remainder amount % count; shares map: first remainder selected in people order +1. Store `shares` object? Names unique case insensitive but exact. Could store array `{name,cents}` easier robust. state expenses = {id, desc, amount, payer, shares:[{name,cents}]}. split list derived shares. Sum exact.
Unshift new expense for newest first. Reset desc and amount, keep payer? after add split selection everyone default. Requirement everyone selected default: set selectedSplit = new Set(people names). payer retains if exists. form error clear, render all and focus desc. Could focus newly added expense? Usually focus desc, status live announcement. Should keyboard removal focus after rerender: event delegation with data-id. On delete, determine next button or heading and focus. Can implement after render expenses focus add expense desc or expense list heading? Better accessibility. Tests click then check.
Expenses render:
article li .expense-item data-testid=expense data-id.
top `.expense-main`: div description h4 perhaps; amount.
meta `<span class=payer-badge> Paid by <strong>...`
split text `Split between Ana, Ben, and Lia · $x each` but shares may vary, avoid equal each statement. Show "Split between Ana, Ben" and perhaps share breakdown optional? Requirement each with who split. list names. Could include visually expandable? Simple.
remove button aria-label `Remove ${desc}` data-testid. Use inline SVG trash and visible "Remove" on desktop perhaps icon with text. Each amount.
Newest first unshift.
Total amount summary reduce.

Balances:
Map person ->0. paid add amount. shares subtract share cents.
Each `.balance-row` data-testid balance data-person name data-cents String(balance)
name avatar perhaps.
status text "is owed" if positive, "owes" negative, "even" zero; amount absolute? Requirement balance total paid minus share and positive owed negative owe. Display sign: positive `+$20.00`, negative `−$20.00`, zero `$0.00`, data signed cents. Should have `Intl.NumberFormat` formats negative -$ perhaps enCA outputs `-$20.00`. Use fmt.format(cents/100), for positive prefix +. Use Unicode minus? Intl handles. `data-cents`.
Meaning row line `Ana` and small `Paid $.. · Share $..` helpful. Right amount + label "owed"/"owes"/"even". Ensure zero.
Settlement algorithm at most n-1:
creditors balances >0 sorted perhaps descending, debtors <0 sorted ascending or abs descending. Two pointers. Each transfer min(-debtor.balance, creditor.balance), push {from debtor name,to creditor name,cents}. update. Skip zeros. Deterministic with added order tie. I can sort cents magnitude descending and stable original index. At most n-1 if exact zero each transfer settles at least one, yes. Floating none integer.
Data testid transfer on li, data-from etc, data-cents positive. Text visible. "Ana pays Ben" amount. Could show sequence number.
Non-zero balances in cents.
Empty states.
Stats: total spent, people count, expenses count.
Save everything localStorage. Save after state changes. On load render. UI status local.
Possible test localStorage direct reload state. state key any.
Use crypto.randomUUID? fallback Date random.
Security: user-provided strings should not inject. Use DOM creation or escapeHTML. I can use template with escape function. Should have robust names with `<` etc. Use escapeHTML and attribute escape same handles quotes. IDs via random only loaded potentially malicious localStorage id; escape. Better event delegation closest and data-id string escaped. All outputs escape. Checkbox values with escape. options. Avoid `name` in IDs. Generate IDs using index not name. Since checkboxes names split. `<input type=checkbox value="${escapeAttr(p)}" ...>` event handling.
DOM rerender Split can reset focus if person addition triggered from name input okay. On load.
Payer select options: if no people `<option value="">Add someone first</option>`. On people state render preserving current `selectedPayer` variable? Could read select.value before innerHTML. state variables `payerName`? easiest `renderExpensePeople()`:
const previousPayer = payerSelect.value;
const checked = new Set([...splitContainer query checked].map...);
const hadRendered = splitContainer.dataset.initialized. On initial all selected. On new person, all people not previously present selected; removed people never possible. Preserve current checked plus new person. But after successful expense reset everyone. Could have `splitSelection` set maintained. Declare `let splitSelection = new Set(); let expenseFormTouched?`. At init after load splitSelection all. Person add: before adding update selection from current checkboxes? change listener updates; add new name to splitSelection then render. At load all. On uncheck updates. Render checked splitSelection.has(name). payer current variable maintained via change. `let payerSelection = state.people[0] || ''` load. Render options selected. On person add if no previous payer set new name, otherwise preserve. On valid after addition payer remains selected (or first), splitSelection all.
Browser autofill/back? no matter.
Potential if external tests set select.value = name then click add expense without dispatch change: submit reads payerSelect.value directly, good. Render only after valid. Split tests set checkbox.checked=false no change event? submit reads actual checked boxes, good. So don't rely splitSelection on submit. On person addition tests modify checkboxes then add person perhaps change not fired? not relevant. Could sync at start person submit from DOM to preserve.
Rendering people only and summary not expense form on invalid.
On person add renderAll includes `renderExpensePeople` which may recreate checkboxes; preserve input desc amount automatically untouched. Good.

On initial DOM before script loaded empty.
Use forms novalidate to custom validation; `aria-describedby`. error roles. Form error has role alert and aria-live. global status `aria-live=polite` for saved perhaps avoid noisy.
Labels all inputs visible. Checkboxes label each visible. Fieldset legend visible "Split between" and note. Payer select visible label. Remove button accessible. Buttons type.
Amount prefix shouldn't interfere.
No horizontal scrolling: box-sizing border-box, body overflow-x hidden perhaps not hide issue but ensure minmax 0. .amount-wrap input width. Long names/descriptions overflow-wrap:anywhere. Grid minmax(0,...). At 360 padding 16, buttons stack. Header. expense item flex wrap. stats grid 3 columns may fit at 360: card 328, each ~109 with labels and amounts perhaps total large overflow. Use stats grid 3 and amount font clamp, overflow-wrap? At 360 perhaps 2? Could make stats strip grid-template-columns:1.4fr .8fr .8fr, total $1,234.50 at 17px ~80 fits 140. On very long huge amount can overflow; font 16, word break? Currency no break. Use `font-size:clamp(1rem, 4vw, 1.4rem)`, container min-width 0. At mobile stats perhaps total full row and counts below? Better CSS @max 560 .stats-grid {grid-template-columns:1fr 1fr} .stat:first-child {grid-column:1/-1}; no horizontal. Desktop all three. Dark overview perhaps total primary with icon.
Main width min(1120, calc(100%-32)). margin.
Desktop workspace grid `minmax(0, 1.5fr) minmax(300px, .9fr)` gap24 align start; right sticky top 24. Left min width0. Expense list contained left, so wide summary side.
Top heading `Trip overview` small. h1 "A fair share, without the fuss." perhaps marketing. Could instead `Trip expenses` h1 and sub "Add your people and costs. I’ll work out who owes whom." Strong and specific. Brand top. Header logo. Hero heading `Trip expenses` straightforward. Eyebrow `YOUR SHARED LEDGER`; h1 `Keep the trip even.` and p perhaps fine. Scope tool not marketing, not huge hero.
Header top with brand, status.
Overview top `.page-heading`: h1 "Trip expenses" 38px Source Serif? Use body "DM Sans", headings "Lora" gives trustworthy calm. But digital product can use `Manrope` body and `Newsreader` h1. Google fonts `DM Sans:wght@400;500;600;700` and `DM Serif Display` only regular. "Even Keel" DM Serif Display. Could link `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display&display=swap`. Use DM Serif Display for logo/h1/amount perhaps. Quiet editorial nautical.
Palette:
--harbour #1F3A4D
--harbour-deep #142B3A
--signal #C2462B; white text contrast? Signal #C2462B with white: estimate lum .17, contrast ~4.8? I'll calculate: C2=194 .577 linear .? .54? R .539? srgb 0.761 ->.539; G70=.061; B43=.024. lum .2126*.539 + .7152*.061 + .0722*.024 = .1146+.0436+.0017=.1599. white contrast 1.05/.2099=5.0, good AA. Use signal button white.
Background #F6F3ED.
surface #FFFEFB.
text harbour deep.
muted #5D6B73 contrast on white ~5.3.
line #D9DFDC.
sea #E5EEEA, green #23624F contrast.
soft signal #FCEAE4 and signal text #9E351F.
Focus #C2462B outline 3px + offset 3.
Selected checkbox accent-color harbour or signal.
Top brand logo icon: inline SVG width 38. Rounded square harbour. White sail? "keel" represented horizontal wave. Use SVG simple 3 lines and centered diamond. `<path d=M7 15h24...>` perhaps. Could build mark: square bg harbour, svg path `M8 13.5h22 M10 20c3...` white and signal small circle. Fine.
Header .brand-name text.
Status saved pill with small green dot; icon device.
Dark stats card: total with label uppercase; expense counts perhaps. Stats perhaps top heading followed strip all in white not dark. Strong brand use harbour hero `.trip-summary` with background harbour and subtle wave SVG background. Contains `Total trip spend` money big, then side metrics People and Expenses. In card no interactive. Use pure CSS radial/wave decorative via pseudo lines. Add small signal line.
At no expenses total $0.00.
Summary card balances right with header and `.settle-panel` background #EEF3F0.
Section card numbered eyebrow optional.

Empty people list: dashed area with small users icon and text "No one added yet" and "Start with everyone sharing costs on this trip." People section form before list or list then form? User add first. Form then empty/list.
Expense form no people: split empty text "Add people above to choose who shares this cost." Add expense button still.
Submit full width? Right aligned.
Add expense button label "Add expense" with plus icon.
People add button "Add person".
Mobile buttons full width for main forms? Person input+button row at >460, at 360 stack. Use .person-form-row grid 1fr auto; media 480 stack.
Expenses desc full, amount & payer 2 columns desktop; at 360 1 column perhaps @480. Split checkboxes grid 2 columns desktop, 1 at mobile? At 360 card inner ~280, 2 columns names can wrap. Use repeat(auto-fit,minmax(120px,1fr)); could fit two. Accessible labels.
Check container `data-testid=expense-split` on div within fieldset. One input per person. On no people zero.
Balances rows all.
Settle transfer arrow icon. Use text with .from/.to.
Can remove expense no confirmation needed; status announces.
A summary footer note `Positive means they’re owed money. Negative means they owe.` accessible. Legend.
No reset trip required.
Inline error `min-height`? If hidden layout shifts okay. Place below input group or top. For person error under form. For expense error above button and aria-live. Use hidden attribute CSS `[hidden]{display:none!important}`.
Error icon inline? Use text with small dot.
Set input aria-invalid on error corresponding; clear on input. For split group set aria? fieldset aria-describedby error perhaps. On errors focus field? On submit invalid, focus first invalid to help. Tests fill and click, focusing doesn't affect. show error then `target.focus()` (desc etc). For split focus first checkbox if any. For payer focus. For people no people focus personName? If adding expense no people, show message and focus name input. Preserve typed.
Only one form error visible at a time? clear other on submit? If person error shown then user expense invalid without fixing person perhaps two. Accept. Could clear person error on person input. Use function clearError.
Should make messages visible contrast, role alert. I can create `p id=person-error class=form-error hidden` no data attr initially. show sets. Same expense. Error IDs described always even hidden okay.
People duplicate case uses `.toLowerCase()` perhaps unicode case. unique ignoring case. Use `toLocaleLowerCase()` default. Good.

Local state validation:
Could keep straightforward parse. Since localStorage could be absent. Use load:
const raw=localStorage.getItem(KEY); JSON parse; if Array people etc. Filter names strings trimmed and unique. Expenses filter valid object amount integer positive, payer valid, shares array valid. Might not need but robust. Ensure only loaded people and sum shares amount. If old shape split names no shares, could compute. Use stored exact.
Potential name duplicates case. State uses names.
No people removal.
Save with `{people: state.people, expenses: state.expenses}`. People as array strings simplest. Data all.
`localStorage` in sandbox may throw on access; wrap load and save. Set saveStatus text. On load fail don't show validation. status "Not saved — storage unavailable" perhaps.
On startup saveStatus "Saved on this device" regardless nothing saved? Could say "Saved locally" if storage works. Test none.
Dynamic status after add: text "Saved just now" then perhaps not reset. Keep "Saved on this device". A small check.
Announcements `#announcer` sr-only aria-live polite. On actions announce.
Dates unnecessary.

Currency formatter exactly specified. `const moneyFormatter = new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});` format cents /100. Data attributes integer.
Total huge perhaps safe.
Expense share distribution compute with cents integer and remainder. Newest first.
Balances payer could be not in split, fine.
Settlement zero.
At most n-1 algorithm, no transfer when one nonzero impossible overall balances sum0 unless corrupt. If one nonzero due bug algorithm no transfer but valid state always sum0.
Order leftover selected in order added, checkboxes order same, selected names = state.people.filter(p=>checkedValues.has(p)); remainder index order. Store shares array in that order. Split list expense `expense.shares.map(s=>s.name)`.
Expenses amount paid added to payer map even if case matches. People names preserved.
Expenses removal by id. Event delegation use `button.dataset.expenseId`. id strings.
Data QA duplicates error while shown. Data balance attrs on each row.
Potential automated tests inspect each person list text. fine.
Check each transfer data-cents positive integer no plus.
Option values exact names.
Each split checkbox value exact.
Add expense after no split check show "Select at least one person to split this expense." Keep inputs. checkboxes remain.
Invalid desc with spaces => message and keep original spaces, no trimming input.
Amount `0.001` error. `NaN`, negative error. `10.00` valid. `0.01` valid. `.5` accepted ->50. Good.
Whitespace around amount trimmed on parse but input retained only invalid; valid reset. Desc trimmed stored.
Names whitespace around trimmed stored; empty.
Name duplicates case insensitive; inline.
Name potentially enormous, no max length. Layout overflow wrap.
Expense amount decimals with comma? Could tests enter "12.345" invalid. okay.
Use input `autocomplete=off`, `spellcheck=false` perhaps description spellcheck true.
Enter in name submits. Enter expense submits.
Keyboard custom checkboxes native.
Remove button `aria-label`.
Focus after people add perhaps person input. after delete set focus to first remaining delete or expenses heading with tabindex -1. If tests click remove and immediately DOM no issue. Focus expenses heading is okay.
Heading tabIndex=-1 focus outline perhaps if programmatic; focus visible could show. Better next remove focus else add desc.
Initial render: state loaded then splitSelection all, payerSelection first. `renderAll()` calls `renderExpenseControls` and sets.
Don't render description or amount values from state, so no reset.
After person addition success `personInput.value=''`, clear errors, state people push, splitSelection.add(name), if !payerSelection payerSelection=name, save, renderAll, focus.
renderExpenseControls reads payerSelection but if tests select option then no change and person added? change listener. fine.
`renderAll` calls renderPeople, renderExpenseControls, renderExpenses, renderSummary.
After successful expense:
state.expenses.unshift; save; splitSelection = new Set(state.people); desc/amount reset; payerSelection=payer; renderAll; clear error before? clear first; desc focus.
When renderAll, renderExpenseControls sets innerHTML; payerSelection valid.
People list names escape.
Use template generated from state.
Could use `innerHTML` and escape all user. `initials(name)` returns Array.from(name.trim())[0]. `toUpperCase`, escape.
`formatList` use `Intl.ListFormat('en-CA',{style:'long',type:'conjunction'})` if available; external not issue. Use names in escaped after format? `listFormatter.format(names)` returns raw string, then escape. If not fallback.
Expense shares details perhaps `title` show exact each? Not required. Display `<span>Split between <strong>${formatList}</strong></span>`. If many names line.
Expense item amount `data` not needed.
Paid by exact.
Expense list heading has count badge.
Summary balance paid/share subtext using money.
Balance amount `formatSigned`:
if cents>0 `+${money(cents)}`; if cents<0 `−${money(Math.abs(cents))}` (using unicode minus), if zero money(0). Using money negative could output -$ but explicit consistent. Requirement format money using Intl; abs then prefix okay.
Transfer amount money.
Stats people count numeric not money.

CSS detailed:
```
:root { color-scheme: light; ...}
* box-sizing border-box
html { min-width: 360? } 
```
Do not set min-width 360 because below perhaps scroll, requirement 360. body margin0 min-width? no.
button input select font inherit.
button cursor pointer.
`:focus-visible {outline:3px solid var(--signal); outline-offset:3px}` for all.
inputs focus border etc outline.
`::selection`.
skip link first to main for keyboard; visible on focus.
.app-header border...
.wrap width:min(1120px,calc(100% - 40px)); @600 width calc100%-32.
main padding 42 0 64.
.brand-mark flex none.
.save-state ...
.page-heading flex...
.eyebrow letter spacing .12em.
h1 font DM Serif 42 line1.1.
.summary background etc border-radius 20 padding26 display grid 1.5fr 1fr. `.summary-main` border-right. stats.
.decorative keel lines absolute right; ensure no issue.
.workspace margin-top24 grid.
.stack display grid gap20.
.card background surface border 1px solid line border-radius 18 box-shadow subtle; padding24.
.card-header flex gap.
.section-number small square soft.
h2 21 DM Sans 650 perhaps. h1 serif only brand and total.
.people-list list-style none display flex wrap gap8 margin...
.person-chip background #F2F5F3 border, padding 9; avatar.
Could person chip test person each. Empty state full.
Form fields.
input/select background white border #9CA9AA? Ensure border not text contrast requirement; #89969b.
input min-height48 border radius10 padding.
placeholder #6E787C contrast on white perhaps 4.4? #66747A >4.5. Use #6B767B.
.input-with-prefix position; prefix absolute left 14; input padding-left32.
select appearance custom with background inline SVG? Could use native no external, padding.
.error background #FCECE7 border-left? padding10; color #8F2F1B contrast. role alert.
.btn base minheight44 border etc; primary signal; hover #A83A22; active transform? no need.
.btn-secondary harbour perhaps.
.btn-ghost remove background transparent text harbour; hover soft signal color. Visible remove text.
`.split-options` display grid; container. `.split-option` position relative display flex align start gap10 background #F7F8F5 border. input width18 height18 margin 3px 0 0; accent-color harbour; flex none. label flex1 cursor pointer overflow. Each input id unique and label for. Container testid.
No people `.split-empty`.
`.form-actions` border-top? button.
`.expense-list` list gap12.
`.expense-item` border background white padding 16. top display flex justify-between gap. amount font 18 weight700 white-space nowrap but @mobile move.
`.expense-description` font weight650 overflow.
`.expense-meta` display grid margin top; font-size13.5 color muted. strong color text.
`.expense-footer` flex justify between align end.
Perhaps remove button top to avoid huge.
`.empty-state` text center dashed border padding.
Right .summary-stack position sticky; card.
`.balance-list` rows border.
`.balance-top` etc.
Amount positive color #1F634D, negative #A63B24. In data row perhaps class.
`.settle-card` background harbour? Could use white card but settle section tinted. Settle up separate card with harbour dark header? Have right stack card balances and card settle. Settle .card with top border 4px signal? Steady. Use `.settle-card {background:var(--harbour);color:white;border...}`; transfers white surface with dark text? Better settle list background white, text. Headings white. Subtext #D7E2E6 contrast ~? on harbour high. Transfer items background rgba(255,255,255,.08) border rgba; text white; amount signal light #FFD5C8 perhaps contrast. But QA data. Visual strong.
Settle empty dark text.
Transfer `.transfer-route` "Ana <span>pays</span> Ben", amount `$...` on right; @small wrap.
Positive amounts.

Summary helper on light.
Footer small muted, logo line "Money between friends is normal. Even Keel just makes the maths easier." aligns principle. Perhaps footer visible "Owing money between friends is normal. Settle when you’re ready." Nice.

Responsive @900 workspace one col right not sticky and summary grid 2 columns? right stack grid 2 columns to use width if >640. At desktop >960 side. At <=920 `.summary-stack {position:static; display:grid;grid-template-columns:1fr 1fr}` then <=680 one col.
At <=720 trip-summary grid 1fr? could keep main+stats. `.summary-secondary` border-top.
At <=520 stack.
No horizontal.
Touch targets 44.
Screen reader class.
`@media(prefers-reduced-motion:reduce)` disable scroll behavior/transitions.
Print not needed.
Google font stylesheet only external.
Use SVG icons inline markup repeated, allowed.

Should not include comments? fine. Complete HTML doctype lower exact. Respond only. Should ensure JS no syntax issues from template strings, optional BigInt support modern. Use `crypto.randomUUID` guarded `window.crypto && typeof`. local file.
Potential DOM clobber none.
On storage loading, if names include `__proto__`, balances use Map not object. Shares array. Good.
Escape id.
State load validation:
```
function loadState() {
 try {
 const parsed...
 const people=[]; parsed.people.forEach...
 const expenses = parsed.expenses.map...
 return...
 } catch return ...
}
```
Amount integer >0. Payer included. shares validate names and positive? shares may zero if amount cents less than count, base 0 so some shares can be 0; allowed selected person share 0. cents integer >=0. Sum amount. All split one or more.
id string or create id. desc string trimmed? preserve.
Should ensure each selected name only once. use Set.
If invalid local data skip.
Storage access load flag. `let storageAvailable = true;` getItem throw false; saveStatus set. save sets. Save function stringify. If quota error status.
After load no save required. initial status based storage.
`saveState` called on mutations.
No XSS via local state IDs escape.
`listFormatter` creation might unsupported older; fallback try.
Expense selected reads checked values using CSS `input[type="checkbox"]:checked`, values. Names value CSS not selectors.
Show error:
```
function showError(kind,message,field) {
 const el=...
 el.textContent=message; el.hidden=false; el.dataset.testid='form-error'; // dataset.testid produces data-testid yes (dataset.testid)
 ...
 if(field) field.focus();
}
```
`el.setAttribute('data-testid','form-error')`.
`clearError` removes attr, hidden true, textContent '', associated inputs aria-invalid false? On clear person only name. expense set all false, split container perhaps. `clearError('expense')` will set aria-invalid false.
When show specific set only target invalid; clear previous first. `clearError('expense');` then error shown.
If error focus desc, role alert should announce.
`personInput.addEventListener('input',()=>clearError('person'))`.
Expense desc amount payer change clear only if shown? clear on any input, fine. Split container change clear. But split change also updates splitSelection. payer change update and clear.
Error messages:
- desc: "Add a short description for this expense."
- no people: "Add at least one person before logging an expense."
- amount empty: "Enter an amount in Canadian dollars."
- invalid: "Use an amount greater than $0, with no more than 2 decimal places."
- too large...
- payer: "Choose who paid for this expense."
- split: "Select at least one person to split this expense."
Clear inline on successful.
Button submit no disabled.
Amount regex `^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$`. `00.00` parse zero invalid.
Use BigInt:
```
const [wholeRaw, frac=''] = normalized.split('.');
const whole = wholeRaw || '0';
const centsText = whole + frac.padEnd(2,'0');
const centsBig = BigInt(centsText); // if decimals none whole+"00"
if (centsBig > BigInt(Number.MAX_SAFE_INTEGER)) ...
return { cents:Number(centsBig)}
```
For `.5`, split returns wholeRaw '' frac5, centsText '0'+'50' = '050', BigInt valid? BigInt("050") returns 50 yes likely. Better `BigInt(whole)*100n+BigInt(frac.padEnd...||0)`.
return object {error}. Check negative regex.
If huge regex can hold million digits BigInt potentially heavy but okay, perhaps length check >15 before BigInt. no need.
Description max no limit.
Expense ID generation uses `${Date.now()}-${Math.random...}`.
List item deletion event:
```

expenseList.addEventListener('click', e=>{
const button=e.target.closest('button[data-testid="delete-expense"]');
...
const index...
state.expenses=...
saveState(); renderAll(); announce...
const next=expenseList.querySelector(...); (next||descInput).focus();
});
```
renderAll will re-render expense controls resetting split based unchanged selection. okay.
Focus next delete could be first not same index but fine.
Data id in button and li.
`expenseList` ul empty replaced by empty state? Container could be div `id=expense-content`, and each expense `<article data...>`. Test each. Simpler `<div id=expense-list class=expense-list>` with article children and empty div. semantic list use `<ul>` with li. Empty li no expense test. `li.expense-item`.
Remove button contains SVG aria-hidden and span Remove.
People ul li person.
Balance ul.
Transfer ol? each li transfer data.
No expenses heading count "0 expenses" but separate.
Summary stats "1 person" plural.

Announcement escapes? textContent.
Total sum might exceed safe when many expenses even each safe; use reduce integer possibly unsafe. Requirements typical. Could clamp? no.
Settlement sort stable:
```
const debtors = balances.filter<0.map...sort((a,b)=>a.cents-b.cents || a.index-b.index) // most negative first.
creditors sort b.cents-a.cents.
let d=0,c=0;
while...
if zero increment
...
```
Works.
Balance row subtext paid and share. Total paid map and share map separate. Use Map.
Settlement display names escaped.
No non-zero test extra data.
`formatList` raw and escape. I might need exact split who names. yes.

Total paid/share and balance text ensures user understand.
Header save status has icon dot and text id. Mobile at 360 brand + save perhaps fits: wrap 328, brand ~170, save 120 =>290 + gap, okay. tagline hide mobile. `save-state` label "Saved locally" shorter. Requirement saved local. Use visible "Saved locally".
Footer width.
No external icons.

I'll consider QA test possible flow:
- open, click add-person empty => `[data-testid=form-error]` visible. yes.
- input "Ana", click, person count1. Person form success clear.
- input "ana", add => error. yes.
- add Bob.
- split container checkboxes length2 and checked true. After adding Ana render split Ana checked. After adding Bob: before state push sync selection from current (Ana true), then add Bob to set => both true. good.
- payer options values.
- fill desc amount and payer; tests use `selectOption({label:'Ana'})` or value works.
- split checkboxes uncheck Bob perhaps.
- add expense: reads checks; distribution. expense list.
- balance row data-cents correct e.g 100/3 selected all shares Ana34 Bob33? amount 100, payer perhaps Ana. base33 remainder1 -> Ana34 Bob33, balances Ana66 Bob-33. yes.
- order expense newest first unshift. yes.
- invalid expense retain typed: I don't render, yes. If no split and show error focus first checkbox but values remain.
- local reload: inputs reset expected, state persists. state people, expenses. splitSelection all on reload. payer first. yes.
- remove expense: event delegation data id.
- settle transfers at most n-1.
Potential duplicate data-testid form-error hidden: clear removes, show adds. good.
Main data-testid app exactly.
Money uses exact Intl constructor. yes.
`data-cents` on balance signed integer e.g 0 "0", negative "-33".
`data-cents` transfer positive.
`data-person` case name escaped decoded property exact.
Checkbox values name with `&` browser decode.
Payer options same.
ARIA every input visible label: person label; desc; amount; select label; checkboxes each. Buttons no issue.
Perhaps amount `$` prefix aria-hidden. visible CAD in label.
Color contrast placeholders etc.
At 360 `.wrap calc100%-32` and card padding20 => content 288. person button full. Summary transfer route. no horizontal due long money perhaps white-space can overflow. Should ensure 360 standard values no. Use `overflow-wrap:anywhere` names. `.expense-amount {white-space:nowrap}` $1,234.50 85 px fine. Large perhaps. stats total amount clamp. transfer amount white-space. Container grid minmax0. Header save can hide text? at 360 widths: logo mark 38 + gap10 + brand word perhaps 103 =151. status dot8+text88+padding? 110. total gap16 =>277 under328. fine.
`main` page h1 38.
No horizontal body `overflow-x:clip` can guard but accessibility don't hide? use overflow-x:hidden perhaps requirement no horizontal scrolling. Better structurally and `overflow-x:clip` to handle decorative pseudo. Decorative within summary overflow hidden. No need body.

One complete HTML ~1000 lines perhaps desired. I can provide around 800 lines. Make sure not overdo. Respond with code only.

I'll sketch markup:
```
<body>
<a class=skip href=#main>Skip...</a>
<header><div wrap header-inner>... </div></header>
<main id=main data-testid=app class=wrap>
<section class=page-heading aria-labelledby=...> ...
</section>
<section class=trip-summary aria-label=...> ... ids
<div class=workspace>
<div class=stack>
<section card aria-labelledby people-heading>...
<form id=person-form novalidate>...
<ul id=people-list>
</section>
<section card> expense form...
</section>
<section card> expenses...
</section>
</div>
<aside class=summary-stack aria-label="Balances...">
<section card ...>
...
</section>
<section class="card settle-card">...
</section>
</aside>
</div>
<footer>...
</main>
<div announcer...>
<script>...</script>
```
Footer inside main okay.
People form list heading "On this trip" with count? People section h2 "People" and subtext. `people-count` small pill. List empty.
Expense form h2 "Add an expense". Expense list h2 "Expenses" and `expense-count`.
Overview counts IDs.

Use inline SVG defs repeated no issue.
Form person visible label "Person’s name" apostrophe.
Expense amount no `required` attributes? Could add required but novalidate custom. `required` semantically. Payer required, desc required. Checkboxes can't required all. Name required. Input no `maxlength` to not reject tests.
Split fieldset `aria-describedby=split-help expense-error` but expense-error general perhaps all.
Form errors after fields. Use `<p id=expense-error ... hidden></p>`.
Submit button perhaps primary with icon.

Initial empty `select` markup option, JS render.
Expenses list initial empty via JS.
No JS fallback perhaps not needed.

Load before DOM script at bottom.
Date newest no date displayed, not required.

Aesthetic summary dark card decorative curved lines:
```
.trip-summary::after { ... border:1px solid rgba...; border-radius:50%; width:260;height:260; right:-80; top:-150; box-shadow...}
```
No horizontal overflow due overflow hidden.
`.total-spend` DM Serif 40.
summary secondary display grid 2. label and value.

Buttons:
`.button-primary {background signal;color:white;}` hover. focus outline signal on signal might low distinction but outline with 2px white? Global focus outline #C2462B on white good. On primary focus outline harbour perhaps CSS `.button-primary:focus-visible{outline:3px solid var(--harbour); outline-offset:3px}` on light. On dark settle no buttons.
Links none.

Balance positive negative contrast on light. Dark settle transfer amount white.
Settle card `.settle-empty` border rgba color white.
Eyebrow on dark #F4B7A7 contrast on harbour? #F4B7 high yes.
Settle description #DCE5E8.

Local save error signal dark on header light. `.save-state.is-error` color #9E351F.
No dynamic error data-testid for storage because only inline validation messages need; no.
Validation error icon could via ::before "!" circle. Fine.
When clear text hidden.
Error margin.
`aria-invalid` checkboxes container? Set splitContainer.setAttribute('aria-invalid','true') though div aria-invalid allowed global. Clear.
Focus visible native.

Form status not using toast.
Input error border via `[aria-invalid=true]`.

Initial storage loaded error state `storageAvailable` defined before load. `loadState` catches parse vs access. If parse corrupted remove? no, start empty and save next action. Could set raw invalid no problem.
Validation loaded amounts:
```
const amount=e.amount ?? e.amountCents
```
only own.
No migration needed.
Store `description` or `desc` use desc.
Save state expenses with id etc.
`shares` array.
Data parse names unique.
Case insensitive mapping? Loaded payer exact from people via includes. If storage case diff skip, own state exact.
`cleanName` trimmed.
No ability to reorder.

Settlement computation call each render. `calculateBalances()` returns list objects `{name,balance,paid,share,index}`. Transfer algorithm uses copies.
Total `state.expenses.reduce`.
Render counts plural.
`renderSummary` also top stats.
People empty state copy. Balance empty no people, if people and no expenses show each zero + settle "You’re all even" perhaps useful. "Add an expense and balances will appear here" but rows still show. Good.
Settle no people "Transfers will appear here once there’s something to settle." People no nonzero "You’re all even" and "No transfers needed right now."
Expense empty "No expenses yet" "Add your first shared cost above. Newest expenses will appear here."
People empty "Your trip starts with your crew" etc.
Principle in settle all even "Owing money between friends is normal. Settle whenever you’re ready." Perhaps when transfers nonempty footnote "One or a few transfers, then you’re square." In empty "Nothing to settle. Owing money between friends is normal—but right now, nobody does." Avoid negative.
At footer consistent.

Expenses split list perhaps huge but wraps.
Initials avatar color variations? Could generate same colours per index with classes `avatar-tone-${index%3}`; inline render. Tones light. People list strong.

Avatar `aria-hidden=true`.
Balance can no avatar to keep simple.
Transfer route number circle.
Expense remove button color #8C3422 with hover background. Text contrast.
`small` fonts 13 min but WCAG no min requirement.

JavaScript clearing errors:
```
function clearError(which) {
 const error = ...
 error.hidden=true...
 if which person personInput.removeAttribute...
 else ...
}
```
`showPersonError` calls clear first then sets.
`showExpenseError(message,field)` clear then set.
If person error remains while expense operations perhaps not issue.
Input clear person.
For expense fields input events clear expense error could erase message when focus? no.
When submit no people show error and focus personName; expense desc/amount stay.
Expense payer read `.value`; if invalid.
At submit before no people description validation order? Requirements no specific. I might validate description first then people. If user initial click add expense empty gets desc message not add person; next amount etc, eventually no people. Better check people first? Empty state button perhaps user click sees add person. Automated invalid desc with people works. Use desc first typical, then amount, then people/payer/split. No people and valid desc amount amount then payer error if select no value, but clear message "Add at least one person" should check after desc before amount perhaps. I'd do if no people first so clear. But test empty desc with no people perhaps expects required desc? unspecified. No matter.
Order:
```
if (!desc) ...
if (!state.people.length) ...
const parsed ...
...
```
Amount required validation after desc.
Checkbox selection read before perhaps.
On valid share assignment.
Amount cents >0.

Name input duplicate case Unicode.
`name.toLocaleLowerCase()` could Turkish environment but same both.
Name empty zero width not considered empty; trim doesn't remove zero width per JS. okay.

Storage event across tabs not required.

Focus after render and input: `renderAll` replaces split controls, if remove expense focus new button. Fine.
Test may hold reference to checkbox after adding expense, stale expected no.
Use text content for stats.

Potential format Money negative cents: `money(cents)` called only nonnegative except perhaps total no. `formatBalance` prefix.
`Intl.ListFormat` output includes "and", meets.

CSS form button layout.

I'll compose response carefully. No explanations. Ensure start exactly <!doctype html>. I'll include long complete.

Should review JS syntax at end:
- Template string class with ternary nested.
- Escape `formatList` output.
- `expense.shares.map(...` etc.
- Event listener button closest can be null.
- `CSS` no unsupported escape.
- `window.crypto` safe.
- `BigInt` constants use `100n`, okay.
- localStorage initial `loadState` references `makeId` defined function declaration hoisted.
- `storageAvailable` let defined before load.
- `const stored=loadState(); const state=...`.
- `splitSelection` initialized after state.
- DOM refs before render all.
- `renderExpenseControls` uses payerSelection and splitSelection.
- `renderAll` invoked.
- `syncSplitSelection` in person submit reads existing and filters previous? Before adding:
```
splitSelection = new Set([...].filter(state.people.includes))
```
Then add name and splitSelection.add.
- if no previous checkboxes initial splitSelection may all but after DOM existing yes.
- render controls after load check all.
- `payerSelection` update listener.
- successful expense `splitSelection = new Set(state.people);` `payerSelection=payer`.
- adding person if payerSelection invalid set first.
- Save status text.
- announcing save etc.

`renderPeople` count update; people count pill perhaps id.
`renderSummary` balances HTML; `.balance-row.class` based.
Balance subtext `Paid ${money(paid)} · Share ${money(share)}`.
Signed balance string.
All even no transfers but if no people special.
Transfers sorted.
`settle-help` dynamic text.
`balance-empty` if no people.
`settleList.innerHTML = transfers...` no empty list separate settleEmpty hidden.
Use hidden attributes in markup, CSS `[hidden]`.
Set `settleList.hidden=...`, `settleEmpty.hidden=...`.
Balances list hidden if no people, balanceEmpty.
Expense list content empty state as div not li? `<div id=expense-list>` can contain article. Use no list semantic but articles okay. QA each expense. `expense-list` div.
People list ul with empty li.
Balances ul.
Transfers ul.
Expense items article. Fine.

Expense newest first header. Remove button.
`type=button` delete.

When expense list empty `innerHTML = empty...`; else articles.

Delete handler get id via `button.dataset.id`; HTML data-expense-id maps dataset.expenseId. use that.
Index by String.
After render query delete. Focus first.
Announce description stored raw text.

All good.

Should ensure WCAG AA muted text #5E6B72 on #F6F3ED ~4.8. small. Soft signal error #8F321F high.
Button signal white 5.
Positive #21614D on white high.
Dark helper #D8E2E6 high.
Header save #52666B.

At mobile `summary-stack` aside balance cards. h2.
Main top no horizontal.

I'll respond with HTML.