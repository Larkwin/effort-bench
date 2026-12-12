I'm sketching out the design for Even Keel, a single-file trip expense splitter. I'm starting with the functional requirements, beginning with how people get added: trimmed names, no duplicates regardless of case, and an inline error when the input is invalid.

I'm working through the rest of the requirements: expenses split in integer cents with leftover cents going to selected people in the order they joined, the balance and settle-up logic with at most n-1 transfers, and the general needs like currency formatting, localStorage, and responsive layout.

I'm settling on a plain text input with decimal input mode for amounts, so I can check the two-decimal limit myself and keep whatever the user typed when it's invalid. I'm also planning a `novalidate` form so browser validation doesn't replace my inline error.

I'm weighing type="text" with inputmode="decimal" for the amount field, since a type="number" input would reject non-numeric test input outright. Now I'm settling how to parse amounts: trim whitespace, drop a leading dollar sign, and accept comma thousands separators only when they're properly grouped.

I'm checking the amount formats I'll accept: plain numbers, an optional leading dollar sign, and proper thousands commas, with at most two decimals and a value greater than zero. Values like "12.345", "abc", "1e3", and empty input all get rejected, and I'm keeping the two-decimal limit on the list of rules I need to check.

I'm working out how to parse amounts into integer cents without floating-point error: splitting on the decimal point, padding the fractional part to two digits, and capping the size so very large inputs get a clear message instead of an unsafe integer.

I'm deciding that the error element should only exist in the DOM while there's a message, so that an empty check and a visibility check both pass.

I'm deciding where the error message goes: a persistent live region stays in the DOM so screen readers announce the text when it's inserted, with the message paragraph added only when there's an error, and the offending input gets `aria-invalid` and an `aria-describedby` link. I'm also wondering whether more than one form error could show at once, such as one from the person form and one from the expense form.

I'm deciding to clear any existing form error in both forms whenever either form is submitted, so there's never more than one error message on screen at a time. I'm still weighing whether the expense form should show a single message for the first failing field or one per field.

I'm settling on one error message at a time for the expense form: validation checks the fields in order and shows an inline message under the first one that fails, moving focus there. That keeps a single form-error in the DOM and still gives clear, field-level feedback.

I'm weighing whether to show one summary message near the button or a single message under the first invalid field. Focus moves to that field on a failed submit, so on mobile the browser scrolls it into view and the error stays close to what needs fixing. I'm also considering clearing the error once the user edits that field, which seems harmless for the test flows I'm picturing.

I'm settling the no-people case: the expense form stays enabled, and submitting it shows an inline message asking for people first, with the payer dropdown and split area giving placeholder hints. Validation will run in order, description, amount, payer, then split.

I'm deciding the payer field next: whether to include an empty placeholder option, or default to the first person on the list. A placeholder would mean a test that skips selecting a payer gets an error, while defaulting to the first person would quietly record an expense with that payer, so I'm weighing which is the safer behavior.

I'm settling on defaulting the payer to the first person, since a test that skips the select would otherwise fail on an error. I'm also keeping the payer selection sticky between expenses and resetting the split to everyone selected after a successful add.

I'm resetting the split checkboxes to all checked after a successful add, since the spec says everyone starts selected. A newly added person gets checked too, while the other checkboxes keep their current state. I'm also leaning toward keeping the payer selection sticky between expenses.

I'm checking whether the person element should contain only the name, since a test comparing the full text would fail if I add an avatar initial or extra labels.

I'm keeping each person's text content as just the name, using a CSS pseudo-element for any avatar initial so the element stays clean for text checks. I'm also weighing whether to let people be removed, since a typo'd name would otherwise stick around, though removal would get tricky once someone is already on an expense.

I'm weighing whether to let people be removed, since a typo'd name would otherwise stick around. A remove control could carry only an icon with an accessible label, so each person's text stays just the name. I'm also thinking about a "start a new trip" action to clear everything at the end.

I'm weighing a "Start a new trip" reset in the footer, using an inline two-step confirmation instead of a native dialog since those get in the way. I'd keep the extra features modest: person removal only for people not on any expense, plus the reset.

I'm going with a remove option only for people who aren't tied to any expense, as payer or in a split, since removing someone already on an expense would break those records. A rename would be the real fix for a typo, but it's more complexity than this needs.

I'm deciding to let people be removed only while they aren't tied to any expense, shown as a small remove control on each person and a short hint explaining the rule. After a removal, focus will move back to the name input so keyboard users don't lose their place. I'm also planning for the expense list to show newest first, with each item carrying its description, amount, payer, and split names, plus a delete control.

I'm settling the balance display: I'll show the absolute amount with words like "owes" or "is owed" and "even" for zero, using the same currency formatter so the money reads consistently across the page.

I'm settling on showing the balance as the formatter's output of the signed amount, so a negative balance reads as "-$12.50" with the standard hyphen, matching what a test would compute with the same formatter.

I'm settling the balance display: positive amounts will read "+$12.50", negative "-$12.50", and zero "$0.00", with words like "is owed", "owes", or "all even" beside them. I'd avoid alarming red for debts, since owing money between friends is normal, so I'll save the accent color for actions and use neutral wording like "Ana is owed $12.50" or "Ben owes $12.50".

I'm picturing the balance as a diverging bar around a centre line, with owed amounts extending right and owing amounts extending left, sized by the largest balance. I'm leaning toward calm colours for both sides rather than red, since owing money between friends is normal.

I'm settling the colour palette now: a deep navy for headings, surfaces and the bars, and a warm red-orange for primary buttons and accents. I'm wondering whether using that warm red for "owes" would make debts read as bad, which goes against the idea that owing money between friends is normal, so I'm considering a different approach for the two balance directions.

I'm checking the contrast of white text on the warm red-orange, working through the relative luminance of each channel to see whether it clears the accessibility threshold.

I'm checking the luminance math for Signal on the cream background, where the contrast lands a little under the 4.5 threshold for normal text.

Checking the contrast of Signal text on the cream background, I'm working through the luminance of a darker shade to see whether it clears the 4.5 threshold.

I'm working through the Harbour colour's relative luminance, channel by channel, to get its contrast against white.

I'm working out the luminance of the slate-blue secondary text colour, channel by channel, to check its contrast against the cream background.

I'm working out the relative luminance of the cream background, channel by channel, to get about 0.87, which I'll need for checking the Signal text against it.

I'm checking the slate text against the cream background, which comes out around 5.4, so it passes. For the "owes" side I want something that doesn't read as an alarm, so I'm weighing a brass or ochre tone rather than Signal, and I'm looking at the palette's supporting colours: sailcloth for the page background and chalk for the cards.

