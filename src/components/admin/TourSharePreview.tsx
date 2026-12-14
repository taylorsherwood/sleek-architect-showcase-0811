import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import { homeCount, TOUR_SHARE_TITLE } from "@/lib/tourSharing";

export default function TourSharePreview({ photo, count }: { photo: string | null; count: number }) {
  return <section className="mb-10 border-t border-border pt-7" aria-label="Tour sharing preview">
    <div className="grid gap-6 md:grid-cols-[360px_1fr] md:items-center">
      <div className="overflow-hidden bg-[#303030] text-white">
        {photo ? <img src={photo} alt="First property in the sharing preview" className="aspect-[3/1] w-full object-cover" /> : <div className="flex aspect-[3/1] items-center justify-center bg-secondary text-sm text-muted-foreground">Add a photo to the first property</div>}
        <div className="relative px-5 pb-5 pt-9">
          <img src={taylorPortrait.url} alt="Taylor Sherwood" className="absolute -top-7 left-5 h-14 w-14 rounded-full border-4 border-white object-cover" />
          <p className="text-sm">Taylor Sherwood</p>
          <p className="mt-1 text-xs text-white">Echelon Property Group · {homeCount(count)}</p>
          <p className="mt-5 font-display text-xl leading-snug">{TOUR_SHARE_TITLE}</p>
          <p className="mt-2 text-[10px] text-white">www.echelonpropertygroup.com</p>
        </div>
      </div>
      <div>
        <h2 className="font-display text-2xl text-architectural">Sharing preview</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The first property's photo, your portrait, and the home count appear in the branded preview. Buyer names and private notes are never included.</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Publish the tour here, then publish the website before sharing. Publish the website again after changing the first photo or property order. Apple controls the final card layout and may retain an older preview.</p>
      </div>
    </div>
  </section>;
}