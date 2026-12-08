export const journal = "wga.guest-transfer.undo.v1";
export function hasTransfer(storage) {
  return storage.getItem(journal) !== null;
}