I'm picking the colours for the two balance directions, and I'm leaning toward keeping both in Harbour tones so neither reads as a warning. Owed amounts would sit solid on the right of the keel line, and owed-to amounts would get a lighter tide blue on the left, with the wording and position doing most of the work. Signal stays reserved for actions and settle-up transfers.

I'm weighing a brass or sand tone for the "owes" side, since owed should stay Harbour and owing shouldn't read as red. I'm checking whether that warm neutral holds up as a graphical bar against white, and working through its luminance to see if it reaches the 3:1 threshold.

I'm checking whether brass at #A67C2E still clears the 3:1 graphical threshold against the white and chalk surfaces, since the earlier value came out borderline. I'm also wondering whether adding a brass tone would dilute a palette that already has navy, red-orange and cream.

I'm weighing a hatched outline for the "owes" bars against a solid fill for "owed," so the two directions stay distinct in monochrome and for colour-blind users. I'm also keeping Signal reserved for buttons and transfer arrows, with the navy handling both bar sides.

I'm moving on to the typography, picking a serif for headings and a steadier sans for the body text so the tool feels honest and well made.

I'm now looking at pairing fonts: a serif for the headings like Fraunces, or a sturdier slab like Bitter, with a clean sans such as Figtree or Instrument Sans for the interface. I also want tabular figures so the money amounts line up cleanly.

I'm weighing a few serif and sans pairings for the type, such as Young Serif for its sturdy, warm feel, with Public Sans or Hanken Grotesk for the body. I still need to check which of those sans faces have tabular figures so the money amounts line up.

I'm now checking which sans faces support tabular figures, like DM Sans, Figtree and Work Sans, since Inter is too default-looking. I'm also weighing a monospace for the money amounts so the figures read like ledger entries, though that would mean three families in total.

I'm weighing a pairing of Young Serif for display headings with Public Sans for the interface, since Young Serif's sturdy, old-fashioned letterforms suit a boat-name feel. I'm also checking that Public Sans handles tabular figures so the money amounts line up.

I'm weighing Newsreader against Young Serif for the display type, and I'm leaning toward keeping Public Sans for the interface since its tabular figures should keep the money amounts aligned. I'm also wondering whether a serif at large sizes would hold up for the trip totals, so I'm checking that before settling the pairing.

I'm checking the font-loading setup: a Google Fonts stylesheet for Public Sans and Young Serif, with preconnect hints, which fits the rule that Google Fonts is the only external resource allowed.

I'm weighing a two-column desktop layout with the log on the left and the balances on a sticky right panel, and I'm wondering whether mobile should show the expenses list right after the add form so the new entry is visible straight away.

I'm laying out the page structure now: a Harbour header with the Even Keel wordmark, a short tagline, and a summary of trip total, people and expense count, with the main section starting from the "Who's on" block.

I'm settling the layout: on desktop, the left column holds the people list, the add-expense form and the expenses log, while the right column holds balances and settle-up in a sticky panel so the outcome stays visible while I log. On mobile I'd reorder to people, form, balances, then settle-up.

I'm weighing whether mobile should show the balances and settle-up right after the add form, so the answer is visible straight away, with the expense log moved to the bottom as history. On desktop the balances and settle-up would sit in the right column, with the people, form and log on the left.

I'm weighing whether the desktop layout should keep the visual order matching the DOM order, since jumping between columns would make keyboard focus feel choppy. Putting People and Add expense on the left with Balances and Settle up on the right could work if the left column stays sticky, and I'm checking that against the focus sequence.

I'm settling the desktop grid so the two columns read in the same order as the DOM, with People and Add expense on the left and Balances, Settle up and Expenses on the right. I'm skipping sticky positioning on the form column for now, since it could overflow shorter laptop screens.

I'm now weighing how to arrange the two result cards, Balances and Settle up, and whether to stack them or sit them side by side on desktop. I'm leaning toward giving Settle up a dark Harbour treatment so it reads as the main answer, with Balances as the supporting explanation above it.

I'm thinking about the summary header: a big trip total in Young Serif, with the total spent and number of expenses. I'd also show each person's paid amount and share as small secondary text on their balance row, so it's clear how the balance was worked out. I'm wondering whether the balance element's text should include several dollar figures, since a test checking for a single amount would still pass with that.

I'm settling how each balance row reads: the figure it shows goes first so it's the first dollar amount, then the paid and share details follow, with the bar marked as decorative.

I'm deciding whether the balance text should carry a minus sign for debtors. Words like "owes" already say the direction, so the sign would be redundant, but a ledger-style figure column might still want one.

I'm considering whether the balance figure should carry a minus sign for debtors, like "-$34.67", so that a check for the formatted amount would still match. I'd still lean toward plain absolute amounts with words like "owes" carrying the direction.

I'm weighing whether a signed figure like "+$34.67" or "-$34.67" would work better in a ledger-style column than plain amounts with "owes" and "is owed" carrying the direction. The signed version keeps the dollar figure intact for anyone scanning it, though I'm still deciding between a hyphen and a true minus sign.

I'm now deciding the display format for the balance figures: I'll use `Intl.NumberFormat` directly so negative amounts come out as "-$34.67" with a hyphen-minus, and add a leading "+" for positive balances.

I'm now leaning toward showing a signed figure for each balance, such as "+$34.67" for someone who is owed and "-$34.67" for someone who owes, formatted with the money formatter so the dollar amount stays intact. I'd pair it with a small label like "is owed", "owes" or "even", and keep the paid and share details below it.

I'm settling on the balance figures now: signed amounts like "+$34.67" or "-$34.67" from the money formatter, with a small label such as "is owed" or "owes" placed before the figure. The paid and share details will come after it in the row, so the first dollar amount a reader meets is the balance itself. The decorative bar stays hidden from screen readers. For settle-up, I'm planning a greedy match that pairs the largest debtor with the largest creditor, which keeps the transfers to at most one fewer than the number of people.

Still writing the settle-up function...

I'm checking whether an exact one-to-one match between a debtor and a creditor should go first, since that zeroes both in a single transfer and gives more intuitive results. The transfer count still stays within n-1, and I don't expect tests to require one specific set of transfers, only that the balances clear.

I'm checking that the greedy pairing still keeps the transfer count within n-1 after an exact-match pass, and it does. I'm now starting the split computation, which will divide each expense's cents evenly among the selected people.

I'm laying out the data model with people and expenses stored by id, and I'm saving everything to localStorage under a versioned key, with loading wrapped defensively and storage access guarded in case it's blocked. Next I'm setting up the rendering so the lists get rebuilt from the current state.

I'm working out the split checkboxes now, using a fieldset with a legend so the container can carry the test id and each checkbox carries the person's name as its value. I'm still weighing how custom styling could make the inputs hard to click in Playwright if they're visually hidden behind a label.

