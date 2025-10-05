
import React from 'react';
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  Image, 
  Video, 
  Music, 
  X,
  Upload,
  CheckCircle,
  Loader2,
} from "lucide-react";

export default function UploadProgress({ 
  files, 
  progress, 
  uploading, 
  onRemoveFile, 
  onUpload,
  isDataLoading
}) {
  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) return Image;
    if (file.type.startsWith('video/')) return Video;
    if (file.type.startsWith('audio/')) return Music;
    return FileText;
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Files to Upload ({files.length})</span>
          {!uploading && (
            <Button
              onClick={onUpload}
              disabled={isDataLoading}
              className="bg-gradient-to-r from-blue-600 to-slate-700 hover:from-blue-700 hover:to-slate-800"
            >
              {isDataLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload All
                </>
              )}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {files.map((file, index) => {
            const FileIcon = getFileIcon(file);
            const fileProgress = progress[index] || 0;
            const isComplete = fileProgress === 100;
            
            return (
              <motion.div
                key={index}
                
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                
                className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl"
              >
                <div className={`p-2 rounded-lg ${
                  isComplete ? 'bg-green-100' : 'bg-white'
                }`}>
                  {isComplete ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <FileIcon className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-slate-900 truncate">{file.name}</p>
                    <span className="text-sm text-slate-500">{formatSize(file.size)}</span>
                  </div>
                  
                  {uploading && (
                    <div className="space-y-1">
                      <Progress value={fileProgress} className="h-1.5" />
                      <p className="text-xs text-slate-500">
                        {isComplete ? 'Upload complete' : `${fileProgress}%`}
                      </p>
                    </div>
                  )}
                </div>
                
                {!uploading && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemoveFile(index)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
