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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { Upload, FileText, Trash2, Eye, Download, FolderOpen } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, HealthReport } from '@/types';

export default function HealthReports() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    category: '',
    notes: '',
  });

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);
    loadReports(currentUser.id);
  }, [router]);

  const loadReports = (userId: string) => {
    const allReports = getFromStorage<HealthReport[]>(STORAGE_KEYS.HEALTH_REPORTS) || [];
    const userReports = allReports.filter(r => r.userId === userId);
    setReports(userReports.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) return;

    // Convert file to base64 for storage (in production, you'd upload to a server)
    const reader = new FileReader();
    reader.onload = () => {
      const newReport: HealthReport = {
        id: generateId(),
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        uploadDate: new Date().toISOString(),
        category: formData.category || 'General',
        notes: formData.notes,
        fileData: reader.result as string,
        userId: user.id,
      };

      const allReports = getFromStorage<HealthReport[]>(STORAGE_KEYS.HEALTH_REPORTS) || [];
      const updatedReports = [...allReports, newReport];
      setToStorage(STORAGE_KEYS.HEALTH_REPORTS, updatedReports);

      setReports(prev => [newReport, ...prev]);
      
      // Reset form
      setSelectedFile(null);
      setFormData({
        category: '',
        notes: '',
      });
      
      setIsDialogOpen(false);
    };
    
    reader.readAsDataURL(selectedFile);
  };

  const handleDelete = (reportId: string) => {
    const allReports = getFromStorage<HealthReport[]>(STORAGE_KEYS.HEALTH_REPORTS) || [];
    const updatedReports = allReports.filter(r => r.id !== reportId);
    setToStorage(STORAGE_KEYS.HEALTH_REPORTS, updatedReports);

    setReports(prev => prev.filter(r => r.id !== reportId));
  };

  const handleView = (report: HealthReport) => {
    if (report.fileData) {
      const link = document.createElement('a');
      link.href = report.fileData;
      link.download = report.fileName;
      link.target = '_blank';
      link.click();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Blood Test': 'bg-red-100 text-red-800',
      'X-Ray': 'bg-blue-100 text-blue-800',
      'MRI': 'bg-purple-100 text-purple-800',
      'CT Scan': 'bg-green-100 text-green-800',
      'Prescription': 'bg-orange-100 text-orange-800',
      'General': 'bg-gray-100 text-gray-800',
    };
    return colors[category] || colors['General'];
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
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Health Reports</h1>
                <p className="text-gray-600">
                  Securely store and organize all your medical documents
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Report
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Upload Health Report</DialogTitle>
                    <DialogDescription>
                      Add a new health document to your secure medical records
                    </DialogDescription>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="file">Select File *</Label>
                      <Input
                        id="file"
                        type="file"
                        onChange={handleFileChange}
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        required
                      />
                      {selectedFile && (
                        <p className="text-sm text-gray-600 mt-1">
                          Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select onValueChange={(value) => setFormData({ ...formData, category: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select report category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Blood Test">Blood Test</SelectItem>
                          <SelectItem value="X-Ray">X-Ray</SelectItem>
                          <SelectItem value="MRI">MRI</SelectItem>
                          <SelectItem value="CT Scan">CT Scan</SelectItem>
                          <SelectItem value="Prescription">Prescription</SelectItem>
                          <SelectItem value="General">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Add any notes about this report"
                        rows={3}
                      />
                    </div>
                    
                    <Button type="submit" className="w-full" disabled={!selectedFile}>
                      Upload Report
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Blood Tests</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {reports.filter(r => r.category === 'Blood Test').length}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-red-600 rounded-full"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Imaging</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {reports.filter(r => ['X-Ray', 'MRI', 'CT Scan'].includes(r.category)).length}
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
                      {reports.filter(r => {
                        const reportDate = new Date(r.uploadDate);
                        const now = new Date();
                        return reportDate.getMonth() === now.getMonth() && 
                               reportDate.getFullYear() === now.getFullYear();
                      }).length}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-purple-600 rounded-full"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reports List */}
          <div className="space-y-4">
            {reports.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <FolderOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No reports uploaded yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start organizing your health documents by uploading your first medical report
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    Upload Your First Report
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map((report) => (
                  <Card key={report.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-2 truncate">{report.fileName}</h3>
                          <Badge className={getCategoryColor(report.category)}>
                            {report.category}
                          </Badge>
                        </div>
                        <div className="bg-blue-100 p-2 rounded-lg">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div>
                          <span className="font-medium">Uploaded:</span> {new Date(report.uploadDate).toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Type:</span> {report.fileType}
                        </div>
                        {report.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {report.notes}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(report)}
                          className="flex-1"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(report.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}