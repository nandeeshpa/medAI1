'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { Plus, Clock, Trash2, Bell, Calendar as CalendarIcon } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, MedicineReminder } from '@/types';

export default function MedicineReminders() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [reminders, setReminders] = useState<MedicineReminder[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    time: '',
    startDate: '',
    endDate: '',
    notes: '',
  });

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);
    loadReminders(currentUser.id);
  }, [router]);

  const loadReminders = (userId: string) => {
    const allReminders = getFromStorage<MedicineReminder[]>(STORAGE_KEYS.REMINDERS) || [];
    const userReminders = allReminders.filter(r => r.userId === userId);
    setReminders(userReminders);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.medicineName || !formData.time || !formData.startDate) return;

    const newReminder: MedicineReminder = {
      id: generateId(),
      medicineName: formData.medicineName,
      dosage: formData.dosage,
      frequency: formData.frequency,
      time: formData.time,
      startDate: formData.startDate,
      endDate: formData.endDate,
      notes: formData.notes,
      isActive: true,
      userId: user.id,
    };

    const allReminders = getFromStorage<MedicineReminder[]>(STORAGE_KEYS.REMINDERS) || [];
    const updatedReminders = [...allReminders, newReminder];
    setToStorage(STORAGE_KEYS.REMINDERS, updatedReminders);

    setReminders(prev => [...prev, newReminder]);
    
    // Reset form
    setFormData({
      medicineName: '',
      dosage: '',
      frequency: '',
      time: '',
      startDate: '',
      endDate: '',
      notes: '',
    });
    
    setIsDialogOpen(false);
  };

  const handleDelete = (reminderId: string) => {
    const allReminders = getFromStorage<MedicineReminder[]>(STORAGE_KEYS.REMINDERS) || [];
    const updatedReminders = allReminders.filter(r => r.id !== reminderId);
    setToStorage(STORAGE_KEYS.REMINDERS, updatedReminders);

    setReminders(prev => prev.filter(r => r.id !== reminderId));
  };

  const toggleReminder = (reminderId: string) => {
    const allReminders = getFromStorage<MedicineReminder[]>(STORAGE_KEYS.REMINDERS) || [];
    const updatedReminders = allReminders.map(r => 
      r.id === reminderId ? { ...r, isActive: !r.isActive } : r
    );
    setToStorage(STORAGE_KEYS.REMINDERS, updatedReminders);

    setReminders(prev => prev.map(r => 
      r.id === reminderId ? { ...r, isActive: !r.isActive } : r
    ));
  };

  const formatTime = (time: string) => {
    return new Date(`1970-01-01T${time}`).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isUpcoming = (reminder: MedicineReminder) => {
    const now = new Date();
    const reminderDate = new Date(reminder.startDate);
    const reminderTime = reminder.time;
    
    const [hours, minutes] = reminderTime.split(':');
    const reminderDateTime = new Date(reminderDate);
    reminderDateTime.setHours(parseInt(hours), parseInt(minutes));

    return reminderDateTime > now && reminder.isActive;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1 p-8">
          <div className="mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Medicine Reminders</h1>
                <p className="text-gray-600">
                  Never miss a dose with your personalized medication schedule
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Reminder
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add Medicine Reminder</DialogTitle>
                    <DialogDescription>
                      Set up a new medication reminder to stay on track with your treatment
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="medicineName">Medicine Name *</Label>
                      <Input
                        id="medicineName"
                        value={formData.medicineName}
                        onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
                        placeholder="Enter medicine name"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="dosage">Dosage</Label>
                      <Input
                        id="dosage"
                        value={formData.dosage}
                        onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                        placeholder="e.g., 500mg, 2 tablets"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="frequency">Frequency</Label>
                      <Input
                        id="frequency"
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                        placeholder="e.g., Once daily, Twice daily"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="time">Time *</Label>
                        <Input
                          id="time"
                          type="time"
                          value={formData.time}
                          onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="startDate">Start Date *</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="endDate">End Date (Optional)</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Special instructions or notes"
                        rows={3}
                      />
                    </div>
                    
                    <Button type="submit" className="w-full">
                      Add Reminder
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reminders</p>
                    <p className="text-2xl font-bold text-gray-900">{reminders.length}</p>
                  </div>
                  <Bell className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Reminders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {reminders.filter(r => r.isActive).length}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Upcoming Today</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {reminders.filter(isUpcoming).length}
                    </p>
                  </div>
                  <CalendarIcon className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reminders List */}
          <div className="space-y-4">
            {reminders.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No reminders yet</h3>
                  <p className="text-gray-600 mb-6">
                    Add your first medicine reminder to start staying on top of your medication schedule
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    Add Your First Reminder
                  </Button>
                </CardContent>
              </Card>
            ) : (
              reminders.map((reminder) => (
                <Card key={reminder.id} className="border-0 shadow-md">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {reminder.medicineName}
                          </h3>
                          <Badge variant={reminder.isActive ? "default" : "secondary"}>
                            {reminder.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {isUpcoming(reminder) && (
                            <Badge variant="outline" className="border-orange-500 text-orange-600">
                              Upcoming
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
                          {reminder.dosage && (
                            <div>
                              <span className="font-medium">Dosage:</span> {reminder.dosage}
                            </div>
                          )}
                          {reminder.frequency && (
                            <div>
                              <span className="font-medium">Frequency:</span> {reminder.frequency}
                            </div>
                          )}
                          <div>
                            <span className="font-medium">Time:</span> {formatTime(reminder.time)}
                          </div>
                          <div>
                            <span className="font-medium">Start Date:</span> {new Date(reminder.startDate).toLocaleDateString()}
                          </div>
                        </div>
                        
                        {reminder.notes && (
                          <div className="mt-3 text-sm text-gray-600">
                            <span className="font-medium">Notes:</span> {reminder.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2 ml-6">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleReminder(reminder.id)}
                        >
                          {reminder.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(reminder.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}