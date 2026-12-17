I'm planning out a single-file HTML app and going through its functional requirements. For the people section, names need to be trimmed, non-empty, and unique regardless of case, with an inline error shown on the form. Now I'm working through the expense fields: description, amount, payer, and how it gets split.

Now I'm going through the expense rules: equal splits in integer cents with leftover cents handed out in the order people were added, plus the newest-first list and inline rejection of bad input. I'm also working out the balance and settle-up requirements, where each transfer clears at least one person so there are at most n-1 transfers.

Now I'm weighing whether the amount field should be type="number" or type="text" with inputmode="decimal". A test that fills non-numeric text into a number input would throw in Playwright, so a text field with decimal input mode gives more control over rejecting bad amounts.

I'm settling on parsing the amount leniently: trimming whitespace and allowing a leading dollar sign, but only accepting commas when they sit in proper thousands groups. Anything else, like a comma used as a decimal separator, I'll treat as ambiguous and handle separately.

I'm deciding to reject amounts written with a comma used as a decimal separator, and to accept commas only in proper thousands groups. Amounts with more than two decimal places get rejected too, including ones like "10.500", to keep the rule simple. I'm also leaning toward rejecting exponent notation like "1e3" as an invalid number.

Next I'm settling the amount parsing: strip the whole and fractional parts with a regex, then compute cents as whole times 100 plus the two-digit fraction, so no floating-point math is involved. I'm also weighing whether to cap the whole-dollar part at nine digits to keep values safe, since the spec doesn't set an upper limit.

I'm settling the trailing-dot case, where "12." would be accepted as 12, and checking how large amounts should be capped so the cent math stays a safe integer.

I'm settling the amount check: digits with an optional fractional part are parsed first, and a fraction longer than two digits gets the "at most 2 decimal places" error. A leading dollar sign and surrounding whitespace get stripped. A minus sign means the amount has to be more than zero. I'm also considering whether the payer and split values should be the person's name or an internal ID, since names are unique case-insensitively.

I'm deciding whether removing a person should be allowed, perhaps only when that person isn't part of any expense, to help with typos. I'm also weighing how a remove button inside the person item might affect tests that check the item's text.

I'm making sure each person's list item contains only the name as its text, so a remove button or avatar can't break text matching, and I'm considering an initial avatar added without changing that text.

I'm leaning toward keeping each person's name as the only text inside the element tagged for testing, with the remove button as a separate sibling so the name stays the only text there.

I'm weighing whether to let people remove someone by mistake, like a mistyped name, and I'm leaning toward allowing removal only when that person isn't part of any expense, with an inline message explaining why otherwise.

I'm weighing whether to offer a "Start a new trip" reset, with a two-step inline confirmation rather than `window.confirm`, since that dialog can be blocked or auto-dismissed under Playwright.

I'm weighing whether removing a person should be allowed at all, and leaning toward a remove control that only works for people who aren't part of any expense, with an inline message explaining why otherwise.

I'm thinking about whether a remove-person control is worth the added risk. If someone is already part of an expense, clicking remove should show an inline message asking them to delete those expenses first. Removing a person doesn't change the order of everyone else.

I'm keeping removal of people in scope, since a mistyped name is the main case it covers. I'm also thinking about storing people and expenses by internal ID, with names only rendered for display.

I'm settling on storing people and expenses by internal ID, with names only shown for display, and saving the trip under a versioned localStorage key with validation on load. For splits, I'll divide cents evenly with integer math and give the leftover cents one each to the selected people in the order they joined. Balances are what each person paid minus their share, and settle-up will greedily match the largest debtor with the largest creditor, breaking ties by trip order, which keeps it to at most n-1 transfers.

I'm weighing a simpler two-pointer pass over the sorted balances, which is deterministic and stays within the n−1 transfer limit. Another option is the greedy largest-first approach, which sometimes gives fewer transfers. An exact minimum would mean searching subsets, which is heavy for this, so I'm leaning toward a practical middle ground: matching exact pairs first.

I'm going with exact pairs first, then greedily matching the largest debtor against the largest creditor for whatever is left, which keeps it within n−1 transfers. I'm also considering whether an exact minimum via bitmask search is worth it for small groups, but the simpler approach is enough.

Now I'm weighing an exact minimum-transfer solution via subset DP, since with at most ten people it's cheap. The idea is to find the most disjoint zero-sum groups, so that total transfers equal people minus groups, though reconstructing the groups adds complexity.

I'm weighing whether an exact minimum-transfer solution is worth the extra reconstruction work, since the gain only shows up when groups of three or more people cancel out. For now I'm leaning toward exact pairs plus greedy matching as a simple, robust choice, but I'm still considering a subset DP for small groups.

Still writing the zero-group partition...

Still working out how to reconstruct the zero-sum groups from the DP chain...

I'm considering whether the subset approach is worth it: a DP over at most 14 people's subsets would be trivial to run, and walking back the best chain could recover the zero-sum groups. I'm unsure it's over-engineering, though the risk to tests looks low.

I'm weighing a DP over subsets for up to twelve people with non-zero balances, splitting them into the most zero-sum groups and settling each group greedily from largest debtor to largest creditor. Above that size I'd fall back to one group, which keeps the transfer count within the limit.

Now I'm weighing the output order, sorting transfers by debtor's trip order and then by amount. I'm also checking that greedy matching inside a group that can't be split further gives exactly size−1 transfers, since any fewer would mean a zero-sum subgroup exists. Next I'm turning to the design, with the brand built around a steady, balanced nautical feel and a harbour navy with a signal red-orange accent.

I'm settling on the visual direction: harbour navy and a signal red-orange accent, used sparingly. I've decided not to colour debts red, since owing money between friends is normal rather than an error. Balances will read neutrally, such as "owes" or "is owed", with a centre line showing which way each amount runs.

Now I'm weighing the visual palette for the app: harbour navy for structure and signal red-orange used sparingly as the accent. I'm leaning toward keeping red-orange for attention rather than for debt, and settling on a warm off-white canvas like sailcloth as the background.

Checking the contrast of the harbour navy against the sailcloth background next, using the relative luminance of each colour.

Checking the contrast of Signal on white and on the sailcloth canvas next, since the canvas version comes out close to the 4.5 line.

Now I'm checking the muted slate text against the canvas, working through its relative luminance to see whether it clears the contrast bar.

Now I'm checking the contrast of the border colours against the canvas and white, since input outlines need at least 3:1 against their background. A slate-grey around #7A8C98 lands close to that threshold on both surfaces, so I'm considering a slightly darker shade for a bit of margin.

Now I'm picking the colour for the balance indicators, weighing a teal for money owed against the navy for money owed to others, and thinking about how to show direction with a neutral bar.

Now I'm sketching the page layout: a header with the "Even Keel" wordmark, a small level-line mark, and a short summary of the trip total, people count, and expense count. I'm thinking about splitting the main view into inputs on one side and results on the other, with the balances drawn as a centre-line bar chart.

I'm laying out the page so the results sit beside the inputs on desktop, with balances and settle-up kept in a sticky column. On a phone I'm weighing whether settle-up should come right after the inputs, since a long expense log would otherwise bury it at the bottom. I'm leaning toward putting the results before the log on mobile, then using a two-column grid on wider screens.

