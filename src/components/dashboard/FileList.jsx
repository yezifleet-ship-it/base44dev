import React from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive,
  MoreHorizontal,
  Share2,
  Download,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function FileList({ files, isLoading, onFileUpdate }) {
  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return Image;
    if (fileType.startsWith('video/')) return Video;
    if (fileType.startsWith('audio/')) return Music;
    if (fileType.includes('zip') || fileType.includes('rar')) return Archive;
    return FileText;
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleDownload = (file) => {
    window.open(file.file_url, '_blank');
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-8" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6">
      <AnimatePresence>
        <div className="space-y-2">
          {files.map((file, index) => {
            const FileIcon = getFileIcon(file.file_type);
            
            return (
              <motion.div
                key={file.id}
                
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.03 }}
                
                className="group flex items-center gap-4 p-4 hover:bg-slate-50 rounded-xl transition-all duration-200"
              >
                {/* File Icon/Preview */}
                <div className="flex-shrink-0">
                  {file.file_type.startsWith('image/') ? (
                    <img
                      src={file.file_url}
                      alt={file.name}
                      className="w-10 h-10 object-cover rounded-lg"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <FileIcon className="w-5 h-5 text-slate-500" />
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                    {file.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-slate-500">{formatSize(file.file_size)}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-sm text-slate-500">
                      {format(new Date(file.updated_date), 'MMM d, yyyy')}
                    </span>
                    {file.folder && (
                      <>
                        <span className="text-slate-300">•</span>
                        <Badge variant="outline" className="text-xs">
                          {file.folder}
                        </Badge>
                      </>
                    )}
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex items-center gap-2">
                  {file.is_shared && (
                    <Badge className="bg-blue-100 text-blue-700 text-xs">
                      <Share2 className="w-3 h-3 mr-1" />
                      Shared
                    </Badge>
                  )}
                  {file.download_count > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {file.download_count} downloads
                    </Badge>
                  )}
                </div>

                {/* Action Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleDownload(file)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Share2 className="w-4 h-4 mr-2" />
                      {file.is_shared ? 'Unshare' : 'Share'}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      {files.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No files found</h3>
          <p className="text-slate-500">Upload some files to get started</p>
        </div>
      )}
    </div>
  );
}