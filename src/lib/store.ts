import { Group, Expense } from './types';
import { db, auth } from './firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

// Event system for real-time-like updates across components
type Listener = () => void;
const listeners: Set<Listener> = new Set();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((l) => l());
}

// In-memory cache for synchronous reads
let groupsCache: Group[] = [];
let expensesCache: Expense[] = [];

let unsubGroups: () => void;
let unsubExpenses: () => void;

// Initialize real-time listeners for the authenticated user
if (typeof window !== 'undefined') {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const groupsRef = collection(db, 'groups');
      const expensesRef = collection(db, 'expenses');
      
      unsubGroups = onSnapshot(groupsRef, (snapshot) => {
        groupsCache = snapshot.docs.map(doc => doc.data() as Group);
        notify();
      });

      unsubExpenses = onSnapshot(expensesRef, (snapshot) => {
        expensesCache = snapshot.docs.map(doc => doc.data() as Expense);
        notify();
      });
    } else {
      groupsCache = [];
      expensesCache = [];
      notify();
      if (unsubGroups) unsubGroups();
      if (unsubExpenses) unsubExpenses();
    }
  });
}

// Groups
export function getGroups(): Group[] {
  return groupsCache;
}

export function getGroup(id: string): Group | undefined {
  return groupsCache.find((g) => g.id === id);
}

export async function saveGroup(group: Group): Promise<void> {
  const idx = groupsCache.findIndex((g) => g.id === group.id);
  if (idx >= 0) groupsCache[idx] = group;
  else groupsCache.push(group);
  notify();

  await setDoc(doc(db, 'groups', group.id), group);
}

export async function deleteGroup(id: string): Promise<void> {
  groupsCache = groupsCache.filter((g) => g.id !== id);
  expensesCache = expensesCache.filter((e) => e.groupId !== id);
  notify();

  await deleteDoc(doc(db, 'groups', id));
  // cascade delete expenses
  const q = query(collection(db, 'expenses'), where('groupId', '==', id));
  const snaps = await getDocs(q);
  const deletes = snaps.docs.map(d => deleteDoc(d.ref));
  await Promise.all(deletes);
}

// Expenses
export function getAllExpenses(): Expense[] {
  return expensesCache;
}

export function getExpenses(groupId: string): Expense[] {
  return expensesCache.filter((e) => e.groupId === groupId);
}

export async function saveExpense(expense: Expense): Promise<void> {
  const idx = expensesCache.findIndex((e) => e.id === expense.id);
  if (idx >= 0) expensesCache[idx] = expense;
  else expensesCache.push(expense);
  notify();

  await setDoc(doc(db, 'expenses', expense.id), expense);
}

export async function deleteExpense(id: string): Promise<void> {
  expensesCache = expensesCache.filter((e) => e.id !== id);
  notify();

  await deleteDoc(doc(db, 'expenses', id));
}
