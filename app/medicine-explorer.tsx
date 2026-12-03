import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { Brand } from '../components/Brand';
import { getLabelName, getLabelText, searchDrugLabels, type DrugLabel } from '../services/drugLabels';

const sections: { key: keyof DrugLabel; title: string }[] = [
  { key: 'active_ingredient', title: 'Active ingredients' }, { key: 'purpose', title: 'Purpose' },
  { key: 'indications_and_usage', title: 'Indications & usage' }, { key: 'mechanism_of_action', title: 'Mechanism of action' },
  { key: 'warnings', title: 'Warnings' }, { key: 'warnings_and_cautions', title: 'Warnings & precautions' },
  { key: 'boxed_warning', title: 'Boxed warnings' }, { key: 'contraindications', title: 'Contraindications' },
  { key: 'adverse_reactions', title: 'Adverse reactions' }, { key: 'drug_interactions', title: 'Drug interactions (label text)' },
  { key: 'dosage_and_administration', title: 'Dosage & administration' }, { key: 'pregnancy', title: 'Pregnancy' },
  { key: 'use_in_specific_populations', title: 'Use in specific populations' },
];

export default function MedicineExplorer() {
  const [term, setTerm] = useState(''); const [results, setResults] = useState<DrugLabel[]>([]); const [selected, setSelected] = useState<DrugLabel | null>(null); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  async function search() { if (!term.trim()) { setError('Enter a brand name, generic name or active ingredient.'); return; } setLoading(true); setError(''); setSelected(null); try { setResults(await searchDrugLabels(term)); } catch { setError('The public FDA label service could not be reached. Check your connection and try again.'); } finally { setLoading(false); } }
  return <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
    <Link href="/" style={s.back}>‹ Home</Link><Brand size={38} /><Text style={s.eyebrow}>MEDICINE INFORMATION</Text><Text style={s.title}>Medicine Explorer</Text>
    <Text style={s.copy}>Look up individual medicine label records, including ingredients, uses, warnings and other available sections. This is a separate information tool alongside prescription review.</Text>
    <TextInput value={term} onChangeText={setTerm} onSubmitEditing={search} returnKeyType="search" placeholder="Brand, generic or ingredient name" placeholderTextColor="#81908A" style={s.input} />
    <Pressable accessibilityRole="button" onPress={search} disabled={loading} style={s.searchButton}><Text style={s.searchText}>{loading ? 'Searching…' : 'Search medicine labels  →'}</Text></Pressable>
    {loading ? <ActivityIndicator color="#83A4FF" style={{ margin: 18 }} /> : null}{error ? <Text style={s.error}>{error}</Text> : null}
    {selected ? <View style={s.detailCard}><Pressable onPress={() => setSelected(null)}><Text style={s.back}>← Back to results</Text></Pressable><Text style={s.resultTitle}>{getLabelName(selected)}</Text>
      <Text style={s.meta}>Generic: {selected.openfda?.generic_name?.join(', ') || 'Not listed'}</Text><Text style={s.meta}>Ingredient: {selected.openfda?.substance_name?.join(', ') || 'Not listed'}</Text>
      <Text style={s.meta}>Manufacturer: {selected.openfda?.manufacturer_name?.join(', ') || 'Not listed'}</Text><Text style={s.meta}>Route: {selected.openfda?.route?.join(', ') || 'Not listed'}</Text>
      {sections.map(section => { const value = getLabelText(selected[section.key] as string[] | undefined); return value ? <View key={section.key} style={s.section}><Text style={s.sectionTitle}>{section.title}</Text><Text style={s.sectionBody}>{value}</Text></View> : null; })}
      <Text style={s.source}>Source: US FDA openFDA drug-label API. Label records may be incomplete, product-specific or outdated. Check the original package and a qualified professional.</Text></View> : results.map((item, index) => <Pressable key={item.id || String(index)} onPress={() => setSelected(item)} style={s.resultRow}><View style={{ flex: 1 }}><Text style={s.resultTitle}>{getLabelName(item)}</Text><Text style={s.meta}>{item.openfda?.generic_name?.[0] || item.openfda?.substance_name?.[0] || 'Ingredient not listed'} · {item.openfda?.manufacturer_name?.[0] || 'Manufacturer not listed'}</Text></View><Text style={s.arrow}>›</Text></Pressable>)}
    {!loading && !error && !selected && results.length === 0 ? <Text style={s.hint}>Search uses the public US FDA openFDA database. Try a generic name such as metformin. A missing result does not mean a medicine is safe or unsafe.</Text> : null}
    <View style={s.warning}><Text style={s.warningTitle}>Important safety limitation</Text><Text style={s.copy}>This feature is for information only. FDA label lookup is not an Indian medicine registry, a validated interaction checker, a prescription validator or a clinical recommendation. It does not establish whether a medicine is suitable for you. Do not start, stop, change or substitute treatment based on this screen. Confirm details with a pharmacist or prescriber.</Text></View>
  </ScrollView>;
}
const s = StyleSheet.create({ page:{padding:22,paddingTop:42,paddingBottom:48,gap:13,backgroundColor:'#070A10',flexGrow:1},back:{color:'#A7B9FF',fontWeight:'800',fontSize:13},eyebrow:{color:'#8FA7FF',fontSize:10,fontWeight:'900',letterSpacing:1.5,marginTop:8},title:{color:'#FFF',fontSize:29,fontWeight:'900'},copy:{color:'#B1BAC9',fontSize:12,lineHeight:19},input:{backgroundColor:'#111927',borderWidth:1,borderColor:'#34425A',color:'#FFF',padding:15,borderRadius:12,marginTop:8},searchButton:{backgroundColor:'#496DE0',padding:15,borderRadius:12,alignItems:'center'},searchText:{color:'#FFF',fontWeight:'900'},error:{color:'#FF9C91',fontSize:13},hint:{color:'#8995A8',fontSize:12,lineHeight:19,paddingVertical:10},resultRow:{flexDirection:'row',alignItems:'center',backgroundColor:'#111927',borderWidth:1,borderColor:'#263248',padding:15,borderRadius:12,gap:12},resultTitle:{color:'#FFF',fontSize:16,fontWeight:'900'},meta:{color:'#8E9AAF',fontSize:11,lineHeight:17,marginTop:4},arrow:{color:'#A7B9FF',fontSize:24},detailCard:{backgroundColor:'#111927',borderWidth:1,borderColor:'#263248',borderRadius:14,padding:15,gap:8,marginTop:6},section:{borderTopWidth:1,borderTopColor:'#29364A',paddingTop:12,marginTop:5,gap:6},sectionTitle:{color:'#A7B9FF',fontSize:13,fontWeight:'900'},sectionBody:{color:'#C1C9D5',fontSize:12,lineHeight:19},source:{color:'#8490A3',fontSize:10,lineHeight:16,marginTop:10},warning:{backgroundColor:'#2A2418',borderColor:'#574629',borderWidth:1,padding:14,borderRadius:12,gap:7,marginTop:16},warningTitle:{color:'#F0C77A',fontSize:13,fontWeight:'900'} });