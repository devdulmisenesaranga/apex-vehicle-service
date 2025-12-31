'use client';

import { useState, KeyboardEvent, FormEvent, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '../theme';
import '../Chat.css';

const API_URL = import.meta.env.VITE_API_URL;

interface ChatMessage {
  sender: 'user' | 'bot';
  message: string;
}

const ChatPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const { theme } = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  let customer_id = localStorage.getItem('customer_id');
  if (!customer_id) {
    const now = new Date();
    customer_id =
      now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0') +
      now.getHours().toString().padStart(2, '0') +
      now.getMinutes().toString().padStart(2, '0') +
      now.getSeconds().toString().padStart(2, '0') +
      now.getMilliseconds().toString().padStart(3, '0');
    localStorage.setItem('customer_id', customer_id);
  }

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);


  useEffect(() => {
    if (isOpen && customer_id) {
      fetch(`${API_URL}/getChatMessages.php?customer_id=${customer_id}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            setChatHistory(data.messages);
            console.log(data);
          } else {
            toast.error(data.message || 'Failed to load chat');
          }
        })
        .catch(err => {
          console.error(err);
          toast.error('Failed to load chat messages');
        });
    }
  }, [isOpen]);



  const handleSend = async () => {
    if (!message.trim()) return;

    setChatHistory([...chatHistory, { sender: 'user', message: message }]);
    setIsSending(true);

    try {
      const res = await fetch(`${API_URL}/addChatMessage.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id,
          sender: 'user',
          message
        })
      });

      const result = await res.json();

      console.log(result);

      if (result.status === 'success') {
        // optional: bot reply if backend provides
        if (result.reply) {
          setChatHistory(prev => [...prev, { sender: 'bot', message: result.reply }]);
        }
      } else {
        toast.error(result.message || 'Failed to send message');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again later.');
      console.error('Chat error:', err);
    } finally {
      setIsSending(false);
      setMessage('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSend();
  };

  const chatBg = theme === 'dark' ? 'bg-card/80 backdrop-blur-md border-gray-700' : 'bg-white/95 border-gray-200';
  const userMsgBg = 'bg-primary text-white rounded-tr-2xl rounded-bl-2xl rounded-tl-xl rounded-br-xl';
  const botMsgBg = theme === 'dark' ? 'bg-card/70 text-gray-100 rounded-tl-2xl rounded-br-2xl rounded-tr-xl rounded-bl-xl' : 'bg-gray-200 text-gray-800 rounded-tl-2xl rounded-br-2xl rounded-tr-xl rounded-bl-xl';
  const inputBg = theme === 'dark' ? 'bg-card/70 text-white placeholder-gray-400 border-gray-600' : 'bg-white text-black placeholder-gray-400 border-gray-300';

  return (
    <>
      {!isOpen && (
        <motion.button
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.1 }}
          className="fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all duration-300"
        >
          <MessageCircle size={24} />
        </motion.button>
      )}

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`fixed bottom-6 right-6 w-80 h-[520px] ${chatBg} shadow-2xl rounded-2xl flex flex-col overflow-hidden border z-99`}
        >
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-12 bg-primary/70 rounded-t-2xl flex justify-between items-center px-3">
              <h2 className="text-sm font-semibold text-white">Chat with ApexCenter</h2>
              <button onClick={() => setIsOpen(false)}>
                <X size={18} className="text-white" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-3 overflow-y-auto max-h-[calc(100%-60px)] mt-12 chat-scroll">
            {chatHistory.length === 0 ? (
              <p className="text-gray-500 text-sm text-center mt-5">Start chatting with us...</p>
            ) : (
              chatHistory.map((chat, index) => (
                <div
                  key={index}
                  className={`mb-2 flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`px-3 py-2 text-sm max-w-[70%] ${chat.sender === 'user' ? userMsgBg : botMsgBg}`}>
                    {chat.message}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-gray-200 flex items-center gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type a message..."
              className={`flex-1 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary ${inputBg}`}
            />
            <button
              onClick={handleSend}
              className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition-colors duration-300"
              disabled={isSending}
            >
              <Send size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default ChatPopup;
