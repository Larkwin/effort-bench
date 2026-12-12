I'm sketching out a single self-contained HTML file for this, with the requirements covering people entry, expense entry, cent-based splitting, the expense list, and balances.

I'm settling on a palette where the navy and red-orange set the tone, and I'm leaning toward not using red for owed-money balances so it doesn't read as an alarm. I'm thinking of showing each balance as a bar off a centre line, with owed and owing distinguished by a softer colour rather than red or green.

I'm checking the contrast of the Signal red against white and the paper background, and it lands just under the 4.5 threshold on the paper colour. For error text I'll use a darker shade of the same red to stay comfortably readable.

I'm checking the contrast for the muted text and the Harbour navy, and both clear the 4.5 threshold comfortably against the white and paper backgrounds. Now I'm weighing font choices for a steady, quietly confident display face.

I'm now weighing a font pairing: a calm editorial serif for the headings, paired with a plain, honest sans-serif for the body text and interface.

Now I'm settling the layout: a header with the "Even Keel" wordmark and a small inline keel logo, plus a one-line trip summary. I'm weighing whether balances should come first on a phone, since settling up is the main outcome.

I'm laying out the page so the left column holds people, adding an expense, and the expense list, while the right column keeps balances and settle-up visible alongside. On mobile I'm keeping the same order so the expense list sits right after the form. For the validation message, I'm only giving the error element its test id while it's actually showing, so it doesn't exist in the DOM otherwise.

I'm settling the validation behaviour: the form-error element only carries its test id while it's visible, and I'll toggle it off when the input is valid. I'm also weighing whether people should be removable, but I'm leaning toward keeping the list simple since removing someone would complicate existing expenses, and instead offering a "Start over" reset that clears the trip.

I'm working out how the amount input should parse: a plain text field with a decimal keypad, so I can accept things like a leading dollar sign or thousands separators and still report clearly when something isn't a valid amount.

I'm working out the amount parsing: strip a leading dollar sign and thousands separators, then accept only a plain number with at most two decimal places. Anything else, like zero, negatives, letters, or a trailing dot, gets rejected. I'll convert to cents with integer arithmetic to avoid float error, and cap amounts at 9,999,999 with a clear "too large" message.

I'm adding a cap on amounts at $100,000,000 and making sure totals stay safe integers. Commas are only accepted when the thousands are grouped properly, and a decimal comma like "12,50" gets its own message asking for a period. Too many decimal places gets a specific error too.

I'm defaulting the payer dropdown to the first person, since a placeholder would block a valid expense if someone skips that field. I'll keep whoever was last selected as the payer when the list refreshes, so users don't lose their place.

I'm settling the split controls: a fieldset labelled "Split between" with one checkbox per person, all ticked by default, and I'm keeping any unticked boxes across re-renders until an expense is added and they reset.

I'm considering whether a live per-person share preview is worth adding to the split section, showing how much each person owes as the amount and checkboxes change. When the amount doesn't divide evenly, I'll show the two possible amounts so the total still adds up exactly.

I'm storing each expense with its description, amount in cents, payer, and the list of people it's split between, keyed by name since names are unique and never change. For the split, I'll divide the cents evenly and give the leftover cent or two to the first people in the list. Balances are each person's paid total minus their share, and settle-up uses a greedy match of the largest debtor with the largest creditor, which keeps the number of transfers to at most one fewer than the people involved.

I'm deciding how to show who an expense was split between. Listing every name in the line, like "Paid by Ana · Split between Ana, Ben and Cy," is clearer than saying "everyone," and it means the names stay visible to anyone checking the list.

I'm deciding to list the split names plainly, separated by commas, since that's the safest for checking. For the expense item, I'll keep it simple and leave out per-person amounts, which only show up in the form hint. The delete button gets a test id and an aria-label that includes the description.

I'm settling the balance rows: each one shows the person's name with a phrase like "owes $12.00", "is owed $12.00", or "is even", plus a bar, and the row carries data attributes for the person and the cent amount so the values stay easy to check. I'm keeping the wording neutral, so owing money reads as ordinary rather than alarming.

I'm weighing a two-tone bar scheme in the same blue family for owed and owing amounts, so neither side reads as good or bad. I'm keeping the signal colour for actions and the brand mark, and I'm not using it for errors so it doesn't blur with the buttons.

I'm making the settle-up card the visual focal point, with a dark navy background and white text, and using a muted warm tint for small accents there rather than the bright signal colour, since that would have poor contrast on navy. For the primary button, I'm weighing a Signal background with white text.

I'm settling on a focus ring: a three-pixel outline in Signal with a small offset, which still clears the three-to-one contrast bar against the light background, and I'll switch it to white on the dark settle-up panel.

I'm settling the focus styling: a Signal outline with a small offset works on the light page, but on the dark settle-up panel I'd need a white ring instead. I'm also leaving out a copy-summary button since it would be scope creep. For the split checkboxes, I'll use real inputs inside pill-style labels, keeping the native checkbox visible and tinted in Harbour so tests and keyboard users can still toggle them reliably.

