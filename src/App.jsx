import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Lock, Shield, ShieldAlert, Eye, EyeOff, Plus, Trash2,
    Download, Upload, Search, Filter, Copy, Check,
    Key, Globe, FileText, Fingerprint, Info, AlertTriangle, RefreshCw,
    Cpu, DatabaseZap, HardDrive, Sun, Moon
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import zxcvbn from 'zxcvbn';
import {
    encryptSecret,
    decryptSecret,
    saveToLocal,
    loadFromLocal,
    verifyIntegrity,
    isVaultInitialized,
    setupMasterPassword,
    verifyMasterPassword
} from './utils/crypto';

// --- Constants ---
const SECRET_TYPES = [
    { id: 'note', label: 'Note', icon: FileText },
    { id: 'password', label: 'Password', icon: Key },
    { id: 'api_key', label: 'API Key', icon: Fingerprint },
    { id: 'url', label: 'URL', icon: Globe },
];

// --- Components ---

const PasswordStrength = ({ password }) => {
    const result = zxcvbn(password);
    const score = password ? result.score : 0;
    const labels = ['Too Weak', 'Weak', 'Fair', 'Strong', 'Bulletproof'];

    return (
        <div style={{ marginTop: '0.5rem' }}>
            <div className="strength-meter">
                <div className={`strength-bar str-${score}`} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.7rem' }}>
                <span style={{ color: score < 2 ? '#ff4b2b' : 'var(--text-muted)' }}>{labels[score]}</span>
                <span style={{ color: 'var(--text-muted)' }}>Score: {score}/4</span>
            </div>
        </div>
    );
};

