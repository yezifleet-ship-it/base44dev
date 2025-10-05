import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Upload from "./Upload";

import Shared from "./Shared";

import Analytics from "./Analytics";

import Pricing from "./Pricing";

import Gallery from "./Gallery";

import Account from "./Account";

import Share from "./Share";

import Contacts from "./Contacts";

import Settings from "./Settings";

import RecoverContacts from "./RecoverContacts";

import api-files from "./api-files";

import api-user from "./api-user";

import api-upload from "./api-upload";

import api-contacts from "./api-contacts";

import auth-login from "./auth-login";

import auth-logout from "./auth-logout";

import PrivacyPolicy from "./PrivacyPolicy";

import TermsOfService from "./TermsOfService";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Upload: Upload,
    
    Shared: Shared,
    
    Analytics: Analytics,
    
    Pricing: Pricing,
    
    Gallery: Gallery,
    
    Account: Account,
    
    Share: Share,
    
    Contacts: Contacts,
    
    Settings: Settings,
    
    RecoverContacts: RecoverContacts,
    
    api-files: api-files,
    
    api-user: api-user,
    
    api-upload: api-upload,
    
    api-contacts: api-contacts,
    
    auth-login: auth-login,
    
    auth-logout: auth-logout,
    
    PrivacyPolicy: PrivacyPolicy,
    
    TermsOfService: TermsOfService,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Upload" element={<Upload />} />
                
                <Route path="/Shared" element={<Shared />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/Pricing" element={<Pricing />} />
                
                <Route path="/Gallery" element={<Gallery />} />
                
                <Route path="/Account" element={<Account />} />
                
                <Route path="/Share" element={<Share />} />
                
                <Route path="/Contacts" element={<Contacts />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/RecoverContacts" element={<RecoverContacts />} />
                
                <Route path="/api-files" element={<api-files />} />
                
                <Route path="/api-user" element={<api-user />} />
                
                <Route path="/api-upload" element={<api-upload />} />
                
                <Route path="/api-contacts" element={<api-contacts />} />
                
                <Route path="/auth-login" element={<auth-login />} />
                
                <Route path="/auth-logout" element={<auth-logout />} />
                
                <Route path="/PrivacyPolicy" element={<PrivacyPolicy />} />
                
                <Route path="/TermsOfService" element={<TermsOfService />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}