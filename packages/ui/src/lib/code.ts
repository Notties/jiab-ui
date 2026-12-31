/** Room codes: letters turn big, spaces and dashes go away, and O counts as 0. */
export const normalizeCode = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0");
