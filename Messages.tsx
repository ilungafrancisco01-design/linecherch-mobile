import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { db } from './firebase';
import { Palette } from './theme';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';

export default function Messages({ user, p }: { user: any; p: Palette }) {
  const s = creerStyles(p);
  const [membres, setMembres] = useState<any[]>([]);
  const [ami, setAmi] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [texte, setTexte] = useState('');
  const liste = useRef<any>(null);

  // Une conversation privée : les deux identifiants, toujours dans le même ordre
  const salon = ami ? [user.uid, ami.id].sort().join('_') : '';

  useEffect(() => onSnapshot(collection(db, 'users'),
    (s) => setMembres(s.docs.map(d => ({ id: d.id, ...(d.data() as any) })).filter(m => m.id !== user.uid)),
    (e) => Alert.alert('Erreur', e.message)), [user.uid]);

  useEffect(() => {
    setMessages([]);
    if (!salon) return;
    return onSnapshot(query(collection(db, 'chats', salon, 'messages'), orderBy('createdAt', 'asc')),
      (s) => setMessages(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => Alert.alert('Erreur', e.message));
  }, [salon]);

  const envoyer = async () => {
    const t = texte.trim();
    if (!t) return;
    setTexte('');
    try {
      await addDoc(collection(db, 'chats', salon, 'messages'), { de: user.uid, texte: t, createdAt: serverTimestamp() });
    } catch (e: any) { setTexte(t); Alert.alert('Erreur', e.message); }
  };

  if (!ami) return (
    <ScrollView style={{ flex: 1 }}>
      <Text style={s.titre}>▎Messagerie</Text>
      {membres.length === 0 && <Text style={s.vide}>Aucun autre membre pour le moment.</Text>}
      {membres.map(m => (
        <TouchableOpacity key={m.id} style={s.membre} onPress={() => setAmi(m)}>
          <View style={s.avatar}><Text style={{ color: '#fff', fontWeight: 'bold' }}>{(m.nom || 'M')[0].toUpperCase()}</Text></View>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: p.texte }}>{m.nom || 'Membre'}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity style={s.retour} onPress={() => setAmi(null)}>
        <Text style={{ color: p.principal, fontWeight: 'bold', fontSize: 16 }}>← {ami.nom || 'Membre'}</Text>
      </TouchableOpacity>
      <ScrollView ref={liste} style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }}
        onContentSizeChange={() => liste.current?.scrollToEnd({ animated: false })}>
        {messages.map(m => (
          <View key={m.id} style={[s.bulle, m.de === user.uid ? s.moi : s.autre]}>
            <Text style={{ color: m.de === user.uid ? '#fff' : p.texte, fontSize: 15 }}>{m.texte}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={s.saisie}>
        <TextInput style={s.champ} placeholder="Écris un message..." placeholderTextColor={p.discret} multiline value={texte} onChangeText={setTexte} />
        <TouchableOpacity style={s.envoyer} onPress={envoyer}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Envoyer</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const creerStyles = (p: Palette) => StyleSheet.create({
  titre: { fontSize: 18, color: p.texte, margin: 14 },
  vide: { textAlign: 'center', color: p.discret, marginTop: 20 },
  membre: { flexDirection: 'row', alignItems: 'center', backgroundColor: p.carte, marginHorizontal: 14, marginBottom: 10, padding: 14, borderRadius: 14 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: p.principal, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  retour: { backgroundColor: p.carte, padding: 14, borderTopWidth: 1, borderTopColor: p.bord },
  bulle: { maxWidth: '80%', padding: 10, borderRadius: 14, marginBottom: 8 },
  moi: { alignSelf: 'flex-end', backgroundColor: p.principal },
  autre: { alignSelf: 'flex-start', backgroundColor: p.carte },
  saisie: { flexDirection: 'row', alignItems: 'flex-end', padding: 8, backgroundColor: p.carte },
  champ: { flex: 1, borderWidth: 1, borderColor: p.bord, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, maxHeight: 100, color: p.texte },
  envoyer: { backgroundColor: p.principal, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 11 },
});
