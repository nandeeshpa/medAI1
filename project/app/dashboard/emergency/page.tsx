'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { Plus, Phone, Trash2, UserPlus, AlertTriangle } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, EmergencyContact } from '@/types';

export default function EmergencyHelp() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    relationship: '',
  });

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);
    loadContacts(currentUser.id);
  }, [router]);

  const loadContacts = (userId: string) => {
    const allContacts = getFromStorage<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS) || [];
    const userContacts = allContacts.filter(c => c.userId === userId);
    setContacts(userContacts);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.name || !formData.phone) return;

    const newContact: EmergencyContact = {
      id: generateId(),
      name: formData.name,
      phone: formData.phone,
      relationship: formData.relationship,
      userId: user.id,
    };

    const allContacts = getFromStorage<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS) || [];
    const updatedContacts = [...allContacts, newContact];
    setToStorage(STORAGE_KEYS.EMERGENCY_CONTACTS, updatedContacts);

    setContacts(prev => [...prev, newContact]);
    
    // Reset form
    setFormData({
      name: '',
      phone: '',
      relationship: '',
    });
    
    setIsDialogOpen(false);
  };

  const handleDelete = (contactId: string) => {
    const allContacts = getFromStorage<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS) || [];
    const updatedContacts = allContacts.filter(c => c.id !== contactId);
    setToStorage(STORAGE_KEYS.EMERGENCY_CONTACTS, updatedContacts);

    setContacts(prev => prev.filter(c => c.id !== contactId));
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const emergencyNumbers = [
    { name: 'Emergency Services', number: '911', description: 'Police, Fire, Medical Emergency' },
    { name: 'Poison Control', number: '1-800-222-1222', description: 'Poisoning emergencies' },
    { name: 'National Suicide Prevention', number: '988', description: 'Mental health crisis support' },
    { name: 'Crisis Text Line', number: 'Text HOME to 741741', description: 'Text-based crisis support' },
  ];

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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Emergency Help</h1>
                <p className="text-gray-600">
                  Quick access to emergency contacts and essential numbers
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Emergency Contact
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add Emergency Contact</DialogTitle>
                    <DialogDescription>
                      Add a trusted person who can be contacted in case of emergency
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter contact's full name"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="relationship">Relationship</Label>
                      <Select onValueChange={(value) => setFormData({ ...formData, relationship: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="spouse">Spouse</SelectItem>
                          <SelectItem value="parent">Parent</SelectItem>
                          <SelectItem value="child">Child</SelectItem>
                          <SelectItem value="sibling">Sibling</SelectItem>
                          <SelectItem value="friend">Friend</SelectItem>
                          <SelectItem value="doctor">Doctor</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Button type="submit" className="w-full">
                      Add Contact
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Emergency Alert */}
          <Card className="border-red-200 bg-red-50 mb-8">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                <div>
                  <h3 className="font-semibold text-red-900">Emergency Notice</h3>
                  <p className="text-red-700">
                    In case of a medical emergency, call 911 immediately. Use these contacts for support or non-emergency situations.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Personal Emergency Contacts */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Emergency Contacts</h2>
              
              <div className="space-y-4">
                {contacts.length === 0 ? (
                  <Card className="border-0 shadow-md">
                    <CardContent className="p-8 text-center">
                      <UserPlus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No emergency contacts yet</h3>
                      <p className="text-gray-600 mb-4">
                        Add trusted contacts who can be reached in case of emergency
                      </p>
                      <Button onClick={() => setIsDialogOpen(true)}>
                        Add Emergency Contact
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  contacts.map((contact) => (
                    <Card key={contact.id} className="border-0 shadow-md">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">{contact.name}</h3>
                            <p className="text-gray-600">{contact.phone}</p>
                            {contact.relationship && (
                              <p className="text-sm text-gray-500 capitalize">{contact.relationship}</p>
                            )}
                          </div>
                          
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => handleCall(contact.phone)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Phone className="h-4 w-4 mr-2" />
                              Call
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(contact.id)}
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

            {/* Official Emergency Numbers */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Emergency Numbers</h2>
              
              <div className="space-y-4">
                {emergencyNumbers.map((emergency, index) => (
                  <Card key={index} className="border-0 shadow-md">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{emergency.name}</h3>
                          <p className="text-gray-600 font-mono">{emergency.number}</p>
                          <p className="text-sm text-gray-500">{emergency.description}</p>
                        </div>
                        
                        {emergency.number.includes('Text') ? (
                          <Button variant="outline" className="text-blue-600 border-blue-600">
                            Text
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleCall(emergency.number)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            <Phone className="h-4 w-4 mr-2" />
                            Call
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Health Tips Card */}
          <Card className="mt-8 border-0 shadow-md bg-gradient-to-r from-blue-50 to-teal-50">
            <CardHeader>
              <CardTitle className="text-blue-900">Emergency Preparedness Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">Be Prepared</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Keep emergency contacts easily accessible</li>
                    <li>• Know your medical conditions and allergies</li>
                    <li>• Keep a list of current medications</li>
                    <li>• Have important documents ready</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">In an Emergency</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Stay calm and assess the situation</li>
                    <li>• Call 911 for life-threatening emergencies</li>
                    <li>• Provide clear location information</li>
                    <li>• Follow dispatcher instructions</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}