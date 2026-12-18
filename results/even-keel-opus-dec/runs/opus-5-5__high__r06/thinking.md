I need to build a complete HTML file, so I'll plan the requirements before writing. People need trimmed, case-insensitive unique names with inline errors, and expenses need validation for amount and payer, with checkboxes for splits that default to all checked. Splits use integer cents, with leftover cents going to the selected people in the order they were added to the trip.

I'm settling the remaining rules for the expense list: errors stay inline and the input is kept, balances carry signed cent values, and settle-up should need at most one fewer transfer than there are people with a nonzero balance. For money I'll use the en-CA CAD formatter, then I'm picking the type: a steady serif for headings and a sans with tabular figures for the body, in a warm paper and navy palette.

I'm checking the colour pairings now, starting with the signal red against white. Working through the luminance of #C2462B gives a contrast ratio of roughly 4.9, which is enough for body text.

I'm checking the contrast of the signal red on white and the paper background, and it passes as body text. Since owing money is ordinary here, I don't want negative balances to look alarming, so I'm leaning toward neutral Harbour tones for both directions, maybe with a centred bar against a zero line, like an even keel, with amounts owed on one side and owing on the other.

I'm working out the visual details now: signal red for the primary button and focus rings, with errors in a darker shade of it. The layout sits the header with a wordmark above two columns on desktop, people and the add-expense form on the left, balances, settle-up and the expense list on the right, stacking on mobile. I'm also considering a small summary strip showing the trip total, number of people and number of expenses.

I'm weighing whether to let people be removed after the fact, since a typo in a name is otherwise stuck. A removal button that only appears for people not tied to any expense would avoid complications. I'm also wondering whether putting button text inside the person row would change its text content in a way that might confuse checks on the name.

I'm keeping the person's name in its own span, so the text check stays clean even with a remove button in the list item. The balance entries will carry the person's name along with their signed cents value.

I'm now settling how the payer and split defaults behave: the payer selection defaults to the first person and survives re-renders, and every split checkbox starts checked, including for newly added people. After an expense is added, I'm clearing the description and amount and resetting the splits to all checked.

I'm working out how to validate the amount field: it should take text with a decimal keypad, accept a leading dollar sign, and reject anything that isn't a positive number with at most two decimal places, including things like "12.345", zero, negatives and letters. I'm still deciding whether commas in grouped numbers like "1,234.50" should be accepted.

I'm settling how the amount gets parsed: strip a leading dollar sign, drop commas only when they fit a proper thousands-grouping pattern, then check the result against a simple decimal pattern. The number gets converted to integer cents and capped at $10,000,000 so it can't overflow, with a message if it goes over.

I'm working out the error message for an expense when there are no people yet, so the form can show a clear inline message instead of quietly failing. I still need to settle whether to disable the form or keep it enabled with that message, and how the single error region should show and hide.

I'm settling how expenses validate: a description is required and trimmed, the amount must parse to a valid positive cent value, the payer has to exist, and at least one person must be in the split. I'll show the first problem as one inline message and move focus to that field, keeping the input as typed. I'm also thinking about capping the description at around 80 characters, and I'm sketching the data shape for people and expenses, with each expense holding its cents, payer and split ids.

I'm working out how to split the shares: each expense divides into integer cents among the selected people in trip order, with the leftover cents going to the first few of them. Then balances are just paid minus share per person, and for settle-up I'll greedily match the largest debtor with the largest creditor, which should never need more than one fewer transfer than the number of people with a nonzero balance.

I'm deciding how expense deletion should work: an inline status line announces the removal with an Undo button, and focus moves to the next expense's delete control or the list heading afterward. For removing people, I'm only allowing it when they aren't attached to any expense, with a remove button labelled with their name.

I'm settling how the balance bars look: each person gets a bar from a centre line, scaled to the largest absolute balance, with owed amounts extending one way in the harbour tone and owing amounts the other way in a muted shade. The words carry the meaning, so the bars can stay decorative.

I'm picking a calm teal-grey for the owing bars instead of a warning tint, so both directions stay neutral, and the bars will be hidden from screen readers since the words carry the meaning. For the header I'm planning a small waterline mark next to the wordmark, with the tagline about fair splits and few transfers. I'm also sketching a summary strip for the trip total and the counts of people and expenses, plus the font pairing with a serif for headings.

