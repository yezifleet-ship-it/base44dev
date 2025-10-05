import React, { useRef, useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Camera,
  Image,
  FileText,
  Smartphone
} from "lucide-react";

export default function MobileUpload({ onFileSelect }) {
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const [isMobile] = useState(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));

  const handlePhotoCapture = () => {
    photoInputRef.current?.click();
  };

  const handleVideoCapture = () => {
    videoInputRef.current?.click();
  };

  const handleDocumentSelect = () => {
    documentInputRef.current?.click();
  };

  if (!isMobile) return null;

  return (
    <Card className="border-blue-200 bg-blue-50 mb-6">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Smartphone className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-blue-900">Mobile Quick Actions</h3>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Button
            variant="outline"
            className="flex-col h-20 gap-2 border-blue-200"
            onClick={handlePhotoCapture}
          >
            <Camera className="w-5 h-5 text-blue-600" />
            <span className="text-xs">Take Photo</span>
          </Button>

          <Button
            variant="outline"
            className="flex-col h-20 gap-2 border-blue-200"
            onClick={handleVideoCapture}
          >
            <Image className="w-5 h-5 text-blue-600" />
            <span className="text-xs">Record Video</span>
          </Button>

          <Button
            variant="outline"
            className="flex-col h-20 gap-2 border-blue-200"
            onClick={handleDocumentSelect}
          >
            <FileText className="w-5 h-5 text-blue-600" />
            <span className="text-xs">Documents</span>
          </Button>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          onChange={onFileSelect}
          className="hidden"
        />

        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          capture="environment"
          multiple
          onChange={onFileSelect}
          className="hidden"
        />

        <input
          ref={documentInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx"
          multiple
          onChange={onFileSelect}
          className="hidden"
        />

        <p className="text-xs text-blue-600 mt-3 text-center">
          Optimized for mobile browsers
        </p>
      </CardContent>
    </Card>
  );
}