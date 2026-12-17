I'm working out the design for a single self-contained HTML file. The main requirements are that people are added by trimmed, case-insensitively unique names with inline errors, and that expenses carry a description, a CAD amount, a payer, and split checkboxes that all start checked. Splits are computed in integer cents with the leftover cents going to the selected people in trip order, and the expense list is shown newest first with a remove button. Balances are also being shown with data-cents.

I'm weighing the color choices now: Harbour navy and Signal red-orange, with Signal kept for the primary action and brand accent rather than for negative balances, since owing money shouldn't read as danger. I'm considering a neutral balance treatment with a centre-line bar, and checking whether Signal on white meets AA contrast for error text.

I'm checking the contrast math for the error colour on the off-white background: Signal comes out just under the AA threshold there, so I'm moving toward a darker variant for error text.

I'm checking the contrast for a darker signal shade, #A8391F, against the cream background, which works out to about 5.75 and clears AA comfortably. I'm also confirming that white text on the Signal button, at roughly 5.0, passes.

I'm weighing the primary button colours: Harbour white-on-navy has high contrast, but I'm leaning toward keeping Signal as the single action accent, so the main Add expense button and the settle-up transfer arrow get Signal while Add person stays a solid Harbour secondary.

I'm settling the palette now: a warm paper background with a slightly darker card tone, a deep navy ink for text, Harbour for structure, and a muted slate for secondary text, which I'm checking against the paper background for contrast.

I'm finishing the contrast check for the paper background: the darker signal shade works out to about 5.65 against it, so that passes too. I'm also settling on a sea-green for amounts owed and a brass tone for amounts owing, keeping both off the danger red.

I'm settling the balance display now: rather than red for debts, owed and owing amounts both use Harbour tones, with owed shown as a solid bar and owing as a lighter tide-blue bar, so the words and signs carry the meaning. I'm also checking whether the balance amounts should show an explicit plus sign.

I'm settling the typography now: a sturdy, warm serif for the display headings and a clean grotesque for the body text, with tabular numerals so the money figures line up.

I'm settling the fonts now: Young Serif for headings and Hanken Grotesk for body text, with tabular numerals so the amounts line up. Next I'm sketching the layout, with a header and a small level-line logo, a summary of total spend, and the sections ordered from people to expenses to balances to settling up, stacking into a single column on phones.

I'm laying out the page so that on desktop the people list, expense form, and expense list sit in a left column, while balances and settle-up stay pinned on the right. On mobile everything stacks, with the results coming before the long expense list.

I'm sketching how the page will sit together: a summary strip at the top with the trip total, the expense count and the people count. Balances will be drawn as bars around a centre line, with each person's name and amount on one row and the bar beneath it, collapsing on narrow screens. Settle-up will list transfers like "Ana pays Ben $12.50", and show a plain "even" message when there's nothing to settle.

I'm deciding whether to include a copy button for the settle-up list, since it would be handy for sharing in a group chat, though the clipboard may not work from a local file. I'm also weighing a "Start over" reset with an inline two-step confirmation instead of a native dialog.

I'm deciding whether to allow removing a person, limited to people not involved in any expense, since typos in names are a real risk. I'm keeping the name text alone inside the person element, with the remove button as a sibling, so the name reads cleanly on its own.

I'm deciding to keep the remove button for people outside the name span, so the testid text stays clean, and I'm putting the balance and expense test ids on their row elements.

I'm settling how form errors appear: the message element should only exist while an error is showing, sitting inside a persistent live region so screen readers announce it. A successful add should clear the error, and I'm weighing whether a successful action in one form should also clear the other form's error, since tests might expect that either way.

I'm settling on clearing errors whenever a submission is attempted, since adding a person can make an expense error like "Add people first" stale. I'm leaving field-level errors in place until the next submit rather than clearing them on input.

I'm settling on clearing a form's error once the user edits one of its fields, so stale messages don't linger next to corrected input. The forms will use real submit handling so Enter works, with novalidate so my own messages are what show, and the amount field will be a text input with a decimal keyboard rather than a number input.

I'm settling how the amount gets parsed: I'll trim it, drop a leading dollar sign, and strip commas only when they sit in proper thousands groups. The result has to be a plain number with at most two decimal places, so something like "10.005" gets rejected, and a trailing dot such as "12." still counts as valid.

