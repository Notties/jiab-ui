export interface ExampleDoc {
  /** Name of the exported example in src/demos/<slug>.tsx. The page shows it, and cuts its code out of that file. */
  name: string;
  title: string;
  text?: string;
  /** One under the other, instead of side by side. */
  stack?: boolean;
  /** Less room beside it, for something that needs the width. */
  wide?: boolean;
}

export interface ComponentDoc {
  /** File in packages/ui/src/components, when it is not called like the page. */
  file?: string;
  examples: readonly ExampleDoc[];
  /** What to import. Their props are listed on the page. */
  parts: readonly string[];
  /** Plain types that people fill in, such as one option of a list. */
  types?: readonly string[];
  /** A hook on the page has no props table, but does have an import. */
  hooks?: readonly string[];
  tips?: readonly string[];
  keyboard?: string;
  reader?: string;
  touch?: string;
}
