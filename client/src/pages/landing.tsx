import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import LanguageSelector from "@/components/language-selector";
import Navigation from "@/components/navigation";
import { z } from "zod";

type RegisterFormData = z.infer<typeof insertUserSchema>;

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/register", data);
      const result = await response.json();

      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));

      toast({
        title: "Ro'yxatdan o'tish muvaffaqiyatli!",
        description: "3 kunlik bepul sinov boshlandi.",
      });

      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: "Xatolik",
        description: error.message || "Ro'yxatdan o'tishda xatolik yuz berdi",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <Navigation />

      {/* Hero Section */}
      <section className="uzbek-pattern py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center px-4 py-2 bg-secondary/20 rounded-full">
                  <span className="text-sm font-medium text-secondary-foreground">
                    🚀 3 kun bepul sinov
                  </span>
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight">
                  AI Chatbot<br/>
                  <span className="gradient-uzbek bg-clip-text text-transparent">Platformasi</span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg">
                  Telegram, WhatsApp va Instagram uchun AI yordamchi yarating. 
                  O'z bilim bazangizni yuklang va avtomatik javoblar oling.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="text-lg h-12 px-8"
                  onClick={() => document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' })}
                  data-testid="button-start-free"
                >
                  Bepul boshlash
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg h-12 px-8"
                  data-testid="button-watch-demo"
                >
                  <i className="fas fa-play mr-2"></i>
                  Demo ko'rish
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Avtomatik javob</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">3+</div>
                  <div className="text-sm text-muted-foreground">Platforma</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">99%</div>
                  <div className="text-sm text-muted-foreground">Aniqlik</div>
                </div>
              </div>
            </div>

            {/* Registration Form */}
            <Card className="shadow-xl border-border" id="registration-form">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-bold text-foreground">Ro'yxatdan o'ting</h3>
                    <p className="text-muted-foreground">3 kun bepul foydalaning</p>
                  </div>

                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-registration">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>To'liq ism</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Ism Familiya" 
                                className="h-12"
                                data-testid="input-fullname"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Telefon raqami</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-4 top-3 text-muted-foreground">+998</span>
                                <Input 
                                  placeholder="90 123 45 67" 
                                  className="pl-16 h-12"
                                  data-testid="input-phone"
                                  {...field}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '');
                                    field.onChange(`+998${value}`);
                                  }}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input 
                                type="email"
                                placeholder="example@email.com" 
                                className="h-12"
                                data-testid="input-email"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Parol</FormLabel>
                            <FormControl>
                              <Input 
                                type="password"
                                placeholder="••••••••" 
                                className="h-12"
                                data-testid="input-password"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        className="w-full h-12 text-lg"
                        disabled={isLoading}
                        data-testid="button-register"
                      >
                        {isLoading ? "Yuklanmoqda..." : "Ro'yxatdan o'tish"}
                      </Button>

                      <div className="text-center">
                        <span className="text-sm text-muted-foreground">Allaqachon hisobingiz bormi? </span>
                        <Button 
                          variant="link" 
                          className="p-0 h-auto font-medium text-primary"
                          onClick={() => setLocation("/login")}
                          data-testid="link-login"
                        >
                          Kirish
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground">Platformaning imkoniyatlari</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Barcha zarur vositalar bir joyda - fayllarni yuklash, AI sozlash, ko'p kanalli integratsiya
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature cards */}
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-upload">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-file-upload text-primary text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Fayl yuklash</h3>
                <p className="text-muted-foreground mb-4">PDF, DOCX, CSV, TXT formatlaridagi fayllarni yuklang va bilim bazasini yarating</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    10MB gacha hajm
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    Avtomatik tahlil
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-platforms">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fab fa-telegram-plane text-secondary text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Ko'p platforma</h3>
                <p className="text-muted-foreground mb-4">Telegram, WhatsApp va Instagram'da bir vaqtda ishlaydi</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center text-muted-foreground">
                    <i className="fab fa-telegram w-4 mr-2 text-primary"></i>
                    Telegram Bot
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <i className="fab fa-whatsapp w-4 mr-2 text-primary"></i>
                    WhatsApp Business
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <i className="fab fa-instagram w-4 mr-2 text-primary"></i>
                    Instagram Messages
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-ai">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-brain text-accent text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Dual AI</h3>
                <p className="text-muted-foreground mb-4">Google Gemini yoki OpenAI dan foydalaning</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    Gemini 2.5 Flash
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    OpenAI GPT-5
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-languages">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-globe text-primary text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Ko'p til</h3>
                <p className="text-muted-foreground mb-4">O'zbek, Rus va Ingliz tillarini qo'llab-quvvatlaydi</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center text-muted-foreground">
                    <span className="w-4 mr-2">🇺🇿</span>
                    O'zbek tili
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <span className="w-4 mr-2">🇷🇺</span>
                    Rus tili
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <span className="w-4 mr-2">🇺🇸</span>
                    Ingliz tili
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-analytics">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-chart-bar text-secondary text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Tahlil va hisobot</h3>
                <p className="text-muted-foreground mb-4">Barcha suhbatlar va statistikalarni kuzating</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    Real-time monitoring
                  </li>
                  <li className="flex items-center text-muted-foreground">
                    <i className="fas fa-check text-primary w-4 mr-2"></i>
                    Export qilish
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-feature-support">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-headset text-accent text-xl"></i>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">24/7 yordam</h3>
                <p className="text-muted-foreground mb-4">Chat, telefon va Telegram orqali yordam</p>
                <div className="flex items-center text-sm text-muted-foreground mt-4">
                  <i className="fas fa-phone text-primary mr-2"></i>
                  <span>📞 +998 90 123-45-67</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <i className="fas fa-robot text-primary-foreground text-xl"></i>
                </div>
                <h3 className="text-xl font-bold">ChatBot AI</h3>
              </div>
              <p className="text-background/80">
                O'zbekiston uchun eng yaxshi AI chatbot platformasi. 
                Biznesingizni avtomatlashtiring.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Aloqa</h4>
              <ul className="space-y-3 text-background/80">
                <li className="flex items-center space-x-2">
                  <i className="fas fa-phone w-4"></i>
                  <span>+998 90 123-45-67</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-envelope w-4"></i>
                  <span>info@chatbot.uz</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fab fa-telegram w-4"></i>
                  <span>@XabarBotUZ</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-background/20 mt-8 pt-8 text-center">
            <p className="text-background/60 text-sm">
              © 2024 ChatBot AI Platform. Barcha huquqlar himoyalangan.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
