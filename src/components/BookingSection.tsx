import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  IdCard,
  Maximize2,
  RefreshCw,
  Share2,
  ShieldAlert,
  Trash2,
  Upload,
  ZoomIn,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase';
import {
  BlockId,
  blockIdToLetter,
  buildBookingWhatsappMessage,
  buildUnitInquiryMessage,
  buildWhatsappUrl,
  computeAvailabilityStats,
  generateAllUnits,
  generateBookingCode,
  PaymentScheme,
  ROI_DATA,
  sanitizeWhatsapp,
  SITEPLAN_DATA,
  UNIT_BLOCKS,
  validateAttachmentFile,
  validateBookingForm,
} from '../data/harmoniaData';
import { WhatsAppIcon } from './Icons';

const LOCAL_BOOKINGS_KEY = 'harmonia_local_bookings_v1';
const GUEST_ID_KEY = 'harmonia_guest_client_id_v1';

interface UploadedPreview {
  file: File;
  name: string;
  sizeLabel: string;
  previewUrl: string;
}

interface UnitReservationRecord {
  unitCode: string;
  blockId: BlockId;
  status: 'booked' | 'confirmed';
  bookedByUid: string;
  bookingId: string;
}

interface BookingRecord {
  id: string;
  bookingCode: string;
  userId: string;
  unitCode: string;
  blockId: BlockId;
  blockName: string;
  fullName: string;
  whatsapp: string;
  email: string;
  paymentScheme: PaymentScheme;
  notes?: string;
  transferProofName: string;
  ktpPhotoName: string;
  transferProofPreviewUrl?: string;
  ktpPhotoPreviewUrl?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  investmentValueLabel: string;
  source: 'cloud' | 'local';
}

function getOrCreateGuestId(): string {
  try {
    const existing = localStorage.getItem(GUEST_ID_KEY);
    if (
      existing &&
      /^guest_[a-zA-Z0-9_\-]+$/.test(existing) &&
      existing.length >= 8 &&
      existing.length <= 64
    ) {
      return existing;
    }
  } catch {
    // ignore storage read error
  }
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const guestId = `guest_${suffix}`;
  try {
    localStorage.setItem(GUEST_ID_KEY, guestId);
  } catch {
    // ignore storage write error
  }
  return guestId;
}

