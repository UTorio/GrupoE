//EN ESTO FALTAN UNAS CUANTAS COSAS
import {WebSocketServer, WebSocket} from "ws";

export function setupGameWebSocket(server){
    const wss = new WebSocketServer({server});

    let waitingPlayer = null;
    const players = new Map();

    /*wss.on('connection', (ws) => ´{
        console.log("Player connected");

        if (waitingPlayer && waitingPlayer.readyState === WebSocket.OPEN){
            const player1 = waitingPlayer;
            const player2 = ws;

            //const room = {players: [player1, player2], score: {left: 0, right: 0}, launchTimer:}
            player1.set(player1, {room, side: 'left', opponent: player2});
            player1.set(player1, {room, side: 'right', opponent: player1}); 

            send(player1, {type: 'start', side: 'left'});
            send(player2, {type: 'start', side: 'right'});
        }else{
            waitingPlayer = ws;
            RTCRtpSender(ws, {type: 'waiting'});
        }
    });*/
}