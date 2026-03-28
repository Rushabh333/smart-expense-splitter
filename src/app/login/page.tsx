'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, provider } from '@/lib/firebase';
import { HiOutlineSparkles } from 'react-icons/hi2';
import styles from './login.module.css';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      
      // We set a simple session cookie so Next.js middleware allows access
      // In a real prod app, you'd use Firebase Admin SDK to generate a secure session cookie
      const expireDate = new Date();
      expireDate.setDate(expireDate.getDate() + 5);
      document.cookie = `session=${result.user.uid}; path=/; expires=${expireDate.toUTCString()}`;
      
      toast.success('Successfully logged in!');
      router.push('/groups');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={`glass-card ${styles.card}`}>
        <div className={styles.iconWrapper}>
          <HiOutlineSparkles size={36} />
        </div>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to SplitWise Pro to manage your shared expenses with AI.</p>
        
        <button 
          className={`btn-primary ${styles.loginBtn}`} 
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </button>
      </div>
    </div>
  );
}
