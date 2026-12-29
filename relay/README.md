# Relay for playing together

The game is a set of plain files, so two phones need somewhere to meet. This is that place: it passes messages between the phones in one world, and keeps nothing.

It also knows who is online, for the Add friends list. Others see the name someone chose and nothing else: no address, no place, no lasting number. People find out more about each other only once both have said yes. Friends and teams are kept on each player's own phone, so clearing the browser's data loses them. The rules are in `lobby.js`.

There are two ways to run it. Pick one.

## On your own server

It needs Node 18 or newer, and a web address with https, because the game's page is on https and phones refuse a plain connection from there.

1. Copy this folder to the server and run `npm install --omit=dev`.
2. Start it with `ORIGINS=https://vinchamberlaim.github.io PORT=8787 node local.mjs`, and keep it running with whatever you use for that, such as systemd.
3. Point your web server's https address at that port, with WebSockets passed through. In Caddy the whole of it is `pangaea.example.com { reverse_proxy localhost:8787 }`, spread over three lines.
4. Put `wss://` and that address in `relay.js`, one folder up, and publish the game.

## On Cloudflare

1. Make a free Cloudflare account.
2. In this folder, run `npm install`, `npx wrangler login` and `npm run deploy`. It prints an address ending in `workers.dev`.
3. Put that address in `relay.js`, one folder up, starting with `wss://` instead of `https://`, and publish the game. The "Invite a friend" button appears once it is there.

If the game moves to another web address, add it to `ORIGINS` in `wrangler.jsonc`. Only pages from those addresses can connect.

## What Cloudflare costs

At five messages a second for each player, one person playing for an hour uses about 900 of the 100,000 requests that [Cloudflare's free plan](https://developers.cloudflare.com/durable-objects/platform/pricing) allows each day. Each look at the list of who is online costs little: with the page left open all hour, about 40 more. Past the limit, playing together stops until midnight UTC, and the game carries on alone.

## Try it with real phones

To try it from your own Ubuntu server at a throwaway address, without touching the live game, follow [trial/README.md](trial/README.md).

## Try it at home

`npm install`, then `npm run local`, and open http://localhost:8787/?relay=ws://localhost:8787 in two browser windows. The `relay` part of the address only works on localhost.

`npm test` checks a relay that is already running. `npm run dev` runs the Cloudflare version on your own computer.