I'm laying out the font links and a paper-toned body, with a navy header that gets a thin signal stripe along its bottom edge like a hull's boot line. The main container caps at 1120px, and I'm about to set up the grid that switches to two columns at wider widths.

I'm laying out the card styling and section headings next, with small step numbers on each block. For the split controls I'm planning checkbox chips with the native checkbox kept visible, plus "Everyone" and "Clear" quick buttons, all wrapped in a fieldset legended "Split between".

I'm setting the amount input up with a dollar prefix and a CAD suffix, labelled "Amount (CAD)". For each expense row I'll show the description in bold with the amount right-aligned, then a line naming the payer and everyone it's split between. The per-person share will read as a single figure when the split is even, or as a range when leftover cents make it uneven.

I'm writing out the empty-state copy for each section: a prompt to add people, a note that expenses need people first, a nudge to log the first shared cost, and balance and settle-up messages for the cases where everyone is even or there's nothing yet.

I'm settling on a light "Mark as paid" style feature for settle-up, but I'm deciding against it to keep scope tight, since recording a payment as an expense would change the balances and add risk. I'll also skip a copy summary, and I'm leaning toward a simple focus ring for the header.

Next I'm checking the contrast numbers for the error text and muted copy, then the owing bars get a soft slate tone for decoration only. After that I'm starting the JavaScript setup with the storage key and the currency formatter.

Still writing the JavaScript...

Still writing the JavaScript...

I'm settling how a duplicate or invalid person name gets reported: an empty name or one over 40 characters gets its own inline message, and a duplicate, compared case-insensitively, names the existing person. On a successful add I'll clear the field, keep focus there, and announce it in the status region. I'm also weighing whether to clear a person-form error as soon as the user types, or hold it until the next submit.

I'm writing the balance computation now, starting with a helper that works out each person's net position from what they paid and their share of each expense.

Still writing the balance code...

I'm writing the settle-up routine now: it pairs the people who are owed with the people who owe, sorting each group by amount with trip order as the tie-break.

Still writing settle code...

Still writing the JavaScript...

I'm deciding where the undo notice goes: it'll sit inline in the expenses card above the list, near the focus point, rather than as a floating toast at the end of the tab order. It will stay visible until the next action, with no auto-dismiss timer. Announcements for added people will go through a visually hidden live region.

I'm sketching the header's hull stripe as a strip along its bottom edge, and the logo will be a small SVG mark with a circle, a level line, and a keel shape.

Still writing the CSS...

Still writing the CSS...

I'm checking the contrast on the header text, where the paper tone and the lighter tagline tint both clear the bar against the navy. For the inputs I'm testing a slate border colour against white, which lands just above the 3:1 needed for a non-text boundary.

I'm setting the button colours: a white-on-signal primary, a white-on-harbour secondary, both darkening on hover. For the add-person row I'll let the input flex and keep the button its natural width, so it still fits at 360px. The expense form goes in a two-column grid from 480px up, with the split chips wrapping and small "Everyone" and "No one" buttons in the legend row.

Still writing the balance and settle-up markup, with each balance row showing a name, an amount and a centred bar.

Still writing the markup, with the expense rows showing the amount, the payer, and the split, each with a Remove button.

I'm working out the validation messages for the expense form: a prompt to add people first, a request for a short description, and an amount prompt that asks for a number with up to two decimals.

I'm spelling out the expense validation messages now: a zero or negative amount gets a "more than $0.00" note, and an amount over the cap gets its own limit message. A missing payer or an empty split each get their own prompt. On a successful add I'll clear the description and amount, reset the split to everyone, keep the payer, and return focus to the description field with an announcement.

Still writing the CSS...

Still writing the HTML markup...

Still writing the HTML markup...

Still writing the HTML markup...

Still writing the HTML markup...

Still writing the HTML markup...

I'm writing the expense form markup now: a description field, an amount field with a dollar prefix, and a payer dropdown sitting beside it.

Still writing the HTML markup...

Now I'm writing the balances markup, with each row showing a name, an amount and a centred bar.

Still writing the balances markup...

I'm laying out the settle-up card as a navy panel at the top of the right column, since it's the answer the user needs most. Each transfer will read as a name, the word "pays," another name, and an amount, with the text colours chosen to stay readable on the navy.

I'm writing the JavaScript setup now, starting with the storage key, a currency formatter, and the element lookups.

Still writing the JavaScript...

