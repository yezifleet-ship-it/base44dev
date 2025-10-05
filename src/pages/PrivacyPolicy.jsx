import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto p-6 md:p-8 text-slate-800 dark:text-slate-200">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy for EnatDrive</h1>
      
      <div className="prose dark:prose-invert max-w-none space-y-4">
        <p className="text-red-500 font-bold">
          [LEGAL DISCLAIMER: This is a template and not legal advice. Consult with a legal professional to customize this policy for your specific needs.]
        </p>

        <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>

        <p>
          EnatDrive ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application.
        </p>

        <h2 className="text-2xl font-semibold mt-6">1. Information We Collect</h2>
        <p>
          We may collect information about you in a variety of ways. The information we may collect via the Application includes:
        </p>
        <ul>
          <li>
            <strong>Personal Data:</strong> Personally identifiable information, such as your name and email address, that you voluntarily give to us when you register with the Application.
          </li>
          <li>
            <strong>Uploaded Data:</strong> All files, documents, images, contacts, and other content you upload or create within the Application ("User Content") are stored on our servers.
          </li>
          <li>
            <strong>Usage Data:</strong> We may automatically collect information about your device and how you use the Application, such as your IP address, browser type, and access times.
          </li>
        </ul>

        <h2 className="text-2xl font-semibold mt-6">2. Use of Your Information</h2>
        <p>
          Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Application to:
        </p>
        <ul>
          <li>Create and manage your account.</li>
          <li>Provide the core services of storing, managing, and sharing your User Content.</li>
          <li>Email you regarding your account or order.</li>
          <li>Monitor and analyze usage and trends to improve your experience with the Application.</li>
          <li>Ensure the security of our platform.</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-6">3. Disclosure of Your Information</h2>
        <p>
          We do not share, sell, rent, or trade your personal information or User Content with third parties for their commercial purposes. We may share information we have collected about you in certain situations, such as:
        </p>
        <ul>
          <li><strong>By Law or to Protect Rights:</strong> If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others.</li>
          <li><strong>Service Providers:</strong> We may share your information with third-party vendors, service contractors, and other third parties who perform services for us or on our behalf.</li>
        </ul>

        <h2 className="text-2xl font-semibold mt-6">4. Security of Your Information</h2>
        <p>
          We use administrative, technical, and physical security measures to help protect your personal information and User Content. While we have taken reasonable steps to secure the information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.
        </p>
        
        <h2 className="text-2xl font-semibold mt-6">5. Contact Us</h2>
        <p>
          If you have questions or comments about this Privacy Policy, please contact us at: [Your Contact Email Address].
        </p>
      </div>
    </div>
  );
}