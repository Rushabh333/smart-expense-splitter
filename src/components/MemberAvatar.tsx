'use client';

import { getInitials, generateColor } from '@/lib/utils';
import styles from './MemberAvatar.module.css';

interface MemberAvatarProps {
  name: string;
  size?: number;
}

export default function MemberAvatar({ name, size = 32 }: MemberAvatarProps) {
  const bg = generateColor(name);
  const initials = getInitials(name);

  return (
    <div
      className={styles.avatar}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, ${bg}, ${bg}dd)`,
      }}
      title={name}
    >
      {initials}
    </div>
  );
}
