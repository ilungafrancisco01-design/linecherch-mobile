import React, {useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar} from 'react-native';
const BLEU = '#0B3D91';
const OR = '#F5B301';
function Accueil() {
  return (
    <ScrollView style={s.page}>
      <View style={s.verset}>
        <Text style={s.versetTitre}>✝ VERSET DU JOUR</Text>
        <Text style={s.versetTexte}>« Je puis tout par celui qui me fortifie. »</Text>
        <Text style={s.versetRef}>Philippiens 4:13</Text>
      </View>
      <View style={s.rangee}>
        {['📖 Bible','🙏 Prières','👥 Groupes','🎵 Louange'].map(x=>(
          <View key={x} style={s.carte}><Text style={s.carteTexte}>{x}</Text></View>
        ))}
      </View>
      <Text style={s.section}>Publications</Text>
      <View style={s.post}>
        <Text style={s.auteur}>👤 Pasteur Ilunga</Text>
        <Text>Bienvenue sur LineCherch ! Que Dieu vous bénisse 🙏</Text>
        <Text style={s.actions}>❤️ J'aime    💬 Commenter    🔁 Partager</Text>
      </View>
      <View style={s.post}>
        <Text style={s.auteur}>👤 Sœur Marie</Text>
        <Text>Merci Seigneur pour cette journée de grâce ✨</Text>
        <Text style={s.actions}>❤️ J'aime    💬 Commenter    🔁 Partager</Text>
      </View>
    </ScrollView>
  );
}
function EcranSimple({titre, texte}: {titre: string, texte: string}) {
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
    {nom:'Accueil', icone:'🏠'},
    {nom:'Bible', icone:'📖'},
    {nom:'Groupes', icone:'👥'},
    {nom:'Messages', icone:'💬'},
    {nom:'Profil', icone:'👤'},
  ];
  return (
    <View style={s.racine}>
      <StatusBar backgroundColor={BLEU} barStyle="light-content" />
      <View style={s.entete}>
        <Text style={s.logo}>✝ LineCherch</Text>
        <Text style={s.cloche}>🔔</Text>
      </View>
      <View style={{flex:1}}>
        {ecran==='Accueil' && <Accueil />}
        {ecran==='Bible' && <EcranSimple titre="📖 Bible" texte="Les livres de la Bible arrivent à la prochaine étape." />}
        {ecran==='Groupes' && <EcranSimple titre="👥 Groupes" texte="Tes groupes d'église et de prière seront ici." />}
        {ecran==='Messages' && <EcranSimple titre="💬 Messages" texte="Tes conversations seront ici." />}
        {ecran==='Profil' && <EcranSimple titre="👤 Profil" texte="Ton compte LineCherch sera ici." />}
      </View>
      <View style={s.barre}>
        {onglets.map(o=>(
          <TouchableOpacity key={o.nom} style={s.onglet} onPress={()=>setEcran(o.nom)}>
            <Text style={{fontSize:34}}>{o.icone}</Text>
            <Text style={[s.ongletTexte, ecran===o.nom && s.ongletActif]}>{o.nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  racine:{flex:1, backgroundColor:'#F2F4F8'},
  entete:{backgroundColor:BLEU, paddingTop:40, padding:16, flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  logo:{color:'#fff', fontSize:22, fontWeight:'bold'},
  cloche:{fontSize:20},
  page:{flex:1, padding:14},
  verset:{backgroundColor:BLEU, borderRadius:16, padding:18},
  versetTitre:{color:OR, fontWeight:'bold', marginBottom:8},
  versetTexte:{color:'#fff', fontSize:19, fontStyle:'italic'},
  versetRef:{color:'#DCE6F5', marginTop:8, textAlign:'right'},
  rangee:{flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', marginTop:14},
  carte:{backgroundColor:'#fff', width:'48%', borderRadius:14, padding:18, marginBottom:12, alignItems:'center'},
  carteTexte:{fontSize:16, fontWeight:'600'},
  section:{fontSize:18, fontWeight:'bold', marginVertical:8},
  post:{backgroundColor:'#fff', borderRadius:14, padding:16, marginBottom:12},
  auteur:{fontWeight:'bold', marginBottom:6},
  actions:{color:'#666', marginTop:12},
  centre:{flex:1, alignItems:'center', justifyContent:'center', padding:24},
  grandTitre:{fontSize:30, fontWeight:'bold', color:BLEU, marginBottom:10},
  texteGris:{color:'#666', textAlign:'center', fontSize:16},
  barre:{flexDirection:'row', backgroundColor:'#fff', borderTopWidth:2, borderTopColor:'#DDD', paddingVertical:16},
  onglet:{flex:1, alignItems:'center'},
  ongletTexte:{fontSize:14, color:'#888', marginTop:4},
  ongletActif:{color:BLEU, fontWeight:'bold'},
});
