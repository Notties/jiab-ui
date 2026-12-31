import { BalloonColorIcon, BoxColorIcon, FlagColorIcon, GamepadColorIcon, GlobeColorIcon, LaptopColorIcon, MapColorIcon, PaletteColorIcon, PencilColorIcon, StarColorIcon, TrophyColorIcon } from "@jiab-ui/react/icons";

const icons = { start: FlagColorIcon, foundations: PaletteColorIcon, components: BoxColorIcon, basics: StarColorIcon, forms: PencilColorIcon, web: GlobeColorIcon, party: BalloonColorIcon, game: TrophyColorIcon, diagrams: MapColorIcon, pages: LaptopColorIcon, examples: GamepadColorIcon };

/** The picture of a group of pages, the same in the menu, the search and the tabs on top. */
export function PartIcon({ id, className }: { id: string; className?: string }) {
  const Icon = icons[id as keyof typeof icons];
  return <Icon className={className} />;
}
