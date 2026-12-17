I'm settling the design direction for an Even Keel expense splitter as a single HTML file. The brand centres on a deep navy Harbour colour with a warm red-orange Signal accent, aiming for something steady and honest rather than playful or banking-like, with a light nautical feel. I'm also planning to pull the type from Google Fonts.

I'm weighing serif options for the headings, like Fraunces, Newsreader or Source Serif 4, against sans options for the body, such as Figtree, Public Sans or IBM Plex Sans. Tabular numerals matter for money, so I'm checking which of these families handle them well.

I'm looking at slab-serif options like Bitter or Zilla Slab for something sturdy and nautical. Then I'm thinking through a visual motif: a centre "even" line, with each person's balance drawn as a bar extending left when they owe and right when they're owed. Since owing between friends is normal, I'll keep red-orange for primary actions rather than using it to flag negative balances.

I'm still weighing how to show balances: owing would be a neutral navy, or perhaps a sandy tone, rather than red, since red would read as alarm. Signal might be kept for primary buttons and the brand mark, and possibly the settle-up transfers, though there's a risk that it reads as a debt warning.

I'm weighing the colour pairings now: off-white backgrounds with Harbour text, and checking the contrast of the navy against the paper tones. Signal might also work for errors and focus rings, so the primary buttons can stay Harbour.

I'm checking the contrast numbers for the Signal colour: on plain white it works out to about 5:1, but on the off-white background it drops to roughly 4.5:1, which is right at the edge of the accessibility threshold.

I'm checking the contrast for the darker error red: a deeper Signal shade, around #A5391F, should clear the 4.5:1 threshold on the off-white background where the brighter Signal would not.

I'm settling on the palette now: a navy Harbour for primary text and buttons, a deeper ink for body, the warm Signal accent, a deeper Signal shade for text, plus sailcloth and paper tones for the backgrounds and cards. I'm also setting a light border colour for the dividers.

I'm checking the contrast of a mid-tone input border against white, landing at roughly 3.5:1, which clears the 3:1 bar for UI components. I'm also considering a light blue-grey tint for chips and weighing a sandy tone as a tertiary colour for the "owes" bars.

I'm picking a secondary colour for the "owes" bars, a lighter blue tint outlined in Harbour, and I'm considering where Signal should appear, perhaps on the brand mark or the primary add-expense button.

I'm settling on Signal as a small accent, like the level line, the mark and the transfer arrows, with navy for primary buttons. A Signal focus ring should still read clearly on the off-white background, at about 4.5:1 for non-text UI.

I'm working out the Signal accent's contrast on a dark navy panel, where the Signal-to-Harbour ratio is still being checked before I settle on it for the settle-up section.

I'm moving on to the navigation and layout, and I'm weighing whether Signal on a navy panel can carry text, which it can't at this contrast, so it stays decorative there. I'm leaning toward a Signal "Add expense" button as the single warm accent on the page, with "Add person" as a Harbour outline secondary, and I'm checking whether shared hue with errors is a real problem, which I think it isn't.

I'm planning a small header with a level-line mark and a tagline, and I'm weighing whether to add a modest "Start over" option, using an inline two-step confirmation rather than a blocking browser dialog.

I'm considering whether people should be removable, since a typo fix would need it. Removing someone who is part of an expense is messy, so I'm leaning toward allowing removal only when they aren't in any expense, with a clear message explaining why otherwise.

I'm leaning toward showing the remove button only for people who aren't part of any expense, and hiding it (or showing a small "in 2 expenses" note) for everyone else. I'm also checking whether the person's element should hold just their name, so a text match on it still passes, with the remove control carrying only an icon and an aria-label.

I'm deciding to keep the person chips minimal: just the name, with a remove icon carrying only an aria-label, so the name stays the only visible text. I'm also planning the balance elements to carry their person and amount as data attributes, with the visible text left free to be richer.

I'm now sketching how the expense list and balances will be ordered, with the newest expense first and people listed in the order they were added. For settling up, I'm planning a greedy pass that pairs the largest debtor with the largest creditor, which should need at most one fewer transfer than there are people with a non-zero balance. I'll sort amounts descending and break ties by the order people were added, so the output is deterministic.

I'm working out how to split each expense in cents, giving the leftover cents one each to the selected people in the order they were added to the trip. I'm also weighing whether amounts should use a number or text input with decimal handling, since a plain number field could reject or mishandle entries like "12.345".

I'm settling on a text input with decimal input mode rather than type=number, since a number field would blank out invalid entries and hide what the user typed. For parsing, I'm allowing a leading dollar sign and thousands commas, but only in a strict pattern, so a European-style "12,50" isn't silently read as 1250.

Writing the amount parser now...

Writing the parser's edge cases now, covering negatives, zero, and values with more than two decimal places...

I'm working out the amount-parsing rules: a number must be greater than zero and have at most two decimal places, so something like "10.005" gets rejected rather than rounded. I'm weighing whether to add an upper cap, perhaps around 100 million, so the sums stay well within safe integer range without mentioning it unless a value actually exceeds it.

I'm settling on how the payer dropdown should behave, weighing whether to default to the first person or show a placeholder that forces an explicit choice.

I'm leaning toward defaulting the payer dropdown to the first person, since tests and most users would pick someone anyway and it avoids an error state for a missing choice. I'll keep in mind that a wrong default could log an expense to the wrong person by accident, but the last-used payer being kept is a handy middle ground.

I'm going with the first person as the default payer and keeping the last-used payer selected after each expense, since someone often pays several things in a row. When there are no people yet, the payer and split fields would be empty, so I'm weighing an empty-state message asking for at least one person, and whether to disable the form or let submitting show an error.

I'm settling the form details: the split checkboxes will sit in a container with one checkbox per person, all checked by default, and when someone new is added mid-entry their box will start checked while existing choices stay as they were.

I'm deciding how to keep the checkbox states intact when someone new is added, either by rebuilding the list from the current checked states or by appending a single new box. For the checkboxes themselves, I'm keeping the native input visible and clickable, styled with accent-color or custom appearance, so Playwright's check and uncheck still work.

I'm settling on the checkbox styling: the native input stays visible and clickable with a custom-drawn check, wrapped in a label so the whole chip toggles. I'm also considering a small "Everyone" button to check all boxes, plus a live note showing the per-person share for the current amount.