I'm keeping the checkboxes as real, visible inputs with appearance reset so Playwright can click them directly, and I'm considering a small "Select everyone" toggle for when the list gets long.

I'm weighing whether to add a "Everyone" and "No one" toggle in the legend row for the split checkboxes, since a small group of eight means untapping six people for a two-person expense. I'm also considering a live preview line under the split that shows each share, with a note when the cents don't divide evenly.

I'm settling the split preview line: when the amount doesn't divide evenly, I'll show the larger share for the first person and the smaller one for the rest, with the odd cent going to whoever joined the trip first.

I'm going with two small "Everyone" and "No one" toggles as buttons placed outside the split container, so they don't interfere with the per-person checkboxes that the tests target.

I'm deciding to keep the "Select everyone" / "Clear all" toggle as a single button, since it's a small convenience. For the expense list, I'm laying out each item with the description and amount on top and the payer and split names beneath, always listing the names rather than just "everyone" so the text stays checkable.

I'm checking how the expense amounts and per-person shares will show up in the list, and whether a test asserting a specific amount could clash with the share figures. I don't see a conflict there. I'm also thinking about the Remove button, giving it a `delete-expense` test id and an accessible label that still contains its visible text.

I'm deciding how removal should work: delete immediately, and show a status line with an Undo option that puts the expense back in its original spot. I'm thinking about where focus should land after a delete, leaning toward the Undo button in that status line since it's the natural next step.

I'm weighing whether moving focus to the Undo button after a delete is wise, since pressing Enter again could undo by accident. I'd rather move focus to the next expense's Remove button, or the previous one, or the section heading if the list is now empty, and let the Undo notice be announced through a live region. I'm also checking whether the notice's text, which repeats the removed expense's description, could break a test that expects that description to be gone from the page.

I'm checking that the undo notice won't repeat the expense's description, since a test looking for that text to be gone after a delete would otherwise fail. I'm also considering a strict-mode clash: if the status message and the list item both contain "Dinner", a locator for that text would match two elements. So the notice will just say the expense was removed, with an Undo button.

I'm settling the empty states next, starting with the people list, which should invite the user to add the first person.

I'm settling the empty states now: when there are no people yet, the list should invite the user to add everyone on the trip, and the expense form should ask for at least one person first. The balances section will show a zero row for each person even with no expenses, and only show a placeholder when there are no people at all.

I'm working out the empty states and the header: balances stay at even $0.00 until an expense is logged, settle-up shows a calm message when there's nothing to settle, and the expenses list gets a short invitation. I'm also adding a trip total to the header and a "Start a new trip" option in the footer that asks for confirmation before clearing everything.

I'm sketching the visual direction now: a sailcloth-toned page with a harbour-blue header and a wordmark in a serif face. I'm considering a small inline SVG mark for the logo, a level-style glyph that suggests balance, and I'm still working out the exact shape.

I'm weighing a dark harbour header against a lighter one, since two dark blocks in the header and the settle-up card might compete for attention.

I'm leaning toward a quiet cream header with a navy wordmark and the trip summary on the right, so the dark Settle-up card stands out as the main answer. I'm reserving the Signal colour for accents and primary actions, and I'm still deciding whether the "Add person" button should be Harbour instead.

I'm settling the focus styling next: a visible outline that works on the cream, white and Harbour backgrounds, with a lighter variant for the dark sections so it doesn't disappear against navy.

I'm settling on a focus ring colour that stays visible on the cream and white surfaces, and I'm leaning toward a dark Harbour ring because it holds up against the light backgrounds. On the dark Settle-up card that ring would vanish, so I'll need a lighter variant there.

I'm settling on a focus ring colour that stays visible across the cream, white and harbour surfaces, with a warm light variant for the dark card. I'm also fine-tuning the card surfaces to a soft off-white with a subtle border and gently rounded corners.

I'm settling the card radius and shadows at a modest level so it reads as a well-made tool, then setting the section headings in the serif face with clear labels like "Who's on the trip", "Add an expense", "Balances", "Settle up" and "Expenses", skipping numbered steps as a gimmick. I'm also asking what would make this design feel like Even Keel beyond colour and type, and I'm starting on the balance treatment.

I'm planning the balance chart as a waterline: horizontal diverging bars per person, with a continuous centre line running down through the rows like a plumb line so owed and owing amounts read at a glance on mobile. I'm also adding a status line above the balances that shows a level icon and "You're all even" when everything is settled, and I'm aligning the amounts on the right using tabular figures.

I'm considering a ledger-style expense list, with dotted leaders linking each description to its amount like a receipt, which suits the trip-accounts feel. I'm also weighing avatar chips for people, perhaps a Harbour-tinted initial circle, versus plain name chips with a subtle marker, and I'm leaning toward keeping the palette restrained.

I'm checking whether the initial avatar inside each chip will affect how the name is read, since Playwright's text matching uses textContent and pseudo-element content wouldn't show up there. I'm also deciding the remove button on each chip should be a small × that still meets a 24px minimum target, around 28 to 32px.

I'm picking the people-chip details now: each name gets a small initial avatar, and I'm checking that the initial lives in a pseudo-element so the name text still reads as just "Ana". The remove button stays a small × at about 28 to 32px so it meets the minimum target size. I'm also thinking through the expense form, with a visible label for each field and a "$" prefix inside the amount input.

I'm checking placeholder text contrast now, since a placeholder that conveys information still has to meet the contrast requirement. I'm leaning toward a slate grey around #5F7282, which I'm working through numerically against white to confirm it clears 4.5:1.

I'm checking the contrast of the amount field's "$" prefix and the "Paid by" select, then laying out the form so amount and payer sit side by side on wider screens and stack on narrow ones. I'm also starting to think about the people form's name label.

I'm working out the people form's layout: the name field sits beside the "Add person" button, and I'm checking whether they still fit side by side at 360px or need to wrap. For the label I'm keeping it simple with a visible "Name" label and an "e.g. Ana" placeholder. I'm also defining the inline error treatment, an icon and text in a deep signal red with a stronger border on the input, so the error doesn't rely on colour alone.

I'm settling the error copy now: short, specific messages for a missing name, a duplicate that names the existing person, a missing description, a bad or zero amount, an unset payer, and an empty split, so each one tells the user exactly what to fix.

Now I'm specifying the transfer rows in the dark card: each one shows who pays whom and the amount, with the payer and payee stored on the element.

I'm adding the transfer rows to the dark card, with each name and the amount set in their own spans, and I'm considering a "Copy summary" button so the settle-up can be pasted into the group chat. I'd need a clipboard fallback for when the API isn't available, and I'm weighing whether that's still within scope for a single-file tool.

