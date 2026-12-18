I need to put together a complete HTML file and take care with it, keeping the design clean but not overbuilt. The core state will be a list of people and a list of expenses, each expense holding a description, an amount in cents, a payer, the names it's split among, and a timestamp, with names serving as unique keys. I'm also weighing whether removing a person should be allowed, since that gets messy once expenses reference them, so I'm leaning toward skipping it or only permitting removal when no expenses involve that person.

I'm settling on how shares get split: the amount is divided evenly among the selected people, and any leftover cents go to the first few people in trip order. For the amount field, I'm planning to accept plain decimals with at most two places, parse them as strings into cents to avoid float errors, and cap the size so it stays within safe integer range.

I'm working out the validation behavior now: the error messages should only exist in the DOM while there's an error, with live-region announcements and aria attributes on the inputs. On a bad expense I'll keep what the user typed, but after a successful add I'll clear the description and amount, keep the payer, and reset the split back to everyone selected. A newly added person should be checked by default, so I'm tracking the selected split set in JS and updating it when people are added.

I'm settling the payer field next: if there are no people yet, the expense form stays visible with a note, and submitting gives an "add people first" error. The validation checks description, amount, payer, and split in that order, with a specific message for each.

Now I'm settling the expense list: it will show the description, the amount, who paid, and who the cost is split between, with the newest entries first. I'm leaving out an undo option to keep things simple, so removing an expense happens right away and a live-region message announces it.

Now I'm settling the balance display: each person gets a line showing what they're owed, what they owe, or that they're settled up, with the amount shown as text rather than relying on color. I'll keep the owing side in a neutral tone instead of alarm red, and reserve the accent color for actions.

Next I'm settling the layout, with the header showing the total trip spend and expense count. The balance bars will be a centered diverging chart with owed amounts to the right and owing to the left, and the settle-up list will use plain "pays" sentences, with specific empty-state messages for both the no-expenses and even-balance cases.

Now I'm planning the page structure: a header with the keel wordmark and a tagline, then a two-column desktop layout where the left side holds People and the new-expense form, and the right side holds the settle-up list, balances, and expenses. On mobile it collapses to a single column in the order people, expense form, settle up, balances, expenses.

I'm picking the type pairing now, with Fraunces for headings and Public Sans for body text, using tabular numerals so the money figures line up. Next I'm choosing the palette: a harbour navy for the base, a paper-toned background, a muted grey for secondary text, and a signal orange kept for actions, which I still need to check against white for contrast.

I'm checking the contrast ratios for the palette now: the signal orange comes out around 5.0 against white, which works for button text, but it drops to about 4.4 on the paper background. So for text on paper I'll use a darker orange, and I'll test the teal for the owed amounts against white as well.

I'm settling on focus styling now: a three-pixel outline in the harbour navy with a small offset, with the header kept free of interactive elements so there's nothing on the dark surface to override. For the checkboxes I'm leaning toward chip-style labels at least 44 pixels tall, keeping the native input inside so it stays accessible.

I'm making the person list items show the name only, with the avatar initial drawn through a CSS pseudo-element so it stays out of the text content. I'll also keep the add-person form submitting on Enter, with the button as a submit control tagged for tests.

I'm covering how errors get shown: each form gets a persistent aria-live container, with the error message inserted into it, and the offending field marked aria-invalid and focused. Duplicate names will get a specific message, the name input will cap at 40 characters, and the expense form will also be a real form with novalidate so Enter submits.

I'm settling how the payer and split fields get built: option values go through an escape helper so names with quotes don't break the markup. The split checkboxes will be tracked in a set in memory, updated on each change and rebuilt only when people are added or a submit happens. I'm also weighing a select-all/none toggle placed in the legend row, outside the checkbox container so it doesn't get counted with the people.

Next I'm settling the split controls: a single toggle sits outside the checkbox group, reading "Select everyone" when not everyone is picked and "Clear all" otherwise. I'm weighing a live per-share preview under the amount, but I'll skip that for now and instead show each person's share in the expense list.

I'm settling the expense list display now: each entry will show the amount per person as a small chip beside their name, so the split is visible at a glance. I'm also making sure the money formatting uses a single helper that turns cents into a dollar string.

Now I'm working out the balance math: each expense adds its cents to the payer and splits the shares among the selected people in trip order. Sanitizing the loaded data comes next, dropping any expense whose payer or split names are missing from the people list.

I'm settling the settle-up list and balance rows next, each with its own data attributes for the amount, names, and cents. The header gets a small boat mark, the "Even Keel" title, a calm tagline, and totals for spend and people, with the helper text under settle-up carrying the reassurance that owing a little between friends is normal.

I'm deciding to place everything inside the main element, with the masthead as a header element inside it, since the inputs sit within the app wrapper anyway. Section headings will be h2 elements tied to their sections through aria-labelledby. For the delete buttons I'll use visible "Remove" text with an aria-label that names the expense, and the tests can find them by test id.

I'm settling the expense list's focus and status behavior: after a removal, focus moves to the expenses heading, and a successful add announces itself through a screen-reader-only live region. For the CSS, I'm setting 16px base text with 44px-tall inputs, soft card surfaces with thin borders, and a spacing scale running 4 through 32.

Still writing SVG code...

Still writing the balance bars and layout...

Still writing the empty states and the expense form's payer note...

Still writing the app's state handling and split controls...

Still writing the app's state and parsing logic...

I'm checking the amount parsing now: empty input gets a prompt, a negative value gets a "greater than $0" message, and anything that isn't a plain number gets a format message. I'm also setting a limit of two decimal places, so a value like 10.000 is rejected even though the extra digits are zeros.

Still writing the input parsing and error handling...

I'm settling the error display now: errors will stay visible until the next submit rather than clearing as soon as someone types, so the message doesn't disappear while they're still working through the field.

Writing the persistence and footer now, with a small "Start a new trip" button that asks for confirmation first. Then I'm moving on to the CSS.

I'm settling the font pairing next, Fraunces for headings and Public Sans for body text, loaded from Google Fonts. Buttons will come in two styles: a primary rust-colored button with a darker hover, and an outlined secondary in harbour blue, all at least 44px tall. Focus rings will be a 3px harbour outline with a small offset so they stay visible on the paper background.

Next I'm checking contrast for the form borders and muted text against the paper background, and both come out comfortably readable. Reduced-motion needs are covered with minimal transitions, and I'm turning to how the layout should hold up at a 360px phone width.

Next I'm laying out the expense items: a top row with the description and amount, then who paid, then the share chips, with the remove button below. I'm using a grid with long text allowed to wrap so nothing overflows on narrow screens. After that I'll write the render functions, with one call that refreshes the people, payer, split, expenses, balances, settle-up, and stats.

Still writing the money helpers and share math...

Still writing the person form and error handling...

Still writing the settle-up transfer markup and the final write-up.