I'm settling the amount parsing with a regex that allows up to two decimal places, and I'm mapping each failure to its own message: empty, not a number, too many decimals, and zero or negative. I'm also weighing whether to cap the maximum amount to keep the cents arithmetic safe.

I'm settling the amount guard and the French-comma case: "12,50" will be treated as invalid with the number message. Cents will be built as whole dollars times 100 plus the padded fraction, so everything stays integer. For splits, I'll divide the cents by the number of selected people and hand the remainder cents out one at a time in trip order. Expenses will store people by id, and balances will be each person's paid total minus their share.

I'm working out how settle-up will pair debtors with creditors: I'll match the largest debtor against the largest creditor and transfer the smaller of their amounts, repeating until nothing is left, which keeps the transfer count under the number of people.

I'm weighing whether the payer select should start with a placeholder like "Choose who paid" or default to the first person; defaulting is less friction, but it risks logging an expense under the wrong name. I'm also settling how the form behaves with no people yet: it stays visible, and submitting it shows a message asking for people to be added first.

I'm settling the split controls: a fieldset labelled "Split between" with the checkboxes in their own div so the test id covers only the boxes, plus two small "Everyone" and "Clear" buttons kept outside that div.

I'm settling the split preview: once the amount is valid and people are selected, I'll show each share in cents, with the extra cent going to the first people in join order. If the amount divides evenly, it just shows one per-person figure, and a single selected person simply covers the whole amount.

I'm settling how the expense list reads: each entry shows who paid and the names it was split between, with a Remove button whose accessible label includes the description and amount, while tests will target it by test id. New expenses go at the top of the list, with storage kept in chronological order and rendered in reverse, and the data will persist under a versioned local storage key with a guarded load.

I'm settling how the balances and settle-up panels read when there's nothing to show yet: a short empty-state line when there are no people, another when there are no expenses, and a note saying everyone's even when the totals come out to zero.

I'm laying out the page: a harbour-blue header band with the wordmark and a small waterline mark, then a row of totals, with the main content set on a paper-coloured background in a ledger-style layout instead of generic cards.

I'm picking the color scheme for the results panel: a dark harbour-blue background with cream text, so the balances and settle-up read as the answer against the paper-coloured inputs. Owed amounts will be solid cream bars and amounts owed outlined in tide-blue, with a signal-coloured arrow for transfers, and I'm checking that the signal colour holds enough contrast on the dark blue.

I'm checking whether the signal colour stays readable on the harbour-blue panel, and it only reaches about 2.4:1 there. I'll try a lighter coral for the transfer arrows, which gets noticeably better contrast, and keep the word "pays" beside each arrow so nothing depends on colour alone.

I'm checking the contrast numbers for the palette: the cream text on the harbour-blue background comes out around 10.6:1, and the muted grey-blue for secondary text is about 6.9:1, both comfortably readable. The brighter coral I'm picking for the transfer arrows should clear roughly 4.6:1 on the dark panel, which is enough for the accent while "pays" still carries the meaning on its own.

I'm laying out the page grid, with the people and expense form in the left column and the sticky results panel on the right, and checking the tab order follows the DOM. I'm also considering how the sticky panel behaves when the balances list gets long enough to overflow the viewport.

I'm weighing a sticky results panel against its own height: on a short viewport the bottom could be cut off, so I'm considering a max-height with internal scrolling, which would need a keyboard-focusable region, versus dropping sticky altogether.

I'm dropping the sticky results panel after all, since the balances and settle-up together often run taller than a laptop screen and would need awkward internal scrolling. The results column will simply sit at the top of the page.

I'm settling the input styling now: fields about 48px tall with a mid-grey-blue border that clears 3:1 against the paper background, a warm off-white fill, and small corner radii to keep things sturdy. I'm also working out the focus treatment, with the ring colour needing to stand out on both the paper and the harbour-blue panel.

I'm settling the focus ring so it reads on both backgrounds: a Signal outline works on the paper, but it falls short of 3:1 on the harbour panel, so there I'll use a lighter tone. For the buttons, the primary one is Signal with white text, around 5:1 contrast, darkening on hover, with the secondary in harbour blue and cream text.

I'm sketching the people list as a wrapped row of numbered chips, where each chip shows its join position, the name, and a remove control, since that order matters for the leftover cents. I'm also planning the section headings as a serif title above a thin rule, with a short helper line underneath.

I'm writing the expense form copy now: plain labels like Description, Amount (CAD), Paid by, and Split between, with a hint under the amount and short error messages for a missing description or amount.

