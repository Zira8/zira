export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">About <span className="gold-text">Zira</span></h1>
      <div className="prose prose-invert max-w-none">
        <p className="text-neutral-400 mb-4">Zira is a premium membership platform based in Malaysia, providing access to digital services, telecom solutions, and team-building opportunities through a transparent 8x8 matrix compensation plan.</p>
        <h2 className="text-xl font-semibold text-white mt-8 mb-4">Our Mission</h2>
        <p className="text-neutral-400 mb-4">To create a legal, transparent, and sustainable membership platform that empowers individuals to build their network while accessing quality digital products and services.</p>
        <h2 className="text-xl font-semibold text-white mt-8 mb-4">Our Values</h2>
        <ul className="list-disc list-inside text-neutral-400 space-y-2">
          <li>Transparency in all compensation calculations</li>
          <li>Legal compliance first</li>
          <li>Product and service-based revenue</li>
          <li>No guaranteed income claims</li>
          <li>Fair and equitable matrix placement</li>
        </ul>
      </div>
    </div>
  );
}
