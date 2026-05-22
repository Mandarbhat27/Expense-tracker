const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add an expense title'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Please add a positive amount']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Food', 'Rent', 'Bills', 'Entertainment', 'Transport', 'Other']
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Expense', ExpenseSchema);