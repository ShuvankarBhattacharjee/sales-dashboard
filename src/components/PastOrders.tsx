import React, { useState, useEffect } from 'react';
import styles from './PastOrders.module.css';
import { History, Package, Calendar, Loader2 } from 'lucide-react';
import { getPastOrders } from '@/lib/api';

interface PastOrdersProps {
  salesPersonName: string;
}

export default function PastOrders({ salesPersonName }: PastOrdersProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await getPastOrders(salesPersonName);
        if (response.success && response.orders) {
          setOrders(response.orders);
        } else {
          setError(response.message || 'Failed to fetch orders');
        }
      } catch (err) {
        setError('An error occurred while fetching orders.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [salesPersonName]);

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <History size={24} className={styles.icon} />
        </div>
        <div className={styles.titleWrapper}>
          <h2 className={styles.title}>Past Orders</h2>
          <p className={styles.subtitle}>Recent sales by {salesPersonName}</p>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.loadingWrapper}>
          <Loader2 size={32} className={styles.spinner} />
          <p>Loading your past orders...</p>
        </div>
      ) : error ? (
        <div className={styles.errorWrapper}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-outline">
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className={styles.emptyWrapper}>
          <Package size={48} className={styles.emptyIcon} />
          <p>You have no past orders yet.</p>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {orders.map((order, index) => (
            <div key={order.id || index} className={styles.orderCard}>
              <div className={styles.orderHeader}>
                <span className={styles.orderId}>{order.id || `ORD-${index + 1}`}</span>
                <div className={styles.dateWrapper}>
                  <Calendar size={14} className={styles.dateIcon} />
                  <span className={styles.date}>{order.date}</span>
                </div>
              </div>
              
              <div className={styles.orderDetails}>
                <div className={styles.productInfo}>
                  <span className={styles.mushroomType}>{order.type}</span>
                  <div className={styles.packetInfo}>
                    <Package size={14} className={styles.packetIcon} />
                    <span>{order.quantity} × {order.packets} packet{order.packets > 1 ? 's' : ''}</span>
                  </div>
                </div>
                
                <div className={styles.totalPrice}>
                  ₹{Number(order.total).toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className={styles.footerNote}>
        *These records are loaded securely. You can only view orders submitted under your username.
      </div>
    </div>
  );
}