I'm writing the loader for saved trip data now: it filters out bad people and expenses, skips any expense whose payer or split no longer matches a person, and reassigns ids so none repeat.

I'm working out the amount parsing next, starting with a function that reads the raw text and returns the value in cents.

Still writing the amount parser...

Still writing the amount parser...

Still writing the balance code...

Still writing the settle-up loop...

Still writing the settle-up loop...

Still writing the people list rendering...

Still writing the people list rendering...

Still writing the expense split checkboxes, each one defaulting to checked and keeping its previous state when people are added or removed.

Still writing the expense list rendering...

Still writing the expense list rendering...

Still writing the expense list rendering, with each row showing the payer, the split, and a per-person share in cents-correct form.

I'm making removing an expense undoable: the deleted item gets stashed with its position, and the notice names what was removed. After the list re-renders, focus moves to the Undo button and stays there, since repeated Enter presses on a Remove button would delete several expenses by accident. The notice sits above the list, and the Undo button is tied to it with aria-describedby so screen readers announce it.

Still writing the balances rendering, with the scale set from the largest absolute balance.

Still writing the balance rendering, with each row showing the name, whether the person is owed or owes, a centred bar, and the paid and share totals.

Still writing the balance bar CSS and the split and stats helpers...

Still writing the error helpers, with each one setting the message, flagging the field as invalid and moving focus to it.

Still writing the CSS for the error states and the visually hidden helper...

Still writing the CSS for the masthead and the focus styles.

Still writing the masthead CSS, with the brand wordmark and tagline set in a serif heading and the stats laid out as a flex row of labels and values.

Still writing the CSS for the trip layout, with the input column sticky beside the results on wider screens.

Still writing the CSS for the input fields and cards, with the inputs set to full width at a 46px minimum height.

Still writing the CSS for the input fields and buttons, with the selects using a custom arrow and the money input carrying a dollar prefix.

Still writing the CSS for the buttons, people chips, and their avatars and remove controls...

Still writing the CSS for the chip remove controls, the empty-state boxes, and the inline form error styling.

Still writing the CSS for the split header, with the legend floated left and the Everyone and Clear tools floated right.

Still writing the CSS for the split options, with each checkbox chip getting a pill border and a highlighted background once it's checked.

Still writing the CSS for the text buttons, the split hint, and the responsive field rows.

Still writing the CSS for the settle-up card, with the transfers laid out as a two-column grid inside a navy panel and the names and amounts styled for contrast.

Still writing the CSS for the balances list, with each row getting padding and a bottom border.

Still writing the CSS for the balances list and the expense rows, with the expense description set to a bold line and the amounts aligned in a column.

Still writing the CSS for the expense rows, with the amount aligned right and the meta line and Remove button laid out in a second row below the description.

I'm planning the footer with a "Start a new trip" button that asks for confirmation before clearing anything. Then I'll set the transition on the balance bars and respect reduced-motion preferences. For the headings, the input cards get numbered steps 1 to 3, and the right column keeps settle up, balances, and the expense list in that order.

Still writing the JavaScript helpers, starting with the element lookup function.

Still writing the helper functions and the expense form submit handler, where an empty people list stops the expense and focuses the person field.

Still writing the expense submit handler, checking the description, amount, payer and split before saving.

Still writing the submit handler, checking the person name for length and duplicates before saving.

Still writing the split hint logic, working out how the per-person amount is shown from the selected count and the entered amount.

Still writing the settle-up rendering, with each transfer showing who pays whom and the amount in cents-correct form.

Still writing the settle-up copy, with the transfer count and a fixed note about owing mid-trip being normal.

Now I'm checking the empty-state copy for the expenses list and the count badge in the heading, and then turning to how the stats row in the header should hold up at 360px wide.

Still working through the layout CSS, and I'm checking whether the stats row and long text need wrapping or overflow handling at narrow widths.

Still writing the SVG logo markup for the masthead, with the outer ring drawn as a faint circle.

Still writing the SVG mark, with the hull and the mast line.

Still writing the SVG mark, with a two-tone hull and a mast inside the outer ring.

Still writing the favicon and the select arrow, using an inline SVG data URI for the dropdown chevron.

Still writing the CSS for the expense rows, with the description and amount on the first line, the payer and split details below, and the Remove button anchored to the bottom right.

Still writing the apostrophe handling in the JavaScript strings, keeping the quotes typographic so nothing needs escaping.

