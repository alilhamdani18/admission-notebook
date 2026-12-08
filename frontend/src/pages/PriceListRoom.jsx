import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
  BedDouble,
  Layers,
  Info,
} from 'lucide-react';
import {
  INITIAL_ROOM_PRICELIST,
  INITIAL_CASE_UPGRADES,
  GENERAL_UPGRADE_TERMS,
  ROOM_CUTOFF_TIME,
  getRoomPricelist,
  upsertRoomPricelist,
  seedRoomPricelist,
  getCaseUpgradeRates,
  upsertCaseUpgradeRate,
  deleteCaseUpgradeRate,
  seedCaseUpgradeRates,
} from '@backend/services/priceListRoomServices';

const UPGRADE_TIERS = ['I-VIP', 'II-I', 'II-VIP'];

const PACKAGE_KEYS = [
  { key: 'persalinanNormal', label: 'Persalinan Normal', defaultStay: '2 hari' },
  { key: 'bedahSesar', label: 'Bedah Cesar', defaultStay: '3 hari' },
  { key: 'kistaKet', label: 'Kista / KET', defaultStay: '3 hari' },
  { key: 'tumorRahim', label: 'Tumor Rahim', defaultStay: '3 hari' },
  { key: 'kuretase', label: 'Kuretase', defaultStay: 'ODC' },
];

const EMPTY_CASE_FORM = {
  id: null,
  caseName: '',
  'I-VIP': '',
  'II-I': '',
  'II-VIP': '',
};

function formatPriceText(rawValue) {
  const text = String(rawValue ?? '').trim();
  if (!text) return '-';

  return text.replace(/\d{4,}/g, (digits) =>
    new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0,
    }).format(Number(digits))
  );
}

const buildRoomForm = (room) => {
  const pkgForm = {};
  for (const { key, label, defaultStay } of PACKAGE_KEYS) {
    const existing = room.packages?.[key] ?? {};
    pkgForm[key] = {
      label: existing.label ?? label,
      stay: existing.stay ?? defaultStay,
      amount: existing.amount != null ? String(existing.amount) : '',
    };
  }

  return {
    nightlyRate: room.nightlyRate != null ? String(room.nightlyRate) : '',
    facilityNote: room.facilityNote ?? '',
    packages: pkgForm,
  };
};

