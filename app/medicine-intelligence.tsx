import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { Brand } from '../components/Brand';
import { drugLabelName, firstLabelText, searchDrugLabels, type DrugLabel } from '../services/drugLabelLookup';

const sections: { key: keyof DrugLabel; title: string }[] = [
  { key: 'indications_and_usage', title: 'Indications & usage' },
  { key: 'mechanism_of_action', title: 'Mechanism of action' },
  { key: 'warnings', title: 'Warnings' },
  { key: 'warnings_and_cautions', title: 'Warnings & precautions' },
  { key: 'contraindications', title: 'Contraindications' },
  { key: 'adverse_reactions', title: 'Adverse reactions' },
  { key: 'dosage_and_administration', title: 'Dosage & administration' },
  { key: 'drug_interactions', title: 'Drug interactions (label text)' },
];

export default function MedicineIntelligence() {
  const [term, setTerm] = useState('');
  const [records, setRecords] = useState<DrugLabel[]>([]);
  const [selected, setSelected] = useState<DrugLabel | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  async function search() {
    if (!term.trim() || loading) return;
    setLoading(true);
    setError('');
    setSelected(null);
    setSearched(true);
    try {
      const result = await searchDrugLabels(term);
      setRecords(result.records);
    } catch {
      setRecords([]);
      setError('The public FDA label service could not be reached. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Link href="/" style={s.back}>‹ Home</Link>
      <Brand size={38} />
      <Text style={s.eyebrow}>RXCHECK · MEDICINE INTELLIGENCE</Text>
      <Text style={s.title}>Investigate a medicine</Text>
      <Text style={s.copy}>Look up public FDA product-label information, including ingredients, uses, warnings and pharmacology. This is an information lookup—not a diagnosis, prescription check or interaction clearance.</Text>

      <View style={s.searchCard}>
        <Text style={s.label}>BRAND, GENERIC OR ACTIVE INGREDIENT</Text>
        <TextInput value={term} onChangeText={setTerm} onSubmitEditing={search} returnKeyType="search" placeholder="e.g. metformin" placeholderTextColor="#78869B" style={s.input} accessibilityLabel="Medicine name or ingredient" />
        <Pressable accessibilityRole="button" disabled={loading || !term.trim()} onPress={search} style={[s.button, (loading || !term.trim()) && s.buttonDisabled]}>
          <Text style={s.buttonText}>{loading ? 'Searching…' : 'Search FDA labels  →'}</Text>
        </Pressable>
        {loading ? <ActivityIndicator color="#8FA7FF" style={{ marginTop: 12 }} /> : null}
        {error ? <Text style={s.error}>{error}</Text> : null}
        {!loading && searched && !error && records.length === 0 ? <Text style={s.copy}>No matching FDA label record was found for this search. This is an unknown result, not evidence that the medicine is unsafe or safe.</Text> : null}
      </View>

      {selected ? (
        <View style={s.card}>
          <Pressable onPress={() => setSelected(null)}><Text style={s.back}>‹ Back to results</Text></Pressable>
          <Text style={s.resultTitle}>{drugLabelName(selected)}</Text>
          <Text style={s.meta}>Generic: {selected.openfda?.generic_name?.join(', ') || 'Not listed'}{'\n'}Active ingredient: {selected.openfda?.substance_name?.join(', ') || 'Not listed'}{'\n'}Manufacturer: {selected.openfda?.manufacturer_name?.join(', ') || 'Not listed'}{'\n'}Route: {selected.openfda?.route?.join(', ') || 'Not listed'}</Text>
          {sections.map(section => {
            const value = firstLabelText(selected[section.key] as string[] | undefined);
            return value ? <View key={section.key} style={s.section}><Text style={s.sectionTitle}>{section.title}</Text><Text style={s.sectionBody}>{value}</Text></View> : null;
          })}
          <Text style={s.source}>Source: US FDA openFDA Drug Label API. Label content is product-specific and may be incomplete or out of date.</Text>
        </View>
      ) : records.map((record, index) => (
        <Pressable key={record.id || String(index)} onPress={() => setSelected(record)} style={s.result}>
          <View style={{ flex: 1 }}>
            <Text style={s.resultTitle}>{drugLabelName(record)}</Text>
            <Text style={s.meta}>{record.openfda?.generic_name?.[0] || 'Generic name not listed'} · {record.openfda?.manufacturer_name?.[0] || 'Manufacturer not listed'}</Text>
          </View>
          <Text style={s.arrow}>›</Text>
        </Pressable>
      ))}

      <View style={s.warning}>
        <Text style={s.warningTitle}>Important safety limits</Text>
        <Text style={s.warningText}>FDA label results are not tailored to a person and do not prove that a medicine is appropriate, genuine, available in India, or safe with another medicine. A missing warning or no-match result is not proof of safety. Verify the exact product, ingredient, strength and dose with a qualified pharmacist or prescriber. Do not start, stop, change or substitute treatment based on this screen.</Text>
      </View>
      <Text style={s.foot}>Medicine names entered here are sent to the public openFDA API. Prescription images and patient details are not sent by this lookup.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 22, paddingTop: 46, paddingBottom: 40, gap: 14, backgroundColor: '#05070B' },
  back: { color: '#91A9FF', fontWeight: '800' },
  eyebrow: { color: '#91A9FF', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  title: { color: '#FFFFFF', fontSize: 29, fontWeight: '900' },
  copy: { color: '#A8B2C2', fontSize: 13, lineHeight: 20 },
  searchCard: { backgroundColor: '#111927', borderColor: '#263248', borderWidth: 1, borderRadius: 13, padding: 15, gap: 10 },
  label: { color: '#A5B4CB', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  input: { backgroundColor: '#080E18', borderColor: '#35435B', borderWidth: 1, borderRadius: 9, color: '#FFFFFF', padding: 13, fontSize: 14 },
  button: { backgroundColor: '#496DE0', padding: 14, borderRadius: 9, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontWeight: '900' },
  error: { color: '#FF9B91', fontSize: 12, lineHeight: 18 },
  card: { backgroundColor: '#111927', borderColor: '#263248', borderWidth: 1, borderRadius: 13, padding: 15, gap: 12 },
  result: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111927', borderColor: '#263248', borderWidth: 1, borderRadius: 11, padding: 14, gap: 10 },
  resultTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  meta: { color: '#A8B2C2', fontSize: 11, lineHeight: 17, marginTop: 5 },
  arrow: { color: '#91A9FF', fontSize: 24 },
  section: { borderTopWidth: 1, borderColor: '#2A3549', paddingTop: 11, gap: 5 },
  sectionTitle: { color: '#91A9FF', fontSize: 12, fontWeight: '900' },
  sectionBody: { color: '#D0D7E4', fontSize: 12, lineHeight: 19 },
  source: { color: '#7F8CA1', fontSize: 10, lineHeight: 16, marginTop: 5 },
  warning: { backgroundColor: '#302515', borderColor: '#6A512C', borderWidth: 1, borderRadius: 11, padding: 14, gap: 6 },
  warningTitle: { color: '#FFD18A', fontWeight: '900' },
  warningText: { color: '#D7C4A2', fontSize: 11, lineHeight: 17 },
  foot: { color: '#7F8CA1', fontSize: 10, lineHeight: 16, textAlign: 'center' },
});
