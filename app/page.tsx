'use client'

import { useState, useRef, useEffect } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { uploadAndTrainDocument, getDocuments } from '@/lib/ragKnowledgeBase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2 } from 'lucide-react'
import { IoSend, IoChevronDown, IoChevronUp } from 'react-icons/io5'

const AGENT_ID = '698e4fb884da721176aebe65'
const RAG_ID = '698e4fa5f5641c2d3c482f21'

const THEME_VARS = {
  '--background': '0 0% 99%',
  '--foreground': '30 5% 15%',
  '--card': '0 0% 100%',
  '--card-foreground': '30 5% 15%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '30 5% 15%',
  '--primary': '40 30% 45%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '30 10% 95%',
  '--secondary-foreground': '30 5% 20%',
  '--accent': '40 40% 50%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 50% 45%',
  '--destructive-foreground': '0 0% 100%',
  '--muted': '30 8% 92%',
  '--muted-foreground': '30 5% 50%',
  '--border': '30 10% 88%',
  '--input': '30 8% 82%',
  '--ring': '40 30% 45%'
} as React.CSSProperties

interface Product {
  productName: string
  price: string
  keyFeatures: string[]
  whyThisFits: string
  imageUrl?: string
}

interface AgentResponse {
  message?: string
  recommendations?: Product[]
  quickReplies?: string[]
}

interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  agentResponse?: AgentResponse
}

interface DocumentItem {
  document_id: string
  file_name: string
  created_at: string
}

