import React, { useState } from 'react';
import { X } from 'lucide-react';
import AuthGate from './components/AuthGate';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import CreateGroupModal from './components/CreateGroupModal';
import ContactModal from './components/ContactModal';
import GroupSettingsDrawer from './components/GroupSettingsDrawer';
import StickerPicker from './components/StickerPicker';
import './App.css';

import { useAuth } from './context/AuthContext';
import { useChat } from './context/ChatContext';

export default function App() {
  const { user: currentUser, isAuthenticated } = useAuth();
  // const { rooms, activeRoom, messages, contacts, selectRoom, sendMessage, createGroup, startDirectMessage } = useChat();

  
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState('all');
  const [activeChatId, setActiveChatId] = useState('chat-alex');

  // Modals visibility state
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isGroupSettingsOpen, setIsGroupSettingsOpen] = useState(false);
  const [isStickersOpen, setIsStickersOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Selected sticker state (temporary transport to ChatArea)
  const [selectedSticker, setSelectedSticker] = useState(null);

  // Initial Contacts List
  const [contacts, setContacts] = useState([
    {
      id: 'c1',
      name: 'Alex Mercer',
      role: 'Engineering Lead',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: true,
    },
    {
      id: 'c2',
      name: 'Sarah Jenkins',
      role: 'Product Designer',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: false,
    },
    {
      id: 'c3',
      name: 'David Kim',
      role: 'Product Marketer',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: true,
    },
    {
      id: 'c4',
      name: 'Elena Rostova',
      role: 'QA Engineer',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: true,
    }
  ]);

  // Initial Conversations List
  const [conversations, setConversations] = useState([
    {
      id: 'chat-alex',
      name: 'Alex Mercer',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: true,
      isGroup: false,
      time: '11:02 AM',
      lastMessage: "Looks great. Let's merge the GSAP animations branch today.",
      unreadCount: 0,
      tags: ['all', 'work'],
      description: 'Engineering lead for core Stitches platform.',
      messages: [
        {
          id: 'm1',
          sender: 'them',
          senderName: 'Alex Mercer',
          text: 'Hey, did you review the latest high-fidelity designs for the messaging platform? The Stitches.js style approach looks incredibly clean.',
          time: '10:42 AM',
        },
        {
          id: 'm2',
          sender: 'me',
          text: 'Yes, I checked the pure Black/White theme with 1px borders. The high-contrast structuralism is exactly what we need for power users. Total clarity.',
          time: '10:45 AM',
          status: 'read',
        },
        {
          id: 'm3',
          sender: 'them',
          senderName: 'Alex Mercer',
          attachmentUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=640&h=360&q=80',
          attachmentCaption: "Looks great. Let's merge the GSAP animations branch today.",
          time: '11:02 AM',
        }
      ]
    },
    {
      id: 'chat-sarah',
      name: 'Sarah Jenkins',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: false,
      isGroup: false,
      time: 'Yesterday',
      lastMessage: "Can you send the design tokens spec?",
      unreadCount: 2,
      tags: ['all', 'family'],
      description: 'Lead Product Designer for Stitches Real-Time UI.',
      messages: [
        {
          id: 'ms1',
          sender: 'them',
          senderName: 'Sarah Jenkins',
          text: 'Hi! Let me know when you have the tokens ready.',
          time: 'Yesterday',
        },
        {
          id: 'ms2',
          sender: 'them',
          senderName: 'Sarah Jenkins',
          text: 'Can you send the design tokens spec?',
          time: 'Yesterday',
        }
      ]
    },
    {
      id: 'chat-alpha',
      name: 'Project Alpha Team',
      avatarUrl: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=80&h=80&q=80',
      isOnline: true,
      isGroup: true,
      time: '10:45 AM',
      lastMessage: "David Kim: The ad campaign is live.",
      unreadCount: 0,
      tags: ['all', 'work'],
      description: 'Cross-functional workspace for launch of Project Alpha.',
      members: [
        { id: 'me', name: 'You', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80' },
        { id: 'c1', name: 'Alex Mercer', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80' },
        { id: 'c2', name: 'Sarah Jenkins', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80' },
        { id: 'c3', name: 'David Kim', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80' }
      ],
      messages: [
        {
          id: 'ma1',
          sender: 'c1',
          senderName: 'Alex Mercer',
          text: 'We are ready to deploy the initial alpha build.',
          time: 'Yesterday',
        },
        {
          id: 'ma2',
          sender: 'c3',
          senderName: 'David Kim',
          text: 'The ad campaign is live.',
          time: '10:45 AM',
        }
      ]
    }
  ]);

  // Removed handleAuthenticate as AuthGate now uses useAuth().login/register directly

  const handleSelectChat = (chat) => {
    setActiveChatId(chat.id);
    // Mark as read
    setConversations(prev => prev.map(c => 
      c.id === chat.id ? { ...c, unreadCount: 0 } : c
    ));
    setIsMobileSidebarOpen(false); // Close drawer on mobile
  };

  const handleSendMessage = (text, stickerUrl = null) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMessage = {
      id: Math.random().toString(),
      sender: 'me',
      text: stickerUrl ? '' : text,
      time: timeString,
      status: 'sent',
      ...(stickerUrl && {
        attachmentUrl: stickerUrl.length > 2 ? stickerUrl : null, // If length <= 2, it is an emoji string
        text: stickerUrl.length <= 2 ? stickerUrl : '',
        attachmentCaption: stickerUrl.length > 2 ? 'Sent a sticker' : null
      })
    };

    setConversations(prev => prev.map(c => {
      if (c.id === activeChatId) {
        return {
          ...c,
          messages: [...c.messages, newMessage],
          lastMessage: stickerUrl ? (stickerUrl.length <= 2 ? `Sent emoji ${stickerUrl}` : 'Sent a sticker') : text,
          time: timeString
        };
      }
      return c;
    }));
  };

  const handleCreateGroup = (groupData) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newChat = {
      id: `chat-${Math.random()}`,
      name: groupData.name,
      avatarUrl: groupData.avatarUrl,
      isOnline: true,
      isGroup: true,
      time: timeString,
      lastMessage: 'Group created',
      unreadCount: 0,
      tags: ['all', 'work'],
      description: groupData.description || 'No description provided.',
      members: [
        { id: 'me', name: 'You', avatarUrl: currentUser?.avatarUrl },
        ...groupData.members
      ],
      messages: [
        {
          id: Math.random().toString(),
          sender: 'system',
          text: `You created group "${groupData.name}"`,
          time: timeString
        }
      ]
    };

    setConversations(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const handleAddContact = (contactData) => {
    // Add to contact list
    if (!contacts.some(c => c.name === contactData.name)) {
      const newContact = {
        id: contactData.id,
        name: contactData.name,
        role: contactData.role,
        avatarUrl: contactData.avatarUrl,
        isOnline: true,
      };
      setContacts(prev => [...prev, newContact]);
    }

    // Start a chat with the newly added contact
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const chatExists = conversations.find(c => c.name === contactData.name && !c.isGroup);
    
    if (chatExists) {
      setActiveChatId(chatExists.id);
    } else {
      const newChat = {
        id: `chat-${contactData.id}`,
        name: contactData.name,
        avatarUrl: contactData.avatarUrl,
        isOnline: true,
        isGroup: false,
        time: timeString,
        lastMessage: 'Say hello to your new contact!',
        unreadCount: 0,
        tags: ['all'],
        description: `Direct conversation with ${contactData.name}`,
        messages: [
          {
            id: Math.random().toString(),
            sender: 'system',
            text: `Conversation started with ${contactData.name}`,
            time: timeString
          }
        ]
      };
      setConversations(prev => [newChat, ...prev]);
      setActiveChatId(newChat.id);
    }
  };

  const handleClearHistory = (chatId) => {
    setConversations(prev => prev.map(c => 
      c.id === chatId ? { ...c, messages: [], lastMessage: 'Chat cleared' } : c
    ));
  };

  const handleLeaveGroup = (chatId) => {
    setConversations(prev => prev.filter(c => c.id !== chatId));
    setActiveChatId(conversations[0]?.id || null);
    setIsGroupSettingsOpen(false);
  };

  // Filter conversations by tag
  const filteredConversations = conversations.filter(c => 
    activeTab === 'all' || c.tags.includes(activeTab)
  );

  const activeChat = conversations.find(c => c.id === activeChatId);

  if (!isAuthenticated) {
    return <AuthGate />;
  }

  return (
    <div className="bg-surface text-on-surface h-screen w-screen overflow-hidden flex font-sans text-body-md relative">
      {/* Sidebar - Collapsible Drawer on Mobile, Fixed on Desktop */}
      <div className={`md:flex ${isMobileSidebarOpen ? 'flex absolute inset-0 z-40 bg-background/80 backdrop-blur-sm' : 'hidden'}`}>
        <div className="w-80 h-full relative">
          <Sidebar 
            currentUser={currentUser}
            conversations={filteredConversations}
            activeChat={activeChat}
            onSelectChat={handleSelectChat}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenNewMessage={() => setIsContactModalOpen(true)}
            onOpenSettings={() => setIsCreateGroupOpen(true)} // Open group modal as secondary configuration
          />
          {isMobileSidebarOpen && (
            <button 
              onClick={() => setIsMobileSidebarOpen(false)}
              className="absolute right-[-48px] top-4 bg-surface border border-outline-variant p-sm text-primary z-50 rounded-none"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex h-full overflow-hidden relative">
        <ChatArea 
          activeChat={activeChat}
          onSendMessage={handleSendMessage}
          onToggleSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenGroupSettings={() => setIsGroupSettingsOpen(!isGroupSettingsOpen)}
          onOpenStickers={() => setIsStickersOpen(!isStickersOpen)}
          selectedSticker={selectedSticker}
          setSelectedSticker={setSelectedSticker}
        />

        {/* Group Details side-drawer */}
        <GroupSettingsDrawer 
          isOpen={isGroupSettingsOpen}
          onClose={() => setIsGroupSettingsOpen(false)}
          chat={activeChat}
          onClearHistory={handleClearHistory}
          onLeaveGroup={handleLeaveGroup}
        />

        {/* Sticker Picker Drawer Overlay */}
        <StickerPicker 
          isOpen={isStickersOpen}
          onClose={() => setIsStickersOpen(false)}
          onSelectSticker={(sticker) => {
            setSelectedSticker(sticker);
            setIsStickersOpen(false);
          }}
        />
      </div>

      {/* Bento Grid Create Group Modal */}
      <CreateGroupModal 
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        onCreateGroup={handleCreateGroup}
        contactsList={contacts}
      />

      {/* Quick Add Contact Modal */}
      <ContactModal 
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onAddContact={handleAddContact}
      />
    </div>
  );
}
