import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Phone, Mail } from 'lucide-react';

export default function ContactList({ contacts, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array(5).fill(0).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }
  
  if (contacts.length === 0) {
      return (
          <div className="text-center py-16">
              <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600">No contacts found</h3>
              <p className="text-slate-500">Sync your contacts to see them here.</p>
          </div>
      )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {contacts.map(contact => (
        <Card key={contact.id}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold text-lg">
                {contact.first_name.charAt(0)}{contact.last_name ? contact.last_name.charAt(0) : ''}
              </div>
              <div>
                <h3 className="font-bold text-lg">{contact.first_name} {contact.last_name}</h3>
              </div>
            </div>
            <div className="space-y-2 text-sm">
                {contact.phone_numbers?.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-4 h-4" />
                        <span>{p.number} <span className="text-xs text-slate-400">({p.label})</span></span>
                    </div>
                ))}
                {contact.emails?.map((e, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-4 h-4" />
                        <span>{e.email} <span className="text-xs text-slate-400">({e.label})</span></span>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}