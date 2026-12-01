I'll deliver a complete HTML only. I'll carefully implement requirements and design. I can make it robust for QA. Should think architecture, accessible, localStorage, validations, error testid only while shown. Add people, list, expenses defaults everyone. Integer cents and deterministic residual order added. Balances, settle algorithm at most n-1. Must persist state. UI polished.

I should use the Google Fonts link, which is allowed. Choose Fraunces? Steady honest. Perhaps "Manrope" for UI and "Newsreader" for display? Quiet confident. Use "DM Sans" + "Fraunces"? Even Keel nautical subtle. Main navy, warm signal. Background warm offwhite #F5F3EE, cards white, borders. Header brand simple wave/keel SVG? No external scripts, inline svg allowed. Main app. Dashboard top balances perhaps. Layout people and add expense cards, sidebar summary. Responsive. Ensure mobile 360 no overflow. Amount input proper. Buttons. Inline errors in respective forms. If any error shown data-testid form-error. If person error and expense error simultaneously? Could be multiple allowed any. Clear messages. Keep input invalid. Add person success resets and focus perhaps. Expense payer and split rebuilt. Preserve selections upon person add with everyone new selected default? Requirement everyone selected by default. On initial render no people placeholder. When people change select all unless previous selected? New person gets checked. Good.

Person list can include chip index/avatar initials, paid/share perhaps not necessary. No remove person required.

Expense form fields: desc text, amount text input inputmode decimal perhaps easier validation at most 2. Use type text to reject invalid and keep. Payer select visible label. split fieldset legend visible. Checkboxes. Add. Errors focus field perhaps. Dynamic error aria. All visible labels. Delete keyboard. Expense list newest first. Description output safe textContent. Delete by id.

Balances list each data-person exact and cents signed. Show paid/share perhaps. Positive is owed, negative owes, zero settled. Settle-up algorithm greedy sorted debtors ascending creditors descending; transfer min, records. Could cause n-1. Use cents. Data. Empty states.

Persistence: key even-keel-state-v1, schema people array strings, expenses objects {id, desc, amountCents, payer, split:[names], shares perhaps object} robust. On load validate somewhat. Existing malformed ignore. Use normalized name duplicate. ID crypto randomUUID fallback. Recalculate shares perhaps stored. Maintain addition order. Payer and split names. Shares computed when adding. Use map object safe? Name could "__proto__" etc use Map internally, expense shares array {name,cents} safer. When rendering, derive map. Split equal: base floor(total/n), remainder total % n; selected people sorted by trip order (selection likely people order). Every selected in people order. share base + 1 if idx<rem. Amount >0. Max safe? Validate cents <= Number.MAX_SAFE_INTEGER and parsing. Input regex /^\d+(?:\.\d{1,2})?$/ allowing "10."? At most 2 decimal and >0. Common amount "10." could reject clear. Trim amount. Could allow 1,000? Not required. Use strict CAD amount. Regex perhaps /^(?:\d+|\d*\.\d{1,2})$/ allowing .50. Amount "10" yes. "10." reject. Convert parts. Number string huge => finite check. Must preserve typed if invalid. No re-render form on failed. Good.

People errors inline and duplicate case insensitive using toLocaleLowerCase? trim. Name unique ignoring case simple toLowerCase. Unicode perhaps toLocaleLowerCase en-CA. Use trimmed. Empty reject. Avoid overly long? Not required. Can set maxlength 60 but if too long browser prevents. Description required, perhaps maxlength 120. Keep exactly trimmed or original? Description trimmed to output. Requirement desc required. Fine.