I'm working out the live preview line under the amount field: when the split divides evenly it will show the per-person share, and when it doesn't it will show the two possible amounts, with the odd cents going to whoever was added first.

I'm going with a live preview under the amount field: an even split shows the per-person share, and an uneven one shows the extra cent and who gets it. I'm listing the names in each expense too, so a text check on them still works, and I'm leaving the preview out of any live region since it would be noisy while typing.

I'm thinking through how to report validation errors: if several fields are invalid at once, a single `form-error` test id could match more than one element, which would trip Playwright's strict mode on `toBeVisible()`. So I'm weighing whether to keep one error element at a time, or to give each message its own distinct test id.

I'm weighing whether to allow only one validation error on screen at a time across both forms, since two visible form-error elements would break a strict single-element check. The risk is the case where an invalid person entry and an invalid expense are both shown together, so I'm thinking about clearing the other form's error on each submit.

I'm settling on a single error element per form, clearing the other form's error on each submit so only one message shows at a time. I'm still weighing whether to clear an error as soon as the user edits the field or let it persist until they fix it, and I'm thinking about whether per-field messages would be clearer for the expense form.

I'm settling on one message block for the expense form: a single sentence when only one thing is wrong, and a short list when several are, so there is only ever one error element to check.

I'm considering a single error element per form, and where it goes: just above the submit button, with `role="alert"` so it gets announced when it appears. Invalid fields would get a red border, `aria-invalid="true"`, and `aria-describedby` pointing at the message, with focus moving to the first one.

I'm settling on how the form error appears: a persistent live-region slot that stays in the DOM, with the `data-testid="form-error"` paragraph inserted inside only while there's an error. A person entry gets rejected if it's empty or a duplicate, and for a near-duplicate like "ana" against "Ana" the message would suggest adding a last initial to tell them apart.

I'm deciding to clear the name field's content on rejection too, or keep it so the user can edit, and I'm leaning toward keeping it. I'll trim names, cap them at 40 characters, and compare duplicates case-insensitively.

I'm settling the data model: people and expenses will each get an internal id, with the name and payer kept as references, and I'm keeping the name as the visible value. I'll look up each person from the form by name when it's read. For saving, I'm planning a localStorage key and wrapping reads and writes in a try/catch in case storage is blocked, then validating what gets loaded back.

I'm working out how to save the trip in localStorage so a reload keeps it, and I'm planning to build the DOM with plain helpers and textContent rather than innerHTML to keep user names safe. I'm also settling the money formatting with Intl in CAD, showing absolute amounts with words like "owes" or "is owed" rather than negative signs, and laying out each balance row with a diverging bar that still fits a 360px screen.

I'm laying out each balance row with the name and amount on one line, a full-width track beneath it with a centre tick, and a bar extending toward whoever owes or is owed, scaled to the largest balance. I'm also weighing a small muted line showing how each balance is derived, like what someone paid versus their share, since that makes the numbers easier to trust. For the settle-up list, each transfer will read as a plain sentence, such as one person paying another a set amount.

I'm adding a "Copy the plan" button so the settle-up list can be pasted into a group chat, with a plain-text version of the transfers and a fallback if the clipboard isn't available.

I'm keeping the scope tight but polished, with a compact stat strip in the header for the trip total, expense count, and number of people. On desktop I'm planning two columns: people, adding an expense, and the expense list on the left, with balances and settle-up sticky on the right as the answer. On mobile I'm weighing whether the results should come earlier than a long expense list.

I'm now weighing whether the mobile layout needs a shortcut, since the results sit below a long expense list. I'm considering in-page anchor links at the top for People, Expenses, and Settle up, and maybe a small sticky link to the settle-up section, while keeping the DOM order matched to the visual order for keyboard use.

I'm weighing two DOM orders for the layout: people, form, results, then the expense list, which would give the best result-first view on mobile but a zig-zag tab path on desktop. I'm still deciding whether the expense list should sit in the left column or lower down.

I'm now sketching a desktop layout with a full-width people strip on top, an add-expense form and expense log on the left, and sticky balances and settle-up on the right. I'm weighing how the mobile order would differ, since the results could end up far down the page behind a long log.

I'm weighing whether a jump link or a sticky settle-up bar would help mobile users, since the results could sit far below a long expense log. A sticky bar adds focus-obscuring risk, so I'm considering simple top-of-page anchors instead.

I'm weighing whether a separate Settle up block placed right after the form would work better on mobile, with the expense log moved below it. On desktop I could keep the log in the left column and put the results in the right column, but tab order would then jump from the form to the results and back to the log.

I'm going back and forth on the mobile order: people, then the add form, then the expense log, then results, or results earlier. The phone user mostly wants to know what they owe, but while logging a run of expenses the form matters most, with a confirmation message near it. I can't settle it yet, so I'll weigh it against what a product designer would actually prioritise for this tool.

I'm leaning toward a ledger-style split, with the people and expenses on one side and the balances and settle-up as the conclusion. For mobile I'm considering a jump link to the settle-up section, maybe placed in the header's stat strip alongside the trip total.

I'm settling on a natural order for mobile and a two-column layout on desktop, with the results sticky on the right. I'm considering a skip link in the header to jump straight to settle-up, rather than adding anything more complicated.

I'm considering a different desktop arrangement where People and Add expense sit on the left, Balances and Settle up on the right, and the expense log spans the full width underneath. That would keep the visual order matching the tab order with no zig-zag, and on mobile I'd place the results before the log.

I'm settling on a layout where People and Add expense sit on the left and Balances and Settle up on the right, with the full-width expense log underneath as the record. On mobile that order becomes form, then results, then the log. The expense log would read like a ledger with columns for description, payer, split, amount and removal on desktop, collapsing to stacked rows on a phone. Since the left and right columns can differ in height, I'll top-align the grid so neither stretches the other.

I'm deciding to put People and Add expense on the left, with Balances and Settle up on the right, and the expense log full-width underneath as the record. On mobile that stacks as form, results, then the log. The confirmation message near the form should cover newly added expenses that fall below the fold.

I'm laying out the page as a grid: on the left, the people and the add-expense form; on the right, the balances and settle-up; with the full-width expense ledger underneath.

