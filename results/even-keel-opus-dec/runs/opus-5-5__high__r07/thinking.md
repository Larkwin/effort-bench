I'm going to build a single HTML file for this, so I should plan the requirements before writing anything. On the people side, names get trimmed, must be non-empty and unique regardless of case, and any problem shows as an inline error marked with data-testid="form-error". For expenses, I need a description, an amount above zero with at most two decimals, a payer select, and split checkboxes that start checked; the split is computed in cents, with leftover cents going to the earliest-added selected people. The list should show newest first, each with a remove button.

Next I'm checking the balance display and the settle-up logic: a greedy match of the largest debtor with the largest creditor should need at most n-1 transfers. I also want the money formatted as CAD, persistence in localStorage, empty states, a layout that works at 360px, and accessible markup.

I'm working out the color contrast for the palette: Signal on cream falls just short for small text, so I'll keep Signal for button backgrounds with white text and accents, and use a darker variant when it needs to appear as text on cream. The harbour navy already gives strong contrast, so I'll lean on it for body text.

I'm weighing typefaces now: Fraunces for headings, since it can feel warm and a little nautical, and IBM Plex Sans for the body, with tabular numerals so the amounts line up.

I'm settling on the type pairing: Fraunces for headings and IBM Plex Sans for the body, with tabular numerals so the amounts line up. I'll load both from Google Fonts and plan the balance bars to extend left or right from a centered waterline, using a muted tone rather than red for amounts owed.

I'm laying out the header and the page structure now: a wordmark with a small keel glyph, a short subtitle, and a status line with the trip total and counts. On desktop I'm weighing two columns, with people and the expense form on the left and balances, settle-up, and the expense list on the right, and on mobile everything stacks in a single column.

I'm now working out the rest of the layout: the expense log, the balances, and the settle-up section sit in the right column. I'm also considering whether people can be removed, which would get complicated since expenses reference them, so I'm leaning toward leaving that out.

I'm weighing whether to let people be removed, since a person with no expenses could be deleted safely. The worry is that a remove button inside each list item would change the text that tests read, so I'm considering a compact icon-only button with an accessible label, or skipping removal entirely to keep the people list simple.

I'm settling the person-removal question: I'll allow removing someone only when no expense involves them, using a compact icon button labeled with their name, mainly to fix typos. Next I'm working out the amount field, leaning toward a text input with a decimal keyboard and a dollar prefix rather than type="number", since number inputs can silently drop values like "12.345".

I'm settling the amount field: a plain text input with a decimal keyboard and a dollar prefix, validated by pattern and converted to cents with string handling rather than floats, capped at a sensible maximum. For the payer, I'm considering a select with a placeholder so nobody is silently assigned.

I'm settling the payer default and the split checkboxes: the payer select will start on the first person, and every person will be checked by default, including anyone added later. After an expense is saved I'll clear the description and amount and reset the checkboxes, while the payer choice may stay as it was.

I'm settling the expense form details: the payer select and split checkboxes, with a "select everyone" button rather than extra checkboxes so the one-checkbox-per-person structure stays intact. I'm also adding a live split preview that shows each person's share, with leftover cents going to the earliest people.

I'm settling the error handling: the form-error element only appears while a message is showing, and the field gets aria-invalid and a link to the message. I'll clear it on the next valid submit or when the relevant input changes. Next I'm working out the order of checks for an expense, starting with whether there are any people at all.

I'm settling the order of checks for an expense: first that at least one person exists, then the description, amount, payer, and split. I'll show only the first problem found and focus that field, and keep the expense form visible even when there are no people yet.

I'm settling how the expense list reads: each entry shows the description, amount, who paid, and the names of everyone it was split between, so the names stay visible. For a single person I'll just say it's for that one person.

Now I'm working out what each expense entry shows and how removal should behave. I'm thinking about an undo option after removal instead of a confirm dialog, and where focus should land afterward. Next I'm turning to the balances section, which should show each person's standing.