const Onboarding = ({ onComplete }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card"
            style={{ padding: '2.5rem', maxWidth: '650px', width: '95%', margin: '5vh auto', overflowY: 'auto', maxHeight: '90vh' }}
        >
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'rgba(0, 242, 255, 0.1)', marginBottom: '1rem' }}>
                    <Shield size={40} color="var(--accent-primary)" />
                </div>
                <h2 className="title-gradient" style={{ fontSize: '2rem' }}>The Vaultly Security Guide</h2>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Why Vaultly is the safest place for your data.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                <div className="guide-step">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-primary)', marginBottom: '8px' }}>
                        <Cpu size={18} /> Client-Side Encryption
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                        When you enter a secret, it is encrypted <strong>on your device</strong> using AES-256 and PBKDF2. Our servers never see your plain text. We are quite literally "blind" to your data.
                    </p>
                </div>

                <div className="guide-step" style={{ borderLeftColor: 'var(--accent-secondary)' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-secondary)', marginBottom: '8px' }}>
                        <DatabaseZap size={18} /> No Database Storage
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                        We do not store your secrets in any cloud database. They stay strictly within your browser's <strong>Local Storage</strong>. If you clear your browser data or switch devices, you must "Export" and "Import" your vault manually.
                    </p>
                </div>

                <div className="guide-step" style={{ borderLeftColor: '#00ff88' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00ff88', marginBottom: '8px' }}>
                        <HardDrive size={18} /> Zero-Knowledge Master Key
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                        Your <strong>Master Password</strong> is <u>never</u> saved anywhere. Not even on your own device. It acts as the only key to "unlock" the encryption.
                        <br /><br />
                        <strong style={{ color: '#ff4b2b' }}>⚠️ Warning: If you forget this password, your secrets are lost forever. We cannot reset it for you.</strong>
                    </p>
                </div>
            </div>

            <button onClick={onComplete} className="btn-primary" style={{ width: '100%', padding: '16px' }}>
                I Understand the Risks, Let's Secure My Data
            </button>

            <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', opacity: 0.6 }}>
                Vaultly uses industry-standard Web-Crypto protocols.
            </p>
        </motion.div>
    );
};

const SecretCard = ({ secret, password, onDelete }) => {
    const [revealed, setRevealed] = useState(false);
    const [decryptedText, setDecryptedText] = useState(null);
    const [copying, setCopying] = useState(false);
    const TypeIcon = SECRET_TYPES.find(t => t.id === secret.type)?.icon || FileText;

    const handleReveal = () => {
        if (revealed) {
            setRevealed(false);
            return;
        }
        const decrypted = decryptSecret(secret.content, password);
        if (decrypted) {
            setDecryptedText(decrypted);
            setRevealed(true);
        } else {
            toast.error('Decryption failed. Perhaps the master key has changed?');
        }
    };

    const handleCopy = () => {
        const textToCopy = revealed ? decryptedText : decryptSecret(secret.content, password);
        if (!textToCopy) return;

        navigator.clipboard.writeText(textToCopy);
        setCopying(true);
        toast.success('Copied to clipboard!', { icon: '🔐' });

        setTimeout(() => {
            setCopying(false);
        }, 2000);
    };

    return (
        <motion.div layout className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ color: 'var(--accent-primary)', background: 'var(--input-bg)', padding: '6px', borderRadius: '8px', display: 'flex' }}>
                        <TypeIcon size={16} />
                    </div>
                    <span className="type-badge" style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {secret.title}
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button onClick={handleCopy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}>
                        {copying ? <Check size={16} color="#00ff88" /> : <Copy size={16} />}
                    </button>
                    <button onClick={handleReveal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: revealed ? 'var(--accent-primary)' : 'var(--text-muted)', padding: '4px' }}>
                        {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button onClick={() => { if (confirm('Delete permanently?')) onDelete(secret.id) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4b2b', padding: '4px' }}>
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className={`blur-sensitive ${revealed ? 'revealed' : ''}`} style={{ minHeight: '40px', fontSize: '0.95rem' }}>
                {revealed ? decryptedText : '••••••••••••••••••••••••••••••••'}
            </div>

            <div style={{ marginTop: '1rem', fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                <span>{new Date(secret.timestamp).toLocaleDateString()}</span>
                <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{secret.type}</span>
            </div>
        </motion.div>
    );
};

const LockScreen = ({ onUnlock, isFirstTime, theme, toggleTheme }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [shaking, setShaking] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    const handleReset = () => {
        window.localStorage.clear();
        window.location.reload();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isFirstTime && password !== confirmPassword) {
            toast.error("Passwords don't match!");
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
            return;
        }
        if (password.length < 4) {
            toast.error("Password too short!");
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
            return;
        }
        onUnlock(password);
    };

    return (
        <>
            <button
                onClick={toggleTheme}
                className="input-glow"
                style={{ position: 'fixed', top: '2rem', right: '2rem', borderRadius: '50%', width: '45px', height: '45px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-card ${shaking ? 'shake' : ''}`}
                style={{ padding: '3rem', maxWidth: '450px', width: '90%', textAlign: 'center', zIndex: 10, position: 'relative', overflow: 'hidden' }}
            >
                <AnimatePresence>
                    {showResetConfirm && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            style={{ position: 'absolute', inset: 0, background: 'var(--bg-dark)', zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}
                        >
                            <AlertTriangle size={48} color="#ff4b2b" style={{ marginBottom: '1rem' }} />
                            <h3 style={{ marginBottom: '0.5rem' }}>Dangerous Action!</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
                                This will permanently delete all your secrets. This cannot be undone.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                                <button onClick={() => setShowResetConfirm(false)} className="input-glow" style={{ flex: 1, cursor: 'pointer' }}>Cancel</button>
                                <button onClick={handleReset} className="btn-primary" style={{ flex: 1, background: '#ff4b2b' }}>Delete All</button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div style={{ marginBottom: '1.5rem' }}>
                    <Lock size={40} color="var(--accent-primary)" />
                </div>
                <h2 className="title-gradient" style={{ marginBottom: '0.5rem' }}>
                    {isFirstTime ? 'Create Your Vault' : 'Welcome Back'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                    {isFirstTime ? 'Set a master password to derive your local keys.' : 'Enter your master password to decrypt vault.'}
                </p>

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <input
                        type="password"
                        placeholder="Vault Password"
                        className="input-glow"
                        style={{ width: '100%', marginBottom: '0.5rem' }}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoFocus
                    />
                    {isFirstTime && (
                        <>
                            <PasswordStrength password={password} />
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                className="input-glow"
                                style={{ width: '100%', marginTop: '1rem', marginBottom: '1.5rem' }}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </>
                    )}
                    <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: isFirstTime ? '0' : '1.5rem' }}>
                        {isFirstTime ? 'Initialize Vault' : 'Unlock Vault'}
                    </button>
                </form>

                {!isFirstTime && (
                    <p style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Forgot password? <button type="button" onClick={() => setShowResetConfirm(true)} style={{ background: 'none', border: 'none', color: 'var(--accent-secondary)', cursor: 'pointer', textDecoration: 'underline' }}>Reset Vault</button>
                    </p>
                )}
            </motion.div>
        </>
    );
};

const Vault = ({ password, onLock, theme, toggleTheme }) => {
    const [secrets, setSecrets] = useState([]);
    const [newSecret, setNewSecret] = useState('');
    const [title, setTitle] = useState('');
    const [type, setType] = useState('note');
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');

    useEffect(() => {
        setSecrets(loadFromLocal());
        if (!verifyIntegrity()) {
            toast.error('Security Alert: Integrity check failed!');
        }
    }, []);

    const handleAdd = (e) => {
        e.preventDefault();
        if (!newSecret.trim()) return;

        const encrypted = encryptSecret(newSecret, password);
        const secretObj = {
            id: Date.now(),
            title: title || 'Untitled Secret',
            type: type,
            content: encrypted,
            timestamp: Date.now()
        };

        const updated = [secretObj, ...secrets];
        setSecrets(updated);
        saveToLocal(updated);
        setNewSecret('');
        setTitle('');
        toast.success('Secret encrypted & saved!', { icon: '🛡️' });
    };

    const handleDelete = (id) => {
        const updated = secrets.filter(s => s.id !== id);
        setSecrets(updated);
        saveToLocal(updated);
        toast.success('Secret removed');
    };

    const filteredSecrets = useMemo(() => {
        return secrets.filter(s => {
            const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
                s.type.toLowerCase().includes(search.toLowerCase());
            const matchesType = activeFilter === 'all' || s.type === activeFilter;
            return matchesSearch && matchesType;
        });
    }, [secrets, search, activeFilter]);

    const exportVault = () => {
        const data = JSON.stringify(secrets);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vaultly-backup-${new Date().toISOString().split('T')[0]}.vlt`;
        link.click();
        toast.success('Backup downloaded');
    };

    const importVault = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                const merged = [...imported, ...secrets];
                const unique = Array.from(new Map(merged.map(item => [item.id, item])).values());
                setSecrets(unique);
                saveToLocal(unique);
                toast.success('Secrets merged');
            } catch (err) {
                toast.error('Invalid vault file');
            }
        };
        reader.readAsText(file);
    };

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 className="title-gradient" style={{ fontSize: '2.5rem' }}>Vaultly</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Secure Zero-Knowledge Storage</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <button
                        onClick={toggleTheme}
                        className="input-glow"
                        style={{ borderRadius: '50%', width: '40px', height: '40px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <div className="input-glow" style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                        <Upload size={18} />
                        <input type="file" onChange={importVault} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} />
                    </div>
                    <button onClick={exportVault} className="input-glow" style={{ display: 'flex', alignItems: 'center' }}><Download size={18} /></button>
                    <button onClick={onLock} className="btn-primary" style={{ padding: '8px 16px' }}><Lock size={18} /> Lock</button>
                </div>
            </header>

            <div className="main-grid">
                {/* Left: Add Secret */}
                <div className="glass-card" style={{ padding: '1.5rem', height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Plus size={20} color="var(--accent-primary)" /> New Entry
                    </h3>
                    <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <input
                            placeholder="Title (e.g. My API Key)"
                            className="input-glow"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {SECRET_TYPES.map(t => (
                                <button
                                    key={t.id}
                                    type="button"
                                    title={t.label}
                                    onClick={() => setType(t.id)}
                                    className={`filter-chip ${type === t.id ? 'active' : ''}`}
                                    style={{ flex: 1 }}
                                >
                                    <t.icon size={16} />
                                </button>
                            ))}
                        </div>
                        <textarea
                            placeholder="Paste content here..."
                            className="input-glow"
                            style={{ height: '180px', resize: 'none', lineHeight: '1.5' }}
                            value={newSecret}
                            onChange={e => setNewSecret(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn-primary" style={{ padding: '14px' }}>
                            <Shield size={18} /> Encrypt & Save
                        </button>
                    </form>
                </div>

                {/* Right: List & Filters */}
                <div>
                    <div className="search-container">
                        <div style={{ position: 'relative', flex: 1 }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                placeholder="Search secrets..."
                                className="input-glow"
                                style={{ width: '100%', paddingLeft: '40px' }}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <select
                            className="input-glow"
                            value={activeFilter}
                            onChange={e => setActiveFilter(e.target.value)}
                            style={{ minWidth: '140px' }}
                        >
                            <option value="all">All Types</option>
                            {SECRET_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                    </div>

                    <div className="secrets-grid">
                        <AnimatePresence>
                            {filteredSecrets.map(s => (
                                <SecretCard key={s.id} secret={s} password={password} onDelete={handleDelete} />
                            ))}
                        </AnimatePresence>
                    </div>

                    {filteredSecrets.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '5rem 0', opacity: 0.3 }}>
                            <ShieldAlert size={48} style={{ marginBottom: '1rem' }} />
                            <p>{search ? 'No matches found.' : 'Your vault is empty.'}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Main App ---

export default function App() {
    const [sessionPassword, setSessionPassword] = useState(null);
    const [isFirstTime, setIsFirstTime] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [visitorCount, setVisitorCount] = useState(parseInt(localStorage.getItem('vaultly_visitors')) || 0);
    const [theme, setTheme] = useState(localStorage.getItem('vaultly_theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('vaultly_theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    useEffect(() => {
        if (!isVaultInitialized()) {
            setIsFirstTime(true);
            setShowOnboarding(true);
        }

        // Fetch Visitor Count
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
        fetch(`${API_URL}/api/visitors`)
            .then(res => res.json())
            .then(data => {
                setVisitorCount(data.count);
                localStorage.setItem('vaultly_visitors', data.count);
            })
            .catch(() => { });

        // Security Listeners
        const handleKeyDown = (e) => { if (e.key === 'Escape') setSessionPassword(null); };
        const handleVisibility = () => { if (document.visibilityState === 'hidden') setSessionPassword(null); };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, []);

    const handleUnlock = (pwd) => {
        if (isFirstTime) {
            setupMasterPassword(pwd);
            setIsFirstTime(false);
            toast.success('Welcome to Vaultly!', { duration: 6000, icon: '🔑' });
            alert('IMPORTANT: PLEASE REMEMBER YOUR MASTER PASSWORD. WITHOUT IT, YOUR DATA IS UNRECOVERABLE.');
        } else {
            if (!verifyMasterPassword(pwd)) {
                toast.error('Incorrect master password!');
                return;
            }
        }
        setSessionPassword(pwd);
        toast.success('Vault Unlocked');
    };

    if (showOnboarding) {
        return (
            <div className="app-container">
                <div className="bg-mesh" />
                <Onboarding onComplete={() => setShowOnboarding(false)} />
            </div>
        );
    }

    return (
        <div className="app-container">
            <Toaster position="bottom-right" toastOptions={{ className: 'hot-toast' }} />
            <div className="bg-mesh" />

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: sessionPassword ? 'flex-start' : 'center', alignItems: 'center', width: '100%' }}>
                <AnimatePresence mode="wait">
                    {!sessionPassword ? (
                        <LockScreen key="lock" onUnlock={handleUnlock} isFirstTime={isFirstTime} theme={theme} toggleTheme={toggleTheme} />
                    ) : (
                        <motion.div key="vault" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ width: '100%' }}>
                            <Vault password={sessionPassword} onLock={() => setSessionPassword(null)} theme={theme} toggleTheme={toggleTheme} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            <footer className={sessionPassword ? "vault-footer" : ""} style={!sessionPassword ? { padding: '2rem', textAlign: 'center', marginTop: 'auto' } : {}}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                    {sessionPassword && (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            <span><Shield size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> AES-256 PBKDF2</span>
                            <span>•</span>
                            <span>{visitorCount.toLocaleString()} Total Visitors</span>
                        </div>
                    )}
                    <div style={{ fontSize: '0.8rem', fontWeight: '500' }}>
                        Built with ❤️ by <span className="title-gradient">MithunChowdary</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
