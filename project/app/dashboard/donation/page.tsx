'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { Plus, Heart, Phone, Trash2, UserPlus, Search, Droplets } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, BloodDonor } from '@/types';

export default function BloodDonation() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [donors, setDonors] = useState<BloodDonor[]>([]);
  const [allDonors, setAllDonors] = useState<BloodDonor[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchBloodGroup, setSearchBloodGroup] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    bloodGroup: '',
    phone: '',
    email: '',
    age: '',
    lastDonation: '',
  });

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);
    loadDonors();
  }, [router]);

  const loadDonors = () => {
    const allDonorData = getFromStorage<BloodDonor[]>(STORAGE_KEYS.BLOOD_DONORS) || [];
    setAllDonors(allDonorData);
    setDonors(allDonorData.filter(d => d.isAvailable));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.name || !formData.bloodGroup || !formData.phone) return;

    const newDonor: BloodDonor = {
      id: generateId(),
      name: formData.name,
      bloodGroup: formData.bloodGroup,
      phone: formData.phone,
      email: formData.email,
      age: parseInt(formData.age) || 0,
      lastDonation: formData.lastDonation,
      isAvailable: true,
      userId: user.id,
    };

    const updatedDonors = [...allDonors, newDonor];
    setToStorage(STORAGE_KEYS.BLOOD_DONORS, updatedDonors);

    loadDonors();
    
    // Reset form
    setFormData({
      name: '',
      bloodGroup: '',
      phone: '',
      email: '',
      age: '',
      lastDonation: '',
    });
    
    setIsDialogOpen(false);
  };

  const handleDelete = (donorId: string) => {
    const updatedDonors = allDonors.filter(d => d.id !== donorId);
    setToStorage(STORAGE_KEYS.BLOOD_DONORS, updatedDonors);
    loadDonors();
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const filterDonors = (bloodGroup: string) => {
    if (!bloodGroup) {
      setDonors(allDonors.filter(d => d.isAvailable));
    } else {
      setDonors(allDonors.filter(d => d.isAvailable && d.bloodGroup === bloodGroup));
    }
    setSearchBloodGroup(bloodGroup);
  };

  const toggleAvailability = (donorId: string) => {
    const updatedDonors = allDonors.map(d => 
      d.id === donorId ? { ...d, isAvailable: !d.isAvailable } : d
    );
    setToStorage(STORAGE_KEYS.BLOOD_DONORS, updatedDonors);
    loadDonors();
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const getBloodGroupColor = (bloodGroup: string) => {
    const colors: Record<string, string> = {
      'A+': 'bg-red-100 text-red-800',
      'A-': 'bg-red-200 text-red-900',
      'B+': 'bg-blue-100 text-blue-800',
      'B-': 'bg-blue-200 text-blue-900',
      'AB+': 'bg-purple-100 text-purple-800',
      'AB-': 'bg-purple-200 text-purple-900',
      'O+': 'bg-green-100 text-green-800',
      'O-': 'bg-green-200 text-green-900',
    };
    return colors[bloodGroup] || 'bg-gray-100 text-gray-800';
  };

  const canDonateTo = (donorGroup: string, recipientGroup: string) => {
    const compatibility: Record<string, string[]> = {
      'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      'O+': ['O+', 'A+', 'B+', 'AB+'],
      'A-': ['A-', 'A+', 'AB-', 'AB+'],
      'A+': ['A+', 'AB+'],
      'B-': ['B-', 'B+', 'AB-', 'AB+'],
      'B+': ['B+', 'AB+'],
      'AB-': ['AB-', 'AB+'],
      'AB+': ['AB+'],
    };
    return compatibility[donorGroup]?.includes(recipientGroup) || false;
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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Blood Donation</h1>
                <p className="text-gray-600">
                  Connect with blood donors and recipients in your community
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Register as Donor
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Register as Blood Donor</DialogTitle>
                    <DialogDescription>
                      Join our community of life-saving blood donors
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="bloodGroup">Blood Group *</Label>
                      <Select onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                        <SelectContent>
                          {bloodGroups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {group}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                      <Label htmlFor="email">Email (Optional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter email address"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="age">Age *</Label>
                      <Input
                        id="age"
                        type="number"
                        min="18"
                        max="65"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        placeholder="Enter your age"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="lastDonation">Last Donation Date (Optional)</Label>
                      <Input
                        id="lastDonation"
                        type="date"
                        value={formData.lastDonation}
                        onChange={(e) => setFormData({ ...formData, lastDonation: e.target.value })}
                      />
                    </div>
                    
                    <Button type="submit" className="w-full">
                      Register as Donor
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Blood Donation Info Card */}
          <Card className="mb-8 border-0 shadow-md bg-gradient-to-r from-red-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-red-100 p-3 rounded-full">
                  <Heart className="h-8 w-8 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900">Save Lives Through Blood Donation</h3>
                  <p className="text-red-700">
                    Every donation can save up to 3 lives. Join our community of heroes and make a difference.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{allDonors.filter(d => d.isAvailable).length}</div>
                  <div className="text-sm text-red-600">Active Donors</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Donors</p>
                    <p className="text-2xl font-bold text-gray-900">{allDonors.length}</p>
                  </div>
                  <UserPlus className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Available Donors</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {allDonors.filter(d => d.isAvailable).length}
                    </p>
                  </div>
                  <div className="bg-green-100 p-2 rounded-full">
                    <Heart className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Universal Donors (O-)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {allDonors.filter(d => d.bloodGroup === 'O-' && d.isAvailable).length}
                    </p>
                  </div>
                  <div className="bg-red-100 p-2 rounded-full">
                    <Droplets className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Your Registrations</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {allDonors.filter(d => d.userId === user?.id).length}
                    </p>
                  </div>
                  <div className="bg-purple-100 p-2 rounded-full">
                    <UserPlus className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Blood Group Filter */}
          <Card className="mb-8 border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="h-5 w-5 text-blue-600" />
                <span>Find Donors by Blood Group</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={searchBloodGroup === '' ? "default" : "outline"}
                  onClick={() => filterDonors('')}
                  size="sm"
                >
                  All Groups
                </Button>
                {bloodGroups.map((group) => (
                  <Button
                    key={group}
                    variant={searchBloodGroup === group ? "default" : "outline"}
                    onClick={() => filterDonors(group)}
                    size="sm"
                    className="relative"
                  >
                    {group}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {allDonors.filter(d => d.bloodGroup === group && d.isAvailable).length}
                    </Badge>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Donors List */}
          <div className="space-y-4">
            {donors.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {searchBloodGroup ? `No ${searchBloodGroup} donors available` : 'No donors registered yet'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchBloodGroup 
                      ? `Try searching for other blood groups or register as a ${searchBloodGroup} donor.`
                      : 'Be the first to register as a blood donor and help save lives in your community.'
                    }
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    Register as Donor
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {donors.map((donor) => (
                  <Card key={donor.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{donor.name}</h3>
                          <Badge className={`${getBloodGroupColor(donor.bloodGroup)} mt-2`}>
                            {donor.bloodGroup}
                          </Badge>
                        </div>
                        <div className="bg-red-100 p-2 rounded-full">
                          <Heart className="h-5 w-5 text-red-600" />
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div>
                          <span className="font-medium">Age:</span> {donor.age} years
                        </div>
                        <div>
                          <span className="font-medium">Phone:</span> {donor.phone}
                        </div>
                        {donor.email && (
                          <div>
                            <span className="font-medium">Email:</span> {donor.email}
                          </div>
                        )}
                        {donor.lastDonation && (
                          <div>
                            <span className="font-medium">Last Donation:</span> {new Date(donor.lastDonation).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleCall(donor.phone)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call
                        </Button>
                        
                        {donor.userId === user?.id && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleAvailability(donor.id)}
                              className={donor.isAvailable ? "text-orange-600" : "text-green-600"}
                            >
                              {donor.isAvailable ? 'Set Unavailable' : 'Set Available'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(donor.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Blood Compatibility Info */}
          <Card className="mt-8 border-0 shadow-md bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="text-blue-900">Blood Compatibility Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-blue-900 mb-3">Universal Donors & Recipients</h4>
                  <div className="space-y-2 text-sm text-blue-800">
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-red-200 text-red-900">O-</Badge>
                      <span>Universal donor - can donate to all blood groups</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-purple-200 text-purple-900">AB+</Badge>
                      <span>Universal recipient - can receive from all groups</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-3">Donation Requirements</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Age: 18-65 years</li>
                    <li>• Weight: Minimum 50kg</li>
                    <li>• Good health condition</li>
                    <li>• Wait 3 months between donations</li>
                    <li>• Avoid alcohol 24 hours before donation</li>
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