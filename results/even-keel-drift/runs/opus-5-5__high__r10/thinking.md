I'm planning out a single HTML file and going through the people requirements: names must be trimmed, non-empty, and unique regardless of case, with an inline error shown while invalid. I'm also weighing whether people should be removable, leaning toward allowing removal only when they have no expenses.

I'm considering removal only for people who aren't part of any expense, so the remove button stays hidden otherwise. I'm also planning expense validation: description required, amount above zero with at most two decimals, and splits kept as integer cents, with the remainder going to the first selected people in trip order.

I'm settling the amount parsing: I'll keep the field as plain text so the typed value is preserved, strip any "$", commas, and spaces, and accept at most two decimal places. Anything with three or more decimals gets a specific error, and a zero or negative amount is rejected as not greater than $0.

I'm laying out the amount checks in order: empty input gets a prompt to enter an amount, a leading minus is rejected as not more than $0, and three or more decimals get the decimal-places error. Anything else that isn't a plain number gets a general "enter it like 42.50" message, and a value that works out to zero cents is also rejected as not more than $0. I'm still weighing whether to cap the maximum amount, leaning toward skipping it since the precision is fine.

I'm going through how validation errors get shown and cleared: the error element is kept hidden and only gets its test id and text when a message applies, then hidden again. I'm also deciding when to clear errors, either on a successful submit or as the user types.

I'm making the payer dropdown default to a placeholder, and I'll check whether tests would rely on a preselected payer. For the split, I'm keeping existing checkboxes as they are, checking any new person by default, and resetting to everyone checked after a successful add while leaving the payer selection alone.

I'm weighing whether to default the payer to the first person rather than a placeholder, since a forced choice could trip tests that assume a default. On the split, I'm requiring at least one selected person, and I'm considering whether an expense with no people should disable the form or just show an error on submit, leaning toward keeping the inputs enabled and reporting the error.

I'm deciding to include a remove-person action that's only allowed when nobody is referenced by an expense, labeled with each person's name for accessibility. I'm also considering a "Clear trip" reset in the footer that asks for confirmation, and leaning toward keeping the scope tight by skipping an editable trip name.

I'm settling how expense shares get stored: I'll compute each person's share when the expense is added and save it with the name and cents, so the remainder handling stays stable. On load, I'll wrap the read in a try/catch and validate the data before using it, then work out balances by comparing what each person paid against their share, sorted in trip order.

I'm working out the contrast for the signal red-orange against white, so I can tell whether it works as a primary button colour. I'm keeping it off the negative balances, since owing is a normal state and shouldn't read as an alarm.

I'm checking the contrast of the signal red-orange against white, working through the luminance of each colour channel. It comes out near 5:1, which clears the AA threshold for text, so white labels on that primary button should read fine.

I'm working through the palette now, with a deep harbour blue for structure and text, and a warm off-white background with white and near-white surfaces. I'm also checking the muted grey text against that background so it stays readable.

I'm checking the contrast of the muted grey text against the warm off-white background, and it comes out near 5.7:1, so that reads comfortably. I'm also considering a teal tone for the "owed" balances, with the harbour blue as the main structural colour.

I'm settling on a softer clay tone for the "owes" side and a slate blue for "owed," since two hues make the bars easier to read. The balance text still carries the meaning, so colour isn't the only cue. I'm also starting to choose a display typeface.

I'm settling on Fraunces for headings, since its warmth and a bit of character suit a trip tool without feeling gimmicky. For body and UI text I'm leaning toward Public Sans, a neutral and trustworthy face, and I'll check that its numerals are tabular so the amounts line up.

I'm picking the type pairing now: Fraunces for headings and the larger amounts, with Public Sans for the interface text, and I'm checking that the numerals line up. Next I'm sketching the header, a wordmark with a small level-line mark and a short tagline, before laying out the two-column main grid.

I'm laying out the main grid with the people and expense inputs in a left column and the balances, settle-up and expense list on the right, then collapsing to one column on mobile in the same logical order. I'm also adding a summary strip above the results showing the trip total, expense count and people count, and planning settle-up rows as "Ana pays Ben $12.50" for each transfer.

I'm settling the expense list layout now: each item shows the description and amount, with a meta line naming who paid and who it was split between, falling back to a count when it covers everyone.

I'm settling the expense list details: each item shows who it was split between, plus a per-share amount that reads as a single figure when equal and a range when uneven. Each row gets a remove button labelled with the expense name, and I'm adding an undo status after deletion with focus moved to a sensible neighbour.

I'm settling the focus behaviour after a delete: the next expense's remove button gets focus, or the heading if the list is now empty. I'm keeping the undo note inline above the list, and I'm leaving out dates since they'd only clutter it. For the balances I'm showing a diverging bar per person scaled to the largest amount, and I'm adding "Everyone" and "No one" toggles to the split fieldset.

