const STORAGE_KEY = 'habitledger_debits_v1';
let selectedCategory = 'Food';
let selectedIntent = 'Need';

// get debit from local storage
function getDebits() {
    try {
        // get them by duration
        let days = getSelectedDays();
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        let lastDate = cutoff.getDate() - days;
        console.log({ lastDate, cutoff });
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

// 2. Map your dropdown values to days (defaulting to 30)
function getSelectedDays() {
    const filterValue = document.getElementById('date-filter')?.value;
    const dayMap = {
        last_30_days: 30,
        last_90_days: 90,
        last_year: 365
    };
    return dayMap[filterValue] || 30;
}

// 3. Return ONLY transactions within the selected time range
function getFilteredDebits() {
    const days = getSelectedDays();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return getDebits().filter(debit => new Date(debit.timestamp) >= cutoff);
}

document.getElementById('date-filter')?.addEventListener('change', () => {
    renderInsights();
});

//save debit to local storage
function saveDebits(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    updateCountBadge();
}

//update habit count in home view
function updateCountBadge() {
    document.getElementById('entry-count').textContent = getDebits().length;
}


// Form Selection Helpers
function selectCategory(btn) {
    selectedCategory = btn.dataset.cat;
    document.querySelectorAll('.cat-btn').forEach(b => {
        b.className = 'cat-btn py-2.5 px-3 rounded-xl text-xs font-medium bg-card border border-zinc-800 text-zinc-400 hover:border-zinc-700';
    });
    btn.className = 'cat-btn py-2.5 px-3 rounded-xl text-xs font-medium bg-violet-600/20 border border-violet-500 text-violet-200';
}

function selectIntent(btn) {
    selectedIntent = btn.dataset.intent;
    const styles = {
        Need: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
        Planned: 'bg-violet-500/20 text-violet-300 border border-violet-500/40',
        Impulse: 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40'
    };
    document.querySelectorAll('.intent-btn').forEach(b => {
        b.className = 'intent-btn py-2.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200';
    });
    btn.className = `intent-btn py-2.5 rounded-lg text-xs font-semibold ${styles[selectedIntent]}`;
}

// Record Transaction
function saveDebit() {
    const amountEl = document.getElementById('amount-input');
    const noteEl = document.getElementById('note-input');
    const amount = parseFloat(amountEl.value);

    if (!amount || amount <= 0) {
        amountEl.focus();
        return;
    }

    const now = new Date();
    const entry = {
        id: Date.now(),
        amount,
        category: selectedCategory,
        intent: selectedIntent,
        note: noteEl.value.trim(),
        timestamp: now.toISOString(),
        hour: now.getHours()
    };

    const debits = getDebits();
    debits.unshift(entry);
    saveDebits(debits);

    // Reset inputs & flash confirmation
    amountEl.value = '';
    noteEl.value = '';
    const toast = document.getElementById('toast');
    toast.textContent = `Logged ₦${amount.toLocaleString()} (${selectedCategory} • ${selectedIntent})`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2200);
}

// Render Habit Analytics
function renderInsights() {
    const debits = getFilteredDebits();
    const listEl = document.getElementById('history-list');

    if (debits.length === 0) {
        document.getElementById('total-spent').textContent = '₦0';
        document.getElementById('impulse-total').textContent = '₦0 (0%)';
        document.getElementById('danger-window').textContent = '—';
        document.getElementById('top-frequency').textContent = '—';
        listEl.innerHTML = '<p class="text-xs text-zinc-500 text-center py-6">No debits logged yet.</p>';
        return;
    }

    let total = 0, needSum = 0, plannedSum = 0, impulseSum = 0;
    const catCounts = {};
    const timeBlocks = { 'Morning (5am–12pm)': 0, 'Afternoon (12pm–5pm)': 0, 'Evening (5pm–9pm)': 0, 'Late Night (9pm–5am)': 0 };

    debits.forEach(d => {
        total += d.amount;
        if (d.intent === 'Need') needSum += d.amount;
        if (d.intent === 'Planned') plannedSum += d.amount;
        if (d.intent === 'Impulse') impulseSum += d.amount;

        catCounts[d.category] = (catCounts[d.category] || 0) + 1;

        const h = d.hour;
        if (h >= 5 && h < 12) timeBlocks['Morning (5am–12pm)'] += d.amount;
        else if (h >= 12 && h < 17) timeBlocks['Afternoon (12pm–5pm)'] += d.amount;
        else if (h >= 17 && h < 21) timeBlocks['Evening (5pm–9pm)'] += d.amount;
        else timeBlocks['Late Night (9pm–5am)'] += d.amount;
    });

    const impulsePct = Math.round((impulseSum / total) * 100);
    document.getElementById('total-spent').textContent = `₦${total.toLocaleString()}`;
    document.getElementById('impulse-total').textContent = `₦${impulseSum.toLocaleString()} (${impulsePct}%)`;

    document.getElementById('bar-need').style.width = `${(needSum / total) * 100}%`;
    document.getElementById('bar-planned').style.width = `${(plannedSum / total) * 100}%`;
    document.getElementById('bar-impulse').style.width = `${(impulseSum / total) * 100}%`;

    // Highest spend time block & most frequent category
    const topWindow = Object.entries(timeBlocks).sort((a, b) => b[1] - a[1])[0];
    const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('danger-window').textContent = topWindow[0].split(' ')[0];
    document.getElementById('top-frequency').textContent = `${topCat[0]} (${topCat[1]}x)`;

    // Render Transaction Feed
    const badgeColors = {
        Need: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        Planned: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
        Impulse: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/20'
    };

    listEl.innerHTML = debits.slice(0, 30).map(d => {
        const dateStr = new Date(d.timestamp).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        return `
          <div class="flex items-center justify-between p-3.5 rounded-xl bg-card border border-zinc-800/80">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold text-zinc-100">${d.category}</span>
                <span class="text-[10px] px-2 py-0.5 rounded-full border ${badgeColors[d.intent]}">${d.intent}</span>
              </div>
              <p class="text-xs text-zinc-500">${d.note ? `${d.note} • ` : ''}${dateStr}</p>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-sm font-bold text-white">₦${d.amount.toLocaleString()}</span>
              <button onclick="deleteDebit(${d.id})" title="Delete" class="text-zinc-600 hover:text-rose-400 text-xs">✕</button>
            </div>
          </div>
        `;
    }).join('');
}

function deleteDebit(id) {
    const updated = getDebits().filter(d => d.id !== id);
    saveDebits(updated);
    renderInsights();
}

//clear transaction history
function clearHistory() {
    if (confirm('Are you sure you want to clear all transaction history? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        renderInsights();
        //change habit count to 0
        document.getElementById('entry-count').textContent = '0';
    }
}


// Backup & Restore
function exportJSON() {
    const blob = new Blob([JSON.stringify(getDebits(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habitledger-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const imported = JSON.parse(e.target.result);
            if (Array.isArray(imported)) {
                saveDebits(imported);
                renderInsights();
            }
        } catch {
            alert('Invalid backup file.');
        }
    };
    reader.readAsText(file);
}