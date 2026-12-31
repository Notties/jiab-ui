/** Why a file did not get in. */
export type PhotoProblem = "type" | "size" | "count";

/** Takes the files that fit: pictures, not too large, and no more than there is room for. The same file twice counts once. */
export function takePhotos(now: readonly File[], more: readonly File[], { max, maxSize }: { max: number; maxSize?: number }): { files: File[]; problem?: { kind: PhotoProblem; name: string } } {
  // with room for one, the new one takes its place
  const files = max === 1 ? [] : [...now];
  let problem: { kind: PhotoProblem; name: string } | undefined;
  for (const file of more) {
    if (files.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) continue;
    const kind = !file.type.startsWith("image/") ? "type" : maxSize && file.size > maxSize ? "size" : files.length >= max ? "count" : null;
    if (kind) problem ??= { kind, name: file.name };
    else files.push(file);
  }
  return { files: files.length || max > 1 ? files : [...now], problem };
}

/** Bytes the way people say them, such as "5 MB". */
export const sizeOf = (bytes: number) => (bytes >= 1_000_000 ? `${Math.round(bytes / 100_000) / 10} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`);
