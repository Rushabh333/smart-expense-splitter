'use client';

import Link from 'next/link';
import { Group, Expense } from '@/lib/types';
import { formatCurrency, timeAgo } from '@/lib/utils';
import MemberAvatar from './MemberAvatar';
import { HiOutlineChevronRight } from 'react-icons/hi2';
import styles from './GroupCard.module.css';

interface GroupCardProps {
  group: Group;
  expenses: Expense[];
}

export default function GroupCard({ group, expenses }: GroupCardProps) {
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <Link href={`/groups/${group.id}`} className={`glass-card ${styles.card}`}>
      <div className={styles.header}>
        <h3 className={styles.name}>{group.name}</h3>
        <HiOutlineChevronRight className={styles.arrow} size={18} />
      </div>

      <div className={styles.avatars}>
        {group.members.slice(0, 5).map((m) => (
          <MemberAvatar key={m.id} name={m.name} size={28} />
        ))}
        {group.members.length > 5 && (
          <span className={styles.moreMembers}>+{group.members.length - 5}</span>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{formatCurrency(totalExpenses)}</span>
          <span className={styles.statLabel}>Total</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{expenses.length}</span>
          <span className={styles.statLabel}>Expenses</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{group.members.length}</span>
          <span className={styles.statLabel}>Members</span>
        </div>
      </div>

      <div className={styles.time}>{timeAgo(group.createdAt)}</div>
    </Link>
  );
}
