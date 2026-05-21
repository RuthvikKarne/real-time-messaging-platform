import React, { useState } from 'react';
import { X, Search, Send } from 'lucide-react';

export default function ContactModal({ isOpen, onClose, onAddContact }) {
  const [usernameInput, setUsernameInput] = useState('');
  
  const suggestions = [
    {
      id: 'elena',
      name: 'Elena Rostova',
      username: 'elena_r',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
      role: 'QA Engineer',
    },
    {
      id: 'marcus',
      name: 'Marcus Vance',
      username: 'vance_systems',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80',
      role: 'DevOps lead',
    },
    {
      id: 'schen',
      name: 'Sarah Chen',
      username: 'schen_dev',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&h=80&q=80',
      role: 'Frontend Dev',
    },
  ];

  if (!isOpen) return null;

  const handleSendInvite = (contact) => {
    onAddContact(contact);
    onClose();
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (usernameInput.trim()) {
      const cleanUsername = usernameInput.startsWith('@') ? usernameInput.slice(1) : usernameInput;
      handleSendInvite({
        id: Math.random().toString(),
        name: cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1),
        username: cleanUsername,
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
        role: 'Peer',
      });
      setUsernameInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-md">
      {/* Modal Container */}
      <div className="w-[480px] bg-background border border-outline-variant shadow-2xl flex flex-col rounded-none overflow-hidden">
        
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-lg border-b border-outline-variant bg-[#0A0A0A]">
          <h2 className="text-headline-sm font-bold text-on-surface">Add Contact</h2>
          <button 
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex flex-col p-lg gap-lg">
          {/* Custom Invite Form */}
          <form onSubmit={handleCustomSubmit} className="relative group pt-sm">
            <div className="relative border border-outline-variant focus-within:border-primary transition-colors duration-200">
              <input 
                type="text" 
                id="usernameSearch"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full bg-transparent border-none h-[56px] px-md font-body-md text-on-surface focus:ring-0 outline-none peer" 
                placeholder=" "
                required
              />
              <label 
                htmlFor="usernameSearch"
                className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-background px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
              >
                @username
              </label>
              <div className="absolute right-md top-1/2 -translate-y-1/2 text-outline peer-focus:text-primary transition-colors pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
            </div>
          </form>

          {/* Suggested Peers Section */}
          <div className="flex flex-col gap-sm">
            <h3 className="font-semibold text-label-sm text-outline tracking-widest uppercase mb-xs">
              Quick Add
            </h3>
            
            {/* Peer List */}
            <ul className="flex flex-col border-t border-outline-variant">
              {suggestions.map((peer) => (
                <li 
                  key={peer.id}
                  className="flex items-center justify-between py-md border-b border-outline-variant hover:bg-[#0A0A0A] transition-colors px-sm cursor-pointer group"
                >
                  <div className="flex items-center gap-md">
                    <div className="w-10 h-10 bg-surface-container border border-outline-variant flex items-center justify-center overflow-hidden rounded-none shrink-0">
                      <img 
                        alt={`${peer.name} Avatar`} 
                        className="w-full h-full object-cover grayscale" 
                        src={peer.avatarUrl}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-label-lg text-on-surface">{peer.name}</span>
                      <span className="text-body-sm text-on-surface-variant">@{peer.username}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleSendInvite(peer)}
                    className="border border-outline-variant text-on-surface px-md py-sm font-semibold text-label-md hover:bg-primary hover:text-background hover:border-primary transition-colors rounded-none"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-lg py-md border-t border-outline-variant bg-[#0A0A0A] flex justify-end gap-md">
          <button 
            onClick={onClose}
            className="border border-outline-variant text-on-surface px-lg py-sm font-semibold text-label-lg hover:bg-surface-container transition-colors rounded-none"
          >
            Cancel
          </button>
          <button 
            onClick={handleCustomSubmit}
            disabled={!usernameInput.trim()}
            className={`bg-primary text-background border border-primary px-lg py-sm font-semibold text-label-lg hover:opacity-90 transition-opacity flex items-center gap-sm rounded-none ${
              !usernameInput.trim() ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <span>Send Invite</span>
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
