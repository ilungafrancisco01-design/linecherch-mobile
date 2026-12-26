import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert, ActivityIndicator, Image, Linking, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons as Icone } from '@expo/vector-icons';
import { THEMES, PALETTES, ORANGE, ROUGE, ThemeChoix, creerStyles } from './theme';
import { auth, db } from './firebase';
import Messages from './Messages';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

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

  // Apparence : le choix est gardé sur le téléphone
  const systeme = useColorScheme();
  const [theme, setTheme] = useState<ThemeChoix>('Clair');
  useEffect(() => { AsyncStorage.getItem('theme').then(v => { if (v && THEMES.includes(v as ThemeChoix)) setTheme(v as ThemeChoix); }); }, []);
  const choisirTheme = (c: ThemeChoix) => { setTheme(c); AsyncStorage.setItem('theme', c); };
  const p = PALETTES[theme === 'Système' ? (systeme === 'dark' ? 'Sombre' : 'Clair') : theme];
  const s = creerStyles(p);

  const titre = (t: string) => (
    <View style={s.titreSection}><View style={s.barre} /><Text style={[s.texte, { fontSize: 18 }]}>{t}</Text></View>
  );
  const listeVideos = videos.length === 0
    ? <View style={s.carte}><Text style={s.discret}>Aucune vidéo pour le moment.</Text></View>
    : videos.map(v => (
      <TouchableOpacity key={v.id} style={s.carte} onPress={() => Linking.openURL('https://www.youtube.com/watch?v=' + v.youtubeId)}>
        <Image source={{ uri: 'https://img.youtube.com/vi/' + v.youtubeId + '/hqdefault.jpg' }} style={s.miniature} />
        <Text style={[s.texte, { fontWeight: 'bold', marginTop: 8 }]}>{v.titre}</Text>
      </TouchableOpacity>
    ));

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setChargement(false); }), []);

  useEffect(() => {
    if (!user) return;
    // Inscrit le membre dans l'annuaire de la messagerie
    if (user.displayName) setDoc(doc(db, 'users', user.uid), { nom: user.displayName }, { merge: true }).catch(() => {});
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
        await setDoc(doc(db, 'users', r.user.uid), { nom: nom.trim() || 'Membre' }, { merge: true });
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

  if (chargement) return <View style={s.centre}><ActivityIndicator size="large" color={p.principal} /></View>;

  const champ = { style: s.champ, placeholderTextColor: p.discret };

  if (!user) return (
    <ScrollView contentContainerStyle={s.auth} keyboardShouldPersistTaps="handled">
      <View style={s.logoCercle}><Icone name="cross" size={60} color={p.principal} /></View>
      <Text style={s.titreAuth}>Bienvenue sur la plateforme LineCherch</Text>
      {inscription && <TextInput {...champ} placeholder="Ton nom complet" value={nom} onChangeText={setNom} />}
      <TextInput {...champ} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput {...champ} placeholder="Mot de passe (6 caractères min.)" secureTextEntry value={mdp} onChangeText={setMdp} />
      <TouchableOpacity style={s.bouton} onPress={entrer}>
        <Text style={s.boutonTexte}>{inscription ? "Créer mon compte" : "Se connecter"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setInscription(!inscription)}>
        <Text style={s.lien}>{inscription ? "J'ai déjà un compte" : "Pas encore de compte ? S'inscrire"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const bas = [
    { nom: 'Accueil', icone: 'home-outline' },
    { nom: 'Pour vous', icone: 'account-group-outline' },
    { nom: 'Messages', icone: 'message-text-outline' },
    { nom: 'Médias', icone: 'youtube' },
    { nom: 'Dons', icone: 'hand-heart-outline' },
  ] as const;

  return (
    <View style={{ flex: 1, backgroundColor: p.fond }}>
      <View style={s.entete}>
        <View style={s.miniLogo}><Icone name="cross" size={26} color={p.principal} /></View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: p.principal, fontWeight: 'bold' }}>LINE CHERCH</Text>
          <Text style={{ color: p.discret, fontSize: 12 }}>Bienvenue chez vous</Text>
        </View>
        <Icone name="bell-outline" size={26} color={p.principal} />
        <TouchableOpacity style={s.reglage} onPress={() => setEcran('Paramètres')}>
          <Icone name="cog-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {ecran === 'Messages' ? <Messages user={user} p={p} /> : <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        {ecran === 'Accueil' && (
          <View>
            <View style={s.banniere}>
              <View style={s.grandLogo}><Icone name="cross" size={66} color="#0055D4" /></View>
              <Text style={{ color: '#fff', marginTop: 12 }}>Bienvenue</Text>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>LineCherch</Text>
            </View>

            <View style={s.verset}>
              <View style={s.ligne}>
                <Icone name="format-quote-close" size={24} color={p.principal} />
                <Text style={{ color: p.principal, fontWeight: 'bold', marginLeft: 8 }}>VERSET DU JOUR</Text>
              </View>
              <Text style={[s.texte, { fontSize: 17, marginTop: 10, lineHeight: 25 }]}>{verset.texte}</Text>
              <Text style={{ color: p.principal, fontWeight: 'bold', textAlign: 'right', marginTop: 10, fontSize: 13 }}>{verset.ref} • LSG</Text>
            </View>

            {titre('Les événements')}
            {evenements.length === 0
              ? <View style={s.carte}><Text style={s.discret}>Aucun événement annoncé pour le moment.</Text></View>
              : evenements.map(e => (
                <View key={e.id} style={s.carte}>
                  <Text style={[s.texte, { fontWeight: 'bold', fontSize: 16 }]}>{e.titre}</Text>
                  <Text style={{ color: ORANGE, fontWeight: 'bold', marginTop: 4 }}>{e.date}</Text>
                  {!!e.lieu && <Text style={{ color: p.discret, marginTop: 2 }}>{e.lieu}</Text>}
                </View>
              ))}

            {titre('Les dernières vidéos')}
            {listeVideos}
            <View style={{ height: 20 }} />
          </View>
        )}

        {ecran === 'Pour vous' && (
          <View>
            <View style={s.carte}>
              <Text style={[s.texte, { fontWeight: 'bold', marginBottom: 8 }]}>Bonjour {user.displayName || 'Membre'}</Text>
              <TextInput {...champ} placeholder="Partage une parole, un témoignage..." multiline value={texte} onChangeText={setTexte} />
              <TouchableOpacity style={s.bouton} onPress={publier}><Text style={s.boutonTexte}>Publier</Text></TouchableOpacity>
            </View>
            {posts.map(post => {
              const aime = post.likes?.includes(user.uid);
              return (
                <View key={post.id} style={s.carte}>
                  <Text style={{ fontWeight: 'bold', color: p.principal }}>{post.auteur}</Text>
                  <Text style={[s.texte, { marginVertical: 8, fontSize: 16 }]}>{post.texte}</Text>
                  <View style={[s.ligne, { justifyContent: 'space-between' }]}>
                    <TouchableOpacity style={s.ligne} onPress={() => aimer(post)}>
                      <Icone name={aime ? 'thumb-up' : 'thumb-up-outline'} size={20} color={aime ? p.principal : p.discret} />
                      <Text style={{ color: aime ? p.principal : p.discret, fontWeight: 'bold', marginLeft: 6 }}>J'aime ({post.likes?.length || 0})</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.ligne} onPress={() => setOuvert(ouvert === post.id ? null : post.id)}>
                      <Icone name="comment-outline" size={20} color={p.discret} />
                      <Text style={{ color: p.discret, fontWeight: 'bold', marginLeft: 6 }}>Commentaires ({post.commentaires?.length || 0})</Text>
                    </TouchableOpacity>
                  </View>
                  {ouvert === post.id && (
                    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: p.bord, paddingTop: 10 }}>
                      {(post.commentaires || []).map((c: any, i: number) => (
                        <View key={i} style={s.commentaire}>
                          <Text style={{ fontWeight: 'bold', color: p.principal, fontSize: 13 }}>{c.auteur}</Text>
                          <Text style={s.texte}>{c.texte}</Text>
                        </View>
                      ))}
                      <TextInput {...champ} placeholder="Écris un commentaire..."
                        value={commentaires[post.id] || ''}
                        onChangeText={(t) => setCommentaires({ ...commentaires, [post.id]: t })} />
                      <TouchableOpacity style={s.bouton} onPress={() => commenter(post)}>
                        <Text style={s.boutonTexte}>Commenter</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {ecran === 'Médias' && <View>{titre('Toutes les vidéos')}{listeVideos}</View>}

        {ecran === 'Dons' && (
          <View style={s.carte}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: p.principal }}>Faire un don</Text>
            <Text style={[s.texte, { marginTop: 10, lineHeight: 22 }]}>« Que chacun donne comme il l'a résolu en son cœur. » 2 Corinthiens 9:7</Text>
            {['M-Pesa', 'Airtel Money', 'Orange Money'].map(m => <Text key={m} style={[s.texte, { marginTop: 8, fontWeight: 'bold' }]}>{m} : à compléter</Text>)}
          </View>
        )}

        {ecran === 'Paramètres' && (
          <View>
            {titre('Apparence')}
            <View style={s.carte}>
              {THEMES.map(c => (
                <TouchableOpacity key={c} style={[s.ligne, { paddingVertical: 10 }]} onPress={() => choisirTheme(c)}>
                  <Icone name={theme === c ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={p.principal} />
                  <Text style={[s.texte, { marginLeft: 12, fontSize: 16 }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={s.carte}>
              <Text style={[s.texte, { marginBottom: 12 }]}>{user.displayName || 'Membre'} • {user.email}</Text>
              <TouchableOpacity style={[s.bouton, { backgroundColor: ROUGE, marginBottom: 0 }]} onPress={() => { setEcran('Accueil'); signOut(auth); }}>
                <Text style={s.boutonTexte}>Se déconnecter</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>}

      <View style={s.bas}>
        {bas.map(b => (
          <TouchableOpacity key={b.nom} style={s.basItem} onPress={() => setEcran(b.nom)}>
            <View style={[s.pastille, ecran === b.nom && { backgroundColor: p.indicateur }]}>
              <Icone name={b.icone} size={24} color={ecran === b.nom ? p.principal : p.discret} />
            </View>
            <Text style={{ fontSize: 11, color: ecran === b.nom ? p.principal : p.discret }}>{b.nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
