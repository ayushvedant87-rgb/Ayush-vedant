import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { AppMode, ChatMessage, GeneratedImage, Task } from './types';
import { geminiService } from './services/geminiService';
import {
  ChatIcon, ImageIcon, EditIcon, CodeIcon, StoryIcon, ToolsIcon, SendIcon, TrashIcon,
  StyledButton, StyledInput, Card, Spinner, CodeBlock, DownloadIcon, UploadIcon, MicrophoneIcon, SpicyPepperIcon
} from './components/common';

// Fix: Add type definitions for SpeechRecognition API to the window object to resolve TypeScript errors.
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// --- Header Component ---
const Header = () => {
  return (
    <header className="bg-surface/50 backdrop-blur-sm p-4 border-b border-surface-light sticky top-0 z-20">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <SpicyPepperIcon className="w-8 h-8 text-spicy-red" />
          <h1 className="text-2xl font-bold tracking-tighter text-white">SpicyDaddy</h1>
        </div>
        <div className="text-sm text-gray-400">Your spicy-smart AI companion.</div>
      </div>
    </header>
  );
};

// --- Sidebar Component ---
interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}
const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode }) => {
  const modes = [
    { id: AppMode.CHAT, icon: ChatIcon },
    { id: AppMode.IMAGE_GEN, icon: ImageIcon },
    { id: AppMode.IMAGE_EDIT, icon: EditIcon },
    { id: AppMode.CODE, icon: CodeIcon },
    { id: AppMode.STORY, icon: StoryIcon },
    { id: AppMode.TOOLS, icon: ToolsIcon },
  ];

  return (
    <aside className="w-64 bg-surface p-4 space-y-2 border-r border-surface-light">
      {modes.map(({ id, icon: Icon }) => {
        const isActive = currentMode === id;
        return (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg text-left text-sm font-medium transition-colors duration-200 ${
              isActive
                ? 'bg-spicy-red/20 text-spicy-red'
                : 'text-gray-300 hover:bg-surface-light hover:text-white'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{id}</span>
          </button>
        );
      })}
    </aside>
  );
};


// --- Chat Message Bubble ---
interface ChatMessageBubbleProps {
  message: ChatMessage;
}
const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message }) => {
    const isUser = message.role === 'user';
    
    const renderContent = (text: string) => {
        const parts = text.split(/(```[\s\S]*?```)/g);
        return parts.map((part, index) => {
            if (part.startsWith('```') && part.endsWith('```')) {
                const code = part.slice(3, -3).trim();
                return <CodeBlock key={index} code={code} />;
            }
            return part.split('\n').map((line, lineIndex) => (
                <p key={`${index}-${lineIndex}`} className="mb-2 last:mb-0">
                    {line.startsWith('* ') ? `• ${line.substring(2)}` : line}
                </p>
            ));
        });
    };

    return (
        <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-2xl p-4 rounded-2xl ${
                isUser ? 'bg-spicy-red text-white rounded-br-none' : 'bg-surface text-gray-200 rounded-bl-none'
            }`}>
                {message.parts.map((part, i) => (
                    <div key={i} className="prose prose-invert prose-sm text-white">
                        {renderContent(part.text)}
                    </div>
                ))}
            </div>
        </div>
    );
};


// --- VIEW COMPONENTS ---

const ChatView = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      setChat(geminiService.createChat("You are SpicyDaddy, a helpful and slightly witty AI assistant. Format your responses using markdown."));
      return () => {
        recognitionRef.current?.stop();
      }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    const handleListen = () => {
      if (isListening) {
        recognitionRef.current?.stop();
        return;
      }
      
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Sorry, your browser doesn't support speech recognition.");
        return;
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result) => result.transcript)
          .join('');
        setInput(transcript);
      };

      recognition.start();
    };

    const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || !chat || isLoading) return;
      
      const userMessage: ChatMessage = {
        role: 'user',
        parts: [{ text: input }],
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, userMessage]);
      setInput('');
      setIsLoading(true);

      const modelMessage: ChatMessage = {
        role: 'model',
        parts: [{ text: '' }],
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, modelMessage]);

      try {
        let fullResponse = '';
        for await (const chunk of geminiService.streamChat(chat, input)) {
          fullResponse += chunk;
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].parts[0].text = fullResponse;
            return newMessages;
          });
        }
      } catch (error) {
        console.error("Error sending message:", error);
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].parts[0].text = "Oops! Something went wrong.";
            return newMessages;
        });
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, index) => (
            <ChatMessageBubble key={index} message={msg} />
          ))}
          {isLoading && messages[messages.length-1]?.role === 'user' && (
            <div className="flex justify-start"><Spinner /></div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-surface-light">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <StyledInput
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              rows={1}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                  }
              }}
            />
            <button
              type="button"
              onClick={handleListen}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
              className={`p-3 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-bg focus:ring-spicy-red ${
                isListening
                  ? 'bg-spicy-red/20 text-spicy-red animate-pulse'
                  : 'text-gray-400 hover:bg-surface-light'
              }`}
            >
              <MicrophoneIcon className="w-6 h-6" />
            </button>
            <StyledButton type="submit" disabled={isLoading || !input.trim()}>
              <SendIcon />
            </StyledButton>
          </form>
        </div>
      </div>
    );
};

const ImageGeneratorView = () => {
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [isLoading, setIsLoading] = useState(false);
    const [images, setImages] = useState<GeneratedImage[]>([]);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;

        setIsLoading(true);
        try {
            const imageBytesArray = await geminiService.generateImage(prompt, aspectRatio);
            const newImages = imageBytesArray.map(bytes => ({
                src: `data:image/jpeg;base64,${bytes}`,
                prompt
            }));
            setImages(prev => [...newImages, ...prev]);
        } catch (error) {
            console.error('Image generation failed:', error);
            alert('Failed to generate images. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="p-6 h-full flex flex-col gap-6">
            <Card>
                <form onSubmit={handleGenerate} className="flex flex-col gap-4">
                    <StyledInput
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="A neon cyberpunk pepper logo..."
                        rows={2}
                    />
                    <div className="flex items-center gap-4">
                        <select
                            value={aspectRatio}
                            onChange={(e) => setAspectRatio(e.target.value)}
                            className="bg-surface p-2 rounded-lg text-white border-2 border-transparent focus:border-spicy-red focus:outline-none"
                        >
                            <option>1:1</option>
                            <option>16:9</option>
                            <option>9:16</option>
                            <option>4:3</option>
                            <option>3:4</option>
                        </select>
                        <StyledButton type="submit" disabled={isLoading} className="flex-1">
                            {isLoading ? <Spinner /> : 'Generate'}
                        </StyledButton>
                    </div>
                </form>
            </Card>
            <div className="flex-1 overflow-y-auto">
                {isLoading && images.length === 0 && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {images.map((image, index) => (
                        <div key={index} className="relative group overflow-hidden rounded-2xl">
                            <img src={image.src} alt={image.prompt} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                                <p className="text-white text-sm line-clamp-2">{image.prompt}</p>
                                <a href={image.src} download={`spicydaddy-art-${index}.jpg`} className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-spicy-red transition-colors">
                                    <DownloadIcon className="w-5 h-5"/>
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const ImageEditorView = () => {
    const [prompt, setPrompt] = useState('');
    const [originalImage, setOriginalImage] = useState<{file: File, dataUrl: string} | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setOriginalImage({ file, dataUrl: event.target?.result as string });
                setEditedImage(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = async () => {
        if (!prompt.trim() || !originalImage || isLoading) return;
        setIsLoading(true);
        setEditedImage(null);
        try {
            const base64Data = originalImage.dataUrl.split(',')[1];
            const result = await geminiService.editImage(prompt, {data: base64Data, mimeType: originalImage.file.type});
            if (result.image) {
                setEditedImage(`data:${result.image.mimeType};base64,${result.image.data}`);
            } else {
                alert("The AI couldn't generate an image from your request. Try a different prompt.");
            }
        } catch (error) {
            console.error("Image editing failed:", error);
            alert("Failed to edit image. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 h-full flex flex-col gap-6">
            <Card className="flex-shrink-0">
                <div className="flex gap-4">
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <StyledButton variant="secondary" onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2">
                        <UploadIcon className="w-5 h-5" />
                        {originalImage ? 'Change Image' : 'Upload Image'}
                    </StyledButton>
                    <StyledInput
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder="Add a silly hat to the person..."
                        rows={1}
                        disabled={!originalImage}
                    />
                    <StyledButton onClick={handleEdit} disabled={isLoading || !originalImage || !prompt.trim()}>
                        {isLoading ? <Spinner /> : 'Apply Edit'}
                    </StyledButton>
                </div>
            </Card>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
                <Card className="flex flex-col items-center justify-center">
                    <h3 className="text-lg font-bold mb-4 text-gray-300">Original</h3>
                    {originalImage ? (
                        <img src={originalImage.dataUrl} alt="Original" className="max-h-full max-w-full object-contain rounded-lg" />
                    ) : <p className="text-gray-500">Upload an image to start</p>}
                </Card>
                 <Card className="flex flex-col items-center justify-center">
                    <h3 className="text-lg font-bold mb-4 text-gray-300">Edited</h3>
                    {isLoading && <Spinner />}
                    {!isLoading && editedImage && (
                        <img src={editedImage} alt="Edited" className="max-h-full max-w-full object-contain rounded-lg" />
                    )}
                     {!isLoading && !editedImage && <p className="text-gray-500">Your edited image will appear here</p>}
                </Card>
            </div>
        </div>
    );
};

const ToolsView = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskText, setNewTaskText] = useState('');

    useEffect(() => {
        try {
            const savedTasks = localStorage.getItem('spicy-tasks');
            if (savedTasks) {
                setTasks(JSON.parse(savedTasks));
            }
        } catch (error) {
            console.error("Failed to load tasks from localStorage", error);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('spicy-tasks', JSON.stringify(tasks));
        } catch (error) {
            console.error("Failed to save tasks to localStorage", error);
        }
    }, [tasks]);

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskText.trim()) return;
        const newTask: Task = {
            id: Date.now(),
            text: newTaskText,
            completed: false,
        };
        setTasks(prev => [...prev, newTask]);
        setNewTaskText('');
    };

    const handleToggleTask = (id: number) => {
        setTasks(tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    };

    const handleDeleteTask = (id: number) => {
        setTasks(tasks.filter(task => task.id !== id));
    };

    return (
        <div className="p-6 h-full flex flex-col gap-6">
            <Card>
                <form onSubmit={handleAddTask} className="flex flex-col gap-4">
                    <h2 className="text-2xl font-bold text-white">Task Manager</h2>
                    <div className="flex items-center gap-4">
                        <StyledInput
                            value={newTaskText}
                            onChange={(e) => setNewTaskText(e.target.value)}
                            placeholder="Add a new task..."
                            rows={1}
                        />
                        <StyledButton type="submit">Add Task</StyledButton>
                    </div>
                </form>
            </Card>
            <Card className="flex-1 overflow-y-auto">
                <h3 className="text-lg font-bold mb-4 text-gray-300">Your Tasks</h3>
                <div className="space-y-3">
                    {tasks.length > 0 ? tasks.map(task => (
                        <div key={task.id} className="flex items-center justify-between bg-surface-light p-3 rounded-lg">
                            <div className="flex items-center gap-3">
                                <input 
                                    type="checkbox" 
                                    checked={task.completed}
                                    onChange={() => handleToggleTask(task.id)}
                                    className="h-5 w-5 rounded bg-surface border-gray-500 text-spicy-red focus:ring-spicy-red"
                                />
                                <span className={`text-gray-200 ${task.completed ? 'line-through text-gray-500' : ''}`}>
                                    {task.text}
                                </span>
                            </div>
                            <button onClick={() => handleDeleteTask(task.id)} className="text-gray-500 hover:text-spicy-red transition-colors">
                                <TrashIcon className="w-5 h-5"/>
                            </button>
                        </div>
                    )) : <p className="text-gray-500">No tasks yet. Add one above!</p>}
                </div>
            </Card>
        </div>
    );
};

const GenericTextView = ({ mode }: { mode: AppMode }) => {
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const config = {
        [AppMode.CODE]: {
            placeholder: "Paste your code here and ask for an explanation or fix...",
            systemInstruction: "You are an expert programmer. Explain the following code, identify bugs, or suggest improvements. Provide clear, concise explanations and format code snippets properly.",
            buttonText: "Analyze Code",
        },
        [AppMode.STORY]: {
            placeholder: "Give me a topic for a short story...",
            systemInstruction: "You are a creative storyteller. Write a compelling short story based on the user's prompt. Be imaginative and engaging.",
            buttonText: "Write Story",
        },
    }[mode as Exclude<AppMode, AppMode.TOOLS>];

    if (!config) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;
        setIsLoading(true);
        setResponse('');
        try {
            const result = await geminiService.generateText(prompt, config.systemInstruction);
            setResponse(result);
        } catch (error) {
            console.error(`Error in ${mode}:`, error);
            setResponse('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 h-full flex flex-col gap-6">
            <Card>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <h2 className="text-2xl font-bold text-white">{mode}</h2>
                    <StyledInput
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={config.placeholder}
                        rows={5}
                    />
                    <StyledButton type="submit" disabled={isLoading} className="self-start">
                        {isLoading ? <Spinner /> : config.buttonText}
                    </StyledButton>
                </form>
            </Card>
            <div className="flex-1 overflow-y-auto">
                <Card className="h-full">
                    {isLoading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                    {!isLoading && response && (
                        <div className="prose prose-invert max-w-none text-gray-200">
                           {response.split(/(```[\s\S]*?```)/g).map((part, index) => {
                                if (part.startsWith('```') && part.endsWith('```')) {
                                    const code = part.slice(3, -3).trim();
                                    return <CodeBlock key={index} code={code} />;
                                }
                                return <p key={index}>{part}</p>;
                            })}
                        </div>
                    )}
                    {!isLoading && !response && <p className="text-gray-500">Your results will appear here.</p>}
                </Card>
            </div>
        </div>
    );
};


// --- Main App Component ---
function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.CHAT);

  const renderView = () => {
    switch (mode) {
      case AppMode.CHAT:
        return <ChatView />;
      case AppMode.IMAGE_GEN:
        return <ImageGeneratorView />;
      case AppMode.IMAGE_EDIT:
        return <ImageEditorView />;
      case AppMode.TOOLS:
        return <ToolsView />;
      case AppMode.CODE:
      case AppMode.STORY:
        return <GenericTextView mode={mode} />;
      default:
        return <ChatView />;
    }
  };

  return (
    <div className="h-screen w-screen bg-base-bg text-white font-sans flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentMode={mode} setMode={setMode} />
        <main className="flex-1 bg-base-bg overflow-hidden">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;
