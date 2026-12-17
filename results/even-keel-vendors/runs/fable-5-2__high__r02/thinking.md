I'm sketching out a single self-contained HTML file for the expense splitter. The plan covers adding and trimming people with case-insensitive uniqueness and inline errors, expenses with a description, CAD amount, payer, and split checkboxes, all computed in integer cents with leftover cents going to the selected people in the order they joined the trip. Expenses list newest first and can be removed, and balances are paid minus share with the sign shown in data-cents.

I'm working through the settle-up logic next: matching the largest debtor with the largest creditor so there are at most n-1 transfers. I'm also settling on the visual direction, using the navy and red-orange palette while keeping negative balances from looking like alarms, and I'm weighing how errors should be coloured without making owing feel like a problem.

I'm weighing whether errors can use a darker red-brown from the Signal family, paired with an icon and text, while primary buttons stay Harbour and Signal is kept for the brand accents like the settle-up amounts. I'm also checking Signal's contrast against white by working through its relative luminance.

I'm checking the contrast of the darker Signal shade for text on the cream background, since the original red-orange only just misses the mark there. I'm working through the relative luminance for a deeper tone, landing on a value near #9E3620 to get enough contrast for body text.

I'm checking the contrast of the Harbour navy on white, which should be well above the threshold, and I'm weighing a few typeface options for the display and body text that feel steady and quietly confident with a subtle nautical touch.

I'm now weighing typefaces: a serif for headings and amounts, something like Newsreader, for a calm, honest tone, paired with a humanist sans for the interface text, with tabular figures so the money columns line up.

I'm settling on the typography now: Instrument Sans for the interface text, with tabular figures applied so the money columns line up, falling back gracefully if a font lacks them. For the visual idea I'm leaning on a waterline motif, where each balance is a bar extending left for owing or right for being owed from a shared centre line, so an even split shows as a flat line.

I'm deciding how to show owing without it reading as an alarm: each row gets a centre-line bar that runs toward the person's side, with owed and owes drawn in different fills, and I'm leaning away from red for anything owed.

I'm settling on the colour roles now: owing bars in a tide blue and owed bars in Harbour, both reading as neutral so no balance looks like an alarm. Signal stays for the brand accents, and I'm checking whether it can also carry the primary button with white text.

I'm settling on focus rings now: a 3px Signal outline with a small offset works on the cream background, but it's too faint against the dark Harbour header, so I'm considering a pale ring on dark surfaces instead. I'm also thinking the settle-up panel might be a dark Harbour block to give it the most weight on the page.

I'm laying out the header with the Even Keel wordmark and a short tagline, plus a trip summary showing total spent and the number of people. On desktop the main area splits into two columns: people and adding expenses on the left, and the settle-up panel on the right.

I'm now deciding the page order: on a phone it'll run People, Add expense, Expenses, Balances, then Settle up, so a newly added expense is visible right after the form. On desktop I'm leaning toward the inputs on the left and the results on the right, with Settle up given the most weight since it's what people check at the end of the trip. An aria-live message announcing the added expense should help on small screens too.

I'm deciding the layout now: on desktop, the people list, expense form and expense list go in a wider left column, with Settle up and Balances in a sticky right column. On a phone I'd keep the settle-up panel higher than the long list of expenses, so the order becomes People, Add expense, Settle up, Balances, Expenses, with grid areas handling the desktop arrangement.

I'm deciding how to lay out the desktop grid: one column for the people and expense form, a sticky right column for settle-up and balances, and the expense list running underneath the left column so the grid doesn't fight itself.

Next I'm thinking through the mobile order: People, Add expense, Settle up, Balances, Expenses, so the settle-up answer sits right below the form. I'm also weighing a header summary of trip total, expense count, and people count. I'm considering whether people should be removable, but removing someone who's already in an expense gets complicated, and a remove button inside the chip could change how the name reads in the element.

