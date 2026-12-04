// src/hooks/SAS/useInputNilai.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';

// Kunci Jawaban Resmi Sumatif Akhir Semester (SAS) Ganjil Informatika Kelas 7 Tahun 2026/2027 (50 PG)
export const KUNCI_PG_INFORMATIKA_2026 = {
    "1": "A", "2": "C", "3": "B", "4": "D", "5": "B", "6": "D", "7": "C", "8": "A", "9": "C", "10": "A",
    "11": "D", "12": "A", "13": "D", "14": "A", "15": "B", "16": "D", "17": "B", "18": "C", "19": "A", "20": "D",
    "21": "A", "22": "C", "23": "B", "24": "C", "25": "B", "26": "D", "27": "C", "28": "D", "29": "B", "30": "D",
    "31": "C", "32": "B", "33": "C", "34": "A", "35": "C", "36": "D", "37": "A", "38": "C", "39": "A", "40": "B",
    "41": "D", "42": "A", "43": "C", "44": "D", "45": "B", "46": "A", "47": "B", "48": "A", "49": "C", "50": "D"
};

// Default Bobot Esai Terstandarisasi (Skala 0 - 10 per butir soal, Total 50 Poin Murni)
export const DEFAULT_BOBOT_ESSAY = {
    "1": 10, // Algoritma Greedy Pemotongan Kayu (Skala 0 - 10)
    "2": 10, // Siklus Input-Proses-Output (Skala 0 - 10)
    "3": 10, // ASCII 'Z' & Biner 8-bit (Skala 0 - 10)
    "4": 10, // Ekstensi File Dokumen (Skala 0 - 10)
    "5": 10  // RAM & Solusi Komputer Lag (Skala 0 - 10)
};

