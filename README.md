# 2048 duels

2048 but you duel someone. same tile spawns for both players, first to 2048 wins, or more points when someone runs out of moves.

## features

- online lobby with flags, best score next to names, skeleton loading rows
- invite anyone who's on, y/n to accept/decline, 1-9 keys to invite
- bots if nobody's around (milo easy, sana normal, vex hard, they trash talk)
- synced 3-2-1 countdown, same spawns, points decide who wins if someone dies
- chat + emote picker mid game, profanity filtered both ways
- rematch voting (1/2, cancel window), series score, chat stays between matches, rematch toast if rival went back to lobby
- resign, offer draw, inactivity timer so afk players lose
- history + stats tabs
- keyboard/wasd/swipe, mobile layout, scales up on big screens

## how it works

plain html/css/js, no build step, no backend. multiplayer is peerjs (webrtc): one tab hosts the lobby and relays invites, duels connect directly between players. both sides share a seed so spawns match, only scores sync. bots are a fake local connection running a board heuristic, so rematch/chat/countdown all reuse the human code.

services: peerjs cloud for signalling, flagcdn for flags, google fonts. everything else (best score, history, stats, theme) is localstorage.

the hard parts were lobby host election/handover, rematch race conditions (both cancelling at the last second), and making bots realistic.

known limits: scores are client-trusted so console cheating is possible, and some networks block webrtc.

serve the folder with anything static and open it. needs internet for peerjs.

by vihar modugula
