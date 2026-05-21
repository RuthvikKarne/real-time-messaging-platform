import React, { useState } from 'react';
import { X, VolumeX, Trash2, LogOut, Info, ShieldCheck } from 'lucide-react';

export default function GroupSettingsDrawer({ isOpen, onClose, chat, onClearHistory, onLeaveGroup }) {
  const [muted, setMuted] = useState(false);

  if (!isOpen || !chat) return null;

  return (
    <aside className="w-80 h-full border-l border-outline-variant bg-surface flex flex-col shrink-0 z-30 transition-all duration-300">
      {/* Header */}
      <div className="h-16 border-b border-outline-variant flex items-center justify-between px-lg shrink-0">
        <h3 className="font-bold text-label-lg text-primary flex items-center gap-sm">
          <Info className="w-4 h-4" />
          Details
        </h3>
        <button 
          onClick={onClose}
          className="text-on-surface-variant hover:text-primary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content scroll area */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-lg flex flex-col gap-lg">
        {/* Profile Card */}
        <div className="flex flex-col items-center text-center gap-md border-b border-outline-variant/40 pb-lg">
          <div className="w-24 h-24 border border-outline-variant overflow-hidden rounded-none bg-surface-container">
            <img 
              src={chat.avatarUrl} 
              alt={chat.name} 
              className="w-full h-full object-cover grayscale"
            />
          </div>
          <div>
            <h4 className="font-bold text-headline-sm text-on-surface leading-tight">{chat.name}</h4>
            <p className="text-body-sm text-outline mt-xs">
              {chat.isGroup ? 'Group Conversation' : 'Direct Conversation'}
            </p>
          </div>
          {chat.description && (
            <p className="text-body-sm text-on-surface-variant text-center max-w-full italic px-xs">
              "{chat.description}"
            </p>
          )}
        </div>

        {/* Members List (if group) */}
        {chat.isGroup && (
          <div className="flex flex-col gap-sm">
            <h5 className="text-label-sm font-semibold uppercase tracking-widest text-outline">
              Members ({chat.members?.length || 0})
            </h5>
            <ul className="flex flex-col border-t border-outline-variant/40">
              {chat.members?.map((member, idx) => (
                <li 
                  key={member.id || idx}
                  className="flex items-center justify-between py-md border-b border-outline-variant/40 hover:bg-[#0A0A0A] px-xs"
                >
                  <div className="flex items-center gap-md min-w-0">
                    <div className="w-8 h-8 rounded-none border border-outline-variant overflow-hidden bg-surface-container shrink-0">
                      <img 
                        src={member.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'} 
                        alt={member.name} 
                        className="w-full h-full object-cover grayscale"
                      />
                    </div>
                    <span className="font-semibold text-label-md text-on-surface truncate">
                      {member.name}
                    </span>
                  </div>
                  {idx === 0 ? (
                    <span className="text-[10px] bg-primary-container text-on-primary-container font-bold px-xs py-unit border border-outline-variant/60 uppercase tracking-wide flex items-center gap-xs">
                      <ShieldCheck className="w-3 h-3 text-on-primary-container" />
                      Admin
                    </span>
                  ) : (
                    <span className="text-[10px] text-outline uppercase tracking-wide">Member</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Options */}
        <div className="flex flex-col gap-sm mt-md">
          <h5 className="text-label-sm font-semibold uppercase tracking-widest text-outline">
            Options
          </h5>
          <div className="flex flex-col border-t border-outline-variant/40">
            {/* Mute toggle */}
            <button 
              onClick={() => setMuted(!muted)}
              className="flex items-center justify-between py-md border-b border-outline-variant/40 hover:bg-[#0A0A0A] px-xs text-left w-full text-on-surface"
            >
              <span className="flex items-center gap-md text-body-md font-medium">
                <VolumeX className="w-4 h-4 text-outline" />
                Mute Notifications
              </span>
              <div className={`w-8 h-4 rounded-full p-unit border transition-colors ${
                muted ? 'bg-primary border-primary' : 'bg-surface border-outline'
              }`}>
                <div className={`w-2.5 h-2.5 bg-background rounded-full transition-transform ${
                  muted ? 'translate-x-4 bg-surface' : 'translate-x-0 bg-outline'
                }`} />
              </div>
            </button>

            {/* Clear History */}
            <button 
              onClick={() => onClearHistory(chat.id)}
              className="flex items-center gap-md py-md border-b border-outline-variant/40 hover:bg-[#0A0A0A] px-xs text-left w-full text-on-surface hover:text-error transition-colors"
            >
              <Trash2 className="w-4 h-4 text-outline group-hover:text-error" />
              <span className="text-body-md font-medium">Clear History</span>
            </button>

            {/* Leave Chat / Delete Chat */}
            <button 
              onClick={() => onLeaveGroup(chat.id)}
              className="flex items-center gap-md py-md border-b border-outline-variant/40 hover:bg-[#0A0A0A] px-xs text-left w-full text-on-surface hover:text-error transition-colors"
            >
              <LogOut className="w-4 h-4 text-outline" />
              <span className="text-body-md font-medium">
                {chat.isGroup ? 'Leave Group' : 'Delete Chat'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
