'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { Send, Bot, User as UserIcon } from 'lucide-react';
import { getFromStorage, setToStorage, STORAGE_KEYS, generateId } from '@/lib/localStorage';
import { User, ChatMessage } from '@/types';
import { getChatbotResponse } from '@/lib/chatbot';

export default function ChatAssistant() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentUser = getFromStorage<User>(STORAGE_KEYS.USER);
    if (!currentUser) {
      router.push('/auth/login');
      return;
    }
    
    setUser(currentUser);

    // Load chat history
    const chatHistory = getFromStorage<ChatMessage[]>(STORAGE_KEYS.CHAT_HISTORY) || [];
    const userChatHistory = chatHistory.filter(msg => 
      msg.sender === 'bot' || 
      (msg.sender === 'user' && msg.id.includes(currentUser.id))
    );

    if (userChatHistory.length === 0) {
      // Add welcome message if no chat history
      const welcomeMessage: ChatMessage = {
        id: generateId(),
        message: "Hello! I'm your MedAI Assistant. I'm here to help you with your health management needs. You can ask me about medicine reminders, emergency contacts, health reports, prescriptions, or blood donation. How can I assist you today?",
        sender: 'bot',
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMessage]);
    } else {
      setMessages(userChatHistory);
    }
  }, [router]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    const userMessage: ChatMessage = {
      id: `${user.id}_${generateId()}`,
      message: newMessage.trim(),
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const response = getChatbotResponse(newMessage);
      
      const botMessage: ChatMessage = {
        id: generateId(),
        message: response.response,
        sender: 'bot',
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      // Save chat history
      const allMessages = getFromStorage<ChatMessage[]>(STORAGE_KEYS.CHAT_HISTORY) || [];
      const updatedMessages = [...allMessages, userMessage, botMessage];
      setToStorage(STORAGE_KEYS.CHAT_HISTORY, updatedMessages);
    }, 1000 + Math.random() * 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickSuggestions = [
    "Set up a medicine reminder",
    "How do I upload a health report?",
    "Emergency contact help",
    "Scan a prescription",
    "Blood donation information",
    "Health tips"
  ];

  const handleSuggestionClick = (suggestion: string) => {
    setNewMessage(suggestion);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">MedAI Assistant</h1>
              <p className="text-gray-600">
                Get instant health guidance and support from your AI assistant
              </p>
            </div>

            <Card className="border-0 shadow-lg h-[600px] flex flex-col">
              <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-teal-50">
                <CardTitle className="flex items-center space-x-2">
                  <Bot className="h-6 w-6 text-blue-600" />
                  <span>Chat Assistant</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 p-0">
                {/* Messages Area */}
                <div className="h-96 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg flex items-start space-x-2 ${
                          message.sender === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        {message.sender === 'bot' && (
                          <Bot className="h-4 w-4 mt-1 flex-shrink-0 text-blue-600" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm">{message.message}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'
                          }`}>
                            {new Date(message.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                        {message.sender === 'user' && (
                          <UserIcon className="h-4 w-4 mt-1 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg flex items-center space-x-2">
                        <Bot className="h-4 w-4 text-blue-600" />
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Suggestions */}
                {messages.length <= 1 && (
                  <div className="px-4 pb-4 border-b">
                    <p className="text-sm text-gray-600 mb-3">Quick suggestions:</p>
                    <div className="flex flex-wrap gap-2">
                      {quickSuggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="text-xs"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Input Area */}
                <div className="p-4">
                  <div className="flex space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      disabled={isTyping}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || isTyping}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Press Enter to send, Shift+Enter for new line
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}