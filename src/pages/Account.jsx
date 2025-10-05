import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { StorageFile } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Settings, 
  User as UserIcon, 
  CreditCard, 
  Shield,
  HardDrive,
  Download,
  Trash2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [storageStats, setStorageStats] = useState({ used: 0, files: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    autoSync: false,
    publicProfile: false
  });

  useEffect(() => {
    loadAccountData();
  }, []);

  const loadAccountData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      if (currentUser) {
        const files = await StorageFile.filter({ created_by: currentUser.email });
        const totalSize = files.reduce((sum, file) => sum + (file.file_size || 0), 0);
        setStorageStats({ used: totalSize, files: files.length });
      }
    } catch (error) {
      console.error("Error loading account data:", error);
    }
    setIsLoading(false);
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 GB';
    const gigabytes = bytes / (1024 * 1024 * 1024);
    if (gigabytes < 1) {
      const megabytes = bytes / (1024 * 1024);
      return `${megabytes.toFixed(1)} MB`;
    }
    return `${gigabytes.toFixed(2)} GB`;
  };

  const getPlanDetails = (plan) => {
    const plans = {
      free: { name: "Free Plan", storage: "5 GB", price: "$0/month", color: "gray" },
      pro: { name: "Pro Plan", storage: "100 GB", price: "$10/month", color: "blue" },
      business: { name: "Business Plan", storage: "1 TB", price: "$25/month", color: "purple" }
    };
    return plans[plan] || plans.free;
  };

  const handleCancelSubscription = async () => {
    if (!user || user.subscription_plan === 'free') return;
    
    try {
      await User.updateMyUserData({
        subscription_plan: 'free',
        storage_quota: 5 * 1024 * 1024 * 1024 // 5GB
      });
      const updatedUser = await User.me();
      setUser(updatedUser);
    } catch (error) {
      console.error("Error canceling subscription:", error);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      // In a real app, this would delete the user account and all data
      console.log("Account deletion requested");
    }
  };

  if (!user) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Please log in to access account settings</h1>
      </div>
    );
  }

  const planDetails = getPlanDetails(user.subscription_plan);

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Account Settings</h1>
        <p className="text-slate-600">Manage your account, subscription, and preferences</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Information */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full flex items-center justify-center">
                <span className="text-slate-700 font-bold text-xl">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900">{user.full_name}</h3>
                <p className="text-slate-600">{user.email}</p>
                <p className="text-sm text-slate-500">Member since {new Date(user.created_date).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={user.full_name || ''} disabled className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={user.email || ''} disabled className="mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription & Storage */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Subscription & Storage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{planDetails.name}</h3>
                <p className="text-slate-600">{planDetails.storage} storage • {planDetails.price}</p>
              </div>
              <Badge className={`${planDetails.color === 'gray' ? 'bg-gray-100 text-gray-800' : planDetails.color === 'blue' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                {planDetails.name}
              </Badge>
            </div>

            <div className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <HardDrive className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-700">Storage Usage</span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
                <span>{formatSize(storageStats.used)} used</span>
                <span>{formatSize(user.storage_quota)} total</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-slate-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((storageStats.used / user.storage_quota) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">{storageStats.files} files stored</p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => window.location.href = '/pricing'}>
                {user.subscription_plan === 'free' ? 'Upgrade Plan' : 'Change Plan'}
              </Button>
              {user.subscription_plan !== 'free' && (
                <Button variant="outline" onClick={handleCancelSubscription}>
                  Cancel Subscription
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacy & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Email Notifications</Label>
                  <p className="text-sm text-slate-500">Receive updates about your account and files</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Auto Sync</Label>
                  <p className="text-sm text-slate-500">Automatically sync files when connected to WiFi</p>
                </div>
                <Switch
                  checked={settings.autoSync}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoSync: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Public Profile</Label>
                  <p className="text-sm text-slate-500">Allow others to find your shared files</p>
                </div>
                <Switch
                  checked={settings.publicProfile}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, publicProfile: checked }))}
                />
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Connected Services</h4>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-800">Google Account Connected</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-blue-600" />
                <div>
                  <h4 className="font-medium text-slate-900">Download Your Data</h4>
                  <p className="text-sm text-slate-500">Get a copy of all your files and data</p>
                </div>
              </div>
              <Button variant="outline" size="sm">Download</Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-red-600" />
                <div>
                  <h4 className="font-medium text-red-900">Delete Account</h4>
                  <p className="text-sm text-red-700">Permanently delete your account and all data</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleDeleteAccount}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}