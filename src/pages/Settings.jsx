import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import ProfileSettings from '../components/settings/ProfileSettings';
import SubscriptionManager from '../components/settings/SubscriptionManager';
import SecuritySettings from '../components/settings/SecuritySettings';
import { User, Shield, CreditCard } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-slate-600">Manage your account, subscription, and security.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <User className="w-6 h-6"/>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileSettings />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <CreditCard className="w-6 h-6"/>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent>
          <SubscriptionManager />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Shield className="w-6 h-6"/>
          <CardTitle>Security</CardTitle>
        </CardHeader>
        <CardContent>
          <SecuritySettings />
        </CardContent>
      </Card>
    </div>
  );
}