Next I'm deciding the tab order: people, then the form, then balances and settle up, then the log, which matches the visual order on mobile. I'm also wondering whether a "copy summary" button in the settle-up section would help, so people can paste "Ben pays Ana $20.00" into a group chat.

I'm deciding against a copy-to-clipboard button for the settle-up results, since clipboard access can fail in some contexts and the tool should stay focused on the core split.

Now I'm weighing typefaces for the headings, looking for a humanist serif with some warmth that still feels steady rather than playful.

Now I'm weighing font pairings: a warm humanist serif for headings, a sturdy sans for body text, and tabular figures or a mono for the money amounts so columns line up.

I'm weighing a heading typeface with a ledger-like, nautical quality, like Newsreader or Source Serif 4, against Fraunces, which would bring more warmth. For the body text I'm considering a sturdy sans such as Instrument Sans, with a mono for figures if it stays honest and not corporate.

I'm weighing a slab serif for the headings, since its sturdy, stencil-like quality suits a nautical feel better than a high-contrast display face, and I'm going through a handful of options like Bitter, Zilla Slab and Arvo to compare them.

I'm now weighing a few slab serifs like Bitter, Aleo and Zilla Slab for the headings, since a sturdy slab could suit the nautical feel. I'm also considering whether a sans with a maritime signage quality might work for the display type.

I'm weighing Fraunces for the headings, since its warmth suits a friendly tool if I keep it from getting playful. For the UI text I'm considering Schibsted Grotesk, Hanken Grotesk, or Figtree, and I still need to check whether Figtree has tabular figures for the amounts.

Now I'm checking which fonts support tabular figures, since the money amounts need to line up. Figtree and Inter are uncertain or too default-looking, while Source Sans 3, Public Sans, and Work Sans are known to have them. If a font lacks tabular numerals, the setting just does nothing, so that's an acceptable fallback.

I'm now weighing a monospace face for the amounts, since its ledger-like look could suit expenses, though it risks feeling too technical and makes wide figures like $1,234.50 look heavy. I'm leaning toward a sans with tabular numerals for clean alignment, and I'm considering Fraunces for headings paired with a modern sans like Figtree for the interface text.

I'm now thinking about the brand feel behind the name "Even Keel": steadiness and balance, with a level line and a weight held centred beneath it. For the palette I'm considering navy and signal orange, with sailcloth off-white, a pale fog blue-grey, and a mid-teal tide colour for secondary elements.

Now I'm weighing slab serifs for the headings, since they have a sturdy, stencil-like quality that suits a nautical feel. Zilla Slab in a semi-bold looks confident and honest, and I'm also considering Besley, a Clarendon revival that would suit old harbour signage.

Now I'm weighing Besley, a Clarendon-style serif, for the headings, since its sturdy, signage-like quality suits a steady and honest feel for "Even Keel." I'm considering a neutral grotesque such as Public Sans or Hanken Grotesk to pair with it for the interface text.

Franklin Gothic paired with Clarendon is a classic, honest combination, so I'm considering Public Sans for the UI because it's derived from Libre Franklin and handles tabular figures well for the amounts. I'm thinking of Besley for the headings and wordmark, and maybe for the large trip total too, since Clarendon numerals could look strong at that size.

I'm settling on Besley for the headings and wordmark, since its sturdy Clarendon shape fits "steady" better than a soft serif. Public Sans can handle the interface text, with tabular figures for the amounts in lists, and I'm falling back to Georgia and system-ui if the Google Fonts request fails.

Now I'm settling on the font links: I'll add the Google Fonts preconnect hints and the stylesheet, since those are the only external resources the page should load.

Now I'm checking whether to add Google Fonts preconnect hints, and I'm leaning toward leaving them out so the only external resource is the single stylesheet link. I'll also use an inline SVG data URI for the favicon, so nothing else gets loaded from outside.

I'm sketching the page layout: a Harbour-navy header band with the wordmark and trip totals, over a Sailcloth content area with cards. I'm also weighing whether the "Settle up" transfers deserve a darker, more prominent panel so they stand out as the main result.

I'm weighing where the settle-up panel sits on mobile, since a dark header band and a dark settle card together might feel too heavy. I'm leaning toward a light header with a "Start a new trip" link, so the dark settle-up card can stand as the hero. On an empty trip, the page would still have that dark panel showing "Nothing to settle yet," which keeps some brand presence. I'm also thinking about the mobile order, with People first, then adding expenses, balances, settle-up, and the expense list.

I'm now deciding how the sections should be labelled and numbered, with short, plain headings for people, expenses, balances and settling up, each with a small supporting line. I'm also weighing whether to describe the settle-up section as giving the fewest payments, since that claim only holds under certain conditions.

Now I'm settling the copy for the empty states: if there are no people yet, the list says so and asks for the first name. The expense form stays usable, with the payer placeholder pointing to adding people first, and submitting without anyone shows a clear error rather than disabling the fields.

I'm settling the empty-state copy for the balances and settle-up panels: balances will prompt adding people when there are none, show everyone at an even $0.00 when there are people but no expenses, and the settle-up panel will say to add an expense, or that everyone is even once balanced. For the expenses list, the empty message will point up to the form. I'm also noting that validation messages should stay short and plain, like "Type a name first."

Now I'm settling the validation copy for the expense form: each invalid field gets its own short inline message with a test hook, covering the duplicate name, a missing or malformed amount, more than two decimals, and no payer or split chosen.

Now I'm worried the tests could hit a strict-mode problem: if several inline error elements with the same test id show at once, a locator expecting one visible match would fail. So I'm leaning toward showing just one form error at a time, checking fields in order and focusing the first one that's wrong, and clearing the people-section error when an expense error appears, and the other way round.

Now I'm making sure only one error shows at a time across both forms, so the test locator never matches two messages. The persistent live-region div stays in the DOM, and the error paragraph with the test id is only inserted while there's something to show.

I'm settling the error handling so that a rejected expense shows its message inline, and I'll keep the error region in the DOM so the message is announced when it appears. The invalid field also gets `aria-invalid` and an `aria-describedby` link to its message. The error clears once the user edits that field or submits successfully.

I'm deciding to show just one validation message at a time, placed under the field that's wrong, and I'm keeping the persistent live region so the message gets announced when it appears.

I'm settling the focus behavior: an invalid field gets focus, and after adding a person the input is cleared and kept focused for the next name. After an expense is added, the description and amount reset, the split goes back to everyone, and the payer stays the same.

I'm deciding that after a successful add, focus should go back to the description field for the next entry, though on a phone that could bring the keyboard up over the result. Leaning toward only refocusing when the submission came from the keyboard, since a short "Added" confirmation near the button covers the feedback either way.

Now I'm thinking about how the new person's checkbox should default to checked while keeping the other selections as they are when the expense form is partly filled, and I'm checking what a test would expect for all three people being checked.

I'm checking how the split checkboxes get targeted in the tests, since Playwright's uncheck only works if the native input is actually visible and can receive clicks. If I hide the input with opacity 0 over a styled label, that should still count as visible, but a clipped or display-none input would break those calls.

I'm checking whether Playwright's check and uncheck would still work if the native checkbox is hidden with a clipped or opacity-zero style, since its hit-testing may land on the label instead.

I'm weighing whether to style the split checkboxes with `accent-color` on native inputs, or to restyle them with `appearance: none` while keeping the real input in place, so that Playwright's `check()` and `uncheck()` can still hit-test them.