I'm styling the checkboxes with the harbour accent colour and turning each person's label into a pill that picks up a tint when checked. I'm also thinking about how the form errors will sit beneath the person field.

I'm deciding how to show validation errors: I'll put a message under each relevant field rather than one block, mark those fields invalid, and move focus to the first one that's wrong. I'm also worried that a single shared error region could trip up tests expecting one form-error element, so I'll keep the messages separate.

I'm making sure only one error message is visible at a time, since two form-error elements would trip up a single-element check. So I'll validate in order, show just the first problem at its field, and clear any other error when a new one appears. I'll also clear a field's error once the user starts editing it.

I'm writing the amount field with a dollar prefix and a CAD suffix, then setting the name and description length limits. For duplicate names I'll show a message that quotes the existing name and suggests a different one. After adding someone I'll clear the field, keep focus there for quick entry, and announce it. After an expense is saved I'll reset the form, return focus to the description, and announce that too.

I'm moving on to rendering: every list gets rebuilt from state on each change, and the payer and split controls only re-render when the people list changes, so the current selections survive. For settle-up, I'll repeatedly pair the biggest debtor with the biggest creditor, transfer the smaller of the two amounts, and re-sort until nothing is left, breaking ties by trip order. I also want a sanity check that the paid and owed totals match, so the balances sum to zero.

I'm going over the money formatting with Intl in en-CA, so the CAD amounts render as dollars with commas. I'm also planning to build the DOM through a small helper rather than innerHTML, to keep the names safe from injection, and I'm working out the visual styling for the cards, background and header wordmark.

I'm picking the section headings and the visual details now: a hull-on-a-line mark and a thin horizon rule in the header, numbered section titles in Fraunces, and small letter-spaced eyebrows in a signal colour that I'll check still meets contrast on the white cards.

I'm picking the primary button colour now: Harbour for the main actions, with Signal kept for highlights like focus rings, eyebrows, the settle-up arrows and the total. I'm checking that a Signal focus outline still reads clearly against the light background.

I'm checking contrast for the dark balances card: white text and the muted grey both clear the bar on the harbour background, but Signal would only reach about 2.4:1 there, so I'm switching to a light peach focus ring for any interactive elements inside that card.

I'm settling the layout: a dark harbour panel on the right for balances with the trip total at the top, and a light card below for the settle-up transfers, with the expenses list in its own light card. For the balance bars, I'm using a soft sea blue for amounts owed and a warm peach for amounts owed by someone, both readable against the navy.

I'm working out the balance bars now: a diverging track with a centre line, positive amounts filling right and negative ones filling left, with a small dot when someone is even. Each row puts the name and amount on top and the bar full width below, so it holds up at narrow widths. I'm also settling the balance wording for owed, owing and even, with a small line showing paid and share totals.

I'm working out the settle-up rows and the expenses list now: each transfer reads as "Ana pays Ben" with the amount, and the expense cards show who paid, who shares, and the per-person amount, with a Remove button.

I'm making the remove buttons icon-only with an aria-label, so each person's list item text stays just their name and the test text matches exactly.

I'm putting the person test ID on the list item, with the remove button holding only an icon so the text stays just the name. I'm building the elements through the DOM with no stray whitespace, and using a CSS pseudo-element for the initials avatar so it doesn't change the text content. The balance rows will carry their own test ID with the amount in a data attribute.

I'm making sure the remove buttons only appear for people who aren't part of any expense, with an aria-label naming the person, and a hint under the list explaining when removal becomes available. The split checkboxes go in their own container with a test ID, and the payer dropdown keeps its selection when someone new is added, with the new person's box checked by default.

I'm settling the header and footer copy, then the empty states: no people yet, and an expense form with nobody to split between. I'm still undecided on whether the payer dropdown should be disabled in that case.

I'm deciding the empty states: if there are no people, the payer select stays in place but empty and disabled, and submitting shows an error asking for someone to be added first, with focus moved to the name field. Balances will show every person at zero whenever people exist, with a note if nothing has been logged yet. I'm also planning to remember the last removed expense and its position so it can be restored with an undo note in the expenses card.

I'm deciding how the undo note and its restore work: the removed expense gets reinserted at its old position, and the note clears once another expense is added or undone. I'm also making sure the live region announces changes and that the layout switches to two columns at 900px, with the amount and payer side by side from 480px up. Keyboard submission and testids on the buttons are next, and I still need to check how the description validation is handled.

Now I'm working out the validation messages for the expense form: a missing description, the various amount errors, and a missing split. I'm also settling the order the checks run in, and planning the expense IDs and the state shape.

