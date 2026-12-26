import React, {useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, TextInput} from 'react-native';
const BLEU = '#0B3D91';
const BLEU2 = '#1565D8';
const OR = '#F5B301';

const MENU = [
  {nom:'Groupes', icone:'👥'}, {nom:'Vidéos', icone:'🎬'},
  {nom:'Événements', icone:'📅'}, {nom:'Bible', icone:'📖'},
  {nom:'Prières', icone:'🙏'}, {nom:'Louange', icone:'🎵'},
  {nom:'Amis', icone:'🤝'}, {nom:'Églises', icone:'⛪'},
];

function Post({nom, heure, texte}: any) {
  const [aime, setAime] = useState(false);
  const [nb, setNb] = useState(24);
  return (
    <View style={s.post}>
      <View style={s.ligne}>
        <View style={s.avatar}><Text style={{fontSize:22}}>👤</Text></View>
        <View>
          <Text style={s.auteur}>{nom}</Text>
          <Text style={s.heure}>{heure} · 🌍 Public</Text>
        </View>
      </View>
      <Text style={s.textePost}>{texte}</Text>
      <Text style={s.compteur}>❤️ {nb}        💬 6 commentaires</Text>
      <View style={s.actions}>
        <TouchableOpacity style={s.action} onPress={()=>{setAime(!aime); setNb(nb + (aime ? -1 : 1));}}>
          <Text style={[s.actionTexte, aime && {color:'#E0245E'}]}>{aime ? '❤️' : '🤍'} J'aime</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action}><Text style={s.actionTexte}>💬 Commenter</Text></TouchableOpacity>
        <TouchableOpacity style={s.action}><Text style={s.actionTexte}>🔁 Partager</Text></TouchableOpacity>
      </View>
    </View>
  );
}