export default function PriceListRoom() {
  const [rooms, setRooms] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 'upgrades' | 'pricelist'
  const [activeTab, setActiveTab] = useState('upgrades');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Tambah / Edit Kasus Kenaikan Kelas
  const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
  const [caseForm, setCaseForm] = useState(EMPTY_CASE_FORM);

  // Modal Edit Perkiraan Biaya Perawatan & Harga Kamar per Ruang
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomForm, setRoomForm] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadAll = async () => {
      try {
        setLoading(true);
        setErrorMsg('');

        let roomRows = await getRoomPricelist();
        if (roomRows.length === 0) {
          roomRows = await seedRoomPricelist(INITIAL_ROOM_PRICELIST);
        }

        let caseRows = await getCaseUpgradeRates();
        if (caseRows.length === 0) {
          caseRows = await seedCaseUpgradeRates(INITIAL_CASE_UPGRADES);
        }

        if (isMounted) {
          setRooms(roomRows);
          setCases(caseRows);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(
            err.message || 'Gagal memuat data kenaikan kelas & pricelist.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAll();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return cases;

    return cases.filter(
      (item) =>
        (item.caseName || '').toLowerCase().includes(q) ||
        UPGRADE_TIERS.some((tier) =>
          String(item.rates?.[tier] ?? '').toLowerCase().includes(q)
        )
    );
  }, [cases, searchQuery]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rooms;

    return rooms.filter(
      (r) =>
        (r.name || '').toLowerCase().includes(q) ||
        (r.code || '').toLowerCase().includes(q) ||
        String(r.nightlyRate || '').toLowerCase().includes(q) ||
        PACKAGE_KEYS.some((pkg) =>
          String(r.packages?.[pkg.key]?.amount ?? '')
            .toLowerCase()
            .includes(q)
        )
    );
  }, [rooms, searchQuery]);

  const staySummaryRow = useMemo(() => {
    const sourceRoom = rooms[0];
    return PACKAGE_KEYS.map(
      (pkg) => sourceRoom?.packages?.[pkg.key]?.stay || pkg.defaultStay
    );
  }, [rooms]);

  const handleOpenAddCase = () => {
    setCaseForm(EMPTY_CASE_FORM);
    setIsCaseModalOpen(true);
  };

  const handleOpenEditCase = (item) => {
    setCaseForm({
      id: item.id,
      caseName: item.caseName,
      'I-VIP': item.rates?.['I-VIP'] != null ? String(item.rates['I-VIP']) : '',
      'II-I': item.rates?.['II-I'] != null ? String(item.rates['II-I']) : '',
      'II-VIP': item.rates?.['II-VIP'] != null ? String(item.rates['II-VIP']) : '',
    });
    setIsCaseModalOpen(true);
  };

  const handleSaveCase = async (e) => {
    e.preventDefault();
    if (!caseForm.caseName.trim() || saving) return;

    try {
      setSaving(true);
      const saved = await upsertCaseUpgradeRate({
        id: caseForm.id ?? `case-${Date.now()}`,
        caseName: caseForm.caseName.trim().toUpperCase(),
        rates: {
          'I-VIP': formatPriceText(caseForm['I-VIP']) === '-' ? '' : formatPriceText(caseForm['I-VIP']),
          'II-I': formatPriceText(caseForm['II-I']) === '-' ? '' : formatPriceText(caseForm['II-I']),
          'II-VIP': formatPriceText(caseForm['II-VIP']) === '-' ? '' : formatPriceText(caseForm['II-VIP']),
        },
      });

      setCases((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
      });
      setIsCaseModalOpen(false);
    } catch (err) {
      alert(`Gagal menyimpan tarif kasus: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCase = async (item) => {
    if (saving) return;
    if (!window.confirm(`Hapus tarif kenaikan kelas untuk "${item.caseName}"?`)) {
      return;
    }

    try {
      setSaving(true);
      await deleteCaseUpgradeRate(item.id);
      setCases((prev) => prev.filter((c) => c.id !== item.id));
    } catch (err) {
      alert(`Gagal menghapus data: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEditRoom = (room) => {
    setEditingRoom(room);
    setRoomForm(buildRoomForm(room));
  };

  const handleCloseRoomModal = () => {
    setEditingRoom(null);
    setRoomForm(null);
  };

  const handlePackageFieldChange = (pkgKey, field, value) => {
    setRoomForm((prev) => ({
      ...prev,
      packages: {
        ...prev.packages,
        [pkgKey]: {
          ...prev.packages[pkgKey],
          [field]: value,
        },
      },
    }));
  };

  const handleSaveRoomDetails = async (e) => {
    e.preventDefault();
    if (!editingRoom || !roomForm || saving) return;

    const updatedPackages = {};
    for (const { key, label, defaultStay } of PACKAGE_KEYS) {
      const current = roomForm.packages[key] ?? {};
      const formattedAmount = formatPriceText(current.amount);
      updatedPackages[key] = {
        label: current.label?.trim() || label,
        stay: current.stay?.trim() || defaultStay,
        amount: formattedAmount === '-' ? '0' : formattedAmount,
      };
    }

    const formattedNightly = formatPriceText(roomForm.nightlyRate);

    try {
      setSaving(true);
      const updated = await upsertRoomPricelist({
        ...editingRoom,
        nightlyRate: formattedNightly === '-' ? '' : formattedNightly,
        facilityNote: String(roomForm.facilityNote ?? '').trim(),
        packages: updatedPackages,
      });

      setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      handleCloseRoomModal();
    } catch (err) {
      alert(`Gagal memperbarui data ruang & biaya: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-zinc-500">
        Memuat pricelist kenaikan kelas & perawatan dari Supabase...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {errorMsg}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
      {/* Header & Navigasi Tab */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
            Kenaikan Kelas & Perkiraan Biaya Perawatan
          </h1>
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Referensi tarif naik kelas per kasus (I-VIP, II-I, II-VIP), paket tindakan, dan harga kamar per malam.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          {activeTab === 'upgrades' && (
            <button
              type="button"
              onClick={handleOpenAddCase}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-900 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-orange-800 sm:text-sm"
            >
              <Plus size={15} />
              <span>Tambah Kasus</span>
            </button>
          )}
        </div>
      </div>

      {/* Bar Pencarian */}
      <div className="rounded-xl border border-orange-200/70 bg-white p-3.5 shadow-2xs sm:p-4">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'upgrades'
                ? 'Cari kasus/diagnosa atau tarif (misal: DHF, SC, 2.286.675)...'
                : 'Cari ruang/kelas atau harga/biaya (VVIP, VIP A, Rp 400.000)...'
            }
            className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-9 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: KENAIKAN KELAS PER KASUS */}
      {activeTab === 'upgrades' ? (
        filteredCases.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCases.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2 border-b border-zinc-200 bg-sky-50/70 px-3.5 py-2.5">
                  <h2 className="text-xs font-bold tracking-wide text-zinc-900 uppercase">
                    {item.caseName}
                  </h2>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditCase(item)}
                      title="Edit tarif kasus"
                      className="rounded p-1 text-zinc-500 hover:bg-white hover:text-orange-900"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCase(item)}
                      title="Hapus kasus"
                      className="rounded p-1 text-zinc-500 hover:bg-white hover:text-rose-700"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-600">
                      <th className="w-28 border-r border-zinc-200 px-3 py-2 text-left">
                        KLS.
                      </th>
                      <th className="px-3 py-2 text-right">TARIF NAIK KELAS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {UPGRADE_TIERS.map((tier) => (
                      <tr key={tier} className="hover:bg-orange-50/30">
                        <td className="border-r border-zinc-200 px-3 py-2 font-semibold text-zinc-800">
                          {tier}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-zinc-900">
                          {formatPriceText(item.rates?.[tier])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white px-4 py-12 text-center text-sm text-zinc-500">
            Tidak ada kasus kenaikan kelas yang cocok dengan pencarian.
          </div>
        )
      ) : (
        /* TAB 2: PERKIRAAN BIAYA PERAWATAN & HARGA KAMAR */
        <div className="space-y-6">
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
            <div className="border-b border-zinc-200 bg-orange-50/60 px-4 py-3">
              <h2 className="text-sm font-semibold text-zinc-900">
                Perkiraan Biaya Perawatan & Lama Rawat per Ruang
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 font-semibold text-zinc-800">
                    <th className="border-r border-zinc-200 px-3 py-2.5 text-left">
                      JENIS / RUANG
                    </th>
                    <th className="border-r border-zinc-200 px-3 py-2.5">
                      PERSALINAN NORMAL
                    </th>
                    <th className="border-r border-zinc-200 px-3 py-2.5">
                      BEDAH SESAR
                    </th>
                    <th className="border-r border-zinc-200 px-3 py-2.5">
                      KISTA / KET
                    </th>
                    <th className="border-r border-zinc-200 px-3 py-2.5">
                      TUMOR RAHIM
                    </th>
                    <th className="border-r border-zinc-200 px-3 py-2.5">
                      KURETASE
                    </th>
                    <th className="w-16 px-3 py-2.5 text-center">EDIT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {filteredRooms.map((room) => (
                    <tr key={room.id} className="hover:bg-orange-50/30">
                      <td className="border-r border-zinc-200 px-3 py-2.5 text-left font-semibold text-zinc-900">
                        {room.name}
                      </td>
                      <td className="border-r border-zinc-200 px-3 py-2.5">
                        {formatPriceText(room.packages?.persalinanNormal?.amount)}
                      </td>
                      <td className="border-r border-zinc-200 px-3 py-2.5">
                        {formatPriceText(room.packages?.bedahSesar?.amount)}
                      </td>
                      <td className="border-r border-zinc-200 px-3 py-2.5">
                        {formatPriceText(room.packages?.kistaKet?.amount)}
                      </td>
                      <td className="border-r border-zinc-200 px-3 py-2.5">
                        {formatPriceText(room.packages?.tumorRahim?.amount)}
                      </td>
                      <td className="border-r border-zinc-200 px-3 py-2.5">
                        {formatPriceText(room.packages?.kuretase?.amount)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleOpenEditRoom(room)}
                          title={`Edit paket & harga kamar ${room.name}`}
                          className="rounded p-1 text-zinc-500 hover:bg-orange-100 hover:text-orange-900"
                        >
                          <Pencil size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-amber-50/50 font-medium text-zinc-800">
                    <td className="border-r border-zinc-200 px-3 py-2.5 text-left font-semibold">
                      PERAWATAN
                    </td>
                    <td className="border-r border-zinc-200 px-3 py-2.5">
                      {staySummaryRow[0]}
                    </td>
                    <td className="border-r border-zinc-200 px-3 py-2.5">
                      {staySummaryRow[1]}
                    </td>
                    <td className="border-r border-zinc-200 px-3 py-2.5">
                      {staySummaryRow[2]}
                    </td>
                    <td className="border-r border-zinc-200 px-3 py-2.5">
                      {staySummaryRow[3]}
                    </td>
                    <td className="border-r border-zinc-200 px-3 py-2.5">
                      {staySummaryRow[4]}
                    </td>
                    <td className="px-3 py-2.5" />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Harga Kamar per Malam + Ketentuan Umum */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-orange-50/60 px-4 py-3">
                <h3 className="text-sm font-semibold text-zinc-900">
                  Harga Kamar per Malam
                </h3>
                <span className="text-xs text-zinc-500">
                  Pedoman pukul {ROOM_CUTOFF_TIME}
                </span>
              </div>

              <table className="w-full border-collapse text-sm">
                <tbody className="divide-y divide-zinc-100">
                  {filteredRooms.map((room) => (
                    <tr key={room.id} className="hover:bg-orange-50/30">
                      <td className="px-4 py-2.5 font-medium text-zinc-900">
                        {room.name}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-zinc-900">
                        {formatPriceText(room.nightlyRate)}
                      </td>
                      <td className="w-14 px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleOpenEditRoom(room)}
                          title="Ubah harga kamar"
                          className="rounded p-1 text-zinc-500 hover:bg-orange-100 hover:text-orange-900"
                        >
                          <Pencil size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-2.5">
                <Info size={16} className="text-orange-800" />
                <h3 className="text-sm font-semibold text-zinc-900">
                  Ketentuan Umum
                </h3>
              </div>

              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600">
                {GENERAL_UPGRADE_TERMS.map((term, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-semibold text-zinc-800">{i + 1}.</span>
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT KASUS KENAIKAN KELAS */}
      {isCaseModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs"
          onClick={() => setIsCaseModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold text-zinc-900">
                {caseForm.id
                  ? 'Edit Tarif Kenaikan Kelas'
                  : 'Tambah Kasus Kenaikan Kelas'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCaseModalOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCase} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Nama Kasus / Diagnosa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: DENGUE HEMMORAGE FEVER (DHF)"
                  value={caseForm.caseName}
                  onChange={(e) =>
                    setCaseForm({ ...caseForm, caseName: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm uppercase focus:border-orange-400 focus:outline-none"
                />
              </div>

              {UPGRADE_TIERS.map((tier) => (
                <div key={tier}>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Tarif Kenaikan Kelas {tier} (Bebas Teks + Angka)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Rp 2286675 atau 2.286.675"
                    value={caseForm[tier]}
                    onChange={(e) =>
                      setCaseForm({ ...caseForm, [tier]: e.target.value })
                    }
                    onBlur={(e) => {
                      const formatted = formatPriceText(e.target.value);
                      setCaseForm((prev) => ({
                        ...prev,
                        [tier]: formatted === '-' ? '' : formatted,
                      }));
                    }}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                  />
                </div>
              ))}

              <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCaseModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT PERKIRAAN BIAYA PERAWATAN & HARGA KAMAR */}
      {editingRoom && roomForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs"
          onClick={handleCloseRoomModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 px-5 py-3.5">
              <h2 className="text-base font-semibold text-zinc-900">
                Edit Paket & Kamar — {editingRoom.name}
              </h2>
              <button
                type="button"
                onClick={handleCloseRoomModal}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveRoomDetails}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Harga Kamar per Malam (Bebas Teks + Angka) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rp 1200000 / malam"
                  value={roomForm.nightlyRate}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, nightlyRate: e.target.value })
                  }
                  onBlur={(e) => {
                    const formatted = formatPriceText(e.target.value);
                    setRoomForm((prev) => ({
                      ...prev,
                      nightlyRate: formatted === '-' ? '' : formatted,
                    }));
                  }}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 border-t border-zinc-100 pt-3">
                <p className="text-xs font-semibold text-zinc-800">
                  Perkiraan Biaya Paket Tindakan & Lama Rawat
                </p>

                {PACKAGE_KEYS.map((pkg) => {
                  const currentPkg = roomForm.packages[pkg.key] ?? {};
                  return (
                    <div
                      key={pkg.key}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-zinc-100 bg-zinc-50/70 p-2.5 sm:grid-cols-12"
                    >
                      <div className="flex items-center text-xs font-medium text-zinc-800 sm:col-span-4">
                        {pkg.label}
                      </div>
                      <div className="sm:col-span-5">
                        <label className="mb-0.5 block text-[11px] text-zinc-500">
                          Biaya (Bebas Teks + Angka)
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: Rp 12000000"
                          value={currentPkg.amount ?? ''}
                          onChange={(e) =>
                            handlePackageFieldChange(
                              pkg.key,
                              'amount',
                              e.target.value
                            )
                          }
                          onBlur={(e) => {
                            const formatted = formatPriceText(e.target.value);
                            handlePackageFieldChange(
                              pkg.key,
                              'amount',
                              formatted === '-' ? '' : formatted
                            );
                          }}
                          className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="mb-0.5 block text-[11px] text-zinc-500">
                          Perawatan
                        </label>
                        <input
                          type="text"
                          placeholder="2 hari / ODC"
                          value={currentPkg.stay ?? ''}
                          onChange={(e) =>
                            handlePackageFieldChange(
                              pkg.key,
                              'stay',
                              e.target.value
                            )
                          }
                          className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  onClick={handleCloseRoomModal}
                  disabled={saving}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}