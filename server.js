const express = require("express");
const { WebSocketServer } = require("ws");
const app = express();
const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
  console.log("Signaling server running on port", port);
});

const wss = new WebSocketServer({ server });

let rooms = {};

wss.on("connection", ws => {
  ws.on("message", msg => {
    const data = JSON.parse(msg);

    if (data.type === "create") {
      rooms[data.room] = ws;
      ws.send(JSON.stringify({ type: "created" }));
    }

    if (data.type === "join") {
      const host = rooms[data.room];
      if (!host) {
        ws.send(JSON.stringify({ type: "error", msg: "Room not found" }));
        return;
      }
      host.send(JSON.stringify({ type: "peer-join" }));
      ws.send(JSON.stringify({ type: "joined" }));
    }

    if (data.type === "signal") {
      const target = rooms[data.room];
      if (target) target.send(JSON.stringify(data));
    }
  });
});