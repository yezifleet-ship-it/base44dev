import React, { useEffect } from 'react';
import { User } from '@/api/entities';

/**
 * This page handles the logout process.
 * It provides immediate visual feedback while clearing the session.
 */
export default function AuthLogout() {
  useEffect(() => {
    const logoutAndRedirect = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const callbackUrl = urlParams.get('callbackUrl') || 'https://www.enatdrive.com';
      
      try {
        await User.logout();
        window.location.href = callbackUrl;
      } catch (error) {
        console.error("Logout failed:", error);
        // Still redirect even if logout has an error
        window.location.href = callbackUrl;
      }
    };

    logoutAndRedirect();
  }, []);

  return (
    <>
      <style>{`
        body { margin: 0; background-color: #f8fafc; }
        .loader-container {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          text-align: center;
          color: #1e293b;
        }
        .loader-content {
          max-width: 320px;
        }
        .loader-spinner {
          border: 4px solid #e2e8f0;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          width: 48px;
          height: 48px;
          animation: spin 1s linear infinite;
          margin: 0 auto 24px auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div className="loader-container">
        <div className="loader-content" role="status" aria-live="polite">
          <div className="loader-spinner"></div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '8px' }}>Logging Out</h1>
          <p style={{ color: '#475569' }}>
            You are being securely logged out.
          </p>
        </div>
      </div>
    </>
  );
}