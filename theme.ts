import { StyleSheet } from 'react-native';

export type Palette = { fond: string; carte: string; texte: string; discret: string; principal: string; indicateur: string; bord: string };
export type ThemeChoix = 'Système' | 'Clair' | 'Sombre' | 'Papier';
export const THEMES: ThemeChoix[] = ['Système', 'Clair', 'Sombre', 'Papier'];

export const PALETTES: Record<'Clair' | 'Sombre' | 'Papier', Palette> = {
  Clair: { fond: '#EFF7FD', carte: '#FFFFFF', texte: '#1F1F1F', discret: '#777777', principal: '#0055D4', indicateur: '#C3DAF7', bord: '#DDE3EA' },
  Sombre: { fond: '#0F172A', carte: '#1E293B', texte: '#E8EEF7', discret: '#93A1B5', principal: '#4C8DF0', indicateur: '#273A5E', bord: '#334155' },
  Papier: { fond: '#F4ECD8', carte: '#FBF5E6', texte: '#3B2F20', discret: '#857560', principal: '#8B5A2B', indicateur: '#E6D5B0', bord: '#DDCCA8' },
};

export const ORANGE = '#FF9800';
export const ROUGE = '#F44336';

export const creerStyles = (p: Palette) => StyleSheet.create({
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: p.fond },
  auth: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 40, backgroundColor: p.carte },
  logoCercle: { alignSelf: 'center', width: 112, height: 112, borderRadius: 56, backgroundColor: p.indicateur, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  titreAuth: { fontSize: 26, fontWeight: 'bold', color: p.texte, textAlign: 'center', marginBottom: 28 },
  champ: { borderWidth: 1, borderColor: p.bord, borderRadius: 12, padding: 12, marginBottom: 12, color: p.texte, backgroundColor: p.carte },
  bouton: { backgroundColor: p.principal, borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12 },
  boutonTexte: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  lien: { color: p.principal, textAlign: 'center', fontWeight: 'bold' },
  entete: { backgroundColor: p.carte, paddingTop: 40, paddingBottom: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  miniLogo: { width: 44, height: 44, borderRadius: 22, backgroundColor: p.indicateur, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  reglage: { width: 42, height: 42, borderRadius: 21, backgroundColor: ROUGE, justifyContent: 'center', alignItems: 'center', marginLeft: 14 },
  banniere: { backgroundColor: p.principal, alignItems: 'center', padding: 24 },
  grandLogo: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  verset: { backgroundColor: p.carte, padding: 18, marginTop: 16 },
  carte: { backgroundColor: p.carte, marginHorizontal: 14, marginTop: 14, padding: 16, borderRadius: 16 },
  texte: { color: p.texte },
  discret: { color: p.discret, textAlign: 'center' },
  ligne: { flexDirection: 'row', alignItems: 'center' },
  titreSection: { flexDirection: 'row', alignItems: 'center', marginLeft: 16, marginTop: 22 },
  barre: { width: 4, height: 22, borderRadius: 2, backgroundColor: ORANGE, marginRight: 10 },
  miniature: { width: '100%', height: 190, borderRadius: 12 },
  commentaire: { backgroundColor: p.fond, borderRadius: 10, padding: 10, marginBottom: 8 },
  bas: { flexDirection: 'row', backgroundColor: p.fond, paddingVertical: 8 },
  basItem: { flex: 1, alignItems: 'center' },
  pastille: { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 16 },
});
