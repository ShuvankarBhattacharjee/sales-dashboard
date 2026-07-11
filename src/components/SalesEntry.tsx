import React, { useState, useEffect } from 'react';
import styles from './SalesEntry.module.css';
import { User, ArrowRight, Minus, Plus, Edit3 } from 'lucide-react';

export interface OrderData {
  mushroomType: string;
  quantityStr: string;
  packets: string;
  totalPrice: number;
  pricePerKg: number;
  note: string;
}

export interface SalesFormState {
  selectedType: string;
  selectedQty: string;
  customQtyKg: string;
  selectedPackets: number | string;
  customPackets: string;
  isCustomPrice: boolean;
  customPriceVal: string;
  note: string;
}

interface SalesEntryProps {
  salesPersonName: string;
  initialData?: SalesFormState | null;
  onNext: (data: OrderData, formState: SalesFormState) => void;
}

const MUSHROOM_TYPES = [
  { id: 'oyster', name: 'Oyster Mushroom', icon: '🍄', disabled: false },
  { id: 'milky', name: 'Milky Mushroom', icon: '☁️', disabled: true }, // Disabled per request
  { id: 'button', name: 'Button Mushroom', icon: '⚪', disabled: false }
];

const OYSTER_QUANTITY = [
  { id: '250g', label: '250 gm', price: 60, weightKg: 0.25 },
  { id: '500g', label: '500 gm', price: 110, weightKg: 0.5 },
  { id: '1kg', label: '1 Kg', price: 200, weightKg: 1 },
  { id: 'custom', label: 'Custom (Kg)', price: 0, weightKg: 0 }
];

const BUTTON_QUANTITY = [
  { id: '200g', label: '200 gm', price: 75, weightKg: 0.2 },
  { id: 'custom', label: 'Custom (Kg)', price: 0, weightKg: 0 }
];

const PACKET_OPTIONS = [1, 2, 3, 'other'];

