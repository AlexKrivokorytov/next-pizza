'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, CreditCard, Copy, Check } from 'lucide-react';

interface PendingOrder {
  id: number;
  fullName: string;
  email: string;
  totalAmount: number;
  createdAt: Date;
}

interface StripeTestPanelProps {
  pendingOrders: PendingOrder[];
}

/** Stripe test card cheat sheet */
const testCards = [
  { number: '4242 4242 4242 4242', label: 'Visa — Success', type: 'success' },
  { number: '4000 0025 0000 3155', label: 'Requires 3D Secure', type: 'auth' },
  { number: '4000 0000 0000 9995', label: 'Decline (insufficient funds)', type: 'fail' },
  { number: '4000 0000 0000 0002', label: 'Generic decline', type: 'fail' },
];

/**
 * Interactive Stripe test panel for admins.
 * Lists PENDING orders and allows initiating real Stripe checkout sessions.
 */
export const StripeTestPanel: React.FC<StripeTestPanelProps> = ({ pendingOrders }) => {
  const [loadingOrderId, setLoadingOrderId] = useState<number | null>(null);
  const [copiedCard, setCopiedCard] = useState<string | null>(null);

  const handleSimulate = async (orderId: number) => {
    setLoadingOrderId(orderId);
    try {
      const res = await fetch('/api/admin/simulate-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });

      const data = (await res.json()) as { checkoutUrl?: string; message?: string };

      if (!res.ok) {
        alert(`Error: ${data.message}`);
        return;
      }

      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch (err) {
      console.error('[StripeTestPanel] simulate error:', err);
      alert('Failed to create Stripe session. Check console.');
    } finally {
      setLoadingOrderId(null);
    }
  };

  const copyCard = async (number: string) => {
    await navigator.clipboard.writeText(number.replace(/\s/g, ''));
    setCopiedCard(number);
    setTimeout(() => setCopiedCard(null), 2000);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Pending Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Pending Orders ({pendingOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No pending orders. Place an order first to test.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20"
                >
                  <div>
                    <p className="font-medium text-sm">
                      Order #{order.id} — {order.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground">{order.email}</p>
                    <p className="text-xs font-bold mt-0.5">${order.totalAmount.toFixed(2)}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleSimulate(order.id)}
                    disabled={loadingOrderId === order.id}
                    className="gap-1.5"
                  >
                    <ExternalLink size={14} />
                    {loadingOrderId === order.id ? 'Opening…' : 'Pay with Stripe'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Cards Reference */}
      <Card>
        <CardHeader>
          <CardTitle>Stripe Test Cards</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-4">
            Use any future expiry (e.g. 12/34), any 3-digit CVV, any ZIP.
          </p>
          <div className="space-y-2">
            {testCards.map((card) => (
              <div
                key={card.number}
                className="flex items-center justify-between p-3 rounded-lg border border-border"
              >
                <div>
                  <p className="font-mono text-sm">{card.number}</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      card.type === 'success'
                        ? 'text-green-600 dark:text-green-400'
                        : card.type === 'fail'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-yellow-600 dark:text-yellow-400'
                    }`}
                  >
                    {card.label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyCard(card.number)}
                  className="p-1.5 rounded hover:bg-accent transition-colors cursor-pointer"
                  aria-label="Copy card number"
                >
                  {copiedCard === card.number ? (
                    <Check size={14} className="text-green-500" />
                  ) : (
                    <Copy size={14} className="text-muted-foreground" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
