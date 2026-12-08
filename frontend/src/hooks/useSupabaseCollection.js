import { useState, useEffect, useCallback } from 'react';

export function useSupabaseCollection({
  fetchAll,
  seedInitial,
  createItem,
  updateItem,
  deleteItem,
  defaultErrorMessage = 'Gagal memuat data dari Supabase.',
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const rows = await fetchAll();

        if (rows.length === 0 && typeof seedInitial === 'function') {
          const seeded = await seedInitial();
          if (isMounted) setItems(seeded);
        } else if (isMounted) {
          setItems(rows);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.message || defaultErrorMessage);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [fetchAll, seedInitial, defaultErrorMessage]);

  const addItem = useCallback(
    async (payload) => {
      if (!createItem) return null;
      setSaving(true);
      try {
        const created = await createItem(payload);
        setItems((prev) => [created, ...prev]);
        return created;
      } finally {
        setSaving(false);
      }
    },
    [createItem]
  );

  const editItem = useCallback(
    async (id, patch) => {
      if (!updateItem) return null;
      setSaving(true);
      try {
        const updated = await updateItem(id, patch);
        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        return updated;
      } finally {
        setSaving(false);
      }
    },
    [updateItem]
  );

  const removeItem = useCallback(
    async (id) => {
      if (!deleteItem) return;
      setSaving(true);
      try {
        await deleteItem(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      } finally {
        setSaving(false);
      }
    },
    [deleteItem]
  );

  return {
    items,
    setItems,
    loading,
    saving,
    errorMsg,
    addItem,
    editItem,
    removeItem,
  };
}