import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import { telegramConfigSchema, whatsappConfigSchema, instagramConfigSchema, type TelegramConfigData, type WhatsAppConfigData, type InstagramConfigData } from "@shared/schema";

// Frontend form schemas (these collect the raw form data before being transformed)
const telegramFormSchema = z.object({
  token: z.string().min(10, "Bot token kiritilishi shart"),
});

const whatsappFormSchema = z.object({
  token: z.string().min(10, "Access token kiritilishi shart"),
  phoneNumberId: z.string().min(5, "Phone Number ID kiritilishi shart"),
  businessAccountId: z.string().min(5, "Business Account ID kiritilishi shart"),
});

const instagramFormSchema = z.object({
  token: z.string().min(10, "Access token kiritilishi shart"),
  pageId: z.string().min(5, "Page ID kiritilishi shart"),
});

type TelegramFormData = z.infer<typeof telegramFormSchema>;
type WhatsAppFormData = z.infer<typeof whatsappFormSchema>;
type InstagramFormData = z.infer<typeof instagramFormSchema>;

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<any>(null);
  
  // Dialog states
  const [telegramDialogOpen, setTelegramDialogOpen] = useState(false);
  const [whatsappDialogOpen, setWhatsappDialogOpen] = useState(false);
  const [instagramDialogOpen, setInstagramDialogOpen] = useState(false);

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

  const { data: whatsappConfig } = useQuery({
    queryKey: ['/api/bots', 'whatsapp', 'config'],
    enabled: !!user,
  });

  const { data: instagramConfig } = useQuery({
    queryKey: ['/api/bots', 'instagram', 'config'],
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

  // Platform configuration mutations
  const configTelegramMutation = useMutation({
    mutationFn: async (data: TelegramFormData) => {
      const payload: TelegramConfigData = {
        token: data.token,
        settings: {}
      };
      const response = await apiRequest("POST", "/api/bots/telegram/config", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', 'telegram', 'config'] });
      setTelegramDialogOpen(false);
      toast({
        title: "Muvaffaqiyat!",
        description: "Telegram bot muvaffaqiyatli sozlandi.",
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

  const configWhatsAppMutation = useMutation({
    mutationFn: async (data: WhatsAppFormData) => {
      const payload: WhatsAppConfigData = {
        token: data.token,
        settings: {
          phoneNumberId: data.phoneNumberId,
          businessAccountId: data.businessAccountId,
        }
      };
      const response = await apiRequest("POST", "/api/bots/whatsapp/config", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', 'whatsapp', 'config'] });
      setWhatsappDialogOpen(false);
      toast({
        title: "Muvaffaqiyat!",
        description: "WhatsApp muvaffaqiyatli sozlandi.",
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

  const configInstagramMutation = useMutation({
    mutationFn: async (data: InstagramFormData) => {
      const payload: InstagramConfigData = {
        token: data.token,
        settings: {
          pageId: data.pageId,
        }
      };
      const response = await apiRequest("POST", "/api/bots/instagram/config", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bots', 'instagram', 'config'] });
      setInstagramDialogOpen(false);
      toast({
        title: "Muvaffaqiyat!",
        description: "Instagram muvaffaqiyatli sozlandi.",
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

  // Form hooks
  const telegramForm = useForm<TelegramFormData>({
    resolver: zodResolver(telegramFormSchema),
    defaultValues: {
      token: "",
    },
  });

  const whatsappForm = useForm<WhatsAppFormData>({
    resolver: zodResolver(whatsappFormSchema),
    defaultValues: {
      token: "",
      phoneNumberId: "",
      businessAccountId: "",
    },
  });

  const instagramForm = useForm<InstagramFormData>({
    resolver: zodResolver(instagramFormSchema),
    defaultValues: {
      token: "",
      pageId: "",
    },
  });

  // Form hydration - prefill existing values
  useEffect(() => {
    if (telegramConfig && (telegramConfig as any)?.settings) {
      // Don't prefill token for security, just reset form to clean state
      telegramForm.reset({ token: "" });
    }
  }, [telegramConfig, telegramForm]);

  useEffect(() => {
    if (whatsappConfig && (whatsappConfig as any)?.settings) {
      const settings = (whatsappConfig as any).settings;
      whatsappForm.reset({
        token: "", // Don't prefill token for security
        phoneNumberId: settings.phoneNumberId || "",
        businessAccountId: settings.businessAccountId || "",
      });
    }
  }, [whatsappConfig, whatsappForm]);

  useEffect(() => {
    if (instagramConfig && (instagramConfig as any)?.settings) {
      const settings = (instagramConfig as any).settings;
      instagramForm.reset({
        token: "", // Don't prefill token for security  
        pageId: settings.pageId || "",
      });
    }
  }, [instagramConfig, instagramForm]);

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
                  <Dialog open={telegramDialogOpen} onOpenChange={setTelegramDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full" data-testid="button-configure-telegram">
                        <i className="fas fa-cog mr-2"></i>
                        Sozlash
                      </Button>
                    </DialogTrigger>
                  </Dialog>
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
                  {whatsappConfig && (whatsappConfig as any)?.isActive ? (
                    <>
                      <Badge className="bg-green-100 text-green-800 mb-4">Faol</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        WhatsApp Business API ulangan
                      </p>
                    </>
                  ) : (
                    <>
                      <Badge className="bg-yellow-100 text-yellow-800 mb-4">Sozlash</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        Meta Business API ni sozlang
                      </p>
                    </>
                  )}
                  <Dialog open={whatsappDialogOpen} onOpenChange={setWhatsappDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full" data-testid="button-configure-whatsapp">
                        <i className="fas fa-plus mr-2"></i>
                        Ulash
                      </Button>
                    </DialogTrigger>
                  </Dialog>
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
                  {instagramConfig && (instagramConfig as any)?.isActive ? (
                    <>
                      <Badge className="bg-green-100 text-green-800 mb-4">Faol</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        Instagram API ulangan
                      </p>
                    </>
                  ) : (
                    <>
                      <Badge className="bg-gray-100 text-gray-800 mb-4">Kutish</Badge>
                      <p className="text-sm text-muted-foreground mb-4">
                        Facebook Graph API ni sozlang
                      </p>
                    </>
                  )}
                  <Dialog open={instagramDialogOpen} onOpenChange={setInstagramDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full" data-testid="button-configure-instagram">
                        <i className="fas fa-plus mr-2"></i>
                        Ulash
                      </Button>
                    </DialogTrigger>
                  </Dialog>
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

        {/* Configuration Dialogs */}
        <Dialog open={telegramDialogOpen} onOpenChange={setTelegramDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Telegram Bot Sozlash</DialogTitle>
              <DialogDescription>
                BotFather dan olgan bot tokeningizni kiriting
              </DialogDescription>
            </DialogHeader>
            <Form {...telegramForm}>
              <form onSubmit={telegramForm.handleSubmit((data) => configTelegramMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={telegramForm.control}
                  name="token"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bot Token</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="1234567890:ABCdefGhIJKLmnoPQRsTuVwXYz"
                          {...field}
                          data-testid="input-telegram-token"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setTelegramDialogOpen(false)}
                    data-testid="button-cancel-telegram"
                  >
                    Bekor qilish
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={configTelegramMutation.isPending}
                    data-testid="button-save-telegram"
                  >
                    {configTelegramMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                  </Button>
                </div>
              </form>
            </Form>
            {telegramConfig && (telegramConfig as any)?.webhookUrl && (
              <div className="mt-4 p-3 bg-muted rounded-md">
                <Label className="text-sm font-medium">Webhook URL:</Label>
                <code className="block mt-1 p-2 bg-background rounded text-xs break-all">
                  {(telegramConfig as any).webhookUrl}
                </code>
                <p className="text-xs text-muted-foreground mt-1">
                  Bu URL ni BotFather da o'rnating
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={whatsappDialogOpen} onOpenChange={setWhatsappDialogOpen}>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>WhatsApp Business API Sozlash</DialogTitle>
              <DialogDescription>
                Meta Business dasturidan olgan ma'lumotlarni kiriting
              </DialogDescription>
            </DialogHeader>
            <Form {...whatsappForm}>
              <form onSubmit={whatsappForm.handleSubmit((data) => configWhatsAppMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={whatsappForm.control}
                  name="token"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Access Token</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="EAAxxxxxxxxxxxxxxxxx"
                          {...field}
                          data-testid="input-whatsapp-token"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={whatsappForm.control}
                  name="phoneNumberId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123456789012345"
                          {...field}
                          data-testid="input-whatsapp-phone-number-id"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={whatsappForm.control}
                  name="businessAccountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Account ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="987654321098765"
                          {...field}
                          data-testid="input-whatsapp-business-account-id"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setWhatsappDialogOpen(false)}
                    data-testid="button-cancel-whatsapp"
                  >
                    Bekor qilish
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={configWhatsAppMutation.isPending}
                    data-testid="button-save-whatsapp"
                  >
                    {configWhatsAppMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                  </Button>
                </div>
              </form>
            </Form>
            {whatsappConfig && (whatsappConfig as any)?.webhookUrl && (
              <div className="mt-4 p-3 bg-muted rounded-md">
                <Label className="text-sm font-medium">Webhook URL:</Label>
                <code className="block mt-1 p-2 bg-background rounded text-xs break-all">
                  {(whatsappConfig as any).webhookUrl}
                </code>
                <p className="text-xs text-muted-foreground mt-1">
                  Bu URL ni Meta Business dasturida o'rnating
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={instagramDialogOpen} onOpenChange={setInstagramDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Instagram API Sozlash</DialogTitle>
              <DialogDescription>
                Facebook Graph API ma'lumotlarini kiriting
              </DialogDescription>
            </DialogHeader>
            <Form {...instagramForm}>
              <form onSubmit={instagramForm.handleSubmit((data) => configInstagramMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={instagramForm.control}
                  name="token"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Access Token</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="IGQVxxxxxxxxxxxxxxx"
                          {...field}
                          data-testid="input-instagram-token"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={instagramForm.control}
                  name="pageId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123456789012345"
                          {...field}
                          data-testid="input-instagram-page-id"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setInstagramDialogOpen(false)}
                    data-testid="button-cancel-instagram"
                  >
                    Bekor qilish
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={configInstagramMutation.isPending}
                    data-testid="button-save-instagram"
                  >
                    {configInstagramMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                  </Button>
                </div>
              </form>
            </Form>
            {instagramConfig && (instagramConfig as any)?.webhookUrl && (
              <div className="mt-4 p-3 bg-muted rounded-md">
                <Label className="text-sm font-medium">Webhook URL:</Label>
                <code className="block mt-1 p-2 bg-background rounded text-xs break-all">
                  {(instagramConfig as any).webhookUrl}
                </code>
                <p className="text-xs text-muted-foreground mt-1">
                  Bu URL ni Facebook Graph API da o'rnating
                </p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
