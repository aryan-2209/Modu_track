import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import api from '../services/apiService';
import '../styles/chatbot.css';

function Chatbot() {
  const socket = useSocket();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!socket) return;

    const onResponse = (res) => {
      setMessages(prev => [...prev, { from: 'bot', text: res.response, raw: res }]);
    };

    const onError = (err) => {
      setMessages(prev => [...prev, { from: 'bot', text: `Error: ${err.error}` }]);
    };

    socket.on('chatbot_response', onResponse);
    socket.on('chatbot_error', onError);

    return () => {
      socket.off('chatbot_response', onResponse);
      socket.off('chatbot_error', onError);
    };
  }, [socket]);

  const sendQuery = (q) => {
    if (!socket || !q) return;
    setSending(true);
    setMessages(prev => [...prev, { from: 'user', text: q }]);
    socket.emit('chatbot_query', q);
    setInput('');
    // Wait for bot response via socket event
    setTimeout(() => setSending(false), 800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendQuery(input.trim());
  };

  const suggestions = [
    'What was the temp of modulator on Monday',
    'What was the temp of demodulator on Monday',
    'What was the temp of Radyne on Monday',
    'What is the uptime of modulator',
    'What is the current frequency range for DVB-Modulator',
    'What is recommended RF power level'
  ];

  // Dev-only: seed sample log via backend endpoint
  const [seedDevice, setSeedDevice] = useState('DVB-Modulator');
  const [seedTemp, setSeedTemp] = useState(23);
  const [seedDate, setSeedDate] = useState('2025-11-10');
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    try {
      setSeeding(true);
      const body = { deviceName: seedDevice, temperature: Number(seedTemp), date: seedDate };
      const res = await api.post('/chatbot/seed-log', body);
      setMessages(prev => [...prev, { from: 'system', text: `Seeded log for ${seedDevice} on ${seedDate} → ${seedTemp} C` }]);
      // Optionally query the chatbot right away to show the result
      sendQuery(`What was the temp of ${seedDevice} on ${seedDate}`);
    } catch (err) {
      setMessages(prev => [...prev, { from: 'system', text: `Seed failed: ${err.response?.data?.error || err.message}` }]);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="chatbot-page">
      <h2>May I Help You?</h2>
      <div className="chatbot-container">
        <div className="chat-history">
          {messages.length === 0 && (
            <div className="welcome">Hi — ask me about device temps, frequency, power, signal and more.</div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} className={`chat-msg ${m.from}`}>
              <div className="chat-text">{m.text}</div>
            </div>
          ))}
        </div>

        <div className="chat-controls">
          <form onSubmit={handleSubmit} className="chat-form">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask: e.g. What was the temp of modulator on Monday"
            />
            <button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send'}</button>
          </form>

          {process.env.NODE_ENV !== 'production' && (
            <div className="seed-area" style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Dev: Seed sample log</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <select value={seedDevice} onChange={e => setSeedDevice(e.target.value)}>
                  <option>DVB-Modulator</option>
                  <option>DVB-Demodulator</option>
                  <option>Radyne</option>
                </select>
                <input type="date" value={seedDate} onChange={e => setSeedDate(e.target.value)} />
                <input type="number" value={seedTemp} onChange={e => setSeedTemp(e.target.value)} style={{ width: 80 }} />
                <button type="button" onClick={handleSeed} disabled={seeding}>{seeding ? 'Seeding...' : 'Seed'}</button>
              </div>
              <div style={{ fontSize: 12, color: '#666' }}>Dev-only: Creates a Log entry the chatbot can read for historical queries.</div>
            </div>
          )}

          <div className="suggestions">
            <div className="suggest-title">Quick questions</div>
            <div className="suggest-list">
              {suggestions.map(s => (
                <button key={s} className="suggest-btn" onClick={() => sendQuery(s)}>{s}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chatbot;
