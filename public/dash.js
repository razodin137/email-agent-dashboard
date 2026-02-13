
// Tab Switching Logic
function showTab(tabId) {
    // Update Sidebar Active State
    document.querySelectorAll('.sidebar-item').forEach(el => {
        el.classList.remove('bg-black', 'text-white', 'shadow-none', 'translate-x-[2px]', 'translate-y-[2px]');
        el.classList.add('bg-white', 'text-black', 'hover:bg-slate-100', 'shadow-hard');
    });

    const activeBtn = document.getElementById(`btn-${tabId}`);
    if (activeBtn) {
        activeBtn.classList.remove('bg-white', 'text-black', 'hover:bg-slate-100', 'shadow-hard');
        activeBtn.classList.add('bg-black', 'text-white', 'shadow-none', 'translate-x-[2px]', 'translate-y-[2px]');
    }

    // Show View
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    document.getElementById(`view-${tabId}`).classList.remove('hidden');

    // Update Header
    document.getElementById('page-title').innerText = tabId.replace('-', ' ').toUpperCase();
}

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    showTab('agents');
});

// Toggle Agent (Mock)
function toggleAgent(btn, agentId) {
    const isEnabled = btn.classList.contains('bg-green-400');

    // Toggle visual state immediately for responsiveness
    if (isEnabled) {
        btn.classList.remove('bg-green-400');
        btn.classList.add('bg-slate-300');
        btn.querySelector('div').classList.remove('translate-x-6');
        btn.querySelector('div').classList.add('translate-x-0');
    } else {
        btn.classList.remove('bg-slate-300');
        btn.classList.add('bg-green-400');
        btn.querySelector('div').classList.remove('translate-x-0');
        btn.querySelector('div').classList.add('translate-x-6');
    }

    // In a real app, you'd fetch POST /api/agent/toggle { id: agentId } here
    console.log(`Toggled agent ${agentId} to ${!isEnabled}`);
}
