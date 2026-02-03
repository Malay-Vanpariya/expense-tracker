import mongoose from 'mongoose';

const categories = ['Food', 'Travel', 'Rent', 'Shopping', 'Salary', 'Investment', 'Other'];
const types = ['Expense', 'Income'];

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, enum: categories, required: true },
    date: { type: Date, required: true },
    notes: { type: String },
    type: { type: String, enum: types, required: true }
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);
export const CATEGORY_ENUM = categories;
export const TYPE_ENUM = types;