# The keeper: animals run by a server

Without a keeper, each player's phone runs the animals nearest to it. With one, a server does, and phones only show them.

The keeper is the game itself (`life.js` and the rest, not a copy), started in Node with nobody playing and nothing drawn. It joins a world like a player, but in a seat of its own, and animals on its ground are handed to it. So a change to how animals behave reaches the server by restarting it with the new files.

- **Several places at once.** One keeper looks after a square about 100 metres across round the players in it. Start as many as there are likely to be groups of players far apart, up to eight. They share the groups out between them. Anyone out of reach of a keeper has their animals run by their own phone, as before.
- **Everyone has a list of animals to themselves** (`../herd.js`). The game has places for about 1,150 animals. The relay fills each phone's list, and each keeper's, with what is near it, so groups far apart don't use up each other's animals.
- **Each phone is sent only what is near it.** Where a player is goes only to those close enough to see them, and to their friends and team. Away from a keeper's ground, strangers are told of each other from a little further off, because phones have to know whose ground is whose.
- **Up to 200 players** (`CROWD` in `../room.js`) instead of eight. With more than eight, players hear nothing of each other until they are near or know each other. Each phone is given what its owner has built and what is near (`../camps.js`); the relay has the full list. If the keeper stops, nobody is sent away, and there is room for ten minutes for those who drop out to come back.
- **If it stops,** the phones take the animals over within a moment, and hand them back when it returns.
- **While nobody is there** the world waits, using next to nothing.
- **What an animal does to you** is still worked out on your own phone, which borrows it for as long as that takes, so there is no delay.

## Starting one

The relay and the keeper need the same secret of 24 characters or more. Never put it in the repository or in a web page: whoever has it can run every animal.

```
export KEEP=$(openssl rand -hex 24)
npm install
GAME=1 npm run local                                 # in one terminal
ROOM=<the world's name, after ?with= in the link> npm run keeper    # in another, with the same KEEP
```

`SAVE=/some/folder`, given to both the relay and the keeper, keeps the world there: the relay's file holds everything people have built, lit or painted, and the keeper's what lives where. Each is written every 20 seconds and when the keeper is told to stop, and opened again at the next start. Only one keeper writes at a time, so on one machine they can share the folder. If the file can't be read, the keeper stops and leaves it alone; the one from the start before is beside it, ending in `.old`. Without `SAVE`, the world is forgotten when the last keeper and player have gone.

`RELAY` is where the relay is, `ws://localhost:8787` if not given. `STATS=1` prints how hard it is working every ten seconds. The keeper only makes a connection out to the relay and listens for nothing. The Cloudflare version of the relay (`worker.js`) has no seats for keepers.

`player.mjs` is a pretend player for testing: `ROOM=... AT=30,20 node keeper/player.mjs`.

## Not done yet

- 200 is how many the relay has been tried with, using stand-ins that only walk. At most ten have run the whole game at once.
- With more than eight groups of players far apart, there aren't enough keepers to go round, and the phones of the rest run their own animals.
- What people have planted grows only while somebody is near. A fire with nobody near for ten minutes has gone out.
- The save is one copy on one disk. Backups are up to whoever runs the server.
- A phone has room for 400 pieces of wall, 80 fires and so on, counting its owner's and those nearby. A town bigger than that will have gaps in it.
- A phone can still take an animal over whenever it likes. The server doesn't yet check that it had reason to.