I'm working out the empty states: a short, plain line for when no one has been added yet, pointing out that at least one person is needed before an expense can be logged. I'm weighing whether to disable the expense fields in that case, but I'm leaning away from it since it would get in the way of anyone filling them in.

I'm working out the empty states now: the expense form stays enabled, and submitting with no people shows a clear error rather than a disabled button, with a placeholder option in the payer dropdown. The expense list and balances get plain empty-state lines, and balance rows appear for everyone at zero even before any expenses are logged.

I'm settling the empty-state and storage details now: the settle-up panel shows a plain "nothing to settle yet" line, or "everyone's even" when balances net out. Saved data will go in localStorage under a versioned key, wrapped in try/catch and validated on load. I'm also adding a header total and showing each person's paid and share amounts under their balance, so the figures are easy to trace.

I'm settling the status messages: a polite live region will announce additions and removals, errors will use an alert role, and inputs will carry invalid state and a description link. After a successful add I'll clear the fields and return focus to the first input so more entries can go in quickly, and after a failed submit focus will move to the first invalid field.

I'm weighing whether a single form-error element would be safer than one per field, since a duplicated test id could trip up a strict lookup. I'm leaning toward showing just one expense error at a time, clearing any person error when it appears, and pointing it at the first problem.

I'm settling the validation behaviour: each field gets its own error slot, and showing one hides the others so only a single error is visible at a time. The error clears once the user edits that field, and the form keeps what they typed on a failed submit. A duplicate name gets a message asking for a last initial to tell people apart.

I'm writing out the expense validation messages now: missing people, empty or invalid amounts, too many decimals, zero amounts, no payer, and no one selected for the split. Expense IDs will come from a counter or a timestamp-plus-random value, with the list kept in insertion order and shown newest first. I'm starting the CSS with the palette, beginning with the Harbour colour variable.

I'm filling in the rest of the colour palette, with a deep harbour shade, the signal colour, a warm paper background, and ink and muted text tones. For the input borders I'm choosing a darker grey-blue so the field edges stay clear against the white.

I'm setting the typography now, with Newsreader for the headings and Public Sans for the money figures, using lining and tabular numerals so the amounts line up. I'm writing out the Google Fonts link for those two families.

I'm laying out the page structure now: a masthead with the brand mark and tagline, then a main area for the app, and I'm keeping the Google Fonts stylesheet as the only external link, with no preconnect hints.

I'm working out the header as an h1 on a Harbour band, with the logo wordmark in paper colour and a trip summary on the right. For the logo, I'm sketching a 28-pixel mark with a white waterline, a signal-coloured sail above it, and a paper-coloured keel below.

Now I'm arranging the layout as two columns, with the expense log and people section on the left and the balances and settle-up panel on the right.

I'm deciding on the mobile stacking order, since a long expenses list would bury the balances. I'm choosing DOM order so keyboard navigation matches the visual layout: People, Add expense, Balances, Settle up, then Expenses, with the desktop grid placing the left column as People, Add expense, Expenses and the right column holding Balances and Settle up.

I'm laying out the grid now: the left column takes People, Add expense and Expenses, while the right column holds Balances and Settle up, with the right side set to stick as you scroll.

I'm weighing whether to keep sticky positioning on the balances column, since a tall list could push its bottom out of view. Limiting its height with a scroll region would need extra keyboard handling, so I'm leaning toward applying sticky only on taller screens.

I'm dropping the sticky positioning on the balances column, since a tall list could push its bottom out of view. For the look, I'm moving away from white rounded cards with shadows: the left column sections will be flat, with a waterline-style top rule and a serif heading, while Balances sits in a bordered card and Settle up gets a solid Harbour panel.

I'm setting the section headings in Newsreader at 1.5rem with a small count on the right, and using squared-off 4-6px radii on the form fields so they feel steadier than pills. For mobile I'm keeping 16px padding and 48px-tall inputs at 16px font size to avoid iOS zoom. The people list will be a wrapping row of chips, each holding just the name so the text content stays clean.

I'm adding a counter-based order label to each person chip, since the order people were added decides who gets the leftover cents. The split hint will say so, and the expense form will sit description on its own row, with amount and payer side by side on wider screens and stacked on mobile.

I'm working on the expense list items now: each one gets a description and amount on the top line, a meta line showing who paid and who the split covers, and a Remove button. The Remove button will be text-styled with an underline and sized for touch on mobile.

I'm writing out the Harbour-styled transfer rows for the settle-up panel, each showing who pays whom and the amount, with white text and faint separators on the dark background.

Still writing the script: I'm setting up the storage key, a CAD currency formatter, and a helper that turns cents into display strings.

Still writing the script: I'm working through the balance and settle-up logic, with the greedy matching of debtors to creditors.

Still writing the settle-up routine: I'm matching the biggest debtor against the biggest creditor, sending the smaller of their two amounts as a transfer, then dropping whoever reaches zero until nobody is left owing.

Since the split has to come out even in cents, I'm working on the amount parser now: trimming the input, stripping a leading dollar sign and any spaces, and accepting thousands separators. I'm also rejecting anything with more than two decimal places, so "10.000" gets a decimals error.