I'm weighing whether to add a copy button for sharing the settle-up, with a fallback for when the clipboard API isn't available and a brief status message once it works. I'm also planning the responsive layout: a single column on mobile, then two columns from 900px with the People and expense form on the left and Balances, Settle up and Expenses on the right.

I'm settling the layout proportions, with the right column of Balances, Settle up and Expenses stacked. Then I'm weighing whether the expense list should come before balances on mobile, since after logging an expense someone needs to see it and fix mistakes.

I'm weighing whether the expense list should come before the balances on mobile, since someone logging entries wants to see them land, while someone reading the result wants the settle-up up top. I'm considering a short trip-total summary with a jump link to the settle-up section as a way to bridge both needs.

I'm weighing a three-column layout for wide desktops, with inputs on the left, the expense log in the middle, and balances and settle-up on the right, so the whole flow stays visible at once on a laptop.

I'm weighing the page ordering now: on the two-column layout the expense log would land under the inputs on the left, but on the three-column layout it sits in the middle, so the DOM order has to serve both.

I'm settling the layout around a left column with People, Add expense and the expense log, and a sticky right column with Balances and Settle up. On mobile I'm keeping the same order but adding a jump link near the top so the settle-up isn't buried under the list.

I'm considering whether a sticky bottom bar on mobile would help, showing a count of payments to settle up with a link to view them. But it could cover buttons Playwright needs to click, and the scrolling and hit-testing make it a risky addition, so I'm weighing whether the benefit is worth that.

I'm weighing the mobile ordering against how people actually use the app during a trip: logging expenses first, then reading the settle-up at the end. I'm considering putting balances and settle-up ahead of the expense log on mobile, and whether a jump link in the header would cover the "see who owes whom" need without reordering everything.

Expenses below the form on a laptop would sit under the fold, so a new entry wouldn't be visible when it lands. A three-column layout on wide screens could fix that: people and the form on the left, the expense list in the middle, and balances with settle-up on the right, all visible at once.

I'm settling on three columns for wide screens, with people and the add-expense form on the left, the expense log in the middle, and balances with settle-up on the right. For the 800–1199px range I'm considering a two-column grid where the results panel stays sticky alongside the log.

I'm settling the grid for the wide and mid-width layouts, with the entry column, the log and the results wrapped so that the DOM order matches the visual order. I'm weighing whether the two-column version needs grid areas so that the results panel can stay sticky without stretching the left column.

I'm settling the grid with `grid-template-rows: auto 1fr`, so the entry row sizes to its content and the log takes whatever height is left. The results column spans both rows with `align-self: start`, and I'm checking how spanning items distribute extra height across those tracks.

I'm checking the mobile ordering now: People, Add expense, the log, then Balances and Settle up at the bottom. That puts the answer after the list, so I'm thinking a "2 payments settle everything" strip in the header linking to #settle-up would make the result easy to reach on a phone.

I'm weighing a small masthead summary instead, showing the trip total and people count with a link to the settle-up section, and I'd hide that link on wider layouts where the results are already visible. I'm also considering whether CSS `order` could move the results ahead of the log on mobile, though that would break the match between the DOM order and the visual order.

I'm settling on a DOM order of People, Add expense, Balances with Settle up, then the Expenses log. That keeps the answer right after the form, and on wide screens the three columns let the entry form, results and log all sit above the fold.

I'm leaning toward results before the log on mobile, since the app's main promise is showing who owes whom, with the log as reference. A visible "Added. Balances updated." line and the balances right below should confirm the entry, and clearing the form signals success too. I'm also wondering whether focus should return to the description field after submitting, which keeps logging quick but may reopen the keyboard on a phone.

I'm deciding whether focus should return to the description field after an expense is added: on a fine pointer it will, so the next entry is quick, but on a touch device I'll leave focus on the button to avoid reopening the keyboard. For adding people, I'm working out what should happen after a successful add.

I'm settling the masthead and footer placement: the header stays outside `<main>` as the banner, while the app sections with their test hooks sit inside it so the required elements are easy to locate.

I'm weighing where the results should sit in the three-column layout, middle or right. Three columns need roughly 1220px including padding and gaps, so a 1240px breakpoint should cover most common laptop widths, with two columns below that.

I'm placing the results in the middle column, so the settle-up card sits at the centre of the page between the entry form and the expense log. I'm setting the columns to 360px for entry and equal flexible widths for results and log. Next I'm laying out the header, with the wordmark and tagline on the left and the trip total and people-and-expense counts on the right, stacking them on mobile, and I'm drafting the page title and the people section heading and label.

I'm fleshing out the copy for each section: the people heading and an empty-state line inviting everyone sharing costs, including the user. For the expense form I'm settling on plain labels (Description, Amount, Paid by, Split between), and for balances and settle-up I'm drafting short subtitles that explain what each figure means.

I'm working out the wording for the settle-up and expenses copy: a short note that it's normal for balances to be uneven mid-trip, with the expenses heading showing a count and a gentle empty-state line.

I'm sketching the bar for the balances as a diverging track, with a small centre marker and a coloured fill that grows left or right depending on whether someone owes or is owed.

I'm working out the diverging bar for balances: a bar grows right from the centre for someone who is owed, and left for someone who owes, with its width scaled against the largest balance and a small minimum so it stays visible. Someone at zero gets only the centre tick. For the owing side I'm considering hatched stripes in the harbour colour, with solid fills for the owed side.

I'm settling the legend and bar layout now: an axis header reading "owes", "even" and "is owed" sits above the rows, with each person's name, paid and share amounts, and their bar beneath.

I'm settling the row layout for each balance: the name on one line, then the owed or owes figure aligned on the right, with a second line showing the paid and share amounts. The bar sits beneath them, and I'm thinking about the DOM order of the name, the amount group, the meta text and the bar.

I'm deciding how each balance row is laid out: the name on the left, then a label and signed figure on the right, with the paid and share amounts beneath and the bar at the bottom. For the transfers in the dark card, I'm considering a "Ben pays Ana" phrasing with the amount alongside.

I'm working out the transfer rows in the dark card: names in semibold cream, "pays" in a muted tone, and the amount set right-aligned in a tabular figure. For a small directional accent, I'm weighing a decorative arrow, but the text already says who pays whom, so a lighter salmon tint would read better against the Harbour background than the Signal colour.

I'm weighing whether the transfers should read as "Ben pays Ana" or use an arrow between the names, since the arrow scans faster but the full phrasing is clearer. I'm leaning toward keeping the words and using a thin divider and a right-aligned tabular amount for each row.

I'm settling the settle-up copy now: a count line at the top of the dark card, such as "2 payments bring everyone to zero", with the singular for one payment, and a plain empty state when there are no expenses or everyone is already even.

