I'm working out the requirements for a single self-contained HTML file: people need trimmed, case-insensitive unique names with inline errors, and expenses need a description, a positive CAD amount with at most two decimals, a payer, and split checkboxes that all start selected. The split will be done in integer cents, with leftover cents going to the selected people in the order they were added to the trip, and balances will be shown with data-cents attributes.

I'm settling the transfer logic: a greedy settle-up that needs at most n-1 payments, and I'm weighing how the colours should signal who owes and who is owed without making owing feel like an alarm.

I'm checking whether white text on the Signal red clears AA contrast, and it comes out at roughly 5:1, so it does. I'll still need to see how it reads against the cream background.

I'm checking the font choices now, weighing a steady serif for display against a clean sans for the body, with attention to how the numbers will sit.

I'm leaning toward Fraunces for the headings, since its old-style, nautical warmth suits the trip theme, and pairing it with a body sans that has clean tabular figures for the money.

I'm laying out the page structure next: a header with the "Even Keel" wordmark and a small keel-line icon, a trip summary, and a two-column desktop layout that stacks on mobile. I'm still deciding the mobile order, since settling up is the outcome, but I lean toward People, Add expense, Expenses, Balances, then Settle up.

I'm placing the summary strip above the layout, then mapping the balance display: each person gets a row on a centre waterline, extending right when owed and left when owing. I'm keeping the owing side off Signal red so it doesn't read as an alarm, using a mid-blue tide tone and explicit text labels so the meaning doesn't depend on colour.

I'm weighing whether Signal should carry the primary buttons, since that would blur it with the error colour, and I'm considering keeping buttons in Harbour and reserving Signal for accents like the keel mark, the transfer arrows, and the focus ring, which would still clear the 3:1 contrast needed against the cream.

I'm settling on the header: a deep harbour band carrying the trip summary gives the page its brand presence, and since it holds no interactive elements, the focus ring only has to work on the cream body. A reset option can go in the footer instead.

I'm weighing whether to offer a reset for the trip, using a two-step inline confirmation rather than a browser dialog so it stays keyboard-friendly. I'm also considering letting people be removed, but I'm wary that putting a remove button inside each person's element would change its text content and could confuse checks on the name.

I'm weighing whether a person's name should sit alone in its own element, so a test checking for the exact name text wouldn't pick up a remove button label along with it.

I'm weighing whether to let people be removed, with a small icon-only remove button so the name's text stays clean, but only when that person isn't part of any expense, and showing an inline message otherwise.

I'm settling how the page handles removing people and the data attributes the balances and transfers will carry, so the name text stays clean and checks can read the amounts directly.

I'm making sure only one inline error can show at a time, so that a test or screen reader never finds two competing messages. Error elements will be removed from the page when they're not needed, and a persistent live region will hold whichever one is currently displayed.

I'm making sure only one error message is visible across the whole app at a time, so there's never more than one match for the error element, and I'll mark the offending inputs with aria-invalid and link them to the message. I'll keep whatever the user typed and move focus to the first invalid field, and the error will clear once they edit that input or submit successfully. I'm also checking how the amount input should handle its type, since a number field might cause trouble.

I'm settling how the amount will be read: I'll use a plain text field with a decimal keyboard instead of type=number, so that invalid input can still be tested and typed without errors. I'll trim it, tolerate a leading dollar sign and thousands commas, and check that it has at most two decimal places before converting it to cents.

I'm deciding the amount format: an optional thousands-comma pattern is allowed, but "12,50" with a comma as the decimal separator gets rejected with a message asking for "12.50". Next I'm settling on four specific error messages: empty, not a number, more than two decimal places, and zero or negative, with "-5" failing the pattern check.

I'm settling the amount parsing: I'll strip a leading minus check first so negatives get the "more than $0.00" message, then convert the digits to cents with integer arithmetic rather than floats. I'm also capping the whole-dollar part at nine digits so the numbers stay within safe integer range, and I'll show a "too large" message if it goes over.

I'm settling the form behaviour: the submit buttons stay enabled even with no people added, and a validation message explains what's missing, since disabled buttons would block the clicks. For the expense checks I'm weighing whether to show only the first problem or list them all in one message.

I'm settling the expense error: one message at a time, combining any problems into a single line above the submit button, with the offending fields marked invalid and focus moved to the first of them.

