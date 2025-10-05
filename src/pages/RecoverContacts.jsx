import React, { useState, useEffect } from 'react';
import { Contact } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, User, RotateCw, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function RecoverContactsPage() {
  const [deletedContacts, setDeletedContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDeletedContacts = async () => {
    setIsLoading(true);
    try {
      const data = await Contact.filter({ is_deleted: true }, '-updated_date');
      setDeletedContacts(data);
    } catch (error) {
      console.error("Error loading deleted contacts:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadDeletedContacts();
  }, []);

  const handleRestoreContact = async (contactId) => {
    try {
      await Contact.update(contactId, { is_deleted: false });
      loadDeletedContacts(); // Refresh the list
    } catch (error) {
      console.error("Error restoring contact:", error);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to={createPageUrl('Contacts')}>
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Recover Deleted Contacts</h1>
          <p className="text-slate-600">Restore contacts that have been deleted.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <p>Loading deleted contacts...</p>
          ) : deletedContacts.length === 0 ? (
            <div className="text-center py-12">
              <Trash2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600">No Deleted Contacts</h3>
              <p className="text-slate-500">Your deleted contacts will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {deletedContacts.map(contact => (
                <div key={contact.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold">
                      {contact.first_name.charAt(0)}{contact.last_name ? contact.last_name.charAt(0) : ''}
                    </div>
                    <div>
                      <p className="font-semibold">{contact.first_name} {contact.last_name}</p>
                      <p className="text-sm text-slate-500">Deleted on {new Date(contact.updated_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleRestoreContact(contact.id)}>
                    <RotateCw className="w-4 h-4 mr-2" />
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}