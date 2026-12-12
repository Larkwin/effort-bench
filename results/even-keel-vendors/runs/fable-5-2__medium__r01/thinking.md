I'm settling the palette first: a deep harbour blue and a signal red, on a warm off-white background. Since owing money is normal here, I don't want negative balances to look alarming, so I'm saving the signal red for the main action and checking whether it reads well against white.

I'm checking the signal red against the paper background, and the numbers show it clears the bar on white but falls short on the warmer off-white for small text. So I'll keep the red for buttons with white text and use a darker variant if it ever needs to carry words on the paper.

I'm planning the people section next: names get trimmed and checked case-insensitively for duplicates, with an inline error that only appears when there's a problem. I'm also weighing whether to allow removing people, and leaning toward skipping that since it would complicate the expenses.

I'm thinking about whether to let people be removed, and I'm leaning toward a small remove button that only appears for someone who isn't part of any expense, since a mistyped name is a real case worth handling. Next up is the expense form, starting with the description and amount fields.

I'm parsing the amount field as text rather than a number input, stripping spaces, an optional dollar sign and commas, then validating the result against a pattern that allows up to two decimal places. I'll convert it to whole cents from the string parts to avoid floating-point error, and reject anything that isn't greater than zero.

I'm going over the expense form's edge cases now: capping amounts at nine digits to keep them in safe range, making the payer dropdown disabled when there are no people, and keeping the previous payer and split selections across re-renders. After a successful add, I'll reset the split checkboxes and clear the text fields while keeping the payer, then put focus back on the description. I'm also making sure the form submits on Enter and that only the first validation problem appears inline.

I'm working out the settle-up logic: sorting creditors and debtors by amount and pairing them off from largest to smallest, which keeps the number of transfers under the number of people. Next I'm setting up the currency formatting.

Next I'm settling how the balances and expense list read: amounts formatted as CAD currency, and each balance stated as "owes", "is owed", or "even" using the absolute value. I'm also deciding on the expense list order, newest first, with each entry showing the amount, who paid, and who it was split between, naming everyone explicitly.

I'm setting up the empty states now: one for the people list when nobody has been added yet, and a disabled expense form with a prompt to add someone first. After that I'm thinking about the expense list, where each row will show the per-person share, either a single even amount or the two possible amounts when the split doesn't divide evenly.

I'm filling in the empty states: a prompt to add someone first on the expense form, with the button left enabled so the error can show, and a balance line for each person even when everyone sits at zero. Settle-up will say there's nothing to settle yet, or that everyone's even when the expenses net out, and the expense list gets its own first-entry prompt.

I'm picking the card surfaces and header colours now, and the balance bars will run from a centre line, with a teal for people owed money and a harbour blue for people who owe.

I'm choosing the text colours next, with ink for body copy and a muted grey for secondary text, and checking that the muted grey still holds up against the paper background.

I'm settling on the checkbox chips for the split, with the native checkbox kept visible and coloured harbour, and a minimum 44px tap target on each label. I'll wrap the split inside a fieldset with a "Split between" legend, and give the container a test hook.

I'm moving on to the input details: the text fields at 16px so mobile browsers don't zoom, a "$" adornment on the amount, and the labels. Next I'm planning a small element helper that builds the DOM with textContent, so names and descriptions are never parsed as HTML. I'm also capping names at 40 characters and descriptions at 80, and letting long names wrap anywhere. Then I'll set up the state, loading and validating the saved people and expenses, and split the rendering into its separate parts. For the split checkboxes, I'm tracking the names the user has unchecked so that a re-render keeps their choices.

I'm working out the remaining state logic: the split checkboxes follow the set of names the user has unchecked, the payer selection is kept across re-renders, and balances come from each expense's payer and share. I'm also setting the remove rule so a person can only be deleted if they aren't a payer or part of any split, and laying out the page in two columns on wide screens that stack on mobile.

I'm laying out the balance rows next: each person gets a name, a plain statement of whether they're owed or owe money, and a bar running from a centre line. The bars get a small caption above them and need to wrap rather than cause horizontal scrolling on narrow screens.

I'm styling the layout next: a tidy CSS stylesheet with the Fraunces and Instrument Sans fonts, and a small boat-hull logo drawn inline as SVG. I'm also setting up the error helper, so that showing a message sets its text and makes it visible, with the alert role so screen readers announce it, and the input linked to it through aria-describedby. Duplicate-name errors will stay visible until the next submit or a change to the field.

Still writing the amount parser...

I'm working out the reset button and the footer note, then settling the button colours: the primary buttons get the signal red with white text, and I'm weighing whether the secondary add-person button should be harbour instead.

I'm picking the colours for the header and accents: light text on the harbour blue, and a lighter signal red for the small keel mark so it stays visible there. I'm also deciding how each transfer row will be marked up, with the two names in bold and the amount alongside, and I'm settling the wording of the summary note at the bottom.

Next I'm setting up focus handling: after adding a person, the cursor goes back to the name field so several people can be entered quickly, and after adding an expense it goes to the description field. I'll also give each split checkbox a stable id and report changes through a status region for screen readers.