I'm thinking about whether to add a remove button to each person chip, checking that the chip's name still reads as just "Ana" for anyone testing its text. I'm weighing a labelled-only icon button against a reset option, and leaning toward a simple inline two-step confirm for starting over rather than a browser dialog.

I'm deciding whether a person can be removed, and settling on a small remove button on each chip that only works if they aren't on any expense; otherwise an inline message asks the user to remove those expenses first. The person's name stays the only text inside the chip, so the button carries just an icon and an accessible label.

I'm working out how each expense shows its split: the description and amount on one line, who paid on the next, and then who it was divided between, possibly with each person's share listed beside their name.

I'm working out how each expense's split appears: the per-person shares listed by name so the leftover cent is visible, with a single-person split written as its own short line. I'm also weighing whether a text input with inputmode="decimal" works better than type="number" for enforcing two decimal places and keeping what the user typed.

I'm working out how to parse the amount field: I'll accept a leading dollar sign and stray spaces or commas, reject anything that isn't a plain decimal number, and reject amounts with more than two decimal places.

I'm working out how to show validation errors: I'm considering one message per form versus an inline message under each field, and whether the amount parser should reject a comma used as a decimal separator rather than silently reading it as a thousands separator.

I'm deciding how to show validation errors: a persistent live region stays in the DOM, and a form-error message gets inserted into it only while there's a problem, so the test hook appears and disappears with the error.

I'm weighing whether to show one error per form or one per field. Per-field messages read better, but if several errors are visible at once a test locator could match more than one element, so I'm leaning toward showing a single error at a time across the whole app, clearing any others whenever a form is submitted.

I'm settling on one error message at a time across the whole app, placed under the field it relates to, and clearing it as soon as the user edits that field. When a form is submitted, the other form's error gets cleared too, and focus moves to the offending field.

I'm settling on whether the payer dropdown should start on a placeholder or the first person, and I'm weighing how a test that never picks a payer would behave. I'm also keeping the form enabled, since a disabled button would be worse for accessibility.

I'm keeping the payer dropdown defaulting to the first person with no placeholder, so the option count stays predictable. I'm also considering keeping the last-used payer selected after each add, since the same person often logs several receipts in a row.

I'm settling on the split checkboxes: they'll sit inside a fieldset with a "Split between" legend, and a newly added person will start checked while the existing checkbox states are carried over on re-render.

I'm looking at the checkbox styling next: I want the split boxes visibly present and clickable so they stay easy to check, with the label wrapping each one, and I'm weighing whether a visually hidden input would break the tests' checking of them.

I'm settling the checkbox styling with native inputs kept visible and accent-colored, so they stay reliable to check, and using pill-shaped labels around them with a 44px minimum height. For the balances, I'll floor each person's share in cents, then give the leftover cents to the first selected people in trip order.

I'm settling on names as the identifiers for people, since they can't be edited. For settling up, I'll match the largest debtor with the largest creditor each step, in trip order on ties, so each transfer clears at least one balance and the total stays at zero.

I'm deciding how to show balances: each person gets a formatted amount with a word saying whether they're owed or owe, and a zero balance reads as even. The open question is whether a test might look for a signed figure like "-$20.00", since "owes $20.00" wouldn't match that, so the data-cents attribute stays the main hook.

I'm weighing whether to show the balance as a signed amount, with "+$40.00" for money owed and "-$20.00" for money owed out, alongside a word label like "is owed" or "owes." That would keep the figures readable while matching a plain signed format.

I'm settling the balance layout: each row shows the name with a status word, a bar, and a signed amount on the right, stacking the bar below on narrow screens.

I'm settling the balance rows: a name with a status word, a bar that fills toward the owed or owing side, and a signed amount, stacking on narrow screens. I'm adding a short plain-language note explaining what a plus and minus mean, and planning a "Settle up" panel that lists each transfer as a payer and payee with the amount, with empty and all-even states.

