import { state } from './state.js';

let charts = { main: null, projection: null };
export const formatCurrency = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function populateSelects() {
    const bSel = document.getElementById('bank-select');
    const cSel = document.getElementById('category-select');
    if(bSel) bSel.innerHTML = state.banks.map(b => `<option value="${b}">${b}</option>`).join('');
    if(cSel) cSel.innerHTML = state.categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

export function renderSettingsLists() {
    const bList = document.getElementById('manage-banks');
    const cList = document.getElementById('manage-categories');
    
    if(bList) {
        bList.innerHTML = state.banks.map(b => `
            <li class="income-item" style="padding:8px 12px; font-size:0.9rem">
                <span>${b}</span>
                <button class="delete-btn" onclick="deleteBankGlobal('${b}')">✕</button>
            </li>
        `).join('');
    }

    if(cList) {
        cList.innerHTML = state.categories.map(c => `
            <li class="income-item" style="padding:8px 12px; font-size:0.9rem">
                <div style="display:flex; align-items:center; gap:8px">
                    <div style="width:10px; height:10px; border-radius:50%; background:${c.color}"></div>
                    <span>${c.name}</span>
                </div>
                <button class="delete-btn" onclick="deleteCategoryGlobal('${c.name}')">✕</button>
            </li>
        `).join('');
    }
}

export function updateGoalUI(currentTotal) {
    const percent = state.goal > 0 ? Math.min((currentTotal / state.goal) * 100, 100) : 0;
    const goalDisplay = document.getElementById('goal-value');
    if(goalDisplay) goalDisplay.innerText = formatCurrency(state.goal);
    
    const fill = document.getElementById('progress-bar-fill');
    if(fill) fill.style.width = `${percent}%`;
    
    const percentDisplay = document.getElementById('goal-percent');
    if(percentDisplay) percentDisplay.innerText = `${percent.toFixed(1)}% da sua meta`;
}

export function renderIncomeList(month, onDelete) {
    const list = document.getElementById('income-list');
    if(!list) return;
    
    list.innerHTML = '';
    const filtered = state.transactions.filter(t => t.date.startsWith(month));

    if (filtered.length === 0) {
        list.innerHTML = '<p style="text-align:center; padding:20px; color:#888;">Nenhum lançamento neste mês.</p>';
        return;
    }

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
            </div>`;
        
        li.querySelector('.delete-btn').onclick = () => onDelete(t.id);
        list.appendChild(li);
    });
}

export function renderCharts(month) {
    const filtered = state.transactions.filter(t => t.date.startsWith(month));
    const dataMap = {};
    filtered.forEach(t => dataMap[t.bank] = (dataMap[t.bank] || 0) + t.amount);

    const canvas = document.getElementById('myChart');
    if(!canvas) return;

    if (charts.main) charts.main.destroy();
    charts.main = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(dataMap),
            datasets: [{ 
                data: Object.values(dataMap), 
                backgroundColor: ['#00b09b', '#96c93d', '#ffbb33', '#ff4444', '#33b5e5'] 
            }]
        },
        options: { plugins: { legend: { position: 'bottom', labels: { color: '#888' } } } }
    });
    
    renderProjection();
}

function renderProjection() {
    const canvas = document.getElementById('projectionChart');
    if(!canvas) return;
    if (charts.projection) charts.projection.destroy();
    
    // 1. Agrupar totais por mês/ano
    const monthlyTotals = {};
    state.transactions.forEach(t => {
        const month = t.date.substring(0, 7); // Pega o formato "YYYY-MM"
        monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
    });

    // 2. Ordenar os meses cronologicamente e pegar os últimos 6
    const sortedMonths = Object.keys(monthlyTotals).sort();
    const lastSixMonths = sortedMonths.slice(-6);
    const dataValues = lastSixMonths.map(m => monthlyTotals[m]);
    const labels = lastSixMonths.map(m => {
        const [year, month] = m.split('-');
        return `${month}/${year.substring(2)}`; // Formato MM/AA
    });

    // 3. Renderizar gráfico de barras
    charts.projection = new Chart(canvas, {
        type: 'bar', // Alterado de 'line' para 'bar'
        data: {
            labels: labels.length > 0 ? labels : ['Sem dados'],
            datasets: [{ 
                label: 'Total Mensal R$', 
                data: dataValues.length > 0 ? dataValues : [0], 
                backgroundColor: '#96c93d',
                borderRadius: 5
            }]
        },
        options: { 
            plugins: { 
                legend: { display: false } 
            }, 
            scales: { 
                y: { 
                    beginAtZero: true,
                    ticks: { color: '#888' } 
                },
                x: {
                    ticks: { color: '#888' }
                }
            } 
        }
    });
}

export function generatePDF(month) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const filtered = state.transactions.filter(t => t.date.startsWith(month));
    const total = filtered.reduce((a, b) => a + b.amount, 0);

    doc.setFontSize(18);
    doc.text(`Relatório Mensal - ${month}`, 14, 20);
    doc.setFontSize(12);
    doc.text(`Total: ${formatCurrency(total)}`, 14, 30);

    doc.autoTable({
        startY: 40,
        head: [['Banco', 'Categoria', 'Valor']],
        body: filtered.map(t => [t.bank, t.category, formatCurrency(t.amount)]),
        headStyles: { fillColor: [0, 176, 155] }
    });
    doc.save(`Relatorio_${month}.pdf`);
}