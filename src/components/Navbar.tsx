'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HiOutlineHome, HiOutlineUserGroup, HiOutlineChartBar, HiOutlineSparkles, HiOutlineArrowRightOnRectangle } from 'react-icons/hi2';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Home', icon: HiOutlineHome },
    { href: '/groups', label: 'Groups', icon: HiOutlineUserGroup },
    { href: '/insights', label: 'Insights', icon: HiOutlineChartBar },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Clear the session cookie so middleware intercepts
      document.cookie = 'session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.href = '/login';
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>
            <HiOutlineSparkles />
          </span>
          <span className={styles.logoText}>SplitWise Pro</span>
        </Link>

        <div className={styles.links}>
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.link} ${isActive ? styles.active : ''}`}
              >
                <Icon size={18} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          
          <button 
            onClick={handleLogout} 
            title="Sign Out"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              marginLeft: '8px', 
              padding: '8px', 
              background: 'rgba(239, 68, 68, 0.1)', 
              color: 'var(--danger)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <HiOutlineArrowRightOnRectangle size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
