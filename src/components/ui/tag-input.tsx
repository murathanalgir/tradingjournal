"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function TagInput({ value = [], onChange, placeholder }: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Bu satır, Enter'ın formu "Kaydet" butonuna basmış gibi davranmasını engeller.
      e.stopPropagation(); // Olayın yukarı çıkmasını engeller (Opsiyonel ama garanti olur)
      addTag();
    }
  };

  const addTag = () => {
    const trimmed = inputValue.trim();
    // Boşsa veya zaten varsa ekleme
    if (!trimmed || value.includes(trimmed)) return;

    onChange([...value, trimmed]);
    setInputValue("");
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Etiket yaz ve Enter'a bas (Örn: FOMO)"}
          className="flex-1"
        />
        <Button type="button" onClick={addTag} variant="secondary">
          Ekle
        </Button>
      </div>
      
      {/* Eklenen Etiketler */}
      <div className="flex flex-wrap gap-2">
        {/* GÜVENLİK GÜNCELLEMESİ: (value || []) diyerek boş gelirse hata vermesini engelliyoruz */}
        {(value || []).map((tag, index) => (
          <Badge key={index} variant="secondary" className="px-2 py-1 text-sm gap-1">
            {tag}
            <button
              type="button" // Buraya type="button" eklemek çok önemli, yoksa formu submit eder!
              onClick={() => removeTag(tag)}
              className="text-gray-500 hover:text-red-500 focus:outline-none"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}