import { state, saveData } from './state.js';

export function addTransaction(bank, category, amount, month) {
    const transaction = {
        id: Date.now(),
        bank,
        category,
        amount: parseFloat(amount),
        date: month + "-01"
    };
    state.transactions.push(transaction);
    saveData();
}

export function deleteTransaction(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveData();
}

export function getReportData(month) {
    const filtered = state.transactions.filter(t => t.date.startsWith(month));
    const dataMap = {};
    filtered.forEach(t => {
        dataMap[t.bank] = (dataMap[t.bank] || 0) + t.amount;
    });
    return dataMap;
}

export function getTotalByMonth(month) {
    return state.transactions
        .filter(t => t.date.startsWith(month))
        .reduce((acc, t) => acc + t.amount, 0);
}