People list updates and expenses. renderAll rebuilds person lists, expense form options. Must not erase user typed when person added? Could preserve desc/amount and split state. On add person, form reset? Only name clear. renderPeopleControls preserving current desc etc no input touched. Build select only, checkboxes. Payer preservation if still exists. Default first person. Check all if no previous people; after addition new selected all? Good. On initial everyone selected. I'll implement syncPeopleControls:
const priorPayer=payer.value; const hadPeople options etc; const checked = new Set([...checkboxes].filter...).
Rebuild. payer selected prior if valid else first.
For splits, if previous people count=0 then all checked. Else preserve checked existing and set new person checked? "everyone selected by default" arguably after adding new people should default all. Could all remain checked if previously all checked; if custom selection, preserve custom and new perhaps unchecked. Implementation track wasAllChecked = previous count>0 && checked size==prevcount. If no prev or was all -> all checked, else preserve. Good.

After adding expense: reset description amount, payer remains perhaps first? split everyone. Reset form sets select first; then rebuild all checked. Focus desc. Success announcement status. No form error. Inline error exactly. Could use role alert. Message clear. Validation sequence desc, amount, payer, split. Set aria-invalid relevant. Focus invalid. No validation messages while hidden: error container hidden and remove testid? Requirement any inline message while shown data-testid. Can always data-testid on hidden empty div tests often locator sees 0 if hidden? They may count. Better create element only when show and remove when clear. Function showFormError(formType,message,field): container.replaceChildren p data-testid form-error role alert text. Hidden container always. clear removes. Two separate errors can show? Clear each on submit and input perhaps. I'll clear on input corresponding form. If hidden no testid. Good.

People list each article/listitem data-testid person. Use ul. Name text. Show "Person 1" perhaps. Person count. Empty state. Balances no people empty state. Expense summary top could show total. App header tagline "One trip. One honest total. No awkward maths." Not marketing; tool header. Small CAD badge. Main title "Even Keel" in header. Summary hero "Keep the trip, lose the maths." perhaps brand but tool itself. Could have "Trip ledger" and total spend. Should make it calm.

Detailed layout:
body background.
a skip link.
header top .shell brand with inline SVG mark two horizontal wave lines and slanted keel? Brand text Even Keel / "Trip expenses, made even." Right local save indicator "Saved on this device" with dot and CAD. Header dark navy perhaps top band. Main width 1180.
section intro with eyebrow "YOUR TRIP LEDGER", h1 "Everyone enjoys the trip. Everyone pays their share." perhaps this is marketing. Better h1 "Keep everyone even." p "Add your crew, log what you paid for, and see the simplest way to settle up." Fine.
Overview stats (total spend, people, expenses) perhaps visual.
.workspace grid main column 1.4 / side .8? Input left expenses, summary right. People card top full width? Could use 2-column .setup-grid people card 0.8 and expense 1.2. Then lower ledger and settlement side.
Design structure:
main data-testid app
section page-heading
section stats 3
div workspace:
div primary-column:
section card people
section card add-expense
section card ledger
aside summary-column:
section card balances
section card settle
At desktop summary sticky? Could avoid. Grid 1.5fr .9fr. People and expense in left. Ledger full perhaps primary. Good. On mobile all stack with balances after ledger, user must scroll; summary important perhaps CSS ordering aside before ledger? Not necessary. Could layout people+expense then summary+ledger. Current left ledger before aside. Fine.

Colors AA: #1F3A4D on #F6F4EF. Signal #C2462B white contrast? Calculate roughly #C2462B luminance: R.538? srgb .761 lin .54, G.275 lin .061, B.169 lin .024 weighted .115+.044+.0017=.16; white contrast 5.0, passes. Darker hover #9F351F. Muted #596872 on white passes ~5.8. Background #F4F1EB. Border #D9DED9. Soft signal bg #FBEAE4 with dark #8B2E1C. Positive teal #1D6556 on #E7F3EE; negative #9C3824. Inputs borders #77838A? 3:1 UI. #89959b perhaps. Use #879198 2.9; choose #6F7C83. Focus #C2462B 3px outline offset 2. Buttons Signal. Secondary navy text. Checkbox accent-color. Accessible hidden .sr-only. No hidden focus.

