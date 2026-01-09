import { state, saveData } from './state.js';
import * as ui from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    const filter = document.getElementById('month-filter');
    filter.value = new Date().toISOString().substring(0, 7);
    filter.onchange = refresh;

    // Vinculação Global para botões HTML
    window.switchTab = (id, btn) => {
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        document.getElementById(id).classList.remove('hidden');
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        btn.classList.add('active');
        if(id === 'view-reports') ui.renderCharts(filter.value);
    };

    window.addIncome = () => {
        const amt = parseFloat(document.getElementById('amount').value);
        if(!amt) return alert("Insira um valor");
        state.transactions.push({
            id: Date.now(),
            bank: document.getElementById('bank-select').value,
            category: document.getElementById('category-select').value,
            amount: amt,
            date: filter.value + "-01"
        });
        saveData();
        refresh();
        document.getElementById('amount').value = '';
    };

    window.changeGoal = () => {
        const val = prompt("Nova meta mensal:", state.goal);
        if(val !== null) { state.goal = parseFloat(val) || 0; saveData(); refresh(); }
    };

    window.registerBank = () => {
        const n = document.getElementById('new-bank-name').value.trim();
        if(n) { state.banks.push(n); saveData(); ui.populateSelects(); alert("Salvo!"); }
    };

    window.registerCategory = () => {
        const n = document.getElementById('new-category-name').value.trim();
        const c = document.getElementById('new-category-color').value;
        if(n) { state.categories.push({name: n, color: c}); saveData(); ui.populateSelects(); alert("Salvo!"); }
    };

    refresh();
});

function refresh() {
    const m = document.getElementById('month-filter').value;
    const current = state.transactions.filter(t => t.date.startsWith(m)).reduce((a,b) => a+b.amount, 0);
    
    ui.populateSelects(); // Resolve o bug dos selects sumirem
    ui.updateGoalUI(current);
    ui.renderIncomeList(m, (id) => {
        if(confirm("Excluir?")) {
            state.transactions = state.transactions.filter(t => t.id !== id);
            saveData();
            refresh();
        }
    });
    document.getElementById('total-display').innerText = ui.formatCurrency(current);
}