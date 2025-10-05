import React, { useState, useEffect } from "react";
import { StorageFile } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart3, 
  TrendingUp, 
  FileText, 
  HardDrive,
  Download,
  Share2
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AnalyticsPage() {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const data = await StorageFile.list("-created_date");
      setFiles(data);
    } catch (error) {
      console.error("Error loading files:", error);
    }
    setIsLoading(false);
  };

  const getFileTypeData = () => {
    const typeMap = {};
    files.forEach(file => {
      const type = file.file_type.split('/')[0] || 'other';
      const displayType = type === 'application' ? 'document' : type;
      typeMap[displayType] = (typeMap[displayType] || 0) + 1;
    });

    return Object.entries(typeMap).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: count
    }));
  };

  const getStorageByMonth = () => {
    const monthMap = {};
    files.forEach(file => {
      const month = new Date(file.created_date).toLocaleDateString('en', { month: 'short', year: 'numeric' });
      monthMap[month] = (monthMap[month] || 0) + (file.file_size || 0);
    });

    return Object.entries(monthMap).map(([month, size]) => ({
      month,
      storage: (size / 1024 / 1024).toFixed(2) // Convert to MB
    }));
  };

  const totalSize = files.reduce((sum, file) => sum + (file.file_size || 0), 0);
  const sharedFiles = files.filter(file => file.is_shared).length;
  const totalDownloads = files.reduce((sum, file) => sum + (file.download_count || 0), 0);
  const avgFileSize = files.length > 0 ? totalSize / files.length : 0;

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Analytics</h1>
        <p className="text-slate-600">Insights into your cloud storage usage and trends</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Files</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{files.length}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                  <TrendingUp className="w-3 h-3" />
                  +12% this month
                </div>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Storage Used</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {(totalSize / 1024 / 1024).toFixed(1)} MB
                </p>
                <div className="flex items-center gap-1 mt-2 text-xs text-emerald-600">
                  <TrendingUp className="w-3 h-3" />
                  21% of 10 GB
                </div>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <HardDrive className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Downloads</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{totalDownloads}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-orange-600">
                  <TrendingUp className="w-3 h-3" />
                  +5 this week
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-xl">
                <Download className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Shared Files</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{sharedFiles}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-violet-600">
                  <TrendingUp className="w-3 h-3" />
                  {Math.round((sharedFiles/files.length) * 100) || 0}% of total
                </div>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <Share2 className="w-6 h-6 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Storage Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getStorageByMonth()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="storage" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              File Types
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getFileTypeData()}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getFileTypeData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 mt-4">
              {getFileTypeData().map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm text-slate-600">{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}