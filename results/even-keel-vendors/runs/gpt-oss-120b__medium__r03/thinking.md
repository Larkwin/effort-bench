We need to create a single HTML file with CSS and JS implementing the described functionality, with specific data-testid attributes. Ensure everything works: adding people, unique case-insensitive, inline error messages with data-testid="form-error". Display people list

, each with data-testid="person". Expense form includes description, amount, payer select, split checkboxes container. Validate description non-empty, amount >0, up to 2 decimal places, payer selected, at least

one split person.

When splitting amount: use integer cents. Compute share = floor(amount_cents / count). leftover = amount_cents - share*count. Distribute leftover one each to selected people

, order according to order added to trip (people list order). So need to know original order.

Store people array, expenses array in localStorage.

Expense

display: newest first, with data-testid="expense". Include description, amount formatted, payer, split between names. Delete button data-testid="delete-expense".

Balances: compute per person: totalPaid -

totalShare. Display each with data-testid="balance" plus data-person and data-cents attribute (signed integer). Show positive with maybe + sign. Show outstanding

balances.

Settle up: algorithm to generate transfers that zero out balances using minimal number of transfers, i.e., greedy: sort creditors descending, debtors ascending, match.

Transfers display each with data-testid="transfer" and attributes.

Also need empty states, responsive design. Use Google Fonts. Colours:

#1F3A4D for primary, #C2462B for accent.

Implement accessible labels, keyboard navigation. Use focus styles.

Focus visible: outline.

Minimal external CSS.

Implementation plan:

JS:

- load state from localStorage: people (array of objects {name}) maybe store as strings. expenses (

array of objects {id, desc, amountCents, payer, split: [names]}). Use Date.now() for id.

- Save after each modification.

- Functions to

render UI: renderPeopleList, renderPeopleOptions (payer select and split checkboxes), renderExpenses, renderBalances, renderTransfers.

- Validation: When adding a person: trim, non-empty

, unique case-insensitive. Show error message element with data-testid="form-error" under input. Keep input value.

- When adding expense: validate fields, if error show error messages maybe multiple

? Provide single error area per field? Simpler: show a generic error message near form; but spec says "Any inline validation message, while shown" with data-testid="form-error

". Could have separate span after each input with that attribute, show message.

- For expense split: default all people selected (checkbox checked). When people list changes, need to update payer select and split container.

- Delete expense: remove from array, re-render.

- Compute balances: loop people, init to 0, sum expenses: for each expense, amountCents add to payer, subtract each share from each split person (i.e., each person's share added to

'owed' side). Actually balance = paid - share. So for each expense, for each split person, subtract share from their balance (or add -share). For payer, add amountCents (paid). Then after loop, each balance

is cents.

- For share distribution: For each expense, determine shares per selected person using leftover distribution order according to people order. So store per expense maybe not needed for calculations later;

we can recompute shares each time. But we need to know for display maybe an array of shares per person. Not required.

- For settlements: Given balances object of signed cents, create arrays creditors (positive) and debtors

(negative). While both non-empty, take creditor with positive, debtor with negative (abs). Transfer amount = min(creditor amount, -debtor amount). Record transfer from debtor to creditor (debtor

pays creditor). Adjust balances. Continue.

- Ensure transfers count <= nonzero-1. Greedy yields that.

- UI: Show balances list; show transfer list.

- Data attributes: For each balance element

: data-testid="balance" data-person="Name" data-cents="123". Show formatted money with sign.

- For each transfer: data-testid="transfer" data-from, data-to, data-cents (positive integer). Show formatted amount.

- For expense

list: each container has data-testid="expense". Inside delete button data-testid="delete-expense". Use data-id attribute for identification.

- Ensure responsive: Use flex layout, max-width.

Implementation details:

HTML structure:

<!doctype

html>
<html lang="en">
<head> meta charset, viewport, title "Even Keel". link Google Fonts (maybe 'Inter' for body, 'Playfair Display' for headings). style CSS.

</head>
<body>
<main

data-testid="app">
<h1>Even Keel</h1>

<section id="people-section">
<h2>People</h2>
<div class="form-group">
<label for="person-name-input">Name</label>
<input id="person-name-input" type="text" data-testid="person-name" autocomplete="off">
<button

