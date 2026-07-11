import React, { useState } from 'react';
import styles from './ReviewSubmit.module.css';
import { User, CheckCircle2, Check, ArrowLeft, Loader2 } from 'lucide-react';
import type { OrderData } from './SalesEntry';
import { submitOrder } from '@/lib/api';

interface ReviewSubmitProps {
  salesPersonName: string;
  orderData: OrderData;
  onBack: () => void;
  onSubmit: () => void;
}

export default function ReviewSubmit({ salesPersonName, orderData, onBack, onSubmit }: ReviewSubmitProps) {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');
    
    try {
      const response = await submitOrder(orderData, salesPersonName, paymentMethod);
      if (response.success) {
        setIsSubmitted(true);
      } else {
        setError(response.message || 'Failed to submit order');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className={`animate-fade-in ${styles.successContainer}`}>
        <div className={styles.successCircle}>
          <Check size={48} className={styles.successIcon} />
        </div>
        <h2 className={styles.successTitle}>Sale Added Successfully!</h2>
        <div className={styles.receiptCard}>
          <div className={styles.receiptLabel}>Total Amount</div>
          <div className={styles.receiptValue}>₹{orderData.totalPrice.toFixed(2)}</div>
        </div>
        <p className={styles.successMessage}>Data has been saved successfully.</p>
        
        <button onClick={onSubmit} className={`btn-primary ${styles.newOrderBtn}`}>
          New Order
        </button>
      </div>
    );
  }

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h2 className={styles.title}>Review Order</h2>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Customer Details</h3>
        <div className={styles.card}>
          <div className={styles.row}>
            <User size={16} className={styles.icon} />
            <span className={styles.value}>{salesPersonName}</span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Order Summary</h3>
        <div className={styles.card}>
          <div className={styles.summaryRow}>
            <span className={styles.label}>Mushroom Type</span>
            <span className={styles.value}>{orderData.mushroomType}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.label}>Quantity (per packet)</span>
            <span className={styles.value}>{orderData.quantityStr}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.label}>Number of Packets</span>
            <span className={styles.value}>{orderData.packets}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.label}>Effective Price per Kg</span>
            <span className={styles.value}>₹{orderData.pricePerKg.toFixed(2)}</span>
          </div>
          <div className={styles.divider}></div>
          <div className={styles.summaryRow}>
            <span className={styles.totalLabel}>Total Amount</span>
            <span className={styles.totalValue}>₹{orderData.totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Select Payment Method</h3>
        <div className={styles.paymentOptions}>
          <div 
            className={`${styles.payCard} ${paymentMethod === 'cash' ? styles.paySelected : ''}`}
            onClick={() => setPaymentMethod('cash')}
          >
            <div className={styles.radio}>
              {paymentMethod === 'cash' && <div className={styles.radioInner} />}
            </div>
            <span className={styles.payLabel}>Cash</span>
          </div>
          
          <div 
            className={`${styles.payCard} ${paymentMethod === 'upi' ? styles.paySelected : ''}`}
            onClick={() => setPaymentMethod('upi')}
          >
            <div className={styles.radio}>
              {paymentMethod === 'upi' && <div className={styles.radioInner} />}
            </div>
            <span className={styles.payLabel}>UPI</span>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        {error && <div className={styles.errorText}>{error}</div>}
        
        <div className={styles.disclaimer}>
          <CheckCircle2 size={16} className={styles.disclaimerIcon} />
          <span>Please check all details before submitting.</span>
        </div>
        <button 
          onClick={handleSubmit} 
          className={`btn-primary ${isSubmitting ? styles.disabledBtn : ''}`}
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader2 size={20} className={styles.spinner} /> : 'Submit Order'}
        </button>
      </div>
    </div>
  );
}
