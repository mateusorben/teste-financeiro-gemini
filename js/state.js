export const state = {
    transactions: JSON.parse(localStorage.getItem('passiveIncomeData')) || [],
    banks: JSON.parse(localStorage.getItem('passiveIncomeBanks')) || ['Nubank', 'Inter', 'XP'],
    categories: JSON.parse(localStorage.getItem('passiveIncomeCategories')) || [
        { name: 'Dividendos', color: '#00b09b' },
        { name: 'FIIs', color: '#96c93d' }
    ],
    goal: parseFloat(localStorage.getItem('passiveIncomeGoal')) || 0,
    isPro: localStorage.getItem('isProUser') === 'true'
};

export function saveData() {
    localStorage.setItem('passiveIncomeData', JSON.stringify(state.transactions));
    localStorage.setItem('passiveIncomeBanks', JSON.stringify(state.banks));
    localStorage.setItem('passiveIncomeCategories', JSON.stringify(state.categories));
    localStorage.setItem('passiveIncomeGoal', state.goal);
    localStorage.setItem('isProUser', state.isPro);
}