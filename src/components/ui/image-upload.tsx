"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface ImageUploadProps {
  value: string | null;
  onChange: (url: string) => void;
  onRemove: () => void;
}

export function ImageUpload({ value, onChange, onRemove }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      const file = e.target.files?.[0];
      if (!file) return;

      // Dosya ismini benzersiz yap (çakışmayı önlemek için)
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 1. Supabase'e Yükle
      const { error: uploadError } = await supabase.storage
        .from("trade-images")
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // 2. Public URL'i al
      const { data } = supabase.storage
        .from("trade-images")
        .getPublicUrl(filePath);

      // 3. URL'i ana forma gönder
      onChange(data.publicUrl);

    } catch (error: any) {
      alert("Resim yüklenirken hata oluştu!");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  // Eğer resim varsa önizlemesini göster
  if (value) {
    return (
      <div className="relative w-full h-48 rounded-md overflow-hidden border border-gray-200 mt-2 bg-gray-50 flex items-center justify-center">
        <div className="relative w-full h-full">
           {/* Next.js Image kullanırken domain ayarı gerekir, şimdilik standart img kullanalım */}
           {/* eslint-disable-next-line @next/next/no-img-element */}
           <img src={value} alt="Trade Screenshot" className="object-contain w-full h-full" />
        </div>
        <Button
          onClick={onRemove}
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 z-10"
          type="button"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  // Resim yoksa yükleme butonunu göster
  return (
    <div className="w-full items-center justify-center">
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {uploading ? (
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
          )}
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {uploading ? "Yükleniyor..." : "Grafik Yükle (Tıkla)"}
          </p>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="image/*"
          disabled={uploading}
          onChange={handleUpload}
        />
      </label>
    </div>
  );
}