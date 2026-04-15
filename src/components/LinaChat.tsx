import { useState, useRef, useEffect } from 'react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

const LINA_AVATAR = () => (
    <div style={{
        width: '38px',
        height: '38px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #f67280, #c06c84)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        flexShrink: 0,
        boxShadow: '0 2px 8px rgba(246,114,128,0.4)'
    }}>
        🌸
    </div>
);

const USER_AVATAR = () => (
    <div style={{
        width: '38px',
        height: '38px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #355c7d, #6c5b7b)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        flexShrink: 0,
        boxShadow: '0 2px 8px rgba(53,92,125,0.4)'
    }}>
        🙂
    </div>
);

function TypingDots() {
    return (
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center', padding: '4px 2px' }}>
            {[0, 1, 2].map(i => (
                <div key={i} style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#f67280',
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
            ))}
            <style>{`
                @keyframes bounce {
                    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
                    30% { transform: translateY(-8px); opacity: 1; }
                }
            `}</style>
        </div>
    );
}

function MessageBubble({ msg, isLast }: { msg: Message; isLast: boolean }) {
    const isUser = msg.role === 'user';
    const bubbles = isUser ? [msg.content] : msg.content.split('\n\n').filter(b => b.trim());

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            alignItems: isUser ? 'flex-end' : 'flex-start',
            marginBottom: '18px',
            animation: isLast ? 'fadeSlide 0.3s ease-out' : 'none'
        }}>
            <style>{`
                @keyframes fadeSlide {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse-border {
                    0%, 100% { border-color: rgba(246,114,128,0.4); }
                    50% { border-color: rgba(246,114,128,0.9); }
                }
            `}</style>

            {!isUser && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <LINA_AVATAR />
                    <span style={{ fontSize: '12px', color: '#f67280', fontWeight: '600', letterSpacing: '0.5px' }}>LINA</span>
                </div>
            )}

            {bubbles.map((bubble, i) => (
                <div key={i} style={{
                    maxWidth: '72%',
                    padding: isUser ? '10px 16px' : '10px 16px',
                    borderRadius: isUser
                        ? '18px 18px 4px 18px'
                        : '18px 18px 18px 4px',
                    background: isUser
                        ? 'linear-gradient(135deg, #f67280, #c06c84)'
                        : 'rgba(255,255,255,0.08)',
                    border: isUser ? 'none' : '1px solid rgba(246,114,128,0.2)',
                    color: '#fff',
                    fontSize: '14.5px',
                    lineHeight: '1.6',
                    backdropFilter: isUser ? 'none' : 'blur(10px)',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    boxShadow: isUser
                        ? '0 4px 15px rgba(246,114,128,0.3)'
                        : '0 2px 10px rgba(0,0,0,0.2)',
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    marginLeft: !isUser ? '46px' : '0',
                }}>
                    {bubble.trim()}
                </div>
            ))}

            {isUser && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: '600' }}>kamu</span>
                    <USER_AVATAR />
                </div>
            )}
        </div>
    );
}

