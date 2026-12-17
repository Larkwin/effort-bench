I'm starting on a single HTML file and settling the palette first: a deep harbour blue and a signal red, on a warm off-white background. I'm keeping owing from reading as an alarm, so the red won't be used for debts.

Now I'm working out the type pairing and the contrast for the palette, and I'm settling on a display serif for headings with a clean grotesque for body text. For the layout I'm using a two-column desktop view that stacks into a single column on mobile, and I'm sketching the balance display as bars that diverge from a central line.

I'm settling the money logic next: amounts are parsed from text into cents to avoid float errors, and an even split gives any leftover cent to the first people in the list. Balances are what each person paid minus their share, and settling up is a greedy match of the biggest debtor to the biggest creditor, which keeps the number of transfers low. I'm leaving out removing people, and new people get checked by default in the split.

I'm setting the payer dropdown to keep its selection across re-renders, defaulting to the first person, and leaving a disabled placeholder when there are no people yet. For errors, I'm planning a role="alert" container that only shows a form-error paragraph while a message is active.

I'm working out the error handling now: empty or malformed amounts, zero, and more than two decimal places each get their own inline message, with the first failing check shown and the offending field focused.

I'm deciding how expenses get listed: newest first, each one showing its description, amount, who paid, and who it's split between. Each entry gets a Remove button.

I'm settling the empty states and totals now: a header summary shows the trip total and expense count, and the balance rows read as either owed, owing, or even. For the colours, I'm picking a teal-green for amounts owed, which should have roughly 6:1 contrast on white.

I'm settling the colour roles now: amber-free, since owing is normal, so the owing side gets a harbour tone and the owed side a sea green, with text labels alongside so colour isn't the only cue. The settle-up section will be the visual hero as a dark harbour card with light text, showing transfers as "Ben pays Ana" with amounts in a soft off-white. For layout I'm sketching a two-column grid above 900px, with people and add-expense on the left and settle-up, balances, and expenses on the right, stacking in DOM order on mobile.

I'm settling the layout details for narrow screens: long names should wrap, and the person input and add button should sit in a flexible row. For focus, I'm using a 3px red outline with offset on the page, and the dark settle-up card has no interactive elements, so it doesn't need its own focus style. I'm also laying out the split checkboxes as pill-shaped chips with a harbour accent colour.

I'm escaping any user text by building the DOM with textContent rather than HTML strings, and I'm sketching a small el() helper for that. Money will be formatted in CAD via Intl, and each balance row gets a centred track with a bar that extends right for money owed or left for money owing, scaled to the largest balance and marked aria-hidden. For the header I'm considering a small "Even Keel" wordmark in the display serif with a simple keel-shaped SVG mark beside it.

I'm writing out the settle-up logic in JavaScript: debtors and creditors get matched greedily, largest first, and each payment is the smaller of the two amounts until both balances reach zero.

I'm checking the saved data on load so that any expense pointing at a missing person gets dropped. For the expense form with no people yet, the payer and split fields show an "Add people first" hint while the form stays usable for the error message. The payer selection gets remembered across re-renders and restored afterward if that person still exists. Error messages sit in a live region, with the input linked to it through aria-describedby, and I'm keeping the muted text contrast around 6:1 on both the paper and the dark card.

