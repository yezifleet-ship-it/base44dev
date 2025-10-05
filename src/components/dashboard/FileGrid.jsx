
import React, { useState } from 'react';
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
import FilePreview from "./FilePreview";
import FileActions from "./FileActions"; // Added import

export default function FileGrid({ files, isLoading, onFileUpdate }) {
  const [previewFile, setPreviewFile] = useState(null);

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

  // Removed handleShare, handleDownload, handleDelete as they are now encapsulated in FileActions component.

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <AnimatePresence>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {files.map((file, index) => {
            const FileIcon = getFileIcon(file.file_type);
            
            return (
              <motion.div
                key={file.id}
                
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                
                className="group bg-slate-50 rounded-2xl p-4 hover:bg-white hover:shadow-lg transition-all duration-300 cursor-pointer border border-slate-100"
                onClick={() => setPreviewFile(file)}
              >
                <div className="relative">
                  {/* File Preview/Icon */}
                  <div className="aspect-square bg-white rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300">
                    {file.file_type.startsWith('image/') ? (
                      <img
                        src={file.file_url}
                        alt={file.name}
                        className="w-full h-full object-cover rounded-xl"
                        loading="lazy"
                      />
                    ) : file.file_type.startsWith('video/') ? (
                      <div className="relative w-full h-full">
                        <video
                          src={file.file_url}
                          className="w-full h-full object-cover rounded-xl"
                          muted
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-30 rounded-xl flex items-center justify-center">
                          <div className="w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                            <div className="w-0 h-0 border-l-[6px] border-l-slate-700 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <FileIcon className="w-12 h-12 text-slate-400" />
                    )}
                  </div>

                  {/* Action Menu */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FileActions
                      file={file}
                      onFileUpdate={onFileUpdate}
                      trigger={
                        <Button variant="outline" size="icon" className="h-8 w-8 bg-white/80 backdrop-blur-sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      }
                    />
                  </div>

                  {/* Shared Badge */}
                  {file.is_shared && (
                    <Badge className="absolute top-2 left-2 bg-blue-100 text-blue-700 text-xs">
                      Shared
                    </Badge>
                  )}
                </div>

                {/* File Info */}
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900 text-sm truncate group-hover:text-blue-600 transition-colors">
                    {file.name}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{formatSize(file.file_size)}</span>
                    <span>{format(new Date(file.updated_date), 'MMM d')}</span>
                  </div>
                  {file.folder && (
                    <Badge variant="outline" className="text-xs">
                      {file.folder}
                    </Badge>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      <FilePreview 
        file={previewFile}
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
      />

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
