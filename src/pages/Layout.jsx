

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import { StorageFile } from "@/api/entities";
import {
  Menu,
  X,
  LayoutGrid, // Replaces Home
  UploadCloud, // Replaces Upload
  GalleryVertical,
  Users,
  Share2,
  Settings,
  Download, // For PWA install prompt icon
  RefreshCw, // For PWA update prompt icon
} from "lucide-react";

// Assuming Button component is available from a UI library like shadcn/ui
import { Button } from "@/components/ui/button";

import UserProfile from "./components/layout/UserProfile";
import StorageUsage from "./components/layout/StorageUsage";
import ThemeToggle from "./components/layout/ThemeToggle";
import StorageNotification from "./components/layout/StorageNotification";
import OfflineIndicator from "./components/layout/OfflineIndicator";
// PWAFeatures component is removed as its functionality is now handled inline

const navItems = [ // Renamed from navLinks and updated icons/structure
  { name: "Dashboard", href: "Dashboard", icon: LayoutGrid },
  { name: "Upload", href: "Upload", icon: UploadCloud },
  { name: "Gallery", href: "Gallery", icon: GalleryVertical },
  { name: "Contacts", href: "Contacts", icon: Users },
  { name: "Shared", href: "Shared", icon: Share2 },
  { name: "Settings", href: "Settings", icon: Settings },
  // "RecoverContacts", "PrivacyPolicy", "TermsOfService" are removed from sidebar nav as they were hidden
];

