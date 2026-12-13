import { useState, useCallback } from 'react';
import { BedDouble, Layers } from 'lucide-react';
import {
  GENERAL_UPGRADE_TERMS,
  ROOM_CUTOFF_TIME,
} from '@backend/services/priceListRoomServices';
import { usePriceListRoom } from '../hooks/usePriceListRoom';
import AsyncPageState from '../components/ui/AsyncPageState';
import PageHeader from '../components/ui/PageHeader';
import SearchInput from '../components/ui/SearchInput';
import CaseUpgradeGrid from '../components/priceList/CaseUpgradeGrid';
import RoomPricelistView from '../components/priceList/RoomPriceListView';
import CaseFormModal from '../components/priceList/CaseFormModal';
import RoomFormModal from '../components/priceList/RoomFormModal';

export default function PriceListRoom() {
  const {
    loading,
    saving,
    errorMsg,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    filteredCases,
    filteredRooms,
    staySummaryRow,
    saveCase,
    deleteCase,
    saveRoomDetails,
  } = usePriceListRoom();

  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);

  const handleOpenAddCase = useCallback(() => {
    setEditingCase(null);
    setIsCaseModalOpen(true);
  }, []);

  const handleOpenEditCase = useCallback((item) => {
    setEditingCase(item);
    setIsCaseModalOpen(true);
  }, []);

  const handleCloseCaseModal = useCallback(() => {
    setIsCaseModalOpen(false);
    setEditingCase(null);
  }, []);

  const handleSaveCaseModal = useCallback(
    async (caseForm) => {
      try {
        await saveCase(caseForm);
        handleCloseCaseModal();
      } catch (err) {
        alert(`Gagal menyimpan tarif kasus: ${err.message}`);
      }
    },
    [saveCase, handleCloseCaseModal]
  );

  const handleDeleteCase = useCallback(
    async (item) => {
      if (saving) return;
      if (
        !window.confirm(`Hapus tarif kenaikan kelas untuk "${item.caseName}"?`)
      ) {
        return;
      }

      try {
        await deleteCase(item.id);
      } catch (err) {
        alert(`Gagal menghapus data: ${err.message}`);
      }
    },
    [deleteCase, saving]
  );

  const handleSaveRoomModal = useCallback(
    async (room, roomForm) => {
      try {
        await saveRoomDetails(room, roomForm);
        setEditingRoom(null);
      } catch (err) {
        alert(`Gagal memperbarui data ruang & biaya: ${err.message}`);
      }
    },
    [saveRoomDetails]
  );

  const tabSwitcher = (
    <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 shadow-2xs">
      <button
        type="button"
        onClick={() => setActiveTab('upgrades')}
        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
          activeTab === 'upgrades'
            ? 'bg-orange-900 text-white'
            : 'text-zinc-600 hover:text-zinc-900'
        }`}
      >
        <Layers size={13} />
        <span>Kenaikan Kelas per Kasus</span>
      </button>
      <button
        type="button"
        onClick={() => setActiveTab('pricelist')}
        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
          activeTab === 'pricelist'
            ? 'bg-orange-900 text-white'
            : 'text-zinc-600 hover:text-zinc-900'
        }`}
      >
        <BedDouble size={13} />
        <span>Perkiraan Biaya & Kamar</span>
      </button>
    </div>
  );

  return (
    <AsyncPageState
      loading={loading}
      errorMsg={errorMsg}
      loadingText="Memuat pricelist kenaikan kelas & perawatan dari Supabase..."
    >
      <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
        <PageHeader
          title="Kenaikan Kelas & Perkiraan Biaya Perawatan"
          subtitle="Referensi tarif naik kelas per kasus (I-VIP, II-I, II-VIP), paket tindakan, dan harga kamar per malam."
          primaryActionLabel={
            activeTab === 'upgrades' ? 'Tambah Kasus' : undefined
          }
          onPrimaryAction={
            activeTab === 'upgrades' ? handleOpenAddCase : undefined
          }
          actions={tabSwitcher}
        />

        <div className="rounded-xl border border-orange-200/70 bg-white p-3.5 shadow-2xs sm:p-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            ariaLabel="Cari data tarif atau ruang"
            placeholder={
              activeTab === 'upgrades'
                ? 'Cari kasus/diagnosa atau tarif (misal: DHF, SC, 2.286.675)...'
                : 'Cari ruang/kelas atau harga/biaya (VVIP, VIP A, Rp 400.000)...'
            }
          />
        </div>

        {activeTab === 'upgrades' ? (
          <CaseUpgradeGrid
            cases={filteredCases}
            hasSearch={Boolean(searchQuery.trim())}
            onEditCase={handleOpenEditCase}
            onDeleteCase={handleDeleteCase}
            onResetSearch={() => setSearchQuery('')}
          />
        ) : (
          <RoomPricelistView
            rooms={filteredRooms}
            staySummaryRow={staySummaryRow}
            cutoffTime={ROOM_CUTOFF_TIME}
            terms={GENERAL_UPGRADE_TERMS}
            onEditRoom={setEditingRoom}
          />
        )}

        <CaseFormModal
          key={editingCase ? `case-edit-${editingCase.id}` : 'case-new'}
          isOpen={isCaseModalOpen}
          editingCase={editingCase}
          saving={saving}
          onClose={handleCloseCaseModal}
          onSubmit={handleSaveCaseModal}
        />

        <RoomFormModal
          key={editingRoom ? `room-edit-${editingRoom.id}` : 'room-closed'}
          room={editingRoom}
          saving={saving}
          onClose={() => setEditingRoom(null)}
          onSubmit={handleSaveRoomModal}
        />
      </div>
    </AsyncPageState>
  );
}