I'm settling the data model: the expense split is stored in trip order, each share is computed from the cents with any remainder spread across the first people, and the trip total and per-person paid and share figures follow from that. I'm also adding validation on load so that a malformed saved state gets dropped instead of breaking the page.

Still writing the stylesheet variables...

Still writing the stylesheet variables...

Still writing the stylesheet variables...

Still writing the logo SVG...

Still writing the page layout markup...

Now I'm laying out the masthead and the section headings, keeping them plain rather than leaning on nautical wording.

Still writing the JavaScript for loading and saving the trip state...

Still writing the load-and-sanitize logic for the saved state...

Still writing the error-handling helpers for each form field...

Still writing the error-handling helpers, clearing old messages and showing new ones with focus moved to the field.

I'm weighing whether to announce error messages through the live region as well as moving focus to the field. Focus plus aria-describedby should cover most cases, but if the field is already focused, refocusing won't re-announce, so I'm leaning toward a polite announcement only in that situation.

Still writing the person-form submit handler, checking for an empty name and then for a duplicate that ignores case.

I'm weighing whether to collapse repeated spaces in names, since the spec only asks for trimming, and I'm wondering whether a test might expect the exact typed value.

Still writing the expense split state, keeping a set of excluded people so newly added people default to checked.

Still working out how the people and payer selections get read, deciding to take values straight from the form controls on submit and keep the stored variables in sync through change events.

Next I'm writing the expense submit handler: if there are no people yet, it shows an error pointing to the name field, otherwise it checks the description, then the amount, then reads the payer from the dropdown and rejects it if that person isn't on the trip.

Now I'm settling how the expense submit handler checks things in order, then reads the split from the checkboxes and saves the expense. If nothing is checked, it shows an error with focus on the first checkbox, and on success it resets the form and moves focus back to the description field.

Still writing the amount parser, stripping a leading dollar sign and commas before checking for empty, negative, and too-precise values.

Still writing the amount parser's checks for the decimal places and the size limit.

I'm checking the comma handling next: commas only count as thousands separators when they come in proper groups of three, so a European-style "12,50" gets rejected rather than read as $1,250. I'm also noting that "1e3" is invalid, ".5" is accepted as 50 cents, and "5." as 500 cents. Now I'm starting on the expense removal function, looking up the expense by its id.

I'm writing the expense removal handler, which finds the expense by id, takes it out of the list, and remembers it with its old index for undo. After re-rendering, I'm moving focus to the delete button at the same spot in the displayed list, or falling back to the undo button if the list is empty. I'm also starting to think through what undo should do if the payer or someone in the split has since been removed.

Still working out the remove-person and reset-trip handlers: removing a person clears any pending undo that refers to them, and resetting the trip clears the form state and returns focus to the name field. Next I'm turning to the render functions for the people list and the form's people checkboxes.

Still writing the rendering for the form's people controls, rebuilding them only when the people list changes so focus isn't disturbed. Next I'm working out the balance computation, starting each person's paid and share totals at zero and adding each expense to its payer.

Still writing the share calculation and the settle-up logic.

Still writing the settle-up logic, matching the largest creditor against the largest debtor and recording each payment until the balances clear.

Still writing the expense row markup, showing the payer, who the cost was split between, and each person's share.

Still writing the balance rows, each showing the person's name with their status and amount.

Now I'm working out the balance rows: each one shows the person's name followed by "is owed" with the amount, or "is even" when the balance is zero, with a bar and their paid and share totals underneath.

Still writing the settle-up transfer rows, each showing who pays whom along with the amount, plus a "Copy as text" button for sharing the summary.

Still writing the settle-up copy button, building a plain-text summary to paste into a group chat, and I'm adding a fallback for when the clipboard isn't available.

Still writing the masthead styles, with a harbour-coloured bottom border and a short Signal bar marking the waterline.

Still writing the layout and card styles, with the grid switching to two columns on wider screens and each card getting a soft paper background and shadow.

Still writing the form and input styles, with the labels, hints, and text fields sized for easy tapping.

Still writing the input and select styles, with hover borders in harbour and a red-tinted ring when a field is marked invalid.

Still writing the focus styles, weighing whether the focus ring should be Signal or Harbour so it stays clearly separate from the invalid-field styling.

Still writing the button styles, with the inline name row wrapping so the input takes the remaining width and the add button sits beside it.

Still writing the button styles, now with the quiet and text button variants and the full-width add button on mobile.

Still writing the person chip styles, with the initial circle and the name wrapping when it runs long.

Still writing the remove-person button and avatar styles, settling on a 32px touch target and a rotating palette of colours that keep white text readable.

Still writing the split pill styles, with each checkbox label as a bordered pill that fills in when checked.

