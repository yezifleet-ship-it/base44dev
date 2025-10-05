import React from "react";
import { StorageFile } from "@/api/entities";
import { User } from "@/api/entities";

export default function ApiFiles() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const handleRequest = async () => {
      try {
        // Set CORS headers for external domains
        const response = {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        };

        // Get current user
        const user = await User.me();
        if (!user) {
          setData({ error: 'Unauthorized', status: 401 });
          return;
        }

        // Get query parameters from URL
        const urlParams = new URLSearchParams(window.location.search);
        const method = urlParams.get('method') || 'GET';
        const fileId = urlParams.get('id');

        let result;

        switch (method.toUpperCase()) {
          case 'GET':
            if (fileId) {
              // Get specific file
              const files = await StorageFile.filter({ id: fileId, created_by: user.email });
              result = files.length > 0 ? files[0] : { error: 'File not found', status: 404 };
            } else {
              // Get all files for user
              result = await StorageFile.filter({ created_by: user.email }, '-updated_date');
            }
            break;

          case 'POST':
            // Handle file creation
            const fileData = JSON.parse(urlParams.get('data') || '{}');
            result = await StorageFile.create({
              ...fileData,
              created_by: user.email
            });
            break;

          case 'PUT':
            // Handle file update
            if (!fileId) {
              result = { error: 'File ID required for update', status: 400 };
            } else {
              const updateData = JSON.parse(urlParams.get('data') || '{}');
              result = await StorageFile.update(fileId, updateData);
            }
            break;

          case 'DELETE':
            // Handle file deletion
            if (!fileId) {
              result = { error: 'File ID required for deletion', status: 400 };
            } else {
              await StorageFile.delete(fileId);
              result = { success: true, message: 'File deleted' };
            }
            break;

          default:
            result = { error: 'Method not allowed', status: 405 };
        }

        setData({ 
          data: result, 
          status: result.error ? (result.status || 400) : 200,
          headers: response.headers
        });

      } catch (error) {
        console.error('API Error:', error);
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

  // Return JSON response (this is what your Netlify app will receive)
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