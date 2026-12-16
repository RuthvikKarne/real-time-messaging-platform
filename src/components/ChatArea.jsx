import { useState, useRef, useEffect } from 'react';
import { Video, Phone, MoreVertical, Plus, Smile, Paperclip, Send, CheckCheck, Check, Menu, MessageSquare } from 'lucide-react';

export default function ChatArea({ 
  activeChat, 
  onSendMessage, 
  onToggleSidebar, 
  onOpenGroupSettings,
  onOpenStickers,
  selectedSticker,
  setSelectedSticker
}) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  // Scroll to bottom on active chat load / new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages, selectedSticker]);

  const handleSend = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  // If a sticker is clicked, send it as an image message
  useEffect(() => {
    if (selectedSticker) {
      onSendMessage('', selectedSticker);
      setSelectedSticker(null); // Reset after sending
    }
  }, [selectedSticker, onSendMessage, setSelectedSticker]);

  if (!activeChat) {
    return (
      <main className="flex-1 flex flex-col h-full bg-background items-center justify-center text-outline">
        <MessageSquare className="w-12 h-12 mb-sm text-outline/40" />
        <p className="text-body-lg">Select a chat thread to begin messaging</p>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col h-full bg-background relative z-10">
      {/* TopNavBar */}
      <header className="flex justify-between items-center w-full px-lg h-16 border-b border-outline-variant bg-surface shrink-0 z-20">
        <div className="flex items-center gap-md">
          {/* Mobile Menu Toggle */}
          <button 
            onClick={onToggleSidebar}
            className="md:hidden text-on-surface-variant p-sm -ml-sm hover:text-primary transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          {/* Active Chat Header Details */}
          <button 
            onClick={onOpenGroupSettings}
            className="flex items-center gap-sm text-left hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 border border-outline-variant overflow-hidden rounded-none bg-surface-container shrink-0">
              <img 
                alt={`${activeChat.name} Avatar`} 
                className="w-full h-full object-cover grayscale" 
                src={activeChat.avatarUrl}
              />
            </div>
            <div>
              <h2 className="font-bold text-headline-sm text-on-surface m-0 leading-tight">
                {activeChat.name}
              </h2>
              <p className="text-body-sm text-on-surface-variant m-0 flex items-center gap-xs">
                <span className={`w-2 h-2 rounded-full inline-block ${activeChat.isOnline ? 'bg-primary' : 'bg-outline-variant'}`}></span>
                {activeChat.isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </button>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-sm">
          <button className="p-sm text-on-surface-variant hover:text-primary transition-colors active:opacity-80">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-sm text-on-surface-variant hover:text-primary transition-colors active:opacity-80">
            <Phone className="w-5 h-5" />
          </button>
          <div className="w-px h-6 bg-outline-variant mx-xs"></div>
          <button 
            onClick={onOpenGroupSettings}
            className="p-sm text-on-surface-variant hover:text-primary transition-colors active:opacity-80"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Chat Feed Canvas */}
      <div className="flex-1 overflow-y-auto p-lg flex flex-col gap-lg bg-background">
        {/* Date Divider */}
        <div className="flex justify-center my-md">
          <span className="font-bold text-label-sm text-on-surface-variant bg-surface-container px-md py-xs border border-outline-variant uppercase tracking-wider">
            Today
          </span>
        </div>

        {/* Messages list */}
        {activeChat.messages?.map((msg) => {
          const isSent = msg.sender === 'me';
          return (
            <div 
              key={msg.id}
              className={`flex flex-col max-w-[80%] md:max-w-[60%] ${isSent ? 'items-end self-end' : 'items-start'}`}
            >
              <div 
                className={`border border-outline-variant p-md rounded-none relative group ${
                  isSent ? 'bg-[#0A0A0A]' : 'bg-surface'
                }`}
              >
                {/* Sender Name if Group Chat and not sent by me */}
                {!isSent && activeChat.isGroup && (
                  <span className="block font-bold text-label-sm text-primary mb-xs">
                    {msg.senderName}
                  </span>
                )}

                {/* Text Message */}
                {msg.text && (
                  <p className="text-body-md text-on-surface m-0 leading-relaxed">
                    {msg.text}
                  </p>
                )}

                {/* Attachment / Image Stiker Message */}
                {msg.attachmentUrl && (
                  <div className="mt-xs border border-outline-variant bg-surface-container overflow-hidden max-w-[260px] md:max-w-[320px]">
                    <img 
                      src={msg.attachmentUrl} 
                      alt="Attachment" 
                      className="w-full object-cover aspect-video grayscale"
                    />
                    {msg.attachmentCaption && (
                      <p className="p-sm text-body-sm text-on-surface border-t border-outline-variant bg-[#0A0A0A]">
                        {msg.attachmentCaption}
                      </p>
                    )}
                  </div>
                )}

                {/* Footer details (Timestamp and Ticks) */}
                <div className="flex items-center justify-end gap-xs mt-sm opacity-60">
                  <span className="text-label-sm text-on-surface-variant">{msg.time}</span>
                  {isSent && (
                    msg.status === 'read' ? (
                      <CheckCheck className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-on-surface-variant" />
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="shrink-0 border-t border-outline-variant bg-surface p-md">
        <div className="flex items-end gap-sm">
          <button 
            type="button"
            onClick={onOpenStickers}
            className="p-sm text-on-surface-variant hover:text-primary transition-colors shrink-0 mb-unit border border-transparent hover:border-outline-variant"
          >
            <Plus className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative border border-outline-variant bg-background focus-within:border-primary transition-colors min-h-[48px] flex items-center">
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              rows={1}
              className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 py-sm px-md text-body-md text-on-surface placeholder-on-surface-variant outline-none" 
              placeholder="Type a message..."
            />
            <div className="absolute right-sm bottom-sm flex gap-xs">
              <button 
                type="button"
                onClick={onOpenStickers}
                className="p-xs text-on-surface-variant hover:text-primary transition-colors"
              >
                <Smile className="w-5 h-5" />
              </button>
              <button 
                type="button"
                className="p-xs text-on-surface-variant hover:text-primary transition-colors"
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-12 h-12 bg-primary text-on-primary flex items-center justify-center shrink-0 hover:bg-inverse-surface transition-colors border border-primary rounded-none"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </main>
  );
}
