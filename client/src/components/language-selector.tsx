import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useTranslation } from "@/lib/i18n";

export default function LanguageSelector() {
  const [language, setLanguage] = useState("uz");
  const { changeLanguage } = useTranslation();

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    changeLanguage(newLang);
  };

  const languages = [
    { value: "uz", label: "🇺🇿 O'zbek", name: "O'zbek" },
    { value: "ru", label: "🇷🇺 Русский", name: "Русский" },
    { value: "en", label: "🇺🇸 English", name: "English" },
  ];

  return (
    <Select value={language} onValueChange={handleLanguageChange}>
      <SelectTrigger 
        className="w-32 h-11 bg-muted border-border" 
        data-testid="select-language"
      >
        <SelectValue>
          {languages.find(lang => lang.value === language)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {languages.map((lang) => (
          <SelectItem 
            key={lang.value} 
            value={lang.value}
            data-testid={`option-language-${lang.value}`}
          >
            {lang.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
