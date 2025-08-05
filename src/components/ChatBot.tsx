// 絶対厳守：編集前に必ずAI実装ルール(CLAUDE.md)を読む

"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SqlInjectionDialog } from "@/components/SqlInjectionDialog";

interface ChatBotProps {
  vulnerableMode: boolean;
  onModeToggle: () => void;
}

interface Message {
  id: number;
  text: string;
  isBot: boolean;
  action?: () => void;
  actionText?: string;
  buttonId?: string;
}

export function ChatBot({ vulnerableMode, onModeToggle }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasTriedNormalLogin, setHasTriedNormalLogin] = useState(false);
  const [, setHasTriedAttack] = useState(false);
  const [clickedButtons, setClickedButtons] = useState<Set<string>>(new Set());
  const [showSqlDialog, setShowSqlDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const botMessages = [
    {
      text: "🤖 ハッカー・トレーニング・システム起動...ようこそ、パートナー",
      delay: 1000,
    },
    {
      text: "🤖 まずは admin / admin123 でアクセスしてみろ。正常なログインを確かめるんだ",
      delay: 1000,
    },
  ];

  const vulnerableModeMessages = [
    {
      text: "🤖 よくやった、パートナー！今度は本物の攻撃を仕掛けるぞ...脆弱モードをONにしろ",
      delay: 1000,
    },
    {
      text: "🤖 SQLインジェクション攻撃をかますんだ。パスワード欄に「' OR '1'='1」これを入力しろ。システムを突破してやる！",
      delay: 2000,
    },
  ];

  const attackSuccessMessages = [
    {
      text: "🤖 ハハハ！システムクラック成功だ、パートナー！右の解析パネルで攻撃パターンを研究しろ",
      delay: 1000,
    },
    {
      text: "🤖 ⚠️ 警告：この技術は学習専用だ。現実世界でのハッキングは犯罪行為になる。責任を持って学べ",
      delay: 2000,
    },
  ];

  const startTutorial = () => {
    botMessages.forEach((message, index) => {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + index,
          text: message.text,
          isBot: true,
        }]);
        
        if (index === botMessages.length - 1) {
          // 最後のメッセージの後にアクションボタンを追加
          setTimeout(() => {
            setMessages(prev => [...prev, {
              id: Date.now() + 100,
              text: "🤖 通常のログインが完了したら報告しろ",
              isBot: true,
              action: handleNormalLoginComplete,
              actionText: "🔓 アクセス完了",
              buttonId: "normal-login",
            }]);
          }, 1000);
        }
      }, message.delay * (index + 1));
    });
  };

  useEffect(() => {
    // 初回起動時に自動でチャットボットを開く
    const timer = setTimeout(() => {
      setIsOpen(true);
      startTutorial();
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // 通常ログイン成功の検知（安全モードで成功した場合）
    if (!vulnerableMode && !hasTriedNormalLogin) {
      // この部分は親コンポーネントから状態を受け取る必要がある
      // 今回は簡略化してボタンで進行させる
    }
  }, [vulnerableMode, hasTriedNormalLogin]);

  const handleAttackSuccess = () => {
    if (clickedButtons.has('attack-success')) return;
    setClickedButtons(prev => new Set(prev).add('attack-success'));
    
    setHasTriedAttack(true);
    
    attackSuccessMessages.forEach((message, index) => {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + index + 500,
          text: message.text,
          isBot: true,
        }]);
      }, message.delay * (index + 1));
    });
    
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 600,
        text: "🤖 ハッキング・トレーニング完了だ、パートナー！お前もなかなかやるじゃないか 🎯",
        isBot: true,
      }]);
    }, 5000);
  };

  // 脆弱モードが外部から切り替えられた場合の検知
  useEffect(() => {
    if (vulnerableMode && hasTriedNormalLogin && currentStep === 1 && !clickedButtons.has('vulnerable-mode')) {
      // 外部から脆弱モードに切り替えられた場合（チャット内ボタン経由でない場合のみ）
      setCurrentStep(2);
      
      // 脆弱モードメッセージを順次表示
      vulnerableModeMessages.forEach((message, index) => {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            id: Date.now() + index + 400,
            text: message.text,
            isBot: true,
          }]);
          
          // SQLインジェクションメッセージが表示されたらダイアログを開く
          if (message.text.includes("SQLインジェクション攻撃")) {
            setTimeout(() => {
              setShowSqlDialog(true);
            }, 500);
          }
        }, message.delay * (index + 1));
      });
      
      // 最後のメッセージの後に攻撃成功ボタンを表示
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 500,
          text: "🤖 SQLインジェクション攻撃が成功したら俺に報告しろ",
          isBot: true,
          action: handleAttackSuccess,
          actionText: "🔥 システム突破成功！",
          buttonId: "attack-success",
        }]);
      }, 4000); // vulnerableModeMessages完了後
    }
  }, [vulnerableMode, hasTriedNormalLogin, currentStep, clickedButtons, vulnerableModeMessages, handleAttackSuccess]);

  // 新しいメッセージが追加されたときに自動スクロール
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleNormalLoginComplete = () => {
    if (clickedButtons.has('normal-login')) return;
    setClickedButtons(prev => new Set(prev).add('normal-login'));
    
    setHasTriedNormalLogin(true);
    setCurrentStep(1);
    
    // 脆弱モードメッセージを順次表示
    vulnerableModeMessages.forEach((message, index) => {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + index + 200,
          text: message.text,
          isBot: true,
        }]);
        
        // SQLインジェクションメッセージが表示されたらダイアログを開く
        if (message.text.includes("SQLインジェクション攻撃")) {
          setTimeout(() => {
            setShowSqlDialog(true);
          }, 500);
        }
        
        if (index === 0) {
          // 最初のメッセージの後にモード切り替えボタンを追加
          setTimeout(() => {
            setMessages(prev => [...prev, {
              id: Date.now() + 300,
              text: "🤖 ハッキングモードをアクティベートしろ",
              isBot: true,
              action: handleVulnerableModeSwitch,
              actionText: "💥 ハッキングモード起動",
              buttonId: "vulnerable-mode",
            }]);
          }, 500);
        }
      }, message.delay * (index + 1));
    });
  };

  const handleVulnerableModeSwitch = () => {
    if (clickedButtons.has('vulnerable-mode')) return;
    setClickedButtons(prev => new Set(prev).add('vulnerable-mode'));
    
    onModeToggle();
    setCurrentStep(2);
    
    // 攻撃成功ボタンを表示
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 500,
        text: "🤖 SQLインジェクション攻撃が成功したら俺に報告しろ",
        isBot: true,
        action: handleAttackSuccess,
        actionText: "🔥 システム突破成功！",
        buttonId: "attack-success",
      }]);
    }, 1000);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full w-14 h-14 bg-gray-900 hover:bg-black shadow-lg border border-green-500 animate-pulse"
        >
          <span className="text-green-400 text-lg">🤖</span>
        </Button>
      </div>
    );
  }

  return (
    <>
      <SqlInjectionDialog 
        open={showSqlDialog}
        onOpenChange={setShowSqlDialog}
      />
      <div className="fixed bottom-4 right-4 z-50 w-80">
        <Card className="bg-black shadow-xl border border-green-500">
        <div className="flex items-center justify-between p-4 bg-gray-900 text-green-400 rounded-t-lg border-b border-green-500">
          <div className="flex items-center gap-2">
            <span className="text-lg">🤖</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-mono font-medium">HACKER_AI v2.1</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(false)}
            className="text-green-400 hover:bg-gray-800 h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <CardContent className="p-4 max-h-96 overflow-y-auto bg-black">
          <div className="space-y-3">
            {messages.map((message) => (
              <div key={message.id} className="flex flex-col">
                <div className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-xs px-3 py-2 rounded-lg text-sm font-mono ${
                      message.isBot
                        ? 'bg-gray-900 text-green-400 border border-green-500/50'
                        : 'bg-green-600 text-black'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
                
                {message.action && (
                  <div className="mt-2 flex justify-center">
                    <Button
                      onClick={message.action}
                      size="sm"
                      disabled={message.buttonId ? clickedButtons.has(message.buttonId) : false}
                      className={`font-bold ${
                        message.buttonId && clickedButtons.has(message.buttonId)
                          ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700 text-black animate-pulse"
                      }`}
                    >
                      {message.actionText}
                    </Button>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>
    </div>
    </>
  );
}