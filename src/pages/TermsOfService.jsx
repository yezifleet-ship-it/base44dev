import React from 'react';

export default function TermsOfService() {
  return (
    <div className="max-w-4xl mx-auto p-6 md:p-8 text-slate-800 dark:text-slate-200">
      <h1 className="text-3xl font-bold mb-6">Terms of Service for EnatDrive</h1>
      
      <div className="prose dark:prose-invert max-w-none space-y-4">
        <p className="text-red-500 font-bold">
          [LEGAL DISCLAIMER: This is a template and not legal advice. Consult with a legal professional to customize these terms for your specific needs.]
        </p>

        <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

        <p>
          These Terms of Service ("Terms") govern your access to and use of the EnatDrive application and services ("Service"). By accessing or using the Service, you agree to be bound by these Terms.
        </p>

        <h2 className="text-2xl font-semibold mt-6">1. Your Account</h2>
        <p>
          You are responsible for safeguarding your account and for any activities or actions under your account. You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.
        </p>
        
        <h2 className="text-2xl font-semibold mt-6">2. Your Content</h2>
        <p>
          You retain full ownership of any files, data, and information you upload or create in the Service ("Your Content"). We do not claim any ownership rights to Your Content. By using the Service, you grant us a limited license to host, store, and display Your Content solely for the purpose of providing and improving the Service.
        </p>

        <h2 className="text-2xl font-semibold mt-6">3. User Conduct</h2>
        <p>
          You agree not to use the Service to upload, post, or otherwise transmit any content that is illegal, harmful, threatening, abusive, harassing, or otherwise objectionable. You are solely responsible for Your Content and the consequences of sharing it.
        </p>
        
        <h2 className="text-2xl font-semibold mt-6">4. Termination</h2>
        <p>
          We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation, including but not to a breach of the Terms.
        </p>
        
        <h2 className="text-2xl font-semibold mt-6">5. Limitation of Liability</h2>
        <p>
          In no event shall EnatDrive, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
        </p>

        <h2 className="text-2xl font-semibold mt-6">6. Changes</h2>
        <p>
          We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide notice of any changes by posting the new Terms on this page.
        </p>

        <h2 className="text-2xl font-semibold mt-6">7. Contact Us</h2>
        <p>
          If you have any questions about these Terms, please contact us at: [Your Contact Email Address].
        </p>
      </div>
    </div>
  );
}