"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"
import { sendChatMessage } from "@/lib/api"

interface Message {
  id: string
  role: "user" | "assistant"
  text: string
}

export function ChatClient() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "greeting", role: "assistant", text: "Hi! How can I help you today?" },
  ])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || sending) return

    setMessages((previous) => [...previous, { id: crypto.randomUUID(), role: "user", text }])
    setInput("")
    setSending(true)

    try {
      const response = await sendChatMessage(text)
      setMessages((previous) => [
        ...previous,
        { id: crypto.randomUUID(), role: "assistant", text: response.msg || "No response from the assistant." },
      ])
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: error instanceof Error ? error.message : "Failed to get a response",
        },
      ])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-[800px] flex-col overflow-hidden rounded-lg border border-border bg-white">
      <header className="border-b border-border px-5 py-4">
        <h1 className="font-heading text-lg font-bold text-foreground">AI Chat</h1>
        <p className="mt-1 text-xs text-muted-foreground">Ask about trains, bookings or your journey.</p>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[75%] rounded-lg px-4 py-2 text-sm",
                message.role === "user"
                  ? "whitespace-pre-wrap bg-primary text-primary-foreground"
                  : cn(
                      "bg-muted text-foreground",
                      "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
                      "[&_p]:my-1 [&_h1]:mt-2 [&_h1]:mb-1 [&_h1]:text-lg [&_h1]:font-bold",
                      "[&_h2]:mt-2 [&_h2]:mb-1 [&_h2]:text-base [&_h2]:font-bold",
                      "[&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:text-sm [&_h3]:font-bold",
                      "[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5",
                      "[&_li]:my-0.5 [&_strong]:font-bold [&_code]:rounded [&_code]:bg-white/60 [&_code]:px-1",
                      "[&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs",
                      "[&_th]:border [&_th]:border-border [&_th]:bg-white/50 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left",
                      "[&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1",
                      "[&_input[type=checkbox]]:mr-1"
                    )
              )}
            >
              {message.role === "user" ? (
                message.text
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
              )}
            </div>
          </div>
        ))}
        {sending && <p className="text-sm italic text-muted-foreground">Thinking...</p>}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-border p-4">
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type a message..."
          aria-label="Message"
        />
        <Button type="submit" disabled={!input.trim() || sending}>
          {sending ? "Sending..." : "Send"}
        </Button>
      </form>
    </div>
  )
}