I'm deciding how each balance row reads: a name, a signed amount, and a plain phrase like "Gets back" or "Owes," with neutral colors rather than red and a centered keel line for the bar. I'm also adding a small paid-versus-share line for transparency, and showing everyone even at zero, with an empty-state message when there are no people yet.

I'm working out the settle-up logic now: match the biggest debtor against the biggest creditor and transfer the smaller of the two amounts, which keeps the number of payments at most one less than the number of people. Ties will break by person order so the result is stable. I'm also planning the empty states for when there are no expenses and when everything is already even, and I'm considering a "Record payment" option that logs a settlement as an expense so the balances update automatically.

I'm deciding to add a "Record as paid" button on each settlement, which logs the payment as a special expense so the balances update on their own. I don't think tests will touch it, so it stays a small, low-risk addition. Then I'll add a header summary with total spending, not counting payments, and the number of people, plus a "Start a new trip" button.

I'm settling the footer reset as a small inline two-step panel rather than a native confirm, since that's accessible and avoids a dialog I don't need. Persistence goes into localStorage under a versioned key, loaded inside a try/catch with validation so bad data can't break the page. For narrow screens I'll keep grid children shrinkable and let long names wrap, so nothing forces horizontal scrolling at 360px.

I'm settling the accessibility and visual details now: a legend for the split group, visible focus styles, a live region for status messages, and maybe a skip link. I'll also check color contrast for the palette, with a deep harbour blue for brand text, warm muted grays for secondary text, a sail-cloth background, and a rust signal color for the main action.

I'm settling the error-message colors now, using a dark signal rust for the text and an icon so the warning doesn't depend on color alone. I'm also checking that the owed and owes amounts each have enough contrast on white.

I'm checking the contrast of the error color against its light tint, which works out to about 5.7:1, so it passes. I'm keeping the error signal separate from the brass used for amounts owed, and I'm setting the focus ring to a solid harbour outline with a small offset so it stays visible on the cream background.

I'm settling the header and visual style now: a harbour-blue band with a thin double rule as a subtle waterline motif, and a simple SVG mark of a level line with a small keel. I'll keep section headings in Fraunces with small numbered circles, and set the type scale so the body stays at 16px with a larger app title.

I'm sketching the small SVG mark next, a level line over a hull with a keel hanging below. For the balance rows, each one will have the name, a centered bar sized by the amount, and the figure, stacking on narrow screens with the bar hidden from assistive tech. I'm settling the wording as "Gets back," "Owes," or "Even" rather than signed numbers.

I'm laying out the settle-up rows next: each payment shows who pays whom and the amount, with a "Mark paid" button. Expense entries will list the description, payer, and everyone it's split between, with a Payment tag for recorded settlements. I'm also adding a split preview under the checkboxes.

Now I'm working out how the split amounts get calculated: each person gets the base share, and any leftover cents go to the first few people in the trip's order. That's also what the split preview under the checkboxes will show.

I'm working out how the balances get computed, adding each expense to what the payer covered and subtracting each person's share. Then I'm making the payer and split checkboxes rebuild only when the people list changes, carrying over any boxes the user already unticked. After an expense is added I'll clear the description and amount and re-check everyone, but keep the same payer and return focus to the description field.

I'm building the app's helper for creating DOM elements safely, using createElement and textContent so user-entered names can't inject HTML. I'm also adding an undo option when an expense is removed, so the last removed item can be restored from a short status message.

Still writing the amount parser...

Still writing the amount parser...

I'm working out the validation messages for the people and expense forms now, wording each one so it tells the user what to fix.

I'm picking the error message wording and the field focus behavior, then moving on to the layout. For the header I'm using a harbour-blue band with a thin signal-orange stripe along its bottom edge, like a boat's waterline.

