import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import api from '../api/axios.js';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const categories = ['Food', 'Travel', 'Rent', 'Shopping', 'Salary', 'Investment', 'Other'];
const types = ['Expense', 'Income'];

export default function Transactions() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', category: 'Food', date: dayjs().format('YYYY-MM-DD'), type: 'Expense', notes: '' });
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ q: '', type: '', category: '', startDate: '', endDate: '' });

  async function load() {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
    const { data } = await api.get('/transactions', { params });
    setList(data);
  }

  useEffect(() => { load(); }, [filters]);

  function onChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.title) {
      toast.error('Title is required');
      return;
    }
    const amt = Number(form.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error('Amount must be a positive number');
      return;
    }
    const payload = { ...form, amount: amt, date: new Date(form.date) };
    try {
      if (editing) {
        await api.put(`/transactions/${editing}`, payload);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', payload);
        toast.success('Transaction added');
      }
      setForm({ title: '', amount: '', category: 'Food', date: dayjs().format('YYYY-MM-DD'), type: 'Expense', notes: '' });
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    }
  }

  async function onDelete(id) {
    await api.delete(`/transactions/${id}`);
    toast.info('Deleted');
    load();
  }

  function onEdit(t) {
    setEditing(t._id);
    setForm({ title: t.title, amount: String(t.amount), category: t.category, date: dayjs(t.date).format('YYYY-MM-DD'), type: t.type, notes: t.notes || '' });
  }

  async function exportCSV() {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));
    const res = await api.get('/transactions/export/csv', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function exportPDF() {
    const doc = new jsPDF();
    const rows = list.map(t => [t.title, t.amount, t.category, t.type, dayjs(t.date).format('YYYY-MM-DD')]);
    doc.autoTable({ head: [['Title','Amount','Category','Type','Date']], body: rows });
    doc.save('transactions.pdf');
  }

  return (
    <div className="space-y-6">
      <div className="border rounded p-4">
        <h2 className="font-semibold mb-3">Add / Edit Transaction</h2>
        <form className="grid grid-cols-1 md:grid-cols-6 gap-3" onSubmit={onSubmit}>
          <input className="input" name="title" placeholder="Title" value={form.title} onChange={onChange} />
          <input className="input" name="amount" placeholder="Amount" type="number" min="0" step="0.01" value={form.amount} onChange={onChange} />
          <select className="select" name="category" value={form.category} onChange={onChange}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className="input" name="date" type="date" value={form.date} onChange={onChange} />
          <select className="select" name="type" value={form.type} onChange={onChange}>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input className="input" name="notes" placeholder="Notes" value={form.notes} onChange={onChange} />
          <div className="md:col-span-6">
            <button className="btn btn-primary" type="submit">{editing ? 'Update' : 'Add'}</button>
            {editing && <button className="btn btn-outline ml-2" type="button" onClick={() => { setEditing(null); setForm({ title: '', amount: '', category: 'Food', date: dayjs().format('YYYY-MM-DD'), type: 'Expense', notes: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="border rounded p-4">
        <div className="flex flex-wrap gap-2 items-end mb-3">
          <input className="input" placeholder="Search title" value={filters.q} onChange={e => setFilters({ ...filters, q: e.target.value })} />
          <select className="select" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All Types</option>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="select" value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className="input" type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} />
          <input className="input" type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} />
          <div className="ml-auto space-x-2">
            <button className="btn btn-outline" onClick={exportCSV}>Export CSV</button>
            <button className="btn btn-outline" onClick={exportPDF}>Export PDF</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-2">Title</th>
                <th className="text-left p-2">Amount</th>
                <th className="text-left p-2">Category</th>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Date</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map(t => (
                <tr key={t._id} className="">
                  <td>{t.title}</td>
                  <td>{t.amount}</td>
                  <td>{t.category}</td>
                  <td>{t.type}</td>
                  <td>{dayjs(t.date).format('YYYY-MM-DD')}</td>
                  <td className="p-2">
                    <button className="btn btn-outline mr-2" onClick={() => onEdit(t)}>Edit</button>
                    <button className="btn bg-expense text-white hover:bg-expense-dark" onClick={() => onDelete(t._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}