import React from 'react';
import { MessageSquare, Briefcase, Users, Archive, Settings, Plus } from 'lucide-react';

export default function Sidebar({ 
  currentUser, 
  conversations, 
  activeChat, 
  onSelectChat, 
  activeTab, 
  onSelectTab, 
  onOpenNewMessage, 
  onOpenSettings 
}) {
  const tabs = [
    { id: 'all', label: 'All Chats', icon: MessageSquare },
    { id: 'work', label: 'Work', icon: Briefcase },
    { id: 'family', label: 'Family', icon: Users },
    { id: 'archive', label: 'Archive', icon: Archive },
  ];

  return (
    <nav className="hidden md:flex flex-col h-full border-r border-outline-variant bg-surface w-80 flex-shrink-0 z-20">
      {/* Header */}
      <div className="h-16 border-b border-outline-variant flex items-center px-lg shrink-0 justify-between">
        <div className="flex items-center gap-sm">
          <div className="w-8 h-8 rounded-none bg-surface-container-high border border-outline-variant overflow-hidden">
            <img 
              alt="My Profile avatar" 
              className="w-full h-full object-cover" 
              src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80"}
            />
          </div>
          <div>
            <h1 className="font-bold text-on-surface text-label-lg leading-tight">Communications</h1>
            <p className="text-body-sm text-on-surface-variant leading-none">Direct Messenger</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-md border-b border-outline-variant shrink-0">
        <button 
          onClick={onOpenNewMessage}
          className="w-full h-12 bg-primary text-on-primary font-bold flex items-center justify-center hover:bg-on-surface-variant hover:text-surface transition-all duration-150 rounded-none border border-primary uppercase tracking-wider text-label-lg gap-sm"
        >
          <Plus className="w-4 h-4" />
          New Message
        </button>
      </div>

      {/* Navigation Tabs (Vertical List for Desktop) */}
      <div className="border-b border-outline-variant shrink-0 py-xs">
        <ul className="flex flex-col">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <li key={tab.id}>
                <button
                  onClick={() => onSelectTab(tab.id)}
                  className={`w-full flex items-center px-lg py-sm cursor-pointer transition-colors duration-150 border-l-2 text-left ${
                    isActive 
                      ? 'bg-surface-container-high text-primary border-primary' 
                      : 'text-on-surface-variant hover:bg-surface-container border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-md" />
                  <span className="font-semibold text-label-lg">{tab.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto no-scrollbar py-sm">
        <div className="px-lg pb-xs">
          <span className="text-label-sm uppercase tracking-widest text-outline">Active Threads</span>
        </div>
        <ul className="flex flex-col mt-xs">
          {conversations.map((chat) => {
            const isActive = activeChat?.id === chat.id;
            return (
              <li key={chat.id}>
                <button
                  onClick={() => onSelectChat(chat)}
                  className={`w-full flex items-center gap-md px-lg py-md cursor-pointer transition-colors border-b border-outline-variant/40 text-left ${
                    isActive 
                      ? 'bg-surface-container-high border-l-2 border-primary text-primary' 
                      : 'hover:bg-surface-container/60 text-on-surface'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 border border-outline-variant rounded-none overflow-hidden bg-surface-container">
                      <img 
                        src={chat.avatarUrl} 
                        alt={chat.name} 
                        className="w-full h-full object-cover grayscale"
                      />
                    </div>
                    {chat.isOnline && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary border-2 border-surface rounded-full"></span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-unit">
                      <h4 className={`font-semibold text-label-lg truncate ${isActive ? 'text-primary' : 'text-on-surface'}`}>
                        {chat.name}
                      </h4>
                      <span className="text-label-sm text-outline shrink-0">{chat.time}</span>
                    </div>
                    <p className="text-body-sm text-on-surface-variant truncate pr-xs">
                      {chat.lastMessage}
                    </p>
                  </div>
                  {chat.unreadCount > 0 && (
                    <span className="shrink-0 bg-primary text-surface font-bold text-label-sm px-xs py-unit border border-primary min-w-[20px] text-center">
                      {chat.unreadCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {conversations.length === 0 && (
            <div className="px-lg py-xl text-center text-outline text-body-sm">
              No conversations found.
            </div>
          )}
        </ul>
      </div>

      {/* Bottom Settings */}
      <div className="border-t border-outline-variant py-sm shrink-0">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center px-lg py-md cursor-pointer transition-colors duration-150 text-on-surface-variant hover:bg-surface-container border-l-2 border-transparent text-left"
        >
          <Settings className="w-5 h-5 mr-md" />
          <span className="font-semibold text-label-lg">Settings</span>
        </button>
      </div>
    </nav>
  );
}