id="add-person-btn" data-testid="add-person">Add</button>
<span class="error" data-testid="form-error" role="alert" aria-live="polite"></span>
</div>
<ul id="people-list"></ul>
</section>

<section id="expenses-section">
<h2>

Expenses</h2>
<div class="form-group">
<label for="expense-desc">Description</label>
<input id="expense-desc" type="text" data-testid="expense-desc">
<span class="error" data-testid="form-error" role="alert" aria-live="polite"></span>
</div>
<div class="form-group">
<label for="expense-amount">Amount (

CAD)</label>
<input id="expense-amount" type="number" step="0.01" min="0.01" data-testid="expense-amount">
<span class="error" data-testid="form-error" role="alert" aria-live="polite"></span>
</div>
<div class="form-group">
<label for="expense-payer-select">Paid by</label>
<select id="expense-p

ayer-select" data-testid="expense-payer">
<option value="">Select person</option>
</select>
<span class="error" data-testid="form-error" role="alert" aria-live="polite"></span>
</div>
<div class="form-group">
<span>Split between</span>
<div id="expense-split" data-testid="expense-split"></div

>
<span class="error" data-testid="form-error" role="alert" aria-live="polite"></span>
</div>
<button id="add-expense-btn" data-testid="add-expense">Add Expense</button>
</section>

<section id="expenses-list-section">
<h2>Expenses</h2>
<ul id="expenses-list"></ul>
</section>

<section id="balances-section">
<h2

>Balances</h2>
<ul id="balances-list"></ul>
</section>

<section id="settle-section">
<h2>Settle Up</h2>
<ul id="transfers-list"></ul>
</section>

</main>

<script> ... </

script>
</body>
</html>

But note that we have multiple error spans with same data-testid attribute; tests might look for existence of any with data-testid="form-error". That's fine

.

Implementation details for adding person:

document.getElementById('add-person-btn').addEventListener('click', addPerson);

also allow Enter key on input: input.addEventListener('keypress', e => { if(e.key==='Enter') addPerson(); });

Similarly for

expense form: add expense on button click; also maybe Enter on amount?

When elements update,

need to clear error messages.

Let's craft JS.

Pseudo:

const STORAGE_KEY = 'evenKeelData';

let state = { people:

[], expenses: [] };

function loadState(){
  const saved = localStorage.getItem(STORAGE_KEY);
  if(saved){
    try{ state = JSON.parse(saved); } catch(e){}
  }
}
function saveState(){ local

Storage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function renderPeople(){ const list = document.getElementById('people-list'); list.innerHTML=''; if(state.people.length===0){ list.innerHTML='<li>No people added yet.</li>'; } else { state.people

.forEach(name=>{ const li=document.createElement('li'); li.textContent=name; li.setAttribute('data-testid','person'); li.setAttribute('data-person',name); list.appendChild(li); }); } // update payer select and split

checkboxes
 updatePayerOptions();
 updateSplit

Options();
 renderBalances();
 renderTransfers();
}

function

updatePayerOptions(){ const select=document.getElementById('expense-payer-select'); const prev = select.value; select.innerHTML='<option value="">Select person</option>'; state.people.forEach(name=>{ const opt=document.createElement('option'); opt.value=name; opt

.textContent=name; select.appendChild(opt); }); select.value = prev;
}

function updateSplitOptions(){ const container=document.getElementById('expense-split'); container.innerHTML=''; if(state.people.length===0){ container.innerHTML='<p>No

people to split.</p>'; return; } state.people.forEach(name=>{ const id='split-'+name.replace(/\s+/g,'_'); const label=document.createElement('label'); label

.style.display='block'; const checkbox=document.createElement('input'); checkbox.type='checkbox'; checkbox.value=name; checkbox.checked=true; checkbox.id=id; label.appendChild(checkbox); label.appendChild(document.createTextNode(' '+name

)); container.appendChild(label); });
}