I'm deciding whether to add a "Copy summary" button for the settle-up list, since it would be handy for sharing in a group chat. It would sit in the dark panel, so its focus style has to show up on that background. If the browser clipboard isn't available, I'd fall back to a message asking the user to copy the list by hand, and the button should only appear when there are transfers to show.

I'm picking the logo mark for the header: a waterline with a hull curve under it and a short keel line, drawn as a small inline SVG. I'm also starting on the colour palette, with a harbour blue and a darker variant for the header.

I'm working through the palette's contrast now, checking the secondary ink colour against the paper background by computing its relative luminance.

I'm working out the colour contrast for the secondary border, computing the relative luminance of a darker grey so its outline meets the three-to-one ratio against the card background.

I'm checking the palette's contrast ratios: the secondary border, the cream text on the harbour header, and the tinted error background, working out each colour's relative luminance to confirm it meets the accessibility threshold.

I'm working out the contrast for the secondary text on the harbour header, converting a pale blue-grey to relative luminance to see how it compares against the dark background.

Now I'm checking the focus ring colour, with a signal-coloured outline set apart from the element by a small offset so it stays visible on the light paper and next to the dark buttons.

I'm weighing the display fonts now, leaning toward Newsreader for the wordmark, headings, and large amounts, paired with Instrument Sans for the interface text. I'm also checking that Newsreader's default lining figures and tabular numerals will keep the money amounts aligned.

I'm settling the font pairing: Newsreader for headings and the settle-up amounts, Instrument Sans for the interface and list amounts with tabular figures, and I'm loading both from Google Fonts.

I'm laying out the masthead next, with the brand mark and wordmark, a short tagline, and a trip summary list.

I'm laying out the masthead with the wordmark and a trip summary, then arranging the people, expense, settle-up, and balance sections in the main area.

I'm deciding the order of the right column: balances on top, then the settle-up panel, since the panel is the answer the balances lead to. I'm also dropping the idea of a sticky column, because on a long list of people the bottom would get cut off.

I'm weighing a side-by-side layout for the expense list and balances, and whether the expense list should span the full width underneath instead.

Still working out the grid: the expenses list can sit beside the right column, and with an auto-sized top row plus a flexible bottom row the spanning item should fit without leaving gaps.

I'm deciding how to mark each person's place in the list, since the join order decides who gets leftover cents, and I'm weighing whether a small number or an avatar would make that order visible without cluttering the chips.

I'm working out the expense list, where each person's removal button sits inside their chip, and whether removing someone should move focus back to the name field.

I'm laying out the expense form now: a description field, an amount in CAD with a dollar prefix, a payer dropdown, and a set of checkboxes for who shares the cost, plus a live line showing the per-person split.

I'm planning the expense form's empty state: when there are no people yet, the payer dropdown would be blank, so I'd show a notice in its place. I'm also weighing a live preview line under the split checkboxes that shows each person's share of the amount, like "Ana $3.34, Ben $3.33, Cy $3.33", shown only when the amount is valid and at least one person is selected.

Now I'm settling the empty-state notices for the expense form: when there are no people yet, the payer dropdown stays in the page but with no options, and a hint points the user to add people first, while the split area says there's no one to divide between yet. I'm also considering whether to list the expenses with a count heading, and I'm leaning toward skipping dates on each entry to keep the list compact.

I'm planning the expense list's remove action: a plain "Remove" button with a labelled aria-label, and an undo notice at the top of the list that restores the last deleted expense in its original position. I'm also keeping expenses in insertion order with incrementing ids and rendering them newest first.

I'm writing out the empty-state copy for the expenses list and the balances section, then the settle-up markup with its from, verb, to, and amount spans.

Now I'm making sure the split and textContent output has clean whitespace between each name and its verb, then setting up the render helper that builds elements with DOM methods so names can't inject markup. I'm also sketching the state shape and a load path that validates stored data, dropping any expense whose payer or split people are missing.

Still writing the splitting and balance logic...

Writing the settle-up loop and error handling...

