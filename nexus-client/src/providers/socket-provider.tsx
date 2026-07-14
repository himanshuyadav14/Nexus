"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/auth.store";

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
  error: string | null;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
  error: null,
});

function getSocketUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  // Strip inline comments / whitespace from .env values
  const apiUrl = raw.split("#")[0].trim().replace(/\/+$/, "");
  const base = apiUrl.replace(/\/api$/, "") || "http://localhost:8000";
  return base;
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setSocket((prev) => {
        prev?.disconnect();
        return null;
      });
      setIsConnected(false);
      setError(null);
      return;
    }

    const url = getSocketUrl();
    const instance = io(url, {
      withCredentials: true,
      // Polling first is more reliable with cookie auth; then upgrades
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      timeout: 10000,
    });

    const onConnect = () => {
      setIsConnected(true);
      setError(null);
    };
    const onDisconnect = () => setIsConnected(false);
    const onConnectError = (err: Error) => {
      setIsConnected(false);
      setError(err.message || "Unable to connect to chat");
      console.warn("[socket] connect_error:", err.message, "url:", url);
    };

    instance.on("connect", onConnect);
    instance.on("disconnect", onDisconnect);
    instance.on("connect_error", onConnectError);
    if (instance.connected) onConnect();

    setSocket(instance);

    return () => {
      instance.off("connect", onConnect);
      instance.off("disconnect", onDisconnect);
      instance.off("connect_error", onConnectError);
      instance.disconnect();
      setSocket(null);
      setIsConnected(false);
      setError(null);
    };
  }, [isAuthenticated]);

  const value = useMemo(
    () => ({ socket, isConnected, error }),
    [socket, isConnected, error]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket(): Socket | null {
  return useContext(SocketContext).socket;
}

export function useSocketStatus(): SocketContextValue {
  return useContext(SocketContext);
}

export default SocketProvider;
