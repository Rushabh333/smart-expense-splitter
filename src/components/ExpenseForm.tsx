'use client';

import { useState, useEffect } from 'react';
import { v4 as uuid } from 'uuid';
import { Member, Expense, ExpenseSplit, Category, CATEGORY_CONFIG } from '@/lib/types';
import { saveExpense } from '@/lib/store';
import { categorizeExpense } from '@/lib/ai';
import CategoryBadge from './CategoryBadge';
import { HiOutlineCurrencyRupee, HiOutlineSparkles } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import styles from './ExpenseForm.module.css';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  members: Member[];
}

export default function ExpenseForm({ isOpen, onClose, groupId, members }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(members[0]?.id || '');
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  const [category, setCategory] = useState<Category>('other');
  const [aiSuggested, setAiSuggested] = useState(false);
  const [isCategorizing, setIsCategorizing] = useState(false);

  useEffect(() => {
    if (members.length > 0 && !paidBy) {
      setPaidBy(members[0].id);
    }
  }, [members, paidBy]);

  if (!isOpen) return null;

  const handleDescriptionBlur = async () => {
    if (description.trim() && !isCategorizing) {
      try {
        setIsCategorizing(true);
        const res = await fetch('/api/categorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: description.trim() })
        });
        const data = await res.json();
        
        if (data.category) {
          setCategory(data.category as Category);
          setAiSuggested(true);
        }
      } catch (err) {
        console.error('Categorization error:', err);
      } finally {
        setIsCategorizing(false);
      }
    }
  };

  const handleAmountChange = (value: string) => {
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
    }
  };

  const handleCustomSplitChange = (memberId: string, value: string) => {
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setCustomSplits({ ...customSplits, [memberId]: value });
    }
  };

  const handleSubmit = () => {
    if (!description.trim()) {
      toast.error('Enter a description');
      return;
    }
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (!paidBy) {
      toast.error('Select who paid');
      return;
    }

    let splits: ExpenseSplit[];

    if (splitType === 'equal') {
      const share = Math.round((numAmount / members.length) * 100) / 100;
      splits = members.map((m) => ({ memberId: m.id, amount: share }));
      // Fix rounding
      const diff = numAmount - share * members.length;
      if (Math.abs(diff) > 0.001) {
        splits[0].amount = Math.round((splits[0].amount + diff) * 100) / 100;
      }
    } else {
      const total = members.reduce((s, m) => s + (parseFloat(customSplits[m.id] || '0') || 0), 0);
      if (Math.abs(total - numAmount) > 0.01) {
        toast.error(`Custom splits (₹${total.toFixed(2)}) don't add up to ₹${numAmount.toFixed(2)}`);
        return;
      }
      splits = members.map((m) => ({
        memberId: m.id,
        amount: parseFloat(customSplits[m.id] || '0') || 0,
      }));
    }

    const expense: Expense = {
      id: uuid(),
      groupId,
      description: description.trim(),
      amount: numAmount,
      paidBy,
      splitType,
      splits,
      category,
      createdAt: Date.now(),
      date: Date.now(), // Use current timestamp as date initially; could be upgraded to allow user selection later
    };

    saveExpense(expense);
    toast.success('Expense added!');

    // Reset
    setDescription('');
    setAmount('');
    setSplitType('equal');
    setCustomSplits({});
    setCategory('other');
    setAiSuggested(false);
    onClose();
  };

  const customTotal = members.reduce(
    (s, m) => s + (parseFloat(customSplits[m.id] || '0') || 0),
    0
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">
          <HiOutlineCurrencyRupee style={{ display: 'inline', marginRight: 8 }} />
          Add Expense
        </h2>

        <div className={styles.field}>
          <label className="label">Description</label>
          <input
            className="input"
            placeholder="e.g., Dinner at restaurant"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleDescriptionBlur}
            autoFocus
          />
        </div>

        {isCategorizing && (
          <div className={styles.aiSuggestion} style={{ color: 'var(--text-muted)' }}>
            <HiOutlineSparkles size={14} className="spin" />
            <span>AI categorizing...</span>
          </div>
        )}

        {aiSuggested && !isCategorizing && (
          <div className={styles.aiSuggestion}>
            <HiOutlineSparkles size={14} />
            <span>AI suggested:</span>
            <CategoryBadge category={category} />
          </div>
        )}

        <div className={styles.field}>
          <label className="label">Category</label>
          <select
            className="select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as Category);
              setAiSuggested(false);
            }}
          >
            {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>
                {config.emoji} {config.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className="label">Amount (₹)</label>
          <input
            className="input"
            placeholder="0.00"
            value={amount}
            onChange={(e) => handleAmountChange(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div className={styles.field}>
          <label className="label">Paid by</label>
          <select className="select" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className="label">Split type</label>
          <div className="tabs">
            <button
              className={`tab ${splitType === 'equal' ? 'active' : ''}`}
              onClick={() => setSplitType('equal')}
            >
              Equal Split
            </button>
            <button
              className={`tab ${splitType === 'custom' ? 'active' : ''}`}
              onClick={() => setSplitType('custom')}
            >
              Custom Split
            </button>
          </div>
        </div>

        {splitType === 'equal' && amount && (
          <div className={styles.splitPreview}>
            <p className={styles.splitInfo}>
              Split equally: <strong>₹{(parseFloat(amount) / members.length).toFixed(2)}</strong> per person
            </p>
          </div>
        )}

        {splitType === 'custom' && (
          <div className={styles.customSplits}>
            {members.map((m) => (
              <div key={m.id} className={styles.customSplitRow}>
                <span className={styles.customSplitName}>{m.name}</span>
                <input
                  className="input"
                  style={{ width: 120 }}
                  placeholder="0.00"
                  value={customSplits[m.id] || ''}
                  onChange={(e) => handleCustomSplitChange(m.id, e.target.value)}
                  inputMode="decimal"
                />
              </div>
            ))}
            <div className={styles.customTotal}>
              Total: ₹{customTotal.toFixed(2)}
              {amount && (
                <span
                  style={{
                    color:
                      Math.abs(customTotal - parseFloat(amount)) < 0.01
                        ? 'var(--success)'
                        : 'var(--danger)',
                  }}
                >
                  {' '}
                  / ₹{parseFloat(amount).toFixed(2)}
                  {Math.abs(customTotal - parseFloat(amount)) < 0.01 ? ' ✓' : ' ✗'}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            Add Expense
          </button>
        </div>
      </div>
    </div>
  );
}
