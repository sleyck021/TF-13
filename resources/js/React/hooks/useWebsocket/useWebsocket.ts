import { useEffect, useRef, useState, useCallback } from "react";
import {
    UseWebSocketOptions,
    UseWebSocketReturn,
    WebSocketStatus,
    ChatRoom,
} from "./websocket.types";

const ROOM_PORTS: Record<ChatRoom, string> = {
    sala_aula: "8081",
    sala_trabalho: "8082",
};

export function useWebSocket(
    { room = "sala_aula", onOpen, onClose, onError, onMessage }: UseWebSocketOptions = {},
): UseWebSocketReturn {
    const socketRef = useRef<WebSocket | null>(null);
    const currentRoomRef = useRef<ChatRoom>(room);

    const [status, setStatus] = useState<WebSocketStatus>(() =>
        typeof window === "undefined" || typeof WebSocket === "undefined"
            ? "unavailable"
            : "connecting",
    );
    const [lastMessage, setLastMessage] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window === "undefined" || typeof WebSocket === "undefined") {
            setStatus("unavailable");
            return;
        }

        currentRoomRef.current = room;
        const port = ROOM_PORTS[room];
        const wsUrl = `ws://localhost:${port}`;

        const socket = new WebSocket(wsUrl);
        socketRef.current = socket;

        setStatus("connecting");

        socket.onopen = () => {
            setStatus("open");
            onOpen?.();
        };

        socket.onmessage = (event) => {
            setLastMessage(event.data);
            onMessage?.(event);
        };

        socket.onerror = (event) => {
            onError?.(event);
        };

        socket.onclose = () => {
            setStatus("closed");
            onClose?.();
        };

        return () => {
            if (
                socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING
            ) {
                socket.close();
            }
        };
    }, [room, onOpen, onClose, onError, onMessage]);

    const sendMessage = useCallback((message: string) => {
        const socket = socketRef.current;
        if (!socket || socket.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket não está aberto. Mensagem não enviada:", message);
            return;
        }
        socket.send(message);
    }, []);

    const disconnect = useCallback(() => {
        const socket = socketRef.current;
        if (!socket) return;

        if (
            socket.readyState === WebSocket.OPEN ||
            socket.readyState === WebSocket.CONNECTING
        ) {
            socket.close();
        }
    }, []);

    return {
        status,
        lastMessage,
        sendMessage,
        disconnect,
        currentRoom: currentRoomRef.current,
    };
}
