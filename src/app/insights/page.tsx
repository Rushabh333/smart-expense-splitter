'use client';

import { useState, useEffect } from 'react';
import { getAllExpenses, getGroups, subscribe } from '@/lib/store';
import { Expense, Group } from '@/lib/types';
import { getCategoryBreakdown } from '@/lib/ai';
import { formatCurrency } from '@/lib/utils';
import {
  HiOutlineSparkles,
  HiOutlineLightBulb,
} from 'react-icons/hi2';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import styles from './page.module.css';

export default function InsightsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const refresh = () => {
    setExpenses(getAllExpenses());
    setGroups(getGroups());
  };

  useEffect(() => {
    refresh();
    return subscribe(refresh);
  }, []);

  useEffect(() => {
    const fetchAIInsights = async () => {
      if (expenses.length === 0) return;
      
      try {
        setLoadingInsights(true);
        const res = await fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ expenses })
        });
        const data = await res.json();
        
        if (data.insights) {
          // The API returns a string of insights. 
          // We can split it by line breaks for the UI cards.
          const splitInsights = data.insights
            .split('\n')
            .map((s: string) => s.replace(/^[-\*]\s*/, '').trim()) // Remove markdown bullets
            .filter((s: string) => s.length > 0);
            
          setInsights(splitInsights);
        }
      } catch (err) {
        console.error('Error fetching insights:', err);
      } finally {
        setLoadingInsights(false);
      }
    };

    // Simple debounce/cache: only fetch if insights array is empty
    if (insights.length === 0 && expenses.length > 0) {
      fetchAIInsights();
    }
  }, [expenses]);

  const categoryData = getCategoryBreakdown(expenses);

  // Per-group spending
  const groupSpending = groups
    .map((g) => {
      const total = expenses.filter((e) => e.groupId === g.id).reduce((s, e) => s + e.amount, 0);
      return { name: g.name, total: Math.round(total * 100) / 100 };
    })
    .filter((g) => g.total > 0)
    .sort((a, b) => b.total - a.total);

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 80 }}>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">
            <HiOutlineSparkles style={{ display: 'inline', marginRight: 8 }} />
            AI Insights
          </h1>
          <p className="page-subtitle">
            Smart analysis of your spending patterns across all groups
          </p>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <div className="empty-state-title">No data yet</div>
          <div className="empty-state-text">
            Add some expenses to see AI-powered insights and analytics
          </div>
        </div>
      ) : (
        <>
          {/* Overview Stats */}
          <div className={styles.overview}>
            <div className={`glass-card ${styles.overviewCard}`}>
              <div className={styles.overviewValue}>{formatCurrency(totalSpent)}</div>
              <div className={styles.overviewLabel}>Total Spending</div>
            </div>
            <div className={`glass-card ${styles.overviewCard}`}>
              <div className={styles.overviewValue}>{expenses.length}</div>
              <div className={styles.overviewLabel}>Total Expenses</div>
            </div>
            <div className={`glass-card ${styles.overviewCard}`}>
              <div className={styles.overviewValue}>{categoryData.length}</div>
              <div className={styles.overviewLabel}>Categories</div>
            </div>
          </div>

          {/* AI Insights */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <HiOutlineLightBulb size={20} />
              Smart Insights (Gemini AI)
            </h2>
            <div className={styles.insightsList}>
              {loadingInsights ? (
                <div className={`glass-card ${styles.insightCard}`}>
                  <p className={styles.insightText}>Generating personalized insights...</p>
                </div>
              ) : insights.length > 0 ? (
                insights.map((insight, i) => (
                  <div key={i} className={`glass-card ${styles.insightCard}`}>
                    <p className={styles.insightText}>{insight}</p>
                  </div>
                ))
              ) : (
                <div className={`glass-card ${styles.insightCard}`}>
                  <p className={styles.insightText}>Add more diverse expenses to generate AI insights!</p>
                </div>
              )}
            </div>
          </div>

          {/* Charts */}
          <div className={styles.charts}>
            {/* Category Pie Chart */}
            {categoryData.length > 0 && (
              <div className={`glass-card ${styles.chartCard}`}>
                <h3 className={styles.chartTitle}>Spending by Category</h3>
                <div className={styles.chartContainer}>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: '#1a1a2e',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          color: '#f1f5f9',
                          fontSize: '13px',
                        }}
                        formatter={(value) => [`₹${Number(value).toFixed(2)}`, 'Amount']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className={styles.legend}>
                  {categoryData.map((item, i) => (
                    <div key={i} className={styles.legendItem}>
                      <span className={styles.legendDot} style={{ background: item.color }} />
                      <span className={styles.legendLabel}>
                        {item.emoji} {item.name}
                      </span>
                      <span className={styles.legendValue}>{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Group Bar Chart */}
            {groupSpending.length > 0 && (
              <div className={`glass-card ${styles.chartCard}`}>
                <h3 className={styles.chartTitle}>Spending by Group</h3>
                <div className={styles.chartContainer}>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={groupSpending}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                        axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      />
                      <YAxis
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                        axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: '#1a1a2e',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          color: '#f1f5f9',
                          fontSize: '13px',
                        }}
                        formatter={(value) => [`₹${Number(value).toFixed(2)}`, 'Total']}
                      />
                      <Bar dataKey="total" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
