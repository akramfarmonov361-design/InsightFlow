import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import LanguageSelector from "./language-selector";

interface NavigationProps {
  isAuthenticated?: boolean;
  onLogout?: () => void;
}

export default function Navigation({ isAuthenticated = false, onLogout }: NavigationProps) {
  const [, setLocation] = useLocation();

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center space-x-3 cursor-pointer" 
            onClick={() => setLocation("/")}
            data-testid="link-home"
          >
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-robot text-primary-foreground text-xl"></i>
            </div>
            <h1 className="text-xl font-bold text-foreground">ChatBot AI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <LanguageSelector />
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/dashboard")}
                  data-testid="button-dashboard"
                >
                  <i className="fas fa-tachometer-alt mr-2"></i>
                  Dashboard
                </Button>
                {onLogout && (
                  <Button 
                    variant="outline" 
                    onClick={onLogout}
                    data-testid="button-logout"
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>
                    Chiqish
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/login")}
                  data-testid="button-login"
                >
                  Kirish
                </Button>
                <Button 
                  onClick={() => setLocation("/register")}
                  data-testid="button-register"
                >
                  Ro'yxatdan o'tish
                </Button>
              </div>
            )}
            
            <button 
              className="md:hidden p-2" 
              data-testid="button-mobile-menu"
            >
              <i className="fas fa-bars text-xl"></i>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
