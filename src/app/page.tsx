'use client';

import { useState, useEffect } from 'react';
import LoginForm from '@/components/LoginForm';
import SalesEntry, { OrderData, SalesFormState } from '@/components/SalesEntry';
import ReviewSubmit from '@/components/ReviewSubmit';
import PastOrders from '@/components/PastOrders';
import { PlusCircle, History, LogOut } from 'lucide-react';

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [step, setStep] = useState(1);
  const [salesPersonName, setSalesPersonName] = useState('');
  
  // Tabs for Step 2
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  
  // State for the next screens
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [salesFormState, setSalesFormState] = useState<SalesFormState | null>(null);

  // Check for saved session on mount
  useEffect(() => {
    const savedName = localStorage.getItem('salesPersonName');
    if (savedName) {
      setSalesPersonName(savedName);
      setStep(2);
    }
    setIsLoaded(true);
  }, []);

  const handleLogin = (name: string) => {
    setSalesPersonName(name);
    setStep(2);
    localStorage.setItem('salesPersonName', name);
  };

  const handleSalesNext = (data: OrderData, formState: SalesFormState) => {
    setOrderData(data);
    setSalesFormState(formState);
    setStep(3);
  };

  const handleBackToSales = () => {
    setStep(2);
    setActiveTab('new');
  };

  const handleNewSale = () => {
    // Reset back to Step 2 for a new entry for the same user
    setOrderData(null);
    setSalesFormState(null);
    setStep(2);
    setActiveTab('new');
  };

  const handleLogout = () => {
    setStep(1);
    setSalesPersonName('');
    setOrderData(null);
    setSalesFormState(null);
    setActiveTab('new');
    localStorage.removeItem('salesPersonName');
  };

  if (!isLoaded) return null; // Prevent hydration mismatch

  return (
    <main className="app-container">
      {/* Global Topbar for logged in state */}
      {step > 1 && (
        <header className="app-topbar">
          <div className="topbar-brand">
            <img 
              src="/logo.png" 
              alt="SS OM BHARAT Logo" 
              className="topbar-logo"
              onError={(e) => {
                // Fallback if logo.png is not added yet
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <h1 className="topbar-title">SS OM BHARAT</h1>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </header>
      )}

      <div className="app-content-wrapper">
        {step === 1 && (
          <LoginForm onLogin={handleLogin} />
        )}
        
        {step === 2 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Top Navigation Tabs */}
            <div className="nav-tabs-container">
              <button 
                className={`nav-tab ${activeTab === 'new' ? 'active' : ''}`}
                onClick={() => setActiveTab('new')}
              >
                <PlusCircle size={18} />
                New Sale
              </button>
              <button 
                className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <History size={18} />
                Past Orders
              </button>
            </div>

            {activeTab === 'new' ? (
              <SalesEntry 
                salesPersonName={salesPersonName} 
                initialData={salesFormState}
                onNext={handleSalesNext} 
              />
            ) : (
              <PastOrders salesPersonName={salesPersonName} />
            )}
          </div>
        )}
        
        {step === 3 && orderData && (
          <ReviewSubmit 
            salesPersonName={salesPersonName} 
            orderData={orderData} 
            onBack={handleBackToSales}
            onSubmit={handleNewSale}
          />
        )}
      </div>
    </main>
  );
}
