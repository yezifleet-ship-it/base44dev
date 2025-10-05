import React, { useState, useEffect } from 'react';
import { Contact } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Search, UserPlus, RefreshCw, Download, Trash2, ShieldQuestion } from 'lucide-react';
import ContactList from '../components/contacts/ContactList';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadContacts = async () => {
    setIsLoading(true);
    try {
      const data = await Contact.filter({ is_deleted: false }, 'last_name');
      setContacts(data);
    } catch (error) {
      console.error("Error loading contacts:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleSyncContacts = async () => {
    // TODO: This requires native device access via the Contact Picker API.
    // This is a placeholder for the UI.
    alert("Simulating contact sync. In a real app, this would open the device's contact picker.");
    // Example of adding a dummy contact:
    await Contact.create({ first_name: 'John', last_name: 'Doe', phone_numbers: [{label: 'mobile', number: '123-456-7890'}]});
    loadContacts();
  };
  
  const handleExportVCF = () => {
    // TODO: Implement actual VCF export logic.
    alert("Simulating VCF export. In a real app, this would generate and download a .vcf file of all contacts.");
  };

  const handleFindDuplicates = () => {
    // TODO: Implement duplicate finding logic.
    alert("Simulating duplicate check. In a real app, this would scan contacts and present potential duplicates for merging.");
  };

  const filteredContacts = contacts.filter(c => 
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Contacts</h1>
          <p className="text-slate-600">Sync and manage your device contacts.</p>
        </div>
        <Button onClick={handleSyncContacts}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Sync Contacts
        </Button>
      </div>

      <Card className="p-4 mb-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[250px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" onClick={handleExportVCF}><Download className="w-4 h-4 mr-2"/>Export VCF</Button>
          <Button variant="outline" onClick={handleFindDuplicates}><ShieldQuestion className="w-4 h-4 mr-2"/>Find Duplicates</Button>
          <Link to={createPageUrl('RecoverContacts')}>
            <Button variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200">
              <Trash2 className="w-4 h-4 mr-2"/>
              Recover
            </Button>
          </Link>
        </div>
      </Card>

      <ContactList contacts={filteredContacts} isLoading={isLoading} onUpdate={loadContacts} />
    </div>
  );
}