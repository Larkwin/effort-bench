I'm settling on the typography first: a serif like Newsreader for headings with Instrument Sans for body text, and tabular numerals so the money figures line up.

I'm working out the colour palette now: a deep harbour blue and a signal red on warm sailcloth-toned paper, with the red reserved for primary actions. I've checked the contrast ratios and found the signal red is borderline on the paper background, so error text will use a darker red. I'm also deciding that owing money stays neutral rather than red, with owed and owing balances shown in two calm tones.

I'm laying out the page: a two-column desktop view with people and adding expenses on the left, balances and settling up on the right, and the expense list below, collapsing to a single column on mobile. Balances will get a small diverging bar from a centre line, and settling up will use a greedy match of the largest debtor and creditor so it takes at most n-1 transfers. Splits will floor each share and hand leftover cents out in the order people were added, and I still need to decide how amounts like "1,234.50" get parsed.

I'm working out how to parse the amount: I'll trim it, strip any "$", commas and spaces, then accept only a plain decimal with at most two places, and cap the digit count so the cents stay safe integers. Parsing will go on the string parts rather than floats. For errors, the form-error element will only exist in the DOM while it's actually showing.

I'm settling the per-field errors: each of desc, amount, payer and split gets its own live region, and the first invalid field takes focus. If there are no people yet, adding an expense shows "Add at least one person first." while the form stays visible. I'm leaving out removing people, since that would complicate the expenses.

I'm settling the expense list: new entries go to the top, each row showing the description, the amount, and who paid, with the split listed beneath. I'm also saving people and expenses to local storage under a single key, wrapped in a try/catch so a failed write won't break the page.

I'm wiring up the people list, balances, and settle-up items with their test hooks, and giving each expense a remove button. I'm also adding a total spend summary to the expense header and making the add-person form submit on Enter without browser validation.

I'm working out the balance bars now: each bar's width scales with the amount against the largest balance, extending left of the centre line for debts and right for credits. I'm settling on a sea-teal for owed and a lighter harbour blue for owing, both passing the non-text contrast threshold, and I'm styling the header and focus outlines next.

I'm writing the JavaScript now, starting with a parser that turns the amount string into integer cents, and I'm noting that the layout will switch to two columns at 900px.

Still writing the amount parser and the shares logic...

Still writing the shares, balances, and settle-up logic...

I'm writing out the remaining markup and JavaScript now, with the split checkboxes in a fieldset and the reset button behind a confirmation.

I'm settling how balances display: a positive amount reads as owed, a negative one as owing, and zero as even, always showing the absolute value. Then I'll start writing the code.