Still writing the JavaScript...

Still writing the JavaScript...

Still writing the JavaScript...

Still writing the JavaScript...

Still writing the settle-up logic...

Still writing the settle-up logic...

Still writing the settle-up logic...

Still working through the rendering code: wiring up the people list, the payer dropdown that keeps its selection by name, and the split checkboxes that hold onto their checked state across re-renders.

Still working through the settle-up and split logic: I'm keeping the checkbox state in a set of excluded people, clearing it after a successful add, and reading the checkboxes from the DOM at submit time so the tests' checkbox changes are respected.

Still writing the expense submit handler, checking the description and then parsing the amount.

Still working through the expense validation: after the amount, I'm checking that someone has been added to the trip, then confirming the payer is a real person and at least one person is checked to split between.

I'm weighing whether to block the form with a missing-people error first, since that's the real blocker, and where to attach it. I'm leaning toward putting the message under the payer field, keeping focus where it is, since the payer select is effectively empty until people are added.

Still working through the expense validation order: I'm leaning toward checking the description, amount, payer and split in form order, with a hint in the split area for when no one has been added yet.

Still working through the amount parsing: I'm stripping currency symbols and whitespace, then allowing thousands separators only when they're well-formed.

Still working on the amount parsing: after the sign check, I'm validating the digits and decimal places, then limiting the whole-dollar part to a sensible length.

Still working on the amount parsing: I'm rejecting a leading minus sign up front, then checking that the remaining text is a well-formed number with at most two decimal places.

I'm settling the amount parsing: trimming the input and keeping inner spaces as they are, and accepting thousands separators only when they're well-formed, so "1,234.50" becomes 123450 cents. A comma used as a decimal point, like "12,50", will fall through to the format error, which should tell the user to use a period for cents. I'm also capping the whole-dollar part at nine digits.

Still working on the amount parsing: I'm checking the decimal places and the digit ranges on edge cases like ".5" and "5.", and I'm making sure that full-width digits get rejected. Next I'm starting the person-name validation by trimming the input and collapsing repeated spaces.

I'm settling the name check: trimming the input and comparing names case-insensitively, while keeping the stored name exactly as typed, since collapsing inner spaces would be extra normalization the spec doesn't ask for.

I'm settling on the wording for the errors: an empty name gets a short prompt to type one, and a duplicate gets a calm message that names the person and suggests adding a last initial. I'm also planning for errors to clear as the user edits, so any message goes away once they start fixing the field.

I'm settling how errors show up for people: an invalid name gets `aria-invalid` and a description link to its message, and the error container uses a polite live region. Moving focus to the bad input will make a screen reader read the message, though if focus is already there, as when pressing Enter in the name field, nothing gets announced.

I'm settling how the announcement works: a visually hidden polite live region will say that a person was added, since the visible chip alone isn't enough for a screen reader. I'm also noting that the hidden text still shows up for the tests' text queries, so it won't break them.

I'm settling the announcements: a visually hidden polite live region will say "Ana is on the trip" when someone is added, but expense updates will stay generic so no user data appears in hidden text that tests might match.

I'm adding a visible status line under the Add button that says the expense was added and balances are current, and clearing it once the user starts typing again so it doesn't go stale. I'm also planning an undo option after a delete in the Expenses section, which stays up until the next action.

I'm deciding how to undo a delete: the restored expense goes back to its original spot, with focus landing on its remove button. I'm also weighing a remove-person option, limited to people with no expenses, and I'm leaning toward a short generic status line for it.

I'm finishing the confirm step for "Start over": after clearing, focus goes back to the name input and a "Trip cleared." announcement goes out. I'm also weighing whether the footer belongs inside main, and I'm leaning toward a separate footer element outside it. Keyboard handling should come from native elements, so Enter submits from both the person and expense inputs, and I'm making sure focus rings stay visible on every control and that motion is reduced when the user prefers it.

Setting up the color tokens for the design system now: a harbour blue, a signal red for emphasis, and warm neutrals for the page and cards.

Still working on the color tokens: I'm checking that the slate text stays readable on both the page and card backgrounds, and I'm working out a border shade for inputs that is dark enough to meet the 3:1 contrast needed for component edges.

I'm checking the border colours against the 3:1 contrast requirement for input edges, and working out that a slightly darker slate grey, around #6F8190, should clear it on both the white and chalk backgrounds. Chip and checkbox borders will follow the same rule, and I'm moving on to the typography scale.

I'm checking whether Young Serif's numerals are lining or old-style, since that affects how the totals will look next to the tabular money figures.

I'm weighing whether Young Serif's numerals suit the big totals, since I can't confirm if they're lining or old-style. Public Sans bold with tabular figures is the safer choice for the money amounts, with Young Serif kept for the wordmark and headings.

I'm weighing whether a more distinctive UI font would suit Even Keel better than a neutral grotesk, and I'm considering a few options that have a bit more warmth while staying clean.

I'm drafting the masthead markup now, with a brand mark and the wordmark heading inside a header element, and I'm keeping the Public Sans and Young Serif font loading tied to the Google Fonts request.

Still writing the masthead markup...

I'm checking whether a header total could clash with expense amounts in the page: with a single expense, the trip total would match it exactly, so a text search for that figure could hit more than one element. I'm weighing whether to keep the total in the masthead at all, since balance lines might repeat the same dollar amounts too.

I'm weighing whether keeping the trip total and paid/share figures in the page could cause duplicate matches for a test searching by amount, since a single expense would produce the same number in several places. I think the transparency of showing those figures is worth it, and tests can reasonably scope to the expense element instead.

Writing the card and button styles...

Still writing button and input styles...

Still writing input and chip styles...

Still writing checkbox and chip styles...

Still writing chip styles...

Still writing expense markup...

Still writing the expense markup...

I'm settling how the expense rows read: each one shows the payer and who it's split between, with the names spelled out. I'm leaving per-person shares off the list to keep it clean, and I'm making sure the remove label carries the description without adding text a test could match.

Still writing the HTML skeleton...

Still writing the HTML skeleton...

Still writing the HTML skeleton...

Still writing the page styles...

Still writing the page styles...

I'm weighing whether the header should feel plain, and I'm considering a thin double rule beneath it for a ledger feel. I'm also planning to use the Signal colour sparingly, for the mark, the primary button, and the error states, with a thin centre tick on each balance track as the line everything levels to.

Still writing the CSS layout...

Still writing the CSS grid layout...

Still writing the grid layout for the wide screens...

Still writing the CSS for the form fields...

Still writing the inline person form markup...

Still writing the form error markup...

Still writing the error styles...

Still writing the expense form markup...

Still writing the expense form markup...

Still writing the expense form markup...

