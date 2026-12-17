I'm settling on the visual palette: a deep harbour blue and a signal red-orange on warm off-white paper. Since owing is a normal state here, I'll avoid treating negative balances as alarming, keeping red for sparing accents and giving owed amounts a calmer teal-ish tone.

I'm checking the contrast of Signal #C2462B against white and the paper tone, and it works for a white-on-red button, though it's a bit tight on the paper for body text. So I'll use a darker red for error text and keep Signal for the button and accents. Harbour will carry the primary buttons, and I'm weighing whether the focus ring can stay visible on the paper background.

I'm picking Fraunces for headings and Instrument Sans for body text, with tabular numbers so the money columns line up. The layout will have a header with the "Even Keel" wordmark and a summary strip, and on desktop a two-column grid, though I'm still working out the mobile order for the settle-up section.

I'm sketching the balance display as a centred zero line, with each bar running left for amounts owed to someone and right for amounts owing, in a calmer teal against a warm ochre. I'm also deciding to leave out removing people, and instead add a "Start a new trip" button in the footer that asks for confirmation inline rather than using a browser dialog.

I'm settling the input parsing: I'll use a plain text field so partial entries like "12.345" are handled by my own validation, accepting a leading dollar sign and only stripping commas when they sit in proper thousands groups. Amounts will be converted to cents by splitting the dollars and the up-to-two decimal digits, so the arithmetic stays exact.

I'm settling how the expense splits and settle-up work: remainder cents go to the selected people in the order they joined the trip. For settling up, I'll match the largest debtor with the largest creditor each time, which keeps the number of transfers to at most one fewer than the number of people. Error messages will appear inline only while they're needed.

I'm working out how the error messages are shown: a live region that gets a paragraph with a test id only while there's an error, with inputs marked invalid and linked to it. Errors will clear once a submission succeeds or the user edits the field. For the add-expense form, I'm leaning toward keeping the button enabled even with no people, so a missing-payer error appears on submit.

I'm settling how the form validates its fields, checking the first error and focusing that input while keeping what the user typed. For the payer and split controls, I'll keep the current selections when rebuilding, reset the split to everyone after an expense is added, and default the payer to the first person.

I'm settling how the expense list reads: each item shows the description and amount, plus who paid and who it's split between, with the names listed out. For uneven splits I'll show the share as the two possible amounts rather than a single figure, and I'll put a Remove button on each item.

I'm laying out the balance rows so each one shows a name, a status, an amount, and a bar scaled to the largest balance. For the transfers, I'll show them as "Ben pays Ana $12.50" lines.

I'm writing out the empty-state messages for people, expenses, balances, and settle-up, plus the trip total summary and the harbour header band. I'll also set the money formatting and the CSS variables.

I'm checking the palette's contrast ratios: the muted ink on the paper background comes out comfortably readable, and the ochre bar colour is fine for a non-text element. I'm also planning the pill labels so the "is owed" and "owes" states are easy to tell apart, and settling how the layout stacks on a narrow 360px screen.

I'm working through the form styling now: a 44px minimum height on inputs with 16px text, and a split checklist rendered as label-wrapped pills that shows a hint when there are no people yet. I'm also setting a visible 3px focus outline in Signal on keyboard focus, with the checkbox outline kept on the input itself and its accent colour set to harbour. For the primary actions, the "Add expense" button gets a Signal background with white text, while "Add person" uses harbour, both darkening on hover. Last, I'm sketching an inline SVG logo of a hull above a keel line with a small triangle below, to stay close to the balance idea.

Writing the amount parser now...

Writing the parser's validation next, then the per-person share calculation.

Writing the settle-up and error-handling helpers next, then the render functions.

I'm wrapping up the form's error-focus behaviour, then adding a two-step reset in the footer. Balance bars will fill from the centre line, left for amounts owed and right for amounts owing, and I'll write the HTML next with long names wrapping and field length limits.

The trip total and the people and expense counts go in the header band, with the total set large in the display serif. Next I'll write the full code carefully.

