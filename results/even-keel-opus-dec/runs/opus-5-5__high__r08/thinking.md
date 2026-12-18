I'm putting together a complete, polished HTML file and want to plan it efficiently. I'm setting out the people rules (adding, trimming, non-empty, case-insensitive uniqueness, with an inline error) and the expense rules (required description, positive amount with at most two decimals, a payer, and at least one selected person, split equally in integer cents with leftovers going to selected people in trip order), plus newest-first listing and removal.

I'm going over the remaining requirements: balances stored as signed cents, settle-up keeping transfers to at most n-1 using greedy matching, money shown as CAD in en-CA format with a leading minus for negatives, persistence in localStorage, empty states, a 360px layout, and accessibility. I'm also settling the visual direction, where owing reads as normal rather than alarming, so negatives stay neutral and the balance bars pivot around a centre line.

I'm weighing the font pairing now: Fraunces for headings and Public Sans for body text, since Public Sans handles tabular numbers well for the money figures.

I'm checking the colour contrast for the Signal red on the cream background, which comes out around 4.4:1 and falls short for small text. I'll either keep that red on white cards or darken it for text.

I'm checking the contrast for the darker signal red, which comes out around 5.6:1 on the cream background, so it works for text. For the muted grey-blue body text I get roughly 5.7 to 6.4:1, which also clears the bar comfortably.

I'm settling on the colours: a muted teal for the "owed" side and a warm brass for the "owes" side, so neither reads as alarming. I'm keeping the Signal red as an accent for brand marks and transfer arrows rather than for negative balances.

I'm weighing the label wording for balances: "Gets back" for people who are owed money and a plain "Owes" for those who owe, with the bars tinted in calm Harbour and teal rather than red. My last thought was trying out "Owes" against "Puts in" and settling on the calmer, more specific phrasing.

I'm settling the layout now: a "Even Keel" wordmark with a small waterline mark in the header, a summary strip of total spend, people, and expense counts, then forms on the left and balances, settle-up, and the expense list on the right at desktop width, stacking into one column on mobile.

I'm keeping the people list simple, with each name shown as a chip that can carry a small initial avatar. I'm also adding a quiet "Start over" button in the footer, guarded by a confirm prompt, since that's useful without adding much risk.

I'm settling how each person appears: a name-only chip with the initial drawn by CSS, so the text stays just the name. For balances, I'm planning a row per person carrying signed cents in a data attribute, with their name, a bar, a label, and a small line showing what they paid and their share.

I'm settling how the payer dropdown behaves: it should default to the first person and keep whoever was picked last, re-rendering while preserving that choice when the people list changes. For the split checkboxes, everyone starts checked, including anyone newly added, and existing check states survive re-renders. After a successful expense, I'll clear the description and amount and reset everyone to checked while keeping the payer, and I'm also adding small "select all" and "select none" buttons.

I'm settling the controls around the split checkboxes: "Everyone" and "Clear" buttons sit outside the checkbox container so it holds only one checkbox per person. For the amount, I'm using a text field with a decimal keypad, so I can parse the input strictly and reject anything that isn't a plain money value.

I'm working out the amount parsing: stripping a leading dollar sign and commas, then accepting only digits with an optional decimal point and at most two places after it. Converting to integer cents and requiring a positive value, with a cap on the whole-dollar length to keep the number from growing too large.

I'm deciding how to parse the amount: trimming the input, stripping a leading dollar sign, and accepting commas only as proper thousands separators before checking the decimal places.

I'm working out how to show validation errors: an inline message tied to each field, rendered only while it applies so the error element appears and disappears with the problem. I'm leaning toward toggling the hidden attribute and setting the test hook only when a message is showing.

I'm checking how errors behave across the two forms, since Playwright's strict mode would break if two inline messages were visible at once. My plan is to clear every inline error whenever either form is submitted, so only one message can be showing at a time.

I'm making sure only one inline error can show at a time: every submit clears the old messages, and the expense form reports just the first problem and focuses that field. I'm leaving the typed values alone on failure, capping names at 40 characters, and covering the no-people and no-split cases with their own messages.

I'm deciding how the split works: the selected people, in trip order, share the cents equally, and any remainder goes one cent each to the first few. I'll store each expense's payer, split names, and cents, and compute shares when rendering. For settling up, I'm netting balances and pairing the largest creditors with the largest debtors greedily, which keeps the transfer count to at most one fewer than the number of people.

I'm setting up the expense list newest first, with each entry showing the description, amount, payer, and who it was split between. For the per-person share, I'm showing an even amount when the cents divide cleanly and otherwise showing the two uneven amounts. Each delete button gets an accessible label naming its expense, and after a removal the focus moves to the next entry.

I'm setting the localStorage key to "even-keel:v1" and wrapping reads and writes in a try/catch, then building a currency formatter for the amounts.

