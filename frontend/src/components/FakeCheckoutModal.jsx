import React, { useState } from 'react';
import { AlertCircle, CreditCard, FlaskConical, Loader2, Lock } from 'lucide-react';
import api from '../services/api';
import Modal from './meridian/Modal';
import { Button, SuccessCheck } from './meridian';

/** Simulated demo checkout (no real payment is processed). Props unchanged. */
export default function FakeCheckoutModal({ isOpen, onClose, onSuccess, itemTitle, amount, relatedType = 'service_booking', relatedId = null }) {
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');
  const [cardholderName, setCardholderName] = useState('Ahmed Khan');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    setCardNumber(val.match(/.{1,4}/g)?.join(' ') || val);
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 3) val = `${val.substring(0, 2)}/${val.substring(2, 4)}`;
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
        card_cvv: cardCvv || '888',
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

  const busy = isProcessing || isSuccess;

  return (
    <Modal open={!!isOpen} onClose={busy ? undefined : onClose} title="Complete booking" description={itemTitle} hideClose={busy}>
      <div className="mb-4 flex items-start gap-2 rounded-lg border border-dashed border-m-demo/60 bg-m-demo/[0.06] px-3 py-2.5 text-xs text-m-demo">
        <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>
          <strong>Simulated demo checkout.</strong> No money moves and no real card is charged. Keep the pre-filled test card; do not enter real card details.
        </span>
      </div>

      {isSuccess ? (
        <div className="py-8 text-center" role="status">
          <SuccessCheck className="mx-auto h-14 w-14 text-m-teal" />
          <p className="mt-3 font-display text-xl text-m-ink">Payment recorded</p>
          <p className="text-xs text-m-muted">Demo transaction complete. Finishing your booking…</p>
        </div>
      ) : (
        <form onSubmit={handlePay} className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-m-line bg-m-raised/50 px-4 py-3">
            <span className="text-xs text-m-body">Total</span>
            <span className="font-data text-2xl text-m-ink">${parseFloat(amount || 0).toFixed(2)}</span>
          </div>

          {errorMessage && (
            <p role="alert" className="flex items-center gap-2 rounded-lg border border-m-coral/40 bg-m-coral/10 p-3 text-xs text-m-coral">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {errorMessage}
            </p>
          )}

          <div>
            <label htmlFor="co-name" className="mb-1.5 block text-xs font-semibold text-m-body">Name on test card</label>
            <input id="co-name" value={cardholderName} onChange={(e) => setCardholderName(e.target.value)} className="m-input" autoComplete="off" />
          </div>
          <div>
            <label htmlFor="co-card" className="mb-1.5 block text-xs font-semibold text-m-body">Test card number</label>
            <div className="relative">
              <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-m-muted" aria-hidden />
              <input id="co-card" inputMode="numeric" value={cardNumber} onChange={handleCardNumberChange} className="m-input pl-9 font-data" autoComplete="off" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="co-exp" className="mb-1.5 block text-xs font-semibold text-m-body">Expiry</label>
              <input id="co-exp" inputMode="numeric" value={cardExpiry} onChange={handleExpiryChange} className="m-input font-data" autoComplete="off" />
            </div>
            <div>
              <label htmlFor="co-cvv" className="mb-1.5 block text-xs font-semibold text-m-body">CVV</label>
              <input id="co-cvv" inputMode="numeric" maxLength={4} value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))} className="m-input font-data" autoComplete="off" />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-m-line pt-4">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={isProcessing}>Cancel</Button>
            <Button type="submit" size="sm" disabled={isProcessing}>
              {isProcessing ? <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> : <Lock className="h-3.5 w-3.5" aria-hidden />}
              {isProcessing ? 'Processing…' : `Pay $${parseFloat(amount || 0).toFixed(2)} (demo)`}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
