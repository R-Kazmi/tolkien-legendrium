import { neon } from "@neondatabase/serverless";

// Likes and fun facts. Visitors are anonymous: the browser keeps a random id, so this is
// a friendly guest book, not an account system.
const sql = neon(process.env.DATABASE_URL!);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NOBODY = "00000000-0000-4000-8000-000000000000";
const bad = (message: string, status = 400) => Response.json({ error: message }, { status });

async function snapshot(visitor: string) {
  const [likes, facts] = await Promise.all([
    sql`select count(*)::int as n, coalesce(bool_or(visitor_id = ${visitor}::uuid), false) as mine from site_likes`,
    sql`
      select f.id::int as id, f.parent_id::int as "parentId", f.author, f.body, f.created_at as "createdAt",
             (f.visitor_id = ${visitor}::uuid) as own,
             coalesce(sum(v.value), 0)::int as score,
             coalesce(max(v.value) filter (where v.visitor_id = ${visitor}::uuid), 0)::int as mine
      from fun_facts f
      left join fact_votes v on v.fact_id = f.id
      group by f.id
      order by f.created_at desc
      limit 400`,
  ]);
  return { likes: likes[0].n as number, liked: likes[0].mine as boolean, facts };
}

export async function GET(request: Request) {
  const v = new URL(request.url).searchParams.get("v") ?? "";
  try {
    return Response.json(await snapshot(UUID.test(v) ? v : NOBODY));
  } catch {
    return bad("The guest book is unreachable just now.", 503);
  }
}

export async function POST(request: Request) {
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return bad("Bad request."); }
  const visitor = String(input.visitor ?? "");
  if (!UUID.test(visitor)) return bad("Missing visitor id.");

  try {
    if (input.action === "like") {
      const gone = await sql`delete from site_likes where visitor_id = ${visitor}::uuid returning 1`;
      if (!gone.length) await sql`insert into site_likes (visitor_id) values (${visitor}::uuid) on conflict do nothing`;
    } else if (input.action === "fact") {
      const author = String(input.author ?? "").trim().slice(0, 40);
      const body = String(input.body ?? "").trim().slice(0, 1200);
      if (!author) return bad("Tell us what to call you.");
      if (body.length < 3) return bad("That fact is a little short.");
      const recent = await sql`select count(*)::int as n from fun_facts where visitor_id = ${visitor}::uuid and created_at > now() - interval '1 minute'`;
      if (recent[0].n >= 4) return bad("Slow down a little, and try again in a minute.", 429);
      let parent: number | null = null;
      if (input.parentId != null) {
        const p = await sql`select id::int as id, parent_id::int as "parentId" from fun_facts where id = ${Number(input.parentId)}`;
        if (!p.length) return bad("That fact has gone.", 404);
        parent = (p[0].parentId as number | null) ?? (p[0].id as number); // replies stay one level deep
      }
      await sql`insert into fun_facts (parent_id, visitor_id, author, body) values (${parent}, ${visitor}::uuid, ${author}, ${body})`;
    } else if (input.action === "vote") {
      const id = Number(input.id), value = Number(input.value);
      if (!Number.isInteger(id) || ![1, -1, 0].includes(value)) return bad("Bad vote.");
      if (value === 0) await sql`delete from fact_votes where fact_id = ${id} and visitor_id = ${visitor}::uuid`;
      else await sql`insert into fact_votes (fact_id, visitor_id, value) values (${id}, ${visitor}::uuid, ${value}) on conflict (fact_id, visitor_id) do update set value = excluded.value`;
    } else if (input.action === "remove") {
      await sql`delete from fun_facts where id = ${Number(input.id)} and visitor_id = ${visitor}::uuid`;
    } else return bad("Unknown action.");
    return Response.json(await snapshot(visitor));
  } catch {
    return bad("The guest book is unreachable just now.", 503);
  }
}
