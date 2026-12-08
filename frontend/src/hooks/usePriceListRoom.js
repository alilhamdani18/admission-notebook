import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  INITIAL_ROOM_PRICELIST,
  INITIAL_CASE_UPGRADES,
  getRoomPricelist,
  upsertRoomPricelist,
  seedRoomPricelist,
  getCaseUpgradeRates,
  upsertCaseUpgradeRate,
  deleteCaseUpgradeRate,
  seedCaseUpgradeRates,
} from '@backend/services/priceListRoomServices';
import {
  UPGRADE_TIERS,
  PACKAGE_KEYS,
  formatPriceText,
  normalizePriceInput,
} from '../utils/formatPrice';

export function usePriceListRoom() {
  const [rooms, setRooms] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activeTab, setActiveTab] = useState('upgrades'); // 'upgrades' | 'pricelist'
  const [searchQuery, setSearchQuery] = useState('');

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

  const saveCase = useCallback(async (caseForm) => {
    setSaving(true);
    try {
      const saved = await upsertCaseUpgradeRate({
        id: caseForm.id ?? `case-${Date.now()}`,
        caseName: caseForm.caseName.trim().toUpperCase(),
        rates: {
          'I-VIP': normalizePriceInput(caseForm['I-VIP']),
          'II-I': normalizePriceInput(caseForm['II-I']),
          'II-VIP': normalizePriceInput(caseForm['II-VIP']),
        },
      });

      setCases((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved];
      });
      return saved;
    } finally {
      setSaving(false);
    }
  }, []);

  const deleteCase = useCallback(async (caseId) => {
    setSaving(true);
    try {
      await deleteCaseUpgradeRate(caseId);
      setCases((prev) => prev.filter((c) => c.id !== caseId));
    } finally {
      setSaving(false);
    }
  }, []);

  const saveRoomDetails = useCallback(async (editingRoom, roomForm) => {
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

    setSaving(true);
    try {
      const updated = await upsertRoomPricelist({
        ...editingRoom,
        nightlyRate: normalizePriceInput(roomForm.nightlyRate),
        facilityNote: String(roomForm.facilityNote ?? '').trim(),
        packages: updatedPackages,
      });

      setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      return updated;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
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
  };
}