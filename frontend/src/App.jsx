import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Backend connection target URL
const API_URL = 'http://localhost:5000/api/expenses';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food'); // Default general category
  const [loading, setLoading] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState('daily');
  const [statusMessage, setStatusMessage] = useState('');

  // Sync state data array directly with Atlas on page initialization
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(API_URL);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error reading records from database:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount) return alert('Please fill out all fields.');

    setLoading(true);
    try {
      const payload = { title, amount: parseFloat(amount), category };
      const response = await axios.post(API_URL, payload);
      
      // Update state arrays without a hard page reload
      setExpenses([response.data, ...expenses]);
      setTitle('');
      setAmount('');
      setStatusMessage('Expense added successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (error) {
      console.error('Submission transaction failure:', error);
      setStatusMessage('Failed to add expense. Please try again.');
      setTimeout(() => setStatusMessage(''), 4000);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setExpenses(expenses.filter(item => item._id !== id));
    } catch (error) {
      console.error('Deletion transmission failure:', error);
    }
  };

  // Compute calculated cumulative balance aggregates safely
  const totalBudgetCost = expenses.reduce((accumulator, item) => accumulator + item.amount, 0);

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const startOfYear = new Date(today.getFullYear(), 0, 1);

  const dailyExpenses = expenses.filter(item => new Date(item.date) >= startOfToday);
  const weeklyExpenses = expenses.filter(item => new Date(item.date) >= startOfWeek);
  const yearlyExpenses = expenses.filter(item => new Date(item.date) >= startOfYear);

  const analysisData = {
    daily: {
      label: 'Today',
      total: dailyExpenses.reduce((sum, item) => sum + item.amount, 0),
      count: dailyExpenses.length,
      average: dailyExpenses.length ? dailyExpenses.reduce((sum, item) => sum + item.amount, 0) / dailyExpenses.length : 0
    },
    weekly: {
      label: 'This Week',
      total: weeklyExpenses.reduce((sum, item) => sum + item.amount, 0),
      count: weeklyExpenses.length,
      average: weeklyExpenses.length ? weeklyExpenses.reduce((sum, item) => sum + item.amount, 0) / weeklyExpenses.length : 0
    },
    yearly: {
      label: 'This Year',
      total: yearlyExpenses.reduce((sum, item) => sum + item.amount, 0),
      count: yearlyExpenses.length,
      average: yearlyExpenses.length ? yearlyExpenses.reduce((sum, item) => sum + item.amount, 0) / yearlyExpenses.length : 0
    }
  };

  const currentAnalysis = analysisData[selectedAnalysis];

  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <h1 style={styles.title}>Personal Expense Tracker</h1>
        <p style={styles.subtitle}>MERN Full-Stack Finance Dashboard</p>
      </header>

      {/* Aggregate Overview Component Banner */}
      <div style={styles.totalCard}>
        <h3 style={styles.cardLabel}>Total Expenses Logged</h3>
        <h2 style={styles.cardValue}>₹{totalBudgetCost.toFixed(2)} <span style={styles.currency}>INR</span></h2>
      </div>
      <div style={styles.dashboardGrid}>
        {/* Dynamic Context Submission Form Card */}
        <div style={styles.card}>
          <h2 style={styles.sectionHeading}>Add New Expense</h2>
          <form onSubmit={handleSubmit} style={styles.formGroup}>
            <label style={styles.label}>Expense Description / Title</label>
            <input 
              type="text" 
              placeholder="e.g., Grocery Shopping, Electricity Bill, Movie Tickets"
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              style={styles.inputField}
            />

            <label style={styles.label}>Amount Paid (₹)</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="0.00"
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              style={styles.inputField}
            />

            <label style={styles.label}>Expense Category</label>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)} 
              style={styles.selectField}
            >
              <option value="Food">Food & Dining</option>
              <option value="Rent">Rent & Housing</option>
              <option value="Bills">Utilities & Bills</option>
              <option value="Entertainment">Entertainment & Leisure</option>
              <option value="Transport">Transportation</option>
              <option value="Other">Other / Misc</option>
            </select>

            <button type="submit" disabled={loading} style={styles.actionBtn}>
              {loading ? 'Saving to Database...' : 'Add Expense'}
            </button>
          </form>
        </div>

        {/* Database Content Output Feed */}
        <div style={styles.card}>
          <h2 style={styles.sectionHeading}>Live Expense History (MongoDB Cloud Feed)</h2>
          <div style={styles.scrollArea}>
            {expenses.length === 0 ? (
              <p style={styles.emptyStateText}>No active expenses tracked. Database is currently empty.</p>
            ) : (
              expenses.map((item) => (
                <div key={item._id} style={styles.itemRow}>
                  <div>
                    <h4 style={styles.itemTitle}>{item.title}</h4>
                    <span style={styles.badge}>{item.category}</span>
                    <small style={styles.dateStamp}> ({new Date(item.date).toLocaleDateString()})</small>
                  </div>
                  <div style={styles.rowRightSide}>
                    <span style={styles.priceTag}>-₹{item.amount.toFixed(2)}</span>
                    <button onClick={() => handleDelete(item._id)} style={styles.deleteBtn}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div style={styles.analysisCard}>
        <h2 style={styles.sectionHeading}>Expense Analysis</h2>
        <div style={styles.analysisTabs}>
          {['daily', 'weekly', 'yearly'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedAnalysis(period)}
              style={{
                ...styles.analysisTab,
                ...(selectedAnalysis === period ? styles.analysisTabActive : {})
              }}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>

        <div style={styles.analysisSummary}>
          <div style={styles.analysisMetric}>
            <span style={styles.metricLabel}>Period</span>
            <strong>{currentAnalysis.label}</strong>
          </div>
          <div style={styles.analysisMetric}>
            <span style={styles.metricLabel}>Total Spent</span>
            <strong>₹{currentAnalysis.total.toFixed(2)}</strong>
          </div>
          <div style={styles.analysisMetric}>
            <span style={styles.metricLabel}>Expenses Recorded</span>
            <strong>{currentAnalysis.count}</strong>
          </div>
          <div style={styles.analysisMetric}>
            <span style={styles.metricLabel}>Average Expense</span>
            <strong>₹{currentAnalysis.average.toFixed(2)}</strong>
          </div>
        </div>
        {statusMessage && <div style={styles.statusMessage}>{statusMessage}</div>}
      </div>
    </div>
  );
}

// Minimalist Layout Presentation CSS Styling Matrix
const styles = {
  appContainer: { maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1.5rem', fontFamily: 'system-ui, sans-serif', color: '#1a1a1a', backgroundColor: '#f9fafb', minHeight: '100vh' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  title: { fontSize: '2.25rem', fontWeight: '800', color: '#111827', margin: '0 0 0.5rem 0' },
  subtitle: { color: '#4b5563', fontSize: '1.05rem', margin: 0 },
  totalCard: { background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', color: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(239, 68, 68, 0.3)', marginBottom: '2.5rem', textAlign: 'center' },
  cardLabel: { textTransform: 'uppercase', tracking: '0.05em', fontSize: '0.85rem', color: '#fee2e2', margin: '0 0 0.5rem 0', fontWeight: 600 },
  cardValue: { fontSize: '3rem', margin: 0, fontWeight: '800' },
  currency: { fontSize: '1.25rem', fontWeight: '400', color: '#fca5a5' },
  dashboardGrid: { display: 'flex', flexWrap: 'wrap', gap: '2rem' },
  card: { flex: '1 1 450px', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', border: '1px solid #f3f4f6' },
  sectionHeading: { fontSize: '1.35rem', margin: '0 0 1.5rem 0', color: '#1f2937', borderBottom: '2px solid #f3f4f6', paddingBottom: '0.5rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#4b5563', marginBottom: '-0.5rem' },
  inputField: { padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '1rem', outlineColor: '#ef4444' },
  selectField: { padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '1rem', backgroundColor: '#fff', outlineColor: '#ef4444' },
  actionBtn: { padding: '0.85rem', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', transition: 'background 0.2s', marginTop: '0.5rem' },
  scrollArea: { maxHeight: '420px', overflowY: 'auto', paddingRight: '0.25rem' },
  emptyStateText: { textAlign: 'center', color: '#9ca3af', padding: '3rem 0', fontSize: '0.95rem' },
  itemRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '8px', marginBottom: '0.75rem', border: '1px solid #f3f4f6' },
  itemTitle: { margin: '0 0 0.25rem 0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' },
  badge: { fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '4px', fontWeight: '500' },
  dateStamp: { color: '#9ca3af', fontSize: '0.75rem' },
  rowRightSide: { display: 'flex', alignItems: 'center', gap: '1rem' },
  priceTag: { fontWeight: '700', fontSize: '1.05rem', color: '#dc2626' },
  deleteBtn: { padding: '0.35rem 0.65rem', backgroundColor: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' },
  analysisCard: { marginTop: '2rem', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 10px 20px rgba(15,23,42,0.08)', border: '1px solid #e5e7eb' },
  analysisTabs: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  analysisTab: { padding: '0.75rem 1rem', borderRadius: '999px', border: '1px solid #d1d5db', background: '#f9fafb', color: '#374151', cursor: 'pointer', transition: 'background 0.2s, color 0.2s' },
  analysisTabActive: { background: '#ef4444', color: '#ffffff', borderColor: '#ef4444' },
  analysisSummary: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' },
  analysisMetric: { background: '#f8fafc', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #e5e7eb' },
  metricLabel: { display: 'block', color: '#6b7280', fontSize: '0.85rem', marginBottom: '0.5rem' },
  statusMessage: { marginTop: '1.5rem', padding: '1rem 1.25rem', background: '#ecfccb', borderRadius: '10px', color: '#365314', border: '1px solid #d9f99d' }
};

export default App;