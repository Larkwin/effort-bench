I'm setting out to build a complete HTML file, and I want the plan tight. The people section needs trimmed, non-empty, case-insensitive unique names, with any error shown inline. The expenses need validated descriptions, amounts, payers and splits, with integer cents and leftover cents going to the selected people in trip order.

I'm weighing whether to let people be removed, and leaning toward allowing it only when they aren't part of any expense. I'm also considering a reset button with a confirmation, though I may leave that out. The checks I need to cover are the balance values, the settle-up count with at most n-1 transfers, CAD formatting, localStorage, empty states, a 360px layout, and accessibility.

I'm weighing whether to let people be removed and leaning toward allowing it only when they have no expenses. I'm wondering if a removal button inside each person's list item would break an exact text match on the name, so I'm considering whether the test id should go on a narrower element holding just the name.

I'm settling the people list so names stay as plain text, with the avatar initial drawn by CSS rather than inside the element's text. I'm keeping person removal out to avoid extra text in the list items. When a person is added later, they show up checked in the split options, and I'll keep the existing checkbox states and payer and input values as they are.

I'm settling the default payer as the first person in the list, and I'm going to keep the amount check to plain decimals with at most two places and a value above zero.

I'm deciding how to handle the amount field: it'll be a plain text input rather than type=number, so invalid entries like "abc" or "-5" reach my own validation instead of breaking the input. For the math, I'll convert the string to integer cents by splitting on the decimal point, avoiding floats entirely, and I'm setting a sensible upper cap so the cent values stay safely within integer range.

I'm working out how to show the form error: one message element with data-testid="form-error" that only appears while there's an error, plus aria-invalid and aria-describedby on the inputs. Once the user fixes the problem and submits successfully, the error clears.

I'm deciding the empty-trip case: the form stays visible, and submitting with no people shows a "Add people to the trip first." error. I'm also deciding to avoid a maxlength on names so long names just wrap.

I'm working out how the split shares and balances get computed: each expense is stored with its cents and the names it's split among, kept in trip order, with the remainder cents going to the first few selected people. Balances come out as signed integer cents per person, and settle-up uses a greedy pairing of the largest debtor and creditor so it never needs more than n-1 transfers.

I'm settling how expenses are displayed: each line shows who paid and who it was split between, plus each person's share, with the leftover cents visible when the split is uneven.

I'm settling the design direction now: a steady, honest look with a harbour navy as the main colour, and I'm keeping it quietly confident rather than flashy. For removing an expense, I'll add a Remove button with a specific aria-label, move focus sensibly afterward, and show a small "Removed" status with an Undo option instead of a confirmation step.

I'm settling on a warm off-white background with white surfaces and dark ink, using harbour navy for buttons and headers. I'm keeping the signal orange sparing, mainly for focus rings, since it still clears contrast for non-text elements. Owing money isn't treated as a problem, so balances won't be shown in red; owed and owing amounts will use neutral colours and plain wording instead.

I'm landing on a type pairing next, weighing a few serif options for the headings against a cleaner sans for body text.

I'm weighing a type pairing now: a sturdy serif like Source Serif 4 for headings, with Public Sans for the interface text since it's plain and honest, and I'll make sure its numerals are tabular so the amounts line up.

I'm sketching the page layout now: a header with the "Even Keel" wordmark and a short tagline, plus a quick trip summary of total spent, people, and expenses. On desktop I'm thinking of two columns, with the forms on the left and balances and the expense list on the right, while on mobile the order should be people, then adding an expense, then settle-up, then the expense list, so the result is visible right after submitting.

I'm laying out the empty states now: a short line for no people yet, a hint that someone has to be added before logging an expense, and a friendly note when the expense list is still empty. The balances section will also need its own message for when there's no one to show.

I'm laying out the empty states and the balance wording now: "Gets back" for positive amounts, "Owes" for negative ones, and "Even" for zero, all in plain text without red. I'm also sketching how the transfers will read, like "Ben pays Ana $12.00", and leaning against a mark-as-paid checkbox since that would clash with the balances.

I'm weighing a "Mark as paid" button that would log a repayment as an expense, but I'm leaning against it to keep the code simpler, since people can settle up outside the app.

I'm adding a copy-to-clipboard button for the settle-up list, with a fallback in case the clipboard API isn't available. I'm also adding a "Start a new trip" reset in the footer, using a confirm prompt, and saving the trip to localStorage inside a try/catch with validation of the loaded data. For focus rings, I'm using a 3px Signal outline with a 2px offset so it stays visible against the light background.

I'm settling the header as a harbour band holding the trip totals, with a light wave line, and the reset button going in the footer. For the checkboxes I'm leaning toward native inputs in harbour accent within chip-style labels, keeping them visible so they stay easy to check.