I'm setting the balance bars to scale against the largest absolute balance, with a centered zero line and fill extending right for positive and left for negative. I'm going to label each person's balance on the right, and on mobile I'll stack the name and label above the bar.

I'm choosing the colours now: a teal for amounts owed to someone and a brass tone for amounts owed, with Signal red on the primary button and the focus ring.

I'm picking the palette now: a deep navy for the header band with cream text, a warm red for the primary button and focus ring, a sea teal for amounts owed to someone, and a muted brass for amounts owed. The contrast ratios on the text work out comfortably above the AA threshold, so I'll keep the palette to those few colours.

I'm checking the contrast ratios for the muted text on the navy band, which works out to roughly 6.8, comfortably above the threshold. Next I'm sorting out the font loading, and I'm wondering whether Fraunces turns on its wonky alternates by default at large optical sizes.

I'm finishing the card styling: white panels with a thin warm border and rounded corners, and the section headings set in Fraunces with a small numbered label like "1 · Who's on the trip." Since the font request doesn't ask for the WONK axis, I'm leaving the alternates off, and I'm relying on Public Sans for tabular figures in the amounts.

I'm laying out the page grid next: a 1120px container, with the people and add-expense cards on the left and balances, settle-up, and the expense list on the right, stacking in that order on mobile. For the inputs I'm planning full-width fields at 44px tall with a slightly darker border for contrast.

I'm checking that the input labels sit above the fields in bold Harbour navy, and I'm keeping the amount field's "$" prefix and "CAD" suffix positioned inside the input. For the split choices, I'm going with checkbox chips that keep the native checkbox visible and use the navy accent colour.

I'm laying out the expense row next: description on the left in bold sans, a meta line naming who paid and who it's split between, the amount on the right, and a small "Remove" ghost button that the tests can target.

I'm working out the empty states next: if there are people but no expenses, each person still gets a balance row at even, and settle-up and the expense list each get their own short message for the no-data and all-even cases.

I'm adding the header stats that update live, then showing each person's paid amount and share on their balance row. For narrow screens I'm making sure long names and descriptions wrap so nothing pushes the page sideways at 360px. The undo toast will sit fixed at the bottom with a light coral Undo button, since the darker Signal red wouldn't have enough contrast on the navy background.

Next I'm settling the focus ring: a Signal outline with a 2px offset, plus a white inner ring so it stays visible on the navy, and the toast gets its own lighter outline colour. I'm also defining the persistence layer, with people as plain names and each expense storing its description, cents, payer, split list and timestamp, and I'm working out a helper that computes each person's share of an expense by filtering the trip's people in order.

I'm settling the logic now: settle-up pairs the largest creditors with the largest debtors, and I'm planning render functions for people, payers, splits, expenses, balances, settle-up, and stats, with a single render pass after each change. The payer dropdown will keep its current choice if that person still exists, and the split checkboxes will keep their checked state across re-renders, with newly added people starting checked.

I'm defining the people and expense handlers, with form submits that validate in order and focus the first problem field. On a successful add I'll reset the inputs and announce what was logged through the live region.

I'm wiring up the error messages next: each field gets its own hidden error paragraph that gets filled and revealed when validation fails, with the input linked to it through aria-describedby. I'm also capping the description at 80 characters and keeping the typed values in place after an error so the user doesn't lose their work.

I'm deciding on the error handling: each error message will carry a role of alert so screen readers pick it up when it appears, and I'm sending focus to the invalid field. For the delete flow, I'm removing the expense, saving, re-rendering, and showing an undo toast, then moving focus to the next expense's delete button or the Expenses heading. Undo will put the expense back at its original position.

Still writing the header logo SVG...

Still working on the header wordmark; I'm keeping the hull and keel shapes minimal with the waterline as the base.

I'm writing the CSS custom properties now, defining the harbour, signal, sea, brass, and sail colour palettes along with their soft and light variants.

I'm checking the colour contrast for the muted text and the error messages on the white cards, and both come out well above the readable threshold. Next I'm styling the header as a navy bar with a thin Signal rule along its bottom edge.

I'm writing the HTML structure next: a masthead with the logo, tagline, and live trip stats, followed by the main layout with the people and expense cards.

I'm laying out the main section now: the people and add-expense forms in the left column, and balances, settle-up, and the expense list on the right. The people list and expense list will start empty, and the page closes with a footer holding the save note and a Start over button, plus a toast that sits above everything for undo.

I'm making the settle-up card a dark navy panel so it stands out as the answer, with cream text and transfer amounts. I'm also making sure no interactive elements sit inside it.

I'm sketching the expense list next: each item shows the description, who paid and who it's split between, and the amount, with the expense list's own items getting a structure the tests can target.