I'm deciding the header layout now: a harbour-blue band with a signal-red stripe beneath it, and the whole app wrapped in a main element so the landmark structure stays simple. For the grid, I'm using a five-to-seven column split from 900px up, with a 24px gap and a 1120px maximum width.

I'm deciding to keep everything inside the main element, with the header included, so the whole app sits under one wrapper and the layout stays simple. Then I'm styling the cards as white panels with a soft border, rounded corners, and a faint shadow, and giving each section heading a numbered circle in Fraunces.

I'm settling the input and button styles now: 44px fields with a muted border that still clears the 3:1 contrast bar, a harbour-blue focus ring, a signal-colored primary button, and an outlined secondary. For the split checkboxes I'll use pill-shaped labels with the native box tinted harbour, shading the pill when it's checked.

I'm going to drop the remove button for anyone who already appears in an expense, so there's no error from a non-form action and no disabled control to explain. Only people with no expenses get the button, and the list order stays as it is.

I'm laying out the right column next: the settle-up card comes first, with balances and payments to even out, then the expenses list in its own card below it. On mobile the order becomes people, add expense, settle up, then expenses, and I'll announce the added expense in a live region so the confirmation isn't missed far down the page.

Still writing the balance markup and the bar styling...

Still writing the transfer rows and the mark-as-paid action...

I'm writing the expense-list markup and the empty-state wording, so the text tells people to log their first expense in the form above. Next is the footer, with the saved-on-this-device note and the new-trip action behind an inline confirmation.

Still writing the storage loader and the save fallback...

Still working through the expense split and the people-form error handling, deciding where the checkbox controls and the Everyone/Clear buttons live in the markup.

I'm handling the error messages so a duplicate name or invalid input shows inline with a role="alert" paragraph, and I'm clearing the expense form's error whenever the people list changes. I'll also use a visually hidden aria-live region to announce updates like added expenses.

Still writing the CSS variables and color palette...

Still writing the color palette and the bar colors...

Now I'm working out the styling for the balance bars, using a sea-blue fill for positive amounts and brass for negative ones.

Still writing the masthead styles...

The page is a single HTML file, with the people form, the expense form, the settle-up card, and the expense list arranged in two columns on desktop and stacked on mobile. I'm writing the HTML structure for the masthead and the content grid now.

Still writing the people form markup and the inline error slot...

Still writing the expense form markup...

I'm writing the expense-list markup now, with each row showing the description, who paid, the split, and the amount, plus a remove button with an accessible label.

Still writing the settle-up markup and the balance list...

Now I'm writing the JavaScript, starting with a small helper that builds DOM elements safely from attributes and children.

Still writing the people helpers and the state loader...

Still writing the people sanitizer and the expense cleanup...

Still writing the balance computation...

Still working on the balance math, which is the per-person paid total minus their share of each expense.

Still writing the settle-up logic...

Still working through the settle-up pairing, where the largest creditor and largest debtor get matched each round until every balance reaches zero.

Still writing the person-form submit handler, which trims the name, rejects blanks and case-insensitive duplicates with an inline error, and leaves the typed value in place when a name is refused.

Still writing the error-display helper, which swaps in the inline message, marks the field invalid, and moves focus to it.

Still writing the expense submit handler, which checks the description and amount and starts by asking for people to be added if the list is empty.

Next I'm wiring up the expense submit flow: it adds the expense to state, saves, resets the description and amount, checks every split box again, and moves focus back to the description field.

Now I'm wiring up the remove flow: it takes the expense out of state, saves, re-renders, and shows an undo prompt in the expenses card, with focus moved to the undo button so keyboard users don't lose their place.

Checking whether a person can be removed without breaking any undo: removal is only offered when nobody appears in an expense, and clearing the last undo whenever the people list changes avoids pointing at a missing name. The payer dropdown will keep its current choice if that person is still there, and otherwise fall back to the first person, with a disabled "Add people first" prompt when the list is empty.