I'm settling the split checkboxes so everyone starts selected, and after an expense is added I'm weighing whether to keep the payer or reset it, since tests will probably pick the payer explicitly anyway.

I'm keeping the payer defaulting to the first person, and resetting the expense form to that default after each add, since a placeholder would break tests that rely on the default. I'm also deciding how new people joining mid-form should affect the split checkboxes, and whether unchecked states carry over.

I'm setting up how expenses get stored and rendered: people and expenses go into localStorage under one key, wrapped in a try/catch and validated on load. Expenses will show newest first, each with its description, amount, payer, and who it's split between. After adding an expense, focus goes back to the description field for quick entry, and a polite live region announces what was added.

I'm deciding how to show each expense's split: listing the names and the per-person share, with any leftover cent shown honestly rather than hidden.

I'm settling how each expense's split shows up: a line naming who paid and who it's split between, then a smaller line giving each person's share. When the cents don't divide evenly, the extra cent is shown against the first people in the trip order, so the breakdown stays exact.

I'm working out how the balances get computed: each expense adds its cents to the payer and takes each person's share away, and any leftover cents go to people in the order they joined the trip. I'm settling on storing the split as names and working out the shares at balance time, since people can't be reordered and can only be removed when they aren't in any expense.

Working out how to settle up: I'll pair the largest debtor with the largest creditor each round, transfer the smaller of their two amounts, and repeat, with ties broken by trip order.

I'm writing the balance display so each amount is a signed integer in cents, with zero shown as plain 0 rather than a negative zero. Balances will appear once there are people, and settle-up will list the transfers that clear everything.

Now I'm settling the palette: a deep harbour blue for the main colour, a signal red for the accents and warnings, and a sailcloth-toned paper background.

Still choosing the palette: a deep harbour blue for text and accents, a signal red for warnings, and a sailcloth paper background, with the input borders darkened enough to stay visible against the white surface.

I'm picking the colours for the balance bars: solid harbour blue for money owed to someone, and a lighter tide blue for money they owe, with an outline so the two stay distinguishable without relying on colour alone.

I'm sketching the balance rows now: each person's name on the left, a short label on the right, and a bar underneath with a centre line for "even". The bar length scales to the largest balance, with owed amounts extending right and owed-by amounts extending left. I'm also planning a small axis legend above the track and a header with the app name and a short tagline above the summary.

I'm sketching the header mark as a small hull sitting on a waterline, with a keel fin beneath it, and I'm picking Fraunces for the headings and IBM Plex Sans for the body text.

I'm picking the font pairing now: Fraunces for headings and IBM Plex Sans for body text, with amounts set in tabular figures so the columns line up. I'm loading both from Google Fonts with preconnect hints, falling back to Georgia and the system UI font, and I'm planning the page as a two-column layout capped at about 1120px.

I'm weighing whether the desktop layout should keep the settle-up answer at the top of the right column, or put balances and settle-up together in a sticky panel next to the expense list.

I'm weighing whether the two-column layout should put the expense log on the left with the outcome sticky on the right, or keep the DOM order matching the mobile stack, since keyboard order has to follow the visual order either way.

I'm weighing whether the two-column layout can keep balances and settle-up on the right without breaking keyboard order, since the interactive controls stay in the left column and the outcome panels have nothing to tab into. I'm also checking whether changing the visual order on mobile with `display: contents` would leave the focus sequence still making sense.

I'm settling the mobile order as People, Add expense, Balances, Settle up, then Expenses, with the wrappers keeping the DOM order the same as that. On wide screens the right column can place Balances and Settle up side by side, with the expense list running full width beneath them, and a short status summary in the header can show how many transfers are left to settle.

I'm laying out the header stats and section structure next, with plain headings rather than numbers. For the people form I'm putting the name label, input and "Add person" button in one row that wraps on small screens, and setting the input text to 16px so mobile browsers don't zoom. Now I'm starting on the expense form, beginning with the description field.

I'm settling the expense form fields: a plain Description label, an Amount (CAD) input with a dollar prefix, a Paid by select, and a Split between fieldset of toggle-style checkboxes that are visible. I'm weighing whether to add a "select everyone" shortcut, and leaning toward leaving it out to keep the form tight.

I'm planning the expense split section: a container for one checkbox per person inside the fieldset, with an empty state telling the user to add people first, and a disabled placeholder option in the select when there are none. I'm also sketching the checkbox styling, with a harbour-blue accent and pill-shaped labels that highlight when checked.

