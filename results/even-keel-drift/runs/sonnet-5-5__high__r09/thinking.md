I'm planning out a complete HTML file, keeping it efficient. The palette is Harbour navy with a Signal red accent over a warm off-white background with paper-style cards, and I'm pairing Fraunces for headings with Instrument Sans for body text, with fallbacks set.

I'm working through the contrast numbers for Signal red on the off-white background. On white cards it comes out around 4.99:1, which clears the bar, so I'll keep text in that red on white surfaces and use white text on Signal buttons.

I'm settling on the error text in a darker red for safer contrast, then sketching the data model: a list of people and expenses, each expense holding its description, amount in cents, payer, and the names it's split between. I'm skipping person removal to keep things simple, and I'm working out how to order each split by people's position in the trip rather than by checkbox order.

I'm settling on the amount format as a plain text input with a decimal keypad hint, so I can show my own validation messages. The pattern will accept whole numbers or up to two decimal places, and I'm weighing whether to allow thousands separators, though that seems unlikely to matter much.

I'm working through the input rules now: accepting comma thousands separators and a leading dollar sign is cheap, so I'll allow both. I'm capping amounts below a billion so large values can't overflow, and I'm making payer a select that doesn't need to be in the split. Validation covers the empty-people case, a required description, a payer, and at least one person in the split. On rejection the form keeps what was typed, and on success I clear the description and amount, keep the payer, and reset the split to everyone.

I'm tracking the checkbox state in an `unchecked` set so that re-rendering the split list keeps what the user chose, with newly added people checked by default. I'm also keeping the payer select's value across re-renders and showing the error messages with `hidden` plus `data-testid="form-error"` only while they're visible.

I'm laying out how the balances get computed for each person, as amount paid minus their share, with the figures shown in a data attribute. For settling up, I'm planning a greedy match that pairs the largest creditor with the largest debtor.

I'm settling the balances as amount paid minus each person's share, with the totals in data attributes, and for settling up I'm planning a greedy match of the largest creditor against the largest debtor, which keeps the transfers to at most one fewer than the number of people involved. Transfers will carry from and to names with a positive cents value, and every person gets a balance row, even when it's zero. For display I'm formatting the money in CAD and showing the absolute amount alongside words like "owes", "is owed", or "settled", since negative balances shouldn't read as alarming.

I'm adding a delete button for each expense, and I'm considering an undo message in the expenses panel that would reinsert the removed item at its old position, keeping that simple.

Now I'm laying out the page structure: a header with a small boat-style brand mark and the "Even Keel" title, then the People and expense form on one side and Settle up, Balances, and the expenses list on the other.

I'm settling the layout as a two-column grid, with People and the expense form on the left and Settle up, Balances, and the expenses list on the right, stacking left-then-right on mobile. For the settle-up panel I'm planning a navy background with white text, transfers shown as rows like "Ana pays Ben", and two empty-state messages: one for no expenses yet and one for when everyone is already even. I'm also considering a centered diverging bar per balance to show relative size, with teal on one side for credit and a contrasting color on the other for debt.

I'm settling the badge colors: teal-green for amounts owed, a slate blue for amounts owed out, and Signal red kept for actions and the brand only. For the avatar circles I'm cycling through a set of dark colors so white initials stay readable.

I'm making the avatar initials a CSS pseudo-element driven by a data attribute, so the person's text content stays just the name and exact-match checks still pass. The expense markup is next.

I'm settling the checkbox styling as chip-like bordered rows with the label wrapping each name, and I'm keeping native checkboxes with an accent color so they stay clear. For focus, I'll put an outline on focus-visible, using a light variant on the navy panel so it still shows against the dark background.

I'm skipping the focus ring on the navy panel, since it has no interactive elements to outline. I'm adding a "Select everyone" button above the split checkboxes, as a small type="button" control, and I'm keeping it to that single toggle rather than adding a clear action too.

