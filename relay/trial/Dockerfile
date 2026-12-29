# The game and its relay in one small box, for trying it with real phones. Built by compose.yaml beside this
FROM node:24-alpine
WORKDIR /game/relay
COPY relay/package.json relay/package-lock.json ./
RUN npm ci --omit=dev --omit=optional --ignore-scripts
COPY relay/local.mjs relay/room.js relay/lobby.js relay/herd.js relay/camps.js ./
COPY *.js *.html *.webmanifest *.mp3 CREDITS.txt ../
COPY icons ../icons
ENV TRIAL=1 PORT=8787
USER node
CMD ["node","local.mjs"]
