import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Menu, MenuItem, ApiResponse } from '@portfolio/types';
import {
  Menu as MenuIcon,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';

interface LocalItem {
  id?: string;
  label: string;
  url: string;
  target: '_self' | '_blank';
  isVisible: boolean;
}

export const MenusPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedLocation, setSelectedLocation] = useState<'header' | 'footer' | 'mobile'>('header');
  const [items, setItems] = useState<LocalItem[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalForm, setModalForm] = useState<LocalItem>({
    label: '',
    url: '',
    target: '_self',
    isVisible: true,
  });
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch all menus
  const { data: menus = [], isLoading } = useQuery({
    queryKey: ['menus'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Menu[]>>('/menus');
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
  });

  const activeMenu = menus.find((m) => m.location === selectedLocation);

  // Sync loaded items into local state when switching menu tab
  useEffect(() => {
    if (activeMenu?.items) {
      setItems(
        activeMenu.items.map((it) => ({
          id: it.id,
          label: it.label,
          url: it.url,
          target: it.target,
          isVisible: it.isVisible,
        }))
      );
      setIsDirty(false);
    } else {
      setItems([]);
      setIsDirty(false);
    }
  }, [activeMenu]);

  // Mutation to save batch items
  const saveMutation = useMutation({
    mutationFn: async (payload: { menuId: string; items: LocalItem[] }) => {
      const formattedItems = payload.items.map((it, idx) => ({
        label: it.label,
        url: it.url,
        target: it.target,
        orderIndex: idx,
        isVisible: it.isVisible,
      }));
      const { data } = await api.put<ApiResponse<MenuItem[]>>(`/menus/${payload.menuId}/items`, {
        items: formattedItems,
      });
      if (!data.success) throw new Error(data.error.message);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] });
      setIsDirty(false);
      setStatusMessage({ type: 'success', text: 'Navigation menu items saved successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    },
    onError: (err: any) => {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save menu items' });
    },
  });

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex]!;
    newItems[targetIndex] = temp!;
    setItems(newItems);
    setIsDirty(true);
  };

  const handleToggleVisibility = (index: number) => {
    const newItems = [...items];
    if (newItems[index]) {
      newItems[index] = {
        ...newItems[index]!,
        isVisible: !newItems[index]!.isVisible,
      };
      setItems(newItems);
      setIsDirty(true);
    }
  };

  const handleDelete = (index: number) => {
    const newItems = items.filter((_, idx) => idx !== index);
    setItems(newItems);
    setIsDirty(true);
  };

  const openAddModal = () => {
    setEditingIndex(null);
    setModalForm({
      label: '',
      url: '',
      target: '_self',
      isVisible: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (index: number) => {
    const item = items[index];
    if (!item) return;
    setEditingIndex(index);
    setModalForm({ ...item });
    setModalOpen(true);
  };

  const handleModalSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalForm.label.trim() || !modalForm.url.trim()) return;

    if (editingIndex !== null) {
      const newItems = [...items];
      newItems[editingIndex] = { ...modalForm };
      setItems(newItems);
    } else {
      setItems([...items, { ...modalForm }]);
    }

    setIsDirty(true);
    setModalOpen(false);
  };

  const handleSaveAll = () => {
    if (!activeMenu) return;
    saveMutation.mutate({ menuId: activeMenu.id, items });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text flex items-center gap-2">
            <MenuIcon className="w-6 h-6 text-primary" />
            Navigation Menus
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Manage links and hierarchy for your header, footer, and mobile navigations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-surface hover:bg-border text-text border border-border transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Menu Item
          </button>
          <button
            onClick={handleSaveAll}
            disabled={!isDirty || saveMutation.isPending}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg text-white shadow-sm transition-all ${
              isDirty
                ? 'bg-primary hover:bg-primary/90 cursor-pointer'
                : 'bg-primary/50 cursor-not-allowed opacity-60'
            }`}
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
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

      {/* Tabs */}
      <div className="flex border-b border-border gap-2">
        {(['header', 'footer', 'mobile'] as const).map((loc) => {
          const isActive = selectedLocation === loc;
          return (
            <button
              key={loc}
              onClick={() => setSelectedLocation(loc)}
              className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-all ${
                isActive
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              {loc} Navigation
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text capitalize">
            {selectedLocation} Menu Links ({items.length})
          </h2>
          {isDirty && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 font-medium">
              Unsaved changes
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center items-center text-text-muted">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading menu items...
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
            <MenuIcon className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium text-text">No items in this menu yet</p>
            <p className="text-xs text-text-muted mt-1">
              Click &quot;Add Menu Item&quot; to configure links for this navigation location.
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Link
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border border border-border rounded-lg overflow-hidden">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 hover:bg-background/50 transition-colors gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex flex-col gap-0.5 text-text-muted">
                    <button
                      onClick={() => handleMove(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 hover:text-text disabled:opacity-30 disabled:hover:text-text-muted"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMove(idx, 'down')}
                      disabled={idx === items.length - 1}
                      className="p-1 hover:text-text disabled:opacity-30 disabled:hover:text-text-muted"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-text truncate">{item.label}</span>
                      {item.target === '_blank' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-border text-text-muted flex items-center gap-0.5">
                          <ExternalLink className="w-2.5 h-2.5" />
                          New Tab
                        </span>
                      )}
                      {!item.isVisible && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 font-medium">
                          Hidden
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-text-muted font-mono truncate block">{item.url}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-text-muted">
                  <button
                    onClick={() => handleToggleVisibility(idx)}
                    className="p-1.5 hover:text-text rounded-md hover:bg-border transition-colors"
                    title={item.isVisible ? 'Hide item' : 'Show item'}
                  >
                    {item.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-rose-400" />}
                  </button>
                  <button
                    onClick={() => openEditModal(idx)}
                    className="p-1.5 hover:text-text rounded-md hover:bg-border transition-colors"
                    title="Edit Item"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(idx)}
                    className="p-1.5 hover:text-rose-500 rounded-md hover:bg-rose-500/10 transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-text">
                {editingIndex !== null ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-text-muted hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleModalSave} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Link Label *
                </label>
                <input
                  type="text"
                  required
                  value={modalForm.label}
                  onChange={(e) => setModalForm({ ...modalForm, label: e.target.value })}
                  placeholder="e.g. About, Projects, Blog"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                  Destination URL *
                </label>
                <input
                  type="text"
                  required
                  value={modalForm.url}
                  onChange={(e) => setModalForm({ ...modalForm, url: e.target.value })}
                  placeholder="e.g. /about, /#projects, https://example.com"
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Open In
                  </label>
                  <select
                    value={modalForm.target}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, target: e.target.value as '_self' | '_blank' })
                    }
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="_self">Same Tab (_self)</option>
                    <option value="_blank">New Tab (_blank)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text mb-1 uppercase tracking-wider">
                    Visibility
                  </label>
                  <select
                    value={modalForm.isVisible ? 'true' : 'false'}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, isVisible: e.target.value === 'true' })
                    }
                    className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="true">Visible</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 text-sm font-medium text-text-muted hover:text-text rounded-lg hover:bg-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {editingIndex !== null ? 'Update Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

