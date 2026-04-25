import { WebSocketServer, WebSocket } from "ws";

const matchSubscribers = new Map();

function subscribe(matchId: any, socket: any) {
    if (!matchSubscribers.has(matchId)) {
        matchSubscribers.set(matchId, new Set());
    }
    matchSubscribers.get(matchId).add(socket);
}

function unsubscribe(matchId: any, socket: any) {
    const subscribers = matchSubscribers.get(matchId);
    if (!subscribers) return;
    subscribers.delete(socket);
    if (subscribers.size === 0) {
        matchSubscribers.delete(matchId);
    }
}

function cleanUpSubscriptions(socket) {
    for (const matchId of socket.subscriptions) {
        unsubscribe(matchId, socket);
    }
}

function broadcastToMatch(matchId, payload) {
    const subscribers = matchSubscribers.get(matchId);
    if (!subscribers) return;
    const message = JSON.stringify(payload);
    for (const client of subscribers) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    }
}

function sendJson(ws: any, data: any) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
    }
}

function broadcastToAll(clients: any[], data: any) {
    clients.forEach((client) => {
        if (client.readyState !== WebSocket.OPEN) return;
        client.send(JSON.stringify(data));
    });
}


function handleMessage(socket, data) {
    let message;
    try {
        message = JSON.parse(data.toString());
    }
    catch (err: any) {
        sendJson(socket, { type: 'error', message: err.message })
    }
    if (message?.type === "subscribe" && Number.isInteger(message.matchId)) {
        subscribe(message.matchId, socket);
        socket.subscriptions.add(message.matchId);
        sendJson(socket, { type: 'subscribed', matchId: message.matchId });
        return;
    }
    if (message?.type === 'unsubscribe' && Number.isInteger(message.matchId)) {
        unsubscribe(message.matchId, socket);
        socket.subscriptions.delete(message.matchId);
        sendJson(socket, { type: 'unsubscribed', matchId: message.matchId });
        return;
    }
    sendJson(socket, { type: 'error', message: 'Invalid message' });
}

export function attachWebSocketServer(httpServer: any) {
    const wss = new WebSocketServer({ server: httpServer, path: '/ws', maxPayload: 1024 * 1024 });

    wss.on('connection', (ws) => {
        (ws as any).isAlive = true;
        ws.on('pong', () => {
            (ws as any).isAlive = true;
        });
        console.log('Client connected');
        (ws as any).subscriptions = new Set();
        sendJson(ws, { type: 'welcome', message: 'Welcome to the Sports API' });
        ws.on('message', (data) => handleMessage(ws, data));
        ws.on('error', console.error)
        ws.on('close', () => {
            cleanUpSubscriptions(ws);
        });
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


    function broadcastCommentary(matchId, comment) {
        broadcastToMatch(matchId, { type: 'commentary', data: comment });
    }

    function broadcastMatchCreated(match: any) {
        broadcastToAll(wss.clients as any, { type: 'match_created', data: match });
    }

    return { broadcastMatchCreated, broadcastCommentary };
}