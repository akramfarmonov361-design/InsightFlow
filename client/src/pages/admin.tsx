import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/lib/websocket";

export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<any>(null);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      setLocation('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    if (!parsedUser.isAdmin) {
      setLocation('/dashboard');
      return;
    }
    
    setUser(parsedUser);
  }, [setLocation]);

  // WebSocket for real-time updates
  useWebSocket(user?.id, (message) => {
    if (message.type === 'new_contact') {
      queryClient.invalidateQueries({ queryKey: ['/api/contact'] });
      toast({
        title: "Yangi murojaat",
        description: "Yangi murojaat keldi",
      });
    }
  });

  // Fetch admin stats
  const { data: adminStats } = useQuery({
    queryKey: ['/api/admin/stats'],
    enabled: !!user?.isAdmin,
  });

  // Fetch all users
  const { data: users } = useQuery({
    queryKey: ['/api/admin/users'],
    enabled: !!user?.isAdmin,
  });

  // Fetch contact logs
  const { data: contactLogs } = useQuery({
    queryKey: ['/api/contact'],
    enabled: !!user?.isAdmin,
  });

  // Reply to contact mutation
  const replyMutation = useMutation({
    mutationFn: async ({ id, reply }: { id: string; reply: string }) => {
      const response = await apiRequest("PATCH", `/api/contact/${id}`, {
        reply,
        status: "answered",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact'] });
      setSelectedContact(null);
      setReplyMessage("");
      toast({
        title: "Javob yuborildi",
        description: "Murojaatga javob muvaffaqiyatli yuborildi",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xatolik",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update user subscription mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/users/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "Foydalanuvchi yangilandi",
        description: "Foydalanuvchi ma'lumotlari muvaffaqiyatli yangilandi",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Xatolik",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setLocation('/');
  };

  const handleReply = () => {
    if (selectedContact && replyMessage.trim()) {
      replyMutation.mutate({
        id: selectedContact.id,
        reply: replyMessage.trim(),
      });
    }
  };

  const handleUpdateUser = (userId: string, subscriptionType: string) => {
    updateUserMutation.mutate({
      id: userId,
      updates: { subscriptionType },
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('uz-UZ');
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      new: { text: "Yangi", className: "bg-blue-100 text-blue-800" },
      read: { text: "O'qilgan", className: "bg-yellow-100 text-yellow-800" },
      answered: { text: "Javoblangan", className: "bg-green-100 text-green-800" },
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.new;
    
    return (
      <Badge className={statusInfo.className}>
        {statusInfo.text}
      </Badge>
    );
  };

  const getChannelIcon = (channel: string) => {
    const iconMap = {
      webchat: "fas fa-comments",
      telegram: "fab fa-telegram",
      phone: "fas fa-phone",
      whatsapp: "fab fa-whatsapp",
      instagram: "fab fa-instagram",
    };
    
    return iconMap[channel as keyof typeof iconMap] || "fas fa-envelope";
  };

  if (!user?.isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-user-shield text-primary-foreground text-xl"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
                <p className="text-sm text-muted-foreground">ChatBot AI Platform</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground" data-testid="text-admin-name">
                {user.fullName}
              </span>
              <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
                <i className="fas fa-sign-out-alt mr-2"></i>
                Chiqish
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-stat-total-users">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-600">
                    {adminStats?.totalUsers || 0}
                  </div>
                  <div className="text-sm text-blue-600">Jami foydalanuvchi</div>
                </div>
                <i className="fas fa-users text-blue-600 text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-active-users">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-green-600">
                    {adminStats?.activeUsers || 0}
                  </div>
                  <div className="text-sm text-green-600">Faol foydalanuvchi</div>
                </div>
                <i className="fas fa-user-check text-green-600 text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-trial-users">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-yellow-600">
                    {adminStats?.trialUsers || 0}
                  </div>
                  <div className="text-sm text-yellow-600">Sinov foydalanuvchi</div>
                </div>
                <i className="fas fa-hourglass-half text-yellow-600 text-2xl"></i>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-conversations">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-purple-600">
                    {adminStats?.totalConversations || 0}
                  </div>
                  <div className="text-sm text-purple-600">Jami suhbatlar</div>
                </div>
                <i className="fas fa-comments text-purple-600 text-2xl"></i>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="contacts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="contacts" data-testid="tab-contacts">Aloqa loglari</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Foydalanuvchilar</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Sozlamalar</TabsTrigger>
          </TabsList>

          <TabsContent value="contacts">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <CardTitle>Aloqa loglari</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" data-testid="button-export-csv">
                      <i className="fas fa-download mr-2"></i>
                      Export CSV
                    </Button>
                    <Button variant="outline" data-testid="button-filter">
                      <i className="fas fa-filter mr-2"></i>
                      Filter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="table-responsive">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Foydalanuvchi</TableHead>
                        <TableHead>Kanal</TableHead>
                        <TableHead>Xabar</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Vaqt</TableHead>
                        <TableHead>Amal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contactLogs && contactLogs.length > 0 ? (
                        contactLogs.map((log: any) => (
                          <TableRow key={log.id} className="hover:bg-muted/30" data-testid={`contact-log-${log.id}`}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
                                  {(log.senderName || log.senderEmail || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-medium text-foreground">
                                    {log.senderName || 'Anonim'}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {log.senderEmail || log.senderPhone || ''}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <i className={`${getChannelIcon(log.channel)} text-primary`}></i>
                                <span className="text-sm capitalize">{log.channel}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm text-foreground max-w-xs truncate">
                                {log.message}
                              </div>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(log.status)}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(log.createdAt)}
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => setSelectedContact(log)}
                                    data-testid={`button-reply-${log.id}`}
                                  >
                                    {log.status === 'answered' ? (
                                      <i className="fas fa-eye"></i>
                                    ) : (
                                      <i className="fas fa-reply"></i>
                                    )}
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-md">
                                  <DialogHeader>
                                    <DialogTitle>
                                      {log.status === 'answered' ? 'Murojaat tafsilotlari' : 'Murojaatga javob berish'}
                                    </DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label>Xabar</Label>
                                      <div className="p-3 bg-muted rounded-lg text-sm">
                                        {log.message}
                                      </div>
                                    </div>
                                    
                                    {log.reply && (
                                      <div>
                                        <Label>Javob</Label>
                                        <div className="p-3 bg-primary/10 rounded-lg text-sm">
                                          {log.reply}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {log.status !== 'answered' && (
                                      <div>
                                        <Label htmlFor="reply">Javob yozing</Label>
                                        <Textarea
                                          id="reply"
                                          value={replyMessage}
                                          onChange={(e) => setReplyMessage(e.target.value)}
                                          placeholder="Javobingizni yozing..."
                                          className="mt-2"
                                          data-testid="textarea-reply"
                                        />
                                        <Button 
                                          onClick={handleReply}
                                          disabled={!replyMessage.trim() || replyMutation.isPending}
                                          className="w-full mt-3"
                                          data-testid="button-send-reply"
                                        >
                                          {replyMutation.isPending ? "Yuborilmoqda..." : "Javob yuborish"}
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Aloqa loglari topilmadi
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Foydalanuvchilar boshqaruvi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="table-responsive">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Foydalanuvchi</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Obuna turi</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Ro'yxatdan o'tgan</TableHead>
                        <TableHead>Amal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users && users.length > 0 ? (
                        users.filter((user: any) => !user.isAdmin).map((user: any) => (
                          <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
                                  {user.fullName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-medium text-foreground">{user.fullName}</div>
                                  <div className="text-sm text-muted-foreground">{user.email}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{user.phone}</TableCell>
                            <TableCell>
                              <Badge 
                                className={
                                  user.subscriptionType === 'trial' 
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                                }
                              >
                                {user.subscriptionType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                className={
                                  user.isActive 
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }
                              >
                                {user.isActive ? 'Faol' : 'Bloklangan'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(user.createdAt)}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={user.subscriptionType}
                                onValueChange={(value) => handleUpdateUser(user.id, value)}
                              >
                                <SelectTrigger className="w-32" data-testid={`select-subscription-${user.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="trial">Trial</SelectItem>
                                  <SelectItem value="monthly">Monthly</SelectItem>
                                  <SelectItem value="quarterly">Quarterly</SelectItem>
                                  <SelectItem value="annual">Annual</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Foydalanuvchilar topilmadi
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tizim sozlamalari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Platform holati</Label>
                    <p className="text-sm text-muted-foreground">Tizim normal ishlayapti</p>
                  </div>
                  
                  <div>
                    <Label>AI xizmatlari</Label>
                    <div className="flex items-center space-x-4 mt-2">
                      <Badge className="bg-green-100 text-green-800">Gemini: Faol</Badge>
                      <Badge className="bg-green-100 text-green-800">OpenAI: Faol</Badge>
                    </div>
                  </div>
                  
                  <div>
                    <Label>Webhook lari</Label>
                    <div className="flex items-center space-x-4 mt-2">
                      <Badge className="bg-green-100 text-green-800">Telegram: Faol</Badge>
                      <Badge className="bg-yellow-100 text-yellow-800">WhatsApp: Sozlash</Badge>
                      <Badge className="bg-yellow-100 text-yellow-800">Instagram: Sozlash</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Marketing avtomatizatsiyasi</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Sinov muddati tugagan foydalanuvchilarga har 48 soatda marketing xabarlar yuboriladi.
                  </p>
                  <Button variant="outline" data-testid="button-marketing-settings">
                    <i className="fas fa-cog mr-2"></i>
                    Sozlamalar
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
