"use client";

import { useEffect, useState } from "react";
import { WifiOff, RotateCw } from "lucide-react";
import { Icon } from "../ai-chat-shell/icons";

export function useConnection(simulateOffline: boolean) {
  const [online, setOnline] = useState(!simulateOffline);
  const [restored, setRestored] = useState(false);
  const [seconds, setSeconds] = useState(5);
  function reconnect() {
    if (!navigator.onLine) return;
    setOnline(true);
    setRestored(true);
  }
  useEffect(() => {
    const disconnected = () => {
      setRestored(false);
      setSeconds(5);
      setOnline(false);
    };
    if (!navigator.onLine) disconnected();
    window.addEventListener("online", reconnect);
    window.addEventListener("offline", disconnected);
    return () => {
      window.removeEventListener("online", reconnect);
      window.removeEventListener("offline", disconnected);
    };
  }, []);
  useEffect(() => {
    if (online) return;
    let delay = 5,
      remaining = delay;
    const timer = window.setInterval(() => {
      remaining--;
      if (remaining === 0) {
        if (!simulateOffline && navigator.onLine) {
          reconnect();
          return;
        }
        delay = Math.min(30, delay * 2);
        remaining = delay;
      }
      setSeconds(remaining);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [online, simulateOffline]);
  useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => setRestored(false), 2400);
    return () => window.clearTimeout(timer);
  }, [restored]);
  return { online, restored, seconds, reconnect };
}

export function ConnectionBanner({ connection }: { connection: ReturnType<typeof useConnection> }) {
  if (connection.online && !connection.restored) return null;
  return (
    <div className="at-banner-wrap">
      <div className="ac-th-banner at-banner" role="status">
        {connection.online ? (
          <>
            <Icon name="tick" size={14} />
            已恢复连接
          </>
        ) : (
          <>
            <WifiOff size={14} />
            <span className="ac-th-banner__text">连接已中断，正在重连…</span>
            <span className="ac-th-banner__count ac-num">{connection.seconds} 秒后重试</span>
            <button className="at-retry" onClick={connection.reconnect}>
              <RotateCw size={12} />
              立即重试
            </button>
          </>
        )}
      </div>
    </div>
  );
}
