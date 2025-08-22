'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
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
import { Camera, FileText, Trash2, Eye, Scan } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, PrescriptionScan } from '@/types';

export default function PrescriptionScanner() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [scans, setScans] = useState<PrescriptionScan[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);
    loadScans(currentUser.id);
  }, [router]);

  const loadScans = (userId: string) => {
    const allScans = getFromStorage<PrescriptionScan[]>(STORAGE_KEYS.PRESCRIPTIONS) || [];
    const userScans = allScans.filter(s => s.userId === userId);
    setScans(userScans.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
    }
  };

  // Placeholder OCR function - in production, this would use a real OCR service
  const performOCR = async (file: File): Promise<string> => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
    
    // Return sample extracted text
    const sampleTexts = [
      `Dr. Sarah Johnson, MD
Phone: (555) 123-4567

PRESCRIPTION

Patient: John Doe
DOB: 01/15/1980
Date: ${new Date().toLocaleDateString()}

Rx:
1. Lisinopril 10mg - Take once daily in the morning
   Qty: 30 tablets, Refills: 2

2. Metformin 500mg - Take twice daily with meals
   Qty: 60 tablets, Refills: 1

3. Atorvastatin 20mg - Take once daily at bedtime
   Qty: 30 tablets, Refills: 2

Instructions:
- Take medications as prescribed
- Do not skip doses
- Contact doctor if side effects occur

Dr. Sarah Johnson
License #: MD123456`,

      `CENTRAL MEDICAL CLINIC
123 Health St, Medical City
Phone: (555) 987-6543

PRESCRIPTION FORM

Patient Name: Jane Smith
Address: 456 Wellness Ave
Phone: (555) 234-5678
Date: ${new Date().toLocaleDateString()}

Medications Prescribed:

1. Amoxicillin 500mg
   Take 3 times daily for 7 days
   Quantity: 21 capsules
   Refills: 0

2. Ibuprofen 400mg
   Take as needed for pain (max 3 times daily)
   Quantity: 20 tablets
   Refills: 1

Special Instructions:
- Take amoxicillin with food
- Complete full course of antibiotics
- Return if symptoms persist

Dr. Michael Brown, MD
DEA#: AB1234567`,

      `FAMILY HEALTHCARE CENTER
789 Care Blvd, Healthville

Patient: Robert Davis
DOB: 03/22/1975
Date: ${new Date().toLocaleDateString()}

PRESCRIPTION:

Medication: Losartan 25mg
Instructions: Take one tablet daily
Duration: 30 days
Refills: 3

Medication: Hydrochlorothiazide 25mg  
Instructions: Take one tablet daily with breakfast
Duration: 30 days
Refills: 3

Notes:
- Monitor blood pressure weekly
- Schedule follow-up in 3 months
- Maintain low sodium diet

Dr. Emily Wilson, MD
NPI: 1234567890`
    ];
    
    return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
  };

  const extractMedicines = (text: string): string[] => {
    const medicines: string[] = [];
    const lines = text.split('\n');
    
    // Common medicine patterns
    const medicinePatterns = [
      /(\w+)\s+\d+mg/gi,
      /Rx:\s*\n?\s*\d*\.?\s*([A-Za-z]+)/gi,
      /Medication:\s*([A-Za-z]+)/gi,
    ];
    
    medicinePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const medicine = match[1];
        if (medicine && medicine.length > 3 && !medicines.includes(medicine)) {
          medicines.push(medicine);
        }
      }
    });
    
    // If no medicines found, extract some common ones from the text
    if (medicines.length === 0) {
      const commonMedicines = ['Lisinopril', 'Metformin', 'Atorvastatin', 'Amoxicillin', 'Ibuprofen', 'Losartan', 'Hydrochlorothiazide'];
      const foundMedicines = commonMedicines.filter(med => text.includes(med));
      medicines.push(...foundMedicines);
    }
    
    return medicines.slice(0, 5); // Limit to 5 medicines
  };

  const handleScan = async () => {
    if (!user || !selectedFile) return;

    setIsProcessing(true);
    
    try {
      const extractedText = await performOCR(selectedFile);
      const medicines = extractMedicines(extractedText);

      const newScan: PrescriptionScan = {
        id: generateId(),
        fileName: selectedFile.name,
        uploadDate: new Date().toISOString(),
        extractedText,
        medicines,
        userId: user.id,
      };

      const allScans = getFromStorage<PrescriptionScan[]>(STORAGE_KEYS.PRESCRIPTIONS) || [];
      const updatedScans = [...allScans, newScan];
      setToStorage(STORAGE_KEYS.PRESCRIPTIONS, updatedScans);

      setScans(prev => [newScan, ...prev]);
      
      // Reset form
      setSelectedFile(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error('OCR processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (scanId: string) => {
    const allScans = getFromStorage<PrescriptionScan[]>(STORAGE_KEYS.PRESCRIPTIONS) || [];
    const updatedScans = allScans.filter(s => s.id !== scanId);
    setToStorage(STORAGE_KEYS.PRESCRIPTIONS, updatedScans);

    setScans(prev => prev.filter(s => s.id !== scanId));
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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Prescription Scanner</h1>
                <p className="text-gray-600">
                  Digitize your prescriptions with advanced OCR technology
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    <Camera className="h-4 w-4 mr-2" />
                    Scan Prescription
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Scan Prescription</DialogTitle>
                    <DialogDescription>
                      Upload an image of your prescription to extract medication information
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="prescription-file" className="block text-sm font-medium text-gray-700 mb-2">
                        Select Prescription Image *
                      </label>
                      <input
                        id="prescription-file"
                        type="file"
                        onChange={handleFileChange}
                        accept="image/*"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
                        required
                      />
                      {selectedFile && (
                        <p className="text-sm text-gray-600 mt-1">
                          Selected: {selectedFile.name}
                        </p>
                      )}
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Tips for better results:</h4>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>• Ensure good lighting and clear focus</li>
                        <li>• Keep the prescription flat and fully visible</li>
                        <li>• Use high resolution images (at least 2MP)</li>
                        <li>• Avoid shadows and reflections</li>
                      </ul>
                    </div>
                    
                    <Button 
                      onClick={handleScan} 
                      className="w-full" 
                      disabled={!selectedFile || isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Scan className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Scan className="h-4 w-4 mr-2" />
                          Scan Prescription
                        </>
                      )}
                    </Button>
                  </div>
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
                    <p className="text-sm font-medium text-gray-600">Total Scans</p>
                    <p className="text-2xl font-bold text-gray-900">{scans.length}</p>
                  </div>
                  <Camera className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Medicines Identified</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scans.reduce((total, scan) => total + scan.medicines.length, 0)}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-green-600 rounded-full"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">This Month</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scans.filter(s => {
                        const scanDate = new Date(s.uploadDate);
                        const now = new Date();
                        return scanDate.getMonth() === now.getMonth() && 
                               scanDate.getFullYear() === now.getFullYear();
                      }).length}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Scanned Prescriptions */}
          <div className="space-y-6">
            {scans.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <Camera className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No prescriptions scanned yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start digitizing your prescriptions by scanning your first prescription image
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    Scan Your First Prescription
                  </Button>
                </CardContent>
              </Card>
            ) : (
              scans.map((scan) => (
                <Card key={scan.id} className="border-0 shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <FileText className="h-5 w-5 text-purple-600" />
                          <span>{scan.fileName}</span>
                        </CardTitle>
                        <p className="text-sm text-gray-600">
                          Scanned on {new Date(scan.uploadDate).toLocaleDateString()} at {new Date(scan.uploadDate).toLocaleTimeString()}
                        </p>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(scan.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {/* Identified Medicines */}
                    {scan.medicines.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-medium text-gray-900 mb-3">Identified Medicines:</h4>
                        <div className="flex flex-wrap gap-2">
                          {scan.medicines.map((medicine, index) => (
                            <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                              {medicine}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Extracted Text */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Extracted Text:</h4>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
                          {scan.extractedText}
                        </pre>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* OCR Info Card */}
          <Card className="mt-8 border-0 shadow-md bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="text-purple-900">About OCR Technology</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-purple-900 mb-2">What it does</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Extracts text from prescription images</li>
                    <li>• Identifies medicine names and dosages</li>
                    <li>• Preserves prescription information digitally</li>
                    <li>• Makes prescriptions searchable and organized</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-purple-900 mb-2">Best Practices</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Always verify extracted information with original</li>
                    <li>• Consult healthcare providers for medical questions</li>
                    <li>• Keep original prescriptions as backup</li>
                    <li>• Use for organization and reference only</li>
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