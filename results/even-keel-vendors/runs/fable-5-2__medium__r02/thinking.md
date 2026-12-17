I'm settling on the visual palette for the single HTML file: a deep harbour blue and a signal red, set on a warm off-white background with dark ink text. I'm also checking that the red still reads clearly as text on white.

I'm checking the contrast of the signal red on the off-white background and work out that it falls just short, so I'll use a darker red for text instead. I'm also deciding that owing money isn't an alarm, so balances get calmer colours and the red stays for accents and the primary action.

I'm picking the typefaces now: Fraunces for the headings and Figtree for the body, with tabular numerals so the money figures line up. I'm also sketching the layout, with a header and a "keel" line, two columns on desktop that collapse to one on mobile, and a balance view that diverges from a centre line.

I'm thinking about the data model next: a list of people in the order they were added, and expenses that record a description, an amount, the payer, and who shares it. I've decided against letting people be removed, since that would complicate things, and I want the name element to hold just the name.

I'm working through the amount parsing: accepting an optional dollar sign and thousands commas, then checking the result against a pattern that allows up to two decimal places.

I'm working through the amount handling: trimming the input, turning it into whole cents, and rejecting zero, negatives, and anything with more than two decimals. I'm also setting the split so the remainder cents go to the selected people in trip order, and planning the settle-up step to match the largest debtor with the largest creditor until everyone is square.

I'm keeping each person's checkbox state through re-renders and resetting everything to checked after a successful add. The payer selection also stays put. For validation, I'll show the error as a `form-error` paragraph inside an aria-live container, only while it applies, and mark the input invalid with a described-by link. The error will clear on the next submit and when the user edits the input.

I'm deciding to clear the form error as soon as the user types in that form, since a lingering error after they've started fixing it feels wrong. For the expense form, I'll keep it always rendered, and if there are no people yet, submitting shows an error asking for at least one person. The payer dropdown will default to the first person, with a disabled "Add people first" placeholder when the list is empty.

I'm specifying how expense rows appear: newest first, each with the description, amount, payer, and the people it's split between, plus a per-share figure when it divides evenly. Each row gets a remove button with a matching label, and after a removal I'll move focus to the expenses heading. For balances, I'm planning a row per person showing whether they're owed, owe, or are even, including zero-expense people.

I'm settling the localStorage persistence under a versioned key, with a try/catch around it and validation of whatever comes back on load. Money will be formatted through an en-CA CAD currency formatter, so figures come out as "$1,234.50". For building the DOM, I'll use createElement and textContent through a small helper, so user-entered names can't inject markup.

I'm checking the focus outline and the header, which gets a small SVG mark and a summary line, and I'm working through how the two-column desktop grid should be set up.

I'm working out the settle-up card: it'll be the hero block with a harbour background and light text, and the transfers will read like "Ben → Ana $12.50" with a signal-red arrow. I'm checking whether that red arrow has enough contrast against the dark harbour blue.

Now I'm weighing the colours for the balance bars: a teal-green for the people who are owed and a mid harbour blue for those who owe, both kept calm. The bars are purely decorative and hidden from assistive tech, since the text labels carry the meaning.

I'm wiring up the render step so every section rebuilds from state, while reading back the payer choice and checkbox states first so nothing gets reset. The split goes in a fieldset with a legend, and each person gets a pill-shaped checkbox chip with a native box in harbour blue and a touch target of at least 44px. For expense errors I'll show only the first problem and move focus to that field, leaving what the user typed in place.

I'm working out how each expense's share gets computed, with any leftover cents going to the first people in trip order. For balances, I'm tallying what each person paid against their share, and for settle-up I'm matching the largest debtors with the largest creditors until everyone is square. I'm also planning to validate whatever comes back from storage on load.

I'm writing the stylesheet now, setting up the colour variables for the harbour blue, signal red, paper background, and ink text, and checking that the muted grey still reads clearly on the paper tone.

I'm working out the layout details now: the expense form will put amount and payer side by side on wider screens and stack them on narrow ones, and the people list will be small chips showing only each name. I'm also planning the error handling so that a bad input gets focus, and for the split field that means focusing the first checkbox.

I'm setting the validation messages for the people and expense forms, including duplicate names and missing or malformed amounts. I'm also fixing the order of checks: people first, then description, amount, payer, and split.

I'm working through the parsing rules for the amount field: stripping a leading dollar sign and thousands separators, rejecting anything that isn't a plain number, and capping it at two decimal places. I'm converting the value to whole cents and checking it's above zero, with a negative entry getting its own "greater than $0.00" message.

I'm wrapping up the plan: the footer will carry a calm "Saved on this device." note, and I'll keep the overall tone quiet and unhurried.

