export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Privacy <span className="gold-text">Policy</span></h1>
      <div className="prose prose-invert max-w-none text-neutral-400">
        <p className="mb-4">Zira is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your information.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">Information We Collect</h2>
        <p className="mb-4">We collect your name, email, phone, bank details, and usage data to provide our services. We do not sell your data to third parties.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">Security</h2>
        <p className="mb-4">We use industry-standard encryption, bcrypt password hashing, and secure database practices. Your data is stored in secure cloud infrastructure.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">Your Rights</h2>
        <p className="mb-4">You may request access to, correction of, or deletion of your personal data at any time by contacting our support team.</p>
      </div>
    </div>
  );
}
