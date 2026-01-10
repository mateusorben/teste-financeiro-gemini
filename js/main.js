import { state, saveData } from './state.js';
import * as ui from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    const filter = document.getElementById('month-filter');
    
    // Garante que o filtro tenha o mês atual no carregamento
    if (!filter.value) {
        filter.value = new Date().toISOString().substring(0, 7);
    }
    
    filter.onchange = refresh;

    // --- VINCULAÇÃO GLOBAL PARA O HTML (onclick) ---
    window.switchTab = (id, btn) => {
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        document.getElementById(id).classList.remove('hidden');
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        btn.classList.add('active');
        
        if(id === 'view-reports') ui.renderCharts(filter.value);
        if(id === 'view-settings') ui.renderSettingsLists();
    };

    window.addIncome = () => {
        const amtInput = document.getElementById('amount');
        const amt = parseFloat(amtInput.value);
        
        if(!amt || amt <= 0) {
            alert("Por favor, insira um valor válido.");
            return;
        }
        
        const bank = document.getElementById('bank-select').value;
        const category = document.getElementById('category-select').value;

        state.transactions.push({ 
            id: Date.now(), 
            bank, 
            category, 
            amount: amt, 
            date: filter.value + "-01" 
        });
        
        saveData();
        refresh();
        amtInput.value = '';
    };

    window.registerBank = () => {
        const nameInput = document.getElementById('new-bank-name');
        const name = nameInput.value.trim();
        if(name && !state.banks.includes(name)) {
            state.banks.push(name);
            saveData();
            refresh();
            nameInput.value = '';
        }
    };

    window.registerCategory = () => {
        const nameInput = document.getElementById('new-category-name');
        const name = nameInput.value.trim();
        const color = document.getElementById('new-category-color').value;
        if(name) {
            state.categories.push({ name, color });
            saveData();
            refresh();
            nameInput.value = '';
        }
    };

    window.deleteBankGlobal = (name) => {
        if(confirm(`Excluir banco ${name}?`)) {
            state.banks = state.banks.filter(b => b !== name);
            saveData();
            refresh();
        }
    };

    window.deleteCategoryGlobal = (name) => {
        if(confirm(`Excluir tipo ${name}?`)) {
            state.categories = state.categories.filter(c => c.name !== name);
            saveData();
            refresh();
        }
    };

    window.changeGoal = () => {
        const val = prompt("Nova meta mensal:", state.goal);
        if(val !== null) { 
            state.goal = parseFloat(val) || 0; 
            saveData(); 
            refresh(); 
        }
    };

    window.exportToPDF = () => {
        if(!state.isPro) return alert("Recurso disponível apenas no plano Pro!");
        ui.generatePDF(filter.value);
    };

    window.exportData = () => {
        const data = JSON.stringify(state);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup_renda_passiva_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    window.importData = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                if (imported.transactions && imported.banks) {
                    Object.assign(state, imported);
                    saveData();
                    alert("Dados importados com sucesso!");
                    location.reload();
                }
            } catch (err) {
                alert("Erro ao importar backup.");
            }
        };
        reader.readAsText(file);
    };

    window.subscribe = (plan) => {
        state.isPro = true;
        saveData();
        alert(`Assinado plano ${plan}!`);
        location.reload();
    };

    // Inicialização do Tema
    const themeBtn = document.getElementById('theme-toggle');
    if(themeBtn) {
        themeBtn.onclick = () => {
            document.body.classList.toggle('light-theme');
            localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
        };
    }
    if(localStorage.getItem('theme') === 'light') document.body.classList.add('light-theme');

    // CHAMADA INICIAL: Carrega tudo ao abrir
    refresh();
});

function refresh() {
    const filter = document.getElementById('month-filter');
    const m = filter.value;
    
    const filteredTransactions = state.transactions.filter(t => t.date.startsWith(m));
    const total = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
    
    ui.populateSelects();
    ui.updateGoalUI(total);
    ui.renderSettingsLists();
    ui.renderIncomeList(m, (id) => { 
        if(confirm("Excluir este lançamento?")) { 
            state.transactions = state.transactions.filter(t => t.id !== id); 
            saveData(); 
            refresh(); 
        } 
    });
    
    const display = document.getElementById('total-display');
    if(display) display.innerText = ui.formatCurrency(total);
}