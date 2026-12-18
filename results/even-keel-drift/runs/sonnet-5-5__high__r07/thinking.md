I'm planning a complete HTML file and keeping the design simple. For the amount field, I'm parsing the string into integer cents, allowing at most two decimals and requiring a value above zero, with a regex after trimming off any leading dollar sign and commas.

I'm settling on the split rule: divide evenly, and give the leftover cents to the selected people in trip order. For settling up, I'll match the largest creditor with the largest debtor, which keeps the number of transfers to at most one less than the number of people.

I'm thinking about the form behavior: I'll keep it enabled even with no people, and show an empty-state hint in the split area, with a validation error on submit if no payer exists. Errors will appear as a role="alert" paragraph only while shown, and I'll re-render just the lists and checkboxes so the user's typed input stays put and checked splits are preserved.

I'm settling the data details: balances stored as signed integer cents, names set via DOM APIs with textContent, and localStorage under "evenkeel.v1" with try/catch and validation on load. Currency will be formatted from cents with an en-CA CAD formatter, and balances will read "owes", "is owed", or "settled" in text rather than relying on color.

I'm settling on a color palette of deep navy with a rust-orange accent on a warm off-white background. For type, I'll pair Fraunces for headings with IBM Plex Sans for body text, using tabular numbers so the amounts line up, and add system fallbacks. I'm also checking that the orange accent has enough contrast against white to stay readable.

I'm checking the contrast ratios now: the signal orange against white comes out around 5:1, so it works for button text, but against the paper background it's borderline, so I'll use a darker ink shade for text on the paper. I'm also verifying the muted gray on the paper background.

I'm weighing whether to treat owing money as a problem, so I'm leaning away from alarming red for what people owe. I'm planning a neutral palette, with a teal-green for amounts owed and navy for amounts owed to others, and a centred balance bar on a zero line to show the split visually.

I'm weighing the colour for amounts owed: I'll use Signal for the owes bars, since it's a brand accent and the text label carries the meaning anyway, and I'll keep the bars at a moderate weight.

I'm laying out the page in two columns: people and the expense form on the left, with balances, settle-up, and the expense list on the right, stacking in a sensible order on mobile.

I'm laying out the expense list and settle-up details now: transfers are sorted by amount with ties broken by trip order, and each expense will show its description, amount, who paid, and who it was split between.

I'm settling the expense list details: each entry shows its description, amount, payer, and who it's split between, with all names listed. For the remove button, I'll label it "Remove" with an aria-label naming the expense, and after a deletion I'll move focus to the expenses heading so it isn't lost. Adding a person clears the input and keeps focus there, and the form submits on Enter.

I'm working out how to tie each validation error to its field: the validator will return which field failed and the message, so I can focus that input and link the error with aria-describedby. For the amount, I'm trimming whitespace, stripping a leading dollar sign, and dropping commas only when they form proper thousands groups, then checking the result against a regex that allows up to two decimals.

I'm settling the amount parsing: a leading minus gets rejected as not greater than zero, and anything non-numeric or with more than two decimals gets its own message. I'll also cap very large amounts to keep the integer cents safe.

I'm making the amount rule precise: anything above 99,999,999.99 gets an "too large" message so the integer cents stay safe, and I'm splitting on the decimal point to build the cents value. For the other fields, I'll cap the description at 80 characters and names at 40, and check the errors in order: description, amount, payer, then split. Finally, I'm requiring names to be unique ignoring case.

I'm settling the name checks and the payer default: names are trimmed and must be unique ignoring case, the payer dropdown defaults to the first person, and I'm keeping the split chips as native checkboxes styled with a navy accent and a focus outline on the label.

I'm adding a "Select everyone" and a "No one" link button above the split checkboxes, both with type="button". When the split is re-rendered, I'll keep each person's checked state from the DOM, and expenses will be saved with an id, description, cents, payer, and split names to localStorage, with loading that drops any expense referencing someone who isn't on the trip.

I'm styling the page now: a paper-toned background, white cards with soft borders, and Fraunces headings. For focus I'll use a thick navy outline with an offset, and for the inputs a border dark enough to meet non-text contrast. Primary buttons get the orange fill with white text, darkening on hover.

I'm adding a small wordmark with a simple balance-line SVG mark, then laying out each balance row with the name, a status line, the amount, and a diverging bar.

Still writing the balance bar markup...

I'm moving on to the responsive layout: a two-column grid from 860px up, with the amount and payer fields side by side from 480px and stacked below that. I'm also making sure nothing overflows by letting grid children shrink and sizing inputs to their container. Inputs get a 16px font size so mobile browsers don't zoom in on focus, and I'm adding the Fraunces and IBM Plex Sans font link.

Still writing the page script...

Still writing the script's money helpers and state loading...

Still writing the settle-up and balance helpers...

I'm sketching the error display now: a helper puts the message into the slot and links it to the field, and it clears once the user edits an input or a submit succeeds. The person name input gets a label and an "Add person" button, with a short hint about including yourself. For the people list, I'm keeping each item's text to just the name, so the initial avatar will come from a CSS pseudo-element instead.

Still working on the stylesheet: the color variables for the harbour navy, signal orange, paper background, card white, and line tones are next, and the avatar tint gets its own soft blue.

Writing the HTML structure now: the header with the title and tagline, then the settle-up card with its transfer rows.

I'm laying out the page in order: settle-up first, then balances, then expenses on the right, with the mobile order running people, add expense, settle, balances, expenses. For the amount field I'll add a decorative dollar sign inside the wrapper, and the split checkboxes will sit in a fieldset labeled "Split between", with the quick-select buttons kept outside the checkbox container.

Now I'm styling the chip checkboxes so each name sits in a bordered tile that highlights when selected and shows a focus ring, with the names wrapping if they're long. I'm also considering a small live preview under the split showing roughly what each person owes.

Still writing the balance bar styles, with a centre line and a fill that runs toward whoever is owed or owes.

Still writing the balance status and amount markup...

