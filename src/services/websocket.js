import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.connectionPromise = null;
    this.callbacks = new Map();
  }

  connect() {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      const token = localStorage.getItem('token');
      if (!token) {
        reject(new Error('No authentication token found'));
        return;
      }

      // The backend expects the token in the headers for handshake/connection
      // However, SockJS doesn't support custom headers in browser environment.
      // Usually, Spring Security can intercept the token if we pass it as a query param,
      // or we can use raw WebSocket instead of SockJS if we need headers.
      // The backend WebSocketAuthInterceptor looks for "Authorization" header in STOMP CONNECT frame.

      this.stompClient = new Client({
        // Use STOMP over raw WebSockets to allow sending headers during CONNECT
        // Note: Spring's configureMessageBroker must be compatible.
        // We will try SockJS first, but send headers in connectHeaders.
        webSocketFactory: () => new SockJS('/ws'),
        connectHeaders: {
          Authorization: `Bearer ${token}`
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        onConnect: (frame) => {
          console.log('Connected to WebSocket');
          resolve(frame);
        },
        onStompError: (frame) => {
          console.error('Broker reported error: ' + frame.headers['message']);
          console.error('Additional details: ' + frame.body);
          reject(frame);
        },
        onWebSocketError: (event) => {
          console.error('WebSocket connection error:', event);
          // If connection fails, we might want to clear the promise
          this.connectionPromise = null;
          reject(event);
        }
      });

      this.stompClient.activate();
    });

    return this.connectionPromise;
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.connectionPromise = null;
      this.callbacks.clear();
      console.log('Disconnected from WebSocket');
    }
  }

  subscribe(destination, callback) {
    if (!this.stompClient || !this.stompClient.connected) {
      console.warn('Cannot subscribe. STOMP client is not connected.');
      return null;
    }
    return this.stompClient.subscribe(destination, (message) => {
      callback(JSON.parse(message.body));
    });
  }

  sendMessage(destination, body) {
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.publish({
        destination: destination,
        body: JSON.stringify(body)
      });
    } else {
      console.error('Cannot send message. STOMP client is not connected.');
    }
  }
}

export const wsService = new WebSocketService();
