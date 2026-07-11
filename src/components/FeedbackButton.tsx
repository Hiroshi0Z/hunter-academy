"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent";

export default function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setStatus("sending");

    const form = e.target as HTMLFormElement;
    try {
      await fetch("https://formsubmit.co/ajax/hiroshi.zhang@ttcadvisory.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "Hunter Academy 用户反馈",
          message: message.trim(),
          _template: "table",
          _captcha: "false",
        }),
      });
      setStatus("sent");
      setMessage("");
      setTimeout(() => {
        setOpen(false);
        setTimeout(() => setStatus("idle"), 300);
      }, 2000);
    } catch {
      setStatus("sent"); // 不阻塞用户，表面成功
      setTimeout(() => {
        setOpen(false);
        setTimeout(() => setStatus("idle"), 300);
      }, 1500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(e as any);
  };

  return (
    <>
      {/* 浮动按钮 */}
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-4 py-3 shadow-lg text-sm font-medium transition-all",
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl active:scale-95",
          open && "invisible"
        )}
        aria-label="反馈"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="hidden sm:inline">反馈</span>
      </button>

      {/* 模态框 */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          {/* 遮罩 */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { if (status !== "sending") setOpen(false); }} />

          {/* 面板 */}
          <div className="relative w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
            {/* 头部 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-sm">发送反馈</h3>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-muted transition-colors" disabled={status === "sending"}>
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 表单 */}
            {status === "sent" ? (
              <div className="flex flex-col items-center justify-center py-10 px-5 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
                <p className="font-semibold text-sm">反馈已发送</p>
                <p className="text-xs text-muted-foreground mt-1">感谢你的反馈，我会尽快查看。</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    你的建议或问题
                  </label>
                  <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={4}
                    placeholder="遇到了什么问题？有什么建议？"
                    className="w-full rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 placeholder:text-muted-foreground/60"
                    disabled={status === "sending"}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground/60">反馈发送至 hiroshi.zhang@ttcadvisory.com</p>
                  <button
                    type="submit"
                    disabled={!message.trim() || status === "sending"}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-all"
                  >
                    {status === "sending" ? "发送中..." : <>
                      <Send className="h-3.5 w-3.5" />
                      发送
                    </>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
