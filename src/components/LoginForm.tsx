import React, { useState } from 'react';
import styles from './LoginForm.module.css';
import { User, Lock, LogIn, Loader2 } from 'lucide-react';
import { login } from '@/lib/api';

interface LoginFormProps {
  onLogin: (name: string) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }
    
    setError('');
    setIsLoading(true);

    try {
      const response = await login(username.trim(), password);
      
      if (response.success && response.user) {
        onLogin(response.user.username);
      } else {
        setError(response.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`animate-fade-in ${styles.loginContainer}`}>
      <div className={styles.welcomeText}>
        <img 
          src="/logo.png" 
          alt="SS OM BHARAT Logo" 
          style={{ height: '80px', margin: '0 auto 16px auto', display: 'block', objectFit: 'contain' }}
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <h2>Sales Portal</h2>
        <p>Login to manage your orders</p>
      </div>

      {error && <div className={styles.errorText}>{error}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label className="input-label">Username</label>
          <div className={styles.inputWrapper}>
            <User size={18} className={styles.inputIcon} />
            <input 
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`input-field ${styles.inputWithIcon}`}
              disabled={isLoading}
            />
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label className="input-label">Password</label>
          <div className={styles.inputWrapper}>
            <Lock size={18} className={styles.inputIcon} />
            <input 
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`input-field ${styles.inputWithIcon}`}
              disabled={isLoading}
            />
          </div>
        </div>

        <button 
          type="submit" 
          className={`btn-primary ${styles.loginBtn}`}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 size={20} className={styles.spinner} />
          ) : (
            <>
              Login <LogIn size={20} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