Money Intl. data cents string. Paid minus shares. Signed totals. Display sign? Intl negative automatically -$. Positive plus sign prefix perhaps "+$..." and data positive. Zero. For balance status "is owed", "owes", "all even". Names paired with amounts. Avoid relying color.

Settle list transfer with from, arrow, to and amount. Data on li. Perhaps sentence "Ana pays Ben" plus amount. Include aria. At most n-1. Empty if no nonzero: if people then "You're all even" / if expenses all zero impossible. If no people "Balances will appear here.".

People empty useful.
Expense split no people: p "Add at least one person before logging an expense." Add expense button disabled if no people? Tests may click and expect error? Requirement reject invalid expense clear. If disabled no message. Better not disable, clicking shows add person. Select disabled if no people but test sets after people. Add button active. People empty payer select with option "Add a person first", disabled. Split empty message.
Add expense validation payer valid etc.
Delete with aria-label "Remove expense: description". Confirm? Not needed; immediate. Show status. Delete newest.
Expense split display all names, perhaps text.
Total expenses sum can exceed safe? Use safe perhaps amounts capped safe, total could overflow if many; not likely. Can validate total safe? no.
LocalStorage errors caught. Saved indicator if error "Couldn’t save on this device" perhaps. Save on mutation. Loading. Storage schema. QA may reload and compare. Good.

Date not needed. Could show newest label. No date.
Person balance data rendered from each people list in order. Total paid and share visible.
Name uniqueness: trim and case insensitive. Input trimmed but inner whitespace allowed. Error duplicate includes existing name.

Settle algorithm:
const creditors=balances.filter>0 map; debtors <0 with owe=-balance.
sort amounts descending stable perhaps names; i,j.
while; amount min; push {from debtor.name,to creditor.name,cents}; update; increments when zero. Number nonzero k, <=k-1 for exact sum. Data attr positive.
No rounding issue integers.

State persistence validate: avoid complexity but should complete.
const raw JSON; people filter strings trimmed unique. expenses map if desc string, cents positive int, payer included, split array valid unique non-empty, shares array perhaps. Use recalcShares(amount,split sorted people). id string else generate. Then render. Should preserve newest order stored. State expenses unshift, local array newest. Fine.
Storage total safe.

XSS safe all DOM createElement textContent, no interpolation user data except attributes setAttribute safe. I can use template static innerHTML but user text via textContent.

Font Google link preconnect is external resource? only Google Fonts stylesheets allowed, preconnect isn't resource content perhaps okay but omit preconnect to strict. Link href fonts.googleapis.com css2 family=DM+Sans... & family=Fraunces... and display=swap. External fonts.gstatic implicitly allowed. Typefaces "DM Sans" body and "Fraunces" heading. Perhaps Fraunces lends editorial warmth; steady. Logo Fraunces. Use font weights.

No horizontal overflow: box-sizing, min-width:0, word-break overflow-wrap:anywhere for user names. Amounts can large, font size clamp. Stats grid minmax(0,1fr) mobile 3 may squeeze at 360. Make stats 3 columns perhaps values big can overflow. Use grid-template-columns repeat(3,minmax(0,1fr)), stat value clamp .95-1.4 and overflow wrap. At <=600 stats perhaps total span2? Could use display flex cards. Simpler .stats grid 3; mobile .stat padding 12 10; labels small. $1,234.50 at 100px could overflow; overflow-wrap:anywhere but money ugly. CSS font-size clamp. Requirement works 360 no horizontal. min-width 0.
Forms grid two columns at >480. Amount suffix CAD fixed. input width 100%, min-width 0. Button full width mobile. split list max-height? No. Each checkbox row flex. .check input flex 0.
Header content flex wrap.
Expenses item layout grid 1fr auto, delete at bottom. Amount no wrap perhaps huge overflow; use overflow-wrap anywhere. Large numbers. Money CAD no decimals weird.
Person badges initial perhaps user names blank impossible. Use first char uppercase.
Visual no excessive gradients. Deliberate accents: navy top header, card borders, orange small lines. Signal dot, settlement dark navy card perhaps high design. Settle card background #1F3A4D and text white. Transfer white-ish surfaces. Empty states muted light #D4DEE3 contrast on navy perhaps 8. Positive amounts #FFD9C9? Text. Balances white. This gives nice contrast. Settle button none.
Stats top perhaps white.

