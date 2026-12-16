import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { wsService } from '../services/websocket';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState({}); // { roomId: [messages] }
  const [contacts, setContacts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const activeRoomRef = useRef(activeRoom);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  const fetchInitialData = useCallback(async () => {
    try {
      const [roomsRes, contactsRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/users/contacts')
      ]);
      setRooms(roomsRes.data);
      setContacts(contactsRes.data);
    } catch (error) {
      console.error('Error fetching initial chat data:', error);
    }
  }, []);

  const handleIncomingMessage = useCallback((message) => {
    const roomId = message.roomId;
    
    setMessages(prev => {
      const roomMsgs = prev[roomId] || [];
      // Prevent duplicates
      if (roomMsgs.some(m => m.id === message.id)) {
        return prev;
      }
      return {
        ...prev,
        [roomId]: [...roomMsgs, message]
      };
    });
    
    // Update last message in rooms list
    setRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        return { ...room, lastMessage: message, unreadCount: activeRoomRef.current?.id === roomId ? 0 : (room.unreadCount || 0) + 1 };
      }
      return room;
    }));
  }, []);

  const connectWebSocket = useCallback(async () => {
    try {
      await wsService.connect();
      setIsConnected(true);
      
      // Subscribe to private messages
      wsService.subscribe('/user/queue/messages', (message) => {
        handleIncomingMessage(message);
      });
      
      // Subscribe to public/room messages (if applicable, based on backend structure)
      // The backend has @MessageMapping("/chat.send") -> SimpMessagingTemplate.convertAndSendToUser(recipientId, "/queue/messages", chatMessage)
      // So /user/queue/messages is the main one.
    } catch (error) {
      console.error('Failed to connect to WebSocket', error);
      setIsConnected(false);
    }
  }, [handleIncomingMessage]);

  // Initialize data and connect WebSocket when authenticated.
  useEffect(() => {
    if (isAuthenticated && user) {
      // Load server data after authentication; the setters run after the API response.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void fetchInitialData();
      void connectWebSocket();
    } else {
      wsService.disconnect();
      // Clear tenant-scoped state after logout.
      setIsConnected(false);
      setRooms([]);
      setActiveRoom(null);
      setMessages({});
      setContacts([]);
    }

    return () => wsService.disconnect();
  }, [isAuthenticated, user, fetchInitialData, connectWebSocket]);

  const loadMessages = async (roomId) => {
    if (!messages[roomId]) {
      try {
        const response = await api.get(`/messages/${roomId}`);
        setMessages(prev => ({
          ...prev,
          [roomId]: response.data
        }));
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    }
  };

  const selectRoom = (room) => {
    setActiveRoom(room);
    loadMessages(room.id);
    
    // Reset unread count locally (you might want an API call to mark as read too)
    setRooms(prev => prev.map(r => 
      r.id === room.id ? { ...r, unreadCount: 0 } : r
    ));
  };

  const sendMessage = async (roomId, content, type = 'TEXT', metadata = null) => {
    if (!isConnected) {
      console.error('Cannot send message, WebSocket not connected');
      return;
    }

    const messagePayload = {
      roomId,
      senderId: user.id,
      content,
      type,
      metadata,
      timestamp: new Date().toISOString()
    };

    // Assuming backend takes payload at /app/chat.send
    wsService.sendMessage('/app/chat.send', messagePayload);
    
    // Optimistically add to UI if needed, or wait for the server to broadcast it back
    // The backend's ChatStompController sends it to the recipient, and maybe back to the sender?
    // If not, we should add it optimistically. Let's wait for server response if it broadcasts to both.
    // Looking at common patterns, if it only sends to recipient, we need to add it locally and maybe save via REST.
    // The backend monolith saves via ChatMessageService.saveMessage then sends to WS.
  };

  const createGroup = async (name, participantIds, description) => {
     try {
       const response = await api.post('/rooms', {
         name,
         type: 'GROUP',
         participantIds: [...participantIds, user.id],
         description
       });
       setRooms(prev => [...prev, response.data]);
       return response.data;
     } catch (error) {
       console.error('Error creating group:', error);
       throw error;
     }
  };
  
  const startDirectMessage = async (contactId) => {
    try {
      // Often there's a specific endpoint or we create a room of type DIRECT
      const response = await api.post('/rooms', {
        type: 'DIRECT',
        participantIds: [user.id, contactId]
      });
      
      const newRoom = response.data;
      // If room already existed, backend might return it
      if (!rooms.some(r => r.id === newRoom.id)) {
        setRooms(prev => [...prev, newRoom]);
      }
      
      selectRoom(newRoom);
      return newRoom;
    } catch (error) {
      console.error('Error starting direct message:', error);
      throw error;
    }
  };

  const contextValue = {
    rooms,
    activeRoom,
    messages: activeRoom ? (messages[activeRoom.id] || []) : [],
    contacts,
    isConnected,
    selectRoom,
    sendMessage,
    createGroup,
    startDirectMessage,
    refreshRooms: fetchInitialData
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => useContext(ChatContext);
