"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import userService from "@/services/user.service";
import { useAuthStore } from "@/stores/authStore";

interface FavoriteButtonProps {
  productId: number;
  className?: string;
}

export default function FavoriteButton({ productId, className = "" }: FavoriteButtonProps) {
  const { isAuthenticated } = useAuthStore();
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    userService.checkFavorite(productId).then(setIsFav).catch(console.error);
  }, [productId, isAuthenticated]);

  const handleToggle = async () => {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    try {
      if (isFav) {
        await userService.removeFavorite(productId);
        setIsFav(false);
      } else {
        await userService.addFavorite(productId);
        setIsFav(true);
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      disabled={loading}
      className={`h-9 w-9 p-0 rounded-full transition-all ${
        isFav
          ? "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
          : "text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
      } ${className}`}
    >
      <Heart className={`h-5 w-5 ${isFav ? "fill-red-500" : ""}`} />
    </Button>
  );
}
