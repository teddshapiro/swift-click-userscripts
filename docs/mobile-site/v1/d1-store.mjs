// D1 adapter; bind the actual platform-provisioned database server-side.
export const MIGRATION = "CREATE TABLE IF NOT EXISTS organizer_snapshot (slot INTEGER PRIMARY KEY CHECK(slot=1), generated_at TEXT NOT NULL, payload TEXT NOT NULL)";
export function createD1Store(db) {
  if(!db?.prepare)throw new Error('Database binding unavailable');
  return {
    async read(){
      const row=await db.prepare('SELECT payload FROM organizer_snapshot WHERE slot=1').first();
      return row?JSON.parse(row.payload):null;
    },
    async replaceIfNewer(snapshot){
      const payload=JSON.stringify(snapshot);
      // Canonical UTC timestamps sort chronologically. Identical retry is safe;
      // conflicting payloads at the same timestamp are not accepted.
      const result=await db.prepare("INSERT INTO organizer_snapshot(slot,generated_at,payload) VALUES(1,?,?) ON CONFLICT(slot) DO UPDATE SET generated_at=excluded.generated_at,payload=excluded.payload WHERE excluded.generated_at > organizer_snapshot.generated_at OR (excluded.generated_at = organizer_snapshot.generated_at AND excluded.payload = organizer_snapshot.payload)")
        .bind(snapshot.generatedAt,payload).run();
      if(result.success!==true || typeof result.meta?.changes!=='number')throw new Error('Unconfirmed write');
      return result.meta.changes===1;
    }
  };
}