Still writing the split pill styles, with the checked state handled by the label and the native input keeping its own focus ring. Next I'm laying out the fieldset and placing the All and None buttons in a row beneath the legend.

Still writing the split preview, adding a live line that shows how the amount divides across the selected people, like "3 ways · $20.00 each", with a fallback to "Split 3 ways" when the amount isn't valid.

Still writing the panel and transfer styles, with a dark harbour panel, balance bars in two contrasting tints, and settle-up rows laid out in a grid.

Still writing the styles for the expense rows and the undo notice, then adding the field error message with its warning mark.

Still writing the styles for the footer, the mobile layout check, and the expense item wrapping.

Next I'm adding the font links for Fraunces and Public Sans, with preconnect hints for Google Fonts.

Still writing the HTML body, starting with the masthead and the people card, including the name input for adding trip members.

Still writing the expense form markup, adding the description field with its error line beneath it.

Still writing the expense form markup, with the amount field and the payer dropdown sitting side by side, and now the split fieldset.

Still writing the expense form's split controls, with the "Everyone" and "Clear" buttons beside a preview line and the split list that fills in from the people added above.

Still writing the expense form's closing markup, with the split list, error line, and submit button wrapping up the form.

Still writing the JavaScript, starting with the element references and the map of error boxes for each form field.

Still writing the JavaScript, now setting up the color swatches for each person's avatar.

Still writing the JavaScript helpers, picking a colour swatch for each person's avatar from a fixed palette and deriving the initial letter from their name.

Still writing the people list rendering, deciding whether each row's remove button is enabled based on whether that person is involved in any expense.

Still writing the person row markup, attaching each name with its avatar colour and initial, and adding a remove button only for people who aren't part of any expense.

Still writing the people-sync logic, now deciding to rebuild the expense form's payer and split options whenever the people list changes, while remembering which split boxes were already unchecked.

Still writing the split checkboxes, each a labelled chip that starts checked unless the person was unticked before, and then I'm working out the live preview line that shows the per-person share.

Still writing the preview logic, now covering the case where nothing is selected, the case with a valid amount split evenly with any remainder handled, and the single-person case.

Still writing the JavaScript helpers for the balances, working out how the totals and per-person amounts get computed and rendered.

Still writing the balance rows, with each person's net amount shown as owed or owing and a bar sized against the largest balance.

Next I'm working out the settle-up section, where a non-empty expense list shows the fewest payments needed to even everyone out, and an empty one shows a prompt to log an expense first.

Still writing the transfer rows, with each one showing who pays whom and the amount, and I'm weighing whether to use a small arrow between the names or plain wording.

Still writing the expense list rendering, where the transfer rows end with a copy button that puts the settle-up summary on the clipboard and briefly shows "Copied". I'm also setting up a fallback copy path for browsers that don't support the clipboard API.

Still writing the expense list items, with the description and amount on the top line and the payer and split details beneath, plus a remove button labelled with the expense name.

Still writing the JavaScript, now wiring up the input handlers that clear each field's error as the user types in the name, description, and amount boxes.

Still writing the JavaScript, now wiring the error clearing so each field's message drops as the user types, and deciding that a successful person or expense add clears every error box at once.

Still writing the join helper, using a list formatter when the browser supports it and a plain comma join otherwise.

Still writing the panel layout, with a trip total at the top and the balance list beneath an introductory line.

Next I'm settling the visual details for the balance panel: a harbour-coloured background, owed and owing bars in two contrasting tints, and a thin centre line marking even. I'm also adding a small key above the bars so the two colours are clearly labelled.

Still writing the CSS, setting the panel text and muted colours and making sure long names wrap so nothing forces horizontal scrolling.

I'm settling the colour roles now: the settle-up card gets a Signal top stripe as the flag for the next action, and the transfer arrows take the same Signal colour, with the word "pays" shown in the row as well.

I'm weighing how to show the arrow between the two names in the transfer rows, leaning toward a Signal-coloured arrow with the word "pays" kept in the row for clarity.

Still writing the JavaScript, now laying out the render function that brings the balances and the settle-up section up to date together.

Still writing the JavaScript, now handling the remove-person button so it only appears for people not tied to any expense, and clearing the last-removed reference if that person goes.

Still writing the SVG logo, sketching the hull shape and the waterline across the middle of the square.

Still writing the CSS, now settling the colour variables and the dark balance panel's bars, keel line, and legend.

Still writing the CSS, setting the color variables for the harbour palette, the signal accents, and the panel text and muted tones.

Still writing the expense list styles, with each item laid out as a grid so the description sits on the left and the amount on the right.

Still writing the expense item styles, laying out the description and amount on the top row and the meta details with a remove button beneath.

Still writing the JavaScript, now checking the split checkboxes so the preview reads only the people who are ticked.