I'm comparing type pairings for the headings and UI text, with a serif for headings and a tabular sans for the numbers. I'm weighing a few sturdy options, from grotesques to a warm single-weight serif.

I'm comparing a few sans-serif options for the body and figures, checking which ones have tabular numerals for the money amounts. Inter is the one I'm sure supports them, while I'm unsure about several others.

I'm now comparing a few more sans-serif options for the body text, checking which ones include tabular figures so the money amounts line up. Google Fonts should serve those features, so I'll pick the pairing with the most reliable tnum support.

I'm weighing whether Source Serif 4 at a semibold display size would feel steady and honest enough for the headings, since it pairs naturally with Source Sans 3 and its tabular figures. I'm wondering whether that calm, bookish pairing might read as too default, even though it avoids the usual Inter or Roboto choices.

I'm now weighing a slab serif like Bitter for the headings, which feels like a ship's nameplate or a printed ledger, paired with a plain sans such as Karla or Public Sans for the body. I'm also considering Aleo as a calmer slab option, or going the other way with a confident grotesque like Archivo for the headings.

I'm now thinking about Fraunces for the headings, since a warm serif at a medium weight might feel steady without being playful. I'm also checking how the variable axes need to be written in the Google Fonts URL so the font loads correctly.

I'm checking how the Fraunces axes need to be written in the Google Fonts URL, since the alphabetical ordering of the lowercase and uppercase axis tags matters for the request to load.

I'm checking whether the Fraunces axis syntax still holds, or whether a Newsreader request would be simpler. Then I'm weighing Bitter, a sturdy slab that might suit the wordmark better than the softer serifs.

I'm weighing Fraunces against Young Serif, Source Serif 4 and Bitter for the headings, since the wordmark and section titles all depend on that choice. For the body, I'm still deciding between Figtree and Instrument Sans.

I'm looking at Public Sans as a neutral body option, since it has solid tabular figures though it might feel a little cold. Source Sans 3 seems warmer and very legible at small sizes, so I'm weighing whether pairing it with Fraunces would be an unusual but workable combination. I'm leaning toward Fraunces for the display type.

I'm now leaning toward Source Sans 3 for the body, since its tabular figures are well established and it feels calm and humanist, though I'm still checking whether it sits right alongside Fraunces.

I'm weighing whether Source Sans 3 still feels current enough, since it could read as a little dated, and I'm considering newer tabular-figure options like Geist, Hanken Grotesk, or Red Hat Text. Even if a chosen font lacks tabular numerals, the `font-variant-numeric: tabular-nums` rule simply won't take effect, so that's not a blocker.

I'm considering Hanken Grotesk for the body, since it feels clean and friendly with a slight humanist touch, or Instrument Sans as a more precise, slightly condensed option. Fraunces might be at odds with the "even keel" idea, so I'm now weighing steadier serifs like Newsreader, Literata, Source Serif 4, Roboto Serif, or Petrona.

I'm weighing Besley, a Clarendon-style slab, for the headings, since its sturdy bracketed serifs and ball terminals could feel steady and honest while still warm.

I'm settling on Besley, a Clarendon-style slab, for the wordmark, headings and big figures, since its sturdy serifs feel steady and honest. I'm pairing it with Hanken Grotesk for the UI text and wondering whether Besley's weight will hold up at the larger number sizes.

I'm picking Besley for the wordmark and section headings, with Hanken Grotesk for the UI text and amounts at weight 600, and I'm wiring both into a single Google Fonts URL with discrete weights.

I'm now settling the palette: a deep Harbour navy for the main colour, a slightly darker shade for hover states, and a softer slate for muted text, with the body text kept in a deep Harbour tone so everything feels cohesive on the sailcloth background.

I'm listing the remaining colour tokens: a warm sailcloth page background, a paper-toned card surface, a signal red-orange with a deeper hover shade, and a few neutrals for hairlines, input borders and a cool mist tint. I'm also wondering whether to add a mid-blue for the "owes" bars, and I'm about to work out the background's luminance to check contrast.

I'm working out the relative luminance of the sailcloth background colour, converting each channel from sRGB and weighting them to get the lightness figure I need for the contrast check.

I'm checking the contrast of the signal colour on the sailcloth background, which comes out too low for body text, so I'll use the deeper shade for text. On the paper surface it clears the threshold, and white text on the signal button works out to a comfortable ratio.

I'm checking the signal-deep shade's contrast next, working through its luminance the same way as the others. Its red channel is the first to convert.

I'm working out the relative luminance of the signal-deep shade, converting its red, green and blue channels from sRGB and weighting them to get the lightness figure. On the sailcloth background that comes out at about 5.8:1, which clears the threshold for text, and I'm still checking its contrast on the error tint.

I'm checking the contrast of the slate muted text on the sailcloth, paper and mist backgrounds, and each one clears the threshold. For the dark Harbour panel, the off-white text comes out around 10:1 and a muted light tone around 6.8:1, so both work. I'm wondering whether a dark Harbour "Settle up" card would suit the page.

I'm deciding that the Settle up card can be a dark Harbour panel, with the key answer shown in sailcloth-coloured type. For the arrows, I'd need a lighter tint to keep contrast in the navy, so I'm dropping them and writing "Ben pays Ana" with the amount right-aligned. Signal is then reserved for the primary Add expense button and the keel line in the brand mark.

I'm also checking the focus ring: a 3px Signal outline with a 2px offset clears 3:1 on sailcloth and paper, but it falls short on the dark Harbour panel, so I'll need a different treatment inside that card.

I'm weighing how the focus ring should work on the dark Harbour panel versus the Signal button, since a same-coloured ring just outside the button could read as a thicker edge. I'm leaning toward a Harbour-coloured ring for the Signal button and a light ring inside the dark card.

I'm sketching the balance visual now: each person gets a row with their name, a line showing what they paid and their share, and a track with a centre tick, where bars extend right for money owed and left for money owed to others, with owed bars solid and owing bars hatched.

I'm deciding where the dark Harbour panel goes: the Balances section sits on a light paper card with the chart, while Settle up, as the actionable conclusion, gets the dark panel. I'm also weighing whether to fold the two into one "Where things stand" section, but I'm leaning toward keeping separate headings named Balances and Settle up, each with a short subtitle.

