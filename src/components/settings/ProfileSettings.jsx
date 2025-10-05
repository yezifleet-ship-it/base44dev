import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ProfileSettings() {
    const [user, setUser] = useState(null);
    const [fullName, setFullName] = useState('');

    useEffect(() => {
        User.me().then(currentUser => {
            setUser(currentUser);
            setFullName(currentUser.full_name);
        }).catch(() => setUser(null));
    }, []);

    const handleSave = async () => {
        // TODO: Backend call to update user profile.
        await User.updateMyUserData({ full_name: fullName });
        alert('Profile updated!');
    };

    if (!user) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="full-name">Full Name</Label>
                <Input id="full-name" value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} disabled />
            </div>
            <Button onClick={handleSave}>Save Changes</Button>
        </div>
    );
}