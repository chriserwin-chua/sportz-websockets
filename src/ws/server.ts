import { WebSocketServer } from "ws";

function sendJson(ws: any, data: any) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}

function broadcastJson(clients: any[], data: any) {
    clients.forEach((client) => {
        sendJson(client, data);
    });
}

export function attachWebSocketServer(httpServer: any) {
    const wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 1024 * 1024 });

    wss.on('connection', (ws) => {
        console.log('Client connected');
        sendJson(ws, { type: 'welcome', message: 'Welcome to the Sports API' });
        ws.on('error', console.error)
    });

    function broadcastMatchCreated(match: any) {
        broadcastJson(wss.clients as any, { type: 'match_created', data: match });
    }

    return { broadcastMatchCreated };
}