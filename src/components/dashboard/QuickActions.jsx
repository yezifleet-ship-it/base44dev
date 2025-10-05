import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  FolderPlus, 
  Upload, 
  Share2, 
  Download,
  Search,
  Star,
  Clock
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function QuickActions({ folders, onCreateFolder, onSearch, onFilterChange }) {
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      // TODO: Implement folder creation functionality
      console.log('Creating folder:', newFolderName);
      if (onCreateFolder) {
        onCreateFolder(newFolderName);
      }
      setNewFolderName('');
      setShowNewFolderDialog(false);
    }
  };

  const handleSearch = () => {
    if (searchTerm.trim() && onSearch) {
      onSearch(searchTerm);
    }
    setShowSearchDialog(false);
  };

  const handleFavoritesFilter = () => {
    console.log('Filtering by favorites');
    if (onFilterChange) {
      onFilterChange({ type: 'favorites', value: true });
    }
  };

  const handleRecentFilter = () => {
    console.log('Filtering by recent files');
    if (onFilterChange) {
      onFilterChange({ type: 'recent', value: true });
    }
  };

  const quickActions = [
    {
      id: 'upload',
      title: 'Upload',
      icon: Upload,
      color: 'blue',
      component: (
        <Link to={createPageUrl("Upload")}>
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-blue-200 transition-colors">
                <Upload className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm font-semibold text-slate-700">Upload</p>
            </CardContent>
          </Card>
        </Link>
      )
    },
    {
      id: 'new-folder',
      title: 'New Folder',
      icon: FolderPlus,
      color: 'emerald',
      component: (
        <Dialog open={showNewFolderDialog} onOpenChange={setShowNewFolderDialog}>
          <DialogTrigger asChild>
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full">
              <CardContent className="p-4 text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-emerald-200 transition-colors">
                  <FolderPlus className="w-6 h-6 text-emerald-600" />
                </div>
                <p className="text-sm font-semibold text-slate-700">New Folder</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Folder</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label htmlFor="folder-name" className="text-sm font-medium">
                  Folder Name
                </label>
                <Input
                  id="folder-name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Enter folder name..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCreateFolder();
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowNewFolderDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Create Folder
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )
    },
    {
      id: 'shared',
      title: 'Shared',
      icon: Share2,
      color: 'violet',
      component: (
        <Link to={createPageUrl("Shared")}>
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-violet-200 transition-colors">
                <Share2 className="w-6 h-6 text-violet-600" />
              </div>
              <p className="text-sm font-semibold text-slate-700">Shared</p>
            </CardContent>
          </Card>
        </Link>
      )
    },
    {
      id: 'favorites',
      title: 'Favorites',
      icon: Star,
      color: 'orange',
      component: (
        <Card 
          className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full"
          onClick={handleFavoritesFilter}
        >
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-orange-200 transition-colors">
              <Star className="w-6 h-6 text-orange-600" />
            </div>
            <p className="text-sm font-semibold text-slate-700">Favorites</p>
          </CardContent>
        </Card>
      )
    },
    {
      id: 'recent',
      title: 'Recent',
      icon: Clock,
      color: 'rose',
      component: (
        <Card 
          className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full"
          onClick={handleRecentFilter}
        >
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-rose-200 transition-colors">
              <Clock className="w-6 h-6 text-rose-600" />
            </div>
            <p className="text-sm font-semibold text-slate-700">Recent</p>
          </CardContent>
        </Card>
      )
    },
    {
      id: 'search',
      title: 'Search',
      icon: Search,
      color: 'slate',
      component: (
        <Dialog open={showSearchDialog} onOpenChange={setShowSearchDialog}>
          <DialogTrigger asChild>
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group h-full">
              <CardContent className="p-4 text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:bg-slate-200 transition-colors">
                  <Search className="w-6 h-6 text-slate-600" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Search</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Search Files</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label htmlFor="search-term" className="text-sm font-medium">
                  Search for files
                </label>
                <Input
                  id="search-term"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Enter search term..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSearchDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSearch}
                disabled={!searchTerm.trim()}
                className="bg-slate-600 hover:bg-slate-700"
              >
                Search
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      {quickActions.map((action) => (
        <div key={action.id}>
          {action.component}
        </div>
      ))}
    </div>
  );
}