I'm deciding on the headings now: "Who's on the trip" for people, "Add an expense" for the form, and plain "Balances", "Settle up" and "Expenses" for the rest. I'm also weighing numbered steps for a guided first run, but the tool gets used out of order later, so I'm leaning against numbering. For empty states, the people list will say no one is added yet and invite the user to add everyone sharing costs, themselves included, while the expense form will tell them to add people first.

I'm working out the empty states now: with no people, the payer dropdown gets a disabled placeholder, and the expense list and balances each get their own short message, with balances still showing a row per person at zero, marked as even.

I'm settling the empty states for Settle up and the transfer rows, with a "Copy plan" button but no mark-as-paid feature since that's out of scope. I'm also sketching the header stats, a trip total with expense and people counts, placed on the right on desktop and under the wordmark on mobile.

I'm settling how the header should look: a light wordmark with a small boat-hull mark, possibly a compact band, and I'm weighing whether a full dark header would feel too heavy next to the dark Settle up panel.

Writing SVG logo code...

Still writing the logo SVG...

Still writing the SVG mark...

Still working on the mark: I'm testing whether a level waterline crossing a Harbour hull reads as "even" without looking like a wine glass.

Still refining the mark: I'm trying a shallower, wider hull with a longer fin keel, so the waterline reads as level and balanced rather than like a goblet.

Still working on the mark, sketching a bulb keel under the hull with the Signal waterline running across the top of it.

I'm settling the button styles: the primary Signal button gets white text, a darker Signal on hover and a slight press on click. The secondary Harbour button would also work for the people section, though Signal stays the main accent. Quieter actions will be underlined text buttons, and cards get a paper background with a thin rope border and modest rounding.

I'm settling the layout spacing: at 360px the content width works out to about 296px, so the form stacks vertically on small screens and sits side by side from 480px up. I'm also weighing whether to keep sections as bordered paper cards or separate them with rules, and I'm leaning toward cards with thin borders.

I'm laying out the expense form's split section: a wrapping row of checkbox chips, each a label with a name, sized for touch and tinted when selected, with a "Split between" legend and an "Everyone" helper button.

I'm working out the expense list layout now: each entry as a ledger row with the description and a meta line naming who paid and who it's split between, the amount on the right, and a quiet Remove action, stacking the amount beside the title on mobile.

I'm planning the expense list so that deleting an entry removes it straight away, with a status line offering an Undo that restores it until the next add or removal.

I'm deciding what happens to focus after an expense is removed: I'm leaning toward moving it to the next item's Remove button, falling back to the previous one or the notice if the list is now empty, with a polite live region announcing the removal and the Undo option.

I'm weighing whether the Undo notice might get in the way of the tests, since it isn't an expense entry. Then I'm deciding whether undo is scope creep, and I think it's worth including because it softens deleting an entry with no confirmation. I'm also sketching a quiet "Start a new trip" action in the footer, with an inline confirm. Last, I'm deciding whether people can be removed: I'm leaning toward allowing it for anyone who isn't in an expense, so a typo doesn't force clearing the whole trip.

I'm deciding whether to show a short helper line under the people list only when someone is locked in an expense, explaining they'd need to remove those expenses first. I'm keeping it conditional to avoid clutter. I'm also settling the people chips: the remove button will hold only an icon with an accessible label, so each chip's text stays just the name. Semantically, the people list will be a `<ul>` of items marked with a person test id, and the balances will follow the same pattern.

I'm settling which elements go inside the main wrapper so the test hooks can be scoped to it, and I'm leaning toward keeping the brand header outside it while everything interactive sits inside.

Still writing the form markup...

Still writing the form markup...

I'm settling the expense description field, weighing a "Description" label with a hint like "Groceries, gas, ferry tickets" against a placeholder, and leaning toward keeping the label visible with hint text or a placeholder in a colour that still meets contrast.

I'm writing the expense form fields: a Description input with a placeholder hint, an Amount field with a dollar prefix, and a Paid by select.

Still writing the expense form markup...

Still writing the expense form validation...

I'm settling how the expense form validates: once a submit has failed, I want the error message and field marks to update on every input, so fixing one problem clears it from the message straight away.

I'm deciding how the validation messages update: once a submit has failed, I'll revalidate on each input so fixed problems drop out of the message, changing the DOM only when the text actually differs. For the person form, I'll clear or recheck the error on input, keeping it if the name is still a duplicate.

I'm working out the edge case for the person form: if the name is cleared after a rejected attempt, the "Enter a name" message would show straight away, and I'm weighing whether that feels right or whether it should stay quiet until the next submit.

I'm settling how the expense form revalidates after a failed submit: for the person form I'll just clear the error on input and recheck on the next submit, while for the expense form I'm weighing live revalidation so fixed problems drop out, accepting that a cleared field could bring its message back.

I'm sketching the settle-up function: it takes each person's net balance, splits them into debtors and creditors sorted by size, and then pairs them off greedily, moving the smaller of the two amounts each time and recording that transfer.

I'm checking that the two-pointer settle step is sound: each transfer clears at least one balance, and since the totals match, the last one clears both, so it stays within one fewer transfer than the number of nonzero balances. I'm also wondering whether trying to match exact amounts first could cut the transfer count further.

I'm adding an exact-match pre-pass to the settle step, pairing any debtor with a creditor owed the same amount so one transfer clears both. I've checked that this still keeps the transfer count under the number of nonzero balances, and it tends to give more natural results, like Ben paying Ana directly when the amounts match.

Still working through the balance computation, building a map of each person's paid and owed amounts.

Now I'm working through the balance calculation: each expense's split is spread across the people it includes, with any leftover cents going to the earliest people in trip order, and the split IDs are kept in that order. I'm also planning to save state on every change and sanitise the stored people list when loading.

I'm settling how the expense list is ordered and displayed: entries will be stored in the order they were added and rendered newest first. For each row, the title is the description, the amount is formatted, and the meta line shows who paid and who it was split between, and I'm still deciding how to phrase a split with only one person.

I'm settling how the expense rows show the split: when there's only one person, it'll read as "For Ana only", and with several people it'll list them out. I'm also weighing whether to add the per-person share, perhaps as "$30.00 each" when it divides evenly, and I'm wary that extra dollar figures could clutter the row or trip up a test.