I'm styling the split checkboxes as chips, where each label wraps a real checkbox and its name, and the chip highlights when checked. I'm using a native select for the payer, with a custom chevron, and each option's value is the person's name.

Without a placeholder option, the payer select defaults to the first person, which keeps every option value as a person's name. The trade-off is that someone could be credited as payer by accident, so I'm weighing that against the convention people expect from a split-expense app.

I'm deciding how the payer select behaves when there are no people yet, weighing a disabled placeholder option against disabling the select entirely. I'm also asking whether the whole expense form should be disabled in the empty state, since that depends on what's clearest for the user.

Now I'm weighing what to show when there are no people yet: the payer select would be disabled with an "Add people first" placeholder, and submitting an expense then should show an error at the payer field rather than moving focus to the people form.

I'm weighing whether the empty-people case should move focus to the person-name input or just show the error under the payer field. Leaning toward keeping focus where it is, since the message is already announced and the user can see it right there.

Now I'm settling the payer select's edge cases: when people exist it lists only their names with no placeholder, defaulting to the first person, and when there are none it shows a disabled "Add people first" option. For data-cents I'm keeping the value as a plain signed integer string, with no leading plus sign and no "-0".

Now I'm settling the balance display and the expense list: every person gets a balance row, zero included, and the expense items show the description, amount, payer, and who shared it. I'm also considering an undo option after deleting an expense, so a mistaken removal can be reversed.

I'm weighing undo against a confirm prompt, and leaning toward immediate removal with an Undo option, since a confirm would break the expected delete flow. For focus after deleting, the Undo button in the notice above the list seems the right landing spot, so keyboard users don't lose their place when the removed button disappears.

I'm weighing whether to focus the Undo button after a delete or the next expense's remove button, since a keyboard user should not lose their place. Focusing Undo means an accidental removal is reversed with a single Enter, and that seems the kinder default even if it costs a few extra Tab presses when deleting several in a row.

Now I'm checking how the delete-expense test loop behaves, since the Undo notice appears above the list and shifts the remove buttons down, but Playwright waits for them to settle before clicking. The notice only shows after a removal, and I'm leaning toward clearing it on any other state change rather than auto-dismissing it.

I'm settling how the "Start a new trip" reset should work: a quiet header button that hides when there's no data, and on click it turns into an inline confirmation with a clear action and a keep action. I'm still weighing which of those two buttons should take focus first, leaning toward the safer "Keep" choice.

I'm settling where the reset control goes: the footer rather than the header, since it's destructive and rarely needed, with a short note that the trip stays saved on this device only. I'm keeping focus on "No, keep it" in the confirmation so a double Enter can't clear everything, then moving focus to the name input after a clear and back to the reset button after a cancel.

Now I'm planning the header: a brand lockup with the "Even Keel" wordmark and a short calm tagline, with trip totals and counts on the right on desktop and stacked on mobile. I'm also leaning toward a dark harbour-style band with a sailcloth wordmark and a signal accent in the mark, and I'm checking whether the dark settle-up card would sit well beneath it.

I'm weighing a dark header band with the trip total as a large figure, but I'm leaning toward a light header and a dark settle-up card, since settling up is the main output and should get the strongest treatment. I'm also considering a single dark harbour panel holding both balances and settle-up, though I'm unsure whether the balance bars would read well on dark.

Now I'm sketching the desktop layout, with a header across the top holding the brand and trip totals, and two columns below: the people list on the left and a dark settle-up card on the right.

Now I'm laying out the expense form and the balances panel as a text sketch, with the form on the left and balances on the right, and the expense list below it.

I'm deciding whether Balances or Settle up should come first on desktop: balances show where everyone stands, and settle up is the conclusion, so Balances goes above it. On mobile I'm thinking through the order as People, Add expense, Balances, Settle up, Expenses, with the add status line placed near the button since the new expense would otherwise sit far below.

Now I'm working out the mobile order, which I'd rather put the answers before the long expense log so they don't get pushed down. On desktop, I'm laying it out as two columns, with the input side holding people, the form, and the log, while the results side holds balances and settle-up and stays in view as the page scrolls. I still need the two columns to flow independently, so the left stack doesn't get tied to the right one's row heights.

Now I'm planning the desktop grid: the right-hand results column will span the first few rows and sit sticky, with a final flexible row absorbing leftover height so the left-hand input stack doesn't pick up gaps from the taller side.

Now I'm checking how the grid's spanning right column interacts with the flexible final row, since browsers handle extra height differently when a spanning item crosses a 1fr track.

I'm settling the grid so the results wrapper spans the right side, with a final flexible row absorbing leftover height, and I'm keeping the DOM order matching the mobile order even though the log lands in a slightly different visual spot on desktop.

Since the results column is a grid item, making it sticky with `align-self: start` should let it follow the page as the user scrolls, while the spanned rows keep the left column from being pulled around by its height. I'm also checking tab order: the results panel has no focusable controls, so keyboard focus still moves from the people inputs through the form to the expense remove buttons, matching the visual order on the left.

I'm weighing whether a sticky results panel on the right will hold up when balances and settle-up grow taller than the viewport, since the bottom could get cut off until the user scrolls to the end of the grid area.

I'm weighing whether the sticky results panel is worth the trouble, since a long balances and settle-up section could overflow the viewport and get cut off. Scrolling inside it would need extra keyboard handling, so I'm leaning toward skipping sticky and keeping the layout simple.

I'm weighing a different layout where the expenses log moves into the right column under balances and settle up, leaving the left column with just people and the form. That would give each column a natural flow, though the short left side could still overflow a small laptop viewport if I made it sticky, so I'm leaning toward skipping sticky.

I'm settling on a desktop grid where the log sits under the form in the left column, so a newly added expense shows up right where the user just typed. On mobile I'm keeping the order People, Add expense, Balances, Settle up, Expenses, with the status line near the button so feedback stays close.

Next I'm deciding on the visual style for the cards, steering away from generic rounded shadows toward something crisp and structured, with white or warm-white surfaces and a thin sand border.

I'm settling the card style as white or warm-white surfaces with a thin sand border and small radius, avoiding heavy shadows. For the balances chart, I'm considering a centre keel line with bars running left for debts and right for credits, using solid Harbour for the credit side and a lighter Tide tone for the debt side, and checking that the tones stay distinguishable for graphical contrast.

I'm checking the contrast of the Tide tone against white, which works out to about 4.6:1, comfortably above the 3:1 needed for graphical elements. Position relative to the keel already separates the two sides, so the colour is just reinforcement. I'm leaning toward Harbour for what's owed and the lighter Tide for what's owed-by, keeping the palette calm without any alarm colours, and labelling each bar with its amount in text.

I'm settling on how each balance row reads: the name on the left, a bar in the middle, and a plain status like "gets back" or "owes" on the right, with "even" when the amount is zero. I'm keeping the amounts as words rather than signed numbers, and I'm considering a small muted line under each name showing what they paid and their share, so everyone can check the math.

Now I'm settling the per-person lines, with the name and status on top, the bar below, and a small muted line showing what each person paid and their share so the math can be checked. I'm also sketching the settle-up section as a dark Harbour card, with each transfer shown as "Ben pays Ana" and the amount set right-aligned in tabular figures.

I'm settling on where Signal appears in the settle-up card, since a salmon tint on Harbour could work for the amounts.

