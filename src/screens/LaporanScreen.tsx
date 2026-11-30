import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ambilSemuaLaporan,
  hapusLaporan,
  initDatabase,
  tambahLaporan,
  updateLaporan,
} from '../database/database';
import type { KondisiLapangan, LaporanLapangan } from '../types/laporan';

const OPSI_KONDISI: KondisiLapangan[] = [
  'Aman',
  'Perlu Perbaikan',
  'Bahaya',
];

const getBadgeColor = (status: KondisiLapangan): string => {
  switch (status) {
    case 'Aman':
      return '#2e7d32';
    case 'Perlu Perbaikan':
      return '#ed6c02';
    case 'Bahaya':
      return '#d32f2f';
  }
};

const getPesanError = (error: unknown): string => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Terjadi kesalahan yang tidak diketahui.';
};

export default function LaporanScreen() {
  const [daftarLaporan, setDaftarLaporan] = useState<LaporanLapangan[]>([]);
  const [lokasi, setLokasi] = useState('');
  const [kondisi, setKondisi] = useState<KondisiLapangan>('Aman');
  const [deskripsi, setDeskripsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const muatData = useCallback(async (): Promise<void> => {
    const data = await ambilSemuaLaporan();
    setDaftarLaporan(data);
    setLoadError(null);
  }, []);

  const inisialisasi = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setLoadError(null);

    try {
      await initDatabase();
      await muatData();
    } catch (error: unknown) {
      const pesan = getPesanError(error);
      setLoadError(pesan);
      Alert.alert(
        'Database tidak dapat dibuka',
        `Periksa penyimpanan perangkat lalu coba lagi.\n\n${pesan}`
      );
    } finally {
      setIsLoading(false);
    }
  }, [muatData]);

  useEffect(() => {
    void inisialisasi();
  }, [inisialisasi]);

  const resetForm = (): void => {
    setLokasi('');
    setKondisi('Aman');
    setDeskripsi('');
    setEditId(null);
  };

  const handleSimpan = async (): Promise<void> => {
    const lokasiBersih = lokasi.trim();
    if (!lokasiBersih) {
      Alert.alert('Validasi', 'Nama lokasi wajib diisi.');
      return;
    }

    if (isSaving || deletingId !== null) {
      return;
    }

    setIsSaving(true);
    try {
      try {
        if (editId !== null) {
          await updateLaporan(editId, lokasiBersih, kondisi, deskripsi.trim());
        } else {
          await tambahLaporan(lokasiBersih, kondisi, deskripsi.trim());
        }
      } catch (error: unknown) {
        Alert.alert(
          'Gagal menyimpan',
          `Laporan belum dapat disimpan. Formulir tetap tersedia untuk dicoba kembali.\n\n${getPesanError(error)}`
        );
        return;
      }

      const sedangMengedit = editId !== null;
      resetForm();

      try {
        await muatData();
      } catch (error: unknown) {
        const pesan = getPesanError(error);
        setLoadError(pesan);
        Alert.alert(
          'Laporan tersimpan',
          `Data berhasil disimpan, tetapi daftar laporan gagal diperbarui.\n\n${pesan}`
        );
        return;
      }

      Alert.alert(
        'Sukses',
        sedangMengedit
          ? 'Laporan berhasil diperbarui.'
          : 'Laporan baru berhasil disimpan.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: LaporanLapangan): void => {
    if (isSaving || deletingId !== null) {
      return;
    }
    setEditId(item.id);
    setLokasi(item.lokasi);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi);
  };

  const prosesHapus = async (id: number): Promise<void> => {
    setDeletingId(id);
    try {
      await hapusLaporan(id);
      try {
        await muatData();
        Alert.alert('Sukses', 'Laporan berhasil dihapus.');
      } catch (error: unknown) {
        const pesan = getPesanError(error);
        setLoadError(pesan);
        Alert.alert(
          'Laporan dihapus',
          `Data berhasil dihapus, tetapi daftar laporan gagal diperbarui.\n\n${pesan}`
        );
      }
    } catch (error: unknown) {
      Alert.alert(
        'Gagal menghapus',
        `Laporan belum dapat dihapus.\n\n${getPesanError(error)}`
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleHapus = (id: number): void => {
    Alert.alert('Konfirmasi', 'Hapus laporan kondisi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void prosesHapus(id);
        },
      },
    ]);
  };

  const renderForm = () => (
    <View style={styles.formCard}>
      <Text style={styles.sectionTitle}>
        {editId === null ? 'Buat laporan' : 'Edit laporan'}
      </Text>

      <Text style={styles.label}>Lokasi / Titik Pantau</Text>
      <TextInput
        accessibilityLabel="Lokasi / Titik Pantau"
        style={styles.input}
        value={lokasi}
        onChangeText={setLokasi}
        placeholder="Contoh: Gudang Sektor B / Tiang Listrik #12"
        placeholderTextColor="#8a94a3"
        autoCapitalize="sentences"
        returnKeyType="next"
        editable={!isSaving && deletingId === null}
      />

      <Text style={styles.label}>Kondisi</Text>
      <View style={styles.statusOptions}>
        {OPSI_KONDISI.map((opsi) => {
          const aktif = kondisi === opsi;
          const warna = getBadgeColor(opsi);
          return (
            <Pressable
              key={opsi}
              accessibilityRole="button"
              accessibilityState={{ selected: aktif }}
              onPress={() => setKondisi(opsi)}
              disabled={isSaving || deletingId !== null}
              style={[
                styles.statusOption,
                { borderColor: warna },
                aktif && { backgroundColor: warna },
              ]}
            >
              <Text
                style={[
                  styles.statusOptionText,
                  { color: aktif ? '#ffffff' : warna },
                ]}
              >
                {opsi}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Catatan / Deskripsi</Text>
      <TextInput
        accessibilityLabel="Catatan / Deskripsi"
        style={[styles.input, styles.descriptionInput]}
        value={deskripsi}
        onChangeText={setDeskripsi}
        placeholder="Detail temuan di lapangan..."
        placeholderTextColor="#8a94a3"
        multiline
        textAlignVertical="top"
        editable={!isSaving && deletingId === null}
      />

      <View style={styles.formActions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => void handleSimpan()}
          disabled={isSaving || deletingId !== null || isLoading}
          style={({ pressed }) => [
            styles.saveButton,
            (isSaving || deletingId !== null || isLoading) &&
              styles.disabledButton,
            pressed && styles.pressedButton,
          ]}
        >
          {isSaving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>
              {editId === null ? 'Simpan Laporan' : 'Update Laporan'}
            </Text>
          )}
        </Pressable>
        {editId !== null && (
          <Pressable
            accessibilityRole="button"
            onPress={resetForm}
            disabled={isSaving || deletingId !== null}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.pressedButton,
            ]}
          >
            <Text style={styles.cancelButtonText}>Batal</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: LaporanLapangan }) => {
    const warna = getBadgeColor(item.kondisi);
    const sedangDihapus = deletingId === item.id;

    return (
      <View style={styles.reportCard}>
        <View style={styles.reportHeading}>
          <Text style={styles.locationText}>{item.lokasi}</Text>
          <View style={[styles.badge, { backgroundColor: warna }]}>
            <Text style={styles.badgeText}>{item.kondisi}</Text>
          </View>
        </View>
        <Text style={styles.dateText}>{item.tanggal}</Text>
        {item.deskripsi.trim().length > 0 && (
          <Text style={styles.descriptionText}>{item.deskripsi}</Text>
        )}
        <View style={styles.reportActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleEdit(item)}
            disabled={isSaving || deletingId !== null}
            style={({ pressed }) => [
              styles.editButton,
              (isSaving || deletingId !== null) && styles.disabledButton,
              pressed && styles.pressedButton,
            ]}
          >
            <Text style={styles.editButtonText}>Edit</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleHapus(item.id)}
            disabled={isSaving || deletingId !== null}
            style={({ pressed }) => [
              styles.deleteButton,
              (isSaving || deletingId !== null) && styles.disabledButton,
              pressed && styles.pressedButton,
            ]}
          >
            {sedangDihapus ? (
              <ActivityIndicator color="#d32f2f" size="small" />
            ) : (
              <Text style={styles.deleteButtonText}>Hapus</Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color="#1769aa" />
          <Text style={styles.emptyText}>Memuat data laporan...</Text>
        </View>
      );
    }

    if (loadError) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Data laporan gagal dimuat.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void inisialisasi()}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Coba lagi</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>▤</Text>
        <Text style={styles.emptyText}>
          Belum ada data laporan lapangan.
        </Text>
        <Text style={styles.emptyHint}>
          Tambahkan laporan pertama melalui formulir di atas.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={daftarLaporan}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={
            <View>
              <View style={styles.header}>
                <View style={styles.headerIcon}>
                  <Text style={styles.headerIconText}>LP</Text>
                </View>
                <Text style={styles.title}>Laporan Kondisi Lapangan</Text>
                <Text style={styles.subtitle}>
                  Catat dan pantau kondisi titik di lapangan.
                </Text>
              </View>
              {renderForm()}
              <View style={styles.listHeading}>
                <Text style={styles.sectionTitle}>Daftar laporan</Text>
                {!isLoading && !loadError && (
                  <Text style={styles.countText}>
                    {daftarLaporan.length} laporan
                  </Text>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS === 'android'}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f6fa',
  },
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 36,
  },
  header: {
    paddingTop: 18,
    paddingBottom: 22,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#e1efff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  headerIconText: {
    color: '#1769aa',
    fontSize: 14,
    fontWeight: '800',
  },
  title: {
    color: '#172b4d',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#66758a',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    shadowColor: '#172b4d',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    color: '#172b4d',
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    color: '#34445a',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 17,
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#dce3ec',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: '#172b4d',
    fontSize: 14,
    backgroundColor: '#ffffff',
  },
  descriptionInput: {
    minHeight: 96,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusOption: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 20,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  saveButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: 11,
    backgroundColor: '#1769aa',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 48,
    minWidth: 78,
    borderRadius: 11,
    backgroundColor: '#edf0f4',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.55,
  },
  pressedButton: {
    opacity: 0.78,
  },
  listHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    color: '#768397',
    fontSize: 12,
    fontWeight: '600',
  },
  reportCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#edf0f4',
  },
  reportHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  locationText: {
    flex: 1,
    color: '#172b4d',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  badge: {
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  dateText: {
    color: '#7a8798',
    fontSize: 12,
    marginTop: 7,
  },
  descriptionText: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f2f5',
  },
  editButton: {
    minHeight: 38,
    paddingHorizontal: 15,
    borderRadius: 9,
    backgroundColor: '#eaf3fc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#1769aa',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteButton: {
    minHeight: 38,
    minWidth: 68,
    paddingHorizontal: 13,
    borderRadius: 9,
    backgroundColor: '#fff0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#d32f2f',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 34,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#edf0f4',
  },
  emptyIcon: {
    color: '#9aabc0',
    fontSize: 27,
    marginBottom: 8,
  },
  emptyText: {
    color: '#475569',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyHint: {
    color: '#8793a3',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 6,
  },
  retryButton: {
    backgroundColor: '#eaf3fc',
    borderRadius: 9,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 14,
  },
  retryButtonText: {
    color: '#1769aa',
    fontSize: 13,
    fontWeight: '700',
  },
});
