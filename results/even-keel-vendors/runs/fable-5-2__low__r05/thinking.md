I'm planning a single HTML file and settling on a palette: a deep harbour blue and a signal red on a warm off-white background, with a muted slate for secondary text and a teal-green to mark amounts owed.

I'm settling the colours for the errors and the owed amounts: the alarm red is too harsh for money owed, so I'm keeping the signal red for actions and using a darker rust for errors, with white text on it still passing contrast. Now I'm weighing the font pairing, leaning toward Fraunces for headings and Figtree for the body, with tabular numerals for the figures. I'm also sketching a single-column order for mobile, with People and Add expense first, then Balances, Settle up, and Expenses.

I'm settling the balance display as a centre line with bars running left for what someone owes and right for what they're owed, sized against the largest balance. For the logic I'm keeping the people and expenses in one state object and reading amounts as text, so they can be checked with a pattern rather than floating-point math.

I'm going to split the amounts into whole cents and give any remainder to the first people in the trip's order, so the totals always add up exactly. Each person's balance is what they paid minus their share, and the settle-up step can pair the largest debtor with the largest creditor to keep the number of transfers down. I'm also weighing a small remove button, only for people who aren't in any expense yet.

I'm working out how the form errors should appear: a paragraph with a role of alert that only exists while an error is showing, placed inside a live-region container that gets cleared when the error goes away. I'm also keeping the expense form always visible, so adding an expense with no people yet surfaces an error rather than hiding the form.

I'm making the person-error message clear once the user types again or successfully adds someone, and keeping the forms submit-driven with novalidate so my own messages show. For the expense list, I'm showing newest first, each with its description, amount, payer and the people it's split between, plus a Remove button labelled with the expense name. Each balance will carry the person and their amount in cents, reading as owed, owing or even.

Now I'm working out how transfers and the empty state will display, formatting money in CAD and keeping the negative amounts as absolute values. I'm storing the state under a versioned localStorage key, guarded with a try/catch and validated on load, and building all the text through DOM nodes so names are never parsed as markup. For focus, I'm returning to the name input after adding a person, the description field after adding an expense, and moving to the next delete button after removing one.

I'm deciding on the header and summary: a harbour-blue band with the "Even Keel" wordmark and a small hull logo, plus a trip total shown in the expenses heading.

I'm laying out the layout rules: two columns from 860px, with People and Add expense on the left and Balances, Settle up and Expenses on the right, collapsing to a single column on mobile. I'm also planning for 360px screens by stacking the form fields and wrapping the people checkboxes as chips, with name and description length limits and overflow handling for long names.

I'm setting the balance bars to run toward the centre line, teal for money owed and a warm brass for money owing, with the text staying in ink colour. The cards get a soft off-white surface with a thin border and rounded corners, and the inputs get a clear border and larger text for readability.

Still writing the amount parser...

Still writing the parser...

Still writing the settle-up logic...

I'm working out the error handling next: a single message at a time, placed on the field that has the problem, with a fixed order of checks from missing people through to the split. I'm also making person removal available only for people who aren't in any expense yet.

Now I'm working out the empty-state copy for the balances, settle-up and expenses sections, and the hint text for the split fieldset when there are no people yet. I'm also setting the label for the person input and the markup for each balance row, with the name on one side and the owed or owing amount beside it.

I'm deciding on a thin red stripe along the header's bottom edge, like a boot stripe on a hull, and keeping the tagline's light blue-grey readable on the harbour blue.

