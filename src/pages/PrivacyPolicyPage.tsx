import { Link } from "react-router-dom";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 sm:p-10">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6 text-center">
          Privacy Policy
        </h1>

        {/* <p className="text-gray-500 text-center mb-10">
          Last updated:{" "}
          <span className="font-medium text-gray-700">January 2025</span>
        </p> */}

        {/* ================================
              YOUR CONTENT AREA
           ================================ */}
        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              1. Before We Begin
            </h2>
            <p>
              Welcome to JustU, the digital lounge operated by MUKTA COURIER
              SERVICES. When you step into our space, certain information
              travels with you — and this document explains what we do with it.
              If any part of this feels uncomfortable, you’re free to step back
              from the Service at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              2. What We Gather (and How)
            </h2>

            <h3 className="text-lg font-medium mt-4 mb-2">
              A. Things You Hand to Us
            </h3>
            <p>
              You may give us pieces of yourself: Names, profile photos, gender,
              email addresses, or anything typed into our forms. If you sign in
              through Google, we use your nickname and avatar for your JustU
              identity.
            </p>

            <h3 className="text-lg font-medium mt-4 mb-2">
              B. Things Your Device Whispers Automatically
            </h3>
            <p>
              Your device tells us about your system, IP address, cookies,
              browsing behavior, and how you interact with the Service.
            </p>

            <h3 className="text-lg font-medium mt-4 mb-2">
              C. Payment-Related Data
            </h3>
            <p>
              Payment details go directly to external providers; we keep only
              the transaction record.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              3. Why We Use This Information
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>To operate and improve the JustU platform</li>
              <li>To personalize your experience</li>
              <li>To communicate updates or alerts</li>
              <li>To prevent fraud, abuse, or violations</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              4. Who Sees Your Information
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Affiliated companies</li>
              <li>Service partners & processors</li>
              <li>Public content you intentionally share</li>
              <li>Your contacts inside the app</li>
              <li>External websites you navigate to</li>
              <li>Aggregated analytics reports</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              5. Your Rights
            </h2>
            <p>
              You may request corrections, deletions, data copies, or marketing
              opt-outs.
            </p>
            <p className="mt-2">
              Contact us:
              <span className="font-semibold"> justu.feedback@gmail.com</span>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              6. How We Guard Your Data
            </h2>
            <p>
              We apply technical and administrative protections. You can help by
              using a strong password. Deleted accounts are erased or anonymized
              unless required for legal reasons.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              7. About Minors
            </h2>
            <p>
              JustU is strictly for ages **18+**. We do not knowingly collect
              data from minors.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              8. Data Storage Location
            </h2>
            <p>
              Your information may be stored in Singapore or other regions where
              partners operate. We apply the same protections regardless of
              storage location.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              9. Policy Updates
            </h2>
            <p>
              We may update this policy periodically. Continued use after
              updates means acceptance of the revised version.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-3 text-gray-900">
              10. Contact Us
            </h2>
            <p>For any questions or privacy-related requests:</p>
            <p className="font-semibold text-gray-900 mt-1">
              📧 justu.feedback@gmail.com
            </p>
          </section>
        </div>

        <div className="text-center mt-12">
          <Link
            to="/"
            className="inline-block text-blue-600 hover:text-blue-700 underline text-lg"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
