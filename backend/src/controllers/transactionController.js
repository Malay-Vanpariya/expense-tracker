import { validationResult } from 'express-validator';
import Transaction from '../models/Transaction.js';

export async function createTransaction(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, amount, category, date, notes, type } = req.body;
  const tx = await Transaction.create({ user: req.user.id, title, amount, category, date, notes, type });
  res.status(201).json(tx);
}

export async function getTransactions(req, res) {
  const { q, type, category, startDate, endDate } = req.query;
  const filter = { user: req.user.id };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  if (q) filter.title = { $regex: q, $options: 'i' };

  const txs = await Transaction.find(filter).sort({ date: -1 });
  res.json(txs);
}

export async function getTransaction(req, res) {
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.user.id });
  if (!tx) return res.status(404).json({ message: 'Not found' });
  res.json(tx);
}

export async function updateTransaction(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, amount, category, date, notes, type } = req.body;
  const tx = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: { title, amount, category, date, notes, type } },
    { new: true }
  );
  if (!tx) return res.status(404).json({ message: 'Not found' });
  res.json(tx);
}

export async function deleteTransaction(req, res) {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!tx) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
}

export async function exportCSV(req, res) {
  const { q, type, category, startDate, endDate } = req.query;
  const filter = { user: req.user.id };
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }
  if (q) filter.title = { $regex: q, $options: 'i' };

  const txs = await Transaction.find(filter).sort({ date: -1 });
  const header = ['Title', 'Amount', 'Category', 'Date', 'Type', 'Notes'];
  const rows = txs.map(t => [t.title, t.amount, t.category, t.date.toISOString(), t.type, t.notes || '']);
  const csv = [header.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
  res.send(csv);
}