I'm deciding to show only one validation error at a time, since a test locator matching several error elements would fail in strict mode. The error goes beside the offending field with aria-invalid and aria-describedby set, and focus moves to that field.

I'm settling how validation errors show up: only one message at a time, placed beside the field that failed, with that field getting focus and its error linked through aria-describedby. Any new error clears the others, and the checks run in order: people first, then description, amount, payer, and split.

I'm writing the settle-up section as a short list of payments that brings everyone back to even, with each row reading "X pays Y" followed by the amount, and I'm fixing the wording of its helper line.

I'm moving on to the copy button for the settle-up list, which copies the "Ana pays Ben $12.50" lines and briefly shows "Copied" through a live region, and I'm hiding it when the clipboard API isn't available. Next I'm planning the expenses heading with its count, and the empty-state wording for when nothing has been logged yet.

I'm working out the balance bars now: each one's width scales to the largest absolute balance, with owed amounts filled cream and owing amounts outlined, and a small label above the track spelling out which side is which.

I'm now writing the HTML skeleton for the trip-splitting page, starting with the document head and the font links.

I'm now writing the HTML head, which pulls in the Google Fonts stylesheet and sets up the page's title and viewport.

Still writing the HTML layout...

I'm weighing whether the whole app, including the stats strip, should sit inside the main element, and I'm leaning toward keeping the brand header outside while the functional pieces stay inside main.

I'm dropping the idea of a separate stats strip and putting the trip total at the top of the results panel, so the header can stay slim: a paper-coloured band with the logo and wordmark in Harbour and a 2px Harbour rule beneath it.

I'm settling the CSS palette next, with a deep harbour blue and a signal red for accents on a warm paper background, and I'm sketching out the font and text colour tokens.

Still writing the stylesheet, now on the header band and the brand layout.

Still writing the SVG logo...

I'm adding the logo's mast and keel shapes, then setting up the grid layout for the page.

Still writing the stylesheet, laying out the page grid so the results panel spans the full height beside the people, form, and expense sections.

Still writing the stylesheet, now on the form field styling and the people input row.

Still writing the form styles, now on the checkbox chips for the split selection.

Still writing the stylesheet, now on the error message styling and how the contrast holds up on the paper background.

Still writing the stylesheet, now on the panel and its total display.

Still writing the balance rows, with the track and the centre-marked bar that fills out to the right or left.

Still writing the transfer list markup, with each row naming who pays whom and the amount.

I'm writing the expense list item markup now, with each row carrying its data attributes so the totals can be read back from it.

Still writing the expense list markup, with each row's description, payer and amount.

Still writing the expense list markup, now on the remove control and its tap target.

I'm deciding to clear the undo prompt whenever a person is removed, so it can't restore an expense that points at someone who's gone. I'm also clearing it when a new expense is added, and after a removal I'll move focus to the Undo button so it gets announced.

Still writing the client script, starting with the storage key and currency formatting.

Still writing the client script, now on the settle-up logic that pairs debtors with creditors.

Still writing the settle-up loop, pairing the biggest debtor with the biggest creditor each pass.

Still writing the amount parser, stripping the dollar sign and thousands separators before checking the number's format.

Still writing the amount parser, now on the decimal and negative-number checks.

Still writing the validation code, now on the amount parser's decimal and negative checks and the split preview.

I'm settling the error display: the form error goes in one slot beside the failing field, gets role="alert", and the field's aria-describedby points at it while keeping any hint id it already had. For the split group I'll focus the first checkbox instead of marking the fieldset invalid.

I'm making sure a stale error clears as soon as the user edits the form, and I'm checking that a re-submit with the same error still gets announced.

I'm normalizing the name by trimming it, and I'm checking for duplicates by comparing lowercased versions, leaving internal spacing as it is. Once the person is added, the input gets cleared.

Still writing the roster markup, with each person's number and name inside a list item.

I'm wiring up the expense submit handler, starting by clearing any old errors and bailing out with a message if there are no people yet. I'm weighing whether to focus the person-name input there, since adding someone would also clear the expense form's error.

I'm deciding where focus goes after an expense is added: moving it to the description field would bring the mobile keyboard back up, so I'm weighing that against keeping focus where it already is for keyboard users.

