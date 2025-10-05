import React, { useState, useEffect } from 'react';
import { StorageFile } from "@/api/entities";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Copy, Link as LinkIcon, Lock, Check } from "lucide-react";
import { format } from "date-fns";

export default function ShareDialog({ isOpen, onClose, file, onFileUpdate }) {
  const [isShared, setIsShared] = useState(false);
  const [password, setPassword] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (file) {
      setIsShared(file.is_shared);
      setPassword(file.share_password || '');
      setExpiresAt(file.share_expires_at ? new Date(file.share_expires_at) : null);
      if (file.is_shared && file.shared_token) {
        setShareLink(`${window.location.origin}/share?token=${file.shared_token}`);
      } else {
        setShareLink('');
      }
    }
  }, [file]);

  const generateShareToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const handleSave = async () => {
    if (!file) return;
    
    const updates = {
      is_shared: isShared,
      share_password: password || null,
      share_expires_at: expiresAt ? expiresAt.toISOString() : null,
      shared_token: file.shared_token || (isShared ? generateShareToken() : null),
    };

    if (!isShared) {
      updates.share_password = null;
      updates.share_expires_at = null;
    }

    await StorageFile.update(file.id, updates);
    onFileUpdate();
    onClose();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!file) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Share "{file.name}"</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="share-switch"
              checked={isShared}
              onCheckedChange={setIsShared}
            />
            <Label htmlFor="share-switch">Enable sharing</Label>
          </div>

          {isShared && (
            <div className="space-y-4">
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-md p-2">
                <LinkIcon className="w-4 h-4 mr-2 text-slate-500" />
                <Input
                  value={shareLink}
                  readOnly
                  className="flex-1 bg-transparent border-none focus-visible:ring-0"
                />
                <Button size="icon" variant="ghost" onClick={handleCopyLink}>
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>

              <div>
                <Label htmlFor="password">Password (optional)</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    placeholder="Protect with a password"
                  />
                </div>
              </div>
              
              <div>
                <Label>Expiration Date (optional)</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expiresAt ? format(expiresAt, "PPP") : <span>No expiration</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={expiresAt}
                      onSelect={setExpiresAt}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit" onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}