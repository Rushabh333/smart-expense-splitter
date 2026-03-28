'use client';

import { useState, useEffect } from 'react';
import { getGroups, getAllExpenses, subscribe } from '@/lib/store';
import { Group, Expense } from '@/lib/types';
import GroupCard from '@/components/GroupCard';
import CreateGroupModal from '@/components/CreateGroupModal';
import { HiOutlinePlus, HiOutlineUserGroup } from 'react-icons/hi2';
import styles from './page.module.css';

export default function GroupsPage() {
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

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 80 }}>
      <div className={styles.header}>
        <div>
          <h1 className="page-title">Your Groups</h1>
          <p className="page-subtitle">Manage your expense groups and track shared costs</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <HiOutlinePlus size={18} />
          New Group
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <HiOutlineUserGroup size={48} />
          </div>
          <div className="empty-state-title">No groups yet</div>
          <div className="empty-state-text">
            Create your first group to start splitting expenses with friends
          </div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <HiOutlinePlus size={18} />
            Create Group
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {groups
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                expenses={expenses.filter((e) => e.groupId === group.id)}
              />
            ))}
        </div>
      )}

      <CreateGroupModal isOpen={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