export default function SalesEntry({ salesPersonName, initialData, onNext }: SalesEntryProps) {
  const [selectedType, setSelectedType] = useState(initialData?.selectedType || MUSHROOM_TYPES[0].id);
  
  // Dynamic quantity options based on mushroom type
  const currentQuantityOptions = selectedType === 'button' ? BUTTON_QUANTITY : OYSTER_QUANTITY;
  
  // Quantity
  const [selectedQty, setSelectedQty] = useState(initialData?.selectedQty || currentQuantityOptions[0].id);
  const [customQtyKg, setCustomQtyKg] = useState<string>(initialData?.customQtyKg || '2');
  
  // Packets
  const [selectedPackets, setSelectedPackets] = useState<number | string>(initialData?.selectedPackets || 1);
  const [customPackets, setCustomPackets] = useState<string>(initialData?.customPackets || '');
  
  // Price
  const [isCustomPrice, setIsCustomPrice] = useState(initialData?.isCustomPrice || false);
  const [customPriceVal, setCustomPriceVal] = useState<string>(initialData?.customPriceVal || '');

  // Note
  const [note, setNote] = useState<string>(initialData?.note || '');

  // Errors
  const [error, setError] = useState<string | null>(null);

  // Derived Values
  const getPacketCount = () => {
    if (selectedPackets === 'other') {
      const p = parseInt(customPackets, 10);
      return isNaN(p) || p <= 0 ? 0 : p;
    }
    return selectedPackets as number;
  };

  const getPacketQtyKg = () => {
    if (selectedQty === 'custom') {
      const q = parseFloat(customQtyKg);
      return isNaN(q) || q < 0 ? 0 : q;
    }
    const option = currentQuantityOptions.find(q => q.id === selectedQty);
    return option ? option.weightKg : 0;
  };

  const packetQtyKg = getPacketQtyKg();
  const packetCount = getPacketCount();
  const totalQtyKg = packetQtyKg * packetCount;

  const getAutoTotalAmount = () => {
    let pricePerPacket = 0;
    if (selectedQty !== 'custom') {
      const option = currentQuantityOptions.find(q => q.id === selectedQty);
      if (option) pricePerPacket = option.price;
    } else {
      // Base per Kg: Oyster = 200/kg, Button = 375/kg (since 200g is 75)
      const basePricePerKg = selectedType === 'button' ? 375 : 200;
      pricePerPacket = packetQtyKg * basePricePerKg; 
    }
    return pricePerPacket * packetCount;
  };

  const autoTotalAmount = getAutoTotalAmount();
  const finalTotalAmount = isCustomPrice ? (parseFloat(customPriceVal) || 0) : autoTotalAmount;
  const effectivePricePerKg = totalQtyKg > 0 ? (finalTotalAmount / totalQtyKg) : 0;

  const handleCustomQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9.]/g, ''); // numbers and decimal point only
    if ((val.match(/\./g) || []).length > 1) return; // prevent multiple dots
    
    if (val !== '') {
      const num = parseFloat(val);
      if (num > 1000) return; // max 1000
    }
    setCustomQtyKg(val);
  };

  const handleCustomPacketsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9]/g, ''); // strictly integers
    if (val !== '') {
      const num = parseInt(val, 10);
      if (num > 10000) return;
    }
    setCustomPackets(val);
  };

  const handleCustomPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9.]/g, '');
    if ((val.match(/\./g) || []).length > 1) return;
    setCustomPriceVal(val);
  };

  const adjustCustomQty = (amount: number) => {
    const current = parseFloat(customQtyKg) || 0;
    const next = current + amount;
    if (next > 0 && next <= 1000) {
      setCustomQtyKg(next.toString());
    }
  };

  const handleNext = () => {
    setError(null);

    // Validation
    if (selectedQty === 'custom') {
      const qty = parseFloat(customQtyKg);
      if (isNaN(qty) || qty <= 0 || qty > 1000) {
        setError('Please enter a valid custom quantity between 0.1 and 1000 Kg.');
        return;
      }
    }

    if (packetCount <= 0) {
      setError('Please enter a valid number of packets (greater than 0).');
      return;
    }

    if (isCustomPrice) {
      const p = parseFloat(customPriceVal);
      if (isNaN(p) || p < 0 || customPriceVal === '') {
        setError('Please enter a valid custom total price.');
        return;
      }
    }

    const typeObj = MUSHROOM_TYPES.find(t => t.id === selectedType);
    let qtyStr = currentQuantityOptions.find(q => q.id === selectedQty)?.label || '';
    if (selectedQty === 'custom') {
      qtyStr = `${customQtyKg} Kg`;
    }

    const orderData: OrderData = {
      mushroomType: typeObj?.name || '',
      quantityStr: qtyStr,
      packets: packetCount.toString(),
      totalPrice: finalTotalAmount,
      pricePerKg: effectivePricePerKg,
      note: note
    };

    const formState: SalesFormState = {
      selectedType,
      selectedQty,
      customQtyKg,
      selectedPackets,
      customPackets,
      isCustomPrice,
      customPriceVal,
      note
    };

    onNext(orderData, formState);
  };

  return (
    <div className={`animate-fade-in ${styles.container}`}>
      
      {/* Desktop Grid Layout Wrapper */}
      <div className={styles.desktopGrid}>
        
        {/* Left Column */}
        <div className={styles.colLeft}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Customer Details</h3>
            <label className="input-label">Customer Name</label>
            <div className={styles.customerCard}>
              <User size={18} className={styles.customerIcon} />
              <span className={styles.customerName}>{salesPersonName}</span>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Select Mushroom Type</h3>
            <div className={styles.grid3}>
              {MUSHROOM_TYPES.map(type => (
                <div 
                  key={type.id}
                  className={`${styles.selectCard} ${selectedType === type.id ? styles.selected : ''} ${type.disabled ? styles.disabledCard : ''}`}
                  onClick={() => {
                    if (!type.disabled && selectedType !== type.id) {
                      setSelectedType(type.id);
                      
                      // Refresh pricing and quantity defaults when switching types
                      const newOptions = type.id === 'button' ? BUTTON_QUANTITY : OYSTER_QUANTITY;
                      setSelectedQty(newOptions[0].id);
                      setIsCustomPrice(false);
                      setCustomPriceVal('');
                    }
                  }}
                >
                  <div className={styles.cardIcon}>{type.icon}</div>
                  <div className={styles.cardLabel}>{type.name}</div>
                  {type.disabled && <div className={styles.disabledLabel}>Unavailable</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className={styles.colRight}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Select Quantity (per packet)</h3>
            <div className={styles.grid3}>
              {currentQuantityOptions.filter(q => q.id !== 'custom').map(qty => (
                <div 
                  key={qty.id}
                  className={`${styles.qtyCard} ${selectedQty === qty.id ? styles.qtySelected : ''}`}
                  onClick={() => setSelectedQty(qty.id)}
                >
                  <div className={styles.qtyLabel}>{qty.label}</div>
                </div>
              ))}
              
              <div 
                className={`${styles.customQtyCard} ${selectedQty === 'custom' ? styles.customSelected : ''}`}
                style={{ gridColumn: 'span 2' }} /* Make custom card take more space if needed */
                onClick={() => setSelectedQty('custom')}
              >
                <button 
                  className={styles.adjustBtn} 
                  onClick={(e) => { e.stopPropagation(); if (selectedQty === 'custom') adjustCustomQty(-0.5); }}
                  disabled={selectedQty !== 'custom'}
                >
                  <Minus size={16} />
                </button>
                
                <div className={styles.customInputWrapper}>
                  {selectedQty === 'custom' ? (
                    <input 
                      type="text" 
                      className={styles.customInput}
                      value={customQtyKg}
                      onChange={handleCustomQtyChange}
                      placeholder="0.0"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className={styles.customLabel}>Custom</span>
                  )}
                  <span className={styles.unitText}>Kg</span>
                </div>

                <button 
                  className={styles.adjustBtn} 
                  onClick={(e) => { e.stopPropagation(); if (selectedQty === 'custom') adjustCustomQty(0.5); }}
                  disabled={selectedQty !== 'custom'}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Number of Packets</h3>
            <div className={styles.grid4}>
              {PACKET_OPTIONS.map(opt => (
                <div 
                  key={opt}
                  className={`${styles.packetCard} ${selectedPackets === opt ? styles.packetSelected : ''}`}
                  onClick={() => setSelectedPackets(opt)}
                >
                  <div className={styles.packetLabel}>{opt === 'other' ? 'Other' : opt}</div>
                </div>
              ))}
            </div>
            {selectedPackets === 'other' && (
              <div className={styles.otherInputWrapper}>
                <input 
                  type="text" 
                  className="input-field"
                  placeholder="Enter number of packets"
                  value={customPackets}
                  onChange={handleCustomPacketsChange}
                />
              </div>
            )}
          </div>
        </div>
      </div> {/* End Desktop Grid */}

      {/* Note Section - Full Width */}
      <div className={styles.section} style={{ marginTop: '24px' }}>
        <h3 className={styles.sectionTitle}>Additional Note (Optional)</h3>
        <textarea 
          className="input-field" 
          placeholder="Enter any special instructions or notes..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          style={{ resize: 'vertical' }}
        />
      </div>

      {/* Footer Area - Full Width */}
      <div className={styles.footerArea}>
        <div className={styles.priceSection}>
          <div className={styles.priceHeader}>
            <div className={styles.priceLabel}>Total Amount (₹)</div>
            <button 
              className={styles.toggleCustomPriceBtn}
              onClick={() => setIsCustomPrice(!isCustomPrice)}
            >
              <Edit3 size={14} style={{marginRight: 4}} />
              {isCustomPrice ? 'Use Auto Price' : 'Custom Price'}
            </button>
          </div>
          
          {isCustomPrice ? (
            <div className={styles.customPriceWrapper}>
              <span className={styles.currencySymbol}>₹</span>
              <input 
                type="text" 
                className={`input-field ${styles.customPriceInput}`}
                placeholder="0.00"
                value={customPriceVal}
                onChange={handleCustomPriceChange}
              />
            </div>
          ) : (
            <div className={styles.unitPriceDisplay}>₹{finalTotalAmount.toFixed(2)}</div>
          )}
          
          <div className={styles.totalCalcWrapper}>
            <div className={styles.totalCalcDetails}>
              {totalQtyKg > 0 ? `Effective Price: ₹${effectivePricePerKg.toFixed(2)} / Kg` : ' '}
            </div>
          </div>
        </div>

        {error && <div className={styles.errorText}>{error}</div>}

        <button onClick={handleNext} className={`btn-primary ${styles.nextBtn}`}>
          Next <ArrowRight size={20} />
        </button>
      </div>

    </div>
  );
}