export default function LinaChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [apiKey, setApiKey] = useState('');
    const [apiKeySet, setApiKeySet] = useState(false);
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [error, setError] = useState('');
    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    useEffect(() => {
        const saved = sessionStorage.getItem('lina_api_key');
        if (saved) {
            setApiKey(saved);
            setApiKeySet(true);
        }
    }, []);

    const handleSetApiKey = () => {
        if (!apiKeyInput.trim()) return;
        setApiKey(apiKeyInput.trim());
        setApiKeySet(true);
        sessionStorage.setItem('lina_api_key', apiKeyInput.trim());
    };

    const handleSend = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: text }];
        setMessages(newMessages);
        setInput('');
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/lina', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: newMessages,
                    apiKey
                })
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'error nih 😭');
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            }
        } catch (e) {
            setError('koneksi error anjir 😭');
        } finally {
            setLoading(false);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleReset = () => {
        setApiKey('');
        setApiKeySet(false);
        setApiKeyInput('');
        setMessages([]);
        sessionStorage.removeItem('lina_api_key');
    };

    if (!apiKeySet) {
        return (
            <div style={{
                minHeight: '80vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px'
            }}>
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(246,114,128,0.3)',
                    borderRadius: '24px',
                    padding: '40px',
                    maxWidth: '420px',
                    width: '100%',
                    backdropFilter: 'blur(20px)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.3)'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <div style={{ fontSize: '56px', marginBottom: '12px' }}>🌸</div>
                        <h2 style={{
                            fontSize: '26px',
                            fontWeight: '800',
                            background: 'linear-gradient(135deg, #f67280, #c06c84)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            marginBottom: '8px'
                        }}>Chat sama Lina</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', lineHeight: '1.6' }}>
                            masukin OpenAI API key dulu yaa<br />
                            <span style={{ color: 'rgba(246,114,128,0.7)', fontSize: '12px' }}>disimpen di session doang, aman kok 🔒</span>
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <input
                            type="password"
                            value={apiKeyInput}
                            onChange={e => setApiKeyInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSetApiKey()}
                            placeholder="sk-..."
                            autoFocus
                            style={{
                                background: 'rgba(255,255,255,0.07)',
                                border: '1px solid rgba(246,114,128,0.3)',
                                borderRadius: '12px',
                                padding: '14px 16px',
                                color: '#fff',
                                fontSize: '14px',
                                outline: 'none',
                                fontFamily: 'monospace',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={e => e.target.style.borderColor = 'rgba(246,114,128,0.8)'}
                            onBlur={e => e.target.style.borderColor = 'rgba(246,114,128,0.3)'}
                        />
                        <button
                            onClick={handleSetApiKey}
                            disabled={!apiKeyInput.trim()}
                            style={{
                                background: apiKeyInput.trim()
                                    ? 'linear-gradient(135deg, #f67280, #c06c84)'
                                    : 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '12px',
                                padding: '14px',
                                color: '#fff',
                                fontSize: '15px',
                                fontWeight: '700',
                                cursor: apiKeyInput.trim() ? 'pointer' : 'not-allowed',
                                transition: 'all 0.2s',
                                opacity: apiKeyInput.trim() ? 1 : 0.5
                            }}
                        >
                            mulai ngobrol 🔥
                        </button>
                    </div>

                    <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
                        butuh OpenAI API key dari{' '}
                        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer"
                            style={{ color: 'rgba(246,114,128,0.7)', textDecoration: 'underline' }}>
                            platform.openai.com
                        </a>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '82vh',
            maxWidth: '720px',
            margin: '0 auto',
            position: 'relative'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '20px 20px 0 0',
                border: '1px solid rgba(246,114,128,0.2)',
                borderBottom: 'none',
                backdropFilter: 'blur(20px)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ position: 'relative' }}>
                        <LINA_AVATAR />
                        <div style={{
                            position: 'absolute',
                            bottom: '1px',
                            right: '1px',
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: '#4ade80',
                            border: '2px solid #1a1a2e',
                            animation: 'pulse 2s infinite'
                        }} />
                        <style>{`
                            @keyframes pulse {
                                0%, 100% { opacity: 1; }
                                50% { opacity: 0.5; }
                            }
                        `}</style>
                    </div>
                    <div>
                        <div style={{ fontWeight: '800', fontSize: '16px', color: '#f67280' }}>Lina 🌸</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>
                            {loading ? 'lagi ngetik... 🤔' : 'online'}
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleReset}
                    title="ganti API key"
                    style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        color: 'rgba(255,255,255,0.5)',
                        fontSize: '11px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={e => {
                        (e.target as HTMLButtonElement).style.color = '#fff';
                        (e.target as HTMLButtonElement).style.borderColor = 'rgba(246,114,128,0.4)';
                    }}
                    onMouseOut={e => {
                        (e.target as HTMLButtonElement).style.color = 'rgba(255,255,255,0.5)';
                        (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.1)';
                    }}
                >
                    ganti key
                </button>
            </div>

            {/* Messages */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '24px 20px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(246,114,128,0.15)',
                borderTop: 'none',
                borderBottom: 'none',
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(246,114,128,0.3) transparent'
            }}>
                {messages.length === 0 && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        gap: '12px',
                        color: 'rgba(255,255,255,0.3)',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '48px' }}>🗿</div>
                        <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
                            <div style={{ color: 'rgba(246,114,128,0.7)', fontWeight: '600', marginBottom: '4px' }}>halooo 🌸</div>
                            <div>lagi nunggu lo ngomong dulu nih wkwk</div>
                            <div style={{ fontSize: '12px', marginTop: '6px', color: 'rgba(255,255,255,0.2)' }}>tekan Enter buat kirim, Shift+Enter buat baris baru</div>
                        </div>
                    </div>
                )}

                {messages.map((msg, i) => (
                    <MessageBubble key={i} msg={msg} isLast={i === messages.length - 1} />
                ))}

                {loading && (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        marginBottom: '18px',
                        gap: '6px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                            <LINA_AVATAR />
                            <span style={{ fontSize: '12px', color: '#f67280', fontWeight: '600' }}>LINA</span>
                        </div>
                        <div style={{
                            marginLeft: '46px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(246,114,128,0.2)',
                            borderRadius: '18px 18px 18px 4px',
                            padding: '10px 16px',
                            backdropFilter: 'blur(10px)'
                        }}>
                            <TypingDots />
                        </div>
                    </div>
                )}

                {error && (
                    <div style={{
                        background: 'rgba(239,68,68,0.1)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        borderRadius: '12px',
                        padding: '12px 16px',
                        color: '#fca5a5',
                        fontSize: '13px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span>😭</span>
                        <span>{error}</span>
                        <button
                            onClick={() => setError('')}
                            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: '16px' }}
                        >×</button>
                    </div>
                )}

                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{
                display: 'flex',
                gap: '10px',
                padding: '14px 16px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '0 0 20px 20px',
                border: '1px solid rgba(246,114,128,0.2)',
                borderTop: '1px solid rgba(246,114,128,0.1)',
                backdropFilter: 'blur(20px)',
                alignItems: 'flex-end'
            }}>
                <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="ketik sesuatu... 🌸"
                    disabled={loading}
                    rows={1}
                    style={{
                        flex: 1,
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(246,114,128,0.2)',
                        borderRadius: '14px',
                        padding: '12px 16px',
                        color: '#fff',
                        fontSize: '14px',
                        outline: 'none',
                        resize: 'none',
                        fontFamily: 'inherit',
                        lineHeight: '1.5',
                        maxHeight: '120px',
                        overflowY: 'auto',
                        transition: 'border-color 0.2s',
                        opacity: loading ? 0.6 : 1
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(246,114,128,0.7)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(246,114,128,0.2)'}
                    onInput={e => {
                        const t = e.target as HTMLTextAreaElement;
                        t.style.height = 'auto';
                        t.style.height = Math.min(t.scrollHeight, 120) + 'px';
                    }}
                    autoFocus
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || loading}
                    style={{
                        background: input.trim() && !loading
                            ? 'linear-gradient(135deg, #f67280, #c06c84)'
                            : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        borderRadius: '14px',
                        width: '46px',
                        height: '46px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        fontSize: '18px',
                        flexShrink: 0,
                        opacity: input.trim() && !loading ? 1 : 0.4,
                        boxShadow: input.trim() && !loading ? '0 4px 15px rgba(246,114,128,0.4)' : 'none'
                    }}
                >
                    {loading ? '⏳' : '🚀'}
                </button>
            </div>
        </div>
    );
}
