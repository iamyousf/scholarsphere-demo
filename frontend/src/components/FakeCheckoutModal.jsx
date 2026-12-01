import React, { useState } from 'react';
import { CreditCard, Lock, CheckCircle2, AlertCircle, Loader2, X, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function FakeCheckoutModal({
  isOpen,
  onClose,
  onSuccess,
  itemTitle,
  amount,
  relatedType = 'service_booking',
  relatedId = null
}) {
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');
  const [cardholderName, setCardholderName] = useState('Ahmed Khan');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 3) {
      val = `${val.substring(0, 2)}/${val.substring(2, 4)}`;
    }
    setCardExpiry(val);
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const res = await api.post('/payments/fake-checkout', {
        related_type: relatedType,
        related_id: relatedId,
        amount: parseFloat(amount),
        card_number: cardNumber.replace(/\D/g, '') || '4242424242424242',
        card_expiry: cardExpiry || '12/28',
        card_cvv: cardCvv || '888'
      });

      setIsProcessing(false);
      setIsSuccess(true);

      setTimeout(() => {
        setIsSuccess(false);
        onSuccess(res.data);
      }, 1100);
    } catch (err) {
      console.error('Payment failed:', err);
      setIsProcessing(false);
      setErrorMessage(err.response?.data?.error || 'Payment failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
      <div className="bg-white rounded-xl border border-campus-border shadow-xs w-full max-w-md overflow-hidden animate-page-enter motion-reduce:animate-none">
        {/* Solid Charcoal/Forest Header */}
        <div className="bg-slate-900 text-white p-5 relative border-b border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing || isSuccess}
            aria-label="Close checkout"
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-semibold uppercase tracking-wider mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>Simulated Demo Checkout</span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-white">Complete Booking</h2>
          <p className="text-xs text-slate-300 mt-1 truncate">{itemTitle}</p>

          <div className="mt-4 flex items-baseline justify-between pt-3 border-t border-slate-800">
            <span className="text-xs text-slate-400">Total Due (Simulated)</span>
            <span className="text-2xl font-bold text-white tabular-nums">
              ${parseFloat(amount || 0).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-center gap-2 text-xs text-amber-900">
          <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <p className="text-[11px] leading-snug">
            <strong>Demo Mode:</strong> Simulated payment record only. No real card is charged.
          </p>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 bg-forest-50 border border-forest-200 text-forest-800 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-slate-900">Payment Recorded</h3>
            <p className="text-xs text-slate-600">
              Demo transaction approved. Confirming your booking now...
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-5 space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Name on Card
              </label>
              <input
                type="text"
                required
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                placeholder="e.g. Ahmed Khan"
                className="w-full px-3 py-2 text-xs rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Card Number (Demo Pre-filled)
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="4242 4242 4242 4242"
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  required
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  placeholder="MM/YY"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Security Code (CVV)
                </label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                  placeholder="888"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-campus-border focus:border-forest-800 focus:ring-1 focus:ring-forest-800 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-950 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-75"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                    <span>Processing Demo Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span className="tabular-nums">Confirm Demo Payment (${parseFloat(amount || 0).toFixed(2)})</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Demo sandbox environment — no real payment is processed.</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
