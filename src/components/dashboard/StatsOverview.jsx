import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { 
  FileText, 
  HardDrive, 
  Share2, 
  Download,
  TrendingUp
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatsOverview({ files, isLoading }) {
  const totalSize = files.reduce((sum, file) => sum + (file.file_size || 0), 0);
  const sharedFiles = files.filter(file => file.is_shared).length;
  const totalDownloads = files.reduce((sum, file) => sum + (file.download_count || 0), 0);

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const stats = [
    {
      title: "Total Files",
      value: files.length,
      icon: FileText,
      color: "blue",
      trend: "+12% this month"
    },
    {
      title: "Storage Used",
      value: formatSize(totalSize),
      icon: HardDrive,
      color: "emerald",
      trend: "2.1 GB available"
    },
    {
      title: "Shared Files",
      value: sharedFiles,
      icon: Share2,
      color: "violet",
      trend: `${Math.round((sharedFiles/files.length) * 100) || 0}% of total`
    },
    {
      title: "Downloads",
      value: totalDownloads,
      icon: Download,
      color: "orange",
      trend: "+5 this week"
    }
  ];

  const colorClasses = {
    blue: "bg-blue-500",
    emerald: "bg-emerald-500",
    violet: "bg-violet-500",
    orange: "bg-orange-500"
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <Card key={stat.title} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300">
          <CardContent className="p-6">
            {isLoading ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-8 rounded-xl" />
                </div>
                <Skeleton className="h-8 w-16" />
                <div className="flex items-center gap-1">
                  <Skeleton className="h-3 w-3" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                  <div className={`p-2 rounded-xl ${colorClasses[stat.color]} bg-opacity-10`}>
                    <stat.icon className={`w-5 h-5 ${colorClasses[stat.color].replace('bg-', 'text-')}`} />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <TrendingUp className="w-3 h-3" />
                    {stat.trend}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}