function Accueil({aller}: any) {
  return (
    <ScrollView style={s.page}>
      <View style={s.verset}>
        <Text style={s.versetTitre}>✝ VERSET DU JOUR</Text>
        <Text style={s.versetTexte}>« Je puis tout par celui qui me fortifie. »</Text>
        <Text style={s.versetRef}>Philippiens 4:13</Text>
      </View>
      <View style={s.grille}>
        {MENU.map(m=>(
          <TouchableOpacity key={m.nom} style={s.menuItem} onPress={()=>aller(m.nom)}>
            <View style={s.rond}><Text style={{fontSize:28}}>{m.icone}</Text></View>
            <Text style={s.menuTexte}>{m.nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={s.publier}>
        <View style={s.avatar}><Text style={{fontSize:22}}>👤</Text></View>
        <TextInput style={s.champ} placeholder="Partage une parole, une prière..." placeholderTextColor="#888" />
      </View>
      <Post nom="Pasteur Ilunga" heure="Il y a 2 h" texte="Bienvenue sur LINE CHERCH ! Connectés dans la foi, unis par la Parole 🙏 Que Dieu vous bénisse." />
      <Post nom="Sœur Marie" heure="Il y a 5 h" texte="Merci Seigneur pour cette journée de grâce ✨ « L'Éternel est mon berger, je ne manque de rien. » Psaume 23:1" />
      <Post nom="Frère David" heure="Hier" texte="Culte de louange ce dimanche à 9h, venez nombreux ! 🎵⛪" />
      <View style={{height:20}} />
    </ScrollView>
  );
}

function EcranSimple({titre, texte}: any) {
  return (
    <View style={s.centre}>
      <Text style={s.grandTitre}>{titre}</Text>
      <Text style={s.texteGris}>{texte}</Text>
    </View>
  );
}

export default function App() {
  const [ecran, setEcran] = useState('Accueil');
  const onglets = [
    {nom:'Accueil', icone:'🏠'}, {nom:'Amis', icone:'🤝'},
    {nom:'Vidéos', icone:'🎬'}, {nom:'Messages', icone:'💬'},
    {nom:'Profil', icone:'👤'},
  ];
  const textes: any = {
    'Groupes':'👥 Groupes|Tes groupes d\'église et de prière seront ici.',
    'Vidéos':'🎬 Vidéos|Les prédications et louanges en vidéo seront ici.',
    'Événements':'📅 Événements|Cultes, veillées et conférences seront ici.',
    'Bible':'📖 Bible|Les livres de la Bible arrivent à la prochaine étape.',
    'Prières':'🙏 Prières|Les sujets de prière seront ici.',
    'Louange':'🎵 Louange|Les chants de louange seront ici.',
    'Amis':'🤝 Amis|Tes amis dans la foi seront ici.',
    'Églises':'⛪ Églises|Les églises partenaires seront ici.',
    'Messages':'💬 Messagerie|Tes conversations seront ici.',
    'Profil':'👤 Profil|Ton compte LINE CHERCH sera ici.',
  };
  return (
    <View style={s.racine}>
      <StatusBar backgroundColor={BLEU} barStyle="light-content" />
      <View style={s.entete}>
        <View>
          <Text style={s.logo}>✝ LINE CHERCH</Text>
          <Text style={s.slogan}>Connectés dans la foi, unis par la Parole</Text>
        </View>
        <Text style={{fontSize:24}}>🔔</Text>
      </View>
      <View style={{flex:1}}>
        {ecran==='Accueil'
          ? <Accueil aller={setEcran} />
          : <EcranSimple titre={textes[ecran].split('|')[0]} texte={textes[ecran].split('|')[1]} />}
      </View>
      <View style={s.barre}>
        {onglets.map(o=>(
          <TouchableOpacity key={o.nom} style={s.onglet} onPress={()=>setEcran(o.nom)}>
            <Text style={{fontSize:34}}>{o.icone}</Text>
            <Text style={[s.ongletTexte, ecran===o.nom && s.ongletActif]}>{o.nom}</Text>
            {ecran===o.nom && <View style={s.trait} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  racine:{flex:1, backgroundColor:'#EEF2F9'},
  entete:{backgroundColor:BLEU, paddingTop:42, padding:16, flexDirection:'row', justifyContent:'space-between', alignItems:'center', borderBottomWidth:4, borderBottomColor:OR},
  logo:{color:'#fff', fontSize:23, fontWeight:'bold'},
  slogan:{color:OR, fontSize:12, fontStyle:'italic', marginTop:2},
  page:{flex:1, padding:14},
  verset:{backgroundColor:BLEU2, borderRadius:18, padding:20, borderLeftWidth:6, borderLeftColor:OR},
  versetTitre:{color:OR, fontWeight:'bold', marginBottom:8, letterSpacing:1},
  versetTexte:{color:'#fff', fontSize:20, fontStyle:'italic', lineHeight:28},
  versetRef:{color:'#DCE6F5', marginTop:10, textAlign:'right', fontWeight:'bold'},
  grille:{flexDirection:'row', flexWrap:'wrap', backgroundColor:'#fff', borderRadius:18, paddingVertical:16, marginTop:14},
  menuItem:{width:'25%', alignItems:'center', marginBottom:14},
  rond:{backgroundColor:'#E8EFFB', width:60, height:60, borderRadius:30, alignItems:'center', justifyContent:'center'},
  menuTexte:{fontSize:13, fontWeight:'600', marginTop:6},
  publier:{flexDirection:'row', alignItems:'center', backgroundColor:'#fff', borderRadius:18, padding:12, marginTop:14},
  champ:{flex:1, backgroundColor:'#EEF2F9', borderRadius:24, paddingHorizontal:16, paddingVertical:12, marginLeft:10, fontSize:15},
  post:{backgroundColor:'#fff', borderRadius:18, padding:16, marginTop:14},
  ligne:{flexDirection:'row', alignItems:'center'},
  avatar:{backgroundColor:'#E8EFFB', width:48, height:48, borderRadius:24, alignItems:'center', justifyContent:'center'},
  auteur:{fontWeight:'bold', fontSize:16, marginLeft:10},
  heure:{color:'#888', fontSize:12, marginLeft:10},
  textePost:{fontSize:16, lineHeight:23, marginTop:12},
  compteur:{color:'#666', marginTop:14, fontSize:13},
  actions:{flexDirection:'row', borderTopWidth:1, borderTopColor:'#EEE', marginTop:10, paddingTop:10},
  action:{flex:1, alignItems:'center'},
  actionTexte:{fontSize:14, fontWeight:'600', color:'#555'},
  centre:{flex:1, alignItems:'center', justifyContent:'center', padding:24},
  grandTitre:{fontSize:32, fontWeight:'bold', color:BLEU, marginBottom:10},
  texteGris:{color:'#666', textAlign:'center', fontSize:16, lineHeight:24},
  barre:{flexDirection:'row', backgroundColor:'#fff', borderTopWidth:2, borderTopColor:'#DDD', paddingTop:12, paddingBottom:14},
  onglet:{flex:1, alignItems:'center'},
  ongletTexte:{fontSize:14, color:'#888', marginTop:4},
  ongletActif:{color:BLEU, fontWeight:'bold'},
  trait:{backgroundColor:OR, height:4, width:36, borderRadius:2, marginTop:5},
});
