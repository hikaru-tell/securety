// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useMutation } from "convex/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "../../convex/_generated/api";

interface LoginFormProps {
  vulnerableMode: boolean;
  onSuccess: () => void;
  onSqlInjectionDetected: () => void;
}

export function LoginForm({ vulnerableMode, onSuccess, onSqlInjectionDetected }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [simulatedQuery, setSimulatedQuery] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const vulnerableLogin = useMutation(api.auth.vulnerableLogin);
  const secureLogin = useMutation(api.auth.secureLogin);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setSimulatedQuery("");
    setIsSuccess(false);

    try {
      let result;
      if (vulnerableMode) {
        result = await vulnerableLogin({ username, password });
        if (result.simulatedQuery) {
          setSimulatedQuery(result.simulatedQuery);
        }
        if (result.success && (password.includes("'") || password.includes("OR"))) {
          onSqlInjectionDetected();
        }
      } else {
        result = await secureLogin({ username, password });
      }

      setMessage(result.message);
      setIsSuccess(result.success);

      if (result.success) {
        onSuccess();
      }
      
      // ログイン試行後にフォームをクリア
      setUsername("");
      setPassword("");
    } catch (error) {
      setMessage("エラーが発生しました");
      setIsSuccess(false);
      
      // エラー時もフォームをクリア
      setUsername("");
      setPassword("");
    }
  };

  return (
    <Card className={`w-full ${
      vulnerableMode 
        ? "bg-black/50 border-green-500" 
        : "bg-white border-gray-200 shadow-lg"
    }`}>
      <CardHeader>
        <CardTitle className={vulnerableMode ? "text-green-500" : "text-gray-800"}>
          {vulnerableMode ? "脆弱なログインシステム" : "ログイン"}
        </CardTitle>
        <CardDescription className={vulnerableMode ? "text-green-400" : "text-gray-600"}>
          {vulnerableMode
            ? ">> SQLインジェクションを試してみてください"
            : "アカウントにサインインしてください"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`text-sm font-medium ${
              vulnerableMode ? "text-green-500" : "text-gray-700"
            }`}>
              {vulnerableMode ? ">> username:" : "ユーザー名"}
            </label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={vulnerableMode 
                ? "bg-black border-green-500 text-green-500 font-mono" 
                : "bg-white border-gray-300 text-gray-900"
              }
              placeholder="ユーザー名を入力"
            />
          </div>
          <div>
            <label className={`text-sm font-medium ${
              vulnerableMode ? "text-green-500" : "text-gray-700"
            }`}>
              {vulnerableMode ? ">> password:" : "パスワード"}
            </label>
            <Input
              type={vulnerableMode ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={vulnerableMode 
                ? "bg-black border-green-500 text-green-500 font-mono" 
                : "bg-white border-gray-300 text-gray-900"
              }
              placeholder="パスワードを入力"
            />
          </div>
          <Button 
            type="submit" 
            variant={vulnerableMode ? "terminal" : "default"} 
            className={`w-full ${vulnerableMode ? "" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {vulnerableMode ? "[ENTER] ログイン実行" : "ログイン"}
          </Button>
        </form>

        {simulatedQuery && (
          <div className="mt-4 p-3 bg-black/80 border border-green-500 rounded">
            <p className="text-green-400 text-xs font-mono">実行されるSQL（模擬）:</p>
            <code className="text-green-500 text-xs font-mono break-all">{simulatedQuery}</code>
          </div>
        )}

        {message && (
          <Alert
            className={`mt-4 ${isSuccess ? "border-green-500" : "border-red-500"}`}
            variant={isSuccess ? "default" : "destructive"}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )}
            <AlertTitle className={isSuccess ? "text-green-500" : "text-red-500"}>
              {isSuccess ? "SUCCESS" : "FAILED"}
            </AlertTitle>
            <AlertDescription className={isSuccess ? "text-green-400" : "text-red-400"}>
              {message}
            </AlertDescription>
          </Alert>
        )}

      </CardContent>
    </Card>
  );
}
