const btn = 'inline-block rounded-[10px] border px-4 py-2 text-sm font-semibold hover:brightness-125'
export default function InfoCards() {
  return (
    <section className="mx-auto mt-12 mb-7 grid max-w-6xl gap-4 px-5 md:grid-cols-3">
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">How tiers work</h3>
        <p className="mb-3.5 text-[15px] text-mute">Decks are ranked by tournament results and local meta share. Tier 1 is the strongest; “Under Observation” decks are new and still being tested.</p>
        <a href="#" className={`${btn} border-line`}>Read methodology</a>
      </div>
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">Community · ThomazTCG</h3>
        <p className="mb-3.5 text-[15px] text-mute">Our collaborator hosts the Malaysian Union Arena Discord and a card shop on Shopee.</p>
        <div className="flex gap-2">
          <a href="#" className={`${btn} border-accent bg-accent text-white`}>Join Discord</a>
          <a href="#" className={`${btn} border-line`}>Shopee</a>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-panel p-5">
        <h3 className="mb-2 font-semibold">Built by Ba Jiao Yu</h3>
        <p className="mb-3.5 text-[15px] text-mute">SingleDogK is a fan-made project. If it helps you, consider supporting development.</p>
        <a href="#" className={`${btn} border-line`}>Facebook page</a>
      </div>
    </section>
  )
}