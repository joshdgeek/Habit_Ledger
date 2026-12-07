// Request persistent browser storage so mobile OS doesn't clear local data
if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist();
}

//navigation
function enterApp() {
    document.getElementById('home-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    updateCountBadge();
    setTimeout(() => document.getElementById('amount-input').focus(), 100);
}

function showHome() {
    document.getElementById('app-view').classList.add('hidden');
    document.getElementById('home-view').classList.remove('hidden');
}

function switchTab(tab) {
    const isLog = tab === 'log';
    document.getElementById('panel-log').classList.toggle('hidden', !isLog);
    document.getElementById('panel-insights').classList.toggle('hidden', isLog);

    document.getElementById('tab-log').className = isLog
        ? 'px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white transition'
        : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition';

    document.getElementById('tab-insights').className = !isLog
        ? 'px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white transition'
        : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition';

    if (!isLog) renderInsights();
}