// --- VARIÁVEIS GLOBAIS ---
let transactions = JSON.parse(localStorage.getItem('passiveIncomeData')) || [];
let banks = JSON.parse(localStorage.getItem('passiveIncomeBanks')) || ['Nubank', 'Inter', 'XP'];

// Inicializa categorias como objetos com cores padrão se não existirem
let categories = JSON.parse(localStorage.getItem('passiveIncomeCategories')) || [
    { name: 'Dividendos', color: '#00b09b' },
    { name: 'FIIs', color: '#96c93d' },
    { name: 'Juros', color: '#ffbb33' }
];

let myChart = null;

// --- INICIALIZAÇÃO ---
document.getElementById('month-filter').value = new Date().toISOString().substring(0, 7);
updateUI();
renderSettingsLists();
populateSelects();

// --- NAVEGAÇÃO ---
function switchTab(viewId, navBtn) {
    document.querySelectorAll('.view').forEach(el => {
        el.classList.add('hidden');
        el.classList.remove('active');
    });
    const targetView = document.getElementById(viewId);
    targetView.classList.remove('hidden');
    targetView.classList.add('active');
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    navBtn.classList.add('active');
    if(viewId === 'view-reports') setTimeout(renderReports, 50);
}

// --- LÓGICA DE RENDIMENTOS ---
function addIncome() {
    const bank = document.getElementById('bank-select').value;
    const categoryName = document.getElementById('category-select').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const selectedMonth = document.getElementById('month-filter').value;

    if (!bank || !categoryName || isNaN(amount) || amount <= 0) {
        alert('Preencha todos os campos!');
        return;
    }

    const transaction = {
        id: Date.now(),
        bank,
        category: categoryName,
        amount,
        date: selectedMonth + "-01"
    };

    transactions.push(transaction);
    saveData();
    updateUI();
    document.getElementById('amount').value = '';
}

function updateUI() {
    const filter = document.getElementById('month-filter').value;
    const list = document.getElementById('income-list');
    list.innerHTML = '';
    let total = 0;

    const filtered = transactions.filter(t => t.date.startsWith(filter));

    filtered.slice().reverse().forEach(t => {
        total += t.amount;
        
        // Busca a cor da categoria
        const catObj = categories.find(c => c.name === t.category) || { color: '#888' };
        
        const li = document.createElement('li');
        li.classList.add('income-item');
        li.innerHTML = `
            <div class="income-info">
                <h4>${t.bank} <span class="category-tag" style="background-color: ${catObj.color}">${t.category}</span></h4>
            </div>
            <div>
                <strong>${formatCurrency(t.amount)}</strong>
                <button class="delete-btn" onclick="removeIncome(${t.id})">✕</button>
            </div>
        `;
        list.appendChild(li);
    });

    document.getElementById('total-display').innerText = formatCurrency(total);
}

function removeIncome(id) {
    if(confirm('Apagar registro?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        updateUI();
    }
}

// --- RELATÓRIOS ---
function renderReports() {
    const filter = document.getElementById('month-filter').value;
    const filtered = transactions.filter(t => t.date.startsWith(filter));
    const reportList = document.getElementById('report-list');
    reportList.innerHTML = '';

    if (filtered.length === 0) {
        reportList.innerHTML = '<p style="text-align:center; padding:20px;">Sem dados.</p>';
        if (myChart) myChart.destroy();
        return;
    }

    const dataMap = {};
    filtered.forEach(t => { dataMap[t.bank] = (dataMap[t.bank] || 0) + t.amount; });

    const ctx = document.getElementById('myChart').getContext('2d');
    if (myChart) myChart.destroy();
    
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(dataMap),
            datasets: [{
                data: Object.values(dataMap),
                backgroundColor: ['#00b09b', '#96c93d', '#ffbb33', '#ff4444', '#33b5e5', '#a333c8'],
                borderWidth: 0
            }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#e0e0e0' } } } }
    });

    Object.entries(dataMap).forEach(([name, val]) => {
        const li = document.createElement('li');
        li.classList.add('income-item');
        li.innerHTML = `<span>${name}</span><strong>${formatCurrency(val)}</strong>`;
        reportList.appendChild(li);
    });
}

// --- GESTÃO DE BANCOS E CATEGORIAS ---
function registerBank() {
    const name = document.getElementById('new-bank-name').value.trim();
    if (name && !banks.includes(name)) {
        banks.push(name);
        saveData();
        renderSettingsLists();
        populateSelects();
        document.getElementById('new-bank-name').value = '';
    }
}

function registerCategory() {
    const name = document.getElementById('new-category-name').value.trim();
    const color = document.getElementById('new-category-color').value;
    
    if (name && !categories.some(c => c.name === name)) {
        categories.push({ name, color });
        saveData();
        renderSettingsLists();
        populateSelects();
        document.getElementById('new-category-name').value = '';
    }
}

function deleteBank(name) {
    if(confirm(`Remover banco ${name}?`)) {
        banks = banks.filter(b => b !== name);
        saveData();
        renderSettingsLists();
        populateSelects();
    }
}

function deleteCategory(name) {
    if(confirm(`Remover tipo ${name}?`)) {
        categories = categories.filter(c => c.name !== name);
        saveData();
        renderSettingsLists();
        populateSelects();
    }
}

function renderSettingsLists() {
    document.getElementById('banks-list').innerHTML = banks.map(b => `
        <li class="income-item"><span>${b}</span><button class="delete-btn" onclick="deleteBank('${b}')">✕</button></li>
    `).join('');

    document.getElementById('categories-list').innerHTML = categories.map(c => `
        <li class="income-item">
            <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:12px; height:12px; border-radius:50%; background:${c.color}"></div>
                <span>${c.name}</span>
            </div>
            <button class="delete-btn" onclick="deleteCategory('${c.name}')">✕</button>
        </li>
    `).join('');
}

function populateSelects() {
    document.getElementById('bank-select').innerHTML = banks.map(b => `<option value="${b}">${b}</option>`).join('');
    document.getElementById('category-select').innerHTML = categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

// --- BACKUP E PERSISTÊNCIA ---
function saveData() {
    localStorage.setItem('passiveIncomeData', JSON.stringify(transactions));
    localStorage.setItem('passiveIncomeBanks', JSON.stringify(banks));
    localStorage.setItem('passiveIncomeCategories', JSON.stringify(categories));
}

function formatCurrency(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

function exportData() {
    const data = JSON.stringify({ transactions, banks, categories });
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_renda.json`;
    a.click();
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            transactions = imported.transactions || [];
            banks = imported.banks || [];
            categories = imported.categories || [];
            saveData();
            location.reload();
        } catch (err) { alert('Erro ao importar.'); }
    };
    reader.readAsText(file);
}