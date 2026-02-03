export default function Cards({ summary }) {
  const items = [
    { label: 'Total Income', value: summary.totalIncome, accent: 'text-primary' },
    { label: 'Total Expense', value: summary.totalExpense, accent: 'text-expense' },
    { label: 'Balance', value: summary.balance, accent: 'text-primary' }
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {items.map(i => (
        <div key={i.label} className="card p-5">
          <div className="card-title">{i.label}</div>
          <div className={`text-3xl font-bold ${i.accent}`}>{i.value}</div>
        </div>
      ))}
    </div>
  );
}