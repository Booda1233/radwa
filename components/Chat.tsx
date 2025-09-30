import React, { useState, useRef, useEffect } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { solveMathProblem } from '../services/geminiService';
import { PaperAirplaneIcon, UploadIcon, LogoIcon, ChatAlt2Icon } from './icons';
import EmptyState from './EmptyState';

interface Message {
    sender: 'user' | 'ai';
    text: string;
    image?: string;
}

const Chat: React.FC = () => {
    const { t, language } = useLocalization();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [image, setImage] = useState<{ file: File; base64: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage({ file, base64: (reader.result as string).split(',')[1] });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSend = async () => {
        if (!input.trim() && !image) return;

        const userMessage: Message = { sender: 'user', text: input };
        if (image) {
            userMessage.image = `data:${image.file.type};base64,${image.base64}`;
        }
        setMessages(prev => [...prev, userMessage]);
        
        setIsLoading(true);
        const currentInput = input;
        const currentImage = image;
        setInput('');
        setImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        try {
            const lang = language === 'ar' ? 'Arabic' : 'English';
            const aiResponse = await solveMathProblem(currentInput, currentImage?.base64 || null, currentImage?.file.type || null, lang);
            setMessages(prev => [...prev, { sender: 'ai', text: aiResponse }]);
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'ai', text: t('error') }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] bg-white dark:bg-brand-surface-dark rounded-lg shadow-sm">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 && !isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <EmptyState
                            icon={<ChatAlt2Icon className="h-16 w-16" />}
                            title={t('emptyChat')}
                            message={t('emptyChatHelper')}
                        />
                    </div>
                ) : (
                    <>
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                               {msg.sender === 'ai' && <LogoIcon className="h-8 w-8 text-brand-blue-dark dark:text-brand-yellow flex-shrink-0 mt-1"/>}
                                <div className={`max-w-lg p-3 rounded-lg ${msg.sender === 'user' ? 'bg-brand-blue-dark text-white' : 'bg-gray-100 dark:bg-brand-bg-dark text-gray-800 dark:text-gray-200'}`}>
                                    {msg.image && <img src={msg.image} alt="User upload" className="rounded-md mb-2 max-h-48" />}
                                    <p className="whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start gap-3">
                                 <LogoIcon className="h-8 w-8 text-brand-blue-dark dark:text-brand-yellow flex-shrink-0 mt-1"/>
                                <div className="max-w-lg p-3 rounded-lg bg-gray-100 dark:bg-brand-bg-dark text-gray-800 dark:text-gray-200">
                                   <div className="animate-pulse flex space-x-2">
                                        <div className="rounded-full bg-gray-300 dark:bg-gray-600 h-2 w-2"></div>
                                        <div className="rounded-full bg-gray-300 dark:bg-gray-600 h-2 w-2"></div>
                                        <div className="rounded-full bg-gray-300 dark:bg-gray-600 h-2 w-2"></div>
                                   </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            <div className="border-t dark:border-gray-700 p-4 bg-white dark:bg-brand-surface-dark rounded-b-lg">
                {image && (
                    <div className="mb-2 flex items-center gap-2">
                        <img src={`data:${image.file.type};base64,${image.base64}`} alt="preview" className="h-16 w-16 object-cover rounded-md" />
                        <button onClick={() => {setImage(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-red-500 text-sm hover:underline">Remove</button>
                    </div>
                )}
                <div className="flex items-center gap-2 border rounded-lg p-2 focus-within:ring-2 focus-within:ring-brand-blue-light border-gray-300 dark:border-gray-600">
                    <button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 dark:text-gray-400 hover:text-brand-blue-dark dark:hover:text-brand-yellow">
                        <UploadIcon className="h-6 w-6" />
                    </button>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                        placeholder={t('askMathQuestion')}
                        className="flex-1 p-2 border-none outline-none bg-transparent dark:text-white"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || (!input.trim() && !image)} className="p-3 bg-brand-yellow rounded-lg text-brand-blue-dark disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:text-gray-500">
                        <PaperAirplaneIcon className="h-6 w-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chat;