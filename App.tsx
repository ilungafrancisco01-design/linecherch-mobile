import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { auth, db } from './firebase';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const BLEU = '#0B3D91';
const BLEU2 = '#1565D8';
const OR = '#F5B301';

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
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [commentaires, setCommentaires] = useState<any>({});

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setChargement(false); }), []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [user]);

  const entrer = async () => {
    try {
      if (inscription) {
        const r = await createUserWithEmailAndPassword(auth, email.trim(), mdp);
        await updateProfile(r.user, { displayName: nom.trim() || 'Membre' });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), mdp);
      }
    } catch (e: any) { Alert.alert('Erreur', e.message); }
  };

  const publier = async () => {
    if (!texte.trim()) return;
    await addDoc(collection(db, 'posts'), {
      auteur: user.displayName || 'Membre',
      auteurId: user.uid,
      texte: texte.trim(),
      likes: [],
      commentaires: [],
      createdAt: serverTimestamp(),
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
      commentaires: arrayUnion({
        auteur: user.displayName || 'Membre',
        texte: t,
        date: Date.now(),
      })
    });
    setCommentaires({ ...commentaires, [p.id]: '' });
  };

  if (chargement) return <View style={s.centre}><ActivityIndicator size="large" color={BLEU} /></View>;

  if (!user) return (
    <ScrollView contentContainerStyle={s.auth}>
      <Text style={s.logo}>LINE CHERCH</Text>
      <Text style={s.sous}>La maison de prière connectée 🙏</Text>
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

  const onglets = ['Accueil', 'Groupes', 'Vidéos', 'Événements', 'Plus'];

  return (
    <View style={{ flex: 1, backgroundColor: '#F0F2F5' }}>
      <View style={s.entete}>
        <Text style={s.titre}>LINE CHERCH</Text>
        <TouchableOpacity onPress={() => signOut(auth)}><Text style={{ color: '#fff' }}>Sortir</Text></TouchableOpacity>
      </View>
      <View style={s.onglets}>
        {onglets.map(o => (
          <TouchableOpacity key={o} style={[s.onglet, ecran === o && s.ongletActif]} onPress={() => setEcran(o)}>
            <Text style={{ color: ecran === o ? BLEU2 : '#65676B', fontWeight: 'bold', fontSize: 12 }}>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex: 1 }}>
        {ecran === 'Accueil' && (
          <View>
            <View style={s.carte}>
              <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Bonjour {user.displayName || 'Membre'} 👋</Text>
              <TextInput style={s.champ} placeholder="Partage une parole, un témoignage..." multiline value={texte} onChangeText={setTexte} />
              <TouchableOpacity style={s.bouton} onPress={publier}><Text style={s.boutonTexte}>Publier</Text></TouchableOpacity>
            </View>
            {posts.length === 0 && <Text style={{ textAlign: 'center', margin: 20, color: '#65676B' }}>Aucune publication. Sois le premier 🙏</Text>}
            {posts.map(p => (
              <View key={p.id} style={s.carte}>
                <Text style={{ fontWeight: 'bold', color: BLEU }}>{p.auteur}</Text>
                <Text style={{ marginVertical: 8, fontSize: 16 }}>{p.texte}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TouchableOpacity onPress={() => aimer(p)}>
                    <Text style={{ color: p.likes?.includes(user.uid) ? BLEU2 : '#65676B', fontWeight: 'bold' }}>
                      👍 J'aime ({p.likes?.length || 0})
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setOuvert(ouvert === p.id ? null : p.id)}>
                    <Text style={{ color: '#65676B', fontWeight: 'bold' }}>
                      💬 Commentaires ({p.commentaires?.length || 0})
                    </Text>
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
                    {(p.commentaires || []).length === 0 && (
                      <Text style={{ color: '#65676B', marginBottom: 8 }}>Aucun commentaire. Écris le premier 🙏</Text>
                    )}
                    <TextInput
                      style={s.champ}
                      placeholder="Écris un commentaire..."
                      value={commentaires[p.id] || ''}
                      onChangeText={(t) => setCommentaires({ ...commentaires, [p.id]: t })}
                    />
                    <TouchableOpacity style={s.bouton} onPress={() => commenter(p)}>
                      <Text style={s.boutonTexte}>Commenter</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
        {ecran !== 'Accueil' && (
          <View style={s.carte}><Text style={{ fontSize: 18, fontWeight: 'bold' }}>{ecran}</Text>
          <Text style={{ marginTop: 8, color: '#65676B' }}>Bientôt disponible 🙏</Text></View>
        )}
      </ScrollView>

      <View style={s.bas}>
        {['🏠 Accueil', '👥 Amis', '💬 Messagerie', '👤 Profil'].map(b => (
          <Text key={b} style={{ fontSize: 12, color: BLEU }}>{b}</Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  auth: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  logo: { fontSize: 34, fontWeight: 'bold', color: BLEU, textAlign: 'center' },
  sous: { textAlign: 'center', color: OR, fontWeight: 'bold', marginBottom: 30 },
  champ: { borderWidth: 1, borderColor: '#CCD0D5', borderRadius: 8, padding: 12, marginBottom: 12, backgroundColor: '#fff' },
  bouton: { backgroundColor: BLEU2, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 12 },
  boutonTexte: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  lien: { color: BLEU2, textAlign: 'center', fontWeight: 'bold' },
  entete: { backgroundColor: BLEU, paddingTop: 40, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titre: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  onglets: { flexDirection: 'row', backgroundColor: '#fff' },
  onglet: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  ongletActif: { borderBottomWidth: 3, borderBottomColor: BLEU2 },
  carte: { backgroundColor: '#fff', margin: 10, padding: 14, borderRadius: 10 },
  commentaire: { backgroundColor: '#F0F2F5', borderRadius: 10, padding: 10, marginBottom: 8 },
  bas: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#fff', paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#ddd' },
});
