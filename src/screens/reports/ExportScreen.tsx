import React, { useState } from 'react';
import { Alert, NativeModules, Platform, View, Text, SafeAreaView, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { generatePDF } from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import AppHeader from '../../components/AppHeader';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Shadow } from '../../theme/colors';
import { UserHealthData, getUserHealthData } from '../../services/userDataService';

type SaveFileModuleType = {
  saveFile: (sourcePath: string, fileName: string, mimeType: string) => Promise<string | null>;
};

const FORMATS = [
  { id: 'pdf', label: 'PDF Report', icon: 'document-text', desc: 'Full health summary in PDF format' },
  { id: 'csv', label: 'CSV Data', icon: 'grid', desc: 'Raw data export for spreadsheets' },
];
const RANGES = ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Custom Range'];

const reportDirectory = `${RNFS.DocumentDirectoryPath}/SmartHealthReports`;

const safeFilePart = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const timestamp = () =>
  new Date().toISOString().replace(/[:.]/g, '-');

const csvValue = (value: unknown) => {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

const htmlValue = (value: unknown) =>
  (value == null ? '' : String(value))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const makeReportFileName = (format: string, range: string) =>
  `smart-health-report-${safeFilePart(range)}-${timestamp()}.${format}`;

const getFileNameFromPath = (path: string) =>
  path.split('/').pop() ?? 'smart-health-report';

const fileUri = (path: string) =>
  path.startsWith('file://') ? path : `file://${path}`;

const getSaveFileModule = () =>
  NativeModules.SaveFileModule as SaveFileModuleType | undefined;

const getSummary = (data: UserHealthData) => {
  const activeMedicines = data.medicines.filter(medicine => medicine.active);
  const takenMedicines = data.medicines.filter(medicine => medicine.takenToday);
  const exerciseMinutes = data.exerciseLogs.reduce((sum, log) => {
    const minutes = Number.parseInt(log.duration, 10);
    return sum + (Number.isNaN(minutes) ? 0 : minutes);
  }, 0);

  return {
    medicines: data.medicines.length,
    activeMedicines: activeMedicines.length,
    takenMedicines: takenMedicines.length,
    waterGlasses: data.waterGlasses,
    waterGoalGlasses: data.waterGoalGlasses,
    exerciseLogs: data.exerciseLogs.length,
    exerciseMinutes,
    sleepLogs: data.sleepLogs.length,
    appointments: data.appointments.length,
  };
};

const makeCsv = (data: UserHealthData, range: string) => {
  const rows: string[][] = [
    ['Section', 'Name', 'Detail 1', 'Detail 2', 'Detail 3', 'Status/Value', 'Date/Time', 'Notes'],
    ['Report', 'Date Range', range, '', '', '', new Date().toLocaleString(), ''],
  ];

  data.medicines.forEach(medicine => {
    rows.push([
      'Medicine',
      medicine.name,
      medicine.dosage,
      medicine.frequency,
      medicine.schedule,
      medicine.takenToday ? 'Taken today' : medicine.active ? 'Active' : 'Inactive',
      medicine.time,
      medicine.notes ?? '',
    ]);
  });

  rows.push(['Water', 'Daily Intake', `${data.waterGlasses} glasses`, `${data.waterGoalGlasses} goal`, `${data.waterGlassMl} ml/glass`, '', '', '']);

  data.exerciseLogs.forEach(log => {
    rows.push(['Exercise', log.type, log.duration, `${log.calories} calories`, '', '', log.time, '']);
  });

  data.sleepLogs.forEach(log => {
    rows.push(['Sleep', log.quality, `${log.hours} hours`, log.bedtime, log.wakeTime, '', log.date, '']);
  });

  data.appointments.forEach(appointment => {
    rows.push([
      'Appointment',
      appointment.doctor,
      appointment.specialty,
      appointment.location,
      appointment.status,
      '',
      `${appointment.date} ${appointment.time}`,
      appointment.notes ?? '',
    ]);
  });

  return rows.map(row => row.map(csvValue).join(',')).join('\n');
};

const makePdfHtml = (data: UserHealthData, range: string) => {
  const summary = getSummary(data);
  const medicineRows = data.medicines.map(medicine => `
    <tr>
      <td>${htmlValue(medicine.name)}</td>
      <td>${htmlValue(medicine.dosage)}</td>
      <td>${htmlValue(medicine.frequency)}</td>
      <td>${htmlValue(medicine.time)}</td>
      <td>${medicine.takenToday ? 'Taken' : medicine.active ? 'Active' : 'Inactive'}</td>
    </tr>
  `).join('');
  const appointmentRows = data.appointments.map(appointment => `
    <tr>
      <td>${htmlValue(appointment.doctor)}</td>
      <td>${htmlValue(appointment.specialty)}</td>
      <td>${htmlValue(`${appointment.date} ${appointment.time}`)}</td>
      <td>${htmlValue(appointment.status)}</td>
    </tr>
  `).join('');

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #0F172A; padding: 24px; }
          h1 { color: #0369A1; margin-bottom: 4px; }
          h2 { color: #0F172A; margin-top: 28px; font-size: 18px; }
          .muted { color: #64748B; font-size: 12px; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 18px; }
          .metric { border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; }
          .metric strong { display: block; font-size: 22px; color: #0EA5E9; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #E2E8F0; padding: 8px; text-align: left; font-size: 12px; }
          th { background: #EFF6FF; color: #0369A1; }
        </style>
      </head>
      <body>
        <h1>Smart Health Report</h1>
        <div class="muted">Range: ${htmlValue(range)} | Generated: ${htmlValue(new Date().toLocaleString())}</div>

        <div class="grid">
          <div class="metric"><strong>${summary.medicines}</strong>Medicines Added</div>
          <div class="metric"><strong>${summary.takenMedicines}/${summary.activeMedicines}</strong>Medicines Taken Today</div>
          <div class="metric"><strong>${summary.waterGlasses}/${summary.waterGoalGlasses}</strong>Water Glasses</div>
          <div class="metric"><strong>${summary.exerciseMinutes}m</strong>Exercise Logged</div>
          <div class="metric"><strong>${summary.sleepLogs}</strong>Sleep Logs</div>
          <div class="metric"><strong>${summary.appointments}</strong>Appointments</div>
        </div>

        <h2>Medicines</h2>
        <table>
          <thead><tr><th>Name</th><th>Dosage</th><th>Frequency</th><th>Time</th><th>Status</th></tr></thead>
          <tbody>${medicineRows || '<tr><td colspan="5">No medicines recorded.</td></tr>'}</tbody>
        </table>

        <h2>Appointments</h2>
        <table>
          <thead><tr><th>Doctor</th><th>Specialty</th><th>Date/Time</th><th>Status</th></tr></thead>
          <tbody>${appointmentRows || '<tr><td colspan="4">No appointments recorded.</td></tr>'}</tbody>
        </table>
      </body>
    </html>
  `;
};

const ExportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [format, setFormat] = useState('pdf');
  const [range, setRange] = useState('Last 7 Days');
  const [loading, setLoading] = useState(false);
  const [lastExportName, setLastExportName] = useState('');

  const exportCsv = async (data: UserHealthData) => {
    await RNFS.mkdir(reportDirectory);
    const path = `${reportDirectory}/${makeReportFileName('csv', range)}`;
    await RNFS.writeFile(path, makeCsv(data, range), 'utf8');
    return path;
  };

  const exportPdf = async (data: UserHealthData) => {
    const fileName = makeReportFileName('pdf', range).replace(/\.pdf$/, '');
    const result = await generatePDF({
      html: makePdfHtml(data, range),
      fileName,
      directory: 'Documents',
    });
    return result.filePath;
  };

  const askWhereToSave = async (path: string) => {
    if (!path) {
      throw new Error('The report file could not be created.');
    }

    const fileName = getFileNameFromPath(path);
    const type = format === 'pdf' ? 'application/pdf' : 'text/csv';

    if (Platform.OS === 'android') {
      const saveFileModule = getSaveFileModule();
      if (saveFileModule) {
        const savedUri = await saveFileModule.saveFile(path, fileName, type);
        return Boolean(savedUri);
      }

      const result = await Share.open({
        title: `Save ${format.toUpperCase()} Report`,
        message: 'Choose where to save or share your Smart Health report.',
        url: fileUri(path),
        type,
        failOnCancel: false,
        useInternalStorage: true,
      });

      return !result.dismissedAction;
    }

    const result = await Share.open({
      title: `Save ${format.toUpperCase()} Report`,
      message: 'Choose where to save or share your Smart Health report.',
      url: fileUri(path),
      type,
      filename: fileName.replace(/\.(pdf|csv)$/i, ''),
      saveToFiles: true,
      failOnCancel: false,
    });

    return !result.dismissedAction;
  };

  const handleExport = async () => {
    setLoading(true);
    setLastExportName('');

    try {
      const data = await getUserHealthData();
      const path = format === 'pdf' ? await exportPdf(data) : await exportCsv(data);
      const saved = await askWhereToSave(path);
      const fileName = getFileNameFromPath(path);
      setLastExportName(fileName);

      if (saved) {
        Alert.alert('Export Ready', `${fileName} was sent to your selected destination.`);
      }
    } catch (error) {
      Alert.alert('Export Failed', error instanceof Error ? error.message : 'Unable to export report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.appBackground} />
      <AppHeader title="Export Report" showBack onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📄 Export Format</Text>
          {FORMATS.map(f => (
            <TouchableOpacity key={f.id} style={[styles.formatOption, format === f.id && styles.formatOptionActive]} onPress={() => setFormat(f.id)}>
              <Icon name={f.icon} size={24} color={format === f.id ? Colors.primaryBlue : Colors.textSecondary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.formatLabel, format === f.id && { color: Colors.primaryBlue }]}>{f.label}</Text>
                <Text style={styles.formatDesc}>{f.desc}</Text>
              </View>
              <Icon name={format === f.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={format === f.id ? Colors.primaryBlue : Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📅 Date Range</Text>
          {RANGES.map(r => (
            <TouchableOpacity key={r} style={[styles.rangeOption, range === r && styles.rangeOptionActive]} onPress={() => setRange(r)}>
              <Text style={[styles.rangeText, range === r && { color: Colors.primaryBlue }]}>{r}</Text>
              <Icon name={range === r ? 'checkbox' : 'square-outline'} size={20} color={range === r ? Colors.primaryBlue : Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Include Sections</Text>
          {['Medicine Adherence', 'Water Intake', 'Exercise Logs', 'Sleep Data', 'Appointments', 'Health Score'].map(section => (
            <TouchableOpacity key={section} style={styles.sectionCheck}>
              <Icon name="checkbox" size={20} color={Colors.primaryGreen} />
              <Text style={styles.sectionCheckText}>{section}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.exportBtn}>
          <PrimaryButton label={`Export as ${format.toUpperCase()}`} onPress={handleExport} loading={loading} icon="download-outline" />
          {lastExportName ? <Text style={styles.exportPath}>{lastExportName}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.appBackground },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { backgroundColor: Colors.cardSurface, borderRadius: 16, padding: 16, ...Shadow, marginTop: 16 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#0369A1', marginBottom: 16 },
  formatOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.borderDefault, marginBottom: 10, backgroundColor: Colors.surfaceSecondary },
  formatOptionActive: { borderColor: Colors.primaryBlue, backgroundColor: '#EFF6FF' },
  formatLabel: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  formatDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  rangeOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary },
  rangeOptionActive: {},
  rangeText: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  sectionCheck: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.surfaceTertiary },
  sectionCheckText: { fontSize: 14, color: Colors.textPrimary },
  exportBtn: { marginTop: 24 },
  exportPath: { color: Colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 12, textAlign: 'center' },
});

export default ExportScreen;
