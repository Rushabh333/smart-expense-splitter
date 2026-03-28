import { Category, Expense, CATEGORY_CONFIG } from './types';

/**
 * Smart expense categorization using keyword matching.
 * Works offline without any API key.
 */
const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  food: ['food', 'dinner', 'lunch', 'breakfast', 'pizza', 'burger', 'restaurant', 'cafe', 'coffee', 'snack', 'meal', 'eat', 'drink', 'biryani', 'chai', 'dosa', 'thali', 'sweets', 'ice cream', 'groceries', 'grocery', 'cooking'],
  travel: ['travel', 'taxi', 'uber', 'ola', 'cab', 'flight', 'train', 'bus', 'fuel', 'petrol', 'diesel', 'gas', 'parking', 'toll', 'metro', 'auto', 'rickshaw', 'ticket'],
  rent: ['rent', 'lease', 'apartment', 'room', 'flat', 'house', 'pg', 'hostel', 'accommodation', 'stay', 'hotel', 'airbnb'],
  entertainment: ['movie', 'cinema', 'game', 'party', 'concert', 'show', 'event', 'club', 'bar', 'pub', 'netflix', 'spotify', 'subscription', 'bowling', 'arcade'],
  shopping: ['shopping', 'clothes', 'shoes', 'amazon', 'flipkart', 'online', 'purchase', 'buy', 'gift', 'electronics', 'gadget', 'furniture'],
  utilities: ['electricity', 'water', 'internet', 'wifi', 'phone', 'bill', 'recharge', 'maintenance', 'repair', 'plumber', 'laundry', 'cleaning', 'gas cylinder'],
  health: ['doctor', 'hospital', 'medicine', 'pharmacy', 'medical', 'health', 'gym', 'fitness', 'yoga', 'checkup', 'dental', 'eye'],
  other: [],
};

export function categorizeExpense(description: string): Category {
  const lower = description.toLowerCase();

  let bestMatch: Category = 'other';
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword) && keyword.length > bestScore) {
        bestMatch = category as Category;
        bestScore = keyword.length;
      }
    }
  }

  return bestMatch;
}

/**
 * Generate spending insights from expense data.
 */
export function generateInsights(expenses: Expense[]): string[] {
  if (expenses.length === 0) return ['No expenses yet. Add some expenses to see insights!'];

  const insights: string[] = [];
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Category breakdown
  const categoryTotals: Record<string, number> = {};
  for (const e of expenses) {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  }

  // Find top category
  const sorted = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  if (sorted.length > 0) {
    const [topCat, topAmount] = sorted[0];
    const config = CATEGORY_CONFIG[topCat as Category];
    const pct = ((topAmount / totalSpent) * 100).toFixed(0);
    insights.push(`${config.emoji} Your biggest spending category is **${config.label}** — ${pct}% of total expenses.`);
  }

  // Average expense
  const avg = totalSpent / expenses.length;
  insights.push(`📊 Your average expense is ₹${avg.toFixed(0)} across ${expenses.length} transactions.`);

  // Largest expense
  const largest = expenses.reduce((max, e) => (e.amount > max.amount ? e : max), expenses[0]);
  insights.push(`💰 Your largest expense was "${largest.description}" at ₹${largest.amount.toFixed(0)}.`);

  // Week comparison
  const now = Date.now();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const thisWeek = expenses.filter((e) => now - e.createdAt < oneWeek);
  const lastWeek = expenses.filter((e) => now - e.createdAt >= oneWeek && now - e.createdAt < 2 * oneWeek);

  if (thisWeek.length > 0 && lastWeek.length > 0) {
    const thisTotal = thisWeek.reduce((s, e) => s + e.amount, 0);
    const lastTotal = lastWeek.reduce((s, e) => s + e.amount, 0);
    const change = ((thisTotal - lastTotal) / lastTotal) * 100;
    if (change > 0) {
      insights.push(`📈 You spent ${change.toFixed(0)}% more this week compared to last week.`);
    } else {
      insights.push(`📉 You spent ${Math.abs(change).toFixed(0)}% less this week — great job saving!`);
    }
  }

  // Category diversity
  if (sorted.length >= 3) {
    insights.push(`🎯 Your spending is spread across ${sorted.length} categories — you have diverse expenses.`);
  }

  return insights;
}

export function getCategoryBreakdown(expenses: Expense[]): { name: string; value: number; color: string; emoji: string }[] {
  const totals: Record<string, number> = {};
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  }

  return Object.entries(totals)
    .map(([cat, value]) => {
      const config = CATEGORY_CONFIG[cat as Category];
      return {
        name: config.label,
        value: Math.round(value * 100) / 100,
        color: config.color,
        emoji: config.emoji,
      };
    })
    .sort((a, b) => b.value - a.value);
}
