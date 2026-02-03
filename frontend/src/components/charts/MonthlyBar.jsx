import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function MonthlyBar({ data }) {
  const chartData = data.map(d => ({ month: d.month, Income: d.income, Expense: d.expense }));
  return (
    <div className="h-80">
      <ResponsiveContainer>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Income" fill="#2E7D32" />
          <Bar dataKey="Expense" fill="#C62828" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}