I'm deciding how the form errors should be announced, since focus will move to the invalid field and I don't want the message read twice. I'm leaning toward plain error slots tied to each field through aria-describedby, and working out what to focus when there are no people yet.

I'm settling how form errors get announced: each error goes in a slot under its field with role="alert", and the field gets aria-invalid plus an aria-describedby link, with the original describedby stored so it can be restored when errors clear. For the split checkboxes, I'm working out where the describedby link should go, since aria-invalid doesn't belong on the fieldset itself.

I'm settling the remaining form behavior: errors leave the typed values in place, and a successful expense add resets the description and amount, keeps the payer, and returns focus to the description field with a polite status message. I'm also working out what happens after a person is added, starting with clearing the name input.

I'm making the status line near the Add expense button visible, since the expense list sits far below on mobile, and I'm using a quiet note that stays until the next action. Next I'm writing the parseAmount function.

Writing the amount parser now, stripping any leading dollar sign and stray spaces before checking the format.

Still writing the amount parser and its checks for decimal places and size...

I'm settling the rules for the amount input: it stays a plain text field so partial or odd entries don't get rejected by the browser, and autocomplete is off. I'm also setting length limits on names and descriptions, with long names wrapping so they don't break the layout.

Still writing the CSS for the layout and form states...

Still writing the stylesheet, setting up the colour tokens for the harbour, signal, and paper palette along with the font stacks.

Still writing the stylesheet: the masthead band with the Even Keel brand and three summary stats, plus a signal-coloured waterline under it for a bit of character. I'm also wondering whether the sections should be bordered cards or a flatter ledger look.

Now I'm working out the settle-up panel's styling: a harbour background with cream text, and each transfer row showing the payer, a soft "pays", the receiver, and the amount in serif on the right.

Now I'm sketching the balance bars: a sand-coloured track with a centre tick, and each fill grows left or right from the midpoint depending on whether the person is owed or owes. I'm settling on a stacked layout for the balance rows, with the name and amount on one line and the bar below, so it works in the narrow right column as well.

I'm laying out each balance row with the name and its status together on the left and the amount on the right, with the bar underneath and an axis label above the bars to show which side means owed and which means owes.

Still writing the stylesheet: the expense rows get a description and amount on top, with the payer and split details beneath and a Remove button at the bottom right. I'm also laying out the form with stacked inputs that go side by side on wider screens.

I'm styling the amount field with a "$" prefix that's hidden from screen readers, and the buttons with a harbour primary style and a quieter ghost variant. For the Remove buttons I'm working out a small text style with a 44px minimum tap target.

Signal gets reserved for attention: errors, focus rings, the masthead waterline, and the settle-up accents. The buttons stay harbour-coloured so they don't blur into the error states.

Next I'm checking the focus ring colours against the card and the harbour panel, with cream outlines on the dark areas. I'm also setting the responsive widths so the form still fits at 360px.

Still writing the stats row and the layout tweaks so nothing overflows horizontally on narrow screens.

Still writing the page markup: the masthead with the Even Keel wordmark, tagline, and the trip tally.

Still writing the page markup: the masthead's brand block and the trip tally with spent-so-far, expense count, and people count.

Still writing the page markup: the legend row with Owes, Even, and Is owed labels above the balance bars, and the expense rows with the description and amount on top and the payer and split beneath.

Still writing the people list markup and the empty-state message.

Still writing the page markup: the expense form with its description and amount fields, and the payer and split checkboxes.

Still writing the expense form markup: the description field, the amount with its dollar prefix, and the payer dropdown.

Still writing the expense form markup: the split checkboxes with their Everyone and No one shortcuts, and the preview line beneath.

Still writing the expense form markup: the split checkboxes and the quick Everyone and No one controls, which I'm moving below the checkboxes as small text buttons that only appear once there are at least two people.

Still writing the balances panel markup: the balance list with its axis labels and the empty-state message, then the settle-up card beneath it.