I'm setting up each expense row with its description on the left, the amount on the right, and the payer and split details beneath, with a Remove button that carries the item's name and amount in its label. Deleting will happen immediately with no confirmation, and a status message will confirm the removal, possibly with an undo option.

I'm settling how names get handled: trimmed only, with internal spacing left alone, and capped at 40 characters via maxlength. Rendering will rebuild the lists from state using createElement and textContent, so user-entered names never go through innerHTML. After a deletion, focus will move to the next expense's remove button, or to the Expenses heading if the list is now empty.

I'm settling the validation rules: a description is required and capped at 80 characters, and names are compared case-insensitively after normalizing, with duplicate and empty-name errors shown inline. Money will be formatted as CAD with negative balances shown as absolute amounts, so the wording carries the direction instead.

I'm settling the balance wording: a positive balance reads as "is owed", a negative one as "owes", and zero as "even", with the bar marking each person's standing. I'm also drafting short page copy for the header tagline, the section intros, and the footer.

I'm laying out the transfer rows next: the payer's name, "pays", the receiver's name, and the amount on the right, with flex wrapping and overflow-wrap so long names don't break the layout at 360px.

I'm settling the Settle up card as the one inverted block, with a harbour background and cream text, so it reads as the answer. The transfer rows will show each payer, "pays", the receiver, and the amount in bold sans, with a subtle signal-coloured rule marking each as an action. I'm also checking the contrast of the signal accent against the harbour background.

I'm settling on the Settle up card as a harbour-coloured block with cream text, since it has no focusable controls and so the focus ring isn't a concern there. For the header, I'm leaning toward a light paper background with a harbour wordmark, keeping the heavy dark blocks to just the one card, with a thin harbour rule beneath the stats as a waterline.

Now I'm settling the stats row for the header: a definition list with trip total, people, and expenses. On a narrow screen it sits in three columns, with the total given the wider share so the larger dollar figure fits.

Still writing styles...

Still checking the contrast ratios for the error and button colours.

Still writing styles...

Still writing styles...

Still writing styles...

Still writing the JavaScript, starting with the app setup and the state loader that checks saved trip data.

Still writing the amount parser, handling currency symbols and thousands separators before checking the number format.

Still working through the amount parser: it's checking the decimal places, rejecting anything too large, and converting the dollars and cents into whole cents, with zero or negative values turned away.

Still writing the JavaScript helpers, starting with the share calculation that splits each expense into whole cents across the selected people.

I'm wiring up the error handling around one shared helper, with a slot for the person-related errors and a clearing function that resets the invalid markers. Each inline message gets role="alert" and is linked to its field through aria-describedby, and I'm weighing whether the focus move plus the alert will announce twice.

I'm making sure the inline errors clear when the user edits a field, and that a submit resets them globally. I'm also noting that the status live region will announce the add-person result, with tests likely triggering it via fill and click or Enter.

Still writing the JavaScript, now wiring up the person removal, the expense count, and the split checkboxes.

I'm deciding whether the expense form should keep the last-chosen payer after an expense is added, since someone logging several expenses in a row might want that. I'm weighing that against the possibility that a test expects a reset, and I'm leaning toward keeping the payer selected.

Still writing the HTML shell, starting with the head and meta tags.

Still writing the HTML shell.

Still writing the HTML body: the header with the wordmark and tagline, then the main area with the summary, the people and expense sections, and the balance and settle-up panels.

Still laying out the main area: the summary, people and expense sections, then the balances and settle-up panels, with the trip tools row at the bottom.

Still writing the CSS for the cards and the settle-up block, with the harbour background and cream text.

I'm choosing the muted text colour for the Settle up card, a light grey-blue that keeps strong contrast on the harbour background. For the transfer rows, I'm using a grid with the names on the left and the amount on the right, with a faint light rule between rows. The amounts will use Plex Sans with lining and tabular figures so the numbers line up.

Still writing the expense layout, with the description and amount on one row and the meta and share lines beneath.

Still writing the expense markup, with the description, meta line, and share breakdown on the left and the amount and Remove button on the right.

Still writing the share description helper, grouping amounts by cents so each expense reads as either one equal amount or a higher and lower group.

