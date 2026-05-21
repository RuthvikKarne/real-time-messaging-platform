import React, { useState } from 'react';
import { X, Camera, Search, Check } from 'lucide-react';

export default function CreateGroupModal({ isOpen, onClose, onCreateGroup, contactsList }) {
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [avatarIndex, setAvatarIndex] = useState(0);

  const groupAvatars = [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=150&h=150&q=80',
    'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=150&h=150&q=80',
  ];

  if (!isOpen) return null;

  const handleAddMember = (contact) => {
    if (!selectedMembers.some(m => m.id === contact.id)) {
      setSelectedMembers([...selectedMembers, contact]);
    }
  };

  const handleRemoveMember = (contactId) => {
    setSelectedMembers(selectedMembers.filter(m => m.id !== contactId));
  };

  const handleCreate = () => {
    if (!groupName.trim()) return;
    onCreateGroup({
      name: groupName,
      description: groupDesc,
      avatarUrl: groupAvatars[avatarIndex],
      members: selectedMembers,
    });
    // Reset state
    setGroupName('');
    setGroupDesc('');
    setSelectedMembers([]);
    onClose();
  };

  const filteredContacts = contactsList.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-md">
      {/* Modal Container */}
      <div className="bg-surface border border-outline-variant w-full max-w-[800px] h-[600px] flex flex-col shadow-2xl rounded-none">
        
        {/* Modal Header */}
        <div className="h-16 border-b border-outline-variant flex items-center justify-between px-lg flex-shrink-0 bg-surface-container-lowest">
          <h2 className="text-headline-sm font-bold text-primary">Create Group</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-surface-container border border-transparent hover:border-outline-variant transition-colors group"
          >
            <X className="w-5 h-5 text-on-surface-variant group-hover:text-primary" />
          </button>
        </div>

        {/* Modal Content Area (Asymmetric Grid) */}
        <div className="flex-1 flex h-full overflow-hidden">
          
          {/* Left Panel: Group Details (Step 1) */}
          <div className="w-1/3 border-r border-outline-variant bg-background p-lg flex flex-col gap-xl overflow-y-auto no-scrollbar">
            <div className="flex flex-col items-center gap-md pt-md">
              {/* Avatar Selection / Upload */}
              <div 
                onClick={() => setAvatarIndex((prev) => (prev + 1) % groupAvatars.length)}
                className="w-28 h-28 border border-dashed border-outline-variant flex items-center justify-center cursor-pointer hover:border-primary hover:bg-surface-container-lowest transition-all group relative overflow-hidden rounded-none"
              >
                <img 
                  className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity grayscale" 
                  src={groupAvatars[avatarIndex]}
                  alt="Group avatar preview"
                />
                <Camera className="w-8 h-8 text-on-surface-variant group-hover:text-primary z-10" />
              </div>
              <span className="font-semibold text-label-sm text-on-surface-variant tracking-wider uppercase">
                Tap to toggle theme
              </span>
            </div>

            <div className="flex flex-col gap-lg w-full">
              {/* Group Name Input */}
              <div className="relative group w-full pt-sm">
                <div className="relative border border-outline-variant focus-within:border-primary transition-colors duration-200">
                  <input 
                    type="text"
                    id="groupNameInput"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full bg-transparent border-none text-primary p-md pt-lg font-body-lg focus:ring-0 outline-none peer" 
                    placeholder=" "
                    required
                  />
                  <label 
                    htmlFor="groupNameInput"
                    className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-background px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
                  >
                    Group Name
                  </label>
                </div>
              </div>

              {/* Group Description Input */}
              <div className="relative group w-full pt-sm">
                <div className="relative border border-outline-variant focus-within:border-primary transition-colors duration-200">
                  <textarea 
                    id="groupDescInput"
                    value={groupDesc}
                    onChange={(e) => setGroupDesc(e.target.value)}
                    rows={4}
                    className="w-full bg-transparent border-none text-primary p-md pt-lg font-body-md focus:ring-0 outline-none resize-none peer" 
                    placeholder=" "
                  />
                  <label 
                    htmlFor="groupDescInput"
                    className="absolute left-md top-4 text-outline bg-background px-xs transition-all duration-200 ease-in-out peer-focus:-top-2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
                  >
                    Description
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Add Members (Step 2) */}
          <div className="w-2/3 flex flex-col bg-surface-container-lowest">
            
            {/* Selected Members Chip List (Horizontal Scroll) */}
            <div className="h-20 border-b border-outline-variant p-md flex items-center gap-sm overflow-x-auto no-scrollbar flex-shrink-0 bg-surface">
              {selectedMembers.map((member) => (
                <div 
                  key={member.id}
                  className="flex items-center gap-xs border border-outline-variant pl-sm pr-xs py-xs bg-background flex-shrink-0 rounded-none"
                >
                  <span className="font-semibold text-label-md text-primary">{member.name}</span>
                  <button 
                    onClick={() => handleRemoveMember(member.id)}
                    className="w-6 h-6 flex items-center justify-center hover:bg-surface-container border border-transparent transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-on-surface-variant hover:text-error" />
                  </button>
                </div>
              ))}
              {selectedMembers.length === 0 && (
                <span className="text-body-sm text-outline px-sm">No members added yet</span>
              )}
            </div>

            {/* Search Input */}
            <div className="p-md border-b border-outline-variant bg-background">
              <div className="relative flex items-center">
                <Search className="absolute left-md text-on-surface-variant w-4 h-4" />
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border border-outline-variant py-sm pl-xl pr-md text-body-md text-primary focus:outline-none focus:border-primary transition-colors rounded-none" 
                  placeholder="Search contacts..." 
                />
              </div>
            </div>

            {/* Contact List */}
            <div className="flex-grow overflow-y-auto no-scrollbar flex flex-col">
              {filteredContacts.map((contact) => {
                const isAdded = selectedMembers.some(m => m.id === contact.id);
                return (
                  <div 
                    key={contact.id}
                    className={`flex items-center justify-between p-md border-b border-outline-variant hover:bg-surface-container transition-colors group cursor-pointer ${
                      isAdded ? 'bg-surface-container-high' : ''
                    }`}
                  >
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 border border-outline-variant bg-surface flex items-center justify-center overflow-hidden shrink-0 rounded-none">
                        <img 
                          className="w-full h-full object-cover grayscale" 
                          src={contact.avatarUrl} 
                          alt={contact.name} 
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-label-lg text-primary">{contact.name}</span>
                        <span className="text-body-sm text-on-surface-variant">{contact.role}</span>
                      </div>
                    </div>
                    {isAdded ? (
                      <button 
                        onClick={() => handleRemoveMember(contact.id)}
                        className="border border-outline-variant px-md py-xs font-semibold text-label-md bg-primary text-surface hover:bg-background hover:text-primary transition-colors flex items-center gap-xs rounded-none"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Added
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleAddMember(contact)}
                        className="border border-outline-variant px-md py-xs font-semibold text-label-md text-primary hover:bg-primary hover:text-surface transition-colors rounded-none"
                      >
                        Add
                      </button>
                    )}
                  </div>
                );
              })}
              {filteredContacts.length === 0 && (
                <div className="p-xl text-center text-outline text-body-sm">
                  No contacts match your search
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="h-20 border-t border-outline-variant bg-surface flex items-center justify-end px-lg gap-md flex-shrink-0">
          <button 
            onClick={onClose}
            className="border border-outline-variant px-lg py-sm font-semibold text-label-lg text-primary hover:bg-surface-container transition-colors rounded-none"
          >
            Cancel
          </button>
          <button 
            onClick={handleCreate}
            disabled={!groupName.trim()}
            className={`border border-primary bg-primary px-lg py-sm font-semibold text-label-lg text-surface hover:bg-transparent hover:text-primary transition-colors rounded-none ${
              !groupName.trim() ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            Create Group
          </button>
        </div>

      </div>
    </div>
  );
}
