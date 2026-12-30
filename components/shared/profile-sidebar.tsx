'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Settings, ShoppingBag, Heart, CreditCard, Shield } from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: React.ElementType;
  exact?: boolean;
  disabled?: boolean;
};

const navItems: NavItem[] = [
  {
    href: '/profile',
    label: 'Settings',
    description: 'Personal info & password',
    icon: Settings,
    exact: true,
  },
  {
    href: '/profile/orders',
    label: 'My Orders',
    description: 'Order history',
    icon: ShoppingBag,
  },
  {
    href: '/profile/favourites',
    label: 'Favourites',
    description: 'Saved pizzas',
    icon: Heart,
  },
  {
    href: '/profile/payment',
    label: 'Payment',
    description: 'Payment methods',
    icon: CreditCard,
    disabled: true,
  },
];

/**
 * Sidebar navigation for the /profile section.
 * Highlights the active route using usePathname.
 */
export const ProfileSidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Shield size={14} />
            <span className="text-xs font-semibold uppercase tracking-wide">Account</span>
          </div>
        </div>

        <nav className="p-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.disabled ? '#' : item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent text-foreground',
                  item.disabled && 'opacity-40 pointer-events-none cursor-not-allowed',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon
                  size={16}
                  className={isActive ? 'text-primary-foreground' : 'text-muted-foreground'}
                />
                <div>
                  <p className="font-medium leading-none">{item.label}</p>
                  <p
                    className={cn(
                      'text-xs mt-0.5',
                      isActive ? 'text-primary-foreground/70' : 'text-muted-foreground',
                    )}
                  >
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border bg-muted/10 flex flex-col gap-2">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground text-center transition-colors"
          >
            ← Back to Store
          </Link>
        </div>
      </div>
    </aside>
  );
};