I'm settling on the colour palette now: a harbour navy for the main tones, a lighter navy tint for surfaces, and a darker shade for hover states. For error text I'm leaning toward a deeper signal red, since the lighter one falls short of contrast on the off-white background.

I'm picking the colours for the balance bars now: harbour navy for amounts owed to someone, and a lighter harbour tint for amounts owing, both calm and non-alarming. Each balance row gets a track with a centre line, with bar length scaled to the largest amount.

I'm planning the responsive layout now: a two-column grid from 900px up, with min-width handling so long names and descriptions wrap cleanly. The expense form will sit the amount and payer side by side on wider screens, with a "$" prefix and "CAD" suffix on the amount, and I'm working out a live preview of each person's share under the split.

I'm working out how a split preview should read: an even split gets a simple "each" line, while an uneven one names who gets the extra cent. I'm also keeping the expense list compact, with the payer and who it was split between on one line and the shares shown only when they're uneven.

I'm deciding how to surface status and errors: the inline error messages will be a live alert region, and status updates like "Added Ana" or "Expense added" will be announced too. I'm also using Intl.ListFormat to join names, with a fallback for older browsers.

Now I'm sketching the money formatting and the settle-up copy button, with a "Copied." status once the text is on the clipboard.

Writing the load function next, with a try/catch around the localStorage read and a check that the saved people and expenses are the right shape.

Still writing the load and validation logic...

Still writing the balance and settle-up logic...

Still writing the balance and settle-up logic...

Still writing the settle-up and transfer logic...

Still writing the expense list and payer logic...

I'm working out how the expense list behaves after a delete: focus moves to a neighbouring item or the heading, and an undo option appears in the status area. I'll also announce additions through a polite live region, keep focus on the name field for quick entry, and give a new expense a subtle highlight that respects reduced motion. When there are no people yet, the expense form needs a short note explaining that someone has to be added first.

I'm settling the validation messages now: an empty name gets a short "Type a name first" note, and a duplicate name gets a line that keeps the existing name's casing and suggests a last initial. Description and amount errors will follow the same pattern, and the form will show one clear inline message at a time, focusing the first field that needs fixing.

I'm writing out the validation messages for the expense form, covering empty and invalid amounts, too many decimals, zero or negative values, and the no-people and no-split cases. For the amount parsing, I'm only stripping commas when they sit in proper thousands groups, so a European-style "12,50" doesn't get read as 1250.

Now I'm settling how the amount gets parsed: I'll split it into whole and fractional digits, reject anything with more than two decimal places, and turn a leading minus or a zero value into the "more than $0.00" message before converting to cents.

I'm finishing the amount parsing: the whole part gets its leading zeros dropped and anything over eight digits is rejected as too large, then I convert to cents and treat zero or negative results as the "more than $0.00" case. I'm leaving the typed input alone on error, and I'm moving on to the header, where the trip total sums every expense's cents. Next comes the CSS, starting with the font links and a harbour-toned header carrying a simple waterline mark and the "Somebody always pays first" tagline.

Now I'm laying out the header: a harbour-toned bar with the trip total, people count and expense count in a row of tabular figures, plus a thin signal line along its bottom edge. Next I'm styling the main cards with white surfaces, light borders and rounded corners, and giving each section a numbered heading in an outlined circle. The buttons will be solid harbour with white text at a comfortable tap height, darkening on hover.

Still writing the stylesheet: form inputs at a comfortable 44px height with a contrast-safe border, a signal-coloured focus ring and invalid state, and plainer labels and hints. Next I'm turning to the balance rows, laying out the name and amount in a grid with each bar track beneath.

Still writing the stylesheet: the expense list rows will lay out the description and metadata on the left with the amount and remove button on the right, and the settle-up cards get a light harbour tint with the transfer arrows and a signal-coloured centre tick.

I'm settling the section layout now: people and adding an expense sit in one column, while the balances, settle-up payments and the expense list sit in the other, stacking in that order on mobile. I'm also deciding to group balances and payments under a single "3 Settle up" heading with two subheadings, and to label the expense list "All expenses".

Now I'm writing the balance labels and the settle-up copy, with the person list using data attributes for the initials.

Still writing the stylesheet: the header, cards, buttons and inputs are laid out, and now I'm styling the balance rows, settle-up cards and expense list with their own sizing and spacing.

Still writing the people section markup: a heading with a numbered step, a name field with an add button, and an inline error line.

Still writing the expense form markup: a note for when no one has been added, a description field, and an amount field beside it.

Still writing the expense form markup: the amount field with its currency suffix and hint, the payer dropdown, and the split checkboxes with their shared-share preview.

