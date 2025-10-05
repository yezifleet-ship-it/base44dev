import React, { useState, useEffect } from "react";
import { StorageFile } from "@/api/entities";
import { User } from "@/api/entities";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Grid3X3, 
  List,
  Image,
  Video,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import FilePreview from "../components/dashboard/FilePreview";

export default function GalleryPage() {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      if (user) {
        const data = await StorageFile.filter({ created_by: user.email }, "-created_date");
        setFiles(data);
      }
    } catch (error) {
      console.error("Error loading files:", error);
    }
    setIsLoading(false);
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || 
      (filterType === "images" && file.file_type.startsWith('image/')) ||
      (filterType === "videos" && file.file_type.startsWith('video/')) ||
      (filterType === "documents" && !file.file_type.startsWith('image/') && !file.file_type.startsWith('video/'));
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Gallery</h1>
        <p className="text-slate-600">Browse and preview all your files</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-slate-200 focus:border-blue-500 rounded-xl"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={filterType === "all" ? "default" : "outline"}
            onClick={() => setFilterType("all")}
            size="sm"
          >
            All
          </Button>
          <Button
            variant={filterType === "images" ? "default" : "outline"}
            onClick={() => setFilterType("images")}
            size="sm"
          >
            <Image className="w-4 h-4 mr-2" />
            Images
          </Button>
          <Button
            variant={filterType === "videos" ? "default" : "outline"}
            onClick={() => setFilterType("videos")}
            size="sm"
          >
            <Video className="w-4 h-4 mr-2" />
            Videos
          </Button>
          <Button
            variant={filterType === "documents" ? "default" : "outline"}
            onClick={() => setFilterType("documents")}
            size="sm"
          >
            <FileText className="w-4 h-4 mr-2" />
            Documents
          </Button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <AnimatePresence>
          {filteredFiles.map((file, index) => (
            <motion.div
              key={file.id}
              
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.02 }}
              
              className="aspect-square bg-slate-100 rounded-xl overflow-hidden cursor-pointer group hover:shadow-lg transition-all duration-300"
              onClick={() => setSelectedFile(file)}
            >
              {file.file_type.startsWith('image/') ? (
                <img
                  src={file.file_url}
                  alt={file.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              ) : file.file_type.startsWith('video/') ? (
                <div className="relative w-full h-full bg-black">
                  <video
                    src={file.file_url}
                    className="w-full h-full object-cover"
                    muted
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                    <div className="w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[6px] border-l-slate-700 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full bg-slate-200 flex flex-col items-center justify-center text-slate-500">
                  <FileText className="w-8 h-8 mb-2" />
                  <span className="text-xs font-medium truncate px-2">{file.name}</span>
                </div>
              )}
              
              {/* File name overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-xs font-medium truncate">{file.name}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* File Preview Modal */}
      <FilePreview 
        file={selectedFile}
        isOpen={!!selectedFile}
        onClose={() => setSelectedFile(null)}
      />

      {filteredFiles.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Image className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No files found</h3>
          <p className="text-slate-500">Upload some files to see them here</p>
        </div>
      )}
    </div>
  );
}