Still writing the expense list markup...

Now I'm working out the split fieldset: a legend for "Split between" with the Everyone and Clear buttons arranged beside it, and I'm checking how the legend's styling might get in the way of a flex layout.

I'm weighing where the split tools should go, so I'll keep the legend as a plain label and put the "Select everyone" and "Clear" text buttons on a row just below it. The split options will be small chips, each a checkbox inside a label, wrapping in a flex layout.

I'm adding a live preview under the split checkboxes that shows each person's share as the amount and selections change, with the even case or the cent-level split for uneven amounts. I'm leaving it as a plain paragraph rather than a live region, and showing nothing when the amount isn't valid yet. For the balance rows, I'm marking each person with their name, a signed figure in words, a proportional bar, and a detail line showing what they paid and their share.

I'm working out the balance bars: each one centers on a line, with the fill extending right for amounts owed to someone and left for amounts they owe, scaled to the largest balance. Then I'm moving on to the settle-up card, a dark panel listing each transfer as "pays" with the amount on the right, and checking that the muted text there still reads clearly against the navy.

I'm finishing the styling notes: the eyebrows will be small uppercase labels in the signal colour, the footer gets a save note with a ghost Start over button, and the undo toast sits fixed at the bottom, hidden until needed. I'm also making sure the layout stacks to a single column below 900px and that long names wrap so nothing overflows horizontally.

Now I'm writing the JavaScript, starting with the storage key, the currency formatter, and a helper that joins names into a readable list.

Now I'm writing the JavaScript load function: parsing the saved trip, keeping only valid people names and dropping duplicates regardless of case, then filtering out expenses that have a bad amount, a missing payer, or an empty split.

Next I'm wiring up the load step: I'm collapsing extra spaces inside names and comparing them case-insensitively, so "ana" and "Ana" count as the same person.

Still writing the shares helper...

Still writing the balance and settle-up logic...

Still writing the settle-up algorithm...

Still writing the amount parser...

Still writing the amount parser: I'm handling the dollar sign, rejecting negatives, and checking comma-grouped numbers before splitting off the cents.

Still writing the amount parser: I'm capping the whole-dollar part at nine digits and making sure the total comes out above zero.

Still writing the amount parser: I'm checking the decimal places and rejecting anything with more than two, then capping the whole-dollar part at nine digits before working out the cents.

Now I'm writing the name check, capping names at 40 characters with a plain error if they run longer. Then the description field: trimmed, required, and limited to 80 characters, with a prompt to add something like "Groceries" if it's left empty. Next I'm building out the DOM, starting with the people list, where each name gets an initial and the empty-state and count are updated to match.

Still writing the split checkboxes: they'll get their checked state from the existing inputs, with any new names defaulting to checked, and each one gets its own id.

I'm making the expense list show newest first by reversing the stored order, and tracking each deleted expense with its index so undo can put it back in place. After a delete, focus moves to the delete button at the same position or the one before it, falling back to the expenses heading if the list is empty. The totals use the summed cents, and the live preview under the split shows the shares once the amount is valid and someone is selected.

Still writing the preview text and the announcement helper, with the focus-visible outline styling to follow.

Still writing the CSS: I'm settling the button styles and the focus outline on the chips.

I'm sizing the expense form so the amount and payer sit side by side, collapsing to one column under 400px, and I'm writing the CSS for the button styles and focus outlines.

Still writing the stylesheet: I'm laying out the masthead, the wordmark and brand row, and the page width.

Still writing the stylesheet: I'm sizing the masthead stats as a row of three, and for narrow screens switching them to a two-column grid with the total spanning both columns.

Still writing the stylesheet: I'm laying out the two-column grid for the people and expense panels, collapsing to one column below 880px, and giving each card a paper background with a thin border.

Still writing the stylesheet: I'm setting the card padding, the header row, and the small uppercase eyebrow labels.

Now I'm laying out the form field styles: labels and legends in bold harbour, hints in muted text, and the inputs and selects sized to match.

Still writing the form field styles: the inputs and selects get a white background, a firm border that darkens on hover, and a signal outline when they're invalid.

Still writing the error message styles: a small circled "!" icon, signal-coloured text, and a flex layout so it lines up with the field.

Still writing the stylesheet: I'm hiding error messages until they're needed, then setting the fieldset and legend spacing and laying out the split chips so they wrap with the selected ones highlighted.

Still writing the stylesheet: I'm giving the chip labels overflow wrapping, and I'm going to handle the focus ring so it shows on the chip and not doubled on the checkbox.

Still writing the person chips: each one gets a circular initial badge, a soft harbour background, and wrapping for long names.

Still writing the stylesheet: I'm giving the avatar badges a cycle of four colours, harbour, sea, brass and signal-ink, each with white initials, and I'm styling the empty state as a dashed box with muted text.

