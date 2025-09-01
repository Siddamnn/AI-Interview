"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Message {
  role: 'user' | 'assistant' | 'feedback';
  content: string;
}

export function ChatMessage({ message }: { message: Message }) {
  const isAssistant = message.role === 'assistant';
  const isFeedback = message.role === 'feedback';

  return (
    <div className={cn("flex items-start gap-4", !isAssistant && !isFeedback && "justify-end")}>
      {(isAssistant || isFeedback) && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className={cn(
            "bg-primary text-primary-foreground",
            isFeedback && "bg-accent text-accent-foreground"
          )}>
            {isFeedback ? <Sparkles size={20} /> : <Bot size={20} />}
          </AvatarFallback>
        </Avatar>
      )}
      <div className={cn(
        "max-w-[75%] rounded-lg p-3 text-sm shadow-sm",
        isAssistant ? "bg-white" : 
        isFeedback ? "bg-accent/10 border border-accent/20 text-accent-foreground/80" : 
        "bg-primary text-primary-foreground"
      )}>
        {isFeedback && <p className="font-bold text-sm mb-1 text-accent">Feedback</p>}
        <p className={cn(isFeedback && "text-primary/90")}>{message.content}</p>
      </div>
      {!isAssistant && !isFeedback && (
        <Avatar className="h-8 w-8">
          <AvatarFallback>
            <User size={20} />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