function triggerExternalLink(url: string) {
  try {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    // ignore popup block
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BookingSection({
  selectedBlock,
  onSelectBlock,
  onOpenLightbox,
}: {
  selectedBlock: BlockId;
  onSelectBlock: (block: BlockId) => void;
  onOpenLightbox: (src: string, title: string, caption?: string) => void;
}) {
  const allUnits = useMemo(() => generateAllUnits(), []);
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [syncMode, setSyncMode] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const [reservations, setReservations] = useState<Record<string, UnitReservationRecord>>({});
  const [cloudBookings, setCloudBookings] = useState<BookingRecord[]>([]);
  const [localBookings, setLocalBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_BOOKINGS_KEY);
      return saved ? (JSON.parse(saved) as BookingRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedUnit, setSelectedUnit] = useState<string>('A1');
  const [fullName, setFullName] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [paymentScheme, setPaymentScheme] = useState<PaymentScheme>('cicilan_syariah');
  const [notes, setNotes] = useState<string>('');
  const [transferProof, setTransferProof] = useState<UploadedPreview | null>(null);
  const [ktpPhoto, setKtpPhoto] = useState<UploadedPreview | null>(null);
  const transferInputRef = useRef<HTMLInputElement | null>(null);
  const ktpInputRef = useRef<HTMLInputElement | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formAlert, setFormAlert] = useState<string | null>(null);
  const [availabilityCheckMsg, setAvailabilityCheckMsg] = useState<{
    unitCode: string;
    available: boolean;
    text: string;
  } | null>(null);
  const [isCheckingUnit, setIsCheckingUnit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<BookingRecord | null>(null);
  const [lastFiles, setLastFiles] = useState<{ transferFile: File; ktpFile: File } | null>(null);
  const [shareHint, setShareHint] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const isAdmin = !!(
    currentUser?.emailVerified && currentUser?.email === 'el.property76@gmail.com'
  );

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        setFullName((prev) => prev || user.displayName || '');
        setEmail((prev) => prev || user.email || '');
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) {
        setSyncMode((prev) => (prev === 'live' || ok ? 'live' : 'offline'));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(localBookings));
    } catch {
      // ignore storage quota errors
    }
  }, [localBookings]);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'unit_reservations'),
      (snap) => {
        const next: Record<string, UnitReservationRecord> = {};
        snap.forEach((d) => {
          next[d.id] = d.data() as UnitReservationRecord;
        });
        setReservations(next);
        setSyncMode('live');
      },
      (err) => {
        console.warn('Unit reservations listener warning:', err.message);
        setSyncMode('offline');
      },
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser || !currentUser.emailVerified) {
      setCloudBookings([]);
      return;
    }
    const colRef = collection(db, 'bookings');
    const q = isAdmin ? query(colRef) : query(colRef, where('userId', '==', currentUser.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: BookingRecord[] = [];
        snap.forEach((d) => {
          const data = d.data();
          rows.push({
            id: d.id,
            bookingCode: data.bookingCode,
            userId: data.userId,
            unitCode: data.unitCode,
            blockId: data.blockId,
            blockName: data.blockName,
            fullName: data.fullName,
            whatsapp: data.whatsapp,
            email: data.email,
            paymentScheme: data.paymentScheme,
            notes: data.notes,
            transferProofName: data.transferProofName || 'bukti-transfer.jpg',
            ktpPhotoName: data.ktpPhotoName || 'ktp-pemohon.jpg',
            status: data.status,
            investmentValueLabel: data.investmentValueLabel,
            source: 'cloud',
          });
        });
        setCloudBookings(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      },
    );
    return () => unsub();
  }, [authReady, currentUser, isAdmin]);

  const bookedCodesSet = useMemo(() => {
    const set = new Set(Object.keys(reservations));
    for (const item of localBookings) {
      if (item.status !== 'cancelled' && item.source === 'local') {
        set.add(item.unitCode);
      }
    }
    return set;
  }, [reservations, localBookings]);

  const stats = useMemo(
    () => computeAvailabilityStats(allUnits, bookedCodesSet),
    [allUnits, bookedCodesSet],
  );

  useEffect(() => {
    const blockUnits = allUnits.filter((u) => u.blockId === selectedBlock);
    if (blockUnits.length > 0 && !blockUnits.some((u) => u.unitCode === selectedUnit)) {
      const firstAvailable = blockUnits.find((u) => !bookedCodesSet.has(u.unitCode));
      setSelectedUnit((firstAvailable || blockUnits[0]).unitCode);
      setAvailabilityCheckMsg(null);
    }
  }, [selectedBlock, allUnits, selectedUnit, bookedCodesSet]);

  const blockUnits = useMemo(
    () => allUnits.filter((u) => u.blockId === selectedBlock),
    [allUnits, selectedBlock],
  );

  const getUnitStatus = useCallback(
    (unitCode: string): 'available' | 'booked' | 'confirmed' => {
      const cloudRes = reservations[unitCode];
      if (cloudRes) return cloudRes.status;
      const localRes = localBookings.find(
        (b) => b.unitCode === unitCode && b.status !== 'cancelled',
      );
      if (localRes) {
        return localRes.status === 'confirmed' ? 'confirmed' : 'booked';
      }
      return 'available';
    },
    [reservations, localBookings],
  );

  const currentBlockDetail =
    UNIT_BLOCKS.find((b) => b.id === selectedBlock) || UNIT_BLOCKS[0];
  const currentRoi = ROI_DATA[blockIdToLetter(selectedBlock)];
  const currentUnitStatus = getUnitStatus(selectedUnit);

  const mergedBookings = useMemo(() => {
    const combined = [...cloudBookings];
    for (const item of localBookings) {
      if (!combined.some((c) => c.bookingCode === item.bookingCode)) {
        combined.push(item);
      }
    }
    return combined;
  }, [cloudBookings, localBookings]);

  async function handleCheckUnitAvailability(unitCode: string) {
    setIsCheckingUnit(true);
    setFormAlert(null);
    try {
      if (localBookings.some((b) => b.unitCode === unitCode && b.status !== 'cancelled')) {
        setAvailabilityCheckMsg({
          unitCode,
          available: false,
          text: `Unit ${unitCode} sudah tercatat terbooking pada sesi ini.`,
        });
        return;
      }
      const snap = await getDoc(doc(db, 'unit_reservations', unitCode));
      if (snap.exists()) {
        const resData = snap.data() as UnitReservationRecord;
        setReservations((prev) => ({ ...prev, [unitCode]: resData }));
        setAvailabilityCheckMsg({
          unitCode,
          available: false,
          text: `Unit ${unitCode} sudah terbooking di database Tahap 2.`,
        });
      } else {
        setSyncMode('live');
        setAvailabilityCheckMsg({
          unitCode,
          available: true,
          text: `Terverifikasi di database: Unit ${unitCode} tersedia untuk dibooking.`,
        });
      }
    } catch {
      const isAvail = getUnitStatus(unitCode) === 'available';
      setAvailabilityCheckMsg({
        unitCode,
        available: isAvail,
        text: isAvail
          ? `Unit ${unitCode} berstatus tersedia berdasarkan sinkronisasi terakhir.`
          : `Unit ${unitCode} sudah terbooking.`,
      });
    } finally {
      setIsCheckingUnit(false);
    }
  }

  function handleFileChange(kind: 'transfer' | 'ktp', file: File | null) {
    const label = kind === 'transfer' ? 'Foto Bukti Transfer' : 'Foto KTP';
    const errorKey = kind === 'transfer' ? 'transferProofName' : 'ktpPhotoName';

    if (!file) {
      if (kind === 'transfer') setTransferProof(null);
      else setKtpPhoto(null);
      return;
    }

    const error = validateAttachmentFile(
      { name: file.name, type: file.type, size: file.size },
      label,
    );
    if (error) {
      setFieldErrors((prev) => ({ ...prev, [errorKey]: error }));
      return;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[errorKey];
      return next;
    });

    const previewUrl = URL.createObjectURL(file);
    const previewObj: UploadedPreview = {
      file,
      name: file.name.trim(),
      sizeLabel: formatFileSize(file.size),
      previewUrl,
    };

    if (kind === 'transfer') setTransferProof(previewObj);
    else setKtpPhoto(previewObj);
  }

  function handleRemoveFile(kind: 'transfer' | 'ktp') {
    if (kind === 'transfer') {
      setTransferProof(null);
      if (transferInputRef.current) transferInputRef.current.value = '';
    } else {
      setKtpPhoto(null);
      if (ktpInputRef.current) ktpInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormAlert(null);
    setShareHint(null);

    if (currentUnitStatus !== 'available') {
      setFormAlert(
        `Unit ${selectedUnit} sudah terbooking. Silakan pilih unit lain yang masih tersedia.`,
      );
      return;
    }

    const transferName = transferProof?.name || '';
    const ktpName = ktpPhoto?.name || '';

    const validation = validateBookingForm({
      unitCode: selectedUnit,
      blockId: selectedBlock,
      fullName,
      whatsapp,
      email,
      paymentScheme,
      notes,
      transferProofName: transferName,
      ktpPhotoName: ktpName,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const bookingCode = generateBookingCode(selectedUnit);
    const cleanPhone = sanitizeWhatsapp(whatsapp.trim());
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanNotes = notes.trim();
    const transferObj = transferProof!;
    const ktpObj = ktpPhoto!;
    const actorUid =
      currentUser && currentUser.emailVerified ? currentUser.uid : getOrCreateGuestId();

    const waUrl = buildWhatsappUrl(
      buildBookingWhatsappMessage({
        bookingCode,
        unitCode: selectedUnit,
        blockName: currentBlockDetail.title,
        investmentValueLabel: currentRoi.nilaiInvestasiLabel,
        fullName: cleanName,
        whatsapp: cleanPhone,
        email: cleanEmail,
        paymentScheme,
        transferProofName: transferObj.name,
        ktpPhotoName: ktpObj.name,
        notes: cleanNotes,
      }),
    );

    try {
      try {
        const existingSnap = await getDoc(doc(db, 'unit_reservations', selectedUnit));
        if (existingSnap.exists()) {
          const resData = existingSnap.data() as UnitReservationRecord;
          setReservations((prev) => ({ ...prev, [selectedUnit]: resData }));
          setFormAlert(
            `Maaf, Unit ${selectedUnit} baru saja dibooking di database Tahap 2. Silakan pilih unit lain yang masih tersedia.`,
          );
          return;
        }
      } catch {
        // continue to batch write
      }

      const bookingRef = doc(collection(db, 'bookings'));
      const reservationRef = doc(db, 'unit_reservations', selectedUnit);
      const batch = writeBatch(db);

      batch.set(bookingRef, {
        bookingCode,
        userId: actorUid,
        unitCode: selectedUnit,
        blockId: selectedBlock,
        blockName: currentBlockDetail.title,
        fullName: cleanName,
        whatsapp: cleanPhone,
        email: cleanEmail,
        paymentScheme,
        notes: cleanNotes,
        transferProofName: transferObj.name,
        ktpPhotoName: ktpObj.name,
        status: 'pending',
        investmentValueLabel: currentRoi.nilaiInvestasiLabel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(reservationRef, {
        unitCode: selectedUnit,
        blockId: selectedBlock,
        status: 'booked',
        bookedByUid: actorUid,
        bookingId: bookingRef.id,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `bookings/${bookingRef.id}`);
      }

      setReservations((prev) => ({
        ...prev,
        [selectedUnit]: {
          unitCode: selectedUnit,
          blockId: selectedBlock,
          status: 'booked',
          bookedByUid: actorUid,
          bookingId: bookingRef.id,
        },
      }));
      setSyncMode('live');

      const newRecord: BookingRecord = {
        id: bookingRef.id,
        bookingCode,
        userId: actorUid,
        unitCode: selectedUnit,
        blockId: selectedBlock,
        blockName: currentBlockDetail.title,
        fullName: cleanName,
        whatsapp: cleanPhone,
        email: cleanEmail,
        paymentScheme,
        notes: cleanNotes,
        transferProofName: transferObj.name,
        ktpPhotoName: ktpObj.name,
        transferProofPreviewUrl: transferObj.previewUrl,
        ktpPhotoPreviewUrl: ktpObj.previewUrl,
        status: 'pending',
        investmentValueLabel: currentRoi.nilaiInvestasiLabel,
        source: 'cloud',
      };

      setLocalBookings((prev) => [newRecord, ...prev]);
      setLastSubmitted(newRecord);
      setLastFiles({ transferFile: transferObj.file, ktpFile: ktpObj.file });
      setNotes('');
      setTransferProof(null);
      setKtpPhoto(null);
      if (transferInputRef.current) transferInputRef.current.value = '';
      if (ktpInputRef.current) ktpInputRef.current.value = '';
      setAvailabilityCheckMsg(null);
      triggerExternalLink(waUrl);
    } catch (err) {
      setFormAlert(
        err instanceof Error
          ? 'Gagal menyimpan booking ke database. Silakan coba lagi atau periksa koneksi Anda.'
          : 'Terjadi kesalahan saat memproses booking.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleBookingAction(booking: BookingRecord, action: 'confirm' | 'cancel') {
    if (booking.source === 'local') {
      setLocalBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? { ...item, status: action === 'confirm' ? 'confirmed' : 'cancelled' }
            : item,
        ),
      );
      return;
    }

    if (currentUser) {
      try {
        const bookingRef = doc(db, 'bookings', booking.id);
        const resRef = doc(db, 'unit_reservations', booking.unitCode);
        const batch = writeBatch(db);
        if (action === 'confirm') {
          batch.update(bookingRef, { status: 'confirmed', updatedAt: serverTimestamp() });
          batch.update(resRef, { status: 'confirmed', updatedAt: serverTimestamp() });
        } else {
          batch.update(bookingRef, { status: 'cancelled', updatedAt: serverTimestamp() });
          batch.delete(resRef);
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
      }
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard error
    }
  }

  async function handleShareFiles(waText: string) {
    if (!lastFiles) return;
    setShareHint(null);
    const files = [lastFiles.transferFile, lastFiles.ktpFile];
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files })
    ) {
      try {
        await navigator.share({
          title: `Booking Unit ${lastSubmitted?.unitCode ?? ''} Harmonia Jatinangor`,
          text: waText,
          files,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    setShareHint(
      'Browser ini belum mendukung lampiran file otomatis. Klik tombol "Kirim ke WhatsApp" lalu lampirkan 2 foto secara manual di chat WhatsApp.',
    );
  }

  const activeStep = lastSubmitted ? 3 : currentUnitStatus === 'available' ? 2 : 1;

  return (
    <section
      id="booking"
      className="py-12 lg:py-20 bg-[#FAFAFA] dark:bg-[#0B1120] scroll-mt-16 transition-colors duration-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                {SITEPLAN_DATA.title}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-[15px] leading-relaxed">
                {SITEPLAN_DATA.description}
              </p>
              <div className="h-[3px] w-20 bg-[#F2BA36]" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenLightbox(
                  SITEPLAN_DATA.image,
                  SITEPLAN_DATA.title,
                  'Siteplan Lengkap Blok A–H (Total 107 Unit)',
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-white dark:bg-[#131D31] border border-slate-300 dark:border-slate-700 text-[#1C2A44] dark:text-slate-100 text-xs sm:text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 self-start cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Perbesar Siteplan</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenLightbox(
                SITEPLAN_DATA.image,
                SITEPLAN_DATA.title,
                'Siteplan Lengkap Blok A–H (Total 107 Unit)',
              )
            }
            className="block w-full bg-white border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden cursor-pointer"
          >
            <img
              src={SITEPLAN_DATA.image}
              alt="Siteplan Harmonia Student House Jatinangor"
              width={1240}
              height={695}
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[540px] object-contain bg-white"
            />
          </button>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#1C2A44] dark:text-white">Pilihan Unit</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {SITEPLAN_DATA.unitLegend.map((item) => (
                <div
                  key={item.name}
                  className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3"
                >
                  <div
                    className="w-11 h-11 rounded-full flex flex-col items-center justify-center text-white shrink-0 font-bold leading-none"
                    style={{ backgroundColor: item.color }}
                  >
                    <span className="text-sm font-mono tabular-nums text-[#1C2A44]">
                      {item.count}
                    </span>
                    <span className="text-[9px] text-[#1C2A44]/90">UNIT</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C2A44] dark:text-slate-100 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs italic text-slate-600 dark:text-slate-300 truncate">
                      {item.type}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.spec}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-[#1C2A44] dark:text-white tracking-tight">
                  Cek Ketersediaan &amp; Booking Unit Online
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <span className="font-mono tabular-nums">
                    {stats.totalAvailable}/{stats.totalUnits} Unit Tahap 2 Tersedia
                  </span>
                </span>
                {stats.totalBooked > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-[11px] font-semibold text-red-700 dark:text-red-300">
                    <span
                      className="w-2 h-2 rounded-xs bg-red-600 inline-block"
                      aria-hidden="true"
                    />
                    <span className="font-mono tabular-nums">
                      {stats.totalBooked} Unit Sudah Dibooking
                    </span>
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                Cek ketersediaan unit tahap 2 secara langsung dari database, pilih kode unit
                siteplan, lalu lengkapi formulir pemesanan syariah.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Status sinkronisasi database:{' '}
                <strong className="text-[#1C2A44] dark:text-slate-200">
                  {syncMode === 'live'
                    ? 'Terhubung Real-Time (Firestore Tahap 2)'
                    : syncMode === 'connecting'
                      ? 'Menghubungkan ke Database...'
                      : 'Mode Penyimpanan Lokal Aktif'}
                </strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start md:items-end gap-2 self-start md:self-center">
              <a
                href={buildWhatsappUrl(
                  'Assalamualaikum Tim Harmonia Student House Jatinangor, saya ingin konsultasi Booking Unit Tahap 2.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Hubungi WhatsApp"
                title="Hubungi via WhatsApp"
                className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-xs">
            {[
              { step: 1, title: '1. Pilih Blok & Unit' },
              { step: 2, title: '2. Isi Data Pemesanan' },
              { step: 3, title: '3. Konfirmasi & Referensi' },
            ].map((item) => {
              const reached = activeStep >= item.step;
              return (
                <div
                  key={item.step}
                  className={`px-3 py-2.5 rounded-lg border text-center sm:text-left font-semibold transition-colors ${
                    reached
                      ? 'bg-[#1C2A44] dark:bg-[#1E3254] text-white border-[#1C2A44] dark:border-[#F2BA36]/50'
                      : 'bg-[#FAFAFA] dark:bg-[#162138] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span
                    className={reached ? 'text-[#F2BA36]' : 'text-slate-400 dark:text-slate-500'}
                  >
                    ●{' '}
                  </span>
                  {item.title}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div id="unit-picker" className="lg:col-span-6 space-y-5 min-w-0 scroll-mt-20">
              <div className="space-y-2 min-w-0">
                <p className="text-sm font-bold text-[#1C2A44] dark:text-white">
                  1. Pilih Blok &amp; Kode Unit Siteplan
                </p>
                <div className="flex items-center gap-2 overflow-x-auto pb-1.5 w-full max-w-full min-w-0 sm:flex-wrap">
                  {UNIT_BLOCKS.map((block) => {
                    const blockStats = stats.byBlock[block.id];
                    const isSelected = selectedBlock === block.id;
                    return (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => onSelectBlock(block.id)}
                        className={`px-3 py-2 min-h-[42px] text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] border-[#1C2A44] dark:border-[#F2BA36]'
                            : 'bg-[#FAFAFA] dark:bg-[#162138] text-[#1C2A44] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <span>{block.tabLabel}</span>
                        <span
                          className={`font-mono tabular-nums text-[11px] ${
                            isSelected
                              ? 'text-[#F2BA36] dark:text-[#1C2A44]/80'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          ({blockStats.available}/{blockStats.total})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-600 inline-block" />
                  Tersedia
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#F2BA36] inline-block" />
                  Dipilih
                </span>
                <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-medium">
                  <span className="w-3 h-3 rounded-xs bg-red-600 border border-red-700 inline-block" />
                  Sudah Dibooking / Terkonfirmasi
                </span>
              </div>

              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 gap-2">
                  <span className="font-semibold text-[#1C2A44] dark:text-white truncate">
                    {currentBlockDetail.title}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    <strong className="text-[#1C2A44] dark:text-slate-100">
                      {stats.byBlock[selectedBlock].available}
                    </strong>{' '}
                    Tersedia ·{' '}
                    <strong className="text-red-700 dark:text-red-400">
                      {stats.byBlock[selectedBlock].booked}
                    </strong>{' '}
                    Dibooking
                  </span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 max-h-[260px] overflow-y-auto pr-1">
                  {blockUnits.map((unit) => {
                    const status = getUnitStatus(unit.unitCode);
                    const isSelected = selectedUnit === unit.unitCode;
                    const isBooked = status !== 'available';
                    return (
                      <button
                        key={unit.unitCode}
                        type="button"
                        disabled={isBooked}
                        title={
                          isBooked
                            ? `Unit ${unit.unitCode} sudah dibooking`
                            : `Pilih Unit ${unit.unitCode}`
                        }
                        onClick={() => {
                          setSelectedUnit(unit.unitCode);
                          setAvailabilityCheckMsg(null);
                        }}
                        aria-label={`Unit ${unit.unitCode} ${isBooked ? 'sudah terbooking' : 'tersedia'}`}
                        className={`min-h-[44px] px-2 py-2 rounded-lg text-xs font-mono font-semibold tabular-nums border transition-colors ${
                          isBooked
                            ? 'bg-red-600 text-white border-red-700 cursor-not-allowed'
                            : isSelected
                              ? 'bg-[#F2BA36] text-[#1C2A44] border-[#D9A024] ring-2 ring-[#1C2A44]/20 dark:ring-[#F2BA36]/40 cursor-pointer'
                              : 'bg-white dark:bg-[#0F172A] text-[#1C2A44] dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#1C2A44] dark:hover:border-[#F2BA36] cursor-pointer'
                        }`}
                      >
                        {unit.unitCode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#1C2A44] dark:bg-[#182640] dark:border dark:border-slate-700 text-white rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <p className="text-white/70">Unit Dipilih</p>
                    <p
                      className={`text-base font-bold font-mono tabular-nums mt-0.5 flex flex-wrap items-center gap-1.5 ${
                        currentUnitStatus === 'available' ? 'text-[#F2BA36]' : 'text-red-400'
                      }`}
                    >
                      <span>{selectedUnit}</span>
                      {currentUnitStatus !== 'available' && (
                        <span className="text-[10px] font-sans font-semibold px-1.5 py-0.5 rounded bg-red-600 text-white">
                          Dibooking
                        </span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/70">Nilai Investasi</p>
                    <p className="text-sm font-bold font-mono tabular-nums mt-0.5">
                      {currentRoi.nilaiInvestasiLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/70">LT / LB</p>
                    <p className="text-sm font-semibold font-mono tabular-nums mt-0.5">
                      {currentBlockDetail.luasTanah} / {currentBlockDetail.luasBangunan}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/70">Estimasi ROI Total</p>
                    <p className="text-sm font-bold font-mono tabular-nums text-[#F2BA36] mt-0.5">
                      {currentRoi.roiTotalLabel}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/15 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isCheckingUnit}
                      onClick={() => void handleCheckUnitAvailability(selectedUnit)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/20 cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-[#F2BA36] ${
                          isCheckingUnit ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {isCheckingUnit
                          ? 'Memeriksa Database...'
                          : `Cek Ketersediaan Unit ${selectedUnit}`}
                      </span>
                    </button>

                    <a
                      href={buildWhatsappUrl(
                        buildUnitInquiryMessage({
                          unitCode: selectedUnit,
                          blockName: currentBlockDetail.title,
                          investmentValueLabel: currentRoi.nilaiInvestasiLabel,
                          lt: currentBlockDetail.luasTanah,
                          lb: currentBlockDetail.luasBangunan,
                        }),
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Tanya Unit {selectedUnit} via WhatsApp</span>
                    </a>
                  </div>

                  <a
                    href="#booking-form"
                    className="lg:hidden inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-lg bg-[#F2BA36] text-[#1C2A44] text-xs font-bold"
                  >
                    Lanjut Isi Form Booking ↓
                  </a>
                </div>

                {availabilityCheckMsg && availabilityCheckMsg.unitCode === selectedUnit && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      availabilityCheckMsg.available
                        ? 'bg-emerald-950/50 border-emerald-400/40 text-emerald-100'
                        : 'bg-red-950/50 border-red-400/40 text-red-100'
                    }`}
                  >
                    {availabilityCheckMsg.text}
                  </p>
                )}
              </div>
            </div>

            <div id="booking-form" className="lg:col-span-6 min-w-0 scroll-mt-20">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#1C2A44] dark:text-white">
                    2. Data Pemesanan Unit ({selectedUnit})
                  </p>
                  <a
                    href="#unit-picker"
                    className="lg:hidden text-xs font-semibold text-[#1C2A44] dark:text-[#F2BA36] underline"
                  >
                    Ganti Unit
                  </a>
                </div>

                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700/80 rounded-lg px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-[#1C2A44] dark:text-white">
                      {currentBlockDetail.title}
                    </strong>{' '}
                    · {currentBlockDetail.subtitle}
                  </span>
                  <span className="font-mono font-bold text-[#1C2A44] dark:text-[#F2BA36]">
                    Net Profit {currentRoi.netProfitBulanLabel}/bln
                  </span>
                </div>

                {formAlert && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs sm:text-sm flex items-start gap-2"
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formAlert}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-fullname"
                    className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="booking-fullname"
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 rounded-lg text-[#1C2A44] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-[#1C2A44] dark:focus:outline-[#F2BA36]"
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-whatsapp"
                      className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="booking-whatsapp"
                      type="tel"
                      required
                      maxLength={20}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 rounded-lg text-[#1C2A44] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono focus:outline-2 focus:outline-[#1C2A44] dark:focus:outline-[#F2BA36]"
                    />
                    {fieldErrors.whatsapp && (
                      <p className="text-xs text-red-600 dark:text-red-400">
                        {fieldErrors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-email"
                      className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                    >
                      Alamat Email *
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 rounded-lg text-[#1C2A44] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-[#1C2A44] dark:focus:outline-[#F2BA36]"
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-scheme"
                    className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                  >
                    Pilihan Pembayaran (Sesuai Prinsip Syariah) *
                  </label>
                  <select
                    id="booking-scheme"
                    value={paymentScheme}
                    onChange={(e) => setPaymentScheme(e.target.value as PaymentScheme)}
                    className="w-full max-w-full min-w-0 px-3.5 py-2.5 min-h-[44px] text-sm bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 rounded-lg text-[#1C2A44] dark:text-slate-100 focus:outline-2 focus:outline-[#1C2A44] dark:focus:outline-[#F2BA36]"
                  >
                    <option value="cash_keras">Cash Keras</option>
                    <option value="cicilan_syariah">
                      Cicilan Syariah (Tanpa Riba, Tanpa KPR Bank, Tanpa Gharar)
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                  >
                    Catatan / Permintaan Jadwal Survei (Opsional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Mohon info jadwal survei lokasi akhir pekan."
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 rounded-lg text-[#1C2A44] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-[#1C2A44] dark:focus:outline-[#F2BA36]"
                  />
                  {fieldErrors.notes && (
                    <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.notes}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#1C2A44] dark:text-white">
                      Lampiran Foto Wajib untuk Booking &amp; Kirim WhatsApp *
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Format JPG, PNG, atau WEBP (maks. 10 MB per foto).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
                      <label
                        htmlFor="booking-transfer-proof"
                        className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                      >
                        Foto Bukti Transfer *
                      </label>
                      <input
                        ref={transferInputRef}
                        id="booking-transfer-proof"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/*"
                        onChange={(e) =>
                          handleFileChange('transfer', e.target.files?.[0] || null)
                        }
                        className="sr-only"
                      />
                      {transferProof ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                transferProof.previewUrl,
                                `Foto Bukti Transfer · Unit ${selectedUnit}`,
                                transferProof.name,
                              )
                            }
                            className="relative w-full h-28 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 block cursor-pointer group"
                          >
                            <img
                              src={transferProof.previewUrl}
                              alt="Preview Foto Bukti Transfer"
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1C2A44]/85 text-white text-[10px] font-semibold">
                              <ZoomIn className="w-3 h-3" />
                              Perbesar
                            </span>
                          </button>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="truncate font-medium text-[#1C2A44] dark:text-slate-200">
                              {transferProof.name} ({transferProof.sizeLabel})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile('transfer')}
                              aria-label="Hapus Foto Bukti Transfer"
                              className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          htmlFor="booking-transfer-proof"
                          className="flex flex-col items-center justify-center gap-1.5 min-h-[104px] px-3 py-4 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#1C2A44] dark:hover:border-[#F2BA36] bg-[#FAFAFA] dark:bg-[#131D31] text-center cursor-pointer transition-colors"
                        >
                          <Upload
                            className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36]"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-[#1C2A44] dark:text-slate-100">
                            Unggah Foto Bukti Transfer
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Klik / pilih dari galeri
                          </span>
                        </label>
                      )}
                      {fieldErrors.transferProofName && (
                        <p className="text-xs text-red-600 dark:text-red-400">
                          {fieldErrors.transferProofName}
                        </p>
                      )}
                    </div>

                    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
                      <label
                        htmlFor="booking-ktp-photo"
                        className="block text-xs font-semibold text-[#1C2A44] dark:text-slate-200"
                      >
                        Foto KTP Pemohon *
                      </label>
                      <input
                        ref={ktpInputRef}
                        id="booking-ktp-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/*"
                        onChange={(e) => handleFileChange('ktp', e.target.files?.[0] || null)}
                        className="sr-only"
                      />
                      {ktpPhoto ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                ktpPhoto.previewUrl,
                                `Foto KTP · Unit ${selectedUnit}`,
                                ktpPhoto.name,
                              )
                            }
                            className="relative w-full h-28 rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 block cursor-pointer group"
                          >
                            <img
                              src={ktpPhoto.previewUrl}
                              alt="Preview Foto KTP"
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1C2A44]/85 text-white text-[10px] font-semibold">
                              <ZoomIn className="w-3 h-3" />
                              Perbesar
                            </span>
                          </button>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="truncate font-medium text-[#1C2A44] dark:text-slate-200">
                              {ktpPhoto.name} ({ktpPhoto.sizeLabel})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile('ktp')}
                              aria-label="Hapus Foto KTP"
                              className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          htmlFor="booking-ktp-photo"
                          className="flex flex-col items-center justify-center gap-1.5 min-h-[104px] px-3 py-4 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#1C2A44] dark:hover:border-[#F2BA36] bg-[#FAFAFA] dark:bg-[#131D31] text-center cursor-pointer transition-colors"
                        >
                          <IdCard
                            className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36]"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-[#1C2A44] dark:text-slate-100">
                            Unggah Foto KTP
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Klik / pilih dari galeri
                          </span>
                        </label>
                      )}
                      {fieldErrors.ktpPhotoName && (
                        <p className="text-xs text-red-600 dark:text-red-400">
                          {fieldErrors.ktpPhotoName}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || currentUnitStatus !== 'available'}
                  className="w-full py-3.5 px-5 min-h-[48px] bg-[#1C2A44] hover:bg-[#142035] dark:bg-[#F2BA36] dark:hover:bg-[#e5ad27] disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400 text-white dark:text-[#1C2A44] text-sm font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {isSubmitting
                    ? 'Menyimpan Booking & Mengirim ke WhatsApp...'
                    : `Booking Unit ${selectedUnit} & Kirim ke WhatsApp`}
                </button>
              </form>
            </div>
          </div>

          {lastSubmitted &&
            (() => {
              const waMessage = buildBookingWhatsappMessage({
                bookingCode: lastSubmitted.bookingCode,
                unitCode: lastSubmitted.unitCode,
                blockName: lastSubmitted.blockName,
                investmentValueLabel: lastSubmitted.investmentValueLabel,
                fullName: lastSubmitted.fullName,
                whatsapp: lastSubmitted.whatsapp,
                email: lastSubmitted.email,
                paymentScheme: lastSubmitted.paymentScheme,
                transferProofName: lastSubmitted.transferProofName,
                ktpPhotoName: lastSubmitted.ktpPhotoName,
                notes: lastSubmitted.notes,
              });
              const waUrl = buildWhatsappUrl(waMessage);
              return (
                <div
                  role="status"
                  className="bg-[#1C2A44] dark:bg-[#182640] dark:border dark:border-slate-700 text-white rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#F2BA36] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold">
                          Booking Unit {lastSubmitted.unitCode} Tersimpan &amp; Terkirim ke
                          WhatsApp
                        </h3>
                        <p className="text-xs sm:text-sm text-white/85">
                          Kode Referensi:{' '}
                          <strong className="font-mono text-[#F2BA36]">
                            {lastSubmitted.bookingCode}
                          </strong>{' '}
                          · {lastSubmitted.blockName} ({lastSubmitted.investmentValueLabel})
                        </p>
                        <p className="text-xs text-white/75">
                          Atas nama {lastSubmitted.fullName} ·{' '}
                          {lastSubmitted.paymentScheme === 'cash_keras'
                            ? 'Cash Keras'
                            : 'Cicilan Syariah'}{' '}
                          · Status:{' '}
                          <strong className="text-[#F2BA36]">
                            Tersimpan Otomatis di Database (Unit Berwarna Merah)
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(lastSubmitted.bookingCode)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="w-4 h-4 text-[#F2BA36]" />
                            <span>Kode Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Salin Kode</span>
                          </>
                        )}
                      </button>

                      {lastFiles && (
                        <button
                          type="button"
                          onClick={() => void handleShareFiles(waMessage)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <Share2 className="w-4 h-4 text-[#F2BA36]" />
                          <span>Bagikan Foto Lampiran</span>
                        </button>
                      )}

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-lg transition-colors"
                      >
                        <WhatsAppIcon className="w-4 h-4 shrink-0" />
                        <span>Kirim ke WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-white/15">
                    <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                      <div className="bg-white/10 border border-white/15 rounded-lg p-2.5 space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#F2BA36]">
                          Foto Bukti Transfer
                        </p>
                        {lastSubmitted.transferProofPreviewUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                lastSubmitted.transferProofPreviewUrl!,
                                `Bukti Transfer · ${lastSubmitted.bookingCode}`,
                                lastSubmitted.transferProofName,
                              )
                            }
                            className="w-full h-24 rounded overflow-hidden bg-white block cursor-pointer"
                          >
                            <img
                              src={lastSubmitted.transferProofPreviewUrl}
                              alt="Foto Bukti Transfer Terlampir"
                              className="w-full h-full object-contain"
                            />
                          </button>
                        )}
                        <p className="text-[11px] text-white/80 truncate">
                          {lastSubmitted.transferProofName}
                        </p>
                      </div>

                      <div className="bg-white/10 border border-white/15 rounded-lg p-2.5 space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#F2BA36]">
                          Foto KTP Pemohon
                        </p>
                        {lastSubmitted.ktpPhotoPreviewUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                lastSubmitted.ktpPhotoPreviewUrl!,
                                `Foto KTP · ${lastSubmitted.bookingCode}`,
                                lastSubmitted.ktpPhotoName,
                              )
                            }
                            className="w-full h-24 rounded overflow-hidden bg-white block cursor-pointer"
                          >
                            <img
                              src={lastSubmitted.ktpPhotoPreviewUrl}
                              alt="Foto KTP Terlampir"
                              className="w-full h-full object-contain"
                            />
                          </button>
                        )}
                        <p className="text-[11px] text-white/80 truncate">
                          {lastSubmitted.ktpPhotoName}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-7 flex flex-col justify-between gap-2 text-xs text-white/85">
                      <p>
                        Rincian booking beserta nama file lampiran (
                        <strong className="text-white">{lastSubmitted.transferProofName}</strong> &amp;{' '}
                        <strong className="text-white">{lastSubmitted.ktpPhotoName}</strong>) telah
                        disiapkan ke WhatsApp{' '}
                        <strong className="text-[#F2BA36]">0815-3333-2611</strong>.
                      </p>
                      <p className="text-white/75">
                        Silakan lampirkan kedua foto di atas saat chat WhatsApp terbuka (atau klik{' '}
                        <strong>Bagikan Foto Lampiran</strong> pada perangkat yang mendukung).
                      </p>
                      {shareHint && (
                        <p className="px-3 py-2 rounded bg-white/10 border border-white/15 text-[#F2BA36]">
                          {shareHint}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList
                  className="w-5 h-5 text-[#1C2A44] dark:text-[#F2BA36]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[#1C2A44] dark:text-white">
                  {isAdmin ? 'Daftar Semua Booking Unit (Admin)' : 'Data Booking Unit'}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {mergedBookings.length} Data
                </span>
              </div>
            </div>

            {mergedBookings.length === 0 ? (
              <div className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Belum ada unit yang dibooking pada sesi ini. Pilih unit di atas untuk memulai
                pemesanan online.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mergedBookings.map((item) => {
                  const waUrl = buildWhatsappUrl(
                    buildBookingWhatsappMessage({
                      bookingCode: item.bookingCode,
                      unitCode: item.unitCode,
                      blockName: item.blockName,
                      investmentValueLabel: item.investmentValueLabel,
                      fullName: item.fullName,
                      whatsapp: item.whatsapp,
                      email: item.email,
                      paymentScheme: item.paymentScheme,
                      transferProofName: item.transferProofName || 'bukti-transfer.jpg',
                      ktpPhotoName: item.ktpPhotoName || 'ktp-pemohon.jpg',
                      notes: item.notes,
                    }),
                  );

                  return (
                    <div
                      key={item.id}
                      className="bg-[#FAFAFA] dark:bg-[#162138] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-[#1C2A44] dark:text-white">
                            Unit {item.unitCode} · {item.bookingCode}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                              item.status === 'cancelled'
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                            }`}
                          >
                            {item.status === 'confirmed'
                              ? 'Terkonfirmasi'
                              : item.status === 'cancelled'
                                ? 'Dibatalkan'
                                : 'Sudah Dibooking'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {item.blockName}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          {item.fullName} · {item.whatsapp} ·{' '}
                          {item.paymentScheme === 'cash_keras' ? 'Cash Keras' : 'Cicilan Syariah'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          Bukti Transfer: {item.transferProofName || '-'} · KTP:{' '}
                          {item.ktpPhotoName || '-'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-md"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>Kirim WhatsApp</span>
                        </a>

                        {item.status === 'pending' && isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleBookingAction(item, 'confirm')}
                            className="px-3 py-1.5 min-h-[36px] bg-[#1C2A44] dark:bg-[#F2BA36] text-white dark:text-[#1C2A44] text-xs font-semibold rounded-md cursor-pointer"
                          >
                            Konfirmasi Unit
                          </button>
                        )}

                        {item.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => void handleBookingAction(item, 'cancel')}
                            className="px-3 py-1.5 min-h-[36px] bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Batalkan Booking
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
