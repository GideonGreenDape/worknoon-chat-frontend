import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, Smile, SendHorizontal } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react'; 

export default function ChatInputBar({ onSend }) {
  const [text, setText] = useState('');
  const [showPicker, setShowPicker] = useState(false); // Tracks visibility state
  const fileInputRef = useRef(null);
  const pickerRef = useRef(null); // Used to detect clicks outside to close it

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    onSend(text.trim());
    setText('');
    setShowPicker(false); // Close tray on send
  };

  // 2. Append the selected emoji straight into your active text state
  const handleEmojiClick = (emojiData) => {
    setText((prevText) => prevText + emojiData.emoji);
    setShowPicker(false);
  };

  // 3. Optional: Close the picker automatically if user clicks away anywhere else on screen
  useEffect(() => {
    function handleClickOutside(event) {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFileTrigger = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    alert(`Mock Uploading: ${files[0].name}.`);
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="p-3 bg-white border-t border-slate-200 flex flex-col gap-2 flex-shrink-0 relative"
    >
      {/* 4. FLOATING PICKER PORTAL WINDOW */}
      {showPicker && (
        <div ref={pickerRef} className="absolute bottom-20 left-3 z-50 shadow-2xl rounded-2xl overflow-hidden">
          <EmojiPicker 
            onEmojiClick={handleEmojiClick} 
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
            height={350}
            width={300}
          />
        </div>
      )}

      <div className="w-full border border-slate-200 rounded-xl bg-slate-50 flex flex-col focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-100 transition-all duration-150">
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type message here..."
          className="w-full bg-transparent resize-none border-0 p-3 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />

        <div className="px-3 py-2 flex items-center justify-between border-t border-slate-100 bg-white rounded-b-xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-lg cursor-pointer text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition"
              title="Upload file assets"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileTrigger} className="hidden" multiple />

            {/* 5. INTERACTIVE TOGGLE KEY TRIGGER */}
            <button 
              type="button" 
              onClick={() => setShowPicker(!showPicker)}
              className={`p-2 rounded-lg transition cursor-pointer ${showPicker ? 'text-indigo-500 bg-indigo-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
              title="Choose an emoji"
            >
              <Smile className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!text.trim()}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
              text.trim() ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <span>Send</span>
            <SendHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </form>
  );
}