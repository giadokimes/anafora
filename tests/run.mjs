// Έλεγχοι παλινδρόμησης (χρυσά σενάρια) για την εφαρμογή Αναφοράς Α.Τ. Καλαμαριάς.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<script src="(data\/[^"]+)"><\/script>/g, (m, f) =>
  '<script>\n' + fs.readFileSync(path.join(ROOT, f), 'utf8') + '\n</script>');

const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/scrollTo|Not implemented/i.test(e.message)) console.error('JSDOM:', e.message); });
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'https://local.test/',
  virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; }
});
const w = dom.window;
const ev = code => w.eval(code);
const J = code => JSON.parse(ev('JSON.stringify(' + code + ')'));

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ok   ' + name); }
  catch (e) { fail++; console.error('  FAIL ' + name + '\n       ' + e.message); }
}
function parse(raw) {
  ev('S.inc=[newInc()];S.fl={};S.inc[0].raw=' + JSON.stringify(raw) + ';parseInc(0);');
  return J('S.inc[0]');
}

console.log('— Parser (F-01/F-02/F-03/F-04/F-05) —');
t('F-01: μετά το «άτομο ένα» τα πεδία συμβάντος μένουν στο συμβάν', () => {
  const I = parse('σήμα 145 άφιξη 22 20 οδός Σοφούλη 57 περιγραφή φασαρία ενέργειες μεταβήκαμε άτομο ένα επώνυμο παπαδοπουλος όνομα γιωργος κατάστημα Σκλαβενίτης σήμα 999');
  assert.equal(I.sima, '999');
  assert.equal(I.katastima, 'Σούπερ Μάρκετ Σκλαβενίτης (Εθν. Αντιστάσεως)');
  assert.equal(I.dief, 'Θεμιστοκλή Σοφούλη 57');
  assert.equal(I.persons[0].epon, 'ΠΑΠΑΔΟΠΟΥΛΟΣ');
  assert.equal(I.persons[0].sima, undefined);
  assert.equal(I.persons[0].katastima, undefined);
});
t('F-02: «άτομο τρία» γράφει στο τρίτο άτομο χωρίς να σβήσει το πρώτο', () => {
  const I = parse('άτομο ένα επώνυμο παπαδόπουλος άτομο τρία επώνυμο νικολάου');
  assert.equal(I.persons.length, 3);
  assert.equal(I.persons[0].epon, 'ΠΑΠΑΔΟΠΟΥΛΟΣ');
  assert.equal(I.persons[1].epon, '');
  assert.equal(I.persons[2].epon, 'ΝΙΚΟΛΑΟΥ');
});
t('F-03: «παράβαση» μέσα σε «ενέργειες» δεν κόβει το κείμενο', () => {
  const I = parse('σήμα 145 ενέργειες μεταβήκαμε στο σημείο και βεβαιώσαμε παράβαση του ΚΟΚ σε βάρος του οδηγού');
  assert.equal(I.energeies, 'μεταβήκαμε στο σημείο και βεβαιώσαμε παράβαση του ΚΟΚ σε βάρος του οδηγού');
});
t('F-03: «παράβαση διπλή σειρά» μετά από ενέργειες επιλέγει παράβαση', () => {
  const I = parse('σήμα 145 ενέργειες βεβαιώσαμε παράβαση διπλή σειρά');
  assert.deepEqual(I.viol, [3]);
});
t('F-04: λεκτικός αριθμός οδού (Σοφούλη πενήντα επτά → 57)', () => {
  const I = parse('οδός Σοφούλη πενήντα επτά');
  assert.equal(I.dief, 'Θεμιστοκλή Σοφούλη 57');
});
t('F-04: λεκτικός αριθμός σήματος', () => {
  const I = parse('σήμα εκατό σαράντα πέντε');
  assert.equal(I.sima, '145');
});
t('F-05: τέσσερα οχήματα', () => {
  const I = parse('όχημα ένα πινακίδα ινε 4521 όχημα δύο πινακίδα αβγ 1234 όχημα τρία πινακίδα εζη 9999 όχημα τέσσερα πινακίδα ηθι 5555');
  assert.deepEqual(I.vh.map(h => h.pl), ['ΙΝΕ-4521', 'ΑΒΓ-1234', 'ΕΖΗ-9999', 'ΗΘΙ-5555']);
});
t('τηλέφωνο ατόμου → persons[i].til, εκτός ατόμου → tilk', () => {
  let I = parse('άτομο ένα επώνυμο παπαδόπουλος όνομα γιώργος τηλέφωνο 6971234567');
  assert.equal(I.persons[0].til, '6971234567');
  I = parse('τηλέφωνο καλούντος 6971234567');
  assert.equal(I.tilk, '6971234567');
});
t('προσαγωγή/σύλληψη γράφονται μόνο σε άτομο', () => {
  let I = parse('άτομο δύο επώνυμο λάμπρου προσαγωγή σύλληψη');
  assert.equal(I.persons[1].prosag, true);
  assert.equal(I.persons[1].syll, true);
  I = parse('προσαγωγή');
  assert.equal(I.prosag, undefined);
});
t('άτομο ένα χωρίς ετικέτα δεν γράφει επώνυμο στο συμβάν', () => {
  const I = parse('επώνυμο παπαδόπουλος');
  assert.equal(I.epon, undefined);
});

