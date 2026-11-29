import { ImageInput } from "@/components/admin/ImageInput";
import { saveStrategyCards } from "@/app/admin/(protected)/home/actions";
import type { StrategyCard } from "@/lib/strategy-cards";

export function StrategyCardsEditor({ cards }: { cards: StrategyCard[] }) {
  return (
    <form action={saveStrategyCards} className="space-y-6">
      <h2 className="text-lg font-semibold text-[#1a1d21]">Strategy cards</h2>

      {cards.map((card, i) => (
        <fieldset key={i} className="space-y-3 rounded-xl border border-[#e3e3e3] bg-white p-4">
          <legend className="px-2 text-sm font-semibold text-[#1a1d21]">Card {i + 1}</legend>

          <label className="block text-sm font-medium text-[#1a1d21]">
            Title
            <input
              name={`title${i}`}
              defaultValue={card.title}
              className="mt-1 w-full rounded-lg border border-[#e3e3e3] p-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-[#1a1d21]">
            Description
            <textarea
              name={`description${i}`}
              defaultValue={card.description}
              rows={2}
              className="mt-1 w-full rounded-lg border border-[#e3e3e3] p-2 text-sm"
            />
          </label>

          <ImageInput
            name={`image${i}`}
            label="Card image"
            defaultValue={card.image}
            maxChars={250_000}
            help="Landscape image recommended. Images Firestore mein save hongi, isliye chhoti rakhein."
          />
        </fieldset>
      ))}

      <button type="submit" className="rounded-lg bg-[#1a1d21] px-5 py-2 text-sm text-white">
        Save cards
      </button>
    </form>
  );
}