export const useInputNilai = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [selectedSiswa, setSelectedSiswa] = useState(null);
    const [mapel, setMapel] = useState('Informatika');

    // Inisialisasi awal 50 soal PG kosong (1 s.d. 50)
    const [jawabanPG, setJawabanPG] = useState(() => {
        const init = {};
        for (let i = 1; i <= 50; i++) {
            init[i.toString()] = "";
        }
        return init;
    });
    const [jawabanEssay, setJawabanEssay] = useState({ "1": "", "2": "", "3": "", "4": "", "5": "" });
    const [skorEssay, setSkorEssay] = useState({ "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 });
    const [bobotEssay, setBobotEssay] = useState(DEFAULT_BOBOT_ESSAY);
    const [formulaMode, setFormulaMode] = useState('85_15'); // '85_15' (Default Pengguna) | '80_20' | '75_25' | 'mentah_70'
    const [koreksiTerdeteksi, setKoreksiTerdeteksi] = useState([]);
    const [catatanEssay, setCatatanEssay] = useState({ "1": "", "2": "", "3": "", "4": "", "5": "" });
    const [catatanGuru, setCatatanGuru] = useState("");
    const [loadedRecordPhotos, setLoadedRecordPhotos] = useState(null);
    const [isValidated, setIsValidated] = useState(false);
    const [classQueue, setClassQueue] = useState([]); // Antrean validasi cepat 1 kelas [{ siswa, sasRecord, gradingStatus }]
    const [loading, setLoading] = useState(false);

    // Kunci Jawaban Aktif
    const kunciPG = useMemo(() => KUNCI_PG_INFORMATIKA_2026, []);

    // Efek Pencarian Suggestion Siswa
    useEffect(() => {
        if (searchQuery.trim().length < 2) {
            setSuggestions([]);
            return;
        }

        const fetchSiswa = async () => {
            const { data, error } = await supabase
                .from('master_siswa')
                .select('id, NAMA, Kelas, "No Absen"')
                .ilike('NAMA', `%${searchQuery}%`)
                .limit(5);

            if (error) {
                console.error("Error fetch siswa:", error.message);
                return;
            }

            if (data) setSuggestions(data);
        };

        const delayDebounce = setTimeout(fetchSiswa, 300);
        return () => clearTimeout(delayDebounce);
    }, [searchQuery]);

    // Memilih siswa: HANYA mengatur identitas siswa, TIDAK MERESET jawaban PG dan esai!
    // Ini memungkinkan guru memotret/scan LJK terlebih dahulu, baru mencari nama siswa.
    const selectSiswa = useCallback((siswa) => {
        setSelectedSiswa(siswa);
        setSearchQuery(siswa.NAMA);
        setSuggestions([]);
    }, []);

    // Memilih siswa dari tabel StatusPenilaianKelas beserta data/foto LJK-nya
    const loadStudentForGrading = useCallback((siswa, sasRecord = null, queue = null) => {
        setSelectedSiswa(siswa);
        setSearchQuery(siswa.NAMA);
        setSuggestions([]);

        if (Array.isArray(queue)) {
            setClassQueue(queue);
        }

        const initPG = {};
        for (let i = 1; i <= 50; i++) {
            initPG[i.toString()] = sasRecord?.jawaban_pilihan_ganda?.[i.toString()] || "";
        }
        setJawabanPG(initPG);

        const kal = sasRecord?.parameter_kalibrasi || {};
        const loadedCatatanGuru = sasRecord?.catatan_guru || kal.catatan_guru || "";
        const rawCatatanEssay = sasRecord?.catatan_essay || kal.catatan_essay || {};
        const mergedCatatanEssay = {
            "1": rawCatatanEssay["1"] || "",
            "2": rawCatatanEssay["2"] || "",
            "3": rawCatatanEssay["3"] || "",
            "4": rawCatatanEssay["4"] || "",
            "5": rawCatatanEssay["5"] || ""
        };
        const hasAnyPerItemCatatan = Object.values(mergedCatatanEssay).some((v) => String(v || "").trim().length > 0);
        if (!hasAnyPerItemCatatan && loadedCatatanGuru) {
            const regexSoal = /\[Soal\s*([1-5])\]\s*([^\n]+)/gi;
            let m;
            while ((m = regexSoal.exec(loadedCatatanGuru)) !== null) {
                const noSoal = m[1];
                const cleanText = m[2].replace(/\s*\(Skor:\s*[\d.,]+\s*\/\s*[\d.,]+\)\s*$/i, '').trim();
                if (cleanText) mergedCatatanEssay[noSoal] = cleanText;
            }
        }

        setJawabanEssay(sasRecord?.jawaban_essay || { "1": "", "2": "", "3": "", "4": "", "5": "" });
        setSkorEssay(sasRecord?.skor_essay || { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 });
        setCatatanEssay(mergedCatatanEssay);
        setCatatanGuru(loadedCatatanGuru);
        setKoreksiTerdeteksi(kal.koreksiTerdeteksi || []);

        const validasiFlag = Boolean(
            sasRecord?.validasi_nilai === true ||
            kal.validasi_nilai === true ||
            sasRecord?.status_penilaian === 'sudah_dinilai' ||
            kal.status_penilaian === 'sudah_dinilai'
        );
        setIsValidated(validasiFlag);

        const depanUrl = sasRecord?.file_id_drive || kal.foto_depan_url || null;
        const belakangUrl = kal.foto_belakang_url || null;
        setLoadedRecordPhotos({
            depanUrl,
            belakangUrl,
            kalibrasi: kal,
            timestamp: Date.now()
        });
    }, []);

    // Dengarkan event pemilihan siswa dari tabel StatusPenilaianKelas
    useEffect(() => {
        const handleExternalSelect = (e) => {
            if (!e?.detail) return;
            if (e.detail.siswa) {
                loadStudentForGrading(e.detail.siswa, e.detail.sasRecord || null, e.detail.queue || null);
            } else {
                loadStudentForGrading(e.detail, null, null);
            }
        };
        window.addEventListener('sas-select-student', handleExternalSelect);
        return () => window.removeEventListener('sas-select-student', handleExternalSelect);
    }, [loadStudentForGrading]);

    // Fungsi reset manual jika guru ingin membersihkan form dari awal
    const resetFormLjk = useCallback(() => {
        setSelectedSiswa(null);
        setSearchQuery('');
        setSuggestions([]);
        setIsValidated(false);
        setClassQueue([]);

        const initPG = {};
        for (let i = 1; i <= 50; i++) {
            initPG[i.toString()] = "";
        }
        setJawabanPG(initPG);
        setJawabanEssay({ "1": "", "2": "", "3": "", "4": "", "5": "" });
        setSkorEssay({ "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 });
        setCatatanEssay({ "1": "", "2": "", "3": "", "4": "", "5": "" });
        setCatatanGuru("");
        setKoreksiTerdeteksi([]);
    }, []);

    // Helper: Mencocokkan nama dan kelas/absen dari hasil OCR AI secara otomatis
    const autoMatchSiswa = useCallback(async (identitasAI) => {
        if (!identitasAI) return null;
        const { nama, kelas, no_absen } = identitasAI;

        try {
            let query = supabase.from('master_siswa').select('id, NAMA, Kelas, "No Absen"');
            
            // Coba cari berdasarkan nama terlebih dahulu jika ada
            if (nama && nama.trim().length >= 3) {
                // Ambil 2 kata pertama
                const words = nama.trim().split(/\s+/).slice(0, 2).join(' ');
                const { data } = await query.ilike('NAMA', `%${words}%`).limit(5);
                if (data && data.length > 0) {
                    // Jika no_absen cocok, prioritas tertinggi
                    if (no_absen) {
                        const parsedAbsen = parseInt(no_absen.replace(/\D/g, ''), 10);
                        const matchAbsen = data.find(s => parseInt(s["No Absen"], 10) === parsedAbsen);
                        if (matchAbsen) return matchAbsen;
                    }
                    return data[0];
                }
            }

            // Jika tidak ketemu berdasarkan nama, coba berdasarkan kelas & absen
            if (kelas && no_absen) {
                const parsedAbsen = parseInt(no_absen.replace(/\D/g, ''), 10);
                const cleanKelas = kelas.replace(/[^a-zA-Z0-9]/g, '');
                const { data } = await supabase
                    .from('master_siswa')
                    .select('id, NAMA, Kelas, "No Absen"')
                    .eq('"No Absen"', parsedAbsen);
                if (data && data.length > 0) {
                    const match = data.find(s => s.Kelas.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === cleanKelas.toLowerCase());
                    if (match) return match;
                }
            }
        } catch (e) {
            console.warn("Gagal auto match siswa:", e);
        }
        return null;
    }, []);

    // ⚡ Perhitungan Skor Terpadu PG (50) + Essay (20) = Skala 100
    const hasilPG = useMemo(() => {
        let benar = 0;
        let salah = 0;
        let kosong = 0;
        const detailPerNo = {};

        const totalSoal = Object.keys(kunciPG).length;
        for (let i = 1; i <= totalSoal; i++) {
            const noStr = i.toString();
            const ans = jawabanPG[noStr];
            const key = kunciPG[noStr];

            if (!ans || ans === 'Null' || ans === '') {
                kosong++;
                detailPerNo[noStr] = { status: 'kosong', jawaban: '', kunci: key };
            } else if (ans === key) {
                benar++;
                detailPerNo[noStr] = { status: 'benar', jawaban: ans, kunci: key };
            } else {
                salah++;
                detailPerNo[noStr] = { status: 'salah', jawaban: ans, kunci: key };
            }
        }

        const totalBobotEssay = Object.values(bobotEssay).reduce((a, b) => Number(a) + Number(b), 0);
        const totalSkorEssay = Object.values(skorEssay).reduce((a, b) => Number(a) + Number(b), 0);
        const totalSkorMaks = totalSoal + totalBobotEssay; // 50 + 20 = 70
        const totalSkorDidapat = benar + totalSkorEssay;

        // ⚡ Perhitungan Nilai Berdasarkan Preset Bobot
        let nilaiAkhirSkala100 = 0;
        let kontribusiPG = 0;
        let kontribusiEssay = 0;

        if (formulaMode === '80_20') {
            kontribusiPG = (benar / totalSoal) * 80;
            kontribusiEssay = totalBobotEssay > 0 ? (totalSkorEssay / totalBobotEssay) * 20 : 0;
            nilaiAkhirSkala100 = Math.round(kontribusiPG + kontribusiEssay);
        } else if (formulaMode === '85_15') {
            kontribusiPG = (benar / totalSoal) * 85;
            kontribusiEssay = totalBobotEssay > 0 ? (totalSkorEssay / totalBobotEssay) * 15 : 0;
            nilaiAkhirSkala100 = Math.round(kontribusiPG + kontribusiEssay);
        } else if (formulaMode === '75_25') {
            kontribusiPG = (benar / totalSoal) * 75;
            kontribusiEssay = totalBobotEssay > 0 ? (totalSkorEssay / totalBobotEssay) * 25 : 0;
            nilaiAkhirSkala100 = Math.round(kontribusiPG + kontribusiEssay);
        } else {
            // mentah_70 (Kisi-Kisi PDF Asli: Pembagian Mentah per 70 = 71.4% : 28.6%)
            nilaiAkhirSkala100 = totalSkorMaks > 0 ? Math.round((totalSkorDidapat / totalSkorMaks) * 100) : 0;
            kontribusiPG = totalSkorMaks > 0 ? (benar / totalSkorMaks) * 100 : 0;
            kontribusiEssay = totalSkorMaks > 0 ? (totalSkorEssay / totalSkorMaks) * 100 : 0;
        }

        return {
            benar,
            salah,
            kosong,
            total: totalSoal,
            skorPG: benar,
            totalBobotEssay,
            totalSkorEssay,
            totalSkorMaks,
            totalSkorDidapat,
            formulaMode,
            kontribusiPG: Math.round(kontribusiPG * 10) / 10,
            kontribusiEssay: Math.round(kontribusiEssay * 10) / 10,
            nilai: nilaiAkhirSkala100,
            detailPerNo
        };
    }, [jawabanPG, kunciPG, skorEssay, bobotEssay, formulaMode]);

    // Helper: Gunakan catatanGuru jika diisi manual/diedit, atau rangkum dari catatan per butir esai
    const getFormattedCatatanGuru = useCallback(() => {
        const manual = (catatanGuru || '').trim();
        if (manual) return manual;

        const lines = [];
        for (let i = 1; i <= 5; i++) {
            const noStr = i.toString();
            const komen = catatanEssay[noStr];
            const skor = skorEssay[noStr] || 0;
            const max = bobotEssay[noStr] || 10;
            if (komen && komen.trim()) {
                lines.push(`[Soal ${i}] ${komen.trim()} (Skor: ${skor}/${max})`);
            }
        }
        return lines.join('\n');
    }, [catatanEssay, skorEssay, bobotEssay, catatanGuru]);

    const hitungPG = () => hasilPG;

    // Simpan ke Supabase (tabel public.sas_2026)
    const simpanKeSupabase = async (
        gridDimensions = {}, 
        columnGap = 0, 
        opacity = 100, 
        fileIdDrive = null,
        fotoBelakangUrl = null
    ) => {
        if (!selectedSiswa) return { success: false, message: "Siswa belum dipilih!" };
        setLoading(true);

        const skorCalc = hasilPG;
        const totalSkorEssayCalc = Object.values(skorEssay).reduce((a, b) => Number(a) + Number(b), 0);
        const formattedCatatan = getFormattedCatatanGuru();

        const bobotPGVal = formulaMode === '85_15' ? 85 : formulaMode === '80_20' ? 80 : formulaMode === '75_25' ? 75 : 71.4;
        const bobotEssayVal = formulaMode === '85_15' ? 15 : formulaMode === '80_20' ? 20 : formulaMode === '75_25' ? 25 : 28.6;

        const bundleKalibrasi = {
            width: gridDimensions.width ?? 89.8,
            height: gridDimensions.height ?? 55.2,
            top: gridDimensions.top ?? 18.4,
            left: gridDimensions.left ?? 5.1,
            columnGap: columnGap,
            opacity: opacity,
            koreksiTerdeteksi: koreksiTerdeteksi,
            foto_depan_url: fileIdDrive,
            foto_belakang_url: fotoBelakangUrl,
            formulaMode: formulaMode,
            bobot_pg: bobotPGVal,
            bobot_essay: bobotEssayVal,
            bobot_essay_per_soal: bobotEssay,
            nilai_akhir: skorCalc.nilai,
            catatan_guru: formattedCatatan,
            catatan_essay: catatanEssay,
            validasi_nilai: true,
            status_penilaian: 'sudah_dinilai'
        };

        // 1. Coba simpan dengan kolom terdedikasi (setelah migrasi dijalankan)
        const payloadLengkap = {
            siswa_id: selectedSiswa.id,
            mata_pelajaran: mapel,
            jawaban_pilihan_ganda: jawabanPG,
            jawaban_essay: jawabanEssay,
            skor_essay: skorEssay,
            total_benar_pg: skorCalc.benar,
            total_skor_essay: totalSkorEssayCalc,
            parameter_kalibrasi: bundleKalibrasi,
            file_id_drive: fileIdDrive,
            bobot_pg: bobotPGVal,
            bobot_essay: bobotEssayVal,
            bobot_essay_per_soal: bobotEssay,
            formula_mode: formulaMode,
            nilai_akhir: skorCalc.nilai,
            catatan_guru: formattedCatatan,
            catatan_essay: catatanEssay,
            validasi_nilai: true,
            status_penilaian: 'sudah_dinilai'
        };

        let { error } = await supabase
            .from('sas_2026')
            .upsert(payloadLengkap, { onConflict: 'siswa_id, mata_pelajaran' });

        // 2. Fallback aman jika kolom baru belum dimigrasi di tabel Supabase
        if (error && error.message && (error.message.includes('schema cache') || error.message.includes('column'))) {
            console.warn("Kolom baru belum dimigrasi di DB, menyimpan via parameter_kalibrasi fallback:", error.message);
            const payloadFallback = {
                siswa_id: selectedSiswa.id,
                mata_pelajaran: mapel,
                jawaban_pilihan_ganda: jawabanPG,
                jawaban_essay: jawabanEssay,
                skor_essay: skorEssay,
                total_benar_pg: skorCalc.benar,
                total_skor_essay: totalSkorEssayCalc,
                bobot_pg: bobotPGVal,
                bobot_essay: bobotEssayVal,
                bobot_essay_per_soal: bobotEssay,
                formula_mode: formulaMode,
                nilai_akhir: skorCalc.nilai,
                catatan_guru: formattedCatatan,
                catatan_essay: catatanEssay,
                parameter_kalibrasi: bundleKalibrasi,
                file_id_drive: fileIdDrive
            };
            const fallbackRes = await supabase
                .from('sas_2026')
                .upsert(payloadFallback, { onConflict: 'siswa_id, mata_pelajaran' });

            // Fallback paling dasar jika kolom bobot/nilai_akhir juga belum ada
            if (fallbackRes.error && fallbackRes.error.message && (fallbackRes.error.message.includes('schema cache') || fallbackRes.error.message.includes('column'))) {
                const basicRes = await supabase
                    .from('sas_2026')
                    .upsert({
                        siswa_id: selectedSiswa.id,
                        mata_pelajaran: mapel,
                        jawaban_pilihan_ganda: jawabanPG,
                        jawaban_essay: jawabanEssay,
                        skor_essay: skorEssay,
                        total_benar_pg: skorCalc.benar,
                        total_skor_essay: totalSkorEssayCalc,
                        parameter_kalibrasi: bundleKalibrasi,
                        file_id_drive: fileIdDrive
                    }, { onConflict: 'siswa_id, mata_pelajaran' });
                error = basicRes.error;
            } else {
                error = fallbackRes.error;
            }
        }

        setLoading(false);
        if (error) return { success: false, message: error.message };

        setIsValidated(true);
        setClassQueue((prev) =>
            prev.map((q) =>
                q.siswa?.id === selectedSiswa.id
                    ? {
                        ...q,
                        gradingStatus: 'sudah',
                        sasRecord: {
                            ...(q.sasRecord || {}),
                            jawaban_pilihan_ganda: jawabanPG,
                            jawaban_essay: jawabanEssay,
                            skor_essay: skorEssay,
                            total_benar_pg: skorCalc.benar,
                            total_skor_essay: totalSkorEssayCalc,
                            nilai_akhir: skorCalc.nilai,
                            validasi_nilai: true,
                            status_penilaian: 'sudah_dinilai',
                            file_id_drive: fileIdDrive,
                            parameter_kalibrasi: bundleKalibrasi,
                            catatan_essay: catatanEssay,
                            catatan_guru: formattedCatatan
                        }
                    }
                    : q
            )
        );

        window.dispatchEvent(new CustomEvent('sas-nilai-updated'));
        return { success: true, message: `Data SAS 2026 untuk ${selectedSiswa.NAMA} (Nilai: ${skorCalc.nilai}) berhasil divalidasi & disimpan!` };
    };

    return {
        searchQuery, setSearchQuery, suggestions, selectedSiswa, setSelectedSiswa,
        mapel, setMapel, jawabanPG, setJawabanPG, jawabanEssay, setJawabanEssay,
        skorEssay, setSkorEssay, bobotEssay, setBobotEssay,
        formulaMode, setFormulaMode,
        catatanEssay, setCatatanEssay,
        catatanGuru, setCatatanGuru,
        getFormattedCatatanGuru,
        loadedRecordPhotos,
        isValidated,
        classQueue,
        setClassQueue,
        loadStudentForGrading,
        koreksiTerdeteksi, setKoreksiTerdeteksi,
        selectSiswa, resetFormLjk, autoMatchSiswa, hitungPG, simpanKeSupabase, loading,
        kunciPG
    };
};
