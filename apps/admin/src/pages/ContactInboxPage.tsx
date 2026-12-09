import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { ContactMessage, ContactMessageStatus, ApiResponse } from '@portfolio/types';
import { ConfirmDialog } from '../components/content/ConfirmDialog';
import {
  Mail,
  MailOpen,
  Star,
  Search,
  Trash2,
  Reply,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Filter,
  Inbox,
  Archive,
  User,
  Shield,
  Calendar,
} from 'lucide-react';

export const ContactInboxPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'starred' | 'replied' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch messages query
  const { data: response, isLoading } = useQuery({
    queryKey: ['contact-messages', activeTab, search],
    queryFn: async () => {
      const params: Record<string, any> = {};
      if (search) params.q = search;
      if (activeTab === 'unread') params.status = 'unread';
      if (activeTab === 'replied') params.status = 'replied';
      if (activeTab === 'archived') params.status = 'archived';
      if (activeTab === 'starred') params.isStarred = true;

      const { data } = await api.get<ApiResponse<ContactMessage[]>>('/contact/messages', { params });
      if (!data.success) throw new Error(data.error.message);
      return data;
    },
  });

  const messages = response?.data || [];
  const meta = response?.meta as any;

  // Star mutation
  const starMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.put<ApiResponse<ContactMessage>>(`/contact/messages/${id}/star`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      if (selectedMessage && selectedMessage.id === updated.id) {
        setSelectedMessage(updated);
      }
    },
  });

  // Status mutation
  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ContactMessageStatus }) => {
      const { data } = await api.put<ApiResponse<ContactMessage>>(`/contact/messages/${id}/status`, { status });
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      if (selectedMessage && selectedMessage.id === updated.id) {
        setSelectedMessage(updated);
      }
      setStatusMessage({ type: 'success', text: `Marked as ${updated.status}` });
      setTimeout(() => setStatusMessage(null), 3000);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<ContactMessage>>(`/contact/messages/${id}`);
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
      setDeletingId(null);
      if (selectedMessage && selectedMessage.id === deletingId) {
        setSelectedMessage(null);
      }
      setStatusMessage({ type: 'success', text: 'Message deleted' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
  });

  const handleOpenMessage = async (msg: ContactMessage) => {
    setSelectedMessage(msg);
    // If unread, it gets auto-marked as read on backend via GET /messages/:id
    if (msg.status === 'unread') {
      try {
        const { data } = await api.get<ApiResponse<ContactMessage>>(`/contact/messages/${msg.id}`);
        if (data.success) {
          queryClient.invalidateQueries({ queryKey: ['contact-messages'] });
          setSelectedMessage(data.data);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <Mail className="w-6 h-6 text-primary" />
            Contact Inquiries & Leads
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Review incoming opportunities, contract requests, and messages submitted from the portfolio.
          </p>
        </div>

        {meta?.unreadCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {meta.unreadCount} new inquiry{meta.unreadCount > 1 ? 'ies' : ''}
          </span>
        )}
      </div>

      {/* Notifications */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'all', label: 'All Inquiries', count: meta?.total },
            { id: 'unread', label: 'Unread', count: meta?.unreadCount },
            { id: 'starred', label: 'Starred', count: meta?.starredCount },
            { id: 'replied', label: 'Replied' },
            { id: 'archived', label: 'Archived' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-white font-semibold shadow-xs'
                    : 'text-text-muted hover:text-text hover:bg-surface'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? 'bg-white/20 text-white' : 'bg-border text-text-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search inquiries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Messages List */}
      <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex justify-center items-center text-text-muted">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading inquiries...
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-20 p-6">
            <Inbox className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-30" />
            <h3 className="text-base font-semibold text-text">No messages in this folder</h3>
            <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
              Inquiries submitted through your portfolio contact form will appear here in real-time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {messages.map((msg) => {
              const isUnread = msg.status === 'unread';
              return (
                <div
                  key={msg.id}
                  onClick={() => handleOpenMessage(msg)}
                  className={`p-4 flex items-center justify-between hover:bg-background/60 transition-colors cursor-pointer gap-4 ${
                    isUnread ? 'bg-primary/5 font-medium' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {/* Star Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        starMutation.mutate(msg.id);
                      }}
                      className="text-text-muted hover:text-amber-500 transition-colors p-1"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          msg.isStarred ? 'fill-amber-400 text-amber-400' : 'text-text-muted opacity-40'
                        }`}
                      />
                    </button>

                    {/* Status Dot */}
                    <div className="flex-shrink-0">
                      {isUnread ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-primary block shadow-xs" title="Unread" />
                      ) : (
                        <MailOpen className="w-4 h-4 text-text-muted opacity-40" />
                      )}
                    </div>

                    {/* Sender & Subject */}
                    <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                      <div className="md:col-span-3 truncate">
                        <span className={`text-sm ${isUnread ? 'font-bold text-text' : 'text-text'}`}>
                          {msg.name}
                        </span>
                        <span className="text-xs text-text-muted block truncate font-mono">{msg.email}</span>
                      </div>

                      <div className="md:col-span-7 truncate">
                        <span className={`text-sm ${isUnread ? 'font-semibold text-text' : 'text-text'}`}>
                          {msg.subject}
                        </span>
                        <p className="text-xs text-text-muted truncate mt-0.5">{msg.message}</p>
                      </div>

                      <div className="md:col-span-2 text-right hidden md:block">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded capitalize font-medium ${
                            msg.status === 'unread'
                              ? 'bg-primary/10 text-primary'
                              : msg.status === 'replied'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : msg.status === 'archived'
                              ? 'bg-border text-text-muted'
                              : 'bg-border text-text'
                          }`}
                        >
                          {msg.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Date & Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0 text-right">
                    <span className="text-xs text-text-muted font-mono whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(msg.id);
                      }}
                      className="p-1.5 text-text-muted hover:text-rose-500 rounded-md hover:bg-rose-500/10 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Message Detail Modal / Drawer */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-background">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => starMutation.mutate(selectedMessage.id)}
                  className="p-1 text-text-muted hover:text-amber-500 transition-colors"
                >
                  <Star
                    className={`w-4 h-4 ${
                      selectedMessage.isStarred ? 'fill-amber-400 text-amber-400' : 'text-text-muted opacity-40'
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-text uppercase tracking-wider">
                  Inquiry Details
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded capitalize font-medium ${
                    selectedMessage.status === 'unread'
                      ? 'bg-primary/10 text-primary'
                      : selectedMessage.status === 'replied'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : selectedMessage.status === 'archived'
                      ? 'bg-border text-text-muted'
                      : 'bg-border text-text'
                  }`}
                >
                  {selectedMessage.status}
                </span>
              </div>

              <button
                onClick={() => setSelectedMessage(null)}
                className="text-text-muted hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div>
                <h2 className="text-xl font-bold text-text leading-tight">{selectedMessage.subject}</h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted mt-2 pt-2 border-t border-border">
                  <div className="flex items-center gap-1.5 text-text font-medium">
                    <User className="w-3.5 h-3.5 text-primary" />
                    <span>{selectedMessage.name}</span>
                  </div>
                  <span>•</span>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="text-primary hover:underline font-mono"
                  >
                    {selectedMessage.email}
                  </a>
                  <span>•</span>
                  <div className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-text-muted" />
                    {new Date(selectedMessage.createdAt).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>
              </div>

              {/* Message Body */}
              <div className="bg-background border border-border rounded-xl p-5 text-sm text-text whitespace-pre-wrap leading-relaxed font-sans">
                {selectedMessage.message}
              </div>

              {/* Metadata */}
              {(selectedMessage.ipAddress || selectedMessage.userAgent) && (
                <div className="text-[11px] text-text-muted space-y-1 bg-background/50 p-3 rounded-lg border border-border">
                  {selectedMessage.ipAddress && (
                    <div>
                      <span className="font-semibold text-text">Sender IP:</span> {selectedMessage.ipAddress}
                    </div>
                  )}
                  {selectedMessage.userAgent && (
                    <div className="truncate">
                      <span className="font-semibold text-text">Client:</span> {selectedMessage.userAgent}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-border bg-background flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <select
                  value={selectedMessage.status}
                  onChange={(e) =>
                    statusMutation.mutate({
                      id: selectedMessage.id,
                      status: e.target.value as ContactMessageStatus,
                    })
                  }
                  className="px-2.5 py-1.5 text-xs bg-surface border border-border rounded-lg text-text focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="unread">Mark as Unread</option>
                  <option value="read">Mark as Read</option>
                  <option value="replied">Mark as Replied</option>
                  <option value="archived">Mark as Archived</option>
                </select>

                <button
                  type="button"
                  onClick={() => setDeletingId(selectedMessage.id)}
                  className="p-2 text-text-muted hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-colors"
                  title="Delete Inquiry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
                >
                  Close
                </button>
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(
                    selectedMessage.subject
                  )}`}
                  onClick={() => {
                    if (selectedMessage.status !== 'replied') {
                      statusMutation.mutate({ id: selectedMessage.id, status: 'replied' });
                    }
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm transition-all"
                >
                  <Reply className="w-3.5 h-3.5" />
                  Reply via Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        title="Delete Inquiry"
        message="Are you sure you want to delete this message? This record will be permanently purged from the database."
        confirmLabel="Delete Message"
        isDestructive
        onConfirm={() => {
          if (deletingId) deleteMutation.mutate(deletingId);
        }}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};

