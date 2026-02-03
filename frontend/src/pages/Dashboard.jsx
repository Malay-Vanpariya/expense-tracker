import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import { toast } from 'react-toastify';
import Cards from '../components/Cards.jsx';
import CategoryPie from '../components/charts/CategoryPie.jsx';
import MonthlyBar from '../components/charts/MonthlyBar.jsx';

export default function Dashboard() {
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [monthly, setMonthly] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const s = await api.get('/dashboard/summary');
        setSummary(s.data || { totalIncome: 0, totalExpense: 0, balance: 0 });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load summary');
      }
      try {
        const m = await api.get('/dashboard/monthly');
        setMonthly(Array.isArray(m.data) ? m.data : []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load monthly data');
      }
      try {
        const t = await api.get('/transactions');
        setTransactions(Array.isArray(t.data) ? t.data : []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load transactions');
      }
    })();
  }, []);

  const categoryData = useMemo(() => {
    const map = new Map();
    for (const t of transactions.filter(t => t.type === 'Expense')) {
      map.set(t.category, (map.get(t.category) || 0) + t.amount);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      <Cards summary={summary} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-4 pie-panel">
          <h2 className="font-semibold mb-2">Expenses by Category</h2>
          <CategoryPie data={categoryData} />
        </div>
        <div className="card p-4">
          <h2 className="font-semibold mb-2">Monthly Income vs Expense</h2>
          <MonthlyBar data={monthly} />
        </div>
      </div>
    </div>
  );
}