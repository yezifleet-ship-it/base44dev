import React from "react";
import { Contact } from "@/api/entities";
import { User } from "@/api/entities";

export default function ApiContacts() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const handleRequest = async () => {
      try {
        // Set CORS headers
        const headers = {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        // Get current user
        const user = await User.me();
        if (!user) {
          setData({ error: 'Unauthorized', status: 401, headers });
          return;
        }

        const urlParams = new URLSearchParams(window.location.search);
        const method = urlParams.get('method') || 'GET';
        const contactId = urlParams.get('id');

        let result;

        switch (method.toUpperCase()) {
          case 'GET':
            if (contactId) {
              // Get specific contact
              const contacts = await Contact.filter({ id: contactId, created_by: user.email });
              result = contacts.length > 0 ? contacts[0] : { error: 'Contact not found', status: 404 };
            } else {
              // Get all contacts for user (exclude deleted ones by default)
              const includeDeleted = urlParams.get('includeDeleted') === 'true';
              const filter = { created_by: user.email };
              if (!includeDeleted) {
                filter.is_deleted = false;
              }
              result = await Contact.filter(filter, '-updated_date');
            }
            break;

          case 'POST':
            // Create new contact
            const contactData = JSON.parse(urlParams.get('data') || '{}');
            result = await Contact.create({
              ...contactData,
              created_by: user.email
            });
            break;

          case 'PUT':
            // Update contact
            if (!contactId) {
              result = { error: 'Contact ID required for update', status: 400 };
            } else {
              const updateData = JSON.parse(urlParams.get('data') || '{}');
              result = await Contact.update(contactId, updateData);
            }
            break;

          case 'DELETE':
            // Soft delete contact (mark as deleted)
            if (!contactId) {
              result = { error: 'Contact ID required for deletion', status: 400 };
            } else {
              const permanent = urlParams.get('permanent') === 'true';
              if (permanent) {
                await Contact.delete(contactId);
                result = { success: true, message: 'Contact permanently deleted' };
              } else {
                await Contact.update(contactId, { is_deleted: true });
                result = { success: true, message: 'Contact moved to trash' };
              }
            }
            break;

          default:
            result = { error: 'Method not allowed', status: 405 };
        }

        setData({
          data: result,
          status: result.error ? (result.status || 400) : 200,
          headers
        });

      } catch (error) {
        console.error('Contacts API Error:', error);
        setData({
          error: error.message || 'Internal server error',
          status: 500,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        });
      } finally {
        setLoading(false);
      }
    };

    handleRequest();
  }, []);

  if (loading) {
    return <div style={{padding: '20px'}}>Loading...</div>;
  }

  return (
    <pre style={{
      fontFamily: 'monospace',
      fontSize: '12px',
      padding: '20px',
      backgroundColor: '#f5f5f5',
      border: '1px solid #ddd',
      borderRadius: '4px',
      overflow: 'auto'
    }}>
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}