I'm settling how focus moves after an expense is added: if the submit came from Enter inside a text field I'll send focus back to the description, but if it came from clicking the button I'll leave focus where it is. Then I'm sketching the results panel, with a total, a balances list, a settle-up list, and a copy button that only shows when there are transfers.

Now I'm finishing the footer, with the copy and clear controls and a storage warning if saving fails. I'll make sure the styles hold up at narrow widths, with wrapping and min-width rules so long names and descriptions don't push the layout out.

Still writing the stylesheet, now on the base body styles and the font stack.

Still writing the stylesheet, now on the focus rings and the wrapper's side padding.

Still writing the button styles, with a solid harbour variant and a quiet variant for secondary actions.

Still writing the stylesheet, now on the roster list so each person's number sits beside their name.

Still writing the stylesheet, now on the roster chips and their number badges.

Still writing the stylesheet, now on the split checkbox chips and their checked state.

Still writing the expense list styles, with a grid that keeps each description and its amount on separate columns.

Still writing the panel styles, now on the panel's padding and the heading typography.

Still writing the stylesheet, now on the balance rows and their legend, with the "Owes" and "Is owed" labels marked as hidden from assistive tech.

Still writing the balance bar styles, with the track's centre marker and the name and amount row above each bar.

Still writing the transfer styles, with a flex row for each payment.

Still writing the stylesheet, now on the transfer rows and the copy button.

Still writing the stylesheet, now on the panel's balance bars and the transfer rows.

Still writing the storage loader, now on parsing the saved people and dropping any entries that are malformed or duplicate an earlier name.

Still writing the load routine, with the saved expenses checked against the known people and the split filtered down to valid ids.

Still writing the split and balance helpers, starting with how each expense's cents are divided among the selected people.

Still writing the balance and option-rendering code, starting with how the payer and split controls are rebuilt.

Still writing the option rendering, with the "No one yet" placeholder and the disabled payer select when there are no people.

Still writing the split preview, now on the message for an uneven split and how the leftover cents are assigned.

I'm now wrapping up the expense list: the newest entries come first, each showing who paid and who the split covers. For deletion I'm recording the removed expense and its position so an undo bar can put it back, and I'm moving focus to that undo button.

I'm moving on to the wiring for restoring a deleted expense and the status announcements, then the copy-to-clipboard plan with its fallback, and finally the clear-trip confirmation flow before rendering the results.

Still writing the person form, with a labelled name input and an add button beside it.

I'm writing the amount field as a plain text input with decimal input mode rather than a number input, so that arbitrary text can be entered and validated by the script instead of being blocked by the browser.

I'm writing the expense form's markup now, with a description field and a hint, then the amount field inside a money wrapper.

Still writing the expense form markup, with the amount field inside its dollar-sign wrapper and the payer select beside it.

Still writing the expense form's markup, now on the fieldset wrapper and its styling so the legend sits above the split checkboxes.

Still writing the markup for the panel's header, with the heading and its small label.

Still writing the results panel, now on the trip total block and the balance list with its axis labels.

Still writing the results panel, now on the settle-up section and its empty-state messages for when there are no people, no expenses, or everyone is already even.

I'm settling the balance helper text and deciding to let the layout speak for itself rather than adding a preachy line about owing money. I'm also setting the expenses heading with its logged-count label and a short footer note that the trip stays in this browser. Last, I'm making sure the expense submit path guards against a missing payer and moves focus back to the relevant field.

Still writing the expense form's markup, with the description and amount fields, the payer select, and the split checkboxes in their fieldset.

Still writing the roster markup, now on the delete button that is only offered for people who have no expenses yet.

Still writing the clipboard handler for the copy button.

Still writing the clipboard handler: it builds the list of payments as text, copies it, and shows a brief "Copied" or failure message on the button and in the status line.

Still writing the expense form's opening markup, with the empty state shown before anyone has been added.

Working out the exact relative luminance of white text on the Signal colour to confirm the contrast ratio.

Checking the white-on-Signal contrast, I get about 4.99:1, which clears the 4.5:1 threshold. The muted text on the paper background should also pass. The tide bar colour against the harbour background works out to roughly 5.1:1, so the non-text contrast is fine.

Writing the error display helper now: it clears any previous errors and marks the offending field as invalid.

Still writing the error helper, now on the focus handling for a missing payer and the aria wiring that links each bad field to its message.

Still writing the error helper and the layout CSS, with the empty-state copy and the trip-clearing footer for when there is data to remove.

Finishing up the write-up and wrapping the final layout pass.