I'm checking how the expense split line should read, and I'm leaning toward showing the per-person share alongside the total so the row is easy to verify. I'll make sure the total amount still comes first in the row. For the list of names I'm considering an `Intl.ListFormat` formatter to handle the "and" wording, and I'm still checking how en-CA punctuates the final item.

I'm settling how the balance rows read: "Ana is owed $45.00", "Ben owes $20.00", or "Cy is even", which is plain enough for screen readers. I'm also wondering whether to add a signed number or a short note explaining the sign, but the wording already makes the direction clear, so I'm leaning toward leaving both out.

I'm deciding how the balance figures read, settling on words like "gets back" or "is owed" for positive amounts and "owes" for negatives, with "even" for zero. I'm also adding small muted axis labels and planning the Settle up panel in the Harbour colour, with a list of payments separated by hairlines and a copy button in the footer.

I'm writing the status line copy for the add-expense button and planning a polite, visually hidden live region so screen reader users hear when a person or expense is added.

I'm laying out how the people list and the add form sit on the page, leaning toward the form first with the names appearing below it. I'm also planning a "Start a new trip" button at the bottom, with a short note that everything is saved only in this browser, which then swaps for a confirmation row before anything is cleared.

I'm working out the button and confirmation flow for starting a new trip. The least destructive option gets focus so Enter cancels, and after a clear, focus returns to the person name input with a short announcement. Next I'm turning to the CSS design tokens for the Harbour and Signal palette.

Still writing the colour tokens, checking the field border contrast against the paper background.

I'm checking the contrast ratios for the field border and the paper and sailcloth backgrounds, and they come out above the 3:1 threshold. Next I'm setting the typography scale, with a 16px base, 1.5 line-height, and 16px inputs to avoid iOS zoom, and Besley at 600 for the headings.

I'm setting the remaining type and spacing values: labels around 15px in Hanken, small meta text in slate, tabular numerals for amounts, an 8px spacing grid, and a page capped at 1120px. I'm also sketching the masthead markup with the brand mark, the "Even Keel" name, and a one-line tagline.

I'm deciding whether the "Even Keel" heading should sit inside the header or the main area, and I'm leaning toward keeping the header as the banner and main as the app. I'm also weighing a quiet trip total, either as a slim strip at the top or in the right side of the masthead, so the totals stay visible on reload.

I'm weighing the masthead layout: the trip total could sit at the right of the header on desktop and under the tagline on mobile, and I'm checking whether the header belongs inside the main landmark.

I'm weighing a single-colour masthead with a hairline rule against a Harbour-filled band across the top, since the band would add brand presence. I'm concerned that two dark blocks, one in the masthead and one in the settle-up panel, could feel heavy, though on desktop they'd sit far enough apart to balance.

I'm sketching the desktop layout as a wide block: the masthead on top with the wordmark at left and the trip total at right, then two columns below, with the people form on the left and the balances on the right.

Now I'm sketching the desktop layout in ASCII: the people list and add-expense form on the left, the balances and a dark Settle up panel on the right.

I'm sketching the desktop layout as ASCII, with Balances and Settle up stacked in the right column and a full-width Expenses list below. Cards will be paper-toned with rope borders and rounded corners, and the Settle up card filled in Harbour.

I'm laying out the balance rows next, with each person's name beside a short wording like "is owed" or "owes" and the amount in bold. I'm also describing the structure of each row in the markup, with a head that holds the name and amount.

Still writing the balance bar styles...

Still writing the chip markup for the split checkboxes...

Still writing the checkbox styles...

Still writing the chip and select styles, working out the focus ring for the checkboxes and how long names wrap inside the chips.

Still writing the input and error message styles...

I'm checking the error message colours next, confirming that the Signal-deep text on the pale wash clears the contrast bar. I'm also weighing a small non-colour cue and calm wording for the duplicate-name error, plus a gentle fade and transition for the new expense rows and bars, switched off for reduced motion.

I'm settling how the balance bars and responsive breakpoints will work, with a column stack below 560px, side-by-side amount fields from 560px, and two columns from 920px. I'm also planning the expense rows as a grid, with Remove sitting alongside the meta text on wider screens.

I'm deciding between a two-row grid for each expense on desktop too, or a single-line ledger with the description, meta, amount and remove button across the row. I'm leaning toward the single-line ledger, since amounts would line up on the right edge.

I'm planning the expense rows as a four-column grid from 760px up, and I'm setting aside editing and dates since they weren't asked for. I'm also thinking through focus after each add, keeping it in the name field or moving it to the description, and making sure the payer selection survives a re-render.

I'm settling the split controls now: the "Everyone" and "No one" quick buttons will be plain buttons beside the legend, and after an expense is added the split resets to everyone checked while the payer stays put.

I'm working out how to position the legend and the "Everyone" / "No one" buttons in the split fieldset, weighing a float-based layout against a grid wrapper inside the fieldset.

I'm switching from a fieldset to a plain div with role="group", which gives me free layout control while keeping the same semantics. I'm also adding a "$" prefix inside the money input with left padding to make room for it, and I'm laying out the copy text format for the settle-up summary.

Now I'm writing the copy-to-share logic and the JS setup for the settle-up summary.

Still writing the load and sanitize logic for the saved trip data...

Still writing the sanitize logic for the saved people and expenses...

Still writing the load and sanitize logic for the saved expenses...

Still writing the save logic and storage fallback...

Still writing the person-adding logic and the rendering helpers for the people list and payer options.

Still writing the DOM helper that builds elements from props and children...

Still writing the save helper, with the "-0" edge case on the balance values.

Still writing the expense split preview and its messages...

Still writing the split preview messages...

Next I'm defining the validation for an expense, returning any errors as field-and-message pairs along with the parsed value. I'm drafting the plain, calm messages for a missing people list, an empty description, and empty or non-numeric amounts.

I'm working out the masthead now, with the total shown as "$0.00" and "No expenses yet" until something gets logged. I'm also going over the wording for the validation messages, like asking for a description, a positive amount, or a chosen payer, and keeping whatever was typed when an entry is rejected.

Still writing the HTML markup for the masthead...

Writing the masthead styles and the SVG brand mark...

