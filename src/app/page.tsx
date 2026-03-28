'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getGroups, getAllExpenses, subscribe } from '@/lib/store';
import { Group, Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import CreateGroupModal from '@/components/CreateGroupModal';
import {
  HiOutlinePlus,
  HiOutlineUserGroup,
  HiOutlineCurrencyRupee,
  HiOutlineArrowTrendingUp,
  HiOutlineSparkles,
  HiOutlineBolt,
  HiOutlineShieldCheck,
  HiOutlineChartBar,
} from 'react-icons/hi2';
import styles from './page.module.css';

export default function HomePage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const refresh = () => {
    setGroups(getGroups());
    setExpenses(getAllExpenses());
  };

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, []);

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const recentExpenses = [...expenses].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroIcon}>
            <HiOutlineSparkles size={40} />
          </div>
          <h1 className={styles.heroTitle}>
            Split Expenses<br />
            <span className={styles.heroGradient}>Effortlessly</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Track shared expenses, split costs with AI-powered categorization,
            and settle debts with minimum transactions.
          </p>
          <div className={styles.heroActions}>
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              <HiOutlinePlus size={18} />
              Create Group
            </button>
            <Link href="/groups" className="btn-secondary">
              <HiOutlineUserGroup size={18} />
              View Groups
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.stats}>
        <div className={`glass-card ${styles.statCard}`}>
          <div className={styles.statIcon} style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' }}>
            <HiOutlineUserGroup size={22} />
          </div>
          <div>
            <div className={styles.statValue}>{groups.length}</div>
            <div className={styles.statLabel}>Active Groups</div>
          </div>
        </div>
        <div className={`glass-card ${styles.statCard}`}>
          <div className={styles.statIcon} style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
            <HiOutlineCurrencyRupee size={22} />
          </div>
          <div>
            <div className={styles.statValue}>{formatCurrency(totalExpenses)}</div>
            <div className={styles.statLabel}>Total Tracked</div>
          </div>
        </div>
        <div className={`glass-card ${styles.statCard}`}>
          <div className={styles.statIcon} style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}>
            <HiOutlineArrowTrendingUp size={22} />
          </div>
          <div>
            <div className={styles.statValue}>{expenses.length}</div>
            <div className={styles.statLabel}>Transactions</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Why SplitWise Pro?</h2>
        <div className={styles.featureGrid}>
          <div className={`glass-card ${styles.featureCard}`}>
            <div className={styles.featureIcon} style={{ background: 'var(--accent-gradient)' }}>
              <HiOutlineBolt size={20} />
            </div>
            <h3>Smart Splitting</h3>
            <p>Split equally or customize amounts per person. Handles rounding perfectly.</p>
          </div>
          <div className={`glass-card ${styles.featureCard}`}>
            <div className={styles.featureIcon} style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)' }}>
              <HiOutlineShieldCheck size={20} />
            </div>
            <h3>Debt Simplification</h3>
            <p>Minimizes the number of transactions needed to settle all debts between members.</p>
          </div>
          <div className={`glass-card ${styles.featureCard}`}>
            <div className={styles.featureIcon} style={{ background: 'linear-gradient(135deg, #f97316, #ec4899)' }}>
              <HiOutlineSparkles size={20} />
            </div>
            <h3>AI Categorization</h3>
            <p>Automatically categorizes your expenses — food, travel, rent, and more.</p>
          </div>
          <div className={`glass-card ${styles.featureCard}`}>
            <div className={styles.featureIcon} style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
              <HiOutlineChartBar size={20} />
            </div>
            <h3>Spending Insights</h3>
            <p>Get AI-powered analytics on spending patterns and week-over-week trends.</p>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      {recentExpenses.length > 0 && (
        <section className={styles.recent}>
          <h2 className={styles.sectionTitle}>Recent Activity</h2>
          <div className={styles.activityList}>
            {recentExpenses.map((exp) => {
              const group = groups.find((g) => g.id === exp.groupId);
              const payer = group?.members.find((m) => m.id === exp.paidBy);
              return (
                <Link
                  href={`/groups/${exp.groupId}`}
                  key={exp.id}
                  className={`glass-card ${styles.activityItem}`}
                >
                  <div className={styles.activityInfo}>
                    <span className={styles.activityDesc}>{exp.description}</span>
                    <span className={styles.activityMeta}>
                      {payer?.name} paid • {group?.name}
                    </span>
                  </div>
                  <span className={styles.activityAmount}>{formatCurrency(exp.amount)}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <CreateGroupModal isOpen={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