Main dark header? Body top header dark, main h1 dark. Brand. Header note "CAD • Saved locally". Good.
A small hero balance line? Stats enough.

Footer "Owing money between friends is normal. Even Keel just makes it easy to sort out." Plain brand principle, calm. And "Amounts in Canadian dollars." No extra marketing.

Accessibility: fieldset split legend; error role alert. aria-describedby for hints and errors. Error dynamic id on message, fields described? Set global desc hint static. Could set error id and form aria? Simpler error role alert enough, aria-invalid and focus. Visible labels. Select option values exact names. Checkboxes values exact. Delete buttons. Focus visible global :focus-visible. Disabled focus irrelevant. Live status role status visually hidden for mutation. Headings hierarchy. Lists semantic.
Native checkbox names same "split". Payer required. form novalidate to custom. Person form novalidate. Amount no $ input perhaps visible "CAD" prefix not needed. label "Amount (CAD)" and hint. Use placeholder "0.00".
Enter in person works. Expense checkboxes keyboard.
Add person button type submit data testid.

On input clear errors? clear all and aria invalid. For expense change payer/split clear. Fine.
Status no form-error.
Duplicate name error keeps typed. Successful person clears.
When no people expense submit, description etc validations first perhaps payer. Clear.
Currency formatter no currency code. `fmt.format(cents /100)` for huge safe, good. Balance plus.
Expense display fmt.
Shares distribution exact. Split order by people filter selected. For load.
All selected default initial and reset. After deletion no form reset.
State saves everything (people, expenses). UI typed doesn't need save.

Could add optional reset trip? Not required avoid.
People list perhaps balances duplicate data-testid person only list. no other. Each expense list one. Balance data.
Use data-person attribute and data-cents.
Transfers positive data.
Form error only shown. `showError(slot, message)` create p. If both person and expense error old remains possible but okay. On successful other perhaps clear only own. Tests `getByTestId('form-error')` might strict if both errors from earlier tests. Typically after a person error then fill valid name? input event clears. Expense errors clear on input. Good. Add person click invalid twice replace one.
If tests programmatically set input and click no input event after old error? successful add should clear person. Fine.
Expense successful clear expense.
On person add, if expense error remains then test strict perhaps not issue. Could clear all errors on any successful action? Better clear specific but "Any inline validation message" multiple valid. QA likely locator.first.

Deleting update render balances etc. renderAll also rebuild people controls and loses unchecked selection after delete? sync preserve. If expense delete then render all rebuild form but typed desc amount unaffected. Good.
Focus after render delete: button removed, focus body. Could focus ledger heading via tabindex -1? Accessibility ideally focus next delete or heading. Implement after delete render, set status, focus next expense delete at same index or ledger heading. Heading tabindex -1 with focus. Focus always visible even programmatic :focus-visible perhaps. Not critical.
Adding people re-render list, name focus. Expense controls rebuild doesn't affect name.
Adding expense renderAll after form.reset? Sequence capture values then mutate; form.reset(); renderAll; sync sets all. Good.
Payer option previous after reset first. split default all because reset happens on DOM existing checkboxes to original checked attributes. I can set previous count etc; all originally `checked=true` attribute if created default? sync preserve if custom was all false but reset returns initial checked statuses based attr. Better after reset call sync with forceAll=true. `renderAll({resetSplit:true})`. Or set checked all after. Function renderAll(resetSplit=false). For person addition preserve. For delete preserve. Add expense reset and render all then all checked. Good.
`renderPeopleControls(forceAll=false)`.
Initial `renderAll(true)`.

