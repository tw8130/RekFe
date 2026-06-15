// src/components/payments/PaymentMethodSelector.jsx
import React from 'react';
import { Smartphone, Building2, CreditCard, Landmark, DollarSign } from 'lucide-react';

const PaymentMethodSelector = ({ selectedMethod, onChange, disabled = false }) => {
  const methods = [
    { 
      id: 'MPESA', 
      name: 'M-Pesa', 
      icon: Smartphone, 
      description: 'Pay via M-Pesa STK Push',
      color: 'bg-green-50 border-green-200 text-green-700',
      fullWidth: false
    },
    { 
      id: 'PESALINK', 
      name: 'PesaLink', 
      icon: Building2, 
      description: 'Transfer from other bank',
      color: 'bg-blue-50 border-blue-200 text-blue-700',
      comingSoon: false,
      fullWidth: false
    },
    { 
      id: 'CARD', 
      name: 'Card', 
      icon: CreditCard, 
      description: 'Visa/Mastercard',
      color: 'bg-purple-50 border-purple-200 text-purple-700',
      comingSoon: true,
      fullWidth: false
    },
    { 
      id: 'RTGS', 
      name: 'Bank Transfer', 
      icon: Landmark, 
      description: 'RTGS/EFT',
      color: 'bg-orange-50 border-orange-200 text-orange-700',
      comingSoon: true,
      fullWidth: false
    },
    { 
      id: 'CASH', 
      name: 'Cash', 
      icon: DollarSign, 
      description: 'Cash payment (Bank Deposit)',
      color: 'bg-gray-50 border-gray-200 text-gray-700',
      fullWidth: true  // ONLY CASH is full width
    }
  ];

  const handleSelect = (methodId) => {
    if (disabled) return;
    const method = methods.find(m => m.id === methodId);
    if (method?.comingSoon) {
      alert(`${method.name} integration is coming soon!`);
      return;
    }
    onChange(methodId);
  };

  // Split methods into regular and cash (cash goes full width)
  const regularMethods = methods.filter(m => !m.fullWidth);
  const cashMethod = methods.find(m => m.fullWidth);

  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-medium text-gray-700 uppercase tracking-wider">
        Payment Method
      </label>
      
      {/* Regular buttons in grid (2 columns) */}
      <div className="grid grid-cols-2 gap-2">
        {regularMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          const isComingSoon = method.comingSoon;
          
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => handleSelect(method.id)}
              disabled={disabled || isComingSoon}
              className={`
                p-2 rounded-lg border text-left transition-all
                ${isSelected 
                  ? 'border-ncb-blue bg-ncb-blue/5 ring-1 ring-ncb-blue' 
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
                ${isComingSoon ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <div className="flex items-start gap-2">
                <div className={`p-1 rounded ${isSelected ? 'bg-ncb-blue/10' : 'bg-gray-100'}`}>
                  <Icon size={14} className={isSelected ? 'text-ncb-blue' : 'text-gray-500'} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-[11px] font-semibold ${isSelected ? 'text-ncb-blue' : 'text-gray-900'}`}>
                      {method.name}
                    </p>
                    {isComingSoon && (
                      <span className="text-[8px] px-1 py-0.5 bg-gray-200 rounded text-gray-600">
                        Soon
                      </span>
                    )}
                  </div>
                  <p className="text-[8px] text-gray-500 mt-0.5">{method.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Cash button full width */}
      {cashMethod && (
        <button
          type="button"
          onClick={() => handleSelect(cashMethod.id)}
          disabled={disabled || cashMethod.comingSoon}
          className={`
            w-full p-2 rounded-lg border text-left transition-all
            ${selectedMethod === cashMethod.id 
              ? 'border-ncb-blue bg-ncb-blue/5 ring-1 ring-ncb-blue' 
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }
            ${cashMethod.comingSoon ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <div className="flex items-start gap-2">
            <div className={`p-1 rounded ${selectedMethod === cashMethod.id ? 'bg-ncb-blue/10' : 'bg-gray-100'}`}>
              <DollarSign size={14} className={selectedMethod === cashMethod.id ? 'text-ncb-blue' : 'text-gray-500'} />
            </div>
            <div className="flex-1">
              <p className={`text-[11px] font-semibold ${selectedMethod === cashMethod.id ? 'text-ncb-blue' : 'text-gray-900'}`}>
                {cashMethod.name}
              </p>
              <p className="text-[8px] text-gray-500 mt-0.5">Bank deposit - System detects credit automatically</p>
            </div>
          </div>
        </button>
      )}
    </div>
  );
};

export default PaymentMethodSelector;