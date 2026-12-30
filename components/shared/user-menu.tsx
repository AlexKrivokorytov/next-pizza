'use client';

import React, { useState, useEffect } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  User,
  ShoppingBag,
  Heart,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserMenuProps {
  /** Additional CSS classes for the trigger button wrapper. */
  className?: string;
}

interface MenuItemProps {
  href?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  label: string;
  description?: string;
  disabled?: boolean;
  danger?: boolean;
}

/**
 * A single item in the user dropdown menu.
 * Renders as a Link if href is provided, otherwise a button.
 */
const MenuItem: React.FC<MenuItemProps> = ({
  href,
  onClick,
  icon,
  label,
  description,
  disabled = false,
  danger = false,
}) => {
  const baseClass = cn(
    'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 cursor-pointer',
    'hover:bg-accent focus:bg-accent focus:outline-none',
    disabled && 'opacity-40 pointer-events-none',
    danger && 'text-destructive hover:bg-destructive/10 focus:bg-destructive/10',
  );

  const content = (
    <>
      <span className="shrink-0 text-muted-foreground">{icon}</span>
      <div className="flex-1 min-w-0 text-left">
        <p className="font-medium leading-none">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      {disabled && (
        <span className="text-[10px] font-semibold bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
          SOON
        </span>
      )}
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} onClick={onClick} className={baseClass}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClass}>
      {content}
    </button>
  );
};

/**
 * User avatar circle showing initials with a gradient background.
 * Falls back to generic User icon if name is empty.
 */
const UserAvatar: React.FC<{ name: string; size?: 'sm' | 'md' }> = ({ name, size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sizeClass = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-bold text-white select-none shrink-0',
        'bg-linear-to-br from-primary to-primary/70',
        sizeClass,
      )}
      aria-hidden="true"
    >
      {initials || <User size={14} />}
    </div>
  );
};

/**
 * Main user menu dropdown component.
 * Renders trigger button with avatar + dropdown with navigation items.
 * Uses Radix Popover for accessibility and Framer Motion for animations.
 */
export const UserMenu: React.FC<UserMenuProps> = ({ className }) => {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const isAdmin = session?.user?.role === 'ADMIN';
  const name = session?.user?.name || '';
  const email = session?.user?.email || '';

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-2 px-2 py-1.5 rounded-lg border border-border',
            'hover:bg-accent transition-colors duration-150 cursor-pointer',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
          aria-label="Open user menu"
          aria-expanded={open}
        >
          <UserAvatar name={name} size="sm" />
          <span className="hidden md:block text-sm font-medium max-w-28 truncate">
            {name.split(' ')[0]}
          </span>
          <ChevronDown
            size={14}
            className={cn(
              'text-muted-foreground transition-transform duration-200',
              open && 'rotate-180',
            )}
          />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 outline-none"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className={cn(
                  'w-72 rounded-xl border border-border bg-card shadow-xl shadow-black/10',
                  'overflow-hidden',
                )}
              >
                {/* Header — User info */}
                <div className="px-4 py-3 border-b border-border bg-muted/30">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={name} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{name}</p>
                      <p className="text-xs text-muted-foreground truncate">{email}</p>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div className="p-2 space-y-0.5">
                  <MenuItem
                    href="/profile"
                    icon={<Settings size={16} />}
                    label="Profile Settings"
                    description="Edit name, password, address"
                    onClick={() => setOpen(false)}
                  />
                  <MenuItem
                    href="/profile/orders"
                    icon={<ShoppingBag size={16} />}
                    label="My Orders"
                    description="Order history and tracking"
                    onClick={() => setOpen(false)}
                  />
                  <MenuItem
                    href="/profile/favourites"
                    icon={<Heart size={16} />}
                    label="Favourites"
                    description="Your saved pizzas"
                    onClick={() => setOpen(false)}
                  />

                  {isAdmin && (
                    <>
                      <div className="my-1.5 border-t border-border" />
                      <MenuItem
                        href="/admin"
                        icon={<LayoutDashboard size={16} />}
                        label="Admin Panel"
                        description="Manage orders, products, users"
                        onClick={() => setOpen(false)}
                      />
                    </>
                  )}

                  <div className="my-1.5 border-t border-border" />

                  <MenuItem
                    icon={<LogOut size={16} />}
                    label="Sign out"
                    danger
                    onClick={() => {
                      setOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                  />
                </div>

                {/* Footer — Stripe test info for admins */}
                {isAdmin && (
                  <div className="px-4 py-2 border-t border-border bg-muted/20">
                    <Link
                      href="/admin/stripe-test"
                      className="text-xs text-muted-foreground hover:text-primary transition-colors"
                      onClick={() => setOpen(false)}
                    >
                      🧪 Stripe Test Panel
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
