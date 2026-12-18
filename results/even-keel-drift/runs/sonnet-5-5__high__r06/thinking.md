I'm planning out a complete HTML file and want to settle the data model first. The state will be a list of people plus expenses, each carrying an id, description, amount in cents, payer, split names, and timestamp. Leftover cents will follow the order people joined the trip rather than the order they were selected, so splits get sorted by people index. I'm leaving out removing people to keep things simpler, and I'll handle amount parsing from the input string next.

I'm settling how amounts get parsed: a trimmed text input with a regex that accepts whole numbers or up to two decimal places, converted to cents and required to be above zero. For balances I'll use signed cents, and settlement will greedily pair the largest creditor with the largest debtor, which gives at most n-1 transfers with deterministic tie-breaking. Expenses will be stored in order and rendered newest first, and each form will show its error message only while it's active.

I'm working through the UI details now: the payer dropdown defaults to the first person and keeps its selection when the list changes, and split checkboxes preserve their current state while new people start checked. After a successful expense, I'll clear the description and amount and reset the split to everyone, keeping the payer. Loading from localStorage will be wrapped in a try/catch with a shape check, and deleting an expense will move focus to the expenses list.

I'm settling the visual palette now: a harbour navy for primary elements and a warm off-white paper background, with ink for text and a muted grey for secondary text that should still read clearly on the paper. Owed balances shouldn't look alarming, so I'm avoiding red for them, and I'm keeping the signal colour sparing, reserved for the accent on settle-up transfers.

I'm checking colour contrast for the error text: the signal red is about 5:1 on white but only borderline on the paper background, so I'll use a darker rust for error text and keep white text on the signal button.

I'm picking the fonts now: Fraunces for headings, since its soft serif suits the harbour theme, and IBM Plex Sans for the body, because its tabular numerals keep the money columns lined up. I'll add generic serif and sans-serif fallbacks to each.

I'm laying out the page now: a header with a small inline keel mark, then two columns on desktop, with the people list and expense form on the left and the summary and expenses on the right. On mobile the order stays the same, with people and the form first.

I'm working out the summary section now: a "Settle up" headline at the top of the right column, with each transfer shown as a row like "Ben pays Ana," plus fallback messages for when there are no expenses yet or everyone is already even. Next I'm drafting a short header line that explains owing a little is normal and the app just keeps things level, and I'm starting on money formatting with a currency formatter.

I'm settling how expense lists show each item: the description and amount, then who paid and who it was split between. I'm weighing whether to show per-person shares with the leftover cents, since that would make the uneven splits easier to follow.

I'm settling on a person list where each item shows only the name, with the avatar initial drawn through CSS so the text content stays clean. I'm also keeping checkbox values as plain names and building the DOM with a helper so names with special characters stay safe.

I'm setting the validation behaviour for the forms: the browser's own checks will be turned off, so the app shows its own messages. Each error will sit in an alert region that only appears when there's something to say, with the field marked invalid and focus moved to the first bad one. For person errors I'm writing messages for an empty name and a duplicate name, and for expenses I'm covering the case where there are no people yet.

I'm settling on error handling for the expense form: the checks run in order of description, amount, payer, then split, and only the first problem gets reported. I'm clearing the message on the next successful submit, and I'm still weighing whether to also clear it on input, since a stale message could linger otherwise.

I'm settling the amount input now: it'll accept an optional leading dollar sign and comma-separated thousands, and I'm weighing a regex that allows up to two decimal places before converting the value to cents.

I'm working out the amount parsing: the value gets split on the decimal point and converted to cents, with the integer and fractional parts handled separately. For splits, I'm dividing the total into equal base shares, and the leftover cents go to the first participants in people order. For settling up, I'm pairing the largest creditor with the largest debtor at each step, re-sorting as balances change.

I'm settling how the rendering works: one render function rebuilds the lists, while a separate function refreshes the payer and split controls without losing what's already selected. The payer will default to the first person, since that's more convenient than a placeholder, even though it means the "Choose who paid" error rarely triggers.

I'm deciding how an empty trip behaves: the people list will show a friendly prompt to add the first name, and the expense form stays fully visible. With no people yet, the payer select will just offer a disabled "Add people first" option and the split area will show a muted note, so submitting still produces the proper error. I'm also confirming that a single-person trip is a valid state.

I'm setting the focus styling: a 3px Harbour outline with a small offset so it stays visible against the paper background. The header will be a Harbour band with the wordmark and a thin signal-coloured wave line, with the rest of the app sitting on paper below. I'm also starting on the checkbox styling next.

I'm styling the balance rows now: the name on the left and a status like "is owed" or "owes" on the right, with a diverging bar underneath whose fill grows from a center tick. I'm using Harbour for amounts owed and Signal for amounts owing, keeping the bars modest so the colours don't read as alarms.

I'm settling the transfer rows now: each one reads like "Ben pays Ana $23.50", with the amount in bold and the layout wrapping cleanly on mobile. I'll also put a "Total spent" line above the balances showing the sum across all expenses, and give each delete button a visible "Remove" label with an aria-label naming the expense.

Still writing styles...

Still writing the page layout and header markup...

Still writing the page layout and header markup...

I'm now settling the page order: Settle up goes first as the main action, then Balances, then Expenses. The expense form gets a description field, an amount with a visual dollar prefix, a payer select, and a split fieldset with a visible legend, and I'm weighing a select all and none control for the split checkboxes.

Still writing the expense form controls...

Still writing the split checkboxes and payer dropdown logic.

Still writing the balance and transfer rendering code...

I'm adding a small logo mark made of a sail and a hull, sized for the header. I'm also settling the header as a Harbour band with a thick signal-coloured bottom border, and the type as Fraunces for the title and section headings.

Now I'm settling the button and responsive layout: primary buttons in Harbour with paper text, and a two-column grid from 860px up. I'm also checking that the person form row keeps its input flexible so it still fits at 360px wide.

I'm now working through the validation order for the expense form: first checking that people exist, then the description, then the amount, and confirming the chosen payer is one of the trip's people. I'll build the split list from the checked boxes in people order, and after a successful save I'll clear the fields, reset the split, re-render, and return focus to the description.

Still writing the HTML head and meta tags.