Still writing the split preview logic, which shows a per-person amount when the total divides evenly and otherwise reports the shares.

Still writing the split preview text, with the per-person amount when the total divides evenly and the leftover cents assigned to the first few people otherwise.

I'm working out the balance display now: each person gets a row with the amount they're owed or owe, plus a bar scaled to the largest balance. The header will show totals for spent, people, and expenses, with the balance text reading something like "Gets back" or "Owes" alongside the amount.

Still working on the settle-up hint and the reset flow: the reset button will open an inline confirmation before clearing everyone and every expense, then move focus to the person input.

Still writing the avatar colors and initials for each person, picking from a muted palette and pulling the first letter of the name.

Still writing the balance bar styles, with a keel line at the center and bars growing left or right from it.

Still writing the balance legend and the bar layout styles...

I'm laying out the transfer rows as flex with wrapping, so the settle button drops below on narrow screens, and I'm bolding the two names with "pays" between them.

Still writing the focus styles, with a Harbour outline set two pixels off the element so it stays visible on both the paper background and the Signal-colored button.

Still writing the focus styles and the mobile spacing, with the checkbox outline kept small and the chip outline handled through the focus-within state.

Still writing the font links and the Fraunces and Plex Sans setup...

Still writing the full page code, with the money input's "$" prefix, the payer select's custom chevron, and the expense meta line.

Still writing the CSS, with the balance bars, focus outlines, and mobile spacing set up for the expense split page.

Still writing the page's base styles and the masthead layout...

Still writing the masthead and stats styles, with the brand type in Fraunces and the totals set in tabular figures.

Still writing the layout and card styles, with a single column on small screens that switches to two columns from 900px wide.

Still writing the CSS for the cards, headings, and step badges, with the form controls next.

Still writing the form control styles, with inputs at 44px tall, a hover border, and a stronger red outline on invalid fields.

Still writing the button styles, with a solid signal-colored primary and an outlined secondary.

Still writing the button and chip styles, with the primary Add expense button in Signal, the Add person button in solid Harbour, and the outlined and text buttons for the less prominent actions.

Still writing the fieldset and legend styles, with the chip rules handled so the label's block display doesn't override them.

Still writing the error and success message styles, with the inline error in a red-bordered strip and the success line reserving space so it doesn't shift the layout.

Still writing the people list styles, with each name shown as a pill that carries a colored initial avatar.

Still writing the people list and empty-state styles...

Still writing the transfer and balance styles, with bars and amounts set in tabular figures.

Still writing the expense list styles, with the transfer and expense rows laid out in flex and the amounts in tabular figures.

Still writing the undo bar styles, with a Harbour background and a white outlined Undo button.

Still writing the footer styles, with the muted text checked against the sail background for contrast.

Still writing the utility class for visually hidden text, and I'm deciding whether the expenses card header needs a step number or a count badge to match the other cards.

I'm deciding where everything goes on the page: the expense list will sit on the right with the settle-up section, while people and the add-expense form stay on the left. For the settle-up card I'm writing a short hint explaining that each balance is what someone paid minus their share, and that someone always fronts the money, which is how the amounts get evened out.

Still writing the JavaScript for the form handlers and the live region that announces changes.

Still writing the JavaScript, now the render code for balances, settle-up rows, and the expense list.

Now I'm wiring the settle-up section: if there are no people yet it shows an empty hint, otherwise it shows the balance list and the transfers with a "Mark as paid" button on each.

Still writing the CSS for the final state of the balances and transfers, plus the expense list rows.

Now I'm wiring up the form's validation so the amount field gets focus on error and the split checkboxes get focus when no one is selected. Where there are no people yet, the payer dropdown just says to add people first, and the split area stays empty but keeps its test hook.

Next I'm handling the Everyone and Clear split buttons so they clear any error and refresh the preview. Then I'm checking what happens when someone tries to add a duplicate name: the input keeps focus, which is fine.