Expense list empty state. Stats update.

No inline onclick. script at end.
Reduced motion no animations except perhaps none.
Print no need.
Viewport.
Language en-CA.
Title.

I'll respond with only the HTML. Make sure no markdown. I can write ~1000 lines? Aim 700. Carefully avoid bugs.

State validation amount parsing:
function parseAmount(raw) {
 const value=raw.trim();
 if (!/^(?:\d+|\d*\.\d{1,2})$/.test(value)) return null;
 const [wholeRaw,fractionRaw=''] = value.split('.');
 const whole = wholeRaw || '0';
 const centsString = whole + fractionRaw.padEnd(2,'0');
 const cents = Number(centsString);
 if (!Number.isSafeInteger(cents)) return null;
 return cents;
}
"000" ->0. ".5" ->05 =5. "1.2" whole1 +20=120. "1" whole1 + ''= '1' => 1 not 100! I should explicitly if no dot: cents Number(whole)*100. Or fraction pad and `Number(whole)*100 + Number(frac||0)`. Safe multiplication check. Big whole. `const cents = Number(whole)*100 + Number(fraction.padEnd(2,'0') || 0);` correct. .5 Number('')? whole '0'. Good.
Regex allows "00.50".
Reject exponent, commas.
Error "Enter an amount greater than $0, with no more than 2 decimal places." If unsafe same message perhaps "Enter a valid amount..." clear.
description input trim.
No people case payer select empty.

`sharesFor(amount, splitNames)` returns array, base. selected ordered. Use index<remainder.
Paid map adds expense.amountCents to payer, shares each. If payer not split paid full and balance positive. Great.
`calculateBalances` Map initialize names. expense valid.
Stats total reduce.

LocalStorage save `JSON.stringify(state)` includes version. Loading:
if (!data || !Array.isArray...) return default.
people loop.
expenses:
desc trim nonempty, cents positive safe int, payer in people, split array some valid unique. Compute. id string. if invalid skip. Keep order.
State global let.
Storage status element update. On load if malformed no save until mutation.
Saving note initially "Saved on this device"; if localStorage unavailable change. Fine.
Storage key perhaps tests clear localStorage generic.

DOM helper `el(tag,className,text)`.
Build via innerHTML static for icon? Use SVG static in HTML. Dynamic use create.
Expense split checkbox labels includes share perhaps no, just person name.
Payer select options.
People list:
li data-testid person, avatar, div name + "Added first"? Avoid. show name only and order "#1" accessible. Trip order matters residual, could subtly show "1" avatar. Better initials. Person order not visible but algorithm uses state.
span class person-index `${i+1}` with aria-hidden. Name.
Empty p.

Balances rows:
li data-testid balance etc
div balance-top name, amount
div balance-meta paid x · share y
span balance-state perhaps top. Layout.
For positive text `+$...` amount. `data-cents` String.
class owed/owing/even.
Settle:
ol? Transfer order no significance. ul. li attr. from and to spans. amount.
arrow svg? Text → accessible aria hidden. Sentence screen readers. `span from`, `span arrow aria-hidden`, `span to`, `strong amount`.
Empty settle no people vs all even.
Expenses:
li article? li data testid. header desc and amount. payer line `Paid by <strong>`. split `Split between ...`. Delete.
Description long wrap. split names join ', '. No list semantics required.
Use actual button class delete text "Remove" and icon × aria hidden.
Expenses newest first via unshift.
Expense count in heading dynamic.
People count.
Stats counts.
Settlement total transferred optional no.

