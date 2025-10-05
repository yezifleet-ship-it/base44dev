import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import StorageQuota from "../storage/StorageQuota";

export default function QuotaCheck({ user, storageUsed, filesToUpload, onQuotaUpdate }) {
  const totalSizeToUpload = filesToUpload.reduce((sum, file) => sum + file.size, 0);

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <StorageQuota user={user} onQuotaUpdate={onQuotaUpdate} />
      
      {filesToUpload.length > 0 && totalSizeToUpload > 0 && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertTriangle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Ready to upload:</strong> {filesToUpload.length} file{filesToUpload.length > 1 ? 's' : ''} 
            ({formatSize(totalSizeToUpload)})
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}