Now I'm weighing whether a Signal-coloured primary button suits the "Add expense" action, since red-orange can read as destructive. I'm leaning toward keeping the Remove buttons quiet and neutral, so the only loud colour signals the main action.

I'm weighing a Signal-coloured focus ring instead of a separate accent, since on light backgrounds it would clear the 3:1 contrast needed and stay consistent across the page. The Harbour buttons would get the same offset outline, and the dark settle-up card has no focusable items, so it won't need one.

I'm settling on a Harbour outline focus ring with a small offset rather than a Signal one, so it won't be mistaken for an error state. It should read clearly on the light surfaces and on the Harbour buttons, with a light ring for the dark settle-up card.

I'm weighing a Harbour focus ring over a Signal one, so the warm accent stays reserved for meaning. I'm thinking Signal should still show up deliberately on screen, as the brand mark, the main "Add expense" action, and maybe a thin rule on the settle-up card.

I'm weighing a Signal accent for the settle-up card as a structural touch rather than a debt colour, maybe a top border that echoes the red band below a ship's waterline. That would tie the brand mark, a navy hull with a red-orange lower section, to the card without making payments look alarming.

I'm considering a top band on the settle-up card in the same red-orange as the brand mark's lower hull, with a thin light line separating it from the dark body. A footer like "everyone ends up even" would use that band without tying it to debt, giving the accent a clear purpose.

I'm weighing two placements for the Signal accent: a thin Signal stripe under a Harbour header band, or a Harbour settle-up card with a Signal band at its base. Both would give the brand its hull-like navy-above, red-below look without tying red to debt.

I'm weighing whether the "Add expense" button should be Signal instead of Harbour, since a warm accent there would make the main action stand out. Harbour solid for the main button and outlines for secondary ones would keep Signal for the logo and the settle-up band, though I'm still deciding if that leaves enough warmth on the page.

I'm deciding whether Signal should also carry validation errors, since that would blur its meaning as the settle-up accent. One option is a darker brick shade with an icon and text only, and another is calm Harbour text with a small Signal marker and a Signal field border.

I'm settling on a quiet "Even Keel" wordmark, with a small hull-shaped mark that's Harbour on top and Signal along the bottom, and I'm keeping the section titles in a heavier Besley weight to give the page some character without clutter.

I'm checking the numerals next: Besley's figures are lining and proportional, so in a right-aligned list the decimals would drift. I'll keep list amounts in Public Sans with tabular figures at semibold, and save Besley for words and headings and the large trip total.

Now I'm laying out the header: the lockup on the left with a one-line purpose underneath, and I'm keeping the header's bottom edge as a plain sand-coloured border rather than adding a texture.

I'm laying out the header's trip total, shown as a big number with a count of people and expenses beneath it, and I'm deciding whether the summary should appear even when nothing has been added yet. I'll keep the people card simple: a heading, a visible name field with an "Add person" button, a short hint about including everyone who shares costs, and a list of names with remove buttons.

I'm working out how to show each person's share in the expense list, and whether an uneven cent split needs to be made visible.

I'm working out the split display for uneven shares, where a per-person amount might read "$28.06–$28.07 each" rather than listing every person's figure, which would get too long with many people.

Now I'm working out the expense layout, where each item shows its description and amount on one line, with the payer and split details beneath. For the split, I'm thinking about listing everyone by name instead of just saying "everyone," so the names can be found in the text, and I'm leaning toward a locale-aware list format with a plain comma join as the fallback.

I'm settling the expense list layout: the payer and split names go beneath the description, with the per-person amount shown as a single figure or a narrow range when the cents don't divide evenly. For the remove control, I'm using a plain "Remove" text button whose accessible label includes the expense name, and I'm keeping expenses in insertion order and rendering them newest first.

Now I'm settling the add-expense form: a visible "Description" label, with hint text instead of placeholders, and an "Amount (CAD)" field with a dollar prefix.

I'm weighing whether to offer "Everyone" and "Clear" shortcuts for the split checkboxes, since they'd help with larger groups, and I'm leaning toward showing them only when there are at least three people.

I'm settling the add-expense split: I'll put the "Select everyone" and "Clear" links beside the legend, outside the checkbox container so the tests only see one checkbox per person. I'm also thinking about a live "$X each" line under the split that updates as the amount and selection change.

I'm thinking about a live preview line under the split that shows the per-person amount as the user edits, and I'm leaning toward a short text line rather than an aria-live region so it doesn't get chatty. I'd keep it visibly separate from any form error, and I'm settling on the "Add expense" button as a full-width solid Harbour button on mobile.

Now I'm working out the balance bars, where the largest absolute balance sets the full half-width and each person's bar grows from a centre line, positive to one side and negative to the other.

I'm working out how the balance bars should scale and anchor: each bar grows from a centre line, to the right for positive balances and to the left for negative ones, with the largest balance filling half the track. I'm also considering whether a continuous centre line across the list would look better than separate lines in each row, and how the bars should lay out on mobile versus desktop.

I'm working out how the balance bars are laid out: a continuous centre line running through all the rows, with each bar anchored to it and extending either left or right. I'm thinking about a fixed grid column for the bars so they line up across rows, and letting the centre line span each row's full height so it reads as one unbroken line.

I'm weighing a stacked row layout for the balances instead, with the name and status on one line and a full-width track below, since a side-by-side grid would leave the bars too narrow to read. The continuous centre line would break up against the text lines in between, so that tradeoff matters.

I'm settling the balance track for each person: a thin grey bar with a short centre notch, where the bar extends right for money owed and left for money owed to others, so a balanced person reads as "level."

Now I'm settling the legend above the balance list: "Owes" on the left, "Even" in the middle, and "Gets back" on the right, in small muted text. It's marked aria-hidden since the status text already says the same thing. For the settle-up card, I'm using a Harbour background with sailcloth-coloured text and a Besley heading.

Now I'm settling the settle-up card colours: Harbour background with sailcloth text, where the payment lines use a lighter tint for "pays" and a Signal band at the bottom with a white closing line.

I'm settling the footer of the settle-up card: a short status line in a keel band, worded differently depending on whether there are transfers, everything is already even, or nothing has been logged yet.

Now I'm checking whether white text on the Signal band clears contrast, working through the luminance of that red from its RGB channels.

Checking the luminance of the Harbour background next, working through its red, green, and blue channels to get the contrast against the sailcloth text.

Now I'm checking the contrast on the primary button: white text on the Harbour background works out to roughly 11.9:1, so it clears easily, and I'm going with an 8px radius and a 44px height for a comfortable touch target.

I'm deciding between filled and outlined buttons for the two add actions. "Add expense" should carry the main filled emphasis, but at the empty state adding people is the first step, so I'm weighing whether an outline version of "Add person" still reads clearly as a button.

Now I'm settling the input styling: 44px tall fields with a grey border, 16px text so mobile browsers don't zoom, and a thick Harbour focus outline for visibility.

I'm weighing whether the focus ring should be Signal instead of Harbour, since a red-orange ring would stand out on every element, including the Harbour buttons and the sailcloth background, and would give the accent a clear role in showing where focus is. I'm also checking whether that colour could be mistaken for an error state, since errors are already marked with an icon and text.

I'm settling the empty states as short typographic messages rather than illustrations, with a muted sentence for each list: "No one here yet," "No expenses yet," and "Add people to see where everyone stands." I'm considering a small dashed box around the people placeholder, but I'm keeping it simple.

