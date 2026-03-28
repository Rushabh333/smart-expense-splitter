'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { getGroup, getExpenses, deleteExpense, deleteGroup, subscribe } from '@/lib/store';
import { Group, Expense, Settlement, BalanceSummary } from '@/lib/types';
import { calculateBalances, simplifyDebts } from '@/lib/balanceCalculator';
import { formatCurrency, timeAgo } from '@/lib/utils';
import ExpenseForm from '@/components/ExpenseForm';
import MemberAvatar from '@/components/MemberAvatar';
import CategoryBadge from '@/components/CategoryBadge';
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineArrowRight,
  HiOutlineBanknotes,
  HiOutlineScale,
  HiOutlineArrowsRightLeft,
  HiOutlineChevronLeft,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import Link from 'next/link';
import styles from './page.module.css';

type Tab = 'expenses' | 'balances' | 'settlements';

export default function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [group, setGroup] = useState<Group | undefined>();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('expenses');
  const [balances, setBalances] = useState<BalanceSummary[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);

  const refresh = () => {
    const g = getGroup(id);
    const e = getExpenses(id);
    setGroup(g);
    setExpenses(e.sort((a, b) => b.createdAt - a.createdAt));

    if (g) {
      const memberIds = g.members.map((m) => m.id);
      const bal = calculateBalances(e, memberIds);
      setBalances(bal);
      setSettlements(simplifyDebts(bal));
    }
  };

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, [id]);

  if (!group) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="empty-state">
          <div className="empty-state-title">Group not found</div>
          <Link href="/groups" className="btn-primary" style={{ marginTop: 16 }}>
            Back to Groups
          </Link>
        </div>
      </div>
    );
  }

  const getMemberName = (memberId: string) =>
    group.members.find((m) => m.id === memberId)?.name || 'Unknown';

  const handleDeleteExpense = (expId: string) => {
    deleteExpense(expId);
    toast.success('Expense deleted');
  };

  const handleDeleteGroup = () => {
    if (confirm('Delete this group and all its expenses?')) {
      deleteGroup(group.id);
      toast.success('Group deleted');
      router.push('/groups');
    }
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'expenses', label: 'Expenses', icon: <HiOutlineBanknotes size={16} /> },
    { key: 'balances', label: 'Balances', icon: <HiOutlineScale size={16} /> },
    { key: 'settlements', label: 'Settle Up', icon: <HiOutlineArrowsRightLeft size={16} /> },
  ];

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 80 }}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/groups" className={styles.backBtn}>
            <HiOutlineChevronLeft size={18} />
          </Link>
          <div>
            <h1 className="page-title">{group.name}</h1>
            <p className="page-subtitle">
              {group.members.length} members • {formatCurrency(totalExpenses)} total
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button className="btn-danger" onClick={handleDeleteGroup}>
            <HiOutlineTrash size={16} />
          </button>
          <button className="btn-primary" onClick={() => setShowExpenseForm(true)}>
            <HiOutlinePlus size={18} />
            Add Expense
          </button>
        </div>
      </div>

      {/* Members */}
      <div className={styles.members}>
        {group.members.map((m) => (
          <div key={m.id} className={styles.memberChip}>
            <MemberAvatar name={m.name} size={24} />
            <span>{m.name}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`tab ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.icon}
            <span style={{ marginLeft: 4 }}>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Expenses Tab */}
      {activeTab === 'expenses' && (
        <div className={styles.tabContent}>
          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💰</div>
              <div className="empty-state-title">No expenses yet</div>
              <div className="empty-state-text">
                Add your first expense to start tracking
              </div>
              <button className="btn-primary" onClick={() => setShowExpenseForm(true)}>
                <HiOutlinePlus size={18} />
                Add Expense
              </button>
            </div>
          ) : (
            <div className={styles.expenseList}>
              {expenses.map((exp) => (
                <div key={exp.id} className={`glass-card ${styles.expenseItem}`}>
                  <div className={styles.expenseTop}>
                    <div className={styles.expenseInfo}>
                      <span className={styles.expenseDesc}>{exp.description}</span>
                      <span className={styles.expenseMeta}>
                        {getMemberName(exp.paidBy)} paid • {exp.splitType} split • {timeAgo(exp.createdAt)}
                      </span>
                    </div>
                    <div className={styles.expenseRight}>
                      <span className={styles.expenseAmount}>{formatCurrency(exp.amount)}</span>
                      <CategoryBadge category={exp.category} />
                    </div>
                  </div>
                  <div className={styles.expenseBottom}>
                    <div className={styles.splitDetails}>
                      {exp.splits.map((s) => (
                        <span key={s.memberId} className={styles.splitChip}>
                          {getMemberName(s.memberId)}: {formatCurrency(s.amount)}
                        </span>
                      ))}
                    </div>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteExpense(exp.id)}
                      title="Delete expense"
                    >
                      <HiOutlineTrash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Balances Tab */}
      {activeTab === 'balances' && (
        <div className={styles.tabContent}>
          {balances.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">Add expenses to see balances</div>
            </div>
          ) : (
            <div className={styles.balanceList}>
              {balances
                .sort((a, b) => b.balance - a.balance)
                .map((b) => (
                  <div key={b.memberId} className={`glass-card ${styles.balanceCard}`}>
                    <div className={styles.balanceLeft}>
                      <MemberAvatar name={getMemberName(b.memberId)} size={40} />
                      <div>
                        <div className={styles.balanceName}>{getMemberName(b.memberId)}</div>
                        <div className={styles.balanceStatus}>
                          {b.balance > 0.01
                            ? 'is owed money'
                            : b.balance < -0.01
                            ? 'owes money'
                            : 'settled up'}
                        </div>
                      </div>
                    </div>
                    <div
                      className={styles.balanceAmount}
                      style={{
                        color:
                          b.balance > 0.01
                            ? 'var(--success)'
                            : b.balance < -0.01
                            ? 'var(--danger)'
                            : 'var(--text-muted)',
                      }}
                    >
                      {b.balance > 0 ? '+' : ''}
                      {formatCurrency(b.balance)}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Settlements Tab */}
      {activeTab === 'settlements' && (
        <div className={styles.tabContent}>
          {settlements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <div className="empty-state-title">All settled up!</div>
              <div className="empty-state-text">
                {expenses.length === 0
                  ? 'Add expenses to see settlements'
                  : 'No debts to settle'}
              </div>
            </div>
          ) : (
            <>
              <p className={styles.settlementInfo}>
                Minimum transactions needed to settle all debts:
              </p>
              <div className={styles.settlementList}>
                {settlements.map((s, idx) => (
                  <div key={idx} className={`glass-card ${styles.settlementCard}`}>
                    <div className={styles.settlementFrom}>
                      <MemberAvatar name={getMemberName(s.fromUserId)} size={36} />
                      <span className={styles.settlementName}>{getMemberName(s.fromUserId)}</span>
                    </div>
                    <div className={styles.settlementArrow}>
                      <HiOutlineArrowRight size={20} />
                      <span className={styles.settlementAmount}>{formatCurrency(s.amount)}</span>
                    </div>
                    <div className={styles.settlementTo}>
                      <MemberAvatar name={getMemberName(s.toUserId)} size={36} />
                      <span className={styles.settlementName}>{getMemberName(s.toUserId)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <ExpenseForm
        isOpen={showExpenseForm}
        onClose={() => setShowExpenseForm(false)}
        groupId={group.id}
        members={group.members}
      />
    </div>
  );
}
