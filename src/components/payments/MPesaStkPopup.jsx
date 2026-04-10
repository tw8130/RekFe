import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, Wifi, Battery, Signal, ArrowLeft, CheckCircle, XCircle, Clock, MessageCircle } from 'lucide-react';

const MPesaStkPopup = ({ 
  open, 
  onClose, 
  customer, 
  transaction,
  onPinSubmit,
  onResendPrompt,
  autoCloseTime = 30000
}) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinError, setPinError] = useState('');
  const [timeLeft, setTimeLeft] = useState(autoCloseTime / 1000);
  const [transactionStatus, setTransactionStatus] = useState('pending');
  const [processing, setProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const timerRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (open) {
      resetPopup();
      startTimer();
      setTimeout(() => inputRefs[0].current?.focus(), 500);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [open]);

  const resetPopup = () => {
    setPin(['', '', '', '']);
    setPinAttempts(0);
    setPinError('');
    setTimeLeft(autoCloseTime / 1000);
    setTransactionStatus('pending');
    setProcessing(false);
    setShowReceipt(false);
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleExpire = () => {
    setTransactionStatus('expired');
    setProcessing(false);
    if (onPinSubmit) onPinSubmit(null, 'EXPIRED');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTime12Hour = (date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const formatDate = (date) => date.toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' });

  const handlePinChange = (index, value) => {
    if (value.length > 1) {
      const digits = value.replace(/\D/g, '').slice(0, 4).split('');
      const newPin = [...pin];
      digits.forEach((digit, i) => { if (i < 4) newPin[i] = digit; });
      setPin(newPin);
      const lastFilledIndex = Math.min(digits.length - 1, 3);
      if (lastFilledIndex < 3) inputRefs[lastFilledIndex + 1].current?.focus();
      else inputRefs[3].current?.focus();
    } else if (value === '') {
      const newPin = [...pin];
      newPin[index] = '';
      setPin(newPin);
      if (index > 0) inputRefs[index - 1].current?.focus();
    } else if (/^\d*$/.test(value)) {
      const newPin = [...pin];
      newPin[index] = value;
      setPin(newPin);
      if (index < 3 && value !== '') inputRefs[index + 1].current?.focus();
      if (index === 3 && value !== '') {
        const fullPin = [...newPin.slice(0, 3), value].join('');
        setTimeout(() => handlePinSubmit(fullPin), 100);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && pin[index] === '' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePinSubmit = async (fullPin) => {
    if (processing) return;
    const pinValue = fullPin || pin.join('');
    if (pinValue.length !== 4 || !/^\d+$/.test(pinValue)) {
      setPinError('Please enter a valid 4-digit PIN');
      return;
    }
    setProcessing(true);
    setPinError('');
    setTimeout(() => {
      if (pinValue === '1234') {
        setPinAttempts(0);
        setTransactionStatus('success');
        setShowReceipt(true);
        if (timerRef.current) clearInterval(timerRef.current);
        if (onPinSubmit) onPinSubmit('1234', 'SUCCESS');
      } else {
        const newAttempts = pinAttempts + 1;
        setPinAttempts(newAttempts);
        setPin(['', '', '', '']);
        setProcessing(false);
        if (newAttempts >= 3) {
          setTransactionStatus('failed');
          setPinError('Maximum PIN attempts exceeded');
          if (timerRef.current) clearInterval(timerRef.current);
          if (onPinSubmit) onPinSubmit(pinValue, 'FAILED', 'Maximum PIN attempts exceeded');
        } else {
          setPinError(`Incorrect PIN. ${3 - newAttempts} attempt(s) left.`);
          inputRefs[0].current?.focus();
          if (onPinSubmit) onPinSubmit(pinValue, 'FAILED_ATTEMPT', { attemptsLeft: 3 - newAttempts, totalAttempts: newAttempts });
        }
      }
    }, 800);
  };

  const handleResend = () => {
    if (onResendPrompt) {
      onResendPrompt();
      resetPopup();
      startTimer();
      setTimeout(() => inputRefs[0].current?.focus(), 500);
    }
  };

  if (!open) return null;

  const formattedAmount = transaction?.amount?.toLocaleString() || '0';
  const customerName = customer?.name || transaction?.customerName || 'Customer';
  const currentDateTime = new Date();
  const timestamp = currentDateTime.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
  const date = formatDate(currentDateTime);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl" onClick={e => e.stopPropagation()}>
        {/* Status Bar */}
        <div className="flex justify-between items-center px-4 pt-2 pb-1 text-xs text-gray-600">
          <span>{formatTime12Hour(currentTime)}</span>
          <div className="flex gap-1">
            <Signal size={12} />
            <Wifi size={12} />
            <Battery size={12} />
          </div>
        </div>

        {/* App Header */}
        <div className="flex items-center px-4 py-2 border-b border-gray-100">
          <ArrowLeft size={20} className="text-gray-400" />
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-gray-800">M-PESA</span>
          </div>
        </div>

        {/* Timer Bar */}
        <div className="relative h-0.5 bg-gray-200">
          <div className="absolute top-0 left-0 h-full bg-green-500 transition-all duration-1000" style={{ width: `${(timeLeft / (autoCloseTime / 1000)) * 100}%` }} />
          <span className="absolute -top-5 right-2 text-xxs text-gray-500">{timeLeft < 10 ? '⚠️ ' : '⏱️ '}{formatTime(timeLeft)}</span>
        </div>

        {/* Main Content */}
        <div className="p-4 space-y-4 min-h-[400px]">
          {/* Payment Request Message */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle size={18} className="text-green-700" />
              <span className="text-xs font-semibold text-gray-600">Payment Request</span>
            </div>
            <div className="bg-green-50 rounded-lg p-3 border border-green-100">
              <div className="space-y-2 text-sm">
                <p><strong>Dear {customerName},</strong></p>
                <p>You have a payment request for <strong>KES {formattedAmount}</strong> to clear this months' arrears.</p>
                <p>To complete payment, please enter your MPESA PIN.</p>
                <div className="flex justify-between items-center pt-2 text-xxs text-gray-400">
                  <span><strong>NCBA, Go For It.</strong></span>
                  <span>{timestamp}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Success Receipt Screen */}
          {transactionStatus === 'success' && showReceipt ? (
            <div className="text-center space-y-4">
              <CheckCircle size={48} className="mx-auto text-green-500" />
              <h3 className="text-lg font-bold text-gray-800">Payment Successful!</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-left">
                <p className="text-sm">Your account has been debited</p>
                <p className="text-xl font-bold text-gray-800">KES {formattedAmount}</p>
                <p className="text-xs text-gray-500">on {date} at {timestamp}</p>
                <p className="text-xs text-gray-500">using {transaction?.phoneNumber || '2547XXXXXXXX'}</p>
                <div className="border-t border-gray-200 my-2"></div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Ref:</span>
                  <span className="font-mono text-gray-700">{transaction?.transactionId || `MP${Date.now().toString().slice(-8)}`}</span>
                </div>
                <p className="text-xs text-gray-500 text-center">For queries, call 071105644/0732156444.</p>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-xs text-gray-500">New Loan Balance</span>
                  <span className="text-sm font-bold text-gray-800">KES {(transaction?.loanBalanceAfter || 0).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={onClose} className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors">Done</button>
            </div>
          ) : transactionStatus === 'failed' ? (
            <div className="text-center space-y-4">
              <XCircle size={48} className="mx-auto text-red-500" />
              <h3 className="text-lg font-bold text-gray-800">Transaction Failed</h3>
              <p className="text-sm text-gray-600">{pinError || 'Maximum PIN attempts exceeded'}</p>
              <p className="text-sm text-gray-500">Dear {customerName}, your payment could not be processed.</p>
              <button onClick={handleResend} className="w-full py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors">Request New PIN</button>
            </div>
          ) : transactionStatus === 'expired' ? (
            <div className="text-center space-y-4">
              <Clock size={48} className="mx-auto text-orange-500" />
              <h3 className="text-lg font-bold text-gray-800">Request Expired</h3>
              <p className="text-sm text-gray-600">The payment request has timed out</p>
              <p className="text-sm text-gray-500">Dear {customerName}, please request a new payment prompt.</p>
              <button onClick={handleResend} className="w-full py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">Resend Request</button>
            </div>
          ) : (
            /* PIN Entry Screen */
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter M-PESA PIN:</label>
                <div className="flex gap-3 justify-center">
                  {[0, 1, 2, 3].map((index) => (
                    <input
                      key={index}
                      ref={inputRefs[index]}
                      type="password"
                      inputMode="numeric"
                      maxLength={1}
                      value={pin[index]}
                      onChange={(e) => handlePinChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      disabled={processing}
                      className={`w-12 h-12 text-center text-xl font-bold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-all ${
                        pinError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-green-500'
                      }`}
                    />
                  ))}
                </div>
                {pinError && <p className="text-xs text-red-500 text-center mt-2">{pinError}</p>}
                {pinAttempts > 0 && !pinError && <p className="text-xs text-gray-500 text-center mt-2">Attempt {pinAttempts}/3</p>}
                {processing && (
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm text-gray-500">Processing...</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button onClick={onClose} disabled={processing} className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={() => handlePinSubmit()} disabled={pin.some(d => d === '') || processing} className="flex-1 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50">Send</button>
              </div>

              <div className="flex items-center justify-center gap-1 text-xxs text-gray-400">
                <Lock size={10} />
                <span>Demo PIN: 1234</span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Bar */}
        <div className="flex justify-center gap-2 py-3 border-t border-gray-100">
          <div className="w-2 h-2 rounded-full bg-green-600"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
        </div>
      </div>
    </div>
  );
};

export default MPesaStkPopup;