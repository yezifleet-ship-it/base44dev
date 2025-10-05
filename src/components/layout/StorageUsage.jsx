import React from 'react';
import StorageQuota from '../storage/StorageQuota';

export default function StorageUsage({ user }) {
  return <StorageQuota user={user} />;
}