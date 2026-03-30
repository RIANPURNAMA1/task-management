import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Hash, Plus, Users } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import api from '../utils/api';
import { Channel, Message } from '../types';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header/Header';
import { format, isToday, isYesterday } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export default function ChatPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user } = useAuth();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = io('/', { path: '/socket.io' });
    setSocket(s);
    s.on('receive_message', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => { s.disconnect(); };
  }, []);

  useEffect(() => {
    if (!workspaceId) return;
    api.get(`/workspaces/${workspaceId}/channels`).then(r => {
      setChannels(r.data.channels);
      if (r.data.channels.length > 0) setActiveChannel(r.data.channels[0]);
    });
  }, [workspaceId]);

  useEffect(() => {
    if (!activeChannel) return;
    api.get(`/channels/${activeChannel.id}/messages`).then(r => setMessages(r.data.messages));
    socket?.emit('join_channel', activeChannel.id);
  }, [activeChannel, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || !activeChannel) return;
    const res = await api.post(`/channels/${activeChannel.id}/messages`, { content: newMsg });
    socket?.emit('send_message', { ...res.data.message, channelId: activeChannel.id });
    setMessages(prev => [...prev, res.data.message]);
    setNewMsg('');
  };

  const formatMsgDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isToday(d)) return format(d, 'HH:mm');
    if (isYesterday(d)) return 'Kemarin ' + format(d, 'HH:mm');
    return format(d, 'd MMM HH:mm', { locale: idLocale });
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Channel List */}
      <div className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800 text-sm">Chat</h2>
            <button className="text-slate-400 hover:text-indigo-600 transition-colors"><Plus size={15} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {channels.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Belum ada channel</p>
          ) : (
            channels.map(ch => (
              <button
                key={ch.id}
                onClick={() => setActiveChannel(ch)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center gap-2 ${activeChannel?.id === ch.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'}`}
              >
                <Hash size={14} className="shrink-0" />
                <span className="text-sm font-medium truncate flex-1">{ch.name}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {activeChannel ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Channel Header */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 bg-white">
            <Hash size={18} className="text-slate-400" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">{activeChannel.name}</h3>
              <p className="text-xs text-slate-400">{activeChannel.message_count} pesan</p>
            </div>
            <button className="ml-auto text-slate-400 hover:text-slate-600">
              <Users size={17} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-16">
                <Hash size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Belum ada pesan. Mulai percakapan!</p>
              </div>
            )}
            {messages.map((msg, i) => {
              const isMe = msg.user_id === user?.id;
              const showAvatar = i === 0 || messages[i - 1].user_id !== msg.user_id;
              return (
                <div key={msg.id} className={`flex gap-3 items-end ${isMe ? 'flex-row-reverse' : ''}`}>
                  {!isMe && showAvatar && (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-indigo-700">{msg.user_name[0]}</span>
                    </div>
                  )}
                  {!isMe && !showAvatar && <div className="w-8 shrink-0" />}
                  <div className={`max-w-xs lg:max-w-md ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    {showAvatar && !isMe && (
                      <span className="text-xs font-semibold text-slate-500 ml-1">{msg.user_name}</span>
                    )}
                    <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'}`}>
                      {msg.content}
                    </div>
                    <span className="text-xs text-slate-400 mx-1">{formatMsgDate(msg.created_at)}</span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-slate-200 bg-white">
            <form onSubmit={handleSend} className="flex gap-3">
              <input
                value={newMsg}
                onChange={e => setNewMsg(e.target.value)}
                placeholder={`Kirim pesan ke #${activeChannel.name}...`}
                className="input-field flex-1"
              />
              <button type="submit" disabled={!newMsg.trim()} className="btn-primary disabled:opacity-50 px-4">
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Hash size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Pilih channel untuk mulai chat</p>
          </div>
        </div>
      )}
    </div>
  );
}
