import { Expense, BalanceSummary, Settlement } from './types';

/**
 * Calculate net balance for each member in a group.
 * Positive balance = member is owed money.
 * Negative balance = member owes money.
 */
export function calculateBalances(expenses: Expense[], memberIds: string[]): BalanceSummary[] {
  const balanceMap: Record<string, number> = {};

  // Initialize all members
  for (const id of memberIds) {
    balanceMap[id] = 0;
  }

  for (const expense of expenses) {
    // The payer gets credited the full amount
    balanceMap[expense.paidBy] = (balanceMap[expense.paidBy] || 0) + expense.amount;

    // Each person's share is debited
    for (const split of expense.splits) {
      balanceMap[split.memberId] = (balanceMap[split.memberId] || 0) - split.amount;
    }
  }

  return memberIds.map((id) => ({
    memberId: id,
    balance: Math.round((balanceMap[id] || 0) * 100) / 100,
  }));
}

/**
 * Simplify debts using a greedy algorithm.
 * Minimizes the number of transactions needed to settle all debts.
 */
export function simplifyDebts(balances: BalanceSummary[]): Settlement[] {
  const settlements: Settlement[] = [];

  // Separate into creditors (positive balance) and debtors (negative balance)
  const creditors: { id: string; amount: number }[] = [];
  const debtors: { id: string; amount: number }[] = [];

  for (const b of balances) {
    if (b.balance > 0.01) {
      creditors.push({ id: b.memberId, amount: b.balance });
    } else if (b.balance < -0.01) {
      debtors.push({ id: b.memberId, amount: -b.balance });
    }
  }

  // Sort both descending by amount
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const settle = Math.min(creditors[i].amount, debtors[j].amount);

    if (settle > 0.01) {
      settlements.push({
        id: crypto.randomUUID(),
        groupId: "",
        fromUserId: debtors[j].id,
        toUserId: creditors[i].id,
        settledAt: null,
        expenseIds: [],
        amount: Math.round(settle * 100) / 100,
      });
    }

    creditors[i].amount -= settle;
    debtors[j].amount -= settle;

    if (creditors[i].amount < 0.01) i++;
    if (debtors[j].amount < 0.01) j++;
  }

  return settlements;
}
