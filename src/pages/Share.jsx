
import React, { useState, useEffect } from 'react';
import { StorageFile } from '@/api/entities';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, FileText, Lock, Clock, AlertTriangle, Cloud } from 'lucide-react';
import { format } from "date-fns";

export default function SharePage() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = new URLSearchParams(location.search).get('token');
    if (!token) {
      setError('No share token provided.');
      setIsLoading(false);
      return;
    }
    
    const fetchFile = async () => {
      try {
        const results = await StorageFile.filter({ shared_token: token });
        if (results.length === 0) {
          setError('This share link is invalid or has been disabled.');
        } else {
          const sharedFile = results[0];
          if (sharedFile.share_expires_at && new Date(sharedFile.share_expires_at) < new Date()) {
            setError('This share link has expired.');
          } else {
            setFile(sharedFile);
            if (!sharedFile.share_password) {
              setIsAuthenticated(true);
            }
          }
        }
      } catch (err) {
        setError('An error occurred while fetching the file.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchFile();
  }, [location]);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (file && password === file.share_password) {
      setIsAuthenticated(true);
    } else {
      alert('Incorrect password.');
    }
  };

  const handleDownload = () => {
    if (file) {
      window.open(file.file_url, '_blank');
    }
  };

  const renderContent = () => {
    if (isLoading) return <p>Loading...</p>;
    if (error) {
      return (
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-xl text-slate-800">{error}</p>
        </div>
      );
    }
    if (!file) return null;
    
    if (!isAuthenticated) {
      return (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="text-center mb-4">
            <Lock className="w-8 h-8 mx-auto text-slate-500 mb-2" />
            <p>This file is password protected.</p>
          </div>
          <div>
            <Label htmlFor="password">Enter Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full">Unlock</Button>
        </form>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center">
          <FileText className="w-16 h-16 mx-auto text-blue-500 mb-4" />
          <h2 className="text-2xl font-bold truncate">{file.name}</h2>
          <p className="text-slate-500">{(file.file_size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
        {file.share_expires_at && (
          <div className="flex items-center justify-center gap-2 text-sm text-amber-600 bg-amber-100 p-2 rounded-md">
            <Clock className="w-4 h-4" />
            <span>Link expires on {format(new Date(file.share_expires_at), 'PPP')}</span>
          </div>
        )}
        <Button onClick={handleDownload} className="w-full text-lg py-6">
          <Download className="mr-2" />
          Download File
        </Button>
      </div>
    );
  };
  
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 justify-center">
            <Cloud className="w-6 h-6 text-blue-600" />
            <span>CloudVault Share</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