console.log('— Κατάσταση / τύποι —');
t('νέο συμβάν: τύπος κενός (δεν μετρά ως «κλήση» άνευ δήλωσης)', () => {
  ev('S.inc=[newInc()];S.sum={};');
  assert.equal(ev('S.inc[0].typos'), '');
  assert.equal(ev('auto().klis'), 0);
});
t('normInc: μετανάστευση παλιού σχήματος p1/p2 → persons', () => {
  const I = J("normInc({p1:{epon:'Α'},p2:{epon:'Β'},vh:[]})");
  assert.equal(I.persons.length, 2);
  assert.equal(I.persons[0].epon, 'Α');
  assert.equal(I.persons[1].epon, 'Β');
  assert.equal(I.p1, undefined);
});

console.log('— Οδηγός Gboard —');
t('guide: βήμα σήματος γράφει 145 και προχωρά', () => {
  ev('S.inc=[newInc()];gOpen(0);');
  ev("document.querySelector('#gd [data-g=\"sima\"]').value='εκατό σαράντα πέντε';gNext();");
  assert.equal(ev('S.inc[0].sima'), '145');
  assert.equal(ev('gS.step'), 1);
});
t('guide: βήμα ατόμου με ετικέτες', () => {
  ev('S.inc=[newInc()];gOpen(0);gS.step=gS.steps.findIndex(s=>s.person===0);gRender();');
  ev("document.querySelector('#gd [data-gperson]').value='επώνυμο παπαδόπουλος όνομα γιώργος ταυτότητα αε 123456';gNext();");
  assert.equal(ev('S.inc[0].persons[0].epon'), 'ΠΑΠΑΔΟΠΟΥΛΟΣ');
  assert.equal(ev('S.inc[0].persons[0].adt'), 'ΑΕ 123456');
});
t('guide: βήμα οχήματος', () => {
  ev('S.inc=[newInc()];gOpen(0);gAddVeh();gRender();');
  ev("document.querySelector('#gd [data-gveh]').value='πινακίδα ιώτα νι έψιλον 4521 μάρκα τογιότα χρώμα λευκό';gNext();");
  assert.equal(ev('S.inc[0].vh[0].pl'), 'ΙΝΕ-4521');
  assert.equal(ev('S.inc[0].vh[0].mk'), 'ΤΟΓΙΟΤΑ');
  assert.equal(ev('S.inc[0].vh[0].xr'), 'ΛΕΥΚΟ');
});

console.log('— Έντυπο / έλεγχοι —');
t('sheet: εμφανίζει άτομα και παραβάσεις, χωρίς ποσά ως βέβαια', () => {
  ev("S.inc=[newInc()];S.inc[0].sima='145';S.inc[0].dief='Θεμιστοκλή Σοφούλη 57';S.inc[0].persons[0].epon='ΠΑΠΑΔΟΠΟΥΛΟΣ';S.inc[0].viol=[3];S.ck={p:[],v:[],k:[]};S.obs='';S.free='';");
  const html = ev('sheet()');
  assert.ok(html.includes('ΠΑΠΑΔΟΠΟΥΛΟΣ'));
  assert.ok(html.includes('Παράβαση: Διπλή σειρά'));
  assert.ok(!html.includes('30€ + 10ημ.άδ.'));
  assert.ok(html.includes('ΝΟΜΙΚΗ ΣΗΜΕΙΩΣΗ (ΚΟΚ)'));
});
t('sheet: escape HTML στα ονόματα', () => {
  ev("S.inc=[newInc()];S.inc[0].persons[0].epon='<img src=x onerror=alert(1)>';");
  const html = ev('sheet()');
  assert.ok(!html.includes('<img src=x'));
});
t('checkDraft: εντοπίζει περιεχόμενο προσχεδίου', () => {
  assert.equal(ev("draftHas({inc:[{raw:'',sima:'',persons:[{epon:'Α'}]}]})"), true);
  assert.equal(ev("draftHas({inc:[{raw:'',sima:'',persons:[{}]}]})"), false);
});
t('crit(): αριθμεί άτομα από τη λίστα persons', () => {
  ev("S.inc=[newInc()];S.inc[0].persons[0].epon='Α';S.inc[0].persons[1].adt='ΑΕ 123456';");
  const a = J('crit()');
  assert.equal(a.length, 2);
});
t('δεδομένα: καμία ομάδα διπλών οδών με αντεστραμμένη ονομασία', () => {
  const names = J('ODOI.map(o=>o.name)');
  assert.equal(names.length, 825);
  const keys = new Set(names.map(n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').split(' ').sort().join(' ')));
  assert.equal(keys.size, names.length);
});
t('δεδομένα: κανένα οδό/κατάστημα δεν έχει κενό όνομα', () => {
  assert.ok(J('ODOI.every(o=>o.name&&o.norm)'));
  assert.ok(J('KATASTIMATA.every(k=>k.name)'));
});

console.log(`\n${pass} πέρασαν, ${fail} απέτυχαν`);
dom.window.close();
process.exit(fail ? 1 : 0);
