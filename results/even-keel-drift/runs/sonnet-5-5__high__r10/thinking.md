I need to put together a complete HTML file, so I'm planning the data model first. Expenses will hold a description, an amount in cents, the payer, the people in the split, and a timestamp, with shares divided among the selected people in trip order and leftover cents going to the first of them. I'm also working out how balances are signed, since each one is the amount paid minus the share owed.

I'm settling on a greedy match of the largest creditor against the largest debtor, which keeps transfers to at most n-1, with deterministic tie-breaking. For amounts I'm leaning toward a text input with decimal input mode, accepting digits with up to two decimal places and an optional leading dollar sign, and rejecting zero.

I'm settling the validation behavior now: each form shows its error under a shared test id, and only one error is visible at a time, so I clear the other form's message when one appears. Errors clear on a successful submit, and rejected input stays in the fields without re-rendering them. For the split checkboxes, a newly added person starts checked, and existing checked states are kept when the list changes.

I'm working out how the split checkboxes and payer select behave across re-renders: the selected set stays in memory, new people start checked, and the payer keeps its value. I'm also deciding that the expense form should be hidden until at least one person exists, rather than disabled.

I'm still weighing whether to disable the expense form when there are no people, but a disabled button would make Playwright clicks wait, so I'll leave it enabled and show an error instead. I'm also settling the validation order (description, amount, payer, split) and the error messages for each, with split names used as keys when they're unique case-insensitively. Last, I'm sketching a two-column layout with people and the expense form on the left and balances, settle-up, and the expense list on the right.

I'm laying out the page structure now: a header band, then a mobile stack of people, expense form, settle-up, balances, and the expense list. On desktop the left column holds people and the expense form, while the right column leads with settle-up, then balances and expenses. I'm also checking whether the warm off-white background and a harbour navy header give enough contrast for the signal-red primary action.

I'm checking the colour contrast now: the signal red works for white button text, but the off-white background is borderline, so I'll keep the key text on white cards. For the balances, I'm weighing whether to show owed amounts in a calm sea green rather than alarming red, since owing money should read as ordinary.

I'm weighing a primary-action color that won't read as a warning, so I'm testing whether a Signal-colored button with white text holds up for the main call to action while the header stays harbour navy.

I'm settling the balance display as a diverging bar chart around a central keel line, so an even balance sits on the line. Owed amounts extend right in harbour navy and owing amounts extend left in signal red, with bar width scaled to the largest absolute balance. The amount text carries the information, so the bars can stay decorative.

I'm setting the balance rows to show a name, an amount on the right, and a bar spanning the full width below, each row carrying its person and cents values for the tests. The transfer lines will read like "Ana pays Ben $12.00", with separate empty-state messages for when everything is even and when no expenses exist yet. I'm also starting to weigh the typography, with a serif for headings and a clean sans for the rest.

I'm settling the typography with Fraunces for headings and Hanken Grotesk for the body, with tabular numerals for the money and system fallbacks, loaded through a preconnected link. For the header I'm planning an "Even Keel" wordmark with a small aria-hidden boat mark, plus a line about owing being a normal part of travelling together.

I'm deciding to show each expense's split with exact per-person amounts, like "Ana $3.34, Ben $3.33", so the names always appear and the leftover cents are visible.

I'm leaving names as plain comma-separated text in each expense row, skipping the per-person share amounts. I'm also keeping delete as a direct action with no confirmation or undo, since a test clicking it should see the row vanish right away. Last, I'm sorting the expense list so the newest entries come first.

I'm moving on to how the app stores and settles things: saving to localStorage under a versioned key with validation on load, and settling debts by always pairing the largest creditor with the largest debtor so there are at most n-1 transfers. For rendering, I'll use escaped innerHTML and keep inputs out of re-renders so focus is preserved, re-rendering the split checkboxes only when the people list changes.

I'm moving the focus to the Expenses heading after a delete, since the removed row would otherwise drop focus. For the add-person form, I'll keep focus in the input after a successful add, put errors in a persistent polite live region, and link the input to its error. Both forms will use real submit buttons so Enter works, with novalidate so my own messages show instead of browser prompts.

I'm adding the split controls: a fieldset with a "Split between" legend, quick select-all and clear buttons, and chip-style labels around native checkboxes so the focus ring and touch targets stay usable. Changes to the split checkboxes will update the selected set, and the payer select will keep its value.

I'm giving each person an initials avatar in a dark palette colour so white text stays readable, and I'm marking the avatar aria-hidden so the list item's text is just the name.

Now I'm writing the CSS, starting with the colour variables: a harbour navy, signal red for the main action, and a warm paper background with a dark ink for text.

I'm working out the layout CSS now: the header sits outside the main element, and the grid gap spacing is next.

Still styling the layout...

I'm styling the balance rows now: each shows a name and an amount, with a bar centred on a keel line, owed amounts extending right and owing amounts extending left, scaled to the largest absolute balance.

I'm sketching the empty states and a footer with a small saved-on-this-device note and a "Start a new trip" button, leaning toward adding that button since it's handy even if it's a bit beyond the core scope.

Still writing the script...

Still writing the script...

Still writing the amount parser...

Still writing the validation for people's names, checking for empty input and for duplicates ignoring case.

Still writing the error handling and escaping for the page.

Still writing the render functions for the people list, the split controls, expenses, balances, settle-up and stats.

Still writing the transfer list markup, with each row showing the payer, the receiver and the amount.

I'm working out the form layout now, planning the fields stacked on narrow screens and switching the amount and payer to a two-column grid once there's room for it.

Still writing the form markup, with the person form as an inline input and button that wraps on narrow screens, and the split chips as labels around native checkboxes.

Still writing the markup...

Still writing the footer and the storage fallback, then the balance bar maths: scale each bar to the largest absolute balance.

