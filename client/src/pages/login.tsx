import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { loginSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import { z } from "zod";

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", data);
      const result = await response.json();

      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));

      toast({
        title: "Muvaffaqiyat!",
        description: "Tizimga muvaffaqiyatli kirdingiz.",
      });

      // Redirect based on user role
      if (result.user.isAdmin) {
        setLocation("/admin");
      } else {
        setLocation("/dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Xatolik",
        description: error.message || "Kirishda xatolik yuz berdi",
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
              <CardTitle className="text-2xl">Tizimga kirish</CardTitle>
              <p className="text-muted-foreground">
                ChatBot AI platformasiga kirish uchun ma'lumotlaringizni kiriting
              </p>
            </CardHeader>
            
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-login">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="email@example.com" 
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
                    data-testid="button-login"
                  >
                    {isLoading ? "Yuklanmoqda..." : "Kirish"}
                  </Button>

                  <div className="text-center space-y-2">
                    <Button 
                      variant="link" 
                      className="text-sm text-muted-foreground"
                      data-testid="link-forgot-password"
                    >
                      Parolni unutdingizmi?
                    </Button>
                    
                    <div className="border-t border-border pt-4">
                      <span className="text-sm text-muted-foreground">Hisobingiz yo'qmi? </span>
                      <Button 
                        variant="link" 
                        className="p-0 h-auto font-medium text-primary"
                        onClick={() => setLocation("/register")}
                        data-testid="link-register"
                      >
                        Ro'yxatdan o'ting
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
          
          {/* Demo Credentials */}
          <Card className="mt-6 bg-muted/50">
            <CardContent className="p-4">
              <h4 className="font-semibold text-foreground mb-2">Demo hisoblar:</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <strong>Admin:</strong> admin@chatbot.uz / admin123
                </div>
                <div>
                  <strong>Foydalanuvchi:</strong> user@chatbot.uz / user123
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
