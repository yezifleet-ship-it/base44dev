import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  X, 
  Download, 
  Share2, 
  FileText,
  Play,
  Volume2
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function FilePreview({ file, isOpen, onClose }) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  if (!file) return null;

  const isImage = file.file_type?.startsWith('image/');
  const isVideo = file.file_type?.startsWith('video/');
  const isAudio = file.file_type?.startsWith('audio/');
  const isPDF = file.file_type === 'application/pdf';

  const handleDownload = () => {
    window.open(file.file_url, '_blank');
  };

  const renderPreview = () => {
    if (isImage) {
      return (
        <div className="max-h-96 overflow-hidden rounded-lg">
          <img
            src={file.file_url}
            alt={file.name}
            className="w-full h-auto object-contain"
            loading="lazy"
          />
        </div>
      );
    }

    if (isVideo) {
      return (
        <div className="max-h-96 overflow-hidden rounded-lg bg-black">
          <video
            controls
            className="w-full h-auto"
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          >
            <source src={file.file_url} type={file.file_type} />
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (isAudio) {
      return (
        <div className="bg-slate-100 rounded-lg p-8 text-center">
          <Volume2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <audio controls className="w-full max-w-md mx-auto">
            <source src={file.file_url} type={file.file_type} />
            Your browser does not support the audio tag.
          </audio>
        </div>
      );
    }

    if (isPDF) {
      return (
        <div className="bg-slate-100 rounded-lg p-8 text-center">
          <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">PDF Document</p>
          <Button onClick={handleDownload} variant="outline">
            Open PDF
          </Button>
        </div>
      );
    }

    return (
      <div className="bg-slate-100 rounded-lg p-8 text-center">
        <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <p className="text-slate-600">Preview not available for this file type</p>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="truncate pr-4">{file.name}</span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button variant="outline" size="icon" onClick={handleDownload}>
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          {renderPreview()}
        </div>

        <div className="mt-4 text-sm text-slate-500 space-y-1">
          <p><strong>Size:</strong> {(file.file_size / 1024 / 1024).toFixed(2)} MB</p>
          <p><strong>Type:</strong> {file.file_type}</p>
          <p><strong>Uploaded:</strong> {new Date(file.created_date).toLocaleString()}</p>
          {file.folder && <p><strong>Folder:</strong> {file.folder}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}