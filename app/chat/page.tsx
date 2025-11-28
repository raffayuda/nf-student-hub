"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Search } from "lucide-react"
import { format } from "date-fns"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  sender: {
    name: string
    avatar?: string
  }
  receiver: {
    name: string
    avatar?: string
  }
  createdAt: string
  isRead: boolean
}

interface Contact {
  id: string
  name: string
  avatar?: string
  lastMessage?: string
  lastMessageTime?: string
  unreadCount: number
}

export default function ChatPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [selectedContact, setSelectedContact] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!session) {
      router.push("/login")
      return
    }
    loadContacts()
  }, [session])

  useEffect(() => {
    if (selectedContact) {
      loadMessages(selectedContact)
      // Poll for new messages every 3 seconds
      const interval = setInterval(() => {
        loadMessages(selectedContact)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [selectedContact])

  const loadContacts = async () => {
    try {
      const response = await fetch("/api/chat/contacts")
      if (response.ok) {
        const data = await response.json()
        setContacts(data)
      }
    } catch (error) {
      console.error("Error loading contacts:", error)
    }
  }

  const loadMessages = async (contactId: string) => {
    try {
      const response = await fetch(`/api/chat/messages?contactId=${contactId}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      }
    } catch (error) {
      console.error("Error loading messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedContact) return

    setLoading(true)
    try {
      const response = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: selectedContact,
          content: newMessage,
        }),
      })

      if (response.ok) {
        setNewMessage("")
        loadMessages(selectedContact)
        loadContacts()
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!session) {
    return null
  }

  const currentContact = contacts.find((c) => c.id === selectedContact)

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-1">
      {/* Contacts Sidebar */}
      <div className="w-80 border-r border-neutral-200 dark:border-neutral-800 flex flex-col">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-lg font-semibold mb-4">Pesan</h2>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-neutral-500" />
            <Input
              placeholder="Cari kontak..."
              className="pl-8"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {contacts.length === 0 ? (
            <div className="p-4 text-center text-sm text-neutral-600 dark:text-neutral-400">
              Tidak ada kontak
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => setSelectedContact(contact.id)}
                  className={`w-full p-4 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors ${
                    selectedContact === contact.id ? "bg-neutral-100 dark:bg-neutral-800" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={contact.avatar} />
                      <AvatarFallback>
                        {contact.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{contact.name}</p>
                        {contact.unreadCount > 0 && (
                          <span className="bg-neutral-900 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center dark:bg-neutral-50 dark:text-neutral-900">
                            {contact.unreadCount}
                          </span>
                        )}
                      </div>
                      {contact.lastMessage && (
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 truncate mt-1">
                          {contact.lastMessage}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={currentContact?.avatar} />
                  <AvatarFallback>
                    {currentContact?.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{currentContact?.name}</p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Online
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => {
                const isOwn = message.senderId === session.user.id
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 ${
                        isOwn
                          ? "bg-neutral-900 text-white dark:bg-neutral-50 dark:text-neutral-900"
                          : "bg-neutral-100 dark:bg-neutral-800"
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isOwn
                            ? "text-neutral-400 dark:text-neutral-500"
                            : "text-neutral-500 dark:text-neutral-400"
                        }`}
                      >
                        {format(new Date(message.createdAt), "HH:mm")}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder="Ketik pesan..."
                />
                <Button onClick={sendMessage} disabled={loading || !newMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-neutral-600 dark:text-neutral-400">
              Pilih kontak untuk memulai percakapan
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
