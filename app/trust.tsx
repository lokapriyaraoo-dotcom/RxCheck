import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Brand } from '../components/Brand';
import { assessTrustReadiness, createTrustReview, trustStatusLabel, type TrustReview } from '../services/trust';

const STORAGE_KEY = 'rxcheck.trust.review.v1';

function CheckRow({ label, value, onChange }: { label: string; value: boolean; onChange: (next: boolean) => void }) {
  return <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={s.checkRow}>
    <View style={[s.checkBox, value && s.checkBoxOn]}><Text style={s.checkMark}>{value ? '✓' : ''}</Text></View>
    <Text style={s.checkLabel}>{label}</Text>
  </Pressable>;
}

export default function TrustCenter() {
  const [reviewerName, setReviewerName] = useState('');
  const [role, setRole] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [institution, setInstitution] = useState('');
  const [notes, setNotes] = useState('');
  const [checkedOriginalPrescription, setOriginal] = useState(false);
  const [checkedOcrFields, setOcr] = useState(false);
  const [checkedMedicineSources, setSources] = useState(false);
  const [saved, setSaved] = useState<TrustReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY).then(raw => {
      if (raw) {
        try {
          const item = JSON.parse(raw) as TrustReview;
          setSaved(item);
          setReviewerName(item.reviewerName);
          setRole(item.role);
          setRegistrationId(item.registrationId);
          setInstitution(item.institution);
          setNotes(item.notes);
          setOriginal(item.checkedOriginalPrescription);
          setOcr(item.checkedOcrFields);
          setSources(item.checkedMedicineSources);
        } catch { setSaved(null); }
      }
    }).catch(() => Alert.alert('Storage unavailable', 'Trust review could not be loaded from secure local storage.'))
      .finally(() => setLoading(false));
  }, []);

  const draft = { reviewerName, role, registrationId, institution, notes, checkedOriginalPrescription, checkedOcrFields, checkedMedicineSources };
  const readiness = useMemo(() => assessTrustReadiness(draft), [reviewerName, role, registrationId, checkedOriginalPrescription, checkedOcrFields, checkedMedicineSources]);
  async function recordReview() {
    if (!readiness.canRecord) {
      Alert.alert('Complete the review', 'Please complete: ' + readiness.missing.join(', ') + '.');
      return;
    }
    setSaving(true);
    try {
      const record = createTrustReview(draft);
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(record));
      setSaved(record);
      Alert.alert('Review recorded', 'This sign-off is stored on this device only. The professional registration has not been independently verified.');
    } catch {
      Alert.alert('Could not save', 'Secure local storage was unavailable. No sign-off was recorded.');
    } finally { setSaving(false); }
  }
  async function clearReview() {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
      setSaved(null);
      setReviewerName(''); setRole(''); setRegistrationId(''); setInstitution(''); setNotes('');
      setOriginal(false); setOcr(false); setSources(false);
    } catch { Alert.alert('Could not clear', 'The saved review could not be removed.'); }
  }

  return <ScrollView contentContainerStyle={s.page}>
    <Link href="/settings" style={s.back}>‹ Settings</Link>
    <Brand size={38} />
    <Text style={s.title}>Trust & Verification</Text>
    <Text style={s.intro}>A transparent record of human review. RxCheck does not currently connect to a professional registry or independently authenticate licences.</Text>
    <View style={s.statusCard}>
      <Text style={s.statusEyebrow}>CURRENT TRUST STATUS</Text>
      <Text style={s.statusTitle}>{trustStatusLabel(saved)}</Text>
      <Text style={s.body}>A saved sign-off is a local declaration only. It is not a verified badge, clinical approval, prescription validation or safety certificate.</Text>
      {saved ? <Text style={s.date}>Recorded: {new Date(saved.reviewedAt).toLocaleString()}</Text> : null}
    </View>
    <View style={s.card}>
      <Text style={s.section}>REVIEWER DETAILS</Text>
      <Text style={s.label}>Full name *</Text><TextInput value={reviewerName} onChangeText={setReviewerName} placeholder="Reviewer full name" style={s.input} />
      <Text style={s.label}>Professional role *</Text><TextInput value={role} onChangeText={setRole} placeholder="e.g. Registered pharmacist" style={s.input} />
      <Text style={s.label}>Registration / licence number *</Text><TextInput value={registrationId} onChangeText={setRegistrationId} placeholder="Enter registration number" style={s.input} />
      <Text style={s.label}>Institution / pharmacy (optional)</Text><TextInput value={institution} onChangeText={setInstitution} placeholder="Organisation name" style={s.input} />
      <Text style={s.label}>Review notes (optional)</Text><TextInput value={notes} onChangeText={setNotes} placeholder="Record limitations or follow-up needed" multiline style={[s.input, s.multiline]} />
    </View>
    <View style={s.card}>
      <Text style={s.section}>HUMAN REVIEW CHECKLIST *</Text>
      <Text style={s.body}>Only tick an item after checking it against the original prescription and current professional references.</Text>
      <CheckRow label="Original prescription inspected" value={checkedOriginalPrescription} onChange={setOriginal} />
      <CheckRow label="Every OCR medicine name, strength and instruction checked" value={checkedOcrFields} onChange={setOcr} />
      <CheckRow label="Medicine information sources reviewed" value={checkedMedicineSources} onChange={setSources} />
      <Text style={s.missing}>{readiness.missing.length ? 'Still required: ' + readiness.missing.join(' · ') : 'All required fields are complete.'}</Text>
      <Pressable disabled={loading || saving} onPress={recordReview} style={[s.primary, (loading || saving) && s.disabled]}><Text style={s.primaryText}>{saving ? 'Saving…' : 'Record local review sign-off'}</Text></Pressable>
      {saved ? <Pressable onPress={clearReview} style={s.clear}><Text style={s.clearText}>Clear saved sign-off</Text></Pressable> : null}
    </View>
    <View style={s.warning}><Text style={s.warningTitle}>What is not verified</Text><Text style={s.body}>• Professional identity and registration status{ '\n' }• Prescription authenticity or prescriber authority{ '\n' }• Clinical accuracy, medicine interactions or dose safety{ '\n' }• Whether a pharmacist has reviewed the live prescription outside this device</Text></View>
    <Text style={s.foot}>Privacy: this review record is stored in encrypted device secure storage. It is not uploaded to RxCheck servers. Do not share registration details unless you are authorised to do so.</Text>
  </ScrollView>;
}

