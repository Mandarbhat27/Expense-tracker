const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Expense = require('./models/Expense');

// Load environment configurations
dotenv.config();

const app = express();

// Standard API Middleware
app.use(express.json());
app.use(cors());

// Database Connection Bridge
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected to MongoDB Cloud Atlas'))
  .catch(err => console.error('Database connection breakdown:', err));

// --- API ENDPOINTS ---

// 1. GET: Fetch all logged records
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving documents', error: error.message });
  }
});

// 2. POST: Create a new expense log
app.post('/api/expenses', async (req, res) => {
  try {
    const newExpense = new Expense(req.body);
    const savedExpense = await newExpense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(400).json({ message: 'Validation or Insertion mismatch', error: error.message });
  }
});

// 3. DELETE: Drop a specified expense record
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const targetItem = await Expense.findByIdAndDelete(req.params.id);
    if (!targetItem) {
      return res.status(404).json({ message: 'Target document record not found' });
    }
    res.status(200).json({ message: 'Document successfully cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Deletion failure routine triggered', error: error.message });
  }
});

// Port Execution Listener
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server node processing active on port ${PORT}`);
});