Still writing the SVG brand mark's hull, keel, ballast and waterline shapes...

Still writing the SVG brand mark's waterline, with a sailcloth-coloured gap so the signal line stands out over the hull.

Still writing the favicon and theme colour, and deciding to keep the page light-only.

Still writing the CSS for the page layout and container spacing...

Still writing the layout grid, with two columns from 920px and the ledger spanning the full width below them.

Still writing the card and heading styles...

Still writing the form field styles, with the label, input and select sizing and the placeholder colour.

Still writing the focus styles and the contrast check for the placeholder text...

Still writing the button styles, with the signal and harbour variants and their hover states...

Still writing the CSS for the people list chips and their flex layout...

Still writing the people chip styles and the remove button's sizing...

Still writing the CSS for the expense ledger rows and their amount alignment...

Still writing the expense row grid, with the amount column right-aligned and Remove placed at the end of the row.

Still writing the expense row layout, with the description, amount and Remove button in a single line on desktop and the amount aligned to the right edge of each row.

Still writing the CSS for the Remove button and the undo notice above the expense list.

Still writing the transfer list styles, with the payer and recipient names in bold and the amounts right-aligned.

Still writing the footer markup for the trip tools.

Still writing the payer dropdown, starting with the placeholder option when there are no people yet.

Still writing the payer dropdown and the split checkboxes, rebuilding them while keeping the previous payer and any unchecked boxes.

Still writing the expense submit handler, checking the validation result before saving.

Still writing the expense submit handler, with the result set to save and the form cleared before the status update. I'm weighing whether to move focus back to the description field after an add, since that could bring the mobile keyboard back up.

I'm weighing whether to move focus back to the description field after an add, depending on whether the submit came from the keyboard or a tap, since refocusing on mobile could bring the keyboard back up and cover the confirmation message.

Still weighing whether to keep focus on the submit button or move it back to the description field, since Safari doesn't focus buttons on tap and the answer depends on what actually has focus when the form is submitted.

I'm settling how to handle focus after a successful add: if the active element is still a form field, I'll move focus to the description so the next entry is ready, and otherwise I'll leave focus where it is, since Safari doesn't focus buttons on tap.

Still writing the render sequence that recalculates balances, transfers and the expense options, and I'm working out how focus should be handled when the people list re-renders while a remove button has it.

Still writing the focus handling for the expense removal, with the next remove button or the Undo button taking focus after the row is deleted.

Still writing the focus handling after removing an expense, working out which remove button should receive focus based on the row's position in the reversed list.

Undo is handled by reinserting the removed expense at its old index and clearing the undo state, then focusing its restored remove button. I'm also considering clearing undo whenever a person is removed or the trip is reset, since the removed expense might reference someone who no longer exists.

I'm settling how the announcer and visible status message will work after an expense is added, with the announcer updating in a live region and the status reading something like "Added: Ferry tickets, $48.00".

Still writing the expense amount parser, with the input checked before it's converted to cents.

Still writing the amount parser, stripping a leading dollar sign and the thousands separators before checking the number.

Still writing the amount parser, checking the decimal places and the range before converting the value to cents.

Still writing the amount parser, stripping leading zeros from the whole-dollar part before checking its length.

Still writing the test hooks, checking that each data-testid is on the right element and that form-error only shows one message at a time.

I'm checking how the tests will treat the per-expense split: an unchecked box on one expense shouldn't carry over to the next, so the default resets to everyone after a successful add. I'm also thinking about a reload, where the people, expenses and balances should come back from localStorage with the same counts. For money, the expected format is "$1,234.50", and I'm checking whether balances should show an absolute amount or a signed one.

I'm weighing whether a balance should show a signed figure like "-$30.00" or an absolute amount with a "owes" or "is owed" label, since a test could check either form. I'm leaning toward a signed primary figure with a short label alongside it, using Intl's sign display so the formatting stays consistent.

I'm checking how balances should read: a signed figure like "-$30.00" would match Intl's output, while an absolute amount with an "owes" or "is owed" label reads more plainly. Since the tests use data-cents for balances, the visible text is probably not asserted, so I can lean toward the plainer display and keep a hyphen-minus if a sign is shown.

I'm deciding whether the balance display should include a hidden signed figure for tests, and I'm leaning toward keeping the plain wording, since the spec says the tests read the data-cents attribute rather than the visible text.

I'm settling on words rather than signed figures for the balances, since the data attributes already carry the sign and the plainer wording fits the calm tone. Now I'm working out how the transfers should read, with each one naming who pays whom.

Now I'm checking the test expectations for the transfers and the expense list: each expense should show its payer and the people it's split between, and I'm confirming that the person list reads as the names alone. I'm also going through the checkbox labels, the default payer, and the case where an add is attempted while the name input still shows an error.

I'm checking the amount validation cases now: "abc", "10.999", "0", "-5" and blank input should all show an error, and the text stays in the field. I'm also noting that "1,000" and "12,50" are unspecified, so I'm leaving those as they are, and I'm planning the localStorage shape as a versioned object with the people and expenses.

I'm going through the layout at a 360px width: the person form's input and button fit side by side, the chips wrap, and the expense form stacks. For the balance and transfer rows, I'm making sure long names wrap and the grid children can shrink so nothing scrolls sideways.

I'm making sure the layout holds at narrow widths: long descriptions wrap, select text truncates, and inputs can shrink without spilling past the card edges. I'm also sketching the h1 sizing and a thin Harbour waterline under the masthead with a small Signal accent at its start.

Now I'm settling the remaining visual details: Signal shows up only in a few places, the mark, the add button, the "even" marker, focus rings and errors, so it reads as where to act. For the settle-up card I'm keeping it simple, with a plain "Settle up" heading, a short line, the list and the actions, and I'm checking which font the amounts should use there.

Now I'm writing the empty-state styling, using a dashed rope-coloured outline with muted text, and a lighter dashed outline on the dark settle-up card. I'm also adding a noscript note for the page.

Still writing the HTML page, including the Google Fonts stylesheet link and leaving out preconnect hints to keep the external resources to just the stylesheet.

Still writing the HTML head, setting the language, title, description, theme colour, the inline favicon, and the Google Fonts stylesheet link.

