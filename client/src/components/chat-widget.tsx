import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/lib/websocket";

interface Message {
  id: string;
  content: string;
  isFromUser: boolean;
  timestamp: Date;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // WebSocket for real-time updates - only for logged in admin users
  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.isAdmin) {
        setUser(parsedUser);
      }
    }
  }, []);

  useWebSocket(user?.isAdmin ? user.id : null, (wsMessage) => {
    if (wsMessage.type === 'contact_reply' && wsMessage.data.reply) {
      const newMessage: Message = {
        id: `admin-${Date.now()}`,
        content: wsMessage.data.reply,
        isFromUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, newMessage]);
    }
  });

  useEffect(() => {
    if (isOpen) {
      // Add initial admin message
      const initialMessage: Message = {
        id: 'initial',
        content: 'Salom! Men sizga qanday yordam bera olaman?',
        isFromUser: false,
        timestamp: new Date(),
      };
      setMessages([initialMessage]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content: message.trim(),
      isFromUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setMessage("");
    setIsLoading(true);

    try {
      // Send message to contact log API
      await apiRequest("POST", "/api/contact", {
        channel: "webchat",
        senderName: "Website Visitor",
        senderEmail: "",
        senderPhone: "",
        message: userMessage.content,
        status: "new",
      });

      // Add confirmation message
      const confirmMessage: Message = {
        id: `confirm-${Date.now()}`,
        content: "Xabaringiz qabul qilindi. Tez orada javob beramiz!",
        isFromUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, confirmMessage]);

      toast({
        title: "Xabar yuborildi",
        description: "Sizning xabaringiz admin panelida ko'rinadi",
      });
    } catch (error: any) {
      toast({
        title: "Xatolik",
        description: "Xabar yuborishda xatolik yuz berdi",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-widget">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            className="pulse-button bg-primary text-primary-foreground w-16 h-16 rounded-full shadow-lg hover:scale-105 transition-transform relative"
            data-testid="button-chat-widget"
          >
            <div className="flex flex-col items-center">
              <span className="text-2xl">💡</span>
              {isOnline && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-md p-0 gap-0" data-testid="dialog-chat">
          <Card className="border-0 shadow-none">
            {/* Header */}
            <CardHeader className="bg-primary text-primary-foreground p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-headset"></i>
                  </div>
                  <div>
                    <h3 className="font-semibold">Yordam kerakmi?</h3>
                    <div className="flex items-center text-sm opacity-90">
                      <div className={`w-2 h-2 rounded-full mr-2 ${isOnline ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                      {isOnline ? 'Online yordam' : 'Offline'}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>

            {/* Messages */}
            <CardContent className="p-0">
              <div className="h-80 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.isFromUser ? 'justify-end' : 'items-start'}`}
                  >
                    {!msg.isFromUser && (
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mr-3">
                        <i className="fas fa-robot text-primary-foreground text-sm"></i>
                      </div>
                    )}
                    <div
                      className={`max-w-xs px-3 py-2 rounded-lg ${
                        msg.isFromUser
                          ? 'bg-primary text-primary-foreground rounded-tr-none'
                          : 'bg-muted text-foreground rounded-tl-none'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-xs mt-1 opacity-70`}>
                        {msg.timestamp.toLocaleTimeString('uz-UZ', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mr-3">
                      <i className="fas fa-robot text-primary-foreground text-sm"></i>
                    </div>
                    <div className="bg-muted text-foreground px-3 py-2 rounded-lg rounded-tl-none">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border">
                <div className="flex space-x-2">
                  <Input 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Xabaringizni yozing..."
                    className="flex-1 h-10"
                    disabled={isLoading}
                    data-testid="input-chat-message"
                  />
                  <Button 
                    onClick={sendMessage}
                    disabled={!message.trim() || isLoading}
                    size="sm"
                    className="px-4"
                    data-testid="button-send-message"
                  >
                    <i className="fas fa-paper-plane"></i>
                  </Button>
                </div>
                
                <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <i className="fas fa-phone"></i>
                    <span>+998 90 123-45-67</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <i className="fab fa-telegram"></i>
                    <span>@XabarBotUZ</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    </div>
  );
}
