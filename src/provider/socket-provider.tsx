import {
  FC,
  ReactNode,
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback,
} from 'react';
import store, { AppState } from '~/redux/store';
import { userAction } from '~/redux/user/userSlice';

interface SocketState {
  disconnected: boolean;
}

type SocketEventProps = {
  type: string;
};

export const SocketContext = createContext<WebSocket | undefined>(undefined);

const SocketProvider: FC<{ children: ReactNode; socketUrl: string }> = ({
  children,
  socketUrl,
}) => {
  const [socket, setSocket] = useState<WebSocket>();
  const OnSocketOpen = useCallback(
    (e: Event) => {
      console.log(`OnSocketOpen: ${JSON.stringify(e)}`);
      socket?.send(`connection established`);
    },
    [socket],
  );

  const OnSocketClose = useCallback((e: CloseEvent) => {
    console.log(`OnSocketClose: ${JSON.stringify(e)}`);
  }, []);

  const OnSocketError = useCallback((e: Event) => {
    console.log(`OnSocketError: ${JSON.stringify(e)}`);
  }, []);

  const OnSocketMessage = useCallback((e: MessageEvent<any>) => {
    console.log(`OnSocketMessage: ${JSON.stringify(e.data)}`);
    if (e.data != null) {
      let eventType = e.data as string;
      if (eventType === 'signout') {
        // implement your webhook here to clear login session
        console.log(`Your login session on this device will be cleared`);
        store.dispatch(userAction.logout());
      } else {
        // server side will return rubblish, expects `Request served by xxxxx`
        console.log(e.data);
        // socket?.send(`signout`);
        let message = e.data as string;
        socket?.send(message.substring(message.lastIndexOf(' ')));
      }
    }
  }, [socket]);

  const Reconnect = useCallback(() => {
    const newSocket = new WebSocket(socketUrl);
    newSocket.onopen = OnSocketOpen;
    newSocket.onclose = OnSocketClose;
    newSocket.onerror = OnSocketError;
    newSocket.onmessage = OnSocketMessage;
    setSocket(newSocket);
  }, [socketUrl, OnSocketOpen, OnSocketClose, OnSocketError, OnSocketMessage]);

  useEffect(() => {
    if (
      socket == null ||
      socket.readyState === WebSocket.CLOSED ||
      socket.readyState === WebSocket.CLOSING
    ) {
      Reconnect();
    }
    return () => socket?.close();
  }, [Reconnect, socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export default SocketProvider;
