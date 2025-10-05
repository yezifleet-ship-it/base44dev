import React from 'react';
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Share2, 
  Trash2, 
  Copy,
  ExternalLink
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StorageFile } from "@/api/entities";

export default function FileActions({ file, onFileUpdate, trigger }) {
  const handleDownload = () => {
    // Create a secure download link
    const link = document.createElement('a');
    link.href = file.file_url;
    link.download = file.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    try {
      // Toggle share status
      const shareToken = file.is_shared ? null : generateShareToken();
      await StorageFile.update(file.id, {
        is_shared: !file.is_shared,
        shared_token: shareToken
      });
      onFileUpdate();
    } catch (error) {
      console.error("Error updating share status:", error);
    }
  };

  const generateShareToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const copyShareLink = () => {
    if (file.is_shared && file.shared_token) {
      const shareUrl = `${window.location.origin}/shared/${file.shared_token}`;
      navigator.clipboard.writeText(shareUrl);
      // You could show a toast here
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${file.name}"? This action cannot be undone.`)) {
      try {
        await StorageFile.delete(file.id);
        onFileUpdate();
      } catch (error) {
        console.error("Error deleting file:", error);
      }
    }
  };

  const openInNewTab = () => {
    window.open(file.file_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleDownload}>
          <Download className="w-4 h-4 mr-2" />
          Download
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={openInNewTab}>
          <ExternalLink className="w-4 h-4 mr-2" />
          Open in New Tab
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleShare}>
          <Share2 className="w-4 h-4 mr-2" />
          {file.is_shared ? 'Unshare' : 'Share'}
        </DropdownMenuItem>
        
        {file.is_shared && file.shared_token && (
          <DropdownMenuItem onClick={copyShareLink}>
            <Copy className="w-4 h-4 mr-2" />
            Copy Share Link
          </DropdownMenuItem>
        )}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleDelete} className="text-red-600 focus:text-red-600">
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}