Now I'm writing the undo bar and the expense list markup, with the undo text and a button that reverses the most recent removal.

Now I'm wrapping up the expense list markup with its empty-state line and the footer. Next I'm planning an `announce` helper that writes to a global visually hidden live region, so the undo message still gets read out even when the undo bar was hidden.

Now I'm deciding where focus goes after a removal, since the deleted button leaves the DOM: I'll move it to the next remove button, or the previous one if it was last, and to Undo if the list is now empty. I'm also keeping only the most recent removal available for undo.

Now I'm settling how removing a person interacts with undo: if someone is deleted, any pending undo gets cleared so nothing gets restored pointing at a missing payer. Restored expenses will be re-sorted by their original id so they return to their old spot in the list.

Still writing the currency formatting helpers, using en-CA with a signed variant for balances and a fallback if that option isn't supported.

Still writing the people list rendering: each name gets a row with a remove button labelled with the person's name, and the list is rebuilt from state each time.

Still writing the people remove buttons and the payer dropdown, which gets filled from the current list of people.

Still writing the split checkboxes: each person gets a labelled checkbox, keeping whatever was ticked before and defaulting new people to selected.

Still writing the expense render: each expense row shows the description and amount on top, with a "Paid by" line and the split details beneath.

Still writing the expense row markup: the split line lists each person's share, with the equal-split case shown in a shorter form.

Still writing the expense row's split line, with the equal-split case shown as "$15.00 each" and a plain "only" form for a single person.

Still writing the balance rows: each one gets a signed amount and a bar scaled to the largest absolute balance.

Still writing the balance rows: each name gets a signed amount, a status label, and a bar scaled to the largest balance, and the settle-up text is being set up for when there are people but no expenses yet.

Now I'm writing the balances copy: an empty-state line when there are no people, a plain note when everyone starts at $0.00, and a bottom note that explains the transfers below bring everyone back to even.

Still writing the settle-up copy and the clipboard helper, with a fallback for when the browser blocks the clipboard API.

Now I'm writing the load step, which reads the saved trip and keeps only the people names that are strings and unique ignoring case.

Now I'm validating the loaded expenses: skipping any without a description, a positive whole-cent amount, a known payer, or a split list, and keeping only split names that are still on the list.

Now I'm writing the expense submit handler, which reads the description, amount, payer, and checked splitters, and validates them before saving.

Now I'm checking the expense form's validation order: description first, then the amount, then whether anyone has been added to the trip yet, then the payer, and finally the split.

Checking the no-people case first, so a user who hasn't added anyone yet gets one clear message about the people list instead of a string of errors. That error will sit under the payer dropdown, and I'm working out whether focus should stay on the select or move to the name input.

Still writing the expense form validation and the live split preview, working out how the preview text reads for a single person versus an equal split.

Now I'm writing the reset footer, with a save note and a "Start a new trip" link that opens a confirmation asking whether to clear all people and expenses.

Still writing the CSS, starting with the base box-sizing rules and the hidden-attribute override.

Still writing the base CSS: resetting box sizing and margins, setting the body font and colours, and constraining the page to a centred wrapper that widens at larger screens.

Still writing the masthead styles: a harbour-coloured header with the brand mark, wordmark and tagline, and a tally list of totals laid out in a wrapping row.

Still writing the CSS layout: a two-column grid from 920px up, with each column stacking its own cards.

Still writing the card and form styles, including the border, spacing and the bar fills.

Still writing the input and select styles, with a full-width control and a minimum height that keeps them easy to tap.

Still writing the input styles: the focus outline is set to the signal colour, with a paper-coloured outline inside the settle-up section, and the person-form row lays out the name field to take the remaining width.

Still writing the button styles: a harbour-coloured primary button that darkens on hover and nudges down when pressed, plus a plain link-style button.

Still writing the CSS for the link button and the person chips, with the chips styled as rounded foam pills that carry their own counter.

