import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      setLocation('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
  }, [setLocation]);

  // Fetch user stats
  const { data: stats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
    enabled: !!user,
  });

  // Fetch knowledge base
  const { data: knowledgeBase } = useQuery({
    queryKey: ['/api/knowledge-base'],
    enabled: !!user,
  });

  // Fetch conversations
  const { data: conversations } = useQuery({
    queryKey: ['/api/conversations'],
    enabled: !!user,
  });

  // Fetch bot configurations
  const { data: telegramConfig } = useQuery({
    queryKey: ['/api/bots', 'telegram', 'config'],
    enabled: !!user,
  });

  // File upload mutation
  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/knowledge-base', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/knowledge-base'] });
      toast({
        title: "Muvaffaqiyat!",
        description: "Fayl yuklandi va tahlil qilindi.",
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

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadFileMutation.mutate(file);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setLocation('/');
  };

  if (!user) return null;

  const trialDaysLeft = user.trialEndsAt 
    ? Math.max(0, Math.ceil((new Date(user.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navigation isAuthenticated={true} onLogout={handleLogout} />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 rounded-xl mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-username">{user.fullName}</h1>
              <p className="opacity-90">
                {user.subscriptionType === 'trial' 
                  ? `Sinov muddat: ${trialDaysLeft} kun qoldi`
                  : `Reja: ${user.subscriptionType}`
                }
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge 
                className={`text-sm ${user.subscriptionType === 'trial' ? 'bg-secondary' : 'bg-green-500'}`}
                data-testid="badge-subscription"
              >
                {user.subscriptionType === 'trial' ? 'Bepul sinov' : 'Faol obuna'}
              </Badge>
              {user.subscriptionType === 'trial' && (
                <Button 
                  variant="secondary" 
                  className="bg-primary-foreground text-primary"
                  data-testid="button-upgrade"
                >
                  Tarifni yangilash
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-stat-messages">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary">{(stats as any)?.totalMessages || 0}</div>
              <div className="text-sm text-muted-foreground">Jami xabarlar</div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-conversations">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-secondary">{(stats as any)?.activeConversations || 0}</div>
              <div className="text-sm text-muted-foreground">Faol suhbatlar</div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-accuracy">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-accent">98%</div>
              <div className="text-sm text-muted-foreground">Javob aniqligi</div>
            </CardContent>
          </Card>
          
          <Card data-testid="card-stat-platforms">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary">{(stats as any)?.platforms || 0}</div>
              <div className="text-sm text-muted-foreground">Ulangan platform</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="knowledge" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="knowledge" data-testid="tab-knowledge">Bilim bazasi</TabsTrigger>
            <TabsTrigger value="platforms" data-testid="tab-platforms">Platformalar</TabsTrigger>
            <TabsTrigger value="conversations" data-testid="tab-conversations">Suhbatlar</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Sozlamalar</TabsTrigger>
          </TabsList>

          <TabsContent value="knowledge">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-database mr-3 text-primary"></i>
                  Bilim bazasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {knowledgeBase ? (
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold" data-testid="text-kb-filename">{(knowledgeBase as any).filename}</h4>
                        <p className="text-sm text-muted-foreground">
                          {(knowledgeBase as any).fileType.toUpperCase()} • {Math.round((knowledgeBase as any).size / 1024)}KB
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Faol</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Yuklangan: {new Date((knowledgeBase as any).createdAt).toLocaleDateString('uz-UZ')}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <i className="fas fa-upload text-4xl mb-4"></i>
                    <p>Hali bilim bazasi yuklanmagan</p>
                  </div>
                )}

                <div>
                  <Label htmlFor="file-upload" className="block mb-2">
                    Yangi fayl yuklash (PDF, DOCX, CSV, TXT)
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.docx,.csv,.txt"
                    onChange={handleFileUpload}
                    disabled={uploadFileMutation.isPending}
                    className="h-12"
                    data-testid="input-file-upload"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Maksimal hajm: 10MB
                  </p>
                </div>

                {uploadFileMutation.isPending && (
                  <div className="text-center py-4">
                    <div className="inline-flex items-center text-primary">
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Fayl yuklanmoqda va tahlil qilinmoqda...
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="platforms">
            <div className="grid md:grid-cols-3 gap-6">
              <Card data-testid="card-platform-telegram">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fab fa-telegram text-blue-500 mr-3"></i>
                    Telegram
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {telegramConfig && (telegramConfig as any)?.isActive ? (
                    <>
                      <Badge className="bg-green-100 text-green-800 mb-4">Faol</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        Bot faol va xabarlarni qabul qilmoqda
                      </p>
                    </>
                  ) : (
                    <>
                      <Badge className="bg-yellow-100 text-yellow-800 mb-4">Sozlash</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        Bot token kiritilmagan
                      </p>
                    </>
                  )}
                  <Button variant="outline" className="w-full" data-testid="button-configure-telegram">
                    <i className="fas fa-cog mr-2"></i>
                    Sozlash
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-platform-whatsapp">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fab fa-whatsapp text-green-500 mr-3"></i>
                    WhatsApp
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className="bg-yellow-100 text-yellow-800 mb-4">Sozlash</Badge>
                  <p className="text-sm text-muted-foreground mb-4">
                    Meta Business API ni sozlang
                  </p>
                  <Button variant="outline" className="w-full" data-testid="button-configure-whatsapp">
                    <i className="fas fa-plus mr-2"></i>
                    Ulash
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-platform-instagram">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fab fa-instagram text-pink-500 mr-3"></i>
                    Instagram
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className="bg-gray-100 text-gray-800 mb-4">Kutish</Badge>
                  <p className="text-sm text-muted-foreground mb-4">
                    Facebook Graph API ni sozlang
                  </p>
                  <Button variant="outline" className="w-full" data-testid="button-configure-instagram">
                    <i className="fas fa-plus mr-2"></i>
                    Ulash
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="conversations">
            <Card>
              <CardHeader>
                <CardTitle>So'nggi suhbatlar</CardTitle>
              </CardHeader>
              <CardContent>
                {conversations && (conversations as any).length > 0 ? (
                  <div className="space-y-4">
                    {(conversations as any).map((conv: any) => (
                      <div 
                        key={conv.id} 
                        className="p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer"
                        data-testid={`conversation-${conv.id}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <i className={`fab fa-${conv.platform} text-lg`}></i>
                            <div>
                              <h4 className="font-medium">{conv.platformUsername || conv.platformUserId}</h4>
                              <p className="text-sm text-muted-foreground">{conv.platform}</p>
                            </div>
                          </div>
                          <Badge variant="outline">{conv.messageCount} xabar</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {conv.lastMessage}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(conv.updatedAt).toLocaleString('uz-UZ')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <i className="fas fa-comments text-4xl mb-4"></i>
                    <p>Hali suhbatlar yo'q</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-brain mr-3 text-accent"></i>
                    AI sozlamalari
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Hozirgi model</Label>
                    <p className="text-sm text-muted-foreground">Google Gemini 2.5 Flash</p>
                  </div>
                  <Button variant="outline" data-testid="button-ai-settings">
                    <i className="fas fa-cog mr-2"></i>
                    AI sozlamalarini o'zgartirish
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-user mr-3 text-primary"></i>
                    Profil ma'lumotlari
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>To'liq ism</Label>
                      <p className="text-sm text-muted-foreground">{user.fullName}</p>
                    </div>
                    <div>
                      <Label>Email</Label>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div>
                      <Label>Telefon</Label>
                      <p className="text-sm text-muted-foreground">{user.phone}</p>
                    </div>
                    <div>
                      <Label>Til</Label>
                      <p className="text-sm text-muted-foreground">O'zbek</p>
                    </div>
                  </div>
                  <Button variant="outline" data-testid="button-edit-profile">
                    <i className="fas fa-edit mr-2"></i>
                    Profilni tahrirlash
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
