import CoffeeOrder from "./CoffeeOrder";
import DragHint from "./DragHint";
import MonumentPicker from "./MonumentPicker";
import RedButton from "./RedButton";
import SendButton from "./SendButton";

/** Adanın altındaki küçük oyun: her projenin kendine ait bir dokunuşu var. */
export default function IslandControls({ slug }) {
  switch (slug) {
    case "cv-olusturucu":
      return <DragHint />;
    case "anit-ustasi":
      return <MonumentPicker />;
    case "kahve-ortami":
      return <CoffeeOrder />;
    case "kirmizi-buton":
      return <RedButton />;
    case "kor-kalesi":
      return <SendButton island={slug} type="fire" label="Ejderhaya ateş et" />;
    case "karayel":
      return <SendButton island={slug} type="strike" label="Şimşek çaktır" />;
    default:
      return null;
  }
}