Still writing the people chip styles: a counter before each name, a name that wraps safely, and a round remove button sized to be easy to tap.

Still writing the CSS for error messages and the checkbox rows, with the invalid-field highlight and the split checkboxes laid out in a wrapping row.

Still writing the checkbox styles: each split option gets a bordered, tappable row with a 20px accent-coloured checkbox, and a ticked row picks up the foam background and harbour border.

Still writing the balance layout: a three-column axis header and a row grid with the name and the signed amount.

Still writing the balance styles: the name and status sit on one line, the signed amount is right-aligned, and each bar spans the full row with a centre marker.

Still writing the balance bars: I'm weighing whether the owed and owes sides should use different colours or the same one, since the direction and sign already show which way the money goes.

Still writing the settle-up styles: the section gets a harbour background with light text, and each transfer row lays out the payer and payee with the amount spaced apart.

Still writing the settle-up styles: the transfer amounts are set in a large display font, pushed to the right edge, and kept from wrapping.

Still writing the expense list styles: a grid with the description on the left and the amount on the right, with a rule between each row.

Still writing the expense list CSS, laying out the description and amount on the first row and the meta lines and remove button beneath.

Still writing the footer CSS, with the save note and the reset link styled to sit at the bottom of the page.

Still writing the footer styles: a wrapping flex row with the save note and reset link spaced apart in secondary text.

Still writing the JavaScript helpers, starting with a small element-builder that sets attributes and appends children.

Still writing the settle-up logic: I'm matching the largest debtor against the largest creditor, recording each transfer, and removing whoever is fully paid off.

Still writing the JavaScript: a Map keeps each person's balance, and the balance bars are sized against the largest absolute amount.

Still writing the JavaScript error handling: I'm checking whether a person can be removed while they're still on an expense, and if so, showing one message that points to the expenses to clear first.

Still writing the JavaScript, checking that a duplicate error can re-announce to screen readers and that the form's Enter key submits the description field.

Still writing the select styling, with the native arrow replaced by a custom background chevron.

Still writing the CSS for the money input: a rounded currency prefix sits inside the field, and the input gets extra left padding so the amount doesn't run under it.

Still writing the settle-up text and the people-section copy, with the tagline and empty-state wording being worked out.

Now I'm writing the JavaScript, starting with the settle-up routine that matches the biggest debtor against the biggest creditor and removes anyone who ends up even.

Still writing the JavaScript helpers: a short element lookup and two icon strings for the remove and alert glyphs.

Now I'm writing the JavaScript helpers: a short element lookup and two icon strings for the remove and alert glyphs.

Still writing the balance rendering: I'm sizing each bar against the largest absolute balance, hiding the axis and empty-state messages when there are no people, and then settling the transfers to list underneath.

Still writing the settle-up copy and the reset and storage notes, with the copy button hidden when there are no transfers.

Still writing the CSS for the expense form: the actions row wraps, with the submit button full-width on small screens and auto-width from 480px up, and the form itself is a grid with comfortable gaps.

Still working through the form error handling: I'm passing an options object into showError so it can focus the field and mark it, and the split group will carry its error on the fieldset rather than an aria-invalid attribute, since that isn't supported on groups.

Still writing the JavaScript: after an expense is deleted, I'm working out where focus should land in the remaining list so keyboard users don't get dropped back to the top of the page.

Still writing the JavaScript: after an expense is removed, I'm making sure the Undo control can bring it back to the same spot, and I'm keeping the list items tagged with their ids so the restored row can take focus.

Still writing the JavaScript: I'm checking the parseAmount edge cases, like a trailing period, a leading period, and comma grouping versus a comma used as a decimal.

Still writing the JavaScript error handling for the expense split: I'm checking the parseAmount edge cases, like a trailing period, a leading period, and commas used as grouping versus decimal.

Still writing the string handling: I'm using double quotes or template literals so the straight apostrophes in the copy don't break anything.