I'm settling the split-preview hint: when the shares divide evenly it will say each person pays the same amount, and otherwise it will note that the extra cents go to the first people added. I'm keeping it as a plain hint rather than a live region, so it doesn't get chatty for screen readers.

I'm deciding how each expense row shows its details: the description and amount, then who paid and who it was split between, listing the names plainly even when everyone is included. I'm keeping per-person amounts out of the row to avoid cluttering it.

I'm deciding on a date display for expenses, and I'm leaving it out to keep things clean, since newest-first ordering is enough. IDs will come from a timestamp plus a random suffix, and duplicate-name checks will compare lowercased trimmed names, capped at 40 characters. After adding a person the input clears and keeps focus, with both forms handling Enter through submit and novalidate set so the browser doesn't interfere.

I'm planning how the render functions will handle focus: after adding a person the input keeps focus, and after deleting an expense I'll move focus to the undo control so keyboard users aren't left stranded. The undo message will stay visible until the next add or delete, with no timeout, so it doesn't vanish before someone can act on it.

I'm settling the empty states for people and the expense form: with no one added yet, the People panel will invite the first name, and the expense form will stay usable but show "Add at least one person first" if submitted. The payer select will start with a placeholder like "Choose who paid," and the split area will show a short empty message.

I'm settling the empty states: with no expenses yet, the list will say to log the first purchase and balances will appear, and with no people the balances panel will say they show up once people are added. For typography I'm going with Fraunces for headings and Instrument Sans for the interface text, with tabular numerals for the money.

I'm picking the color tokens for the page: a deep harbour navy for text and the dark panel, Signal red for accents and errors, a paper-toned background, white cards, and muted grays that keep enough contrast on both the card and paper backgrounds. I'm also setting a green for amounts owed and light tints for those states.

I'm planning a header band in navy with a Fraunces wordmark on the left and a running "Total spent" figure on the right, keeping it plain rather than marketing-style. For the brand mark I'm sketching a small SVG with two white waterlines and a Signal-red keel in the middle.

I'm laying out the page structure now: the header stays outside the main landmark while everything the app needs sits inside it, and I'm keeping the layout responsive with a two-column grid from 860px up, with long names wrapping safely and inputs at 16px with 44px touch targets.

I'm laying out the expense form fields: a labeled amount input marked as CAD with a decorative dollar sign, a payer select, and a split fieldset with a legend. For the person form, I'm putting the name input and an "Add person" button in one row, with the error message beneath, and checking that it still fits at 360px.

I'm working out the helper that builds elements and sets attributes safely, using textContent so names can't inject markup. Next I'm sketching the settle-up transfers as list items that name the payer and the recipient with the amount in Fraunces, and I'll write the share-splitting function, which divides cents across people in order and gives the leftover cents to the first few.

I'm writing the settle-up logic now: pair the largest debtor with the largest creditor, transfer the smaller of their two amounts, and repeat until all balances are zero. I'm also totaling the spend for the header and parsing the amount field, which strips a leading dollar sign and thousands separators, rejects empty input, and limits values to two decimal places.

I'm working out how the amount parser handles edge cases: a leading minus sign gets the "greater than $0" message, while other non-numeric input gets the general "like 42.50" prompt. I'm also noting that something like "5." or "1e3" falls through to the generic message, and I'm adding a check that rejects amounts with more than nine whole-dollar digits as too large.

I'm settling the amount validation: it rejects a value with more than two decimal places, and caps whole dollars so the number stays sane. I'm planning the error display next, so a failing field gets flagged and focused, checking description, amount, payer and split in that order, and for the split I'll focus the first checkbox. The error slot will be a polite live region where messages appear.

I'm deciding where the error message goes: one shared slot just above the submit button, with aria-describedby tying the invalid field to it, since a single slot is simpler to keep consistent. On mobile the focused field may scroll out of view, so I'm weighing whether placing the error near the top would be clearer.

