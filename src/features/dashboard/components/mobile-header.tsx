"use client";

import { UserButton } from "@clerk/nextjs";
import { Search, Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface NotificationBadgeProps {
  count?: number;
  show?: boolean;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count = 0,
  show = false,
}) => {
  if (!show || count === 0) return null;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="absolute -top-1 -right-1"
    >
      <Badge
        variant="destructive"
        size="sm"
        className="h-5 min-w-5 px-1 text-xs font-bold"
      >
        {count > 99 ? "99+" : count}
      </Badge>
    </motion.div>
  );
};

export function MobileHeader(): React.JSX.Element {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [notificationCount] = useState<number>(3); // This would come from your notification system

  useEffect(() => {
    const handleScroll = (): void => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (): void => {
    // Implement search functionality
    console.log("Search clicked");
  };

  const handleNotifications = (): void => {
    // Implement notifications functionality
    console.log("Notifications clicked");
  };

  const headerVariants = {
    top: {
      backdropFilter: "blur(0px)",
      backgroundColor: "rgba(255, 255, 255, 0)",
      boxShadow: "none",
      borderColor: "rgba(0, 0, 0, 0)",
    },
    scrolled: {
      backdropFilter: "blur(20px)",
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      boxShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      borderColor: "rgba(0, 0, 0, 0.1)",
    },
  };

  return (
    <motion.header
      className={cn(
        "sticky top-0 z-50",
        "border-b border-transparent",
        "transition-all duration-300 ease-out"
      )}
      initial="top"
      animate={isScrolled ? "scrolled" : "top"}
      variants={headerVariants}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        {/* Left: Logo */}
        <motion.div
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative">
            {/* Logo with gradient background */}
            {/* <motion.div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center",
                "bg-gradient-to-br from-primary via-primary/95 to-primary/90",
                "shadow-lg border border-primary/20"
              )}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 8px 25px rgba(59, 130, 246, 0.3)"
              }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="bg-gradient-to-t from-blue-800 to-blue-600/80 bg-clip-text text-transparent font-bold text-lg">S</span>
            </motion.div> */}

            {/* Subtle glow effect */}
            <div className="from-primary/20 to-primary/10 absolute -inset-1 -z-10 rounded-xl bg-gradient-to-br blur-sm" />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="bg-gradient-to-t from-blue-800 to-blue-600/80 bg-clip-text text-xl font-bold text-transparent">
              Sukli
            </h1>
          </motion.div>
        </motion.div>

        {/* Right: Actions */}
        <motion.div
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* Search Button */}
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleSearch}
              className={cn(
                "relative rounded-xl",
                "hover:bg-accent/60 hover:shadow-sm",
                "focus:ring-primary/30 focus:ring-2"
              )}
              aria-label="Search transactions"
            >
              <Search className="h-5 w-5" />
            </Button>
          </motion.div>

          {/* Notifications Button */}
          <motion.div className="relative" whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleNotifications}
              className={cn(
                "relative rounded-xl",
                "hover:bg-accent/60 hover:shadow-sm",
                "focus:ring-primary/30 focus:ring-2"
              )}
              aria-label={`Notifications ${notificationCount > 0 ? `(${notificationCount} unread)` : ""}`}
            >
              <Bell className="h-5 w-5" />
              <NotificationBadge
                count={notificationCount}
                show={notificationCount > 0}
              />
            </Button>
          </motion.div>

          {/* User Button */}
          <motion.div
            className="relative"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.3,
            }}
          >
            <div className="relative">
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    userButtonAvatarBox: cn(
                      "w-9 h-9 rounded-xl border-2 border-border/20",
                      "shadow-sm hover:shadow-md transition-shadow duration-200",
                      "ring-offset-2 focus:ring-2 focus:ring-primary/30"
                    ),
                    userButtonPopoverCard:
                      "rounded-2xl border border-border/40 shadow-xl",
                    userButtonPopoverActions: "space-y-1",
                    userButtonPopoverActionButton: cn(
                      "rounded-xl hover:bg-accent/60",
                      "focus:bg-accent/60 focus:ring-2 focus:ring-primary/30"
                    ),
                  },
                }}
              />

              {/* Online status indicator */}
              <motion.div
                className="border-card absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 bg-green-500 shadow-sm"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
              />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle gradient border when scrolled */}
      <motion.div
        className="via-border/60 absolute right-0 bottom-0 left-0 h-px bg-gradient-to-r from-transparent to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </motion.header>
  );
}