Inline error slot `<div id=person-error-slot class=form-error-slot aria-live=polite></div>` child role alert redundant but okay. show creates p `data-testid`. no hidden.
Input describedby person-hint perhaps no hint? Add "Use a name your friends will recognise." visible? Every label visible. Hint.
Error focus.
`markInvalid` clears previous aria invalid? clearError removes on form query all. `clearError(form,slot)` etc.
On show error, clear slot then p. Field set aria-invalid true.
Form listeners input: clear error and all aria invalid; but when typing desc amount error clears all okay.
change included input for select fires change not input consistently; add both.
On submit invalid show.
After adding person status.

Save indicator with role status perhaps updates only fail. `saveState` catches.
`announce` text reset with setTimeout? Simply status.textContent message; repeated not read but okay.
No alert on successful needed.

CSS focus: `:where(a, button, input, select, [tabindex]):focus-visible { outline:3px solid var(--signal); outline-offset:3px; }` on dark settle focus orange #E98166? Signal against navy contrast? #C2462B vs navy ratio ~1.4 not visible 3:1. Global focus signal fails on navy buttons? Focus outline outside on card white mostly. Buttons signal focus outline navy perhaps better use dual box-shadow? `outline: 3px solid #D65C3F` with white offset? Use `outline:3px solid var(--focus); outline-offset:3px;` focus #A9341D on light; on dark could white. Specific `.settle-card :focus-visible {outline-color:#FFFFFF}` no interactive there. Header skip link focus white.
Button primary signal background and focus outline #1F3A4D (3:1 vs orange? ~1.5) outer background white good. Fine.
Input border focus signal and outline.
Text contrast muted #59666D on #F7F5F0. On soft #EEF1F0.
Button delete #8F3020 passes.
Signal subtle decorative.

CSS `font-family` fallbacks.
Main max 1180 padding 24 mobile16.
Card border radius 18. No default heavy.
Header logo mark with line. SVG title? aria-hidden.
Page h1 Fraunces size clamp 2.1 4vw 3.4.
Stats margin.
Forms section separators.
Payer/split border-top perhaps.
Checkbox container with background.
Button full.
Balance card heading.
Settle dark.
Responsive grid at 900.
At 360 main p 16, cards padding 18, content width 296 no overflow.
Stats perhaps grid mobile `grid-template-columns:1fr 1fr; .stat:first-child {grid-column:1/-1}` gives total larger. Desktop 3. Good. Total value.
Header save note wraps.

Expense row on small: grid columns minmax0 auto, amount font. Remove under. `min-width:0`.
Transfer grid perhaps name pair and amount, at 360 summary full width. transfer names flex wrap. amount no huge; overflow-wrap anywhere.
Footer.

Could make aside order? Fine.

Testing names case duplicate. Uses `nameKey = name.toLocaleLowerCase('en-CA')`, unique. local load.
Payer option value name. Checkboxes value name.
Error data attr set exactly.
Balance cents signed Number string. Zero "0".
Transfers cents positive.
No balance elements when no people. Good.
Expenses each with data testid. Delete buttons each.
People each list.
Main data testid app.
IDs unique.

One nuance tests may expect `data-testid=expense-split` container present even no people yes.
Payer select present.
Default checkboxes checked all after adding people. When adding second after first with all checked, yes. If test unchecks and adds person not relevant.
New expense split leftover order people addition; `orderedSplit=state.people.filter(name=>splitSet.has(key? exact))`. Names unique case. check value exact. Good.
Description required input but novalidate.
Amount at most decimals strict.
Expense invalid retains everything because no render. show error only. If payer no people controls no change. Good.
Person invalid retains name. clear errors on input but not values.
Reload state render.
LocalStorage includes cents integer.
Deleting list updates all.

Settle list algorithm deterministic. Sort descending, ties stable insertion modern stable. People nonzero <= n. Example creditors and debtors. Sum zero. while floating no. Good.

Potential `CSS.escape` not needed.
`crypto.randomUUID` secure perhaps file context crypto exists. fallback Date+random.
No external scripts.

Do I include name remove? no.

One complete doc. I'll formulate.