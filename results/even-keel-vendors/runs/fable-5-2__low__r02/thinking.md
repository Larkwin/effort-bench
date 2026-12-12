I'm settling on the single HTML file's typography: a steadier display face with a clean sans for body text, and I've just picked Figtree as the final choice.

I'm weighing the palette next: a deep harbour blue and a signal red against warm paper, with a sea-green for amounts owed, and I'm deliberately keeping red out of negative balances so owing doesn't read as alarm.

I'm working out the expense split: each share is the floor of the total in cents divided by the number of people, with the leftover cents going to the first selected people in trip order. Balances are what each person paid minus their share, and I'm settling up greedily by matching the largest debtor to the largest creditor, which keeps the number of transfers at most one less than the number of people.

I'm working out how the form reports problems: a single error message in a live region that appears only when something is wrong, with the first offending field marked invalid and focused. Adding an expense with no people yet will show a prompt to add people first. The split checkboxes default to everyone checked, keep their state when a new person joins, and reset after an expense is saved.

I'm sketching the expense form's rendering: people as plain name chips, expenses listed with their payer and who they're split between, and a remove button labelled with the expense's name.

I'm settling the balance rows next: each shows the person's name with whether they're owed, owe, or are even, plus the amount, and then the transfers as "pays" lines. I'm also deciding the empty states for settle-up and adding the trip total to the header.

I'm writing the CSS now: a harbour-blue focus ring, a wrapping grid that won't scroll sideways at narrow widths, and a two-column desktop layout that stacks into a single column on mobile.

I'm working out how amounts get parsed: trimming the input, stripping a leading dollar sign and any commas, then checking the format, with the cents computed from the digit strings so no floating point is involved. I'm also setting the validation order (people, description, amount, payer, split) and the calm wording for each message, and I'll keep focus in the name field after adding a person.

I'm fixing the formatting step: currency output through an en-CA Intl formatter, dividing the cents by 100. I'm also making sure zero balances are stored as "0" so no "-0" ever appears.

