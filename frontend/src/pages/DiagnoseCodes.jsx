import { useState, useCallback } from 'react';
import { useIcdCodes } from '../hooks/useIcdCodes';
import AsyncPageState from '../components/ui/AsyncPageState';
import PageHeader from '../components/ui/PageHeader';
import SearchInput from '../components/ui/SearchInput';
import IcdCodeList from '../components/icdCode/IcdCodeList';
import IcdFormModal from '../components/icdCode/IcdFormModal';

export default function DiagnoseCode() {
  const {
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
  } = useIcdCodes();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const handleOpenAddModal = useCallback(() => {
    setEditingItem(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingItem(null);
  }, []);

  const handleSaveModal = useCallback(
    async (formData, currentEditingItem) => {
      try {
        await saveIcdItem(formData, currentEditingItem);
        handleCloseModal();
      } catch (err) {
        alert(`Gagal menyimpan data ICD-10: ${err.message}`);
      }
    },
    [saveIcdItem, handleCloseModal]
  );

  return (
    <AsyncPageState
      loading={loading}
      errorMsg={errorMsg}
      loadingText="Memuat data kode ICD-10 dari Supabase..."
    >
      <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
        <PageHeader
          title="Kode Diagnosa ICD-10"
          subtitle="Referensi kode diagnosis rawat inap, IGD, dan catatan admisi dari database."
          primaryActionLabel="Tambah Kode"
          onPrimaryAction={handleOpenAddModal}
        />

        <div className="rounded-xl border border-orange-200/70 bg-white p-3 shadow-2xs sm:p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Cari kode ICD-10, nama diagnosa, atau deskripsi..."
              ariaLabel="Cari kode ICD-10"
            />

            <span className="text-xs text-zinc-500 sm:shrink-0">
              Menampilkan{' '}
              <span className="font-semibold text-zinc-800">
                {filteredCodes.length}
              </span>{' '}
              dari {icdList.length} kode
            </span>
          </div>
        </div>

        <IcdCodeList
          items={filteredCodes}
          searchQuery={searchQuery}
          copiedCode={copiedCode}
          onCopyCode={handleCopyCode}
          onEditItem={handleOpenEditModal}
          onResetSearch={() => setSearchQuery('')}
        />

        <IcdFormModal
          key={editingItem ? `edit-${editingItem.id}` : 'new'}
          isOpen={isModalOpen}
          editingItem={editingItem}
          saving={saving}
          onClose={handleCloseModal}
          onSubmit={handleSaveModal}
        />
      </div>
    </AsyncPageState>
  );
}