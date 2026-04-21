import { WebSocketServer, WebSocket } from "ws";

function sendJson(ws: any, data: any) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}

function broadcastJson(clients: any[], data: any) {
    clients.forEach((client) => {
        if (client.readyState !== WebSocket.OPEN) return;
        client.send(JSON.stringify(data));
    });
}

export function attachWebSocketServer(httpServer: any) {
    const wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 1024 * 1024 });

    wss.on('connection', (ws) => {
        (ws as any).isAlive = true;
        ws.on('pong', () => {
            (ws as any).isAlive = true;
        });
        console.log('Client connected');
        sendJson(ws, { type: 'welcome', message: 'Welcome to the Sports API' });
        ws.on('error', console.error)
    });

    const interval = setInterval(() => {
        wss.clients.forEach((ws) => {
            if ((ws as any).isAlive === false) return ws.terminate();
            (ws as any).isAlive = false;
            ws.ping();
        });
    }, 30000);

    wss.on('close', () => {
        clearInterval(interval);
    });

    function broadcastMatchCreated(match: any) {
        broadcastJson(wss.clients as any, { type: 'match_created', data: match });
    }

    return { broadcastMatchCreated };
}