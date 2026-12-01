// src/components/SAS/GridLjkOverlay.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Eye, EyeOff, RotateCcw, Sliders, AlertCircle, CheckCircle2, 
  Lock, Unlock, Move, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Maximize2, Minimize2, Save, Target, Sparkles, Check
} from 'lucide-react';

// Preset Standar Cetakan LJK A4 SMP Negeri 2 Singaraja (3 Kolom)
const DEFAULT_PRESET_3COL = {
  width: 89.8,
  height: 55.2,
  top: 18.4,
  left: 5.1,
  columnGap: 8,
  opacity: 40
};

export default function GridLjkOverlay({ 
  jawabanPG, 
  handlePGChange, 
  ljkImageUrl,
  gridDimensions,
  setGridDimensions,
  columnGap,
  setColumnGap,
  opacity,
  setOpacity,
  kunciPG = {},
  koreksiTerdeteksi = [],
  showEvaluasi = false,
  aiTabelKoordinat = null
}) {
    // --- STATE KONTROL FREE MOVE & KALIBRASI ---
    const [localGap, setLocalGap] = useState(columnGap || 8);
    const [localOpacity, setLocalOpacity] = useState(opacity || 40);
    const [hideGrid, setHideGrid] = useState(false);
    const [isLocked, setIsLocked] = useState(false); // 🔒 Kunci posisi agar tidak tergeser saat klik jawaban
    const [showNudgePad, setShowNudgePad] = useState(false); // Panel fine-tuning panah geser
    const [presetSavedToast, setPresetSavedToast] = useState(false);

    const containerRef = useRef(null);
    const isResizing = useRef(false);
    const isDragging = useRef(false);
    const startPos = useRef({ x: 0, y: 0, w: 0, h: 0, t: 0, l: 0 });

    // Sinkronisasi state bayangan jika sewaktu-waktu ada reset dari luar
    useEffect(() => {
        setLocalGap(columnGap);
    }, [columnGap]);

    useEffect(() => {
        setLocalOpacity(opacity);
    }, [opacity]);

    // --- 1. MEMUAT PRESET POSISI TERAKHIR DARI LOCALSTORAGE ---
    useEffect(() => {
        const saved = localStorage.getItem('ljk_grid_dimensions_3col_v2');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setGridDimensions({
                    width: parsed.width ?? DEFAULT_PRESET_3COL.width,
                    height: parsed.height ?? DEFAULT_PRESET_3COL.height,
                    top: parsed.top ?? DEFAULT_PRESET_3COL.top,
                    left: parsed.left ?? DEFAULT_PRESET_3COL.left
                });
                if (parsed.columnGap !== undefined) setColumnGap(parsed.columnGap);
                if (parsed.opacity !== undefined) setOpacity(parsed.opacity);
            } catch (e) {
                console.error("Gagal memuat preset posisi grid 3-kolom", e);
            }
        } else {
            // Gunakan preset baku terkalibrasi kertas A4 Spendaraja
            setGridDimensions(DEFAULT_PRESET_3COL);
            setColumnGap(DEFAULT_PRESET_3COL.columnGap);
            setOpacity(DEFAULT_PRESET_3COL.opacity);
        }
    }, [setGridDimensions, setColumnGap, setOpacity]);

    const savePresetToStorage = useCallback((dims, gap = localGap, opac = localOpacity) => {
        const bundle = { ...dims, columnGap: gap, opacity: opac };
        localStorage.setItem('ljk_grid_dimensions_3col_v2', JSON.stringify(bundle));
        setPresetSavedToast(true);
        setTimeout(() => setPresetSavedToast(false), 2000);
    }, [localGap, localOpacity]);

    // --- 2. LOGIKA DRAG & RESIZE (MOUSE + TOUCH MOBILE/TABLET) ---
    const handleStart = (clientX, clientY, action) => {
        if (isLocked) return;
        if (!containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        startPos.current = {
            x: clientX,
            y: clientY,
            w: (gridDimensions.width / 100) * containerRect.width,
            h: (gridDimensions.height / 100) * containerRect.height,
            t: (gridDimensions.top / 100) * containerRect.height,
            l: (gridDimensions.left / 100) * containerRect.width,
        };

        if (action === 'resize') isResizing.current = true;
        if (action === 'drag') isDragging.current = true;
    };

    const handleMove = (clientX, clientY) => {
        if (!isResizing.current && !isDragging.current) return;
        if (!containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const deltaX = clientX - startPos.current.x;
        const deltaY = clientY - startPos.current.y;

        let newDims = { ...gridDimensions };

        if (isResizing.current) {
            const newWidthPx = Math.max(150, startPos.current.w + deltaX);
            const newHeightPx = Math.max(200, startPos.current.h + deltaY);
            newDims.width = Math.min(100, Math.max(10, (newWidthPx / containerRect.width) * 100));
            newDims.height = Math.min(100, Math.max(10, (newHeightPx / containerRect.height) * 100));
        }

        if (isDragging.current) {
            const newLeftPx = startPos.current.l + deltaX;
            const newTopPx = startPos.current.t + deltaY;
            newDims.left = Math.min(100, Math.max(0, (newLeftPx / containerRect.width) * 100));
            newDims.top = Math.min(100, Math.max(0, (newTopPx / containerRect.height) * 100));
        }

        setGridDimensions(newDims);
    };

    const handleEnd = () => {
        if (isResizing.current || isDragging.current) {
            isResizing.current = false;
            isDragging.current = false;
            savePresetToStorage(gridDimensions);
        }
    };

    // Listener Mouse Global
    useEffect(() => {
        const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
        const onMouseUp = () => handleEnd();

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [gridDimensions, savePresetToStorage]);

    // Listener Touch Global (Support HP/iPad)
    useEffect(() => {
        const onTouchMove = (e) => {
            if (e.touches && e.touches.length > 0) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        };
        const onTouchEnd = () => handleEnd();

        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onTouchEnd);
        return () => {
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
        };
    }, [gridDimensions, savePresetToStorage]);

    // --- 3. FITUR NUDGE (FINE-TUNING PANAH GESER & SKALA HALUS) ---
    const handleNudge = (direction, delta = 0.3) => {
        if (isLocked) return;
        const newDims = { ...gridDimensions };
        if (direction === 'up') newDims.top = Math.max(0, newDims.top - delta);
        if (direction === 'down') newDims.top = Math.min(100, newDims.top + delta);
        if (direction === 'left') newDims.left = Math.max(0, newDims.left - delta);
        if (direction === 'right') newDims.left = Math.min(100, newDims.left + delta);
        if (direction === 'width_plus') newDims.width = Math.min(100, newDims.width + delta);
        if (direction === 'width_minus') newDims.width = Math.max(10, newDims.width - delta);
        if (direction === 'height_plus') newDims.height = Math.min(100, newDims.height + delta);
        if (direction === 'height_minus') newDims.height = Math.max(10, newDims.height - delta);

        setGridDimensions(newDims);
        savePresetToStorage(newDims);
    };

    // Terapkan deteksi koordinat dari AI jika ada
    const applyAiCoordinates = () => {
        if (!aiTabelKoordinat) return;
        const newDims = {
            width: Number(aiTabelKoordinat.width) || DEFAULT_PRESET_3COL.width,
            height: Number(aiTabelKoordinat.height) || DEFAULT_PRESET_3COL.height,
            top: Number(aiTabelKoordinat.top) || DEFAULT_PRESET_3COL.top,
            left: Number(aiTabelKoordinat.left) || DEFAULT_PRESET_3COL.left
        };
        setGridDimensions(newDims);
        savePresetToStorage(newDims);
    };

    // --- 4. LOGIKA KLIK JAWABAN ---
    const handleCellClick = (no, opt) => {
        if (jawabanPG[no] === opt) {
            handlePGChange(no, 'Null');
        } else {
            handlePGChange(no, opt);
        }
    };

    // Map koreksi terdeteksi untuk lookup cepat O(1)
    const koreksiMap = React.useMemo(() => {
        const map = {};
        if (Array.isArray(koreksiTerdeteksi)) {
            koreksiTerdeteksi.forEach(k => {
                if (k.nomor) map[k.nomor.toString()] = k;
            });
        }
        return map;
    }, [koreksiTerdeteksi]);

    const renderRowExcel = (no) => {
        const noStr = no.toString();
        const hasCorrection = koreksiMap[noStr];
        const studentAns = jawabanPG[noStr];
        const keyAns = kunciPG[noStr];

        return (
            <div key={no} className={`flex-1 grid grid-cols-5 border-b border-slate-300 last:border-b-0 items-stretch min-h-0 ${hasCorrection ? 'bg-amber-100/50' : ''}`}>
                <div 
                    className="flex items-center justify-center bg-slate-100/70 font-black text-[9px] text-slate-600 border-r border-slate-300 select-none relative group/tip"
                    title={hasCorrection ? `Koreksi: ${hasCorrection.catatan || 'Ada pembatalan tanda'}` : `Soal No. ${no}`}
                >
                    {no}
                    {hasCorrection && (
                        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                    )}
                </div>
                {["A", "B", "C", "D"].map((opt) => {
                    const isSelected = studentAns === opt;
                    const isKey = keyAns === opt;

                    let btnStyle = 'bg-transparent hover:bg-amber-100/30';
                    if (isSelected) {
                        if (showEvaluasi && keyAns) {
                            btnStyle = isKey 
                                ? 'bg-emerald-500/40 border-2 border-emerald-500 shadow-sm' 
                                : 'bg-rose-500/40 border-2 border-rose-500 shadow-sm';
                        } else {
                            btnStyle = 'bg-amber-500/40 border-2 border-amber-500/90 shadow-sm';
                        }
                    } else if (showEvaluasi && isKey) {
                        btnStyle = 'bg-emerald-400/20 border-2 border-dashed border-emerald-500/80';
                    }

                    return (
                        <button
                            key={opt}
                            type="button"
                            onClick={() => handleCellClick(noStr, opt)}
                            title={`No. ${noStr} Opsi ${opt}${isSelected ? ' (Dipilih)' : ''}`}
                            className={`flex items-center justify-center border-r border-slate-300 last:border-r-0 transition-colors select-none ${btnStyle}`}
                        >
                            {/* Font A B C D ditiadakan agar tidak menumpuk dengan cetakan kertas & coretan pena siswa */}
                        </button>
                    );
                })}
            </div>
        );
    };

    // Baris spacer kosong untuk nomor 51 di kolom ke-3 agar seimbang 17 baris
    const renderSpacerRow = () => (
        <div key="spacer-51" className="flex-1 grid grid-cols-5 border-b border-slate-200 last:border-b-0 items-stretch min-h-0 bg-slate-50/30 opacity-40">
            <div className="flex items-center justify-center bg-slate-100/30 font-bold text-[9px] text-slate-300 border-r border-slate-200">
                -
            </div>
            {["", "", "", ""].map((_, idx) => (
                <div key={idx} className="border-r border-slate-200 last:border-r-0" />
            ))}
        </div>
    );

    return (
        <div className="space-y-3">
            {/* 🛠️ KALIBRATOR & TOOLBAR PRESET */}
            <div className="bg-slate-900 text-slate-200 p-3 sm:p-3.5 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xl">
                
                {/* Judul & Status Kunci */}
                <div className="flex items-center gap-2">
                    <Sliders className="text-amber-400 shrink-0" size={16} />
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-black uppercase tracking-wider text-white">
                                Posisi Grid LJK
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsLocked(!isLocked)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black transition-all ${
                                    isLocked 
                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                }`}
                                title={isLocked ? 'Klik untuk Membuka Kunci (Bisa Digeser)' : 'Klik untuk Mengunci (Anti-Geser Saat Koreksi)'}
                            >
                                {isLocked ? <Lock size={10} /> : <Unlock size={10} />}
                                {isLocked ? 'Terkunci (Anti-Geser)' : 'Bebas Geser (Free Move)'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Kontrol Cepat: Jarak Kolom & Transparansi */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold">
                    {/* Slider Jarak Kolom */}
                    <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
                        <span className="text-[10px] text-slate-400">Jarak Kolom:</span>
                        <input
                            type="range" min="0" max="40" step="1"
                            value={localGap}
                            onChange={(e) => setLocalGap(Number(e.target.value))}
                            onMouseUp={() => {
                                setColumnGap(localGap);
                                savePresetToStorage(gridDimensions, localGap, localOpacity);
                            }}
                            onTouchEnd={() => {
                                setColumnGap(localGap);
                                savePresetToStorage(gridDimensions, localGap, localOpacity);
                            }}
                            className="w-14 accent-amber-500 cursor-pointer h-1 rounded"
                        />
                        <span className="font-mono text-[10px] text-amber-400">{localGap}px</span>
                    </div>

                    {/* Slider Transparansi */}
                    <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700">
                        <span className="text-[10px] text-slate-400">Transparansi:</span>
                        <input
                            type="range" min="15" max="85" step="1"
                            value={localOpacity}
                            onChange={(e) => setLocalOpacity(Number(e.target.value))}
                            onMouseUp={() => {
                                setOpacity(localOpacity);
                                savePresetToStorage(gridDimensions, localGap, localOpacity);
                            }}
                            onTouchEnd={() => {
                                setOpacity(localOpacity);
                                savePresetToStorage(gridDimensions, localGap, localOpacity);
                            }}
                            className="w-14 accent-amber-500 cursor-pointer h-1 rounded"
                        />
                    </div>

                    {/* Toggle Nudge Pad (Panah Halus) */}
                    <button
                        type="button"
                        onClick={() => setShowNudgePad(!showNudgePad)}
                        className={`p-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors ${
                            showNudgePad ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                        title="Buka Tombol Geser Halus (Nudge)"
                    >
                        <Move size={12} /> Fine-Tune
                    </button>

                    {/* Tombol Auto-Fit AI (Jika ada data koordinat AI) */}
                    {aiTabelKoordinat && (
                        <button
                            type="button"
                            onClick={applyAiCoordinates}
                            className="p-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg flex items-center gap-1 text-[10px] font-black"
                            title="Terapkan deteksi koordinat otomatis AI"
                        >
                            <Target size={12} className="text-amber-400" /> Pas-kan AI
                        </button>
                    )}

                    {/* Tombol Sembunyikan Grid */}
                    <button
                        type="button"
                        onClick={() => setHideGrid(!hideGrid)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                            hideGrid ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                        title={hideGrid ? 'Tampilkan Grid' : 'Sembunyikan Grid'}
                    >
                        {hideGrid ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>

                    {/* Tombol Reset A4 */}
                    <button
                        type="button"
                        onClick={() => {
                            setGridDimensions(DEFAULT_PRESET_3COL);
                            setColumnGap(DEFAULT_PRESET_3COL.columnGap);
                            setOpacity(DEFAULT_PRESET_3COL.opacity);
                            setHideGrid(false);
                            savePresetToStorage(DEFAULT_PRESET_3COL, DEFAULT_PRESET_3COL.columnGap, DEFAULT_PRESET_3COL.opacity);
                        }}
                        className="p-1.5 bg-slate-800 text-slate-400 border border-slate-700 rounded-lg hover:text-white flex items-center gap-1 text-[10px] uppercase font-black"
                        title="Kembalikan ke ukuran standar kertas A4 Spendaraja"
                    >
                        <RotateCcw size={12} /> Reset A4
                    </button>
                </div>
            </div>

            {/* PANEL FINE-TUNING NUDGE PAD (PANAH GESER & SKALA MILIMETER) */}
            {showNudgePad && !isLocked && (
                <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-3 text-xs animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Geser Halus (0.3%):
                        </span>
                        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
                            <button
                                type="button"
                                onClick={() => handleNudge('left')}
                                className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                                title="Geser Kiri"
                            >
                                <ChevronLeft size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNudge('up')}
                                className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                                title="Geser Atas"
                            >
                                <ChevronUp size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNudge('down')}
                                className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                                title="Geser Bawah"
                            >
                                <ChevronDown size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNudge('right')}
                                className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                                title="Geser Kanan"
                            >
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Skala Ukuran (0.4%):
                        </span>
                        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1.5">
                            <button
                                type="button"
                                onClick={() => handleNudge('width_minus')}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold"
                            >
                                L -
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNudge('width_plus')}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold"
                            >
                                L +
                            </button>
                            <span className="text-slate-600">|</span>
                            <button
                                type="button"
                                onClick={() => handleNudge('height_minus')}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold"
                            >
                                T -
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNudge('height_plus')}
                                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold"
                            >
                                T +
                            </button>
                        </div>
                    </div>

                    {/* Toast status simpan */}
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-slate-400">
                            X: {gridDimensions.left.toFixed(1)}% • Y: {gridDimensions.top.toFixed(1)}% • W: {gridDimensions.width.toFixed(1)}%
                        </span>
                        {presetSavedToast && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold animate-in fade-in">
                                <Check size={11} /> Tersimpan
                            </span>
                        )}
                    </div>
                </div>
            )}

            {/* 📦 DOUBLE-LAYER BOX (ASPECT RATIO A4 ~ 1:1.414) */}
            <div
                ref={containerRef}
                className="relative w-full aspect-[1/1.414] max-w-2xl mx-auto border-2 border-slate-300 bg-slate-200 rounded-2xl overflow-hidden shadow-inner select-none"
            >
                {ljkImageUrl ? (
                    <img
                        src={ljkImageUrl}
                        alt="Kertas LJK Fisik"
                        className="w-full h-full object-fill absolute inset-0 pointer-events-none"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 font-bold p-6 text-center text-xs">
                        <span className="text-slate-500 font-black mb-1">[ Belum Ada Gambar Kertas LJK ]</span>
                        <span>Ambil foto melalui tombol "Kamera LJK" atau upload gambar scan CamScanner</span>
                    </div>
                )}

                {!hideGrid && (
                    <div
                        className={`absolute flex flex-col ${
                            isLocked 
                                ? 'border border-amber-500/60 shadow-lg' 
                                : 'border-2 border-dashed border-amber-500 shadow-2xl group'
                        }`}
                        style={{
                            width: `${gridDimensions.width}%`,
                            height: `${gridDimensions.height}%`,
                            top: `${gridDimensions.top}%`,
                            left: `${gridDimensions.left}%`,
                            backgroundColor: `rgba(255, 255, 255, ${localOpacity / 100})`,
                            gap: `${localGap}px`,
                            padding: localGap > 0 ? '1px' : '0px'
                        }}
                    >
                        {/* PEGANGAN DRAG ATAS (HANYA MUNCUL JIKA TIDAK DIKUNCI) */}
                        {!isLocked && (
                            <div
                                onMouseDown={(e) => handleStart(e.clientX, e.clientY, 'drag')}
                                onTouchStart={(e) => {
                                    if (e.touches && e.touches[0]) {
                                        handleStart(e.touches[0].clientX, e.touches[0].clientY, 'drag');
                                    }
                                }}
                                className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 font-black text-[9px] px-3 py-0.5 rounded-full cursor-move uppercase tracking-wider flex items-center gap-1 border border-amber-600 shadow-md z-30 select-none hover:scale-105 active:scale-95 transition-transform"
                                title="Tahan & geser untuk memindahkan posisi seluruh grid tabel"
                            >
                                <Move size={10} /> Tahan & Geser Grid
                            </div>
                        )}

                        {/* CONTAINER 3 KOLOM RESMI SPENDARAJA */}
                        <div 
                            className="flex-1 flex w-full h-full"
                            style={{ gap: `${localGap}px` }}
                        >
                            {/* KOLOM 1: NOMOR 1 s.d. 17 (17 Baris) */}
                            <div className="flex-1 flex flex-col border border-slate-400/80 h-full bg-transparent overflow-hidden rounded">
                                {Array.from({ length: 17 }, (_, i) => i + 1).map(renderRowExcel)}
                            </div>

                            {/* KOLOM 2: NOMOR 18 s.d. 34 (17 Baris) */}
                            <div className="flex-1 flex flex-col border border-slate-400/80 h-full bg-transparent overflow-hidden rounded">
                                {Array.from({ length: 17 }, (_, i) => i + 18).map(renderRowExcel)}
                            </div>

                            {/* KOLOM 3: NOMOR 35 s.d. 50 (16 Baris + 1 Baris Spacer untuk menjaga simetri horizontal) */}
                            <div className="flex-1 flex flex-col border border-slate-400/80 h-full bg-transparent overflow-hidden rounded">
                                {Array.from({ length: 16 }, (_, i) => i + 35).map(renderRowExcel)}
                                {renderSpacerRow()}
                            </div>
                        </div>

                        {/* HANDLE RESIZE SUDUT KANAN BAWAH (HANYA JIKA TIDAK DIKUNCI) */}
                        {!isLocked && (
                            <div
                                onMouseDown={(e) => handleStart(e.clientX, e.clientY, 'resize')}
                                onTouchStart={(e) => {
                                    if (e.touches && e.touches[0]) {
                                        handleStart(e.touches[0].clientX, e.touches[0].clientY, 'resize');
                                    }
                                }}
                                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-amber-500 rounded-full border-2 border-white cursor-se-resize flex items-center justify-center shadow-lg z-30 hover:scale-125 transition-transform"
                                title="Tarik ujung ini untuk memperbesar/memperkecil skala tabel"
                            >
                                <Maximize2 size={11} className="text-slate-950" />
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
