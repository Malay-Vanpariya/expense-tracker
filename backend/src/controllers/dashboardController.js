import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';

export async function summary(req, res) {
  const user = req.user.id;
  const agg = await Transaction.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(user) } },
    { $group: { _id: '$type', total: { $sum: '$amount' } } }
  ]);
  const totalIncome = agg.find(a => a._id === 'Income')?.total || 0;
  const totalExpense = agg.find(a => a._id === 'Expense')?.total || 0;
  res.json({ totalIncome, totalExpense, balance: totalIncome - totalExpense });
}

export async function monthly(req, res) {
  const user = req.user.id;
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

  const agg = await Transaction.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(user), date: { $gte: yearStart, $lte: yearEnd } } },
    { $group: { _id: { m: { $month: '$date' }, t: '$type' }, total: { $sum: '$amount' } } }
  ]);

  const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, income: 0, expense: 0 }));
  for (const a of agg) {
    const idx = a._id.m - 1;
    if (a._id.t === 'Income') months[idx].income = a.total;
    if (a._id.t === 'Expense') months[idx].expense = a.total;
  }
  res.json(months);
}

export async function yearly(req, res) {
  const user = req.user.id;
  const agg = await Transaction.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(user) } },
    { $group: { _id: { y: { $year: '$date' }, t: '$type' }, total: { $sum: '$amount' } } }
  ]);
  const map = new Map();
  for (const a of agg) {
    const y = a._id.y;
    if (!map.has(y)) map.set(y, { year: y, income: 0, expense: 0 });
    const v = map.get(y);
    if (a._id.t === 'Income') v.income = a.total;
    if (a._id.t === 'Expense') v.expense = a.total;
  }
  res.json(Array.from(map.values()).sort((a, b) => a.year - b.year));
}

export async function recent(req, res) {
  const txs = await Transaction.find({ user: req.user.id }).sort({ date: -1 }).limit(10);
  res.json(txs);
}