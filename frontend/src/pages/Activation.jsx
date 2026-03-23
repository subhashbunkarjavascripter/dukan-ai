import React, { useState, useEffect } from 'react';

const Activation = () => {
    const [hwid, setHwid] = useState('');
    const [key, setKey] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchId = async () => {
            try {
                // Preload mein humne 'api' expose kiya hai
                const id = await window.api.getHwid();
                setHwid(id);
            } catch (error) {
                console.error("HWID fetch error:", error);
                alert("Hardware ID nahi mil raha hai!");
            }
        };
        fetchId();
    }, []);

    const handleActivate = async () => {
        if (!key) return alert("Pehle Key toh dalo bhai!");
        
        setLoading(true);
        try {
            // Backend ke ipcHandler ko call kar rahe hain
            const result = await window.api.activateSoftware(key);
            
            if (result.success) {
                alert("Hyntex Easy Bill Activated! 🎉");
                // App reload taaki App.jsx fir se check kare aur Dashboard dikhaye
                window.location.reload(); 
            } else {
                alert(result.message || "Invalid Key! Kripya Hyntex Support se sampark karein.");
            }
        } catch (error) {
            alert("Activation fail ho gaya: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    // Apna asli number yahan 91 ke baad likhein
    const waLink = `https://wa.me/919685293189?text=Hi, My Hyntex Device ID is: ${hwid}`;

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Hyntex Easy Bill</h1>
                <p style={styles.subtitle}>Software Activation Required</p>
                
                <div style={styles.infoBox}>
                    <p>Aapka Unique Device ID:</p>
                    <code style={styles.hwid}>{hwid || 'Loading...'}</code>
                </div>

                <a href={waLink} target="_blank" rel="noreferrer" style={styles.waButton}>
                    Get Activation Key on WhatsApp
                </a>

                <div style={styles.inputGroup}>
                    <input 
                        style={styles.input}
                        value={key} 
                        onChange={(e) => setKey(e.target.value)} 
                        placeholder="Enter 12-Digit Key" 
                        disabled={loading}
                    />
                    <button 
                        style={loading ? styles.buttonDisabled : styles.button} 
                        onClick={handleActivate}
                        disabled={loading}
                    >
                        {loading ? "Activating..." : "Activate Now"}
                    </button>
                </div>
                
                <p style={styles.footer}>Hyntex Technologies © 2026</p>
            </div>
        </div>
    );
};

// Chote mote styles taaki professional lage
const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' },
    card: { padding: '40px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', width: '400px', textAlign: 'center' },
    title: { margin: '0', color: '#1a73e8', fontSize: '24px' },
    subtitle: { color: '#5f6368', marginBottom: '20px' },
    infoBox: { background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' },
    hwid: { background: '#eee', padding: '5px 10px', borderRadius: '4px', fontWeight: 'bold', color: '#d93025' },
    waButton: { display: 'inline-block', marginBottom: '25px', color: '#25D366', textDecoration: 'none', fontWeight: '600' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '10px' },
    input: { padding: '12px', border: '1px solid #dadce0', borderRadius: '6px', outline: 'none', textAlign: 'center', fontSize: '16px' },
    button: { padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    buttonDisabled: { padding: '12px', backgroundColor: '#ccc', color: 'white', border: 'none', borderRadius: '6px', cursor: 'not-allowed' },
    footer: { marginTop: '30px', fontSize: '12px', color: '#9aa0a6' }
};

export default Activation;