Still writing the script: I'm adding the amount-to-cents conversion with a check that the value is positive, then wiring up live hint updates and the error display helpers.

I'm working out the error display helpers: a shared clear function, and a show function that fills an alert slot, marks the field invalid, and moves focus to it. I'm keeping the error ids static in aria-describedby, and for the no-people case I'm putting the message near the submit button without moving focus.

I'm settling on a plain rule for the person input: trim the name but leave its internal spacing alone, so a name like "A  B" stays exactly as typed. For the duplicate check I'm comparing names case-insensitively with toLocaleLowerCase, and any input or change event in a form will clear that form's errors.

Still writing the styles: I'm setting up the colour variables for the Harbour navy, signal red-orange, and paper background, with muted text and rule colours for the borders.

I'm checking the contrast ratio of the muted text colour against the paper background, and it comes out at about 5.7 to 1, which is comfortably readable. I'm now working through the signal-deep red-orange against the same paper tone.

I'm checking the white-on-signal contrast at about 5:1 and noting the button hover will shift to the deeper signal tone. For the Harbour panel, the secondary text in a pale blue-grey should read clearly against the dark navy, so I'm setting the header and section blocks with a navy top rule and Newsreader headings.

Still writing the styles: I'm setting up the form controls with 4px radii, a 1px field border, and 48px minimum heights, with labels in bolder small type above them.

Still writing the styles: I'm defining the button variants, with a solid signal primary, a harbour secondary, and an underlined quiet link style, then laying out the person form as a row with the input beside its button.

Still writing styles: I'm adding the chip and checkbox rules, with selected chips picking up the foam background and harbour border.

Still writing styles: I'm adding the expense list layout, with each item a two-column grid holding the description and amount on top, and a muted meta line beneath.

Still writing styles: I'm adding the balance rows, with a bold name on the left and the tabular-figure amount right-aligned, separated by a thin rule.

Still writing styles: I'm adding the balance bar track, with a centre line and a fill that grows from the middle toward the left for amounts owed to others and toward the right for amounts owed to the person.

Still writing styles: I'm adding the settle-up panel, with a solid navy background and white text, and laying out each transfer as a row with the amount in a serif figure.

Still writing styles: I'm adding the settle-up transfer rows and the empty-state text, with the amount set in a serif figure and long names allowed to wrap. I'm also adding the error styles, a left accent border on the messages and a red-orange outline on invalid inputs, plus a hidden-attribute rule so hidden elements stay hidden.

Still writing styles: I'm setting the focus ring to a 3px Harbour outline with a 2px offset, which keeps it clearly visible against both the paper background and the Signal button.

Still writing styles: I'm adding the footer and storage hint, then checking the layout at 360px so the person form's input and button fit side by side.

Still writing the script: I'm adding the summary header and the split-hint update, working out how the hint should read when no one is selected.

I'm writing the split-hint logic now: when no one is selected it says so, and when the amount can't be parsed it falls back to a simple "split equally" line. For a valid amount, I'm working out the whole-cent share and the remainder, then describing either an even split, a single payer, or a split where the leftover cents go to the earliest joiner.

Writing the footer now, with a storage note and a two-step reset confirmation.

Still writing the script: I'm wiring up the payer dropdown so it rebuilds from the current people list, keeping the previous selection when that person is still there.

Still writing the script: I'm setting up the payer dropdown and the split checkboxes so they rebuild from the current people list, and I'm resetting the split selection after each expense is added. For the balances I'm writing each row as a name with an "is owed" or "is even" status and the amount in bold.

Still writing the script: I'm wiring the expense list and the balance and transfer output so they render from state, with a small helper for building elements. I'm also keeping the storage write wrapped in a try/catch so a failed save doesn't break the page.

Still writing the script: I'm adding the finishing touches, with the page title set to "Even Keel" and the trip splitter description, plus a viewport tag and a theme colour.

Still writing the layout styles: I'm setting up a single-column grid that switches to two columns at 900px, with the people and add sections stacked on the left and the standing panel on the right.

I'm working out the grid layout for the two-column view, with the standing panel spanning the rows on the right and the left-hand sections stacked beside it. I'm setting the last row to flex so any extra height goes there, which keeps the gaps in the left column from growing.

Still writing the page: I'm adding the test hooks for each balance row, transfer, and split checkbox, and deciding that the "no people" expense error is checked first, before the description, amount, payer, and split.

Still writing the script: I'm wiring up the settle-up section so the intro reads as a short list of payments that brings everyone back to even, and an all-even case says no one needs to pay anyone.

Still writing the script: I'm working through the expense and balance rendering so the lists update straight from state.

Still writing the form markup: I'm adding the expense description field, then the amount and payer fields side by side, and a split fieldset with a chip container and a hint line.

Still writing the form markup: I'm adding the split-error message and the expense-level error, then the submit button, and I'm planning to clear the error messages whenever the inputs or checkboxes change.

Wrapping up the event listeners so input and change both clear the error messages. I'm also setting the color scheme to light only, and checking the hover state on the primary button. For the remove links I'm styling them as harbour-coloured underlined text with a 44px minimum height.

