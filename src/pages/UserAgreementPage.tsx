import { Link } from "react-router-dom";

export default function UserAgreementPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 sm:p-10">
        
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6 text-center">
          User Agreement
        </h1>

        {/* <p className="text-gray-500 text-center mb-10">
          Last updated: <span className="font-medium text-gray-700">January 2025</span>
        </p> */}

        {/* ================================
              FORMATTED CONTENT
        ================================= */}
        <div className="space-y-8 text-gray-700 leading-relaxed">

          <section>
            <p>
              Welcome to JustU — a digital universe crafted and operated by
              MUKTA COURIER SERVICES. These Terms form the foundation of your
              journey with us. By using the Service, you accept these Terms. If
              you do not agree, you may stop using the Service at any time.
            </p>
          </section>

          {/* 1 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              1. Who May Enter
            </h2>
            <p>
              JustU is strictly for adults (18+). Minors are not permitted to
              create accounts or use the platform. If you represent a company,
              you must have the authority to bind it legally. By joining JustU,
              you confirm that you are legally competent and compliant with
              applicable laws.
            </p>
          </section>

          {/* 2 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              2. Your License to Explore
            </h2>
            <p>
              We grant you a personal, non-transferable, revocable, worldwide,
              non-commercial license to use JustU. Some updates may install
              automatically. You may not copy, distribute, reverse-engineer,
              or tamper with the Service unless explicitly permitted.
            </p>
          </section>

          {/* 3 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              3. What You Share With Us
            </h2>
            <p>
              You own the content you create — photos, videos, posts, messages.
              By sharing content on JustU, you grant us a broad license to host,
              display, reproduce, modify, adapt, distribute, and promote the
              Service.
            </p>
            <p className="mt-3">
              Public or shared content may be used more widely by us or our
              partners. You also agree that:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>You’re responsible for your content.</li>
              <li>We may show advertisements within the app.</li>
              <li>Feedback you give may be used without compensation.</li>
              <li>You will receive essential service-related communications.</li>
            </ul>
          </section>

          {/* 4 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              4. The Mosaic of Others’ Content
            </h2>
            <p>
              You may see content created by other users. We may remove
              inappropriate content, but we do not monitor everything. We do not
              guarantee accuracy, safety, or reliability of user-generated
              content. Your judgment is your own responsibility.
            </p>
          </section>

          {/* 5 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              5. Privacy Still Matters
            </h2>
            <p>
              Use of JustU is governed by our Privacy Policy. By using the
              Service, you acknowledge and accept that policy.
            </p>
          </section>

          {/* 6 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              6. Respecting Digital Boundaries
            </h2>
            <p>You agree NOT to share:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Illegal content</li>
              <li>Hate speech or harassment</li>
              <li>Sexually explicit or harmful material</li>
              <li>Content infringing on rights of others</li>
            </ul>
            <p className="mt-4">You may NOT:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Hack, break into accounts, or spread malware</li>
              <li>Scrape or harvest user data</li>
              <li>Disrupt or manipulate the Service</li>
              <li>Run unauthorized bots or scripts</li>
            </ul>
            <p className="mt-3">
              Violations may result in warnings, restrictions, or account
              removal.
            </p>
          </section>

          {/* 7 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              7. Copyright Guardianship
            </h2>
            <p>
              Share only what you have rights to share. If you believe your
              intellectual property is violated, you may report it using our
              complaint process. Repeat offenders may face account restrictions.
            </p>
          </section>

          {/* 8 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              8. Keeping the Network Safe
            </h2>
            <p>
              You agree not to exploit JustU technologically — including
              probing vulnerabilities, intercepting data, or accessing areas you
              are not authorized to access. We may monitor for misuse and
              cooperate with authorities where legally necessary.
            </p>
          </section>

          {/* 9 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              9. Your Account, Your Responsibility
            </h2>
            <p>
              Protect your login details. You agree to:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Use strong passwords</li>
              <li>Maintain only one account unless approved</li>
              <li>Not transfer or sell your account</li>
              <li>Notify us if your account is compromised</li>
            </ul>
            <p className="mt-3">
              We are not liable for losses due to your failure to secure your
              own account.
            </p>
          </section>

          {/* 10 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              10. Purchases & Virtual Goods
            </h2>
            <p>
              JustU may offer in-app purchases, coins, gifts, and virtual
              items. These are processed by external providers (Apple, Google,
              etc.). Purchases are generally non-refundable.
            </p>
            <p className="mt-2">
              Virtual goods may change or be removed at any time.
            </p>
            <p className="mt-2">
              If you’re below your country’s age of majority, parental/guardian
              consent is required for purchases.
            </p>
          </section>

          {/* 11 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              11. The “As-Is” Nature of JustU
            </h2>
            <p>
              JustU is provided as-is. We do not guarantee:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Error-free performance</li>
              <li>Uninterrupted service</li>
              <li>Accuracy of content</li>
              <li>Complete security against all threats</li>
            </ul>
          </section>

          {/* 12 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              12. Limits on Liability
            </h2>
            <p>
              To the fullest extent permitted by law, JustU is not liable for:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Loss of profits</li>
              <li>Loss of data</li>
              <li>Loss of reputation</li>
              <li>Indirect or incidental damages</li>
            </ul>
          </section>

          {/* 13 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              13. Disputes & Governing Law
            </h2>
            <p>
              These Terms follow the laws of Hong Kong. Disputes that cannot be
              resolved informally must be arbitrated in Hong Kong, and the
              resulting decision is final.
            </p>
          </section>

          {/* 14 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              14. Final Notes & Changes
            </h2>
            <p>
              We may revise these Terms at any time. Continued use means you
              accept the updated version. If any clause becomes invalid, the
              remaining terms remain enforceable.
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
