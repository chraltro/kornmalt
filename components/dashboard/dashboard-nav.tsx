'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building2,
  Car,
  Trash2,
  FileText,
  Settings,
  Users
} from 'lucide-react';
import { UserWithTenant } from '@/types/database';

interface DashboardNavProps {
  profile: UserWithTenant;
}

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['super_admin', 'municipality_admin', 'staff', 'read_only'],
  },
  {
    title: 'Buildings',
    href: '/dashboard/buildings',
    icon: Building2,
    roles: ['super_admin', 'municipality_admin', 'staff', 'read_only'],
  },
  {
    title: 'Vehicles',
    href: '/dashboard/vehicles',
    icon: Car,
    roles: ['super_admin', 'municipality_admin', 'staff', 'read_only'],
  },
  {
    title: 'Waste',
    href: '/dashboard/waste',
    icon: Trash2,
    roles: ['super_admin', 'municipality_admin', 'staff', 'read_only'],
  },
  {
    title: 'Reports',
    href: '/dashboard/reports',
    icon: FileText,
    roles: ['super_admin', 'municipality_admin', 'staff', 'read_only'],
  },
  {
    title: 'Admin Panel',
    href: '/dashboard/admin',
    icon: Users,
    roles: ['super_admin'],
  },
];

export function DashboardNav({ profile }: DashboardNavProps) {
  const pathname = usePathname();

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(profile.role)
  );

  return (
    <aside className="w-64 border-r bg-white min-h-[calc(100vh-4rem)] p-4">
      <nav className="space-y-1">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
