import React, { useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Upload,
  Cloud,
  FileText,
  Image,
  Video,
  Music
} from "lucide-react";

export default function UploadZone({ onFileSelect, dragActive }) {
  const fileInputRef = useRef(null);

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className={`border-2 border-dashed transition-all duration-300 ${
      dragActive 
        ? "border-blue-400 bg-blue-50" 
        : "border-slate-300 hover:border-slate-400"
    }`}>
      <CardContent className="p-12">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={onFileSelect}
          className="hidden"
        />
        
        <div className="text-center">
          <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            dragActive 
              ? "bg-blue-100 scale-110" 
              : "bg-slate-100"
          }`}>
            <Cloud className={`w-10 h-10 transition-colors duration-300 ${
              dragActive ? "text-blue-600" : "text-slate-400"
            }`} />
          </div>
          
          <h3 className="text-2xl font-bold text-slate-900 mb-2">
            {dragActive ? "Drop files here" : "Upload your files"}
          </h3>
          
          <p className="text-slate-600 mb-8 max-w-md mx-auto">
            Drag and drop your files here, or click the button below to browse and select files from your device.
          </p>

          <Button
            onClick={handleBrowseClick}
            className="bg-gradient-to-r from-blue-600 to-slate-700 hover:from-blue-700 hover:to-slate-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-6 text-lg"
          >
            <Upload className="w-5 h-5 mr-3" />
            Choose Files
          </Button>

          <div className="flex items-center justify-center gap-8 mt-8 text-slate-400">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <span className="text-sm">Documents</span>
            </div>
            <div className="flex items-center gap-2">
              <Image className="w-5 h-5" />
              <span className="text-sm">Images</span>
            </div>
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              <span className="text-sm">Videos</span>
            </div>
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              <span className="text-sm">Audio</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}