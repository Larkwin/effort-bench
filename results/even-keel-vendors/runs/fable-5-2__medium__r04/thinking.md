I'm settling on the design basics for a single HTML file: a harbour-blue and signal-red palette on a warm sailcloth background. I'm also noting that owing money is treated as normal, so negative balances shouldn't be shown in red as if they were a problem, and Signal red should be used sparingly.

I'm weighing how to keep Signal for the brand accent and error messages while using Harbour for primary buttons. For balances, I'm leaning toward a sea-green for money owed to you and plain harbour text with an "owes" label, drawn as bars off a centre keel line.

I'm checking the contrast ratios now: the signal red is slightly under 4.5:1 on the paper background, but it clears it on white, so I'll use a darker signal ink for error text on the paper tone. I'm also sketching the layout, with the people and expense forms on one side and balances, settlement and history on the other, stacking into a single column on mobile.

I'm defining the data model as people and expenses, with each expense holding a description, an amount in cents, a payer, and the split. I'm considering a small "Start over" control with an inline two-step confirmation rather than a browser dialog, and I'm settling on a text input for amounts so that odd entries can be caught and reported.

I'm working out the expense parsing: accepting a decimal amount, rejecting more than two decimal places, and converting to cents without floating-point errors. Then I'll split the total evenly across the chosen people, relying on a safe-integer check instead of a hard cap.

I'm settling the balance and settle-up logic: each person's balance is what they paid minus their share, and settling greedily matches the largest debtor with the largest creditor so every transfer clears at least one side. For the error messages, I'm planning a live region whose content gets inserted when an error appears, with the test-facing attribute only present while it's shown.

I'm working through the expense form now: adding people should keep the payer selection and checkbox states intact, with new people checked by default. After a successful expense, I'll clear the description and amount but keep the payer, resetting the split to everyone checked.

I'm settling on how validation reports errors: one message for the first problem, with the field marked invalid and focused. I'm also considering a small live preview of the per-person share, though I'm leaning toward skipping it to keep things simple.

I'm writing the balance rows, each with a name, a status, and a keel bar sized to the amount, and I'm planning the expense list items with their payer, split names, and a remove control.

I'm picking the colours for the bars: owing gets a harbour blue so it doesn't read as an alarm, and being owed gets a teal. Signal red stays for the logo mark, the transfer arrows, and the main "Add expense" button, while adding person uses an outlined harbour button.

I'm settling the summary line to show the trip total and count, with the balances header showing the total. For empty states, I'm planning three messages: one for no people, one for no expenses, and one for when everyone is even. I'm also setting up localStorage under a versioned key with a guarded load, and I'm deciding that each person's list item should carry just the name as its text.

I'm deciding how balance rows should word the amount and whether to show a sign, and I'm leaning toward plain words like "gets back" or "owes" with the absolute figure. For expense IDs I'm combining a timestamp with a counter, and I'm keeping the list newest-first by rendering the stored array in reverse. I'm also making sure payer options use the person's name as their value and that names are set via textContent so special characters stay safe, and I'm planning a visible focus outline that still shows against the paper background.

Writing the stylesheet now, with a two-tone focus ring and the palette variables laid out for the paper background. I'm also planning the mobile layout so inputs go full width and long names wrap without overflowing.

I'm checking the contrast on the muted text and the input borders, and they both clear the thresholds I need. For the header I'm planning a Fraunces wordmark with a small inline SVG mark of a hull and level line, plus the tagline.

I'm laying out the page in two columns on wider screens: people and adding an expense on the left, and the settle-up card, balances and expense list on the right. On mobile everything stacks in that same order. The settle-up card will be a dark harbour block with white text, where transfers read as "Ben pays Ana" with the amount, using a sand-coloured arrow and no interactive controls.

Writing the JavaScript now, starting with the storage key, a currency formatter, and a helper that turns cents into a money string.

Still writing the parser and split logic...

I'm working out the settle-up pass, pairing the largest debtor with the largest creditor and moving the smaller of the two amounts until both are cleared. Next I'm sketching the render helpers for people, split controls, expenses, balances and settle-up, and I'm planning the split preview to update as the amount or checkboxes change.

I'm settling the error display with a helper that replaces the message box contents, and clearing the people error once a person is added or the user starts typing. I'm also adding aria-invalid on bad fields and putting a quiet "Start a new trip" reset in the footer that asks for confirmation first.

Writing the script's summary line and the balances heading with the trip total, plus a rule that keeps hidden elements hidden. Then I'll write the code itself.

