# Voxel digging test

A standalone page, not part of the game. Nothing here is loaded by `index.html` at the top of the repo.

**How it works.** The normal height-grid ground is never edited. `voxel.js` stores only the dug-out air, as a smooth
distance field in 4 m chunks (25 cm voxels) that exist only where someone dug. The ground shader skips pixels where the
surface has been dug, and the walls of the dug space are drawn as a separate smooth mesh. A spot is solid when it is below the
ground height and has not been dug. Walking, stand-in animals and digging all ask that one question.

**Digs only ever add air**, so they can arrive in any order and every copy still matches. Putting earth back would break that
and would need a server to fix the order.

- `index.html`, `main.js`: the page. `land.js`: one 64 m patch using the game's land formula. `worker.js`: background shapes.
- `server.mjs`: test server. `npm install && npm start`, then open the address it prints. Add `/?want=digs` to the
  `ws://` address to be sent 8-byte digs instead of finished shapes. It keeps everything in memory, has no log-in, and is for testing only.

**Measured on a cloud machine, not a phone** (62 digs, middle value / worst): dig and mesh 1.4 / 10 ms; with a worker the page
itself is busy 0.3 / 1 ms; one dig's shape is 24 / 99 KB against 8 bytes for the dig. "Is this solid?" costs about 0.1 to 0.2 µs.

**Not done:** flooding, putting earth back, cave-ins, mounds above ground, the game's own animals, AR, other players' bodies.
