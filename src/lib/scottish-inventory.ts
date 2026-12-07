// Read complete inventories before planning writes. A later-page failure must
// abort the sync rather than make occupied identities appear available.
export const SCOTTISH_INVENTORY_PAGE_SIZE = 1000;

export async function readScottishInventory<T>(
  readPage: (from: number, to: number) => PromiseLike<{
    data: T[] | null;
    error: { message: string } | null;
  }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += SCOTTISH_INVENTORY_PAGE_SIZE) {
    const { data, error } = await readPage(from, from + SCOTTISH_INVENTORY_PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    if (data === null) throw new Error("Scottish inventory returned no data");
    rows.push(...data);
    if (data.length < SCOTTISH_INVENTORY_PAGE_SIZE) return rows;
  }
}