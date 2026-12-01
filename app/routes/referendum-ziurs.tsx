import { articleMeta } from "~/utils/seo";
import { ZiursPage } from "~/ui/pages/ZiursPage/ZiursPage";

// Stran o referendumu o ZIURS (6. 12. 2026), le v slovenščini. Po
// referendumu jo posodobi z izidom ali umakni.
export const meta = articleMeta({
  title: "Referendum o ZIURS 6. 12. 2026: kdo pridobi in kdo tvega",
  description:
    "Razvojni zakon ZIURS na enem mestu: kaj prinaša gospodinjstvom, zaposlenim, podjetnikom in upokojencem, koliko stane državo in kaj trdita obe strani. Z izračunom za tvoj primer.",
});

export default function ReferendumZiurs() {
  return <ZiursPage />;
}
