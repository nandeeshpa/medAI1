'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { getFromStorage, STORAGE_KEYS } from '@/lib/localStorage';
import { User, MedicineReminder, EmergencyContact, HealthReport } from '@/types';
import {
  MessageCircle,
  Calendar,
  Phone,
  FileText,
  Camera,
  Heart,
  Bell,
  Activity,
  TrendingUp,
} from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState({
    reminders: 0,
    contacts: 0,
    reports: 0,
    upcomingReminders: 0,
  });

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);

    // Calculate stats
    const reminders = getFromStorage<MedicineReminder[]>(STORAGE_KEYS.REMINDERS) || [];
    const contacts = getFromStorage<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS) || [];
    const reports = getFromStorage<HealthReport[]>(STORAGE_KEYS.HEALTH_REPORTS) || [];

    const userReminders = reminders.filter(r => r.userId === currentUser.id && r.isActive);
    const userContacts = contacts.filter(c => c.userId === currentUser.id);
    const userReports = reports.filter(r => r.userId === currentUser.id);

    // Calculate upcoming reminders (today)
    const today = new Date().toDateString();
    const todayReminders = userReminders.filter(r => {
      const reminderDate = new Date(r.startDate).toDateString();
      return reminderDate === today;
    });

    setStats({
      reminders: userReminders.length,
      contacts: userContacts.length,
      reports: userReports.length,
      upcomingReminders: todayReminders.length,
    });
  }, [router]);

  const quickActions = [
    {
      title: 'Chat Assistant',
      description: 'Get health guidance and support',
      href: '/dashboard/chat',
      icon: MessageCircle,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Add Reminder',
      description: 'Set up medication reminders',
      href: '/dashboard/reminders',
      icon: Calendar,
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Scan Prescription',
      description: 'Digitize your prescriptions',
      href: '/dashboard/prescriptions',
      icon: Camera,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Upload Report',
      description: 'Store health documents',
      href: '/dashboard/reports',
      icon: FileText,
      color: 'from-orange-500 to-orange-600',
    },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1 p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-gray-600">
              Here's your health overview for today. Stay on top of your wellness journey.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Reminders</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.reminders}</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-full">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Emergency Contacts</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.contacts}</p>
                  </div>
                  <div className="bg-red-100 p-3 rounded-full">
                    <Phone className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Health Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.reports}</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-full">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Today's Reminders</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.upcomingReminders}</p>
                  </div>
                  <div className="bg-orange-100 p-3 rounded-full">
                    <Bell className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link key={index} href={action.href}>
                    <Card className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-6">
                        <div className="text-center">
                          <div className={`bg-gradient-to-r ${action.color} p-4 rounded-full w-fit mx-auto mb-4`}>
                            <Icon className="h-6 w-6 text-white" />
                          </div>
                          <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
                          <p className="text-sm text-gray-600">{action.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Health Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  <span>Health Activity</span>
                </CardTitle>
                <CardDescription>Your recent health management activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Medicine reminders are active</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <FileText className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-600">Health reports are up to date</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                    <Heart className="h-4 w-4 text-purple-600" />
                    <span className="text-sm text-gray-600">Profile information complete</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span>Health Tips</span>
                </CardTitle>
                <CardDescription>Daily wellness recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">💊 Medication Adherence</h4>
                    <p className="text-sm text-gray-600">
                      Set up reminders to never miss your medications. Consistent medication adherence improves treatment outcomes.
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">🏥 Regular Checkups</h4>
                    <p className="text-sm text-gray-600">
                      Schedule regular health checkups and keep your reports organized for better health tracking.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}