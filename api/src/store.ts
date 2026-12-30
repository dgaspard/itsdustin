export type Row = { pk: string; rk: string; etag?: string; [field: string]: string | number | undefined };

export interface Store {
  list(pk?: string): Promise<Row[]>;
  get(pk: string, rk: string): Promise<Row | null>;
  /** Returns false when the row already exists. */
  insert(row: Row): Promise<boolean>;
  /** Replaces the row only if it is unchanged since it was read. */
  replace(row: Row): Promise<boolean>;
  remove(pk: string, rk: string): Promise<void>;
}

export function memoryStore(): Store {
  const rows = new Map<string, Row>();
  let version = 0;
  const key = (pk: string, rk: string) => `${pk}|${rk}`;
  const put = (row: Row) => rows.set(key(row.pk, row.rk), { ...row, etag: String(++version) });
  return {
    async list(pk) {
      return [...rows.values()].filter((row) => !pk || row.pk === pk).map((row) => ({ ...row }));
    },
    async get(pk, rk) {
      const row = rows.get(key(pk, rk));
      return row ? { ...row } : null;
    },
    async insert(row) {
      if (rows.has(key(row.pk, row.rk))) return false;
      put(row);
      return true;
    },
    async replace(row) {
      if (rows.get(key(row.pk, row.rk))?.etag !== row.etag) return false;
      put(row);
      return true;
    },
    async remove(pk, rk) {
      rows.delete(key(pk, rk));
    },
  };
}

/** Minimal Azure Table Storage client for a table URL that carries a SAS token. */
export function tableStore(tableUrl: string): Store {
  const url = new URL(tableUrl);
  const table = url.pathname.slice(1);
  const sas = url.search.slice(1);
  const entity = (pk: string, rk: string) => `${table}(PartitionKey='${encodeURIComponent(pk)}',RowKey='${encodeURIComponent(rk)}')`;

  async function send(method: string, path: string, { query = "", body, headers = {} }: { query?: string; body?: unknown; headers?: Record<string, string> } = {}) {
    const response = await fetch(`${url.origin}/${path}?${query}${query ? "&" : ""}${sas}`, {
      method,
      headers: {
        Accept: "application/json;odata=minimalmetadata",
        "x-ms-version": "2020-12-06",
        "x-ms-date": new Date().toUTCString(),
        ...(body ? { "Content-Type": "application/json", Prefer: "return-no-content" } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10_000),
    });
    return response;
  }
  // Never include the URL in errors, because it contains the SAS token.
  const fail = (action: string, status: number) => new Error(`Table storage ${action} failed with ${status}`);
  const toRow = ({ PartitionKey, RowKey, Timestamp, ...rest }: Record<string, any>): Row => {
    const row: Row = { pk: PartitionKey, rk: RowKey, etag: rest["odata.etag"] };
    for (const [name, value] of Object.entries(rest)) if (!name.includes("@") && !name.startsWith("odata.")) row[name] = value;
    return row;
  };
  const toEntity = ({ pk, rk, etag, ...rest }: Row) => ({ PartitionKey: pk, RowKey: rk, ...rest });

  return {
    async list(pk) {
      const rows: Row[] = [];
      let next = "";
      do {
        const params = new URLSearchParams(next);
        if (pk) params.set("$filter", `PartitionKey eq '${pk}'`);
        const response = await send("GET", `${table}()`, { query: params.toString() });
        if (!response.ok) throw fail("list", response.status);
        rows.push(...((await response.json()) as { value: Record<string, any>[] }).value.map(toRow));
        const nextPk = response.headers.get("x-ms-continuation-NextPartitionKey");
        const nextRk = response.headers.get("x-ms-continuation-NextRowKey");
        next = nextPk ? new URLSearchParams({ NextPartitionKey: nextPk, ...(nextRk ? { NextRowKey: nextRk } : {}) }).toString() : "";
      } while (next);
      return rows;
    },
    async get(pk, rk) {
      const response = await send("GET", entity(pk, rk));
      if (response.status === 404) return null;
      if (!response.ok) throw fail("get", response.status);
      const row = toRow((await response.json()) as Record<string, any>);
      return { ...row, etag: response.headers.get("etag") ?? row.etag };
    },
    async insert(row) {
      const response = await send("POST", table, { body: toEntity(row) });
      if (response.status === 409) return false;
      if (!response.ok) throw fail("insert", response.status);
      return true;
    },
    async replace(row) {
      const response = await send("PUT", entity(row.pk, row.rk), { body: toEntity(row), headers: { "If-Match": row.etag ?? "*" } });
      if (response.status === 412 || response.status === 404) return false;
      if (!response.ok) throw fail("replace", response.status);
      return true;
    },
    async remove(pk, rk) {
      const response = await send("DELETE", entity(pk, rk), { headers: { "If-Match": "*" } });
      if (!response.ok && response.status !== 404) throw fail("delete", response.status);
    },
  };
}
