import React, { useEffect, useState } from 'react';
import { User } from '@/api/entities';

/**
 * This page is a robust login gateway. It presents a clear call-to-action
 * to the user, ensuring the page renders correctly before any redirection
 * is attempted. This prevents the "blank white page" issue.
 */
export default function AuthLogin() {
  const [callbackUrl, setCallbackUrl] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get the callback URL from the query parameters when the page loads
    const urlParams = new URLSearchParams(window.location.search);
    const cbUrl = urlParams.get('callbackUrl');

    if (cbUrl) {
      setCallbackUrl(cbUrl);
    } else {
      setError("Authentication Error: The callbackUrl parameter is missing. Cannot proceed.");
    }
  }, []);

  const handleLoginClick = async () => {
    if (!callbackUrl) {
      setError("Cannot log in. The callback URL is not set.");
      return;
    }
    try {
      // Initiate the login process when the user clicks the button
      await User.loginWithRedirect(callbackUrl);
    } catch (err) {
      console.error("Login initiation failed:", err);
      setError("Could not initiate the login process. Please try again.");
    }
  };

  return (
    <>
      <style>{`
        body { margin: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .container { display: flex; align-items: center; justify-content: center; height: 100vh; }
        .card { background-color: white; padding: 48px; border-radius: 12px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); text-align: center; max-width: 400px; width: 90%; }
        .title { font-size: 24px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
        .description { font-size: 16px; color: #64748b; margin-bottom: 32px; }
        .login-button {
          display: inline-flex; align-items: center; justify-content: center;
          width: 100%; font-size: 16px; font-weight: 500; color: white;
          background-color: #2563eb; border: none; border-radius: 8px;
          padding: 12px 24px; cursor: pointer; transition: background-color 0.2s;
        }
        .login-button:hover { background-color: #1d4ed8; }
        .login-button:disabled { background-color: #9ca3af; cursor: not-allowed; }
        .google-icon { width: 20px; height: 20px; margin-right: 12px; background-color: white; border-radius: 50%; padding: 2px; }
        .error { color: #dc2626; margin-top: 16px; }
      `}</style>
      <div className="container">
        <div className="card">
          <h1 className="title">Welcome to EnatDrive</h1>
          <p className="description">Please log in to access your files securely.</p>
          <button onClick={handleLoginClick} disabled={!callbackUrl} className="login-button">
            <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google G" className="google-icon" />
            Sign in with Google
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      </div>
    </>
  );
}