import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SubscriptionManager() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        User.me().then(setUser).catch(() => setUser(null));
    }, []);

    if (!user) {
        return <p>Loading subscription details...</p>;
    }

    return (
        <div className="p-4 border rounded-lg bg-slate-50">
            <div className="flex justify-between items-center">
                <div>
                    <p className="font-medium">
                        Your Plan: <span className="capitalize font-bold text-blue-600">{user.subscription_plan}</span>
                    </p>
                    <p className="text-sm text-slate-500">
                        {user.subscription_plan === 'free' ? 'Upgrade to unlock more features.' : 'You have access to all premium features.'}
                    </p>
                </div>
                <Link to={createPageUrl("Pricing")}>
                    <Button>Manage Plan</Button>
                </Link>
            </div>
        </div>
    );
}