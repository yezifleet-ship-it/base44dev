import React from "react";
import { User } from "@/api/entities";

export default function ApiUser() {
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

        const urlParams = new URLSearchParams(window.location.search);
        const method = urlParams.get('method') || 'GET';

        let result;

        switch (method.toUpperCase()) {
          case 'GET':
            // Get current user data
            try {
              const user = await User.me();
              result = {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
                subscription_plan: user.subscription_plan,
                storage_quota: user.storage_quota,
                created_date: user.created_date
              };
            } catch (error) {
              result = { error: 'Not authenticated', status: 401 };
            }
            break;

          case 'POST':
            // Update user data
            const updateData = JSON.parse(urlParams.get('data') || '{}');
            try {
              await User.updateMyUserData(updateData);
              const updatedUser = await User.me();
              result = {
                id: updatedUser.id,
                email: updatedUser.email,
                full_name: updatedUser.full_name,
                role: updatedUser.role,
                subscription_plan: updatedUser.subscription_plan,
                storage_quota: updatedUser.storage_quota
              };
            } catch (error) {
              result = { error: 'Update failed', status: 400 };
            }
            break;

          default:
            result = { error: 'Method not allowed', status: 405 };
        }

        setData({
          data: result,
          status: result.error ? (result.status || 400) : 200,
          headers: headers
        });

      } catch (error) {
        console.error('User API Error:', error);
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