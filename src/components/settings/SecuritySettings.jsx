import React from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function SecuritySettings() {
  // TODO: These are UI placeholders. Real implementation requires a backend
  // and potentially native device APIs for biometric authentication.
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 border rounded-lg">
        <div>
          <Label htmlFor="face-id" className="font-medium">FaceID / Fingerprint Login</Label>
          <p className="text-sm text-slate-500">Use biometrics for quick and secure access.</p>
        </div>
        <Switch id="face-id" />
      </div>
      <div className="flex items-center justify-between p-4 border rounded-lg">
        <div>
          <Label className="font-medium">Two-Factor Authentication (2FA)</Label>
          <p className="text-sm text-slate-500">Add an extra layer of security to your account.</p>
        </div>
        <Button variant="outline">Set Up</Button>
      </div>
      <div className="flex items-center justify-between p-4 border rounded-lg">
        <div>
          <Label className="font-medium">Password</Label>
          <p className="text-sm text-slate-500">Last changed over a year ago.</p>
        </div>
        <Button variant="outline">Change Password</Button>
      </div>
    </div>
  );
}