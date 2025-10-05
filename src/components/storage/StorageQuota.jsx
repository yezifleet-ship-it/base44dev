import React, { useState, useEffect, useCallback } from 'react';
import { User } from "@/api/entities";
import { StorageFile } from "@/api/entities";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HardDrive, AlertTriangle, RefreshCw, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function StorageQuota({ user, onQuotaUpdate }) {
  const [storageInfo, setStorageInfo] = useState({
    used: 0,
    quota: 0,
    usagePercentage: 0,
    isLoading: true,
    error: null,
    source: 'unknown' // 'browser', 'calculated', or 'fallback'
  });

  // Subscription plan storage limits (in bytes)
  const PLAN_QUOTAS = {
    free: 5 * 1024 * 1024 * 1024,      // 5GB
    pro: 100 * 1024 * 1024 * 1024,     // 100GB
    business: 1024 * 1024 * 1024 * 1024 // 1TB
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const calculateStorageUsage = useCallback(async () => {
    if (!user) return;
    
    setStorageInfo(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      let usedStorage = 0;
      let totalQuota = 0;
      let source = 'fallback';

      // Step 1: Try to get browser's actual storage usage
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        try {
          const estimate = await navigator.storage.estimate();
          const browserUsed = estimate.usage || 0;
          const browserQuota = estimate.quota || 0;
          
          if (browserQuota > 0) {
            // Use browser's actual storage info
            usedStorage = browserUsed;
            totalQuota = browserQuota;
            source = 'browser';
          }
        } catch (browserError) {
          console.warn('StorageManager API failed:', browserError);
        }
      }

      // Step 2: If browser API failed or gave no data, calculate from our files
      if (source === 'fallback') {
        try {
          const userFiles = await StorageFile.filter({ created_by: user.email });
          const calculatedUsage = userFiles.reduce((sum, file) => sum + (file.file_size || 0), 0);
          
          usedStorage = calculatedUsage;
          totalQuota = user.storage_quota || PLAN_QUOTAS[user.subscription_plan || 'free'];
          source = 'calculated';
        } catch (fileError) {
          console.warn('Failed to calculate from files:', fileError);
        }
      }

      // Step 3: Final fallback to plan-based quota
      if (totalQuota === 0) {
        totalQuota = user.storage_quota || PLAN_QUOTAS[user.subscription_plan || 'free'];
        source = 'fallback';
      }

      const usagePercentage = totalQuota > 0 ? (usedStorage / totalQuota) * 100 : 0;

      const newStorageInfo = {
        used: usedStorage,
        quota: totalQuota,
        usagePercentage,
        isLoading: false,
        error: null,
        source
      };

      setStorageInfo(newStorageInfo);

      // Update parent component with quota info
      if (onQuotaUpdate) {
        onQuotaUpdate({
          storageUsed: usedStorage,
          storageQuota: totalQuota,
          usagePercentage
        });
      }

      // Update user record if needed
      if (!user.storage_quota && totalQuota > 0) {
        try {
          await User.updateMyUserData({ storage_quota: totalQuota });
        } catch (updateError) {
          console.warn('Failed to update user storage quota:', updateError);
        }
      }

    } catch (error) {
      console.error('Storage calculation failed:', error);
      setStorageInfo(prev => ({
        ...prev,
        isLoading: false,
        error: 'Unable to determine storage usage. Please try again.'
      }));
    }
  }, [user, onQuotaUpdate, PLAN_QUOTAS]);

  useEffect(() => {
    if (user) {
      calculateStorageUsage();
    }
  }, [user, calculateStorageUsage]);

  const handleRefresh = () => {
    calculateStorageUsage();
  };

  if (!user) {
    return null;
  }

  if (storageInfo.isLoading) {
    return (
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <HardDrive className="w-5 h-5 text-slate-400 animate-pulse" />
            <div className="flex-1">
              <div className="h-4 bg-slate-200 rounded animate-pulse mb-2"></div>
              <div className="h-2 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (storageInfo.error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span className="text-sm font-medium text-amber-800">
              ⚠️ Storage quota unavailable. Please try again later.
            </span>
          </div>
          <Button
            onClick={handleRefresh}
            size="sm"
            variant="outline"
            className="border-amber-300 text-amber-700 hover:bg-amber-100"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const isNearLimit = storageInfo.usagePercentage > 80;
  const isOverLimit = storageInfo.usagePercentage >= 100;

  return (
    <Card className={`border-slate-200 ${isOverLimit ? 'border-red-200 bg-red-50' : isNearLimit ? 'border-amber-200 bg-amber-50' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <HardDrive className={`w-5 h-5 ${isOverLimit ? 'text-red-600' : isNearLimit ? 'text-amber-600' : 'text-slate-500'}`} />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-slate-700">Storage Usage</span>
              <span className="text-xs text-slate-500 capitalize">
                {storageInfo.source === 'browser' ? '🌐 Browser API' : 
                 storageInfo.source === 'calculated' ? '📁 Files' : '⚙️ Plan Default'}
              </span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-600">
                {formatSize(storageInfo.used)} of {formatSize(storageInfo.quota)}
              </span>
              <span className="text-xs font-medium text-slate-700">
                {Math.round(storageInfo.usagePercentage)}%
              </span>
            </div>
          </div>
        </div>

        <Progress 
          value={Math.min(storageInfo.usagePercentage, 100)} 
          className={`h-2 mb-3 ${isOverLimit ? '[&>div]:bg-red-500' : isNearLimit ? '[&>div]:bg-amber-500' : '[&>div]:bg-blue-500'}`}
        />

        <div className="flex items-center justify-between">
          <Button
            onClick={handleRefresh}
            size="sm"
            variant="ghost"
            className="text-xs text-slate-500 hover:text-slate-700 p-1 h-auto"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Refresh
          </Button>

          {user.subscription_plan === 'free' && (
            <Link to={createPageUrl('Pricing')}>
              <Button size="sm" className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs">
                <Zap className="w-3 h-3 mr-1" />
                Upgrade
              </Button>
            </Link>
          )}
        </div>

        {isOverLimit && (
          <div className="mt-3 p-2 bg-red-100 border border-red-200 rounded text-xs text-red-800">
            <strong>Storage Full!</strong> Delete some files or upgrade your plan to continue uploading.
          </div>
        )}

        {isNearLimit && !isOverLimit && (
          <div className="mt-3 p-2 bg-amber-100 border border-amber-200 rounded text-xs text-amber-800">
            <strong>Storage Almost Full!</strong> Consider upgrading your plan for more space.
          </div>
        )}
      </CardContent>
    </Card>
  );
}