
import React, { useState, useEffect } from "react";
import { StorageFile } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Search,
  Plus,
  Grid3X3,
  List,
  FolderPlus,
  Filter,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText as DocumentIcon,
  Calendar as CalendarIcon
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { addDays, format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import StatsOverview from "../components/dashboard/StatsOverview";
import FileGrid from "../components/dashboard/FileGrid";
import FileList from "../components/dashboard/FileList";
import QuickActions from "../components/dashboard/QuickActions";
import ShareDialog from "../components/dashboard/ShareDialog";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [filterType, setFilterType] = useState("all");
  const [dateRange, setDateRange] = useState(undefined);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [fileToShare, setFileToShare] = useState(null);
  const [user, setUser] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        if (currentUser) {
          await loadFiles(currentUser);
        } else {
          setFiles([]);
          console.warn("No user logged in. Displaying empty dashboard.");
        }
      } catch (error) {
        console.error("Not logged in or error fetching user:", error);
        setFiles([]);
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const loadFiles = async (currentUser) => {
    try {
      const data = await StorageFile.filter({ created_by: currentUser.email }, "-updated_date");
      setFiles(data);
    } catch (error) {
      console.error("Error loading files:", error);
      setFiles([]);
    }
  };

  const handleOpenShareDialog = (file) => {
    setFileToShare(file);
    setShareDialogOpen(true);
  };

  const handleCreateFolder = (folderName) => {
    // TODO: Implement actual folder creation
    console.log('Creating folder:', folderName);
    // In a real app, you'd call an API to create the folder and then reload files or update the state
  };

  const handleSearch = (searchQuery) => {
    setSearchTerm(searchQuery);
    console.log('Searching for:', searchQuery);
  };

  const handleFilterChange = (filter) => {
    console.log('Applying filter:', filter);
    
    if (filter.type === 'favorites') {
      setActiveFilters(prev => ({ ...prev, favorites: filter.value }));
    } else if (filter.type === 'recent') {
      setActiveFilters(prev => ({ ...prev, recent: filter.value }));
    }
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = searchTerm === "" || file.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === "all" ||
      (filterType === "images" && file.file_type.startsWith("image/")) ||
      (filterType === "videos" && file.file_type.startsWith("video/")) ||
      (filterType === "documents" && !file.file_type.startsWith("image/") && !file.file_type.startsWith("video/"));

    const fileDate = new Date(file.created_date);
    const matchesDate = !dateRange || (dateRange.from && dateRange.to && fileDate >= dateRange.from && fileDate <= addDays(dateRange.to, 1));

    // Apply active filters from QuickActions
    let matchesActiveFilters = true;
    if (activeFilters.favorites) {
      // Assuming file.is_favorited exists for StorageFile entity
      matchesActiveFilters = matchesActiveFilters && (file.is_favorited === true);
    }

    return matchesSearch && matchesType && matchesDate && matchesActiveFilters;
  });

  // Apply sorting after initial filtering
  let displayFiles = [...filteredFiles];
  if (activeFilters.recent) {
    displayFiles.sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date));
  }

  const fileTypes = [
    { value: "all", label: "All Types", icon: Filter },
    { value: "images", label: "Images", icon: ImageIcon },
    { value: "videos", label: "Videos", icon: VideoIcon },
    { value: "documents", label: "Documents", icon: DocumentIcon },
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">My Files</h1>
          <p className="text-slate-600 dark:text-slate-400">Manage and organize your cloud storage</p>
        </div>
        <Link to={createPageUrl("Upload")}>
          <Button className="bg-gradient-to-r from-blue-600 to-slate-700 hover:from-blue-700 hover:to-slate-800 text-white shadow-lg hover:shadow-xl transition-all duration-300">
            <Plus className="w-5 h-5 mr-2" />
            Upload Files
          </Button>
        </Link>
      </div>

      {/* Stats Overview */}
      <StatsOverview files={files} isLoading={isLoading} />

      {/* Search and Controls */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 md:p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 w-5 h-5" />
            <Input
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-blue-500 rounded-xl bg-transparent"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Select onValueChange={setFilterType} defaultValue="all">
              <SelectTrigger className="w-full md:w-[150px] rounded-xl border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-300">
                <SelectValue placeholder="File type" />
              </SelectTrigger>
              <SelectContent className="dark:bg-slate-900 dark:text-slate-200">
                {fileTypes.map(type => (
                  <SelectItem key={type.value} value={type.value} className="focus:bg-slate-100 dark:focus:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <type.icon className="w-4 h-4" />
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full md:w-auto justify-start text-left font-normal rounded-xl border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-300"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      `${format(dateRange.from, "LLL d")} - ${format(dateRange.to, "LLL d, y")}`
                    ) : (
                      format(dateRange.from, "LLL d, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 dark:bg-slate-900 dark:text-slate-200 border-slate-200 dark:border-slate-800" align="start">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  className="dark:bg-slate-900 dark:text-slate-200"
                />
              </PopoverContent>
            </Popover>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="rounded-xl border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-300"
            >
              {viewMode === "grid" ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActions 
        folders={[...new Set(files.map(file => file.folder).filter(Boolean))]}
        onCreateFolder={handleCreateFolder}
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        activeFilters={activeFilters}
      />

      {/* Files Display */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {viewMode === "grid" ? (
          <FileGrid files={displayFiles} isLoading={isLoading} onFileUpdate={loadFiles} onShare={handleOpenShareDialog} />
        ) : (
          <FileList files={displayFiles} isLoading={isLoading} onFileUpdate={loadFiles} onShare={handleOpenShareDialog} />
        )}
      </div>

      <ShareDialog
        isOpen={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        file={fileToShare}
        onFileUpdate={loadFiles}
      />
    </div>
  );
}