Still writing the expense form markup...

Next I'm laying out the expense form's amount and payer fields side by side, but at a 360px viewport the amount input would be too narrow for a figure like "1234.50" once the dollar prefix and CAD suffix take up space. I'm planning to let the two columns wrap onto a single stacked column on narrow screens.

Still writing the split options layout...

Still writing the split options and preview logic...

Still writing the split preview logic...

Still writing the split preview logic...

I'm setting the money-suffix and label wording aside for now and deciding how the amount and payer fields share a row. I'm using a responsive grid that stacks them on narrow screens so the amount input keeps room for figures like "1234.50".

Still writing the balances markup...

I'm settling the balance rows now: each one gets a name, a figure, and a bar that runs left for amounts owed and right for amounts owed to the person, with a centre tick marking even. The direction is already spelled out in words beside each figure, so I'm leaving out a separate legend and keeping the bars as a supporting visual.

I'm sketching the settle card's markup now, a dark card with a heading at the top, and I'm keeping the balance rows' bar widths and meta lines as the supporting detail.

Still writing the settle card markup...

I'm drafting the expense form's preview text, plus a small helper that lists names with "and" and caps long lists, and I'm leaving the balances and settle-up markup for later.

I'm laying out the footer now, with a note that everything is saved only in this browser, and a "Start a new trip" button that I'll hide when the trip has no people or expenses. Then I'm thinking about empty-state copy for the people, balances, settle-up and expenses sections.

Writing the JavaScript setup and money formatting...

Still writing the load and storage code...

Still writing the load and validation code for saved people and expenses...

Still writing the load and validation code, now checking saved people and expenses and dropping anything malformed.

Still writing the save and storage-check code...

Still writing the helper that builds the elements, with the attribute handling and child nodes.

Still writing the people list rendering, with each row showing the name and a remove button that's hidden for anyone already tied to an expense.

I'm thinking through the people list rendering: each chip shows the name, and the remove button only appears for people not yet tied to an expense. I'm also weighing a small hint under the list that says people can be removed until they join an expense, shown only when someone is on the trip.

Still writing the payer dropdown...

Still writing the split checkboxes...

Still writing the expense list rendering...

I'm deciding where focus goes after a delete: I'll look at the row's index in the displayed list and focus the remove button at that spot after re-rendering, and if the list is now empty I'll move focus to the section heading instead of the Undo button so repeated Enter presses don't trigger an undo.

Still working on the remove-expense handler and how focus lands after a delete.

Still writing the undo logic for removed expenses...

Still writing the undo and announcement code...

Now I'm working out how the save and undo notices are announced: a visible status near the button and an undo bar will each speak through role="status", so I'll avoid doubling them with the hidden announcer. Adding a person gets a quiet spoken confirmation instead, since the new chip itself is the visible feedback.

Still writing the copy-to-clipboard code...

Still writing the copy-to-clipboard code...

I'm deciding how focus should land when the reset confirmation appears, and I'm choosing the least destructive option, "Keep this trip", since that's the safer default. Escape will cancel the confirmation. If the user confirms, I'm clearing everyone and every expense, removing the saved data, resetting the undo state, re-rendering, and moving focus to the name input with a short announcement.

Now I'm thinking about the trip summary in the header, a trip total plus a count of people and expenses. I'm also checking that long names and descriptions wrap so the page never scrolls sideways at 360px.

I'm checking how the long names and money figures wrap inside the checkbox chips and balance rows so nothing forces sideways scrolling at 360px. I'm also deciding to keep the header and footer outside the main element, with the app's test hook still wrapping the main content.

I'm checking that the test hooks all sit inside the main element so scoped queries work. I'm also settling the data attributes: balances and transfers carry their person names and cents values directly on the same element.

Still writing the CSS palette, setting out the colours for the page, cards, borders, and text.

Still working out the colour palette, checking contrast for the text and borders against the harbour and chalk backgrounds.

I'm checking the contrast of the border and track colours against the chalk background, and the bars carry the high-contrast weight while the faint track stays decorative. Now I'm setting the type sizes, starting with the wordmark in Young Serif at 1.625.

Still writing the header and CSS for the masthead layout...

Still writing the header and footer CSS, with the brand block, the trip summary, and the label styling.

Still writing the brand mark SVG...

Still writing the brand mark SVG, with the cream waterline and the signal-coloured keel.

Still writing the brand mark SVG, now weighing a level line over a downward keel triangle as a balance-style mark.

Still writing the card styles, with the border, radius, and padding that tightens on mobile.

Still writing the balance row styles, with the spacing and the wrapping top line.

Still writing the balance row styles, now the name, value, and the bar that marks each person's share.

Still writing the balance bar styles, with the owed and owes bars anchored either side of the centre line.

Still writing the transfer styles, with each row laid out as a wrapping line and a divider between entries.

Still writing the transfer styles, with the names and amounts laid out on wrapping lines.

Still writing the dark card styles, with a signal-coloured boot stripe along the top edge.

Still writing the expense row styles...

Still writing the expense row styles, with the description and amount on one line and the dotted leader between them.

Still writing the empty-state styles...

Still writing the empty-state and undo bar styles...

Still writing the button styles...

Still writing the button styles, with the signal and harbour variants and a quiet outline button for small actions.

Still writing the button styles, checking that the dark-card outline button stays readable against the harbour background.

Still writing the check styles, with the pill-shaped chip and the checkbox input.

Still writing the check styles, now deciding the corner radius for the chips so long wrapped names don't look odd.

Still writing the select and money field styles, with the chevron and the currency symbol offset.

Still writing the people list styles, with the chips laid out as wrapping flex items.

Still writing the person chip styles, with the initial badge and the remove button.

Still writing the person chip styles, with the corner radius set to 20px so long wrapped names don't look odd.

Still writing the form status styles, with the live-region note kept in the layout but collapsed to zero height while empty.

Now I'm writing out the copy for the header and the people card, settling on the title, tagline, and summary labels.

Now I'm drafting the copy for the people, expense, and balances cards: the empty-list message, the hint about removing someone added by mistake, and the labels and button text for the expense form.

Now I'm settling the copy for the balances and settle-up cards: the empty-state lines, the notes for the different balance situations, and the summary line for how many payments are needed.

Now I'm settling the copy for the expenses card and footer, plus the error messages for empty names, duplicate names, missing descriptions, and unreadable amounts.

Now I'm finishing the error messages and working out where each one appears in the expense form, with the description error under its field, the amount and payer error after that pair, and the split error after the checkboxes. I'm also fixing the element IDs the errors hook into with aria-describedby.

Still writing the utility helpers, with the money formatting, the name normalisation for duplicate checks, and the id generator.