Still writing the favicon, an inline SVG with a navy rounded square, a cream hull and a red-orange waterline.

Still writing the CSS variables, setting out the Harbour, Signal, sailcloth and rope colour tokens for the page.

I'm working on the CSS colour tokens and font stacks for the page, and next I'm setting up the masthead layout.

Still writing the masthead styles, with the brand row, the mark, and the trip stat aligned.

Still writing the stat styles, the label, the value and the note under the masthead.

Still writing the masthead layout, with the brand name and tagline beside the mark and the trip total on a single baseline row on narrow screens.

Still writing the form error styles, with the red-orange left rule, the wash background, and the list indented under the message.

Still writing the split section styles, with the header laid out as a baseline row that wraps on narrow screens.

Still writing the split chip styles, with the checkbox hidden and the selected state shown by a tinted background and a darker border.

Still writing the chip checkbox styles, with the custom checkmark SVG and the harbour fill on the checked state.

Still writing the split preview styles and the form actions row.

Still writing the balance and transfer styles, with the axis header laid out as a three-column grid and the rows separated by rope-coloured rules.

Still writing the balance styles, with the name and figure sitting on one baseline row and a thin rope-coloured track beneath each person's line.

Still writing the balance bars, with the owed and owing bars drawn from the centre axis and a signal marker on the midline.

Still writing the balance bar styles, with the centre tick and the owed and owing bars drawn from the midline.

Still writing the button styles, with the on-harbour outline sitting at a contrast level I've checked against the dark card.

Writing the JavaScript now, starting with the storage key, currency formatter and element references.

Writing the JavaScript rendering for the people list now, with the empty state shown when there are no names yet.

Still writing the people list rendering, with a remove button shown only for people who aren't on any expense, and a small note explaining that people with expenses stay on the trip.

Still writing the expense form's helper functions, including the share-out logic that splits a total into cents across people.

Still writing the balance calculation, tallying what each person paid and their share of every expense in cents, and then netting the two to get each person's balance.

Still writing the settle-up logic, matching each person who owes with someone who is owed the same amount in cents.

Still writing the settle-up matching, pairing people who owe with people who are owed in cents and taking exact matches first.

I'm checking the bound on transfers: after the exact matches, each greedy step clears at least one person, so the total stays at most one less than the number of people. I'm also deciding whether to sort the transfers by payer so they read more clearly.

Still writing the transfer list, sorting the transfers so each payer's rows sit together, then rendering each one with the payer and payee names and the amount.

Still writing the transfer rendering, adding a space between the payer and payee names and the amount so the row reads cleanly.

Still writing the expense rendering, looping newest first and working out each expense's payer and the names it's split between.

Now I'm writing the expense rendering, with each row showing who paid and how the cost is split, including the per-person share in whole cents.

Still writing the expense rows, each with the description, the amount, the payer and split line, and a remove button.

Still writing the balance rendering, working out for each person whether they're owed, owing, or even, and showing the amount beside that.

Still writing the balance rendering, with a sub-line that changes depending on whether there are people, expenses, or everyone is even, and with details shown only once someone has paid or has a share.

I'm filling in the rest of the footer and the summary text: the trip total, the expense count with people count, and the save note that depends on whether storage works. Then I'm adding the reset control, which only shows when there's something to clear.

Still writing the error display helpers, with the message box built from an alert icon and either a single line or a list, and the slot tracking what's already shown so it only redraws when the messages change.

Still writing the expense validation, reading the description, amount and payer from the form.

Still writing the expense validation, checking the form's person list and the split checkboxes before any field-level errors are added.

Still writing the expense validation, deciding what happens to the field errors when the person list is empty and the user adds someone afterwards. I'm leaning towards clearing the expense errors and resetting the touched state on a successful person add, so the "add people first" message doesn't linger.

Still writing the expense validation helpers, with the fields marked invalid from a set of field names and the split group flagged separately.

Still working out the focus handling for the expense errors. If no one has been added yet, I'm considering moving focus to the name input, since that's where the user needs to go next.

Keeping focus where it is, since the message sits next to the button the user just pressed. Moving focus to the name input on mobile would bring up the keyboard and hide the error, so I'll leave it alone for the people case. Next I'm wiring up live revalidation on the expense form's input and change events, clearing the status and refreshing the split preview on each edit.

Still writing the person-form submit handler, checking the name and whether someone with the same name is already on the trip.

Still writing the person-form submit handler, checking for an empty name and for a duplicate before adding the person, then resetting the input and announcing the addition.

Still writing the removal and undo handling, dropping any pending undo when a person it refers to is removed, and re-rendering the notice.

Still writing the copy-to-clipboard step, building the settle-up text and trying the modern clipboard API first, with a fallback if that fails, then setting the status message to say whether it worked.

Still writing the reset controls, with the footer note, the "start a new trip" link, and a confirmation group that asks before clearing everything.

Still writing the reset controls, adding the confirmation flow so the trip is only cleared after an explicit yes, with Escape also closing the confirmation.

Still writing the icon helper, with the SVG icon strings and a small template to turn them into DOM nodes.

Still writing the expense status markup, with the remove buttons labelled per person and the helper that builds the DOM elements.

Still writing the expense status line and the CSS for the newly added expense, with a short highlight animation.

Still writing the expense row styles, with a brief highlight on the newly added item and a reduced-motion override for the animation.

Still writing the mast-head and card styles, with the mark colours set through CSS classes and the heading text inheriting the on-harbour tone.

Still writing the brand mark, with the hull, the mast, and the waterline drawn as SVG shapes.

Still writing the masthead markup, with the brand text, the heading and tagline, and the trip total stat block with its label and note.

Still writing the masthead, with the hull, mast and waterline drawn as SVG shapes, and I'm checking that the curves mirror cleanly either side of the centre line.

Still writing the people section markup, with the name input, the add button and the error slot inside the form, then the list and the empty-state message.

Still writing the expense form markup, starting with the description field and its label.

Still writing the expense form markup, with the amount field and its currency hint beside the description.

Still writing the expense form markup, with the payer select and the split checkboxes, plus the preview line under them.

Still writing the expense form markup, with the form's error slot, the submit button, and the status line beneath it.

Deciding how to label the split shortcut buttons, going with "Everyone" and "Clear" since "No one" reads oddly when at least one person has to stay selected.

