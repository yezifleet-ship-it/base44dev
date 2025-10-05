import React from "react";
import { StorageFile } from "@/api/entities";
import { User } from "@/api/entities";
import { UploadFile } from "@/api/integrations";

export default function ApiUpload() {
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
        const method = urlParams.get('method') || 'POST';

        if (method.toUpperCase() !== 'POST') {
          setData({ error: 'Only POST method allowed for upload', status: 405, headers });
          return;
        }

        // Note: This is a simplified example. In a real API, you would handle
        // multipart/form-data file uploads differently
        const fileData = JSON.parse(urlParams.get('fileData') || '{}');
        const fileUrl = urlParams.get('fileUrl'); // Assume file is already uploaded to a CDN

        if (!fileUrl || !fileData.name) {
          setData({ 
            error: 'File URL and name required', 
            status: 400, 
            headers,
            help: 'Use: ?method=POST&fileUrl=https://...&fileData={"name":"file.jpg","size":12345}'
          });
          return;
        }

        // Create file record in database
        const result = await StorageFile.create({
          name: fileData.name,
          file_url: fileUrl,
          file_type: fileData.type || 'application/octet-stream',
          file_size: fileData.size || 0,
          folder: fileData.folder || '',
          tags: fileData.tags || [],
          is_shared: false,
          download_count: 0,
          last_accessed: new Date().toISOString(),
          created_by: user.email
        });

        setData({
          data: result,
          status: 201,
          headers
        });

      } catch (error) {
        console.error('Upload API Error:', error);
        setData({
          error: error.message || 'Upload failed',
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
    return <div style={{padding: '20px'}}>Processing upload...</div>;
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