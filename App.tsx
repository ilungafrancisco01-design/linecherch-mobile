import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert, ActivityIndicator, Image, Linking } from 'react-native';
import { auth, db } from './firebase';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const BLEU = '#0B4DB3';
const BLEU2 = '#1565D8';
const OR = '#F5A301';
const ROUGE = '#E53935';

const VERSETS = [
  { texte: "Voici, oh! qu'il est agréable, qu'il est doux Pour des frères de demeurer ensemble!", ref: 'Psaume 133:1' },
  { texte: "L'Éternel est mon berger: je ne manquerai de rien.", ref: 'Psaume 23:1' },
  { texte: "Je puis tout par celui qui me fortifie.", ref: 'Philippiens 4:13' },
  { texte: "Car Dieu a tant aimé le monde qu'il a donné son Fils unique.", ref: 'Jean 3:16' },
  { texte: "Ne crains rien, car je suis avec toi.", ref: 'Ésaïe 41:10' },
  { texte: "Remets ton sort à l'Éternel, et il te soutiendra.", ref: 'Psaume 55:22' },
  { texte: "Soyez toujours joyeux. Priez sans cesse.", ref: '1 Thessaloniciens 5:16-17' },
];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [chargement, setChargement] = useState(true);
  const [ecran, setEcran] = useState('Accueil');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [inscription, setInscription] = useState(false);
  const [texte, setTexte] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [evenements, setEvenements] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [commentaires, setCommentaires] = useState<any>({});

  const verset = VERSETS[new Date().getDay()];

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setChargement(false); }), []);

  useEffect(() => {
    if (!user) return;
    const u1 = onSnapshot(query(collection(db, 'posts'), orderBy('createdAt', 'desc')),
      (s) => setPosts(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u2 = onSnapshot(collection(db, 'evenements'),
      (s) => setEvenements(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(collection(db, 'videos'),
      (s) => setVideos(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); };
  }, [user]);

  const entrer = async () => {
    try {
      if (inscription) {
        const r = await createUserWithEmailAndPassword(auth, email.trim(), mdp);
        await updateProfile(r.user, { displayName: nom.trim() || 'Membre' });
      } else await signInWithEmailAndPassword(auth, email.trim(), mdp);
    } catch (e: any) { Alert.alert('Erreur', e.message); }
  };

  const publier = async () => {
    if (!texte.trim()) return;
    await addDoc(collection(db, 'posts'), {
      auteur: user.displayName || 'Membre', auteurId: user.uid,
      texte: texte.trim(), likes: [], commentaires: [], createdAt: serverTimestamp(),
    });
    setTexte('');
  };

  const aimer = async (p: any) => {
    const ref = doc(db, 'posts', p.id);
    if (p.likes?.includes(user.uid)) await updateDoc(ref, { likes: arrayRemove(user.uid) });
    else await updateDoc(ref, { likes: arrayUnion(user.uid) });
  };

  const commenter = async (p: any) => {
    const t = (commentaires[p.id] || '').trim();
    if (!t) return;
    await updateDoc(doc(db, 'posts', p.id), {
      commentaires: arrayUnion({ auteur: user.displayName || 'Membre', texte: t, date: Date.now() })
    });
    setCommentaires({ ...commentaires, [p.id]: '' });
  };

  if (chargement) return <View style={s.centre}><ActivityIndicator size="large" color={BLEU} /></View>;

  if (!user) return (
    <ScrollView contentContainerStyle={s.auth}>
      <View style={s.logoCercle}><Text style={{ fontSize: 44 }}>🔥✝️</Text></View>
      <Text style={s.logo}>LINE CHERCH</Text>
      <Text style={s.sous}>Bienvenue chez vous 🙏</Text>
      {inscription && <TextInput style={s.champ} placeholder="Ton nom complet" value={nom} onChangeText={setNom} />}
      <TextInput style={s.champ} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={s.champ} placeholder="Mot de passe (6 caractères min.)" secureTextEntry value={mdp} onChangeText={setMdp} />
      <TouchableOpacity style={s.bouton} onPress={entrer}>
        <Text style={s.boutonTexte}>{inscription ? "Créer mon compte" : "Se connecter"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setInscription(!inscription)}>
        <Text style={s.lien}>{inscription ? "J'ai déjà un compte" : "Pas encore de compte ? S'inscrire"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const bas = [
    { nom: 'Accueil', icone: '🏠' },
    { nom: 'Pour vous', icone: '👥' },
    { nom: 'Dons', icone: '🤲' },
    { nom: 'Médias', icone: '▶️' },
    { nom: 'Direct', icone: '📺' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#EEF4FB' }}>
      <View style={s.entete}>
        <View style={s.miniLogo}><Text style={{ fontSize: 18 }}>🔥✝️</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: BLEU, fontWeight: 'bold' }}>LINE CHERCH</Text>
          <Text style={{ color: '#888', fontSize: 12 }}>Bienvenue chez vous</Text>
        </View>
        <Text style={{ fontSize: 20, marginRight: 14 }}>🔔</Text>
        <TouchableOpacity style={s.reglage} onPress={() => signOut(auth)}><Text style={{ fontSize: 18 }}>⚙️</Text></TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {ecran === 'Accueil' && (
          <View>
            <View style={s.banniere}>
              <View style={s.grandLogo}><Text style={{ fontSize: 56 }}>🔥✝️</Text></View>
              <Text style={{ color: '#CFE3FF', marginTop: 12 }}>Bienvenue</Text>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: 'bold' }}>LINE CHERCH</Text>
            </View>

            <View style={s.carte}>
              <Text style={{ color: BLEU, fontWeight: 'bold' }}>❝ VERSET DU JOUR</Text>
              <Text style={{ fontSize: 16, marginTop: 10, lineHeight: 23 }}>{verset.texte}</Text>
              <Text style={{ color: BLEU2, fontWeight: 'bold', textAlign: 'right', marginTop: 8 }}>{verset.ref} • LSG</Text>
            </View>

            <Text style={s.section}>▎Les événements</Text>
            {evenements.length === 0
              ? <View style={s.carte}><Text style={{ color: '#999', textAlign: 'center' }}>Aucun événement annoncé pour le moment.</Text></View>
              : evenements.map(e => (
                <View key={e.id} style={s.carte}>
                  <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{e.titre}</Text>
                  <Text style={{ color: OR, fontWeight: 'bold', marginTop: 4 }}>📅 {e.date}</Text>
                  {!!e.lieu && <Text style={{ color: '#555', marginTop: 2 }}>📍 {e.lieu}</Text>}
                </View>
              ))}

            <Text style={s.section}>▎Les dernières vidéos</Text>
            {videos.length === 0
              ? <View style={s.carte}><Text style={{ color: '#999', textAlign: 'center' }}>Aucune vidéo pour le moment.</Text></View>
              : videos.map(v => (
                <TouchableOpacity key={v.id} style={s.carte} onPress={() => Linking.openURL('https://www.youtube.com/watch?v=' + v.youtubeId)}>
                  <Image source={{ uri: 'https://img.youtube.com/vi/' + v.youtubeId + '/hqdefault.jpg' }} style={s.miniature} />
                  <Text style={{ fontWeight: 'bold', marginTop: 8 }}>▶️ {v.titre}</Text>
                </TouchableOpacity>
              ))}
            <View style={{ height: 16 }} />
          </View>
        )}

        {ecran === 'Pour vous' && (
          <View>
            <View style={s.carte}>
              <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Bonjour {user.displayName || 'Membre'} 👋</Text>
              <TextInput style={s.champ} placeholder="Partage une parole, un témoignage..." multiline value={texte} onChangeText={setTexte} />
              <TouchableOpacity style={s.bouton} onPress={publier}><Text style={s.boutonTexte}>Publier</Text></TouchableOpacity>
            </View>
            {posts.map(p => (
              <View key={p.id} style={s.carte}>
                <Text style={{ fontWeight: 'bold', color: BLEU }}>{p.auteur}</Text>
                <Text style={{ marginVertical: 8, fontSize: 16 }}>{p.texte}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TouchableOpacity onPress={() => aimer(p)}>
                    <Text style={{ color: p.likes?.includes(user.uid) ? BLEU2 : '#65676B', fontWeight: 'bold' }}>👍 J'aime ({p.likes?.length || 0})</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setOuvert(ouvert === p.id ? null : p.id)}>
                    <Text style={{ color: '#65676B', fontWeight: 'bold' }}>💬 Commentaires ({p.commentaires?.length || 0})</Text>
                  </TouchableOpacity>
                </View>
                {ouvert === p.id && (
                  <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#E4E6EB', paddingTop: 10 }}>
                    {(p.commentaires || []).map((c: any, i: number) => (
                      <View key={i} style={s.commentaire}>
                        <Text style={{ fontWeight: 'bold', color: BLEU, fontSize: 13 }}>{c.auteur}</Text>
                        <Text>{c.texte}</Text>
                      </View>
                    ))}
                    <TextInput style={s.champ} placeholder="Écris un commentaire..."
                      value={commentaires[p.id] || ''}
                      onChangeText={(t) => setCommentaires({ ...commentaires, [p.id]: t })} />
                    <TouchableOpacity style={s.bouton} onPress={() => commenter(p)}>
                      <Text style={s.boutonTexte}>Commenter</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {ecran === 'Dons' && (
          <View style={s.carte}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: BLEU }}>🤲 Faire un don</Text>
            <Text style={{ marginTop: 10, lineHeight: 22 }}>« Que chacun donne comme il l'a résolu en son cœur. » 2 Corinthiens 9:7</Text>
            <Text style={{ marginTop: 14, fontWeight: 'bold' }}>M-Pesa : à compléter</Text>
            <Text style={{ marginTop: 6, fontWeight: 'bold' }}>Airtel Money : à compléter</Text>
            <Text style={{ marginTop: 6, fontWeight: 'bold' }}>Orange Money : à compléter</Text>
          </View>
        )}

        {ecran === 'Médias' && (
          <View>
            <Text style={s.section}>▎Toutes les vidéos</Text>
            {videos.length === 0
              ? <View style={s.carte}><Text style={{ color: '#999', textAlign: 'center' }}>Aucune vidéo pour le moment.</Text></View>
              : videos.map(v => (
                <TouchableOpacity key={v.id} style={s.carte} onPress={() => Linking.openURL('https://www.youtube.com/watch?v=' + v.youtubeId)}>
                  <Image source={{ uri: 'https://img.youtube.com/vi/' + v.youtubeId + '/hqdefault.jpg' }} style={s.miniature} />
                  <Text style={{ fontWeight: 'bold', marginTop: 8 }}>▶️ {v.titre}</Text>
                </TouchableOpacity>
              ))}
          </View>
        )}

        {ecran === 'Direct' && (
          <View style={s.carte}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: ROUGE }}>🔴 Direct</Text>
            <Text style={{ marginTop: 10, color: '#555' }}>Aucun culte en direct pour le moment. Reviens dimanche 🙏</Text>
          </View>
        )}
      </ScrollView>

      <View style={s.bas}>
        {bas.map(b => (
          <TouchableOpacity key={b.nom} style={[s.basItem, ecran === b.nom && s.basActif]} onPress={() => setEcran(b.nom)}>
            <Text style={{ fontSize: 20 }}>{b.icone}</Text>
            <Text style={{ fontSize: 11, color: ecran === b.nom ? BLEU : '#666', fontWeight: ecran === b.nom ? 'bold' : 'normal' }}>{b.nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  auth: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  logoCercle: { alignSelf: 'center', width: 110, height: 110, borderRadius: 55, backgroundColor: '#EEF4FB', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  logo: { fontSize: 32, fontWeight: 'bold', color: BLEU, textAlign: 'center' },
  sous: { textAlign: 'center', color: '#888', marginBottom: 30 },
  champ: { borderWidth: 1, borderColor: '#CCD0D5', borderRadius: 8, padding: 12, marginBottom: 12, backgroundColor: '#fff' },
  bouton: { backgroundColor: BLEU2, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 12 },
  boutonTexte: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  lien: { color: BLEU2, textAlign: 'center', fontWeight: 'bold' },
  entete: { backgroundColor: '#fff', paddingTop: 38, padding: 12, flexDirection: 'row', alignItems: 'center' },
  miniLogo: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EEF4FB', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  reglage: { width: 42, height: 42, borderRadius: 21, backgroundColor: ROUGE, justifyContent: 'center', alignItems: 'center' },
  banniere: { backgroundColor: BLEU, alignItems: 'center', paddingVertical: 26 },
  grandLogo: { width: 130, height: 130, borderRadius: 65, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  carte: { backgroundColor: '#fff', marginHorizontal: 14, marginTop: 14, padding: 16, borderRadius: 14 },
  section: { fontSize: 18, color: '#333', marginLeft: 14, marginTop: 20 },
  miniature: { width: '100%', height: 190, borderRadius: 12 },
  commentaire: { backgroundColor: '#F0F2F5', borderRadius: 10, padding: 10, marginBottom: 8 },
  bas: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#E4E6EB' },
  basItem: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 20 },
  basActif: { backgroundColor: '#DCE9FA' },
});