Still writing the balances markup, with the subtitle, the axis labels and the list, then the settle-up card heading.

Still writing the expense markup's balances section, with the axis labels and list, then deciding whether the transfers should be an ordered or unordered list.

Still writing the ledger markup, with the expenses heading, the count line, and the undo slot, then the empty-state message for when nothing has been logged.

Still writing the footer markup, with the save note, the "start a new trip" link, and the hidden confirmation group that asks before clearing the trip.

Still writing the select styling, with the custom chevron and the right padding.

Still writing the invalid-field styling, using an inset box-shadow so the error state doesn't shift the layout.

Still writing the element lookups and the shared formatting helpers, setting up currency output and list joins.

Still writing the element lookups, collecting the form fields, split controls, and status slots into one object.

Still writing the element lookups and the sanitising of saved data, checking the stored trip's ids and names for duplicates.

Still writing the sanitising step, tracking the people and expense ids so new ids don't clash with saved ones.

Still writing the sanitising step, checking each saved expense's payer and split against the people list and keeping only the valid entries.

Still writing the storage persistence step, with the save wrapped in a try block so a failed write just flags that saving isn't working.

Still writing the `h` helper, which creates elements and applies attributes, with text set through textContent and class names handled separately.

Still writing the people list rendering, with a helper that works out which people are already tied to an expense.

Still writing the people list, with the remove button for anyone not yet tied to an expense, and the note explaining why some people can't be removed.

Still writing the split preview function, with the chosen people and amount shown as a line of text beneath the fields.

Still writing the split preview, with the per-person share shown and the leftover cent given to the first few people so the total adds up.

Still writing the balances rendering, with the per-person rows and the size of each balance compared against the biggest one.

Still writing the balance rows, with each person's name and a figure showing whether they're owed money, owe money, or are even.

Still writing the balance rows, with a bar showing each person's size against the biggest balance and a detail line for what they paid and their share of costs.

Still writing the settle-up rendering, with the transfer list and its count, then the copy status line.

Still writing the settle-up text, picking between a singular and plural payment count and a line for when there's nothing to pay.

Checking the expense row layout on wider screens, with the description, amount, meta and remove button placed in grid columns.

Still writing the responsive layout rules for the expense rows, placing the description, amount, meta and remove button into grid slots for wider and narrower screens.

Checking the remove button and link-style controls next, including their padding and minimum height so they stay easy to tap. I'm also confirming the quick-split shortcut links keep a comfortable hit area.

Checking the colour contrast on the remaining pairs, including the secondary text on the harbour background and the placeholder text on white.

Checking the focus ring colour against the harbour card and the Signal button, so the outline stays visible in both places. I'm also confirming the remove button's hover background, and that the layout leaves room for scroll offsets.

Still writing the CSS, with the expense row grid on wider screens placing the description, amount, meta, and remove button into columns, then the narrower layout.

Still writing the base CSS, setting the body background, text colour, font and line height, and resetting margins and list styling. I'm also noting that the lists will need a role so screen readers still announce them once the bullets are removed.

Still writing the CSS, with the form field spacing and the money field styling next.

Still writing the money field styling, placing the currency prefix inside the input and adding padding so the figures don't overlap it.

Writing the JS status message now, showing the added expense's description and amount.

Checking how the checkbox and select controls will behave under automated testing, including whether the custom-styled checkbox still toggles cleanly. Then I'm checking that the split selection reads the names correctly and that render keeps the chosen split after a removal.

Still writing the copy fallback, using a hidden textarea to copy the text when the modern clipboard API isn't available, then returning focus to the copy button.

Still writing the final script, wiring up the event handlers and the error slots for person and expense submissions.

Still weighing how to handle the name validation, checking whether the trimmed, case-insensitive duplicate check and the empty-name error are enough. I'm deciding not to cap name length in the script, since the input's maxlength won't stop a programmatic fill, and I'll rely on wrapping so long names still fit the layout. Then I'm settling on card padding and radius for mobile and the Besley heading weight.

Still writing the masthead styles, with the trip total laid out beside its label and the heading sitting on a rule that wraps on small screens.

Still writing the balance bars, with a hatched pattern for amounts owed and a compact trip total in the masthead that stacks neatly on mobile.

Still writing the JS helpers, including the currency formatter and the storage key for saving the trip.

Still writing the parseAmount helper, handling the dollar sign and thousands separators before checking the value.

Still writing the parseAmount helper, now checking that the cents value stays within a safe range and that zero or negative amounts are rejected.

Still wiring up the expense-removal focus and the undo restore, so the right row gets focus afterward.

Clicking the clear buttons doesn't fire the input event, so I'll call the expense-edit handler by hand after them. Clearing status on edit just empties the status text. On a successful expense add I'll reset the touched flag, and resetting the expense errors means clearing the touched state and applying an empty error list.

I'm wording the copy for the people and expense sections now, keeping it plain and direct, and I'm framing the empty-state lines as second-person prompts for the user.

I'm working out the copy for the balances and settle-up sections, with a different line for an even trip, an uneven one, and one with no expenses yet. The empty states will prompt the user to add people or expenses, and the footer will note that the trip is saved in this browser.

Next I'm adding a noscript fallback inside the main element, so anyone without JavaScript sees a clear message about why the trip totals aren't showing. I'm also deciding whether the results column should stick on desktop so totals stay visible while the expense list grows.

Deciding against a sticky results column, since the right side will usually be taller than the left and a pinned panel could hide its lower part. The page stays simple and everything remains reachable while scrolling.

Still writing the HTML head, setting the charset, viewport, title, and theme colour, plus an inline SVG icon.

Still writing the favicon, an inline SVG with a navy anchor-like shape and a red-orange stripe on a cream background.

Still writing the CSS, with the transfer rows in the harbour card showing who pays whom on one line and the amount on the right.

Still writing the JS icon helper and the undo notice, checking how the notice is cleared when another expense is removed.

Still writing the undo notice, with a function that re-renders the "Removed" message and its Undo button only when the pending removal changes.

Checking the reset confirmation, and making sure the split selector matches the expense split element correctly. Then I'm confirming there's exactly one element for each static test ID, and that the error slot uses role="alert" with the inner form error element.