I'm weighing whether the error should sit at the top of the form or just above the submit button. If the focus moves to a field higher up, the error could be out of view, so I'm leaning toward putting the error slot at the top of the form, under the heading, where it stays visible whichever field gets focus.

I'm wiring up the rest of the form: the person-form error goes beneath its input row, and the expense removal path updates the status too. Every state change gets saved, while the unchecked split set stays out of storage. The split checkboxes will be rendered from the people list and delegate their change events, and the preview refreshes whenever the amount, split, or people change.

I'm sketching the HTML skeleton now: a header with the brand and a running total, then a main area with two columns holding the people section and the expense form on the left.

I'm moving on to the markup, with the settle-up and balances sections and an expense list below them. I'm making the brand name the page's top-level heading, then sketching the CSS custom properties and base body styles.

I'm styling the buttons with a signal-red primary, a 44px minimum height, and a visible harbour focus outline that works on both white and paper backgrounds.

I'm styling the checkbox chips as pill-shaped labels with a 44px minimum height, and giving the checked state a tinted background.

I'm shaping the expense items as a head row with the description and amount, then a meta line for who paid and who the split covers, with a remove button below. The settle panel gets a navy background with white text.

I'm styling the transfer items as translucent navy cards with white amounts, and keeping the intro text and empty state in a softer blue-gray for contrast. I'm also adding a thin signal-red rule under the header and putting the running total there in the same muted color.

I'm drafting the user-facing copy now: a friendly tagline, empty-state lines for the people list and balances, a reassuring note for the settle-up section, and a duplicate-name error that asks for different spellings.

I'm writing the balance-labeling and transfer-count parts of the page script now, with the "is owed" and "owes" wording and a "3 payments" style note.

I'm writing the load routine now: it reads the saved data, keeps only valid unique names, and drops any expense that has a bad amount, an unknown payer, or an empty split.

Still writing the person-add handler...

Still writing the person-add handler's error path, with the error text going into a polite live region and the field marked invalid before focus moves to it.

Still writing the expense submit handler...

Still writing the expense submit handler's validation chain, ending with the success path that clears the form and refocuses the description field.

Still writing the render helpers, with the people list getting an avatar initial and hiding the empty state once someone is added.

Still writing the render helpers: the people list and payer dropdown get rebuilt from state, with an empty-state option when there is no one yet.

I'm now writing the preview logic, which checks whether any people are chosen and whether the amount is valid, and shows a prompt for whichever input is missing.

I'm working out the split-preview wording now: when the amount doesn't divide evenly, the extra cent goes to whoever joined first, so one person pays a cent more. The preview should only show a prompt when something is missing, not flag errors, and I'm planning the balances and expense list renders after that.

I'm wiring the delete button as a delegated click on the list, with an aria-label that still starts with "Remove" so the visible text matches the accessible name. After a removal, I'll show a status note with an Undo button, and Undo will put the expense back at its old position before moving focus to its restored delete button.

I'm wiring the transfer list now: each settlement becomes a row showing who pays whom and the amount, with the names in bold. Then I'll handle the empty state for the settle-up section when there are no expenses yet.

I'm styling the balance bars as a centered track, with owed amounts filling right in green and owed-to amounts filling left in slate, each scaled to the largest balance.

I'm styling the money input with a "$" prefix absolutely positioned inside the field and extra left padding on the input, keeping the prefix decorative. Next I'm laying out the header so it wraps on narrow screens and right-aligns the running total, then setting up the form field spacing and input sizing.

I'm finishing the input styling: padding, border, and a white background at 1rem. For the select, I'll drop the native arrow with appearance none and use an inline SVG arrow as the background. The split choices go in a fieldset with the legend "Split between" and its default border reset. A "Select everyone" link button and the live preview will sit together under the chips.

Still writing the HTML, wrapping up the expense split markup and the final file.

