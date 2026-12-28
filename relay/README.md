# Relay for playing together

The game is a set of plain files, so two phones need somewhere to meet. This is that place: it passes messages between the phones in one world, and keeps nothing.

## Put it on Cloudflare

1. Make a free Cloudflare account.
2. In this folder, run `npm install`, `npx wrangler login` and `npm run deploy`. It prints an address ending in `workers.dev`.
3. Put that address in `relay.js`, one folder up, starting with `wss://` instead of `https://`, and publish the game. The "Invite a friend" button appears once it is there.

If the game moves to another web address, add it to `ORIGINS` in `wrangler.jsonc`. Only pages from those addresses can connect.

## What it costs

At five messages a second for each player, one person playing for an hour uses about 900 of the 100,000 requests that [Cloudflare's free plan](https://developers.cloudflare.com/durable-objects/platform/pricing) allows each day. Past the limit, playing together stops until midnight UTC, and the game carries on alone.

## Try it at home

`npm install`, then `npm run local`, and open http://localhost:8787/?relay=ws://localhost:8787 in two browser windows. The `relay` part of the address only works on localhost.

`npm test` checks a relay that is already running. `npm run dev` runs the Cloudflare version on your own computer.
