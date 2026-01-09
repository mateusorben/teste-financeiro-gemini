import { state } from './state.js';

let charts = { main: null, projection: null };

export const formatCurrency = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function populateSelects() {
    const bSel = document.getElementById('bank-select');
    const cSel = document.getElementById('category-select');
    if(bSel) bSel.innerHTML = state.banks.map(b => `<option value="${b}">${b}</option>`).join('');
    if(cSel) cSel.innerHTML = state.categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

export function updateGoalUI(currentTotal) {
    const percent = state.goal > 0 ? Math.min((currentTotal / state.goal) * 100, 100) : 0;
    document.getElementById('goal-value').innerText = formatCurrency(state.goal);
    document.getElementById('goal-percent').innerText = `${percent.toFixed(1)}% da sua meta`;
    document.getElementById('progress-bar-fill').style.width = `${percent}%`;
}

export function renderIncomeList(month, onDelete) {
    const list = document.getElementById('income-list');
    list.innerHTML = '';
    const filtered = state.transactions.filter(t => t.date.startsWith(month));

    filtered.slice().reverse().forEach(t => {
        const cat = state.categories.find(c => c.name === t.category) || { color: '#888' };
        const li = document.createElement('li');
        li.className = 'income-item';
        li.innerHTML = `
            <div class="income-info">
                <h4>${t.bank} <span class="category-tag" style="background:${cat.color}">${t.category}</span></h4>
            </div>
            <div>
                <strong>${formatCurrency(t.amount)}</strong>
                <button class="delete-btn">✕</button>
            </div>
        `;
        li.querySelector('.delete-btn').onclick = () => onDelete(t.id);
        list.appendChild(li);
    });
}

export function renderCharts(month) {
    const filtered = state.transactions.filter(t => t.date.startsWith(month));
    const dataMap = {};
    filtered.forEach(t => dataMap[t.bank] = (dataMap[t.bank] || 0) + t.amount);

    if (charts.main) charts.main.destroy();
    charts.main = new Chart(document.getElementById('myChart'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(dataMap),
            datasets: [{ data: Object.values(dataMap), backgroundColor: ['#00b09b', '#96c93d', '#ffbb33', '#ff4444'] }]
        },
        options: { plugins: { legend: { position: 'bottom', labels: { color: '#fff' } } } }
    });

    renderProjection(filtered);
}

function renderProjection(filtered) {
    if (charts.projection) charts.projection.destroy();
    const avg = filtered.reduce((a, b) => a + b.amount, 0) || 100; // Valor base p/ exemplo
    
    charts.projection = new Chart(document.getElementById('projectionChart'), {
        type: 'line',
        data: {
            labels: ['M+1', 'M+2', 'M+3', 'M+4', 'M+5', 'M+6'],
            datasets: [{
                label: 'Previsão R$',
                data: [avg, avg*1.05, avg*1.11, avg*1.18, avg*1.25, avg*1.33],
                borderColor: '#96c93d',
                borderDash: [5, 5],
                tension: 0.3
            }]
        },
        options: { plugins: { legend: { display: false } }, scales: { y: { ticks: { color: '#888' } } } }
    });
}