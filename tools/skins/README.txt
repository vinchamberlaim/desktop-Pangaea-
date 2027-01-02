How the creature skins in skins/ were made. These ran on a PC with a graphics card, beside a copy of this game in a folder called game:
  SOMEWHERE/scripts/  these files      SOMEWHERE/game/  the game      SOMEWHERE/work/  scratch
They need Python with numpy, opencv, pillow and playwright, and ComfyUI with Z-Image Turbo listening on port 8288.
tiles.py  makes the raw pictures of skin grain       fit.py   makes them repeat without a join -> skins/scale.webp and so on
bake.py   paints one body plan, or all of them: draws the game's own body, has the model paint skin over it, lays that back onto the body -> skins/p-PLAN.webp
shot.py, pair.py, walk.py, sheet.py   photograph the game's creatures without opening a window