Still writing the JavaScript, starting with the state object and the element lookups for the people and expense forms.

Still writing the JavaScript error handling, with the messages cleared before each submit and the error slots for the description, amount and split fields.

Still writing the error display logic, with the message slot, the invalid-field markers, and focus moving to the field that needs fixing.

Still writing the clear-error handling, with the message removed as soon as the user edits the name field.

Still writing the input handlers, clearing an error only when the user edits the field it belongs to.

Still writing the person submit handler, with the name trimmed and checked against existing people case-insensitively.

Still writing the person-add handler, with the name trimmed and pushed into the list, then saving and clearing the field.

Still writing the expense submit handler, pushing the new expense and clearing the form, then re-rendering the split options and balances.

Still writing the expense submit path, checking the Enter key on the split checkboxes, and settling on setting each box to checked rather than re-rendering.

Still writing the remove-person handler, with the person dropped from the list and the form controls re-rendered to match.

Still writing the balances rendering, with the bar widths scaled against the largest absolute balance.

Still writing the balance bars, with the widths scaled against the largest absolute balance.

I'm switching the balance rows to keyed updates, so each person's row is kept and only its width changes. That way the bars can slide smoothly to their new lengths when an expense is added, rather than being rebuilt and re-animated on every render.

Still writing the balance rows, keeping each person's row in place and updating only the bar width and figures.

Still writing the balance bars, giving each side its own element so the width transitions stay smooth when the direction flips, with a small minimum width for non-zero balances.

Still writing the settle-up rendering, with each transfer showing who pays whom and how much.

Still writing the storage sync, with the idea of reloading state when another tab changes it.

Still writing the storage sync, adding a listener so a change made in another tab reloads the state and re-renders, with a fresh state returned when the stored data is cleared.

Still writing the HTML head, with the charset, viewport, title, description, and theme colour set, plus an inline SVG favicon.

Still writing the favicon markup, with the rounded tile and the signal-coloured mark.

Still writing the color variables, covering the harbour, signal, and neutral palette plus the serif and sans font stacks.

Still working out the contrast ratios for the slate text on the mist and sail backgrounds, and both come out above the 4.5 threshold.

Still writing the responsive layout, with the wrapper padding widening at each breakpoint and the main grid split into columns at the larger widths.

Still writing the page markup, starting with the skip link and the masthead with the brand mark and tagline.

Still writing the HTML markup, with the masthead brand and the trip summary figures for total, people and expenses.

Still writing the main layout markup, with the people card and its form set up.

Still writing the people-list markup, with the name input, add button, and error slot inside the form, then the empty-state and hint paragraphs under the list.

Still writing the icon markup, with the alert glyph drawn as a circle and exclamation mark.

Still writing the SVG icons, with the check mark and the level glyph drawn as paths.

Still writing the icon set, with the alert, close, and check glyphs drawn as SVG paths.

Still writing the JavaScript setup, with the storage key, the currency formatter, and the small helpers for element lookups and money formatting.

Still writing the list-names helper, with the names joined and the overflow shown as a count.

Still writing the list-names helper, with the names joined and the overflow shown as a count.

Still writing the storage read, parsing the saved data and checking its shape before keeping any entries.

Still writing the storage read, now checking each expense's payer and split against the known people before keeping it.

Still writing the storage save, serialising the people and expenses and noting whether the write worked.

Still writing the split controls, with the checkbox list and the helper that gathers the chosen people by name.

Still writing the expense list rendering, looping through the expenses newest first and building each row with its payer and split names.

Still writing the expense row markup, with the description, leader, and amount laid out on one line.

Still writing the expense rows, with the split names listed and a remove button for each expense.

Now I'm settling how the expense line reads: when the split is just one person, I'll write "For Ben only" instead of "Split between Ben", which reads more naturally. The text content of each row should still contain the names, so tests that look for them will find them.

Still writing the expense meta line, with the payer and split names and each person's share shown after them.

Still writing the expense removal, with the index lookup and the splice, then the re-render and focus handling for the delete buttons.

Now I'm working out the undo bar: a status region with the undo button, kept in the layout so the "Expense removed" message gets announced when it changes.

I'm settling on a single live announcer for the expense-removed and expense-added messages, so screen reader users hear them once and the visible undo bar can stay non-live.

Still writing the undo handler, restoring the removed expense at its original index, then clearing the undo bar and re-rendering.

Still writing the undo handler, clearing the saved removal, checking that the payer and splitters still exist, and restoring the expense at its original position.

Still writing the reset zone, with the footer note about local storage and the "Start a new trip" link that opens a confirmation.

Still writing the reset markup, with the "Keep this trip" and "Yes, clear it" buttons inside the confirmation.

Still writing the storage-failure message and the copy button, then the announcer that clears itself after a few seconds.

Still working out the preview line under the amount field, covering how it reads when there's no amount yet and how the selection is summarised.

Still writing the preview line, covering how the amount splits when it's valid: a single payer gets the full figure, an even split gets one share each, and any leftover cents go to the earliest joiners.

Still working out the split controls: a legend row with a "Clear all" toggle placed absolutely at the top right, and I'm weighing whether the toggle should come before the checkboxes in the DOM so the tab order matches what's on screen.

Still writing the split controls styling, with the legend and the "Clear all" toggle placed absolutely at the top right of the fieldset.

Still writing the mobile checks at 360px, covering how the header, people card, expense form, split chips, and balances wrap at narrow width.

Still writing the mobile checks, working out how the expense rows, long names, and the split chips hold up at 360px with overflow wrapping where needed.

Still working out the sr-only announcer styles, checking that the clipped element sits inside the layout and won't widen the page.

Still writing the layout CSS, with a single-column grid on mobile and a two-column entry and results layout from 880px up.

Still writing the responsive layout, with a three-column grid from 1240px up: the entry form on the left, and the results and log side by side beside it.

Still writing the layout CSS, checking whether the two results cards can sit side by side at around 1040px to 1240px, where each column would be roughly 256px inside.

Still writing the layout CSS, weighing whether the results column should stack or sit two cards side by side, and I'm going with stacked since it's simpler and reads fine at every width.

Still writing the icon set, with an alert symbol and a check symbol as inline SVG.

Writing the icon set...

Still writing the balance calculation, working out how each expense's cents are divided among the selected people.

Still writing the balance calculation, with each expense's cents split across the selected people and the paid and share totals tallied per person.

Writing the code for the render pass...

Still writing the balance rows, setting each person's state and amount.

Still writing the balance rows, setting each person's state, amount, and the paid and share figures, then sizing the bars.

Still writing the balance bars, checking the width math and how each row's bar gets sized from the largest balance.

Writing the settle rendering, with the transfer list filled in and the section's visibility and subtitle set from the number of payments.

