'use client';

import { CATEGORY_CONFIG, Category } from '@/lib/types';
import styles from './CategoryBadge.module.css';

interface CategoryBadgeProps {
  category: Category;
}

export default function CategoryBadge({ category }: CategoryBadgeProps) {
  const config = CATEGORY_CONFIG[category];
  return (
    <span
      className={styles.badge}
      style={{
        background: `${config.color}15`,
        color: config.color,
        borderColor: `${config.color}30`,
      }}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
}