const s = StyleSheet.create({
  page:{padding:22,paddingTop:42,paddingBottom:36,gap:14,backgroundColor:'#F4F7F3'},
  back:{color:'#0E6E63',fontWeight:'800'}, title:{fontSize:28,fontWeight:'900',color:'#172B28'},
  intro:{fontSize:13,lineHeight:20,color:'#62716B'}, statusCard:{backgroundColor:'#FFF2DC',padding:15,borderRadius:12,gap:7},
  statusEyebrow:{fontSize:10,fontWeight:'900',letterSpacing:1,color:'#94600C'},statusTitle:{fontSize:16,fontWeight:'900',color:'#754B12'},
  date:{fontSize:11,color:'#754B12'},card:{backgroundColor:'#FFF',padding:15,borderRadius:12,borderWidth:1,borderColor:'#E0E7E1',gap:9},
  section:{fontSize:12,fontWeight:'900',letterSpacing:1,color:'#0E6E63'},label:{fontSize:12,fontWeight:'800',color:'#344640'},
  input:{backgroundColor:'#F8FAF8',borderWidth:1,borderColor:'#DDE5DF',borderRadius:8,padding:11,fontSize:14,color:'#172B28'},
  multiline:{minHeight:76,textAlignVertical:'top'},body:{fontSize:12,lineHeight:19,color:'#62716B'},
  checkRow:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:6},checkBox:{width:22,height:22,borderRadius:6,borderWidth:1.5,borderColor:'#9AA9A1',alignItems:'center',justifyContent:'center'},
  checkBoxOn:{backgroundColor:'#0E6E63',borderColor:'#0E6E63'},checkMark:{color:'#FFF',fontWeight:'900'},checkLabel:{flex:1,fontSize:13,color:'#263C36'},
  missing:{fontSize:11,lineHeight:17,color:'#94600C'},primary:{backgroundColor:'#0E6E63',padding:14,borderRadius:9,alignItems:'center'},
  disabled:{opacity:.55},primaryText:{color:'#FFF',fontWeight:'900'},clear:{alignItems:'center',padding:8},clearText:{color:'#A33B36',fontWeight:'800'},
  warning:{backgroundColor:'#FFF2DC',padding:15,borderRadius:12,gap:8},warningTitle:{fontSize:15,fontWeight:'900',color:'#754B12'},
  foot:{fontSize:11,lineHeight:17,color:'#77837D'}
});