Now I'm settling the footer: a line saying everything is saved only in this browser on this device, plus a "Start a new trip" button that asks for inline confirmation. If storage isn't available, like in private mode, I'll show a short honest note that the trip won't survive closing the page. I'm also keeping the layout responsive, with 16px container padding at 360px wide, wrapping long names and descriptions so nothing forces horizontal scrolling, and capping name and description lengths.

I'm checking how long names get handled: rather than rejecting them, I'd keep the layout robust so a very long name wraps cleanly at 360px without forcing horizontal scrolling.

I'm leaving out a maxlength cap on names and descriptions, since a truncated input would break later lookups, and letting the layout wrap long text instead. For the select options, I'll constrain the width and use ellipsis so long names don't stretch them, and I'll render all names with textContent or setAttribute rather than innerHTML so special characters are handled safely.

I'm thinking about the name rules: I'll trim whitespace and compare names case-insensitively for uniqueness, keeping the stored value as typed apart from the trim.

Now I'm settling how the split state works when people get added or removed: I'll keep each person's checked state, new people start checked, and the payer selection carries over if that person still exists.

Now I'm working on the ID generation and how state loads: I'll use a timestamp plus a random suffix for IDs, and validate the stored data on load so bad arrays or expenses pointing at missing people get dropped. I'm also sketching the settle-up balance calculation, tracking what each person paid and what share they owe.

Still writing the split and settle logic...

Still writing the settle-up routine...

Still writing the settle-up routine...

Still writing the subset-sum grouping...

Working through the reconstruction step: the prev array links each mask back toward zero, and whenever the running sum at a mask is zero, I record the bits between the last boundary and that mask as one group.

Still working through the zero-sum grouping: the best chain through the subsets, with example values that split into two zero-sum pairs, so the full set scores two groups.

Still working through the subset-sum grouping: the best chain picks 1110 as the predecessor of the full set, then 1100 as the next zero-sum step, which closes off the group {0, 1}. The remaining step from 1100 leads to 1000, whose sum is -5 and not zero, so it doesn't close a group.

Still working through the settle-up logic: I'm capping the subset-sum grouping at 14 balances and sizing the DP arrays so masks fit, with sums kept as exact floats. I'm also weighing how to order the transfers for display.

Still writing the settle-up display rules: balances and transfers each get their own data attributes, and money is formatted in CAD.

I'm weighing whether to show the balance with a signed value like "-$12.50" or keep the plain amount with the words "owes" or "is owed," since a test might look for either form.

I'm weighing whether a zero balance should just read "Even" or also show "$0.00," since a test might look for the amount text. I'm leaning toward keeping the status word alone, but I'm not sure yet.

I'm weighing whether a zero balance should read just "even" or also show "$0.00," and I'm leaning toward "even" alone since it's cleaner. I'll still keep the amounts in data attributes so tests don't depend on the wording.

I'm settling the main layout: the app's hooks all go inside a `<main data-testid="app">` element, while the brand header and reset footer sit outside it, so test queries scoped to the app never pick up controls from those outer areas.

I'm going to keep everything inside the `<main data-testid="app">` element, since the brand header and footer are the only parts that sit outside it. I'm still weighing whether a skip link is worth adding, given the header has no interactive controls.

I'm settling the accessibility details now: labels stay visible and tied to their inputs, the split controls sit in a fieldset with a legend, and errors get role="alert" with aria-describedby and aria-invalid. Status messages go to a polite live region, the buttons stay large enough to tap, and motion is kept minimal with reduced-motion respected. I'll also check colour contrast across the text and set the page language to en-CA.

I'm weighing whether to make focus rings visible on every element, not just keyboard-driven ones, so a focused control never looks unmarked. Mouse clicks would show rings too, which is slightly less polished, but it guarantees focus is always visible.

I'm weighing whether to use `:focus-visible` for the focus ring, since it's the modern approach and keyboard users always get it, or to apply `:focus` to every interactive element so a focused control is never unmarked even after a mouse click.

I'm weighing whether to use `:focus-visible` for most controls, but keep a plain `:focus` ring on text inputs and selects, since those always show focus anyway.

Still writing the CSS color tokens...

Still checking the colour contrast for the muted text and the field borders against the paper and sailcloth backgrounds.

I'm checking the colour contrast for the text on the dark harbour card and the tide-blue bars, and I'm settling which tones are safe to use as text.

Still writing the CSS typography and spacing tokens...

I'm settling the hull card's shape: a bit more rounding on the bottom corners so it reads like the curve of a boat's hull, and the logo mark will share that silhouette. I'm still weighing how much padding the text band needs near those larger corners.

Still writing the SVG logo mark...

Still writing the SVG logo mark...

Still writing the SVG logo mark...

Still writing the header markup: the brand mark and name sit on the left, with a trip-total summary on the right.

Still writing the header markup: I'm adding a trip-total line with a count of people and expenses, and I'm deciding whether the total is worth showing on mobile as a compact strip.

I'm sketching the section intros for each part of the page, with short neutral lines for balances and settle-up, plus a count badge on the expenses list. I'm also keeping in mind that the copy should feel plain and non-judgmental about owing money, so the design leans on neutral colours and simple wording rather than preaching about it.

I'm deciding how the SR announcements and the visible expense confirmation should split the work: a visible status line next to the expense button, plus a hidden polite region for people changes and expense removals, with the undo notice handled through that hidden region too.

Next I'm working out the undo bar: it stays hidden until an expense is removed, then shows the removed item with an Undo button, and focus moves to that button. Deleting expenses in quick succession should just re-render the list each time. For removing a person, if they're still part of any expense I'll show an error in the people section asking to remove those expenses first; otherwise I'll remove them, announce it, and move focus to the name input or the next chip. I also need to clear the undo state if it points to an expense that involved the removed person.

Now I'm setting the rules for the expense form: when there are no people yet, the payer select is disabled with a prompt to add people first, and the split area shows a hint until someone is added. The add button stays enabled, and missing details get reported on submit instead.

I'm working out the validation order for the expense form: description first, then amount checks (empty, not a number, too many decimals, zero or negative, too large), then who paid, then the split. The open question is what to show when there are no people at all, since reporting the description error first would hide the real blocker.

I'm now deciding whether the no-people case should be checked before the description, since reporting a description error first would hide the real blocker. Leaning toward showing a form-level message near the submit button when there are no people, without moving focus. I'm also weighing whether to accept amounts with a trailing "$" or reject them, and I'm leaning toward rejecting spaces inside numbers.

Now I'm settling the amount field: I'll strip one leading "$" and surrounding whitespace before parsing, and reject negatives and zero with the "more than $0.00" message. The input gets a "$" prefix and a "(CAD)" label, with autocomplete turned off.

I'm settling the split preview under the expense form: it stays blank when no people are selected, shows a single-person line when one person covers it, and shows the even per-person amount or a cents range with a note about who gets the odd cents when the split is uneven.

Still writing the expense list markup...

Still writing the expense item markup...

Still writing the balance markup...

Still writing the balance bar styles...

Still writing the balance and settle-up markup...

Still writing the balance and settle-up markup...

Still writing the JavaScript for the app's state and formatting helpers...

Still writing the load function, checking the saved data and rebuilding the people list...