Still writing the balance rendering, with each row showing what the person paid and their share, then a bar.

Now I'm working on the reset controls: a quiet "Start a new trip" button that reveals a confirmation with "Yes, clear the trip" and "Keep it" options, with focus going to the safer choice.

Now I'm writing the JavaScript's element references and the handlers for the reset flow: the "Start a new trip" button reveals a confirmation, and "Keep it" returns focus to the start button.

Still writing the error helpers: clearing old messages and the invalid markers, and restoring each field's original hint in aria-describedby.

Still writing the error helper, wiring each invalid field to the new message through aria-describedby.

Now I'm writing the person-submit handler, checking for an empty name first and then whether the name already exists, case-insensitively.

Now I'm working out how the expense form should keep its payer and split choices when the people list changes.

Still writing the JavaScript helpers for the expense form: the payer dropdown is rebuilt from the people list, keeping the previous payer if they're still there, and the split checkboxes are rebuilt too.

Now I'm writing the expense submit handler, starting with the trimmed description, the parsed amount, the payer, and the checked split people.

Still writing the error helper for the expense form and the delete handler, saving the list after each change.

Still writing the list formatting helper, using Intl.ListFormat when it's available and a manual fallback otherwise.

Still writing the CSS base rules: resetting margins and list styles, setting the IBM Plex Sans font stack, and adding the centred wrapper with responsive side padding.

Still writing the summary strip CSS: a grid with the trip total, the people count, and the expense count, each with a small uppercase label above a large serif value.

Still writing the form styles: labels and legends in bold harbour blue, with full-width text inputs and selects that have a white background and rounded corners.

Still writing the button styles: primary and secondary buttons in signal and harbour colours with hover states, and a quiet outline variant.

Still writing the CSS for the split checkboxes, laying them out as a wrapping row with spacing between each one.

Still writing the CSS for the split checkboxes, with a tidy label and checkbox pair and a soft fill once each one is ticked.

Still writing the CSS for the balance rows: the key above them splits into owes, even and is owed, and each row starts with a header line.

Still writing the bar styles: a relative track with a fill that grows from a centre line, where the fill's minimum width keeps small balances visible.

Still writing the transfer rows for the settle-up card, with the names on the left and the amounts on the right.

Still writing the CSS for the settle-up card, with a signal-coloured top border and a short note above the transfer rows that says how many payments are left.

Still writing the CSS for the settle-up empty state and the amount input, with the dashed border and light text, plus the hidden-attribute rule.

Still writing the CSS for the money input and the page layout, including the heading hierarchy with the app title first and a level-two heading for each section.

Still writing the JavaScript setup, with the storage key and the money formatter for CAD amounts.

Still writing the JavaScript load function, reading the saved trip from local storage and falling back to an empty trip if nothing is there.

Still writing the load function, checking each saved expense and keeping only the ones whose payer and split people are still on the list.

Still writing the balance calculation, tallying what each person paid against their share and then netting the two.

Still writing the expense list's focus handling, so that after a delete the focus lands on the nearest remaining delete button or the expenses heading.

Now I'm wiring up the remove-person button with an accessible label and keeping its icon hidden from screen readers. If someone is still part of an expense, I'll show an error in the person slot asking them to remove those expenses first, instead of removing them.

Still writing the JavaScript for clearing errors: a document-level input and change listener clears the messages, so a fixed form no longer shows a stale error.

Still writing the logo SVG, drawing the hull and waterline shapes for the mark.

Still writing the logo and the copy for the masthead, people section, and expense form labels.

Now I'm writing the footer note and the copy for the balances and settle-up sections, with a line explaining that owing is a normal part of sharing costs.

Still writing the person form markup: a labelled name input with an add button beside it, plus an error slot underneath.

Still writing the JavaScript render helper for the people list, building each entry with its name and a remove button.

Still writing the button for removing a person, with an aria-label naming them and a hidden-from-screen-reader X icon, then attaching the click handler and appending the entry.

Still writing the JavaScript render for the people list, adding a remove button per person and toggling the empty-state message.

Still writing the CSS for the page's finishing touches: the masthead laid out side by side on desktop and stacked on mobile, plus minimum widths on grid children so nothing overflows. Next I'm checking colour contrast for the settle-up card and settling on the remove button's colour and focus ring.

Still writing the page's HTML, wrapping up the markup before it's all handed back as one file.

