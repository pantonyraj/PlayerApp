import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

const COLORS = {
  primary: '#1F6FEB',      // main blue
  headerBg: '#0E4AB3',     // deeper blue for header
  headerText: '#1F6FEB',
  cellBorder: '#E6EDF8',
  cellBg: '#FFFFFF',
  metaBg: '#F2F6FF',
  totalBg: '#EAF4FF',
  altRowBg: '#FBFCFF',
  pageBg: '#F7F9FC',
  btnBg: '#0B2545',
};

const ALLOWED_TOTALS = [240, 360, 420];

export default function PlayerApp() {
  const [step, setStep] = useState<'select' | 'enter' | 'score'>('select');
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [names, setNames] = useState<string[]>([]);
  const [rounds, setRounds] = useState<Array<Record<string, any>>>([]);
  const [invalidRows, setInvalidRows] = useState<Set<number>>(new Set());
  const [invalidCols, setInvalidCols] = useState<Set<number>>(new Set());

  const [maxTotal, setMaxTotal] = useState<number>(240);
  const [maxTotalInput, setMaxTotalInput] = useState<string>(String(240));
  const MAX_ROUNDS = 50;

  useEffect(() => {
    setNames(Array(playerCount).fill(''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerCount]);

  const startEnterNames = (n: number) => {
    setPlayerCount(n);
    setStep('enter');
  };

  const onChangeMaxTotalInput = (text: string) => {
    // allow only digits
    const cleaned = text.replace(/[^0-9]/g, '');
    setMaxTotalInput(cleaned);
    const num = parseInt(cleaned, 10);
    if ((!Number.isNaN(num) && num > 0 )) setMaxTotal(num);
  };

  const setMaxTotalPreset = (v: number) => {
    setMaxTotal(v);
    setMaxTotalInput(String(v));
  };

  const updateName = (i: number, v: string) => {
    const next = [...names];
    next[i] = v;
    setNames(next);
  };

  const swapNames = (i: number, j: number) => {
    if (i < 0 || j < 0 || i >= names.length || j >= names.length) return;
    const next = [...names];
    [next[i], next[j]] = [next[j], next[i]];
    setNames(next);
  };

  const beginScoring = () => {
    if (names.some((s) => s.trim() === '')) {
      Alert.alert('Please fill all names');
      return;
    }
    if (!ALLOWED_TOTALS.includes(maxTotal)) {
      Alert.alert('Invalid total', `Please choose a total score limit of ${ALLOWED_TOTALS.join(', ')}`);
      return;
    }
    setRounds([{}]);
    setStep('score');
  };

  const addRound = () => {
    if (rounds.length >= MAX_ROUNDS) {
      Alert.alert('Limit reached', `Max ${MAX_ROUNDS} rounds`);
      return;
    }
    setRounds([...rounds, {}]);
  };

  const changeScore = (rIdx: number, pIdx: number, text: string) => {
    const value = text === '' ? 0 : parseInt(text, 10) || 0;
    const next = rounds.map((r) => ({ ...r }));
    next[rIdx] = next[rIdx] || {};
    next[rIdx][pIdx] = value;
    setRounds(next);
    validate(next);
  };

  const changeShuffle = (rIdx: number, text: string) => {
    const next = rounds.map((r) => ({ ...r }));
    next[rIdx] = next[rIdx] || {};
    next[rIdx]['shuffle'] = text;
    setRounds(next);
  };

  const changeJoker = (rIdx: number, ch: string) => {
    const next = rounds.map((r) => ({ ...r }));
    next[rIdx] = next[rIdx] || {};
    next[rIdx]['joker'] = ch;
    setRounds(next);
  };

  const validate = (nextRounds = rounds) => {
    // Only validate column totals (clear any row-based validation)
    const badCols = new Set<number>();

    for (let p = 0; p < names.length; p++) {
      const total = nextRounds.reduce((s, r) => s + (r[p] ?? 0), 0);
      if (total > maxTotal) badCols.add(p);
    }

    setInvalidRows(new Set());
    setInvalidCols(badCols);
  };

  const totalFor = (pIdx: number) => rounds.reduce((s, r) => s + (r[pIdx] ?? 0), 0);

  // --- UI ---
  if (step === 'select') {
    return (
      <SafeAreaView style={s.container}>
        <Text style={s.title}>Choose Number of Players</Text>
        
        <View style={s.grid}>
          {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
            <TouchableOpacity key={n} style={s.option} onPress={() => startEnterNames(n)}>
              <Text style={s.optionText}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.maxTotalContainer}>
          <Text style={s.maxTotalLabel}>Total Score Limit</Text>
          {/* <TextInput
            value={maxTotalInput}
            onChangeText={onChangeMaxTotalInput}
            keyboardType="numeric"
            placeholder="Max per-column total"
            style={s.maxTotalInput}
          /> */}
          <View style={s.presetRow}>
            {[240, 360, 420].map((v) => (
              <TouchableOpacity
                key={v}
                style={[s.presetBtn, maxTotal === v && s.presetBtnActive]}
                onPress={() => setMaxTotalPreset(v)}
              >
                <Text style={[s.presetBtnText, maxTotal === v && s.presetBtnTextActive]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'enter') {
    return (
      <SafeAreaView style={s.container}>
        <Text style={s.title}>Enter Player Name and Choose Order</Text>
        <View style={s.maxTotalDisplay}>
          <Text style={s.maxTotalLabel}>Total Score Limit</Text>
          <Text style={s.maxTotalValue}>{maxTotal}</Text>
        </View>
        <ScrollView contentContainerStyle={s.pad}>
          {names.map((n, i) => (
            <View key={i} style={s.row}>
              <View style={s.badge}><Text style={{ color: '#fff' }}>{i + 1}</Text></View>
              <TextInput value={n} onChangeText={(t) => updateName(i, t)} placeholder={`Player ${i + 1}`} style={s.input} />
              <View style={s.reorder}> 
                <TouchableOpacity onPress={() => swapNames(i, i - 1)} disabled={i === 0} style={s.smallBtn}><Text>↑</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => swapNames(i, i + 1)} disabled={i === names.length - 1} style={s.smallBtn}><Text>↓</Text></TouchableOpacity>
              </View>
            </View>
          ))}

          <View style={s.actions}>
            <TouchableOpacity style={s.btn} onPress={() => setStep('select')}><Text style={s.btnText}>Back</Text></TouchableOpacity>
            <TouchableOpacity style={[s.btn, s.primary]} onPress={beginScoring}><Text style={s.btnText}>Start</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // score screen
  return (
    <SafeAreaView style={[s.container, s.center]}>
      <Text style={s.title}>Score Board</Text>
      <View style={s.infoRow}>
        <View style={s.infoPill}>
          <Text style={s.infoLabel}>Players</Text>
          <Text style={s.infoValue}>{playerCount}</Text>
        </View>
        <View style={s.infoPill}>
          <Text style={s.infoLabel}>Total Limit</Text>
          <Text style={s.infoValue}>{maxTotal}</Text>
        </View>
      </View>
       {/* <ScrollView contentContainerStyle={s.pad}> 
       horizontal contentContainerStyle={{ padding: 8, flexDirection: 'row', justifyContent: 'flex-start' }
       */}
      <ScrollView horizontal contentContainerStyle={{ padding: 8, flexDirection: 'row', justifyContent: 'flex-start' }} > 
        <View>
          <View style={s.headerRow}>
            <View style={s.roundCol}><Text>Round</Text></View>
            {names.map((nm, pi) => (
              <View key={pi} style={[s.cell, invalidCols.has(pi) && s.invalidCol]}>
                <Text style={s.hName}>{nm}</Text>
              </View>
            ))}
            <View style={s.cell}><Text style={s.hName}>Shuffle By</Text></View>
            <View style={s.cell}><Text style={s.hName}>Joker</Text></View>
          </View>

          <ScrollView style={s.rounds}>
            {rounds.map((r, ri) => (
              <View key={ri} style={[s.row, ri % 2 === 1 && s.rowAlt, invalidRows.has(ri) && s.invalidRow]}>
                <View style={s.roundCol}><Text style={s.roundColText}>{ri + 1}</Text></View>
                {names.map((_, pi) => (
                  <View key={pi} style={[s.cell, invalidCols.has(pi) && s.invalidCol]}>
                    <TextInput keyboardType="numeric" style={s.scoreInput} value={r[pi] == null ? '' : String(r[pi])} onChangeText={(t) => changeScore(ri, pi, t)} />
                  </View>
                ))}
                <View style={[s.cell, s.metaCell]}>
                  <TextInput style={s.charInput} value={r['shuffle'] ?? ''} onChangeText={(t) => changeShuffle(ri, t)} placeholder="chars" />
                </View>
                <View style={[s.cell, s.metaCell]}>
                  <TextInput style={s.charInput} value={r['joker'] ?? ''} onChangeText={(t) => changeJoker(ri, t.slice(0, 1))} maxLength={1} placeholder="J" />
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={s.totalRow}>
            <View style={s.roundCol}><Text>Total</Text></View>
            {names.map((_, pi) => (
              <View key={pi} style={[s.cell, invalidCols.has(pi) && s.invalidCol]}>
                <Text>{totalFor(pi)}</Text>
              </View>
            ))}
            <View style={s.cell}><Text>-</Text></View>
            <View style={s.cell}><Text>-</Text></View>
          </View>
        </View>
      </ScrollView>
      <View style={s.actionsRow}>
        <TouchableOpacity style={s.btn} onPress={() => setStep('enter')}><Text>Back</Text></TouchableOpacity>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
        <TouchableOpacity style={[s.btn, s.primary]} onPress={addRound}><Text style={s.btnText}>Add Round</Text></TouchableOpacity>
      </View>
      {(invalidRows.size > 0 || invalidCols.size > 0) && (
        <View style={s.validation}><Text>Validation: some rows/columns invalid</Text></View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.pageBg },
  center: { justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', margin: 12, color: COLORS.btnBg },
  grid: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  option: { backgroundColor: COLORS.primary, padding: 12, margin: 6, borderRadius: 8, minWidth: 48, alignItems: 'center' },
  optionText: { color: '#fff', fontWeight: '700' },
  pad: { padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, minHeight: 48 },
  rowAlt: { backgroundColor: COLORS.altRowBg },
  badge: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, marginRight: 8, justifyContent: 'center', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: COLORS.cellBorder, padding: 8, borderRadius: 6, backgroundColor: COLORS.cellBg },
  reorder: { marginLeft: 8, flexDirection: 'column' },
  smallBtn: { padding: 6, backgroundColor: '#EEF2F7', marginBottom: 4, borderRadius: 4 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  btn: { padding: 12, borderRadius: 8, backgroundColor: COLORS.btnBg },
  primary: { backgroundColor: COLORS.primary },
  btnText: { color: '#fff', fontWeight: '700' },

  /* scoring table styles */
  headerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.headerBg, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 6 },
  hName: { color: COLORS.headerText, fontWeight: '700', textAlign: 'center' },
  roundCol: { width: 70, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.cellBg },
  roundColText: { fontWeight: '700', color: COLORS.btnBg },
  cell: { width: 100, height: 44, borderWidth: 1, borderColor: COLORS.cellBorder, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.cellBg },
  metaCell: { backgroundColor: COLORS.metaBg },
  rounds: { maxHeight: 420 },
  scoreInput: { width: '100%', height: '100%', textAlign: 'center', color: COLORS.btnBg, fontWeight: '600' },
  charInput: { width: '100%', height: '100%', textAlign: 'center', color: COLORS.btnBg, fontWeight: '600' },

  totalRow: { flexDirection: 'row', marginTop: 8, backgroundColor: COLORS.totalBg, paddingVertical: 6, borderRadius: 6 },
  totalText: { fontWeight: '800', color: COLORS.btnBg },

  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  validation: { padding: 10, backgroundColor: '#fff4f4', margin: 12, borderRadius: 6 },
  invalidRow: { backgroundColor: '#FFF6F6' },
  invalidCol: { backgroundColor: '#FFECEC' },
  maxTotalContainer: { alignItems: 'center', marginTop: 12, marginBottom: 18 },
  maxTotalLabel: { marginBottom: 6, color: COLORS.btnBg, fontWeight: '700' },
  maxTotalInput: { borderWidth: 1, borderColor: COLORS.cellBorder, padding: 10, borderRadius: 8, width: 160, backgroundColor: COLORS.cellBg, textAlign: 'center' },
  maxTotalDisplay: { alignItems: 'center', marginBottom: 10 },
  maxTotalValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  presetRow: { flexDirection: 'row', marginTop: 3},
  presetBtn: { paddingHorizontal: 2, paddingVertical: 2, borderRadius: 1, backgroundColor: '#EEF3FF', marginHorizontal: 1 },
  presetBtnActive: { backgroundColor: COLORS.primary },
  presetBtnText: { color: COLORS.btnBg, fontWeight: '700' },
  presetBtnTextActive: { color: '#fff' },

  /* scoring page info */
  infoRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 8, paddingHorizontal: 12 },
  infoPill: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, marginHorizontal: 6, backgroundColor: COLORS.totalBg, borderRadius: 6 },
  infoLabel: { fontSize: 12, color: COLORS.btnBg, fontWeight: '600' },
  infoValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
});