Still writing the load function, validating saved people and expenses as they come in.

Still writing the load function, validating the saved expenses and their payers and splits.

Still writing the JavaScript helpers for ordering people and splitting each expense into integer-cent shares.

Still writing the balance and settle-up logic...

Still writing the element helper, setting attributes and text and appending child nodes.

Still writing the render functions: the people chips, the expense form options, the balances and settle-up, the expense list, the summary, and the footer.

Now I'm wiring up the error handling: I'm tracking the current error and its field, with a clearError helper that removes old messages and resets aria-invalid on the fields.

Still writing the error helper, attaching the message to the form and wiring up its description.

I'm settling how errors get shown and cleared: a helper will mark the invalid field, tie the message to it, and focus it. Rather than clearing every error on any input, I'm leaning toward clearing only when the edited field is the one that actually has the error, or a split checkbox when the error is about the split.

Still writing the form submit handler, calling preventDefault and checking the name before anything else.

Now I'm writing the submit handler for the people form: it prevents the default submit, trims the name, and rejects an empty one with an inline message that keeps focus on the name input. If the name clashes with someone already added, it reports that and asks for a last initial. Otherwise it clears any error, adds the person, resets the undo state, re-renders, and announces the addition.

Still writing the expense submit handler...

Still writing the expense submit handler: checking the payer, then collecting the checked split people into IDs, and reporting an error if none are picked.

Still writing the amount parser, stripping the "$" and whitespace before checking the value.

Now I'm parsing the amount: I'm trimming the input, noting a leading minus or plus sign, and stripping a leading "$" before checking the digits and decimals.

Still writing the amount parser, handling the sign, the thousands separators, and the decimal places.

Still writing the amount parser, handling the "$" prefix and the trailing-zero cases.

Still writing the amount parser, covering the decimal and too-large checks, then the UID and name-key helpers.

Still writing the expense form options, resetting the payer select and split checkboxes.

Still writing the expense list markup...

Still writing the expense form options, building the payer choices and split checkboxes with each person's label.

Still writing the expense form's payer and split checkbox markup...

Still writing the checkbox chip styles...

Still writing the focus and chip styles...

Still sketching the people chips: a name in a pill-shaped element with a remove button beside it, and I'm thinking about how the chips should look for long names.

Still writing the people chip markup, with a name pill and a remove button, and thinking about how the chips handle long names.

Still writing the HTML skeleton, with the head, masthead, and the people, expense, and balance sections.

Still writing the page layout CSS, with a two-column grid on wider screens.

Still writing the grid layout CSS for wider screens, placing the people, expense, and log cards in the left column and the results in the right column spanning all rows.

Still writing the grid layout, noting that the 1fr row takes the leftover height so the left column keeps its auto-sized rows.

Still working out the layout breakpoints: on wide screens the people, expense, and log cards stack in the left column with the results on the right, and below that width everything stacks into one column capped at a narrower max-width for readability.

Still writing the masthead: a mark and title on the left, with the trip total and headcount on the right, and I'm working out how it collapses into a compact ledger strip on narrow screens.

Still writing the error styles and layout for the form messages.

Still working on the footer: the note about storage being unavailable in this browser, and the reset confirmation there.

Still writing the CSS base styles, using a system font stack and the sailcloth background.

Still writing the CSS for the masthead layout, with a brand block and the totals lined up beside it.

Still writing the masthead CSS: the brand block on the left, and the trip total and headcount lined up on the right.

Still writing the trip summary CSS, with the total and headcount laid out as a strip on narrow screens and right-aligned on wider ones.

Still writing the card styles and the card title, with a paper background and a hairline border.

Still writing the card and hull CSS, with a rounded hull shape and a harbour-coloured body.

Still writing the hull's transfers list styles, with rows that wrap and long names breaking cleanly.

Still writing the transfer and balance styles, with the payer name in bold and the amounts right-aligned in each row.

Still writing the balance and expense styles, with the balance status right-aligned and the expense rows laid out in a two-column grid.

Still writing the expense list and button styles, with the expense rows in a two-column grid and the remove button sized as a quiet underlined link.

Still writing the focus styles and the button states.

Still styling the focus rings: I'm weighing a Harbour outline with a small offset against a Signal-coloured one, to see which reads better on the buttons and inputs.

Still writing the money input styles, with a currency prefix placed inside the field.

Still writing the footer, with the storage note and the reset confirmation.

Still writing the footer markup, with the reset button and its confirmation group.

Still writing the people list rendering, hiding the empty state and showing each person as a chip with a name and a remove button.

Still writing the removal handler: I'm working out how removing a person is blocked when they're still the payer or in a split, and showing an error in the people form that names how many expenses they're tied to.

I'm making the remove-blocked error announce itself via the alert role, and I'm keeping focus on the remove button since nothing re-renders in that case. After a successful removal I'll re-render and move focus to the name input. I still need to check how undo interacts with an expense that references a removed person.

Still writing the balance rendering, building each row with a person, a status, and an amount scaled against the largest balance.

Still writing the balance labels: "gets back", "owes", or "even" after each name, and I'm leaning toward lowercase so it reads as a calm continuation of the name.

Still writing the expense list rendering, with the expense count and the rows built from each expense.

Still writing the expense list rendering, with each row's split names and the per-person share shown.

Still writing the expense list rendering, with each row's meta line showing the payer and who the split is for, and working out how to break those pieces across spans so they wrap cleanly.

Still working on the expense rows: the meta line shows who paid and who the split is between, with the per-person share in parentheses, and I'm considering plain sentences over separator spans so screen readers don't run the pieces together.

Still wiring up the expense removal: the row comes out of the list, the undo is stashed, and the status clears before re-rendering. Focus then moves to the undo button so the action can be reversed and screen readers hear what was removed.

I'm weighing whether to put the undo notice in place of the removed expense, inline at its old position, rather than focusing an Undo button at the top of the list. That would avoid jumping the page for mouse users and keep keyboard focus where the removal happened.

Still working out the removal placeholder: I'm placing the undo notice inline at the removed expense's old position in the reversed list, so the row stays where the removal happened.

Still wiring up the undo placeholder: I'm working out where it goes in the reversed list, so it sits at the removed expense's old position, including the edge cases at the very start and end.

Still wiring the undo path: restoring the expense at its old index, clearing the undo state, and re-rendering so focus lands on the restored row's remove button.

Now I'm settling on the expense status message and when it clears, and adding a small helper to announce messages to screen readers.

Now I'm setting the split preview to update whenever the amount changes or a split checkbox is toggled, and the "Select everyone" and "Clear" buttons will do the same while clearing the split error. I'm also checking keyboard behaviour: Enter submits from the name and expense fields, Space toggles the checkboxes, and the arrow keys work on the select.

Still writing the layout rules: the grid columns use `minmax(0, 1fr)` so long words wrap, inputs get `min-width: 0`, and the money row drops to a single column below about 30rem.

Still styling the text that wraps inside the chips and rows: long names get `overflow-wrap:anywhere`, and the keel text element gets its own id. I'm skipping print and dark mode since the brand palette is light, with `color-scheme` set to match, and the only motion will be a short background fade, turned off under reduced motion.

Still writing the HTML head: the title, description, theme colour and an inline SVG favicon.

Still writing the HTML head: a favicon and font link, with the stylesheet setup next.

