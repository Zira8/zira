export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Contact <span className="gold-text">Us</span></h1>
      <div className="border border-white/10 rounded-lg p-6 bg-white/[0.02] space-y-4">
        <p className="text-neutral-400">For inquiries, support, or partnership opportunities, please reach out to us.</p>
        <div><p className="text-sm text-neutral-500">Email</p><p className="text-white">support@zira.com</p></div>
        <div><p className="text-sm text-neutral-500">Phone</p><p className="text-white">+60 12-345 6789</p></div>
        <div><p className="text-sm text-neutral-500">Business Hours</p><p className="text-white">Monday - Friday, 9:00 AM - 6:00 PM (MYT)</p></div>
      </div>
    </div>
  );
}