Still writing the balances styles: each row is a grid of name, bar and figure, with a detail line beneath it.

Still writing the balance bars: I'm laying each row out with the name and figure on one line, the bar beneath it, and the detail line at the bottom, so the bars line up as a shared axis down the list.

Still writing the balance bars: I'm adding the centre line and the positive and negative fills that grow out from it, and I'm putting a legend above the list showing which side means owing and which means getting back.

Still writing the stylesheet: I'm styling the settle card in harbour with sail-coloured text, then laying out the transfer rows as a two-column grid with the amount on the right.

Still writing the expense row styles: a grid with the description and meta on the left, the amount on the right, and the remove button below it.

Still writing the button styles: a quiet underlined button with a hover state in signal-ink on a soft signal background, which I've checked meets contrast, and I'm keeping the touch target at least 24px.

Still writing the CSS: I'm styling the footer and the Start over button, then the toast that appears at the bottom of the page with its dismiss button.

Still writing the stylesheet: I'm sizing the toast's dismiss button and its focus outline, then checking the toast stays within the viewport so it won't cause overflow. I'm also adding a screen-reader-only helper class and turning off the bar transitions under reduced motion. Next I'm working out the preview text and the "3 people" and "4 expenses · $412.50" counts for the card headers, along with the opening copy for the People step.

I'm now writing the copy for the expense step: the heading, the description and amount fields with their hints, the payer selector, and the split legend with its Everyone and No one tools. I'm also adding the note telling people to add folks in step 1 first, and starting the Balances step's heading and lede.

I'm finishing the copy plan: the balances step gets a short, calm lede about paid minus share, and the settle-up step changes its lede depending on whether there are payments to make or everyone is already even. The expenses list gets a "Newest first" lede, and I'm keeping the step eyebrows as Step 3 and Step 4.

I'm deciding how to label the page sections now: plain numbers 01 through 04 work better than "Step" labels, and the expenses list gets a "Record" eyebrow.

Now I'm writing the JavaScript for error handling: a helper that clears any old messages and invalid flags, and another that shows a new message and moves focus to the offending field.

Still writing the JavaScript: I'm adding a person by trimming and normalising the name, rejecting empty or overlong entries, and checking for a case-insensitive duplicate.

Now I'm writing the JavaScript validation for the expense form: I'm checking that someone has been added first, then reading the description and amount next.

Still writing the JavaScript validation: I'm checking the description isn't empty or too long, then parsing the amount and confirming a payer and at least one person in the split are selected.

Still writing the JavaScript: I'm setting up the payer dropdown so it keeps the previous choice when possible, and I'm building the split checkboxes while preserving which people were already ticked.

Still writing the split checkboxes: each one is a labelled chip keyed to the person's name, defaulting to ticked unless the user had unticked it before.

Still writing the balance list: I'm building each row with its person, the signed amount, and the bar's colour depending on whether they're owed or owing.

Still writing the balance rows: each one shows whether the person is owed or owing, with a bar scaled to the largest balance and a detail line showing what they paid against their share.

I'm checking how the balance figures are shown, with the signed amount kept as the canonical value. Then I'm writing the settle-up transfers and the expense list, where each Remove button is handled through event delegation.

Still writing the preview logic: I'm working out the hint under the amount by checking the selected people and the amount, and when the split is uneven I'm naming who pays the higher share and who pays the lower one.

Still writing the JavaScript: I'm adding a toast that shows a removal message for eight seconds, then hides itself, and I'm wiring up Start over to clear both lists and the form.

Still writing the markup: I'm adding the logo SVG and the page title, and setting the viewport, theme colour and inline favicon.

Still writing the logo: a rounded outlined frame, a light scale-pan shape, and a rust-coloured post and crossbar.

Still writing the logo: I'm adding a thin mast above the hull so the mark reads as a sailboat sitting level on the waterline.

Still writing the logo: I'm adding a thin mast and a small sail above the hull, then the select arrow as an inline SVG background.

Still writing the JavaScript: I'm adding a small `el` helper that builds elements and sets their attributes and text.

Still writing the JavaScript: I'm finishing the small element helper so it sets attributes, text and child nodes in one pass.

I'm working out how the amount field gets described: it's labelled as CAD and linked to a short hint about up to two decimal places. I'm also deciding the expense meta line, showing who paid and who the cost is split between.

Still writing the page: I'm adding the remaining CSS rules and the balance legend, and planning the main heading so it sits inside the wordmark.

I'm now writing the HTML structure for the expense form: each field gets its label, hint and error slot, with the amount described as CAD.

I'm wrapping up the markup with a small footer note saying everything stays saved in this browser on this device. The trip total and the people and expense counts will sit in the masthead, and the max length on the description field will match the check in the script.

