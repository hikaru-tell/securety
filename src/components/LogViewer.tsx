// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useQuery } from "convex/react";
import dayjs from "dayjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { api } from "../../convex/_generated/api";

interface LogViewerProps {
  vulnerableMode: boolean;
}

export function LogViewer({ vulnerableMode }: LogViewerProps) {
  const loginAttempts = useQuery(api.auth.getLoginAttempts);

  const getAttackTypeLabel = (type: string) => {
    switch (type) {
      case "sql_injection":
        return "[SQLi]";
      case "brute_force":
        return "[BRUTE]";
      default:
        return "[NORMAL]";
    }
  };

  const getAttackTypeColor = (type: string) => {
    switch (type) {
      case "sql_injection":
        return "text-yellow-500";
      case "brute_force":
        return "text-orange-500";
      default:
        return "text-green-500";
    }
  };

  return (
    <Card className={vulnerableMode ? "bg-black/50 border-green-500" : "bg-white border-gray-200 shadow-lg"}>
      <CardHeader>
        <CardTitle className={`${vulnerableMode ? "text-green-500 font-mono" : "text-gray-800"}`}>
          {vulnerableMode ? ">> システムログ" : "システムログ"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-40 w-full">
          <div className={`space-y-1 text-xs ${vulnerableMode ? "font-mono" : ""}`}>
            {loginAttempts?.map((attempt) => (
              <div
                key={attempt._id}
                className={`flex items-start gap-2 ${
                  vulnerableMode 
                    ? (attempt.success ? "text-green-400" : "text-red-400")
                    : (attempt.success ? "text-green-600" : "text-red-600")
                }`}
              >
                <span className={vulnerableMode ? "text-green-600" : "text-gray-500"}>
                  [{dayjs(attempt.timestamp).format("HH:mm:ss")}]
                </span>
                {vulnerableMode && (
                  <span className={getAttackTypeColor(attempt.attackType)}>
                    {getAttackTypeLabel(attempt.attackType)}
                  </span>
                )}
                <span>
                  {attempt.username} : {vulnerableMode 
                    ? `${attempt.attemptedPassword.slice(0, 20)}${attempt.attemptedPassword.length > 20 ? "..." : ""}`
                    : "••••••••"
                  }
                </span>
                <span className={attempt.success 
                  ? (vulnerableMode ? "text-green-500" : "text-green-600") 
                  : (vulnerableMode ? "text-red-500" : "text-red-600")
                }>
                  {attempt.success ? (vulnerableMode ? "[SUCCESS]" : "成功") : (vulnerableMode ? "[FAILED]" : "失敗")}
                </span>
              </div>
            ))}
            {(!loginAttempts || loginAttempts.length === 0) && (
              <div className={vulnerableMode ? "text-green-600" : "text-gray-500"}>
                {vulnerableMode ? "ログはまだありません..." : "ログはありません"}
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}