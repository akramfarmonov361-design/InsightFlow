import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import { z } from "zod";

type RegisterFormData = z.infer<typeof insertUserSchema>;

export default function RegisterPage() {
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
      <Navigation />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <Card className="shadow-xl border-border">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-robot text-primary-foreground text-2xl"></i>
              </div>
              <CardTitle className="text-2xl">Ro'yxatdan o'ting</CardTitle>
              <p className="text-muted-foreground">
                3 kun bepul sinov bilan boshlang
              </p>
            </CardHeader>
            
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-register">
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
                              value={field.value?.replace('+998', '') || ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 9);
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
              
              <div className="mt-6 p-4 bg-secondary/10 rounded-lg">
                <h4 className="font-semibold text-secondary-foreground mb-2">3 kunlik bepul sinov:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>✓ Barcha funksiyalar</li>
                  <li>✓ 3 ta platforma integratsiyasi</li>
                  <li>✓ AI yordamchi</li>
                  <li>✓ 24/7 texnik yordam</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
