I'm settling on the visual design for this single HTML file: a Harbour blue and Signal red palette on a warm paper off-white, with a darker ink tone for text. I'm also checking that the muted grey reads clearly against the background, and picking a deep teal or green for the positive "owed" colour.

I'm weighing colours for the owed and owing balances, since red would wrongly signal that owing money is a problem. I'm leaning towards harbour slate for what someone owes and a teal for what they're owed, with Signal reserved for the brand mark and the primary button, and I'm checking that Signal white text still clears contrast.

I'm working out the typefaces now: Fraunces for the headings and IBM Plex Sans for the body, with tabular figures so the money columns line up. For the layout I'm planning a header with the wordmark and the trip total, then two columns on desktop (people and adding an expense on the left, balances, settle up and expenses on the right), collapsing to a single stacked order on mobile.

I'm sketching out the app's state: a list of people and expenses saved to local storage, with each expense recording its payer and who shares it. I'm leaving out removing people, since that would complicate the expense links, but I'm adding a "Start a new trip" reset with a two-step inline confirmation rather than a browser confirm dialog.

I'm parsing the amount as text so I can validate it myself, accepting optional commas and decimals up to two places. I'm converting it to cents by splitting on the decimal point to avoid floating-point errors, and rejecting zero or negative values with a clear message.

I'm working through the expense maths now: splitting each cost across the selected people in cents, with any leftover cent going to the first people in trip order. Balances will be each person's payments minus their share, shown as signed whole cents, even when there are no expenses yet. For settling up, I'll greedily pair the largest debtor with the largest creditor, which keeps the number of transfers to at most one fewer than the number of people. I'm also making the error message render only while it's showing, in a persistent live region for screen readers.

I'm working through the expense form's validation: if there are no people yet, I'm keeping the button enabled and showing a message asking for at least one person. Each field will get its own inline error, checked in order from description to amount, payer and split, with focus moving to the first field that's wrong.

I'm deciding how the split checkboxes behave: everyone starts checked, a newly added person is checked by default, and unchecked states survive re-renders. After submitting an expense I'll clear the description and amount, keep the payer selected, reset the split to everyone, and move focus back to the description field. The expense list will show newest first, with each row naming the payer and who it's split between, and a remove button labelled with the expense description.

I'm settling the person list and the balance display: each person as a plain name chip without an initial badge, and each balance row showing the name, a bar around a centre line, and a label for owed, owing, or even. Transfers will read like "Ben pays Ana $12.50", with empty states covered for when there's nothing to show.

I'm settling the empty states and the message wording, then moving on to escaping: I'll build the DOM with createElement and textContent rather than string HTML. Money will be formatted in CAD via Intl, and the header will summarise the trip total and expense count. For the CSS, I'm aiming for no horizontal scroll at 360px, with names and descriptions wrapping safely and inputs at 16px to avoid zoom on iOS.

I'm settling the focus ring as a 3px Signal outline with a small offset, and checking that it stays visible on the paper background. I'm also picking the card and page backgrounds, and I'm considering a harbour header band with the wordmark, with the settle-up panel as the dark hero card.

I'm picking the colours now: a harbour blue for the header and the settle-up panel, with a darker shade behind it. Signal red goes on the focus ring and error text, and I'm using a teal for what someone is owed. I'm also checking that the borders and muted grey text have enough contrast against the card and paper backgrounds.

I'm moving on to the balance bars and the checkbox styling, and I've decided against adding a "select all" helper so the split list keeps one checkbox per person. Now I'm writing the JavaScript, starting with the storage key and the state shape, and I'm planning to validate the loaded data before using it.

I'm working out the settle-up maths: each person's cents are netted, debtors and creditors are sorted largest first, and I pair them off until every balance is zero. Then I'm planning the render functions, and the split checkboxes will keep their unchecked state across re-renders.

I'm settling the error handling: each field gets its own inline error slot linked to its input, cleared once the user edits that field. The add-person form will clear after each add and keep focus on the input, with a hidden status message announcing the new name. For the split, I'm wrapping the checkboxes in a fieldset with a legend, showing "Add people first" when the list is empty. After deleting an expense, I'll move focus to a nearby remove button or the list heading.

I'm laying out the page structure now: a header with the wordmark and tagline, then a main area holding the people, expense, expenses, balance and settle-up sections. I'm weighing whether to use two wrapper columns or grid areas directly on the sections, so the mobile order stays sensible with a long expense list. I'm also planning the two-step reset button in the footer.

I'm laying out the page as a grid with four blocks, putting the results column on the right for desktop while keeping the mobile order as people, add, results, list. I'm also planning a small inline SVG wordmark, a level line over a hull-shaped keel.

I'm styling the balance rows now, with the name, a label for owed or owing, and a bar that sits either side of a centre line. I'm also setting the type scale and using tabular numbers so the money figures line up.

Writing the balance and transfer markup, then the error-colour contrast check, and I'm confident the dark panel text holds up on the harbour background.

Still writing validation and amount parsing...

Still writing the amount parsing: I'm checking the decimal places and the size limit, then converting the value into cents. Anything that isn't a positive number will get a message saying it needs to be greater than zero.

