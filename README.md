# Arda: the whole tale

An unofficial journey through Tolkien's legendarium, told in one continuous scroll, from the Music of creation to the last ship into the West. A 3D scene behind the text changes as the story moves.

**Live site:** https://eru-iluvatar.netlify.app/

## What's in it

- **The story**, in a prologue, six chapters and an afterword: the Music, the Two Trees, the First, Second and Third Ages, and the Grey Havens.
- **3D scenes** that follow the scroll, with characters, creatures and ships: Ungoliant and the Trees, Fingolfin and Morgoth, the fall of Númenor, Bag End, the bridge of Khazad-dûm, Mount Doom and more.
- **Longer reads** on the great tales and the main characters.
- **Maps** that draw Thorin's road and the road of the Ring as you scroll.
- **Small things to play with:** the Rings of Power, the Doors of Durin, and a quiet chord for each chapter (sound is off by default).
- **A guest book** where visitors can like the site, add fun facts, reply and vote. There are no accounts; the browser keeps a random visitor id.

## Built with

- [Next.js](https://nextjs.org/) 16, React 19 and TypeScript
- [Three.js](https://threejs.org/) for the scenes, built in code with no model files
- [Neon](https://neon.tech/) Postgres for the guest book
- Netlify for hosting

## Run it locally

You need Node.js 20.9 or later and a Postgres database on Neon.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root:

   ```bash
   DATABASE_URL="your Neon connection string"
   # Optional: a direct connection, used for migrations when present
   DATABASE_URL_UNPOOLED="your unpooled Neon connection string"
   ```

3. Create the tables:

   ```bash
   npm run db:migrate
   ```

4. Start the site at http://localhost:3000:

   ```bash
   npm run dev
   ```

For a production build, run `npm run build` and then `npm start`. When deploying, set `DATABASE_URL` in your host's environment.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/Journey.tsx` | The page: story text, maps, reader and toolbar |
| `app/world.ts` | The 3D sets, sky, camera path and render loop |
| `app/cast.ts` | The characters, creatures and ships in each scene |
| `app/state.ts` | State shared between the page and the 3D world |
| `app/data.tsx`, `tales.ts`, `people.ts`, `powers.ts` | The lore |
| `app/Community.tsx` | Likes and fun facts |
| `app/api/community/route.ts` | The guest book API |
| `db/` | SQL migrations and the script that applies them |
| `previous-version/` | An earlier version of the site, kept for reference |

Scenes are tied to story time: elements with a `data-t` value mark moments on the page, and the camera, sky and cast all read from that same number.

## Corrections

If you spot a mistake in the lore, please open an issue, ideally with the book and chapter.

## Support

If you enjoy it, you can [buy me a coffee](https://kamzi1.gumroad.com/l/coffee).

## Disclaimer

This is a fan project with no ties to the Tolkien Estate or any studio. The summaries are written fresh rather than quoted.