Still writing the settle rendering, covering the empty-state messages and the status reset, and how the title and text change when there are expenses but nothing left to pay.

Still writing the event wiring, then the init sequence and the copy button handler that builds the settle-up text.

Still writing the copy handler, building the settle-up text and the fallback path for copying it.

Still writing the copy handler, with the clipboard path and the legacy fallback that selects a hidden textarea and reports whether the copy worked.

I'm checking the duplicate-name path next: a name like " ana " should trim to "ana", match the existing "Ana" regardless of case, and show the inline error instead of adding a second person.

I'm checking the expense math next: a $100 dinner paid by Ana, split three ways, should leave Ana owed $66.66 and Ben and Cam each owing $33.33.

I'm checking the edge cases for the amount field: 10.999 should fail, zero and negative values should be rejected, and a missing split should show an error. I'm also confirming that a 12.5 amount converts cleanly to 1250 cents and that the saved state survives a reload.

Now I'm checking how the amount parsing handles trailing zeros and whole-number inputs, and how a payer left out of the split would be treated.

I'm now checking a few remaining things: Playwright's selectOption matching by value or label, whether fill() on the name field clears errors, and that the excluded set defaults new people to checked. Then I'm walking through keyboard tab order from the name input through to the split checkboxes.

I'm going through the keyboard flow now: tabbing from the name field through the split checkboxes, with Space toggling them and Enter submitting. For focus, I'm keeping the outline on the checkbox box itself, a 3px ring, which is clear enough without relying on `:has()`.

Checking the color contrast across the palette now: body text on the light backgrounds, the slate labels, placeholders, white on the signal color, and the cream and foam text on the dark harbour card, plus the empty-state text.

Still working out the final layout, with the masthead placing the brand on the left and the summary aligned to the bottom on desktop.

Writing the mobile summary layout: three items in a row with a 20px gap, the trip total first. At 360px the widths fit within the available space, and the larger totals wrap when needed.

Still writing the base styles, with a border-box reset, the body font and colour, and the list and form-control resets.

Still writing the form error styles, with a left accent bar, a light red background, and dark red text that stays readable against the tinted fill.

Still writing the form CSS, with the expense form laid out as a grid and the amount-and-payer pair sized to sit beside each other.

Still writing the expense form markup, with the description field and its error slot, then the amount input sitting in a money wrapper beside the payer select.

Still writing the expense form markup, with the amount input inside its money wrapper and the payer select beside it, then the split fieldset with its toggle button.

Still writing the expense form markup, with the split fieldset's toggle and options, the share preview, and the submit button and status note.

Still writing the balance card markup, with a heading and subtitle, then the empty balance list.

Still writing the settle-up markup, with the empty state's icon, title, and text.

Still writing the log section markup, with the expenses heading and its list.

Still writing the log section markup, with the undo bar and the expenses list, and wiring up the empty-state message for when nothing has been logged yet.

Still writing the empty-state styles, a dashed box with a bold heading, and I'm checking whether the People card needs that dashed box in addition to its subtitle.

Still writing the stylesheet, with the aside note's top margin and rope-coloured divider, then the balance note wording for each state: no expenses yet, a balance that isn't even, and everyone fully paid.

Checking the dark card's bottom stripe and how the list borders line up with the rounded corners, then the balance and expense row dividers.

Still writing the split toggle, with the function that checks whether every split box is ticked and keeps the toggle's label in sync.

Still writing the split toggle's label logic, so it reads "Clear all" when everyone is selected and "Select everyone" otherwise, and hiding it when there are fewer than two people.

Still writing the JavaScript, starting with the DOM references for the people list, the expense form, and the name and amount fields.

Still writing the JavaScript, wiring up the DOM references for the amount field, payer select, split checkboxes, share preview, error slots, and the balance and settle-up lists.

Still writing the JavaScript, with the DOM references for the settle-up list, the log section, the summary totals, the storage note, and the reset controls, then a clearErrors helper that removes any shown form errors.

Still writing the clearErrors helper, removing the shown form errors and clearing the invalid markers on their fields.

Still writing the event handlers for the expense form, so edits clear stale errors, the status line, and the split toggle and preview as the checkboxes change.

Still writing the script, with the storage note set according to whether storage works, and a check for whether localStorage can be read at all in a sandboxed frame.

Now I'm wiring up the storage listener so that changes from other tabs reload the state and re-render the people and balances.

Still writing the script, now with the final file assembled: the HTML head, then the CSS reset and base styles.

Still writing the base styles, with the heading, list, and fieldset resets, plus the button and input font inheritance and the focus ring.

Still writing the base styles, with a screen-reader-only class that hides text visually but keeps it available to assistive tech. Next I'm deciding how the masthead and main wrapper are laid out, and checking that the input and button heights line up at 48px.

Still writing the input styles, with the text field sized at 48px minimum and a border that turns red when the field is invalid.

Still writing the select styles, with the custom chevron icon as a background image and extra right padding so text doesn't run under it.

Still writing the footer styles, with a top rope-coloured border and a wrapping flex row, then the reset confirmation layout and the danger button.

Still writing the JavaScript, now with the final IIFE and the strict-mode wrapper around it.

Still writing the script's element helper, building nodes with attributes and child content.

Still writing the amount parser, handling the empty and negative cases with their error messages, then stripping any currency prefix and thousands separators.

Still writing the amount parser, now checking that the fractional part has at most two digits and that the whole part stays within a sane range before converting to cents.

Still writing the amount parser, checking the edge cases: a lone dollar sign is rejected, and trailing periods are accepted as whole dollars.

Still writing the final file, with the output starting from the doctype and no extra commentary.

Still writing the person rendering, with each row's initial taken from the first character of the name and the removal hint appearing only when someone can still be taken off the list.

Writing the final JavaScript now: the amount parser and the person-rendering code are done, and I'm checking the text content of the person and balance rows.

Still writing the JavaScript, now tidying the transfer and expense rows so their text reads cleanly, with a space between each name and amount.

Still writing the stylesheet, checking how the expense line's dotted leader sits on the text baseline and whether a small upward nudge is needed.

Still writing the JavaScript, now with the render function, which recomputes balances and settlement transfers before updating the summary, people list, and balance views.

Still writing the JavaScript, now with the render function that recomputes balances and settlement transfers before refreshing the summary, people, balance, settle-up, and expense views.

Still writing the final answer, wrapping up the footnotes on the page: a short `<noscript>` line telling people the app needs JavaScript, with the labels and summary totals kept as they are.

Still writing the stylesheet, with the legend given zero bottom margin and padding to keep the split section's heading spacing consistent with the other labels.

Still writing the stylesheet, padding the legend bottom so the split heading spacing matches the other labels.

