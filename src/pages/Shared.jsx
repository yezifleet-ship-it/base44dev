import React, { useState, useEffect } from "react";
import { StorageFile } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Share2, 
  Copy, 
  ExternalLink,
  Eye,
  Download,
  Search
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function SharedPage() {
  const [sharedFiles, setSharedFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadSharedFiles();
  }, []);

  const loadSharedFiles = async () => {
    setIsLoading(true);
    try {
      const allFiles = await StorageFile.list("-updated_date");
      const shared = allFiles.filter(file => file.is_shared);
      setSharedFiles(shared);
    } catch (error) {
      console.error("Error loading shared files:", error);
    }
    setIsLoading(false);
  };

  const copyShareLink = (file) => {
    const shareUrl = `${window.location.origin}/shared/${file.shared_token}`;
    navigator.clipboard.writeText(shareUrl);
    // Could show toast notification here
  };

  const filteredFiles = sharedFiles.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Shared Files</h1>
        <p className="text-slate-600">Manage your publicly shared files and links</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <Input
          placeholder="Search shared files..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 border-slate-200 focus:border-blue-500 rounded-xl"
        />
      </div>

      {/* Shared Files Grid */}
      <div className="grid gap-6">
        {filteredFiles.map((file) => (
          <Card key={file.id} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-slate-900 text-lg">{file.name}</h3>
                    <Badge className="bg-blue-100 text-blue-700">
                      <Share2 className="w-3 h-3 mr-1" />
                      Shared
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-slate-600 mb-4">
                    <span>{format(new Date(file.updated_date), 'MMM d, yyyy')}</span>
                    <span>•</span>
                    <span>{(file.file_size / 1024 / 1024).toFixed(1)} MB</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {file.download_count || 0} views
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-3 mb-4">
                    <p className="text-xs text-slate-500 mb-1">Share Link</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-sm bg-white px-3 py-2 rounded border truncate">
                        {`${window.location.origin}/shared/${file.shared_token || 'token'}`}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyShareLink(file)}
                        className="flex-shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(file.file_url, '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open File
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(file.file_url, '_blank')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                
                <Button variant="outline" size="sm">
                  Stop Sharing
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredFiles.length === 0 && !isLoading && (
        <Card className="border-slate-200">
          <CardContent className="text-center py-12">
            <Share2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-600 mb-2">
              {sharedFiles.length === 0 ? "No shared files" : "No files match your search"}
            </h3>
            <p className="text-slate-500">
              {sharedFiles.length === 0 
                ? "Share files from your dashboard to see them here" 
                : "Try adjusting your search terms"
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}