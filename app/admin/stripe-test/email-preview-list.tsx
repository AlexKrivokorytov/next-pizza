'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, ExternalLink, RefreshCw } from 'lucide-react';

interface EmailPreview {
  url: string;
  orderId: number;
  type: string;
  sentAt: string;
}

/**
 * Displays last 10 Ethereal email preview URLs fetched from Redis.
 * Refreshes on button click.
 */
export const EmailPreviewList: React.FC = () => {
  const [previews, setPreviews] = useState<EmailPreview[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPreviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/email-previews');
      const data = (await res.json()) as { previews: string[] };
      const parsed = data.previews
        .map((p) => {
          try {
            return JSON.parse(p) as EmailPreview;
          } catch {
            return null;
          }
        })
        .filter(Boolean) as EmailPreview[];
      setPreviews(parsed);
    } catch (err) {
      console.error('[EmailPreviewList] fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviews();
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Email Previews (Ethereal)
        </CardTitle>
        <button
          type="button"
          onClick={fetchPreviews}
          disabled={loading}
          className="p-1.5 rounded hover:bg-accent transition-colors cursor-pointer"
          aria-label="Refresh email previews"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </CardHeader>
      <CardContent>
        {previews.length === 0 ? (
          <p className="text-muted-foreground text-center py-8 text-sm">
            No emails sent yet. Complete a payment to see a preview here.
          </p>
        ) : (
          <div className="space-y-2">
            {previews.map((preview, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/10"
              >
                <div>
                  <p className="text-sm font-medium">Order #{preview.orderId} receipt</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(preview.sentAt).toLocaleString()}
                  </p>
                </div>
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  Open <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
