'use client';

import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { Group, Member } from '@/lib/types';
import { saveGroup } from '@/lib/store';
import { HiOutlinePlus, HiOutlineXMark, HiOutlineUserGroup } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import styles from './CreateGroupModal.module.css';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateGroupModal({ isOpen, onClose }: CreateGroupModalProps) {
  const [name, setName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [members, setMembers] = useState<Member[]>([]);

  if (!isOpen) return null;

  const addMember = () => {
    const trimmed = memberName.trim();
    if (!trimmed) return;
    if (members.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error('Member already exists');
      return;
    }
    setMembers([...members, { id: uuid(), name: trimmed }]);
    setMemberName('');
  };

  const removeMember = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error('Please enter a group name');
      return;
    }
    if (members.length < 2) {
      toast.error('Add at least 2 members');
      return;
    }

    const group: Group = {
      id: uuid(),
      name: name.trim(),
      members,
      createdAt: Date.now(),
      currency: '₹',
    };

    saveGroup(group);
    toast.success('Group created!');
    setName('');
    setMembers([]);
    setMemberName('');
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMember();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">
          <HiOutlineUserGroup style={{ display: 'inline', marginRight: 8 }} />
          Create New Group
        </h2>

        <div className={styles.field}>
          <label className="label">Group Name</label>
          <input
            className="input"
            placeholder="e.g., Goa Trip, Apartment Rent..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>

        <div className={styles.field}>
          <label className="label">Add Members</label>
          <div className={styles.memberInput}>
            <input
              className="input"
              placeholder="Enter member name"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="btn-secondary" onClick={addMember} type="button">
              <HiOutlinePlus size={16} />
              Add
            </button>
          </div>
        </div>

        {members.length > 0 && (
          <div className={styles.memberList}>
            {members.map((m) => (
              <div key={m.id} className={styles.memberChip}>
                <span>{m.name}</span>
                <button onClick={() => removeMember(m.id)} className={styles.removeBtn}>
                  <HiOutlineXMark size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <p className={styles.memberCount}>
          {members.length} member{members.length !== 1 ? 's' : ''} added
          {members.length < 2 && <span className={styles.hint}> (min 2)</span>}
        </p>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
}
