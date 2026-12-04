import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { RxMark } from '../components/Brand';
import { listReviews, type SavedReview } from '../services/localHistory';

const ONBOARDING_KEY = 'rxcheck.home.onboarding.v1';
const slides = [
  { title: 'Understand your medicines', body: 'RxCheck reads prescription text on your phone and organises medicine details for review.' },
  { title: 'What RxCheck does not do', body: 'It does not diagnose, prescribe, or certify that a medicine combination is safe. Always confirm medicines and findings with a pharmacist or doctor.' },
  { title: 'Check every detail', body: 'OCR can misread handwriting, medicine names and doses. Compare every extracted value with the original prescription.' },
];

type FeatureCardProps = {
  title: string;
  description: string;
  kind: 'scan' | 'text' | 'lookup' | 'report' | 'intelligence';
  onPress: () => void;
};

function FeatureArtwork({ kind }: { kind: FeatureCardProps['kind'] }) {
  if (kind === 'scan') return (
    <View style={[s.art, s.scanArt]}>
      <View style={s.phoneFrame}>
        <View style={s.phoneTop}><View style={s.cameraDot} /><Text style={s.tinyLabel}>PRESCRIPTION</Text></View>
        <View style={s.paperLine} /><View style={[s.paperLine, { width: '72%' }]} />
        <View style={[s.paperLine, { width: '88%' }]} /><View style={[s.paperLine, { width: '58%' }]} />
        <View style={s.scanCorners}><Text style={s.scanGlyph}>⌗</Text></View>
      </View>
      <View style={s.artPill}><Text style={s.artPillText}>＋ ADD PHOTO</Text></View>
    </View>
  );
  if (kind === 'text') return (
    <View style={[s.art, s.textArt]}>
      <View style={s.document}>
        <Text style={s.docHeading}>Extracted details</Text>
        {['Medicine name', 'Strength', 'Dose', 'Frequency'].map((label, i) => (
          <View key={label} style={s.docRow}><Text style={s.docLabel}>{label}</Text><View style={[s.docValue, { width: i === 0 ? 74 : 46 }]} /></View>
        ))}
        <View style={s.verifiedTag}><Text style={s.verifiedText}>UNVERIFIED OCR</Text></View>
      </View>
    </View>
  );
  if (kind === 'lookup' || kind === 'intelligence') return (
    <View style={[s.art, s.lookupArt]}>
      <View style={s.lookupPhone}>
        <View style={s.lookupHeader}><Text style={s.lookupHeaderText}>Rx</Text><Text style={s.lookupHeaderText}>LABEL LOOKUP</Text></View>
        <View style={s.medCapsule}><View style={s.capsuleHalf} /><View style={s.capsuleOther} /></View>
        <Text style={s.lookupMed}>Medicine label</Text>
        <View style={s.lookupLine} /><View style={[s.lookupLine, { width: '68%' }]} />
        <View style={s.lookupChip}><Text style={s.lookupChipText}>OPENFDA SOURCE</Text></View>
      </View>
      <View style={s.lookupBubble}><Text style={s.bubbleText}>Rx</Text></View>
    </View>
  );
  return (
    <View style={[s.art, s.reportArt]}>
      <View style={s.reportSheet}>
        <View style={s.reportTop}><View style={s.reportMark}><Text style={s.reportMarkText}>Rx</Text></View><View style={s.reportTopLines}><View style={s.reportLine} /><View style={[s.reportLine, { width: '65%' }]} /></View></View>
        <Text style={s.reportHeading}>REVIEW SUMMARY</Text>
        {[0, 1, 2].map(i => <View key={i} style={s.reportRow}><View style={s.reportBullet} /><View style={[s.reportLine, { width: i === 1 ? '58%' : '76%' }]} /><View style={s.reportStatus} /></View>)}
        <View style={s.pdfTag}><Text style={s.pdfTagText}>PDF</Text></View>
      </View>
    </View>
  );
}

function FeatureCard({ title, description, kind, onPress }: FeatureCardProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title + '. ' + description} onPress={onPress} style={({ pressed }) => [s.card, pressed && s.cardPressed]}>
      <FeatureArtwork kind={kind} />
      <View style={s.cardCopy}>
        <Text style={s.cardTitle}>{title}</Text>
        <Text style={s.cardDescription}>{description}</Text>
        <Text style={s.cardAction}>OPEN FEATURE  ↗</Text>
      </View>
    </Pressable>
  );
}

