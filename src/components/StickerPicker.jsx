import React, { useState } from 'react';
import { X, Smile, Compass, Heart } from 'lucide-react';

export default function StickerPicker({ isOpen, onClose, onSelectSticker }) {
  const [activeTab, setActiveTab] = useState('minimal');

  const tabs = [
    { id: 'minimal', label: 'Minimalist', icon: Compass },
    { id: 'emojis', label: 'Emojis', icon: Smile },
    { id: 'favorites', label: 'Favorites', icon: Heart },
  ];

  const minimalStickers = [
    {
      id: 's1',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Angles',
    },
    {
      id: 's2',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Cube',
    },
    {
      id: 's3',
      url: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Waves',
    },
    {
      id: 's4',
      url: 'https://images.unsplash.com/photo-1604871000636-074fa5117945?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Gradient',
    },
    {
      id: 's5',
      url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Fluids',
    },
    {
      id: 's6',
      url: 'https://images.unsplash.com/photo-1618005198143-e5283b519a7f?auto=format&fit=crop&w=150&h=150&q=80',
      label: 'Lines',
    },
  ];

  const emojiStickers = [
    { id: 'e1', char: '🖤', label: 'Black Heart' },
    { id: 'e2', char: '⚡', label: 'Lightning' },
    { id: 'e3', char: '💬', label: 'Speech Bubble' },
    { id: 'e4', char: '🔥', label: 'Fire' },
    { id: 'e5', char: '🦾', label: 'Robot Arm' },
    { id: 'e6', char: '💻', label: 'Laptop' },
    { id: 'e7', char: '🏁', label: 'Flag' },
    { id: 'e8', char: '📈', label: 'Chart' },
    { id: 'e9', char: '👽', label: 'Alien' },
    { id: 'e10', char: '👁️', label: 'Eye' },
    { id: 'e11', char: '🎯', label: 'Target' },
    { id: 'e12', char: '🔇', label: 'Muted' },
  ];

  if (!isOpen) return null;

  return (
    <div className="absolute right-md bottom-20 z-40 w-80 bg-background border border-outline-variant shadow-2xl flex flex-col rounded-none overflow-hidden">
      {/* Header */}
      <div className="h-12 border-b border-outline-variant bg-surface flex items-center justify-between px-md flex-shrink-0">
        <span className="font-bold text-label-sm text-outline uppercase tracking-wider">
          Sticker & Emoji Picker
        </span>
        <button 
          onClick={onClose}
          className="text-on-surface-variant hover:text-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-outline-variant bg-[#0A0A0A] shrink-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-sm flex justify-center items-center hover:bg-surface transition-colors ${
                isActive 
                  ? 'text-primary border-b border-primary bg-surface/30' 
                  : 'text-on-surface-variant'
              }`}
              title={tab.label}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {/* Grid Content */}
      <div className="p-md h-56 overflow-y-auto no-scrollbar bg-surface-container-lowest">
        {activeTab === 'minimal' && (
          <div className="grid grid-cols-3 gap-sm">
            {minimalStickers.map((sticker) => (
              <button
                key={sticker.id}
                onClick={() => onSelectSticker(sticker.url)}
                className="aspect-square border border-outline-variant hover:border-primary bg-surface overflow-hidden relative transition-colors p-unit hover:scale-105"
              >
                <img 
                  src={sticker.url} 
                  alt={sticker.label} 
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all"
                />
              </button>
            ))}
          </div>
        )}

        {activeTab === 'emojis' && (
          <div className="grid grid-cols-4 gap-sm text-center">
            {emojiStickers.map((emoji) => (
              <button
                key={emoji.id}
                onClick={() => onSelectSticker(emoji.char)}
                className="aspect-square border border-outline-variant hover:border-primary hover:bg-[#0A0A0A] flex items-center justify-center text-headline-sm transition-all hover:scale-110"
                title={emoji.label}
              >
                {emoji.char}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="flex flex-col items-center justify-center h-full text-center text-outline text-body-sm p-sm">
            <Heart className="w-8 h-8 mb-sm opacity-35" />
            <p>No favorites saved. Long press stickers to add to favorites.</p>
          </div>
        )}
      </div>
    </div>
  );
}