Still writing the CSS color variables: the harbour, signal, and sailcloth palette, plus the text and display font stacks and the corner radius.

Still checking colour contrast: the soft text on the harbour background and the slate text on the fog tint both clear the threshold comfortably.

Still writing the CSS: a box-sizing reset, hidden elements forced off, and base body styles on the sailcloth background with the Harbour text colour.

Still writing the CSS: a masthead with a flex layout and bottom padding, plus a centred wrapper with responsive side padding.

Still writing the masthead CSS: a flex trip summary that takes the full row, with the brand and totals lined up along the bottom edge.

Still writing the trip summary CSS: the totals row wraps with a wider gap, the trip total and counts are styled, and on wider screens the summary switches to a right-aligned block.

Still writing the CSS layout: the two-column grid on wider screens, with the form column wider than the results column.

Still writing the CSS layout: a grid that puts the people, add-expense and log sections in the left column and the results in the right, with the results column pinned to the top.

Still writing the CSS: the card gets a paper background, a light border and rounded corners, with more padding once the screen is wide enough.

Still writing the CSS for the form fields: the inputs get a fixed height, a paper-white background and rounded corners, and they darken on hover and turn red-outlined when invalid.

Still writing the select styling: the custom arrow icon goes in as a background image, with the native appearance removed and a little room reserved on the right.

Still writing the people list CSS: a wrapping flex layout with a small gap between the name chips.

Still writing the people list CSS: the chip remove button gets a hover tint.

Still writing the expense form CSS: a grid for the description and amount fields, with the money input given a prefix for the currency symbol.

Still writing the split controls: a flex header that wraps, with the legend and the tools sitting on the same line where there's room.

Still working on the split controls: I'm weighing where the "Select everyone" and "Clear" tools sit relative to the checkboxes, and I'm leaning toward putting them after the chips, wrapping beside the preview line.

Still weighing the split controls: the "Select everyone" and "Clear" tools should come before the chips so a keyboard user can reset and pick a few people quickly. I'm considering floating the legend and tools on one line, and wondering whether a plain div with role="group" and aria-labelledby would give the same accessible grouping as a fieldset.

Still writing the split controls: the "Select everyone" and "Clear" tools go in a row beside the legend, and the checkboxes sit in their own options container.

Still writing the split controls: the "Clear all" and "Select everyone" buttons go beside the legend, and I'm keeping the group labelled by the visible "Split between" text.

Still writing the submit row CSS: the buttons go full width on small screens and sit inline once there's room, with a status line styled in the harbour colour.

Still writing the CSS for the error message and the empty field slots, so they don't leave extra gaps.

Still styling the balance legend: a three-column grid with the last label right-aligned, so "Owes", "Even" and "Gets back" line up roughly with the bars beneath them.

Still writing the hull CSS: a rounded top and a bottom curve, a harbour-coloured body with its title and subtitle recoloured, and a signal-coloured keel strip beneath.

Still working out the keel text: the bottom corners are 32px and the band is about 50px tall, so text at 16px from the left still clears the curve by a few pixels.

Still writing the CSS for the transfer list and the expense log: a log header that wraps with a muted count, and a grey undo row with a rounded background.

Still writing the colophon and reset-confirm CSS: a wrapping footer row with a top border, plus a small-button variant.

Still writing the focus styles: a global focus-visible outline in the harbour colour, with the hull getting its own light outline colour, and the check chips given the same treatment.

Still writing the CSS for the focus rings: I'm weighing whether to put the outline on the chip or on the checkbox itself, and settling on the checkbox so the focus indicator is always on the focused element.

Still writing the JavaScript: a strict-mode IIFE with a storage key and a currency formatter that turns cents into dollars.

Still writing the JavaScript: I'm setting up the strict-mode wrapper, the storage key, and a currency formatter that turns cents into dollars.

Still writing the JavaScript: I'm listing the element lookups for the balances, settlement, log, and reset controls.

Still writing the JavaScript: a `make` helper that builds elements from a tag and attributes, setting text content and skipping empty attributes.

Still writing the JavaScript: a `make` helper builds elements from a tag and attributes, skipping empty values, and I'm working out how checkboxes and options get their values.

Still writing the zero-sum grouping: the bitmask table is filled in, and I'm setting up the best-partition tracking for each subset.

Still writing the zero-sum grouping: the bitmask table is filled in, and now I'm reconstructing the groups by walking back through the predecessor chain to pull out each zero-sum subset.

Still writing the settle logic: the function is opening with its rows parameter, and the netting of balances comes next.

Still writing the settle logic: I'm opening the rows and building the order map, then pairing the largest debtor with the largest creditor inside each zero-sum group.

Still writing the settle logic: each zero-sum group gets matched from its largest debtor to its largest creditor, with the transfer amount taken as the smaller of the two balances left.

Still writing the JavaScript: I'm wrapping up the settle logic with a render pass that refreshes the summary, people, balances, settlements, and expense log.

Still writing the settle logic: the transfer statuses are being set, with a message for when no payments are needed and a keel line that counts the payments.

Still writing the summary header: the trip total goes in as formatted currency, and the counts line switches to "No one on the trip yet" when there are no people.

Still writing the event handlers: a click listener on the people list removes a person by their button's id, and one on the expense list either deletes an expense or restores the undone one.

Still writing the error handling: clearing the form error messages and resetting the invalid field markers, restoring each field's original description link.

Still writing the error helper: it clears any earlier error, appends a role="alert" note to the slot, and marks the related field invalid with its description linked. For the split error, I'm working out which field it should point at.

Still writing the error helpers: when the split is wrong, the error goes on the group rather than a single field, so I'm working out focus and scope for that case.

Still writing the split helpers: the select-all and clear-all buttons set every checkbox to the same state, clearing the split error if it was showing, and then refreshing the preview. Now I'm starting the preview function, collecting the checked boxes from the split group.

Still writing the split preview: the amount gets parsed, and when it's a whole number of cents the text shows either an even split or a note that the leftover cents get spread across the shares.

Still writing the split preview: the text depends on how many people are checked and whether the amount parses to whole cents, with a note on any leftover cents.

Now I'm wiring up the reset flow: the start button reveals the confirm row and moves focus to the cancel button, and the cancel button hides it again and returns focus to start.

Still writing the JavaScript: I'm wiring up the Escape key to cancel the reset confirmation, and updating the footer so the start button hides while the confirm row is open.

Still writing the HTML: the masthead goes in with a brand mark and wrapper, and the body follows.

Still writing the masthead: an SVG brand mark with a navy bar and a red bowl shape, followed by the app name and tagline.

Still writing the SVG brand mark: I'm sketching the hull as a shallow navy trapezoid, with a red keel fin below it.

Still writing the SVG brand mark: I'm weighing the abstract rect-and-bowl version against a literal keel profile, and leaning toward the abstract one for its cleaner two-tone hull look.

Still writing the HTML: the people section goes in next, with a labeled name field for adding trip members.

Still writing the people section: the name input and Add person button sit in a row, with a hint about who to add and an error slot beneath.

Still writing the HTML: the expense description field is going in next, with its label and input.

Still writing the HTML: the expense amount field goes in with its dollar prefix and error slot, and the payer selector comes next.

Still writing the expense form: the payer dropdown goes in with its error slot, and the split group and submit row come after.

Still writing the balances section: the heading, subtitle, and empty-state line are in, and the level legend is being set up next.

