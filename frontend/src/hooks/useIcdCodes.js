import { useState, useMemo, useCallback } from 'react';
import { INITIAL_ICD_CODES } from '../data/icd10Data';
import {
  getIcdCodes,
  createIcdCode,
  updateIcdCode,
  seedIcdCodes,
} from '@backend/services/diagnoseCodeServices';
import { useSupabaseCollection } from './useSupabaseCollection';

export function useIcdCodes() {
  const seedFn = useCallback(() => seedIcdCodes(INITIAL_ICD_CODES), []);

  const {
    items: icdList,
    loading,
    saving,
    errorMsg,
    addItem,
    editItem,
  } = useSupabaseCollection({
    fetchAll: getIcdCodes,
    seedInitial: seedFn,
    createItem: createIcdCode,
    updateItem: updateIcdCode,
    defaultErrorMessage: 'Gagal memuat data ICD-10 dari Supabase.',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return icdList;

    return icdList.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
    );
  }, [icdList, searchQuery]);

  const handleCopyCode = useCallback(async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1500);
    } catch {
      // Abaikan jika izin clipboard dibatasi
    }
  }, []);

  const saveIcdItem = useCallback(
    async (rawFormData, editingItem) => {
      const normalizedData = {
        code: rawFormData.code.trim().toUpperCase(),
        category: (rawFormData.category || 'Umum').trim(),
        name: rawFormData.name.trim(),
        description: rawFormData.description.trim() || '-',
      };

      if (editingItem) {
        return editItem(editingItem.id, normalizedData);
      }

      return addItem({
        id: Date.now(),
        ...normalizedData,
      });
    },
    [addItem, editItem]
  );

  return {
    icdList,
    filteredCodes,
    loading,
    saving,
    errorMsg,
    searchQuery,
    setSearchQuery,
    copiedCode,
    handleCopyCode,
    saveIcdItem,
  };
}