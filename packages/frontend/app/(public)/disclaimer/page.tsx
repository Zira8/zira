export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Income <span className="gold-text">Disclaimer</span></h1>
      <div className="prose prose-invert max-w-none text-neutral-400">
        <div className="border border-gold-500/20 bg-gold-500/5 rounded-lg p-6 mb-6">
          <p className="text-gold-400 font-medium mb-2">Important Notice</p>
          <p className="text-sm">The income examples and projections shown on this platform are for illustrative purposes only. They do not represent a guarantee of earnings.</p>
        </div>
        <p className="mb-4">Any earnings or income statements, or examples shown on our website, are estimates of what may be possible. There is no assurance that examples of past earnings can be duplicated in the future.</p>
        <p className="mb-4">Your level of success in attaining results depends on many factors including your skill, knowledge, ability, dedication, business acumen, network, and financial situation.</p>
        <p className="mb-4">Because these factors differ according to each individual, we cannot guarantee your success or income level. You are solely responsible for your actions and results.</p>
      </div>
    </div>
  );
}