export default function Layout({ children, currentPageName }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [storageUsed, setStorageUsed] = useState(0);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);

  const location = useLocation();

  useEffect(() => {
    handleAuthChange();
    setupPWA();

    // Clean up manifest object URL on unmount
    return () => {
      let manifestLink = document.querySelector('link[rel="manifest"]');
      if (manifestLink && manifestLink.href.startsWith('blob:')) {
        URL.revokeObjectURL(manifestLink.href);
      }
      // Also clean up service worker blob URL if necessary, though it's less critical
    };
  }, []);

  useEffect(() => {
    if (user) {
      calculateStorage();
    }
  }, [user]);

  const handleAuthChange = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (e) {
      setUser(null);
      console.warn("User not logged in or session expired:", e);
    }
  };

  const calculateStorage = async () => {
    try {
      const files = await StorageFile.list(); // Assuming StorageFile.list() returns all files for the user
      const totalSize = files.reduce((acc, file) => acc + (file.size_bytes || 0), 0);
      setStorageUsed(totalSize);
    } catch (error) {
      console.error("Failed to calculate storage usage:", error);
      setStorageUsed(0); // Reset or handle error
    }
  };

  const setupPWA = () => {
    // 1. Add Manifest dynamically
    const manifest = {
      name: "EnatDrive",
      short_name: "EnatDrive",
      description: "Secure cloud storage for your files, photos, and contacts",
      start_url: "/",
      display: "standalone",
      background_color: "#FFFFFF",
      theme_color: "#1E40AF",
      icons: [
        { "src": "/icon-192x192.png", "type": "image/png", "sizes": "192x192" },
        { "src": "/icon-512x512.png", "type": "image/png", "sizes": "512x512" }
      ]
    };
    const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    const manifestUrl = URL.createObjectURL(manifestBlob);

    let manifestLink = document.querySelector('link[rel="manifest"]');
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    manifestLink.href = manifestUrl;

    // Update document title explicitly, as it's not part of manifest
    document.title = 'EnatDrive - Secure Cloud Storage';

    // 2. Register Service Worker
    if ('serviceWorker' in navigator) {
      const swCode = `
            const CACHE_NAME = 'enatdrive-v3';
            const API_ENDPOINT = 'https://enatdrive-68caaad06ae69e990c7c948b.base44.app'; // Specific backend endpoint

            self.addEventListener('install', (event) => {
                self.skipWaiting();
            });

            self.addEventListener('activate', (event) => {
                event.waitUntil(
                    caches.keys().then(cacheNames => {
                        return Promise.all(
                            cacheNames.map(cache => {
                                if (cache !== CACHE_NAME) {
                                    return caches.delete(cache);
                                }
                                return null;
                            })
                        );
                    }).then(() => self.clients.claim())
                );
            });

            self.addEventListener('fetch', (event) => {
                const { request } = event;
                const requestUrl = new URL(request.url);

                // Strategy for API requests (network first, then cache)
                if (requestUrl.origin === new URL(API_ENDPOINT).origin || requestUrl.pathname.includes('/api/')) {
                    event.respondWith(
                        fetch(request)
                            .then(networkResponse => {
                                // Cache successful API responses
                                if (networkResponse.ok && request.method === 'GET') {
                                    const responseToCache = networkResponse.clone();
                                    caches.open(CACHE_NAME).then(cache => cache.put(request, responseToCache));
                                }
                                return networkResponse;
                            })
                            .catch(() => caches.match(request)) // Fallback to cache on network failure
                    );
                }
                // Strategy for navigation requests (network only, with offline fallback)
                else if (request.mode === 'navigate') {
                     event.respondWith(
                        fetch(request).catch(() => {
                           // This fallback is only shown if the app itself cannot be loaded,
                           // or if the user navigates to a new page while offline.
                           // For SPAs, a client-side offline indicator is often better.
                           return new Response('<h1>You are offline</h1><p>Please check your internet connection and try again.</p>', { headers: { 'Content-Type': 'text/html' } });
                        })
                    );
                }
                // Strategy for other assets (cache first, then network, update cache)
                else {
                    event.respondWith(
                        caches.match(request).then(cachedResponse => {
                            // If cached, return it. Then, try to fetch from network to update cache.
                            if (cachedResponse) {
                                fetch(request).then(networkResponse => {
                                    if (networkResponse.ok && request.method === 'GET') {
                                        caches.open(CACHE_NAME).then(cache => cache.put(request, networkResponse.clone()));
                                    }
                                }).catch(() => { /* offline or network issue */ });
                                return cachedResponse;
                            }
                            // If not cached, fetch from network and cache it
                            return fetch(request).then(networkResponse => {
                                if (networkResponse.ok && request.method === 'GET') {
                                    caches.open(CACHE_NAME).then(cache => cache.put(request, networkResponse.clone()));
                                }
                                return networkResponse;
                            });
                        })
                    );
                }
            });

            self.addEventListener('message', (event) => {
                if (event.data && event.data.type === 'SKIP_WAITING') {
                    self.skipWaiting();
                }
            });
        `;
      const swBlob = new Blob([swCode], { type: 'application/javascript' });
      const swUrl = URL.createObjectURL(swBlob);

      navigator.serviceWorker.register(swUrl)
        .then(registration => {
          console.log('Service Worker registered successfully:', registration);
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Only show update prompt if there's a new version that's ready to activate
                setShowUpdatePrompt(true);
              }
            });
          });
        })
        .catch(error => {
          console.log('Service Worker registration failed:', error);
        });
    }

    // 3. Handle Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Only show the prompt if it's not already installed as a standalone app
      if (!window.matchMedia('(display-mode: standalone)').matches && !window.navigator.standalone) {
        setShowInstallPrompt(true);
      }
    });
    // Hide prompt if user has already installed
    window.addEventListener('appinstalled', () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    });
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleUpdateClick = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg && reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          // Give the service worker a moment to activate before reloading
          setTimeout(() => window.location.reload(), 100);
        }
      });
    }
    setShowUpdatePrompt(false);
  };

  const usagePercentage = user && user.storage_quota ? (storageUsed / user.storage_quota) * 100 : 0;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <Link to={createPageUrl("Dashboard")} className="flex items-center gap-3 px-4 py-6 text-xl font-bold text-slate-900 dark:text-white">
        <LayoutGrid className="w-8 h-8 text-blue-600" /> {/* Changed icon from File to LayoutGrid */}
        <span>EnatDrive</span>
      </Link>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((link) => ( // Using navItems directly, no filter needed
          <Link
            key={link.name}
            to={createPageUrl(link.href)}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
              currentPageName === link.name
                ? "bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-slate-100"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            <link.icon className="w-4 h-4" />
            {link.name}
          </Link>
        ))}
      </nav>
      <div className="px-4 py-4 space-y-4 border-t border-slate-200 dark:border-slate-800">
        <StorageUsage
          storageUsed={storageUsed}
          storageQuota={user?.storage_quota}
          user={user}
        />
        <div className="flex items-center justify-between">
          <UserProfile user={user} />
          <ThemeToggle />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50">
      <OfflineIndicator /> {/* Keep OfflineIndicator */}

      {/* PWA Banners */}
      {showInstallPrompt && (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg p-4 max-w-sm animate-in fade-in slide-in-from-top-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">Install EnatDrive</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Add to your home screen for a better experience.</p>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={handleInstallClick} className="bg-blue-600 hover:bg-blue-700">Install</Button>
                <Button size="sm" variant="outline" onClick={() => setShowInstallPrompt(false)}>Not now</Button>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="w-8 h-8 -mt-2 -mr-2" onClick={() => setShowInstallPrompt(false)}><X className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
      {showUpdatePrompt && (
        <div className="fixed top-4 right-4 z-50 bg-green-50 dark:bg-green-900/50 border border-green-200 dark:border-green-800 rounded-lg shadow-lg p-4 max-w-sm animate-in fade-in slide-in-from-top-4">
          <div className="flex items-start gap-3">
             <div className="w-10 h-10 bg-green-100 dark:bg-green-800/50 rounded-lg flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
                <h3 className="font-semibold text-green-900 dark:text-green-100">Update Available</h3>
                <p className="text-sm text-green-700 dark:text-green-300 mt-1">A new version of EnatDrive is ready.</p>
                <Button size="sm" onClick={handleUpdateClick} className="bg-green-600 hover:bg-green-700 mt-3 w-full">Update Now</Button>
            </div>
            <Button variant="ghost" size="icon" className="w-8 h-8 -mt-2 -mr-2" onClick={() => setShowUpdatePrompt(false)}><X className="w-4 h-4" /></Button>
          </div>
        </div>
      )}

      {/* Header for mobile and desktop */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-4 sm:px-6">
        <button
          className="lg:hidden text-slate-500 dark:text-slate-400"
          onClick={() => setSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        {/* Placeholder for header content, e.g., search or user details */}
        <div className="flex-1"></div> {/* Pushes content to the right */}
        {/* You might want to add UserProfile or ThemeToggle here for desktop header */}
      </header>

      {/* Main content area (Sidebar + Children) */}
      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 transform transition-transform duration-300 lg:translate-x-0 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent />
        </div>

        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main content wrapper, accounts for sidebar space */}
        <div className="flex-1 lg:ml-64">
          <main className="relative p-4 sm:px-6 lg:p-8">
            <StorageNotification
              usagePercentage={usagePercentage}
              onDismiss={() => {}}
            />
            {children}
          </main>
        </div>
      </div>

       <footer className="border-t py-4 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>&copy; {new Date().getFullYear()} EnatDrive. All Rights Reserved.</p>
        <div className="mt-2 space-x-4">
          <Link to={createPageUrl('PrivacyPolicy')} className="hover:text-blue-600">Privacy Policy</Link>
          <Link to={createPageUrl('TermsOfService')} className="hover:text-blue-600">Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
}

