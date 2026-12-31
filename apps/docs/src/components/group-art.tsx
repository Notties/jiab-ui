import { Art } from "./art";

const art = { basics: "otter", forms: "gecko", web: "elephant", party: "kitty", game: "buffalo", diagrams: "duck" } as const;

/** Every set of components has its own friend on top of the page. */
export const GroupArt = ({ id }: { id: keyof typeof art }) => <Art name={art[id]} eager />;
