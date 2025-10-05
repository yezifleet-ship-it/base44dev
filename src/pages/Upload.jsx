import React, { useState, useCallback, useEffect, useRef } from "react";
import { StorageFile } from "@/api/entities";
import { User } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Upload,
  ArrowLeft,
  Cloud,
  Folder,
  Tag,
  AlertCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";

import UploadZone from "../components/upload/UploadZone";
import UploadProgress from "../components/upload/UploadProgress";
import UploadSuccess from "../components/upload/UploadSuccess";
import QuotaCheck from "../components/upload/QuotaCheck";
import MobileUpload from "../components/upload/MobileUpload";

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [currentFolder, setCurrentFolder] = useState("");
  const [currentTags, setCurrentTags] = useState("");
  const [user, setUser] = useState(null);
  const [quotaInfo, setQuotaInfo] = useState({ storageUsed: 0, storageQuota: 0 });
  const [error, setError] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      setIsDataLoading(true);
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (err) {
        console.error("Error loading user data:", err);
        setError("Failed to load user data. Please try again.");
      }
      setIsDataLoading(false);
    };
    init();
  }, []);

  const handleQuotaUpdate = (newQuotaInfo) => {
    setQuotaInfo(newQuotaInfo);
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles(prev => [...prev, ...droppedFiles]);
    setError(null);
  }, []);

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
    setError(null);
  };

  const removeFile = (indexToRemove) => {
    setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    setError(null);
  };

  const uploadFiles = async () => {
    if (files.length === 0 || !user) {
        setError("No files to upload or user data not available.");
        return;
    }

    setError(null);

    // Check quota using the updated quota info
    const totalSizeToUpload = files.reduce((sum, file) => sum + file.size, 0);
    if (quotaInfo.storageQuota === 0) {
        setError("Storage quota information is still loading. Please wait a moment and try again.");
        return;
    }
    
    if (quotaInfo.storageUsed + totalSizeToUpload > quotaInfo.storageQuota) {
        setError("Upload would exceed your storage quota. Please upgrade your plan or remove some files.");
        return;
    }

    setUploading(true);
    setUploadProgress(Array(files.length).fill(0));
    const newUploadedFiles = [];
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Simulate progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            const newProgress = [...prev];
            newProgress[i] = Math.min(95, (newProgress[i] || 0) + 10);
            return newProgress;
          });
        }, 200);

        try {
          const { file_url } = await UploadFile({ file });
          
          const fileData = {
            name: file.name,
            file_url,
            file_type: file.type,
            file_size: file.size,
            folder: currentFolder,
            tags: currentTags ? currentTags.split(',').map(tag => tag.trim()) : [],
            is_shared: false,
            download_count: 0,
            last_accessed: new Date().toISOString(),
            created_by: user.email
          };

          const savedFile = await StorageFile.create(fileData);
          newUploadedFiles.push(savedFile);

          clearInterval(progressInterval);
          setUploadProgress(prev => {
            const newProgress = [...prev];
            newProgress[i] = 100;
            return newProgress;
          });

          // Update quota info immediately
          setQuotaInfo(prev => ({
            ...prev,
            storageUsed: prev.storageUsed + file.size
          }));

        } catch (error) {
          clearInterval(progressInterval);
          console.error(`Error uploading ${file.name}:`, error);
          setError(`Failed to upload ${file.name}. Please try again.`);
        }
      }

      setUploadedFiles(newUploadedFiles);
      setFiles([]);
      
    } catch (error) {
      console.error("Overall upload error:", error);
      setError("An unexpected error occurred during the upload process.");
    }
    
    setUploading(false);
  };

  const resetUpload = () => {
    setFiles([]);
    setUploadedFiles([]);
    setUploadProgress([]);
    setCurrentFolder("");
    setCurrentTags("");
    setError(null);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="rounded-xl border-slate-200"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Upload Files</h1>
          <p className="text-slate-600 mt-1">Add files to your cloud storage</p>
        </div>
      </div>

      {uploadedFiles.length > 0 ? (
        <UploadSuccess files={uploadedFiles} onReset={resetUpload} />
      ) : (
        <div className="space-y-8">
          {/* Mobile Upload Actions */}
          <MobileUpload onFileSelect={handleFileInput} />

          {/* Quota Check */}
          <QuotaCheck 
            user={user} 
            storageUsed={quotaInfo.storageUsed} 
            filesToUpload={files}
            onQuotaUpdate={handleQuotaUpdate}
          />

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Upload Configuration */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Folder className="w-5 h-5" />
                Upload Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="folder" className="text-slate-700">Folder (optional)</Label>
                <Input
                  id="folder"
                  placeholder="e.g. Documents, Photos"
                  value={currentFolder}
                  onChange={(e) => setCurrentFolder(e.target.value)}
                  className="mt-1 border-slate-200 focus:border-blue-500 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="tags" className="text-slate-700">Tags (optional, comma-separated)</Label>
                <Input
                  id="tags"
                  placeholder="e.g. work, important, project"
                  value={currentTags}
                  onChange={(e) => setCurrentTags(e.target.value)}
                  className="mt-1 border-slate-200 focus:border-blue-500 rounded-xl"
                />
              </div>
            </CardContent>
          </Card>

          {/* Upload Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <UploadZone 
              onFileSelect={handleFileInput}
              dragActive={dragActive}
            />
          </div>

          {/* Files List and Progress */}
          {files.length > 0 && (
            <UploadProgress 
              files={files}
              progress={uploadProgress}
              uploading={uploading}
              onRemoveFile={removeFile}
              onUpload={uploadFiles}
              isDataLoading={isDataLoading || quotaInfo.storageQuota === 0}
            />
          )}
        </div>
      )}
    </div>
  );
}