function AdminPanel() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('')
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [loadingDocs, setLoadingDocs] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isExpanded) {
      fetchDocuments()
    }
  }, [isExpanded])

  const fetchDocuments = async () => {
    setLoadingDocs(true)
    try {
      const docs = await getDocuments(RAG_ID)
      setDocuments(Array.isArray(docs) ? docs : [])
    } catch (error) {
      console.error('Failed to fetch documents:', error)
      setDocuments([])
    } finally {
      setLoadingDocs(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setUploadStatus('Uploading product catalog...')

    try {
      const file = files[0]
      await uploadAndTrainDocument(RAG_ID, file)
      setUploadStatus('Product catalog uploaded successfully')
      setTimeout(() => setUploadStatus(''), 3000)
      await fetchDocuments()
    } catch (error) {
      setUploadStatus('Upload failed. Please try again.')
      console.error('Upload error:', error)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="border-b border-border bg-secondary/30">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-8 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors"
      >
        <span className="font-serif tracking-wider text-sm text-foreground/70">
          ADMIN PANEL
        </span>
        {isExpanded ? (
          <IoChevronUp className="text-foreground/50" />
        ) : (
          <IoChevronDown className="text-foreground/50" />
        )}
      </button>

      {isExpanded && (
        <div className="px-8 pb-6 space-y-4">
          <div>
            <label className="block font-serif text-sm tracking-wider text-foreground/70 mb-2">
              Upload Product Catalog
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.csv,.txt"
              onChange={handleFileUpload}
              disabled={uploading}
              className="block w-full text-sm font-serif text-foreground/70 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-serif file:tracking-wider file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 file:transition-colors disabled:opacity-50"
            />
          </div>

          {uploadStatus && (
            <div className="font-serif text-sm tracking-wide text-foreground/60">
              {uploadStatus}
            </div>
          )}

          {uploading && (
            <div className="flex items-center gap-2 text-foreground/60">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="font-serif text-sm tracking-wide">Processing...</span>
            </div>
          )}

          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block font-serif text-sm tracking-wider text-foreground/70">
                Uploaded Documents
              </label>
              {loadingDocs && <Loader2 className="h-4 w-4 animate-spin text-foreground/40" />}
            </div>
            {Array.isArray(documents) && documents.length > 0 ? (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.document_id}
                    className="p-3 bg-card border border-border font-serif text-sm tracking-wide"
                  >
                    <div className="text-foreground">{doc.file_name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm font-serif text-muted-foreground tracking-wide">
                No documents uploaded yet
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardContent className="p-0">
        <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.productName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="font-serif text-muted-foreground tracking-widest text-xs">
              PRODUCT IMAGE
            </div>
          )}
        </div>
        <div className="p-5 space-y-3">
          <div>
            <h3 className="font-serif font-medium tracking-wide text-foreground leading-relaxed">
              {product.productName}
            </h3>
            <Badge className="mt-2 bg-accent text-accent-foreground font-serif tracking-wider text-xs font-light">
              {product.price}
            </Badge>
          </div>

          {Array.isArray(product.keyFeatures) && product.keyFeatures.length > 0 && (
            <ul className="space-y-1">
              {product.keyFeatures.slice(0, 3).map((feature, idx) => (
                <li
                  key={idx}
                  className="text-sm font-serif tracking-wide text-foreground/70 leading-relaxed flex items-start"
                >
                  <span className="mr-2 text-accent">•</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {product.whyThisFits && (
            <p className="text-xs font-serif tracking-wide text-muted-foreground leading-relaxed border-t border-border pt-3">
              {product.whyThisFits}
            </p>
          )}

          <Button
            variant="outline"
            className="w-full mt-3 font-serif tracking-widest text-xs border-border hover:bg-secondary transition-colors"
          >
            VIEW DETAILS
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex gap-3 max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif text-sm flex-shrink-0">
            A
          </div>
        )}
        <div className="space-y-1">
          <div
            className={`px-5 py-3 ${
              isUser
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-foreground'
            }`}
          >
            <p className="font-serif tracking-wide leading-relaxed font-light text-sm">
              {message.content}
            </p>
          </div>
          <div
            className={`text-xs font-serif tracking-wide text-muted-foreground ${
              isUser ? 'text-right' : 'text-left'
            }`}
          >
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [started, setStarted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [recommendations, setRecommendations] = useState<Product[]>([])
  const [quickReplies, setQuickReplies] = useState<string[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [inputValue])

  const handleStart = async () => {
    setStarted(true)
    setLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent('Hello', AGENT_ID)
      if (result.success) {
        const agentData = result?.response?.result as AgentResponse
        const agentMessage = agentData?.message ?? 'Welcome to Atelier. How may I assist you today?'

        const newMessage: Message = {
          id: Date.now().toString(),
          role: 'agent',
          content: agentMessage,
          timestamp: new Date(),
          agentResponse: agentData
        }

        setMessages([newMessage])

        if (Array.isArray(agentData?.recommendations)) {
          setRecommendations(agentData.recommendations)
        }

        if (Array.isArray(agentData?.quickReplies)) {
          setQuickReplies(agentData.quickReplies)
        }
      }
    } catch (error) {
      console.error('Failed to start conversation:', error)
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(text, AGENT_ID)
      if (result.success) {
        const agentData = result?.response?.result as AgentResponse
        const agentMessage = agentData?.message ?? 'I apologize, I could not process that request.'

        const newMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: agentMessage,
          timestamp: new Date(),
          agentResponse: agentData
        }

        setMessages((prev) => [...prev, newMessage])

        if (Array.isArray(agentData?.recommendations)) {
          setRecommendations(agentData.recommendations)
        } else {
          setRecommendations([])
        }

        if (Array.isArray(agentData?.quickReplies)) {
          setQuickReplies(agentData.quickReplies)
        } else {
          setQuickReplies([])
        }
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: 'I apologize, there was an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleQuickReply = (reply: string) => {
    handleSendMessage(reply)
  }

  const handleNewConversation = () => {
    setMessages([])
    setRecommendations([])
    setQuickReplies([])
    setInputValue('')
    setStarted(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(inputValue)
    }
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-serif">
      <AdminPanel />

      <header className="border-b border-border bg-card">
        <div className="px-8 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-serif tracking-widest text-foreground font-light">
            ATELIER
          </h1>
          {started && (
            <Button
              onClick={handleNewConversation}
              variant="outline"
              className="font-serif tracking-widest text-xs border-border hover:bg-secondary transition-colors"
            >
              NEW CONVERSATION
            </Button>
          )}
        </div>
      </header>

      {!started ? (
        <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 200px)' }}>
          <div className="text-center space-y-8 px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-serif tracking-widest text-foreground font-light">
                Personal Shopping Assistant
              </h2>
              <p className="text-sm font-serif tracking-wider text-muted-foreground leading-relaxed max-w-md mx-auto font-light">
                Discover curated products tailored to your unique preferences and needs
              </p>
            </div>
            <Button
              onClick={handleStart}
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-serif tracking-widest text-sm px-8 py-6 transition-all duration-300 hover:shadow-lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  CONNECTING
                </span>
              ) : (
                'START SHOPPING ASSISTANT'
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="w-full lg:w-[60%] border-r border-border flex flex-col">
            <ScrollArea className="flex-1 px-8 py-6">
              <div className="space-y-4">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {loading && (
                  <div className="flex justify-start mb-6">
                    <div className="flex gap-3 items-center">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif text-sm">
                        A
                      </div>
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="border-t border-border bg-card p-6 space-y-3">
              {Array.isArray(quickReplies) && quickReplies.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((reply, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickReply(reply)}
                      disabled={loading}
                      className="px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 font-serif tracking-wide text-xs transition-colors disabled:opacity-50"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-3 items-end">
                <Textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe what you're looking for..."
                  disabled={loading}
                  className="resize-none font-serif tracking-wide text-sm border-input bg-background min-h-[48px] max-h-[120px] disabled:opacity-50"
                  rows={1}
                />
                <Button
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={loading || !inputValue.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-3 transition-colors disabled:opacity-50"
                >
                  <IoSend className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-[40%] bg-secondary/20">
            <ScrollArea className="h-full">
              <div className="p-8">
                {Array.isArray(recommendations) && recommendations.length > 0 ? (
                  <div className="space-y-6">
                    <h3 className="font-serif tracking-widest text-sm text-foreground/70 font-light">
                      RECOMMENDATIONS
                    </h3>
                    <div className="space-y-6">
                      {recommendations.map((product, idx) => (
                        <ProductCard key={idx} product={product} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[300px]">
                    <p className="font-serif tracking-wider text-sm text-muted-foreground font-light text-center">
                      Product recommendations will appear here
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}

      <footer className="border-t border-border bg-card px-8 py-4">
        <div className="flex items-center justify-between text-xs font-serif tracking-wider text-muted-foreground">
          <span>Agent Status</span>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${activeAgentId === AGENT_ID ? 'bg-accent animate-pulse' : 'bg-muted'}`}></div>
              <span className={activeAgentId === AGENT_ID ? 'text-foreground' : ''}>
                Product Recommendation Agent
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
