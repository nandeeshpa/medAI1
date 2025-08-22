'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  MessageCircle,
  Calendar,
  Phone,
  FileText,
  Camera,
  Heart,
  User,
  LayoutDashboard,
} from 'lucide-react';

const sidebarItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Chat Assistant',
    href: '/dashboard/chat',
    icon: MessageCircle,
  },
  {
    title: 'Medicine Reminders',
    href: '/dashboard/reminders',
    icon: Calendar,
  },
  {
    title: 'Emergency Help',
    href: '/dashboard/emergency',
    icon: Phone,
  },
  {
    title: 'Health Reports',
    href: '/dashboard/reports',
    icon: FileText,
  },
  {
    title: 'Prescription Scanner',
    href: '/dashboard/prescriptions',
    icon: Camera,
  },
  {
    title: 'Blood Donation',
    href: '/dashboard/donation',
    icon: Heart,
  },
  {
    title: 'Profile Settings',
    href: '/dashboard/profile',
    icon: User,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-white shadow-lg h-full">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Health Dashboard</h2>
        <nav className="space-y-2">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm',
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}