function renderExpenses(){ const list=document.getElementById('expenses-list'); list.innerHTML=''; if(state.expenses.length===0){ list.innerHTML='<li>No expenses yet.</li>'; return; } const sorted = [...state

.expenses].sort((a,b)=>b.id - a.id); sorted.forEach(exp=>{ const li=document.createElement('li'); li.setAttribute('data-testid','expense'); const desc=document.createElement('div'); desc.textContent=`${exp.desc

} – ${formatCents(exp.amountCents)}`; const payer=document.createElement('div'); payer.textContent=`Paid by: ${exp.payer}`; const split=document.createElement('div'); split.textContent

='Split: '+exp.split.join(', '); const delBtn=document.createElement('button'); delBtn.textContent='Delete'; delBtn.setAttribute('data-testid','delete-expense'); delBtn.dataset.id=

exp.id; delBtn.addEventListener('click',()=>{ deleteExpense(exp.id);}); li.appendChild(desc); li.appendChild(payer); li.appendChild(split); li.appendChild(delBtn); list.appendChild(li); });

}

function deleteExpense(id){ state.expenses = state.expenses.filter(e=>e.id!==id); saveState(); renderAll(); }

function formatCents(cents){ const amount = cents/100; return new Intl.NumberFormat('

en-CA',{style:'currency',currency:'CAD'}).format(amount); }

function addPerson(){ const input=document.getElementById('person-name-input'); const nameRaw=input.value.trim(); const errorSpan = input.next

ElementSibling; // expecting error after input? We'll locate using querySelectorAll?
 // Clear previous errors
 clearErrorMessages();
 if(name

Raw==='' ){ showError(input, 'Name cannot be empty'); return; }
 const duplicate = state.people.some(p=>p.toLowerCase()===nameRaw.toLowerCase());
 if(duplicate

){ showError(input, 'Name already exists'); return; }
 state.people.push(nameRaw);
 saveState();
 input.value='';
 renderAll();
}

But error handling: multiple error spans, we can create a

function to show within the same form-group, maybe adjacent span with class error. We'll locate .error inside the same parent.

Implementation: function

showError(inputElement, message){ const parent = inputElement.parentElement; const err = parent.querySelector('[data-testid="form-error"]'); if(err){ err.textContent = message; } else { const span=document.create

Element('span'); span.setAttribute('data-testid','form-error'); span.className='error'; span.textContent=message; parent.appendChild(span); } inputElement.setAttribute('aria-invalid','true'); }

function clearErrorMessages(){ document.querySelectorAll('[

data-testid="form-error"]').forEach(el=>{ el.textContent=''; }); document.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid')); }

Add expense:

function addExpense(){ clearError

Messages(); const descInput=document.getElementById('expense-desc'); const amountInput=document.getElementById('expense-amount'); const payerSelect=document.getElementById('expense-payer-select'); const splitContainer=document.getElementById('expense-split'); const desc=

descInput.value.trim(); const amountStr=amountInput.value.trim(); const payer=payerSelect.value; const splitChecked = Array.from(splitContainer.querySelectorAll('input[type=checkbox]')).filter(cb=>cb.checked).map(cb=>cb.value);
 let valid

=true;
 if(desc===''){ showError(descInput,'Description required'); valid=false; }
 if(amountStr===''){ showError(amountInput,'Amount required'); valid=false; } else {
   const amountNum = Number

(amountStr);
   if(isNaN(amountNum) || amountNum<=0){ showError(amountInput,'Amount must be >0'); valid=false; }
   else {
     // check max 2 decimals
     if(!

/^\d+(\.\d{1,2})?$/.test(amountStr)){ showError(amountInput,'At most 2 decimal places'); valid=false; }
   }
 }
 if(payer==='

'){ showError(payerSelect,'Select who paid'); valid=false; }
 if(splitChecked.length===0){ showError(splitContainer,'Select at least one person'); valid=false; }
 if(!valid) return;

 const amountCents = Math.round(parseFloat

(amountStr)*100); // for two decimals exact

 // Compute shares not needed for storage but used later when calculating balances
 // store expense:

{id,desc,amountCents,payer,split}
 const expense={id:Date.now(),desc,amountCents,payer,split:splitChecked};
 state.expenses.push(expense);
 saveState

();
 // clear inputs
 descInput.value=''; amountInput.value=''; payerSelect.value=''; // reset split checkboxes to checked
 splitContainer.querySelectorAll('input[type=checkbox]').forEach(cb=>

cb.checked=true);
 renderAll();
}

Now render balances:

function renderBalances(){ const list=document.getElementById('balances-list'); list.innerHTML=''; if(state.people.length===0){ list.innerHTML='<li>Add people to see balances

.</li>'; return; }
 const balances = {}; state.people.forEach(p=>balances[p]=0);
 state.expenses.forEach(exp=>{ const shareBase = Math.floor(exp.amountCents / exp.split.length

); let leftover = exp.amountCents - shareBase*exp.split.length; // distribute per ordering of exp.split based on original people order.
 // Determine order: sort exp.split

according to index in state.people.
 const orderedSplit = exp.split.slice().sort((a,b)=> state.people.indexOf(a) - state.people.indexOf(b));
 orderedSplit.forEach(name=>

{ let share = shareBase; if(leftover>0){ share+=1; leftover--; } balances[name] -= share; });
 balances

[exp.payer] += exp.amountCents;
 });
 // display
 const anyNonZero = Object.values(bal

ances).some(v=>v!==0);
 if(!anyNonZero){ list.innerHTML='<li>All settled!</li>'; } else {
   state.people

.forEach(name=>{ const cents = balances[name]; const li=document.createElement('li'); li.setAttribute('data-testid','balance'); li.dataset.person=name; li.dataset.cents=cents

.toString(); li.textContent=`${name}: ${formatCents(cents)}`; list.appendChild(li); });
 }
 // store for transfers generation

renderTransfers(balances);
}

But renderTransfers expects balances param.

function renderTransfers(balances){ const list

=document.getElementById('transfers-list'); list.innerHTML=''; // compute if any non-zero
 const pos = []; const neg = [];
 for(const [

name,cents] of Object.entries(balances)){
   if(cents>0) pos.push({name, cents});
   else if(cents<0

) neg.push({name, cents: -cents}); // positive amount owed
 }
 if(pos.length===0 && neg.length===0){ list.innerHTML='<li>Everyone

is even.</li>'; return; }
 // sort
 pos.sort((a,b)=>b.cents - a.cents); //

largest creditor first
 neg.sort((a,b)=>b.cents - a

.cents); // largest debtor (most owed) first
 const transfers=[];
 let i=0,j=0;
 while(i<pos.length && j<neg.length){

const creditor=pos[i];
   const debtor=neg[j];
   const amount=Math.min(creditor.cents, debtor.cents);
   transfers.push({from:debtor.name, to:credit

or.name, cents:amount});
   creditor.cents-=amount;
   debtor.cents-=amount;
   if(creditor.cents===0) i++;
   if(de

btor.cents===0) j++;
 }
 // display
 transfers.forEach(tr=>{ const li=document.createElement('li'); li.setAttribute('data-testid','transfer'); li.dataset

.from=tr.from; li.dataset.to=tr.to; li.dataset.cents=tr.cents.toString(); li.textContent=`${tr.from} pays ${tr.to}: ${formatCents(tr.cents)}`

; list.appendChild(li); });
}

But we called renderTransfers inside renderBalances, but also need to call independently (e.g., if people

added no expenses). So separate function computeBalances then call both.

Simplify: computeBalances returns object, use

for both.

function computeBalances(){ const balances={}; state.people.forEach(p=>balances[p]=0); state.expenses.forEach(exp=>{ const shareBase=Math.floor(exp.amountCents

/exp.split.length); let leftover=exp.amountCents - shareBase*exp.split.length; const orderedSplit=exp.split.slice().sort((a,b)=>state.people.indexOf(a)-state.people.indexOf(b

)); orderedSplit.forEach(name=>{ let share=shareBase; if(leftover>0){share+=1; leftover--; } balances[name]-=share; }); balances[exp.payer]+=exp

.amountCents; }); return balances; }

Then renderBalances uses computeBalances, same for renderTransfers.

Add function renderAll() that calls renderPeople, renderExpenses, renderBalances, render

Transfers (if needed). Ensure the order.

Implementation for responsive & accessible: CSS styling with max-width:

800px, margin auto, fonts.

Implement focus visible outlines.

Set color scheme: primary (#1

F3A4D) used for header, buttons background maybe. Accent for delete button.

Make button style.

Make error

messages red.

Consider preserve comments.

Now final HTML.

Let's craft final code.