Still writing the expense form markup: the amount wrapper gets a single focus ring, and I'm making sure the inner input also has a visible focus state.

Still writing the script: I'm defining a small helper that builds DOM elements from a tag, its properties and its children.

Still writing the script: I'm defining a helper that builds elements from a tag, its attributes and children, then rendering the expense list by reversing the stored expenses and giving each row its own share breakdown.

I'm working out the expense list rows now: the description and amount on top, then a line saying who paid and who it was split between. When the split is just one person, the line shows "For Ben" instead, and each row gets a Remove button labelled with its description.

I'm sketching the balance rows now: each one gets a name, a short status line, and a bar that runs out from the centre, rightward for money owed to the person and leftward for money they owe. The bar length scales against the largest balance, and a zero balance stays at zero rather than showing a negative sign.

I'm wiring up the transfer list as an ordered list, each item showing the payer, the visible word "pays", the recipient and the amount, with the arrow kept decorative. I'm also setting the header totals from the trip sum and the people and expense counts, and planning an undo for the last removed expense that stays until the next action. Reset will ask for confirmation, clear the saved state and return focus to the name field, and copy will build a plain-text summary for the clipboard.

I'm checking the person-name validation: trim the input but leave internal spacing alone, then reject a case-insensitive duplicate. I'm also wondering whether a rejected name should stay in the field so the user can fix it.

Still writing the script: I'm defining a function that rebuilds the payer dropdown from the current people list, keeping the previously selected payer when that person is still there.

Still writing the script: I'm making the payer dropdown show a disabled "Add people first" placeholder when the list is empty, and I'm tracking unchecked split names in a set that the "Everyone" and "No one" buttons reset.

Still writing the script: I'm defining the share preview, which shows one amount for everyone when the split is even and otherwise groups the higher and lower amounts by name.

Still writing the script: I'm finishing the share preview text and the focus handling after a delete, then adding the "is-new" highlight on newly added expenses and starting the reduced-motion styles.

Still writing the stylesheet: I'm setting the colour variables for the harbour, signal and paper tones, starting with the root custom properties.

Still writing the stylesheet: I'm defining the font variables, a box-sizing reset, and the base body styles on the paper background, and checking that the muted grey text still reads clearly against it.

I'm checking the colour contrast now: the muted grey text on the paper background works out to about 5.6 to 1, and the white text on the harbour header comes to roughly 11.8 to 1, so both are comfortably readable.

Checking the contrast numbers for the focus ring: the signal colour on paper comes out around 4.4 to 1, which clears the 3 to 1 threshold for focus indicators, and the harbour-soft card background works just as well.

Still writing the masthead styles: the header gets a harbour background with a signal-coloured bottom border, and the brand title uses the serif face.

Still writing the masthead styles: the stats block shows the trip total and counts in a wrapping row, and I'm sketching a small hull-and-waterline brand mark beside the title.

I'm drawing the brand mark as an SVG now: a white hull shape, a signal-coloured keel underneath, and a sail above it.

Still writing the stylesheet: I'm laying out the masthead's inner wrapper and the two-column grid that collapses to one column on small screens, with the cards sharing a common padding and border.

Still writing the stylesheet: I'm finishing the step badge and heading styles, and I'm leaning toward a center alignment for the card headers.

Still writing the stylesheet: I'm setting up the form field styles, with full-width inputs and selects on white, a muted border, and a signal-coloured focus ring, plus an error state for invalid fields.

Still writing the stylesheet: I'm styling the money input wrapper with a signal-coloured focus ring and error state, and I'm starting the button styles.

Still writing the stylesheet: I'm styling the buttons, with a primary harbour fill and a quiet outlined variant, plus a smaller size for compact actions.

Still writing the stylesheet: I'm adding the chip styles, with pill-shaped labels, a harbour-line border and a minimum height so the tap targets stay comfortable.

Still writing the stylesheet: I'm styling the chip checkboxes and the selected state, and adding a fallback so the focus ring only hides the inner input outline when the browser supports `:has`.

Still writing the stylesheet: I'm laying out the split-share controls, with the chip list followed by small "Everyone" and "No one" link buttons below it, since the narrow width won't fit them beside the legend.

Still writing the stylesheet: I'm styling the link-style buttons, with no background or border, an underline and a harbour-coloured label, and adding the form error banner with a signal-coloured accent bar.

Still writing the stylesheet: I'm styling the person chips, with a circular initial badge drawn by a pseudo-element, and I'm wondering whether screen readers would read that generated text aloud.

Still writing the stylesheet: I'm weighing how to label the person initials, and I'm checking whether screen readers would pick up CSS-generated text, so I'm considering a fallback content declaration with an alternate-text form.

Still writing the stylesheet: I'm styling the expense list and its rows, with a grid layout and a divider between entries, and setting the first row's top padding.

Still writing the stylesheet: I'm styling the expense rows, with the description and amount on the first line, the meta and share details below, and the remove button aligned to the end of the row.

Still writing the stylesheet: I'm styling the balance rows, with the name and status on one line and the paid and share details beneath, plus a centre-line bar that fills toward the owing or receiving side.

Still writing the stylesheet: I'm adding the transfer rows, with a flex layout and a light background, and styling the names and the bold amount.

Still writing the stylesheet: I'm styling the footer with its saved-in-browser note and a reset action, and I'm checking how the subsection headings sit in the layout.

Still writing the stylesheet: I'm adding the people list, the person chips with their initial badges, and the empty state with its dashed border.

Still writing the script: I'm setting up the currency formatter, the list joiner and the state loader, and I'm preparing a small helper for building elements.

Still writing the script: I'm adding a small helper for building elements, with attributes set as properties, event listeners and text nodes.

Still writing the script: I'm wiring up the error helper so it can show a message, mark the offending field as invalid, and move focus to it, then clear those states again when the form is fixed.

Still writing the script: I'm making the expense submit handler clear any previous error first, and I'm leaving focus where it is when there are no people to pay, since the error banner will announce itself.

Still writing the expense submit handler: I'm validating the description, amount, payer and split in turn, and showing the first error inline with focus moved to the offending field.

Still writing the script: I'm parsing the amount next, stripping any leading dollar sign and trailing CAD before converting it to integer cents.

Still writing the script: I'm parsing the amount, stripping a leading dollar sign and trailing CAD, and treating commas in thousands as separators.

Now I'm adding the person-name validation, so an empty name gets an inline error.

Still writing the script: I'm adding the person-add handler, which rejects an empty name and any name that already exists case-insensitively, then saves the new person, clears the input and refocuses it.

I'm setting up the expense removal path now, so deleting a row records it for undo, re-renders the lists and balances, and shows the undo notice.

Still writing the script: I'm finishing the balance computation and the settle-up rows, scaling each bar against the largest balance.

I'm working out the settle-up messages now: an empty state when there are no people, a prompt to log an expense when there are none yet, and a note that everyone is even when no transfers are needed. The copy button only appears when there are payments to share.

I'm sorting out the empty-state copy now, with a line for when no one has been added and a note that the balances wait for people, plus a summary block in the header and a copy-to-clipboard settle-up text.

Still writing the script: I'm adding the id helper, falling back to a timestamp plus random string where randomUUID isn't available. I'm also adding the new-item highlight animation, and reduced-motion rules to switch it off, and I'm giving expense rows a negative margin with padding so the background shows.

Still writing the stylesheet: I'm tightening the card padding and negative margins so the expense row highlights fit, and adding a chevron arrow to the select fields.

Now I'm writing the summary block for the trip total, with the page metadata and favicon in place.

I'm wiring up the split checkboxes so a change updates the excluded set and clears any error, then refreshing the preview. I'll read the actual checkbox states for the split, so the selection stays right even when the form is rebuilt, and I'm adding a "3 of 4" count to the split legend.

Still writing the script: I'm setting up the people renderer so each name becomes a list item with its initial, and the empty-state message shows when nobody has been added.

Still writing the script: I'm filling the payer dropdown from the people list, falling back to a disabled "Add people first" option when the list is empty. I'm also building the split checkboxes so each person's checked state follows the excluded set.

Still writing the script: I'm rendering the expense list newest first, and I'm hiding the empty-state message whenever there are expenses.

Still writing the script: I'm building the expense rows, working out each person's share and listing everyone it was split between.

Still writing the expense rows: I'm adding the remove button, and I'm laying out each row's description, amount and the share breakdown.

Still writing the expense rows: I'm placing the amount in the second column and the action buttons at the bottom right, with the description and payer line on the left.

Still writing the script: I'm rendering each balance row as a bar scaled against the largest balance, labelled "Gets back" or "Owes" with its amount.

Still writing the script: I'm rendering each balance row with a bar scaled against the largest balance, and the label reads "Gets back" or "Owes" with the amount, and "Even" when it's zero. Each row also carries the person's paid and share totals and the name as data attributes.

Still writing the script: I'm wiring the settle-up transfers into an ordered list, then updating the header stats and the announcement text.

Still writing the script: I'm wiring the preview text so it tells the user who covers what share as the amount and split change.

Still writing the script: I'm finishing the preview text, which shows each person's share when the amount divides evenly and otherwise says who gets the extra cents.

I'm skipping the masthead status line, since it isn't needed, and I'm ready to write the full file now.