Still writing the balances section: the settle-up panel is going in next, with a heading, a subtitle that gets filled in later, and a hidden transfer list.

Still writing the log section: the expenses heading and count go in, with an empty-state line for when nothing has been added yet.

Still writing the footer: the storage note says the trip stays in this browser, and the start-new-trip link is followed by a confirm row asking to clear everyone and every expense, with Yes and No buttons.

Still writing the footer: the trip stays in the browser, and the reset confirm row is closing out with its buttons.

Still writing the footer details and checking the accessibility of the controls: the chip remove buttons get labels naming the person, the link-style buttons clear the target size, and the outline button text keeps enough contrast on the paper background.

Now I'm looking at the desktop layout: the right column should sit around 427px wide and the left around 597px at this breakpoint. For the balance detail lines, I'm settling on wording like "Paid $200.00, share of costs $139.50" rather than using a middot. Next I'm working out the expense meta line that says who paid and how the cost is split.

Now I'm settling the wording for the expense meta line, with the payer's name set in a heavier weight. For the member list, I'm considering whether Intl.ListFormat's en-CA output uses an Oxford comma, though either form works. Next I'm checking the tone of the copy against the plain, specific, "you"-focused voice I want.

Now I'm writing the copy for the people, balance, settle-up, and footer text, plus the error messages for names, descriptions, and amounts.

Still working on the copy: the error messages for a duplicate name and a missing description, the payer and split prompts, and the note that owing is normal. I'm also checking how the settle-up heading and subtitle should read once the balances are in.

Still working through the testing concerns: I'm checking that implicit form submission works from the amount field, and that the payer select and split checkboxes behave when tests add people before logging an expense.

Now I'm checking the split checkboxes and the person selectors, making sure everyone starts checked for each new expense and that the list stays in place after a reload.

Still writing the CSS: I'm checking how the masthead, inline rows, two-column pairs, expense grid, and balance and transfer lines wrap at narrow widths.

Still writing the CSS: I'm checking that long names, select options, and error messages wrap or truncate inside their columns without forcing horizontal scroll.

Still writing the CSS: I'm making sure long text wraps inside the layout so nothing forces horizontal scrolling at narrow widths.

Now I'm settling the desktop sizing: the brand name can go up to about 2rem with a 3rem mark. The section headings can stay at around 21px in Besley 600. For the cards, I'm adding a faint shadow, and the hull gets a soft shadow beneath it so it reads as floating on the page. Font loading will use display=swap.

Writing the JS setup: money formatting in CAD and a list formatter for names.

Still writing the JS: I'm setting up the storage key, money and list formatters, and the element lookup helper, with state loaded after the counters are initialized.

Still writing the JS: the expense list rendering is next, building out each row from the saved state.

Still writing the expense list rendering: I'm clearing the list, mapping people IDs to names, and choosing whether to show it or the empty-state line. Rows get added newest first, with the removed-expense row slotted in at its position.

Now I'm wiring up the expense rows: each one shows who paid, the split, and a remove control, with a placeholder slotted in for a just-removed expense.

Still writing the expense rows: each one shows who paid and how the cost is split, with a remove control.

Still writing the expense rows: each one shows who paid and the split, with a remove control, and a placeholder goes in for a just-removed expense.

Now I'm building the expense rows: each shows the amount and who paid, with a remove button and a matching Undo button where a removed expense was.

Still writing the JS: I'm setting up a status announcer that clears the live region and then sets the message after a short delay, and the expense form's status line gets cleared as soon as the user edits it.

Still writing the save and commit logic: after an expense is added, the form clears and the storage note gets set based on whether saving works.

Still writing the JS: the last piece is the noscript notice, a short note that Even Keel needs JavaScript, placed at the top of the main area as its own card. I'm also checking that the grid layout on desktop stretches the results column across the full height.

Still writing the CSS for the expense card's empty-state line, with a dashed border and muted text.

Still writing the JS: I'm building the expense row markup, the removed-expense placeholder with its Undo button, and the status announcer.

Still working on the CSS: I'm making sure buttons don't wrap their labels, the select chevron and favicon data URIs are encoded properly, and the tabular numbers stay aligned.

Still writing the CSS for the button states and link buttons: I'm setting transitions with a reduced-motion override, and keeping the undo link aligned with its row.

Still writing the CSS for the link buttons: they get an underline and a thicker one on hover, and the split controls sit side by side with a gap. I'm checking that the row-level undo link stays aligned at the end of its row with a usable touch target, and that the remove chips are large enough to tap.

Still writing the CSS for the split checkboxes: each chip gets a hover border in Harbour, and the checked state uses a fog-light background with a Harbour border.

Still writing the CSS: the button and split-chip styles are set, and I'm checking the masthead spacing and that the layout padding and wrap width don't conflict.

Now I'm checking the error handling: duplicate names should show a visible message on the form, and I'm making sure that message is announced and focus moves to the field that needs fixing.

Now I'm checking the duplicate-name flow: after an error, typing a different name clears the message, and a successful add clears it too. I'm also making sure the expense submit clears any old error, and that removing or undoing an expense and resetting all clear the shared error slot.

Still writing the CSS: I'm setting the color tokens for the Even Keel palette, with Harbour as the main accent and Signal for alerts.

Still writing the CSS: I'm setting the remaining color tokens and the display and text font stacks, and next is the level meter styling.

Still writing the CSS for the level meter: the bars get a harbour or tide fill on each side of a centre notch, and I'm adding a forced-colors fallback so they stay visible in high-contrast mode.

Still writing the balance rows: each one gets a status line and a small bar showing whether the person is owed or owes, with an "even" label when the balance is zero.

Still writing the balance rows: the bar width is scaled to the largest balance, with a class for owed versus owing, and each row shows paid and share figures.

Still writing the balance rows: the name and the gets-back or owes status are separate elements, so I'm adding a space between them so screen readers don't run the name into the status.

Still writing the transfer rows: each one shows who pays whom and the amount, with the names and figures kept in separate spans.

Still writing the transfer rows: each one shows who pays whom and the amount, with the names and figures kept in separate spans.

Still writing the JS: I'm setting up the currency formatter, the list joiner, and the shared state and undo variables before loading the saved trip.

Still writing the JS: I'm wiring up the form submit, person removal, and expense handlers, and I'm making sure a storage failure is handled.

Still writing the final HTML, checking the form validity, landmarks, and the status region.

Still writing the CSS: the masthead total sits right-aligned in a flex row with the counts below it, and I'm checking the grid placement of the results column.

Still writing the CSS for the layout: body is a flex column with a full-height minimum, and the main grid aligns its rows to the start on mobile so they don't stretch.

Still writing the CSS for the layout: the body is a flex column, and the main area grows to fill the page.

Still writing the JS: I'm wiring up the edit listeners so a typed change clears any shown error and refreshes the split preview.

Still writing the JS: I'm deciding where validation happens and what the error message says when there are no people yet.

Now I'm settling the trip's summary line: when there are payments to make, it shows how many and that they'll get everyone even, and when everyone's already square it says no payments are needed.

Still writing the CSS and final HTML assembly, making sure the layout stays readable at every width.

I'm noting that the noscript message should sit in a wrapper before main so it doesn't disturb the grid placement. I'm also adding the describedby hooks on the name input, and I'm leaving the amount field without a hint.

