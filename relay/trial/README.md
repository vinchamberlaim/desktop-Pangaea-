# A first try with two real phones

This runs the game and its relay on your own Ubuntu server, at a throwaway web address. The live game isn't touched, and playing together stays switched off there. You need no account, no web address of your own and no change to your router.

What it is given is small: four cores and 2 GB for the game, and no way out of its box to the internet. The only part that talks to the outside is Cloudflare's own program, which calls out.

## Set it up, once

    sudo apt update && sudo apt install -y git docker.io docker-compose-v2
    git clone --depth 1 https://github.com/vinchamberlaim/desktop-pangaea-.git ~/pangaea

If Docker is already on the server from somewhere else, leave `docker.io docker-compose-v2` out.

## Start it

    cd ~/pangaea && git pull
    sudo docker compose -f relay/trial/compose.yaml up -d --build
    sudo docker compose -f relay/trial/compose.yaml logs door | grep trycloudflare.com

The last line prints an address ending in `trycloudflare.com`. If it prints nothing, wait ten seconds and run it again.

## Try it

1. Turn wifi off on both phones, so they really come in from outside.
2. Open the address on the first phone. Choose "Invite a friend" and show the QR code.
3. Scan it with the second phone, and choose "Join them".
4. See whether you both see the same animals, whether each sees the other walk, and whether adding each other as friends works.
5. Lock one phone for a minute and open it again. It should come back by itself.

Anyone with the address can open it, so send it only to people you're trying it with. It's a new address to your phone, so it starts a new game: your real camp is safe, and what you do in the trial is lost when the address goes.

## Stop it

    sudo docker compose -f relay/trial/compose.yaml down

The address stops working at once, and is a different one next time. It doesn't start again by itself when the server restarts.

## What this can't tell you

[Cloudflare means these addresses for testing](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/): they come with no promise of staying up. For keeps, the server needs a web address of its own.