export default function Home() {
  const router = useRouter();
  const [resume, setResume] = useState<SavedReview | null>(null);
  const [onboarding, setOnboarding] = useState(false);
  const [slide, setSlide] = useState(0);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const rows = await listReviews();
      setResume(rows.find(row => row.status === 'Draft') || null);
    } catch { setResume(null); }
    try {
      const seen = await SecureStore.getItemAsync(ONBOARDING_KEY);
      if (!seen) setOnboarding(true);
    } catch { /* onboarding can be opened again from Settings */ }
    setReady(true);
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  async function finishOnboarding() {
    try { await SecureStore.setItemAsync(ONBOARDING_KEY, 'complete'); } catch {}
    setOnboarding(false);
  }

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.brand}>
            <RxMark size={42} />
            <View><Text style={s.logo}>RxCheck</Text><Text style={s.tagline}>PRESCRIPTION + MEDICINE INTELLIGENCE</Text></View>
          </View>
          <View style={s.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="History" onPress={() => router.push('/history')} style={s.headerButton}><Text style={s.headerIcon}>◷</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} style={s.headerButton}><Text style={s.headerIcon}>⚙</Text></Pressable>
          </View>
        </View>

        <View style={s.intro}>
          <Text style={s.eyebrow}>YOUR MEDICINE WORKSPACE</Text>
          <Text style={s.heading}>What you can do</Text>
          <Text style={s.subheading}>Use RxCheck in two ways: review prescriptions and investigate individual medicine information from public FDA labels.</Text>
        </View>

        {resume ? (
          <Pressable onPress={() => router.push({ pathname: '/manual', params: { resumeId: resume.id } })} style={s.resume}>
            <View style={s.resumeIcon}><Text style={s.resumeIconText}>↗</Text></View>
            <View style={{ flex: 1 }}><Text style={s.resumeEyebrow}>UNFINISHED REVIEW</Text><Text style={s.resumeTitle}>Continue your last check</Text><Text style={s.resumeDetail}>{Array.isArray(resume.medicines) ? resume.medicines.length : 0} medicine entries · {resume.title}</Text></View>
            <Text style={s.resumeArrow}>›</Text>
          </Pressable>
        ) : null}

        <View style={s.grid}>
          <FeatureCard kind="scan" title="Prescription scanner" description="Capture a prescription photo or choose images." onPress={() => router.push('/scan')} />
          <FeatureCard kind="text" title="Text recognition" description="Read printed text and try experimental handwriting OCR." onPress={() => router.push('/scan')} />
          <FeatureCard kind="lookup" title="Medicine lookup" description="Retrieve individual medicine label information." onPress={() => router.push('/interactions')} />
          <FeatureCard kind="report" title="Final report" description="Review medicine details and prepare a PDF for professional review." onPress={() => router.push('/manual')} />
          <FeatureCard kind="intelligence" title="Medicine intelligence" description="Investigate ingredients, uses, pharmacology and official label warnings." onPress={() => router.push('/medicine-intelligence')} />
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/scan')} style={s.primary}>
          <Text style={s.primaryIcon}>▧</Text><Text style={s.primaryText}>Start a prescription review</Text><Text style={s.primaryArrow}>→</Text>
        </Pressable>

        <View style={s.privacy}>
          <Text style={s.privacyIcon}>⌑</Text>
          <Text style={s.privacyText}>Prescription images and OCR are processed on this device. Medicine names are sent to openFDA only when you use label lookup.</Text>
        </View>
        <Text style={s.safety}>RxCheck is an informational prototype, not a medical device. It does not diagnose, prescribe or confirm that medicines are safe. Verify all details with a qualified pharmacist or prescriber.</Text>
      </ScrollView>

      <Modal visible={onboarding && ready} transparent animationType="fade" onRequestClose={finishOnboarding}>
        <View style={s.modalBackdrop}><View style={s.modalCard}>
          <Text style={s.modalKicker}>WELCOME TO RXCHECK · {slide + 1} OF 3</Text>
          <Text style={s.modalTitle}>{slides[slide].title}</Text>
          <Text style={s.modalBody}>{slides[slide].body}</Text>
          <View style={s.modalActions}>{slide > 0 ? <Pressable onPress={() => setSlide(v => v - 1)} style={s.modalBack}><Text style={s.modalBackText}>Back</Text></Pressable> : <View />}
            <Pressable onPress={() => slide === 2 ? finishOnboarding() : setSlide(v => v + 1)} style={s.modalNext}><Text style={s.modalNextText}>{slide === 2 ? 'Get started' : 'Next'}</Text></Pressable></View>
          <Pressable onPress={finishOnboarding} style={s.skip}><Text style={s.skipText}>Skip introduction</Text></Pressable>
        </View></View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#05070B' },
  page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30, gap: 22 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', letterSpacing: -0.8 },
  tagline: { color: '#8993A5', fontSize: 8, fontWeight: '800', letterSpacing: 1.15, marginTop: 3 },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerButton: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, borderColor: '#263144', backgroundColor: '#101725', alignItems: 'center', justifyContent: 'center' },
  headerIcon: { color: '#E7ECF5', fontSize: 20 },
  intro: { gap: 7, marginTop: 3 },
  eyebrow: { color: '#7D9BFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.6 },
  heading: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: -1.1 },
  subheading: { color: '#A5AFBE', fontSize: 13, lineHeight: 20, maxWidth: 440 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 17 },
  card: { width: '48.2%', borderRadius: 19, overflow: 'hidden', backgroundColor: '#111927', borderWidth: 1, borderColor: '#263248' },
  cardPressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  art: { height: 142, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  scanArt: { backgroundColor: '#304DB6' },
  phoneFrame: { width: 94, height: 119, backgroundColor: '#F8FAFF', borderRadius: 13, padding: 12, gap: 9, alignItems: 'flex-start', elevation: 8, transform: [{ rotate: '-5deg' }] },
  phoneTop: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
  cameraDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#6078D9' },
  tinyLabel: { color: '#52617A', fontSize: 6, fontWeight: '900', letterSpacing: 0.6 },
  paperLine: { height: 4, width: '92%', backgroundColor: '#D8E0EF', borderRadius: 4 },
  scanCorners: { position: 'absolute', right: 7, bottom: 7, width: 28, height: 28, borderRadius: 8, backgroundColor: '#DCE7FF', alignItems: 'center', justifyContent: 'center' },
  scanGlyph: { color: '#3157C8', fontSize: 22, fontWeight: '900' },
  artPill: { position: 'absolute', bottom: 10, right: 9, backgroundColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 },
  artPillText: { color: '#3455B9', fontSize: 7, fontWeight: '900' },
  textArt: { backgroundColor: '#F0F3F9' },
  document: { width: 136, height: 115, backgroundColor: '#FFFFFF', borderRadius: 10, padding: 10, elevation: 6, gap: 6, transform: [{ rotate: '2deg' }] },
  docHeading: { color: '#17243A', fontSize: 9, fontWeight: '900', marginBottom: 2 },
  docRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  docLabel: { color: '#758198', fontSize: 7 },
  docValue: { height: 8, borderRadius: 3, backgroundColor: '#C8ECDD' },
  verifiedTag: { alignSelf: 'flex-start', marginTop: 3, backgroundColor: '#FFF0D5', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  verifiedText: { color: '#94651B', fontSize: 6, fontWeight: '900' },
  lookupArt: { backgroundColor: '#18243B' },
  lookupPhone: { width: 119, height: 120, backgroundColor: '#F8FAFF', borderRadius: 14, padding: 10, alignItems: 'flex-start', gap: 7, elevation: 8 },
  lookupHeader: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  lookupHeaderText: { color: '#334D9A', fontSize: 7, fontWeight: '900' },
  medCapsule: { flexDirection: 'row', width: 40, height: 17, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#C5D1E9', transform: [{ rotate: '-25deg' }] },
  capsuleHalf: { flex: 1, backgroundColor: '#86A6F4' },
  capsuleOther: { flex: 1, backgroundColor: '#FFFFFF' },
  lookupMed: { color: '#1E2B43', fontSize: 8, fontWeight: '900' },
  lookupLine: { width: '88%', height: 4, borderRadius: 3, backgroundColor: '#DCE3EF' },
  lookupChip: { backgroundColor: '#DDF2E8', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  lookupChipText: { color: '#26775A', fontSize: 6, fontWeight: '900' },
  lookupBubble: { position: 'absolute', right: 23, bottom: 15, width: 30, height: 30, borderRadius: 15, backgroundColor: '#5478E6', borderWidth: 3, borderColor: '#18243B', alignItems: 'center', justifyContent: 'center' },
  bubbleText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  reportArt: { backgroundColor: '#E8EDF5' },
  reportSheet: { width: 130, height: 118, backgroundColor: '#FFFFFF', borderRadius: 8, padding: 10, gap: 7, elevation: 7, transform: [{ rotate: '-3deg' }] },
  reportTop: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  reportMark: { width: 20, height: 20, borderRadius: 6, backgroundColor: '#176F68', alignItems: 'center', justifyContent: 'center' },
  reportMarkText: { color: '#FFFFFF', fontSize: 7, fontWeight: '900' },
  reportTopLines: { flex: 1, gap: 4 },
  reportLine: { height: 4, width: '80%', backgroundColor: '#D8E0EA', borderRadius: 3 },
  reportHeading: { color: '#394760', fontSize: 7, fontWeight: '900', letterSpacing: 0.7, marginTop: 2 },
  reportRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  reportBullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#5478E6' },
  reportStatus: { width: 15, height: 7, borderRadius: 4, backgroundColor: '#CBEBDD', marginLeft: 'auto' },
  pdfTag: { position: 'absolute', right: 7, bottom: 7, backgroundColor: '#DCE7FF', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 3 },
  pdfTagText: { color: '#3157C8', fontSize: 7, fontWeight: '900' },
  cardCopy: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 13, gap: 6 },
  cardTitle: { color: '#FFFFFF', fontSize: 15, lineHeight: 19, fontWeight: '900', letterSpacing: -0.25 },
  cardDescription: { color: '#A8B2C2', fontSize: 11, lineHeight: 16, minHeight: 48 },
  cardAction: { color: '#91A9FF', fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginTop: 2 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, borderRadius: 14, backgroundColor: '#142A2A', borderWidth: 1, borderColor: '#27665C' },
  resumeIcon: { width: 35, height: 35, borderRadius: 11, backgroundColor: '#1B554C', alignItems: 'center', justifyContent: 'center' },
  resumeIconText: { color: '#A5F2DD', fontSize: 20, fontWeight: '900' },
  resumeEyebrow: { color: '#79D8BE', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  resumeTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', marginTop: 2 },
  resumeDetail: { color: '#A8B9B4', fontSize: 10, marginTop: 2 },
  resumeArrow: { color: '#A5F2DD', fontSize: 25 },
  primary: { minHeight: 54, borderRadius: 13, backgroundColor: '#496DE0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  primaryIcon: { color: '#FFFFFF', fontSize: 19 },
  primaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', flex: 1, textAlign: 'center' },
  primaryArrow: { color: '#FFFFFF', fontSize: 19, fontWeight: '900' },
  privacy: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', backgroundColor: '#101725', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#263248' },
  privacyIcon: { color: '#8FA7FF', fontSize: 18, fontWeight: '900' },
  privacyText: { color: '#A8B2C2', fontSize: 10, lineHeight: 16, flex: 1 },
  safety: { color: '#778397', fontSize: 9, lineHeight: 14, textAlign: 'center', paddingHorizontal: 5 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.78)', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: '#151E2D', padding: 22, borderRadius: 18, borderWidth: 1, borderColor: '#34445E', gap: 15 },
  modalKicker: { fontSize: 10, fontWeight: '900', letterSpacing: 1, color: '#91A9FF' },
  modalTitle: { fontSize: 23, fontWeight: '900', color: '#FFFFFF' },
  modalBody: { fontSize: 14, lineHeight: 22, color: '#B5C0D0' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalBack: { padding: 12 },
  modalBackText: { color: '#A5B6FF', fontWeight: '800' },
  modalNext: { backgroundColor: '#496DE0', paddingHorizontal: 22, paddingVertical: 13, borderRadius: 10 },
  modalNextText: { color: '#FFFFFF', fontWeight: '900' },
  skip: { alignItems: 'center', padding: 6 },
  skipText: { color: '#94A0B3' },
});
