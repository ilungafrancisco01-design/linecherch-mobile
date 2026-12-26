import React, {useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, TextInput} from 'react-native';
const BLEU = '#0B3D91';
const BLEU2 = '#1565D8';
const OR = '#F5B301';
export default function App() {
  const [ecran, setEcran] = useState('Accueil');
  const [nom, setNom] = useState('Mon Compte');
  const [texte, setTexte] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [ouvert, setOuvert] = useState(-1);
  const [posts, setPosts] = useState([
    {auteur:'Sœur Grâce Mbuyi ✔', heure:'il y a 2 h', texte:'Gloire à Dieu pour Sa fidélité dans ma vie ! Que Sa paix remplisse votre cœur aujourd\'hui. 🙏❤️', likes:2500, aime:false, coms:['Amen ! 🙏','Dieu est fidèle !']},
    {auteur:'Pasteur Emmanuel Tshibangu ✔', heure:'il y a 4 h', texte:'Restons fermes dans la foi, prions sans cesse et avançons ensemble pour la gloire de Dieu. 🙏', likes:1800, aime:false, coms:['Amen Pasteur !']},
  ]);
  const [amis, setAmis] = useState([
    {nom:'Sœur Grâce Mbuyi', etat:'demande'}, {nom:'Frère David Ilunga', etat:'demande'},
    {nom:'Sœur Marie Kalala', etat:'ami'}, {nom:'Pasteur Emmanuel', etat:'ami'},
  ]);
  const [groupes, setGroupes] = useState([
    {nom:'🙏 Prière du matin', membres:'12 450 membres', rejoint:false},
    {nom:'📖 Étude biblique', membres:'8 230 membres', rejoint:false},
    {nom:'🎵 Louange et adoration', membres:'21 900 membres', rejoint:true},
  ]);
  const [messages, setMessages] = useState([
    {de:'Sœur Grâce', texte:'Bonjour frère, que Dieu te bénisse 🙏', moi:false},
    {de:'Moi', texte:'Amen, merci beaucoup !', moi:true},
  ]);
  const [msg, setMsg] = useState('');
  const publier = () => {
    if (!texte.trim()) return;
    setPosts([{auteur:nom, heure:'À l\'instant', texte:texte, likes:0, aime:false, coms:[]}, ...posts]);
    setTexte(''); setEcran('Accueil');
  };
  const aimer = (i:number) => {
    const p = [...posts]; p[i].aime = !p[i].aime; p[i].likes += p[i].aime ? 1 : -1; setPosts(p);
  };
  const commenter = (i:number) => {
    if (!commentaire.trim()) return;
    const p = [...posts]; p[i].coms = [...p[i].coms, nom + ' : ' + commentaire]; setPosts(p); setCommentaire('');
  };
  const haut = ['Accueil','Groupes','Vidéos','Événements','Plus'];
  const iconesHaut:any = {Accueil:'🏠', Groupes:'👥', 'Vidéos':'▶️', 'Événements':'📅', Plus:'•••'};
  return (
    <View style={s.racine}>
      <StatusBar backgroundColor={BLEU} barStyle="light-content" />
      <View style={s.entete}>
        <View>
          <Text style={s.logo}>✝ LINE <Text style={{color:OR}}>CHERCH</Text></Text>
          <Text style={s.slogan}>Connectés dans la foi, unis par la Parole</Text>
        </View>
        <Text style={{fontSize:24}}>🔍  🔔</Text>
      </View>
      <View style={s.barreHaut}>
        {haut.map(h=>(
          <TouchableOpacity key={h} style={s.ongletHaut} onPress={()=>setEcran(h)}>
            <Text style={{fontSize:26}}>{iconesHaut[h]}</Text>
            <Text style={[s.texteHaut, ecran===h && s.actif]}>{h}</Text>
            {ecran===h && <View style={s.trait} />}
          </TouchableOpacity>
        ))}
      </View>
      <View style={{flex:1}}>
      {ecran==='Accueil' && (
        <ScrollView>
          <View style={s.publier}>
            <View style={s.avatar}><Text style={{fontSize:22}}>👤</Text></View>
            <TouchableOpacity style={s.champ} onPress={()=>setEcran('Publier')}>
              <Text style={{color:'#666', fontSize:16}}>Quoi de neuf ?</Text>
            </TouchableOpacity>
            <Text style={{fontSize:24}}>🖼️ 🎥</Text>
          </View>
          <View style={s.verset}>
            <Text style={s.versetTitre}>📖 Verset du jour</Text>
            <Text style={s.versetTexte}>« Car je sais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance. »</Text>
            <Text style={s.versetRef}>Jérémie 29:11</Text>
          </View>
          {posts.map((p,i)=>(
            <View key={i} style={s.post}>
              <View style={s.ligne}>
                <View style={s.avatar}><Text style={{fontSize:22}}>👤</Text></View>
                <View><Text style={s.auteur}>{p.auteur}</Text><Text style={s.heure}>{p.heure} · 🌍</Text></View>
              </View>
              <Text style={s.textePost}>{p.texte}</Text>
              <Text style={s.compteur}>👍❤️ {p.likes}        {p.coms.length} commentaires</Text>
              <View style={s.actions}>
                <TouchableOpacity style={s.action} onPress={()=>aimer(i)}>
                  <Text style={[s.actionTexte, p.aime && {color:BLEU2}]}>👍 J'aime</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.action} onPress={()=>setOuvert(ouvert===i ? -1 : i)}>
                  <Text style={s.actionTexte}>💬 Commenter</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.action}><Text style={s.actionTexte}>↗️ Partager</Text></TouchableOpacity>
              </View>
              {ouvert===i && (
                <View>
                  {p.coms.map((c,j)=><Text key={j} style={s.com}>💬 {c}</Text>)}
                  <View style={s.ligne}>
                    <TextInput style={s.champCom} placeholder="Écris un commentaire..." value={commentaire} onChangeText={setCommentaire} />
                    <TouchableOpacity style={s.bouton} onPress={()=>commenter(i)}><Text style={s.boutonTexte}>Envoyer</Text></TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          ))}
          <View style={{height:20}} />
        </ScrollView>
      )}
      {ecran==='Publier' && (
        <View style={s.page}>
          <Text style={s.titre}>✍️ Créer une publication</Text>
          <TextInput style={s.zone} placeholder="Quoi de neuf ? Partage une parole, une prière, un témoignage..." multiline value={texte} onChangeText={setTexte} />
          <TouchableOpacity style={s.grosBouton} onPress={publier}><Text style={s.grosBoutonTexte}>Publier</Text></TouchableOpacity>
        </View>
      )}
      {ecran==='Amis' && (
        <ScrollView style={s.page}>
          <Text style={s.titre}>🤝 Amis</Text>
          {amis.map((a,i)=>(
            <View key={i} style={s.carte}>
              <View style={s.ligne}><View style={s.avatar}><Text style={{fontSize:22}}>👤</Text></View>
              <Text style={s.auteur}> {a.nom}</Text></View>
              {a.etat==='demande'
                ? <TouchableOpacity style={s.bouton} onPress={()=>{const x=[...amis]; x[i].etat='ami'; setAmis(x);}}>
                    <Text style={s.boutonTexte}>Accepter</Text></TouchableOpacity>
                : <Text style={{color:'green', fontWeight:'bold'}}>✓ Ami</Text>}
            </View>
          ))}
        </ScrollView>
      )}
      {ecran==='Groupes' && (
        <ScrollView style={s.page}>
          <Text style={s.titre}>👥 Groupes</Text>
          {groupes.map((g,i)=>(
            <View key={i} style={s.carte}>
              <View><Text style={s.auteur}>{g.nom}</Text><Text style={s.heure}>{g.membres}</Text></View>
              <TouchableOpacity style={g.rejoint ? s.boutonGris : s.bouton}
                onPress={()=>{const x=[...groupes]; x[i].rejoint=!x[i].rejoint; setGroupes(x);}}>
                <Text style={s.boutonTexte}>{g.rejoint ? 'Membre ✓' : 'Rejoindre'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
      {ecran==='Vidéos' && (
        <ScrollView style={s.page}>
          <Text style={s.titre}>🎬 Vidéos</Text>
          {['▶️ Dieu est Fidèle ! - Louange','▶️ La prière change tout ! - Prédication','▶️ Culte du dimanche en direct'].map(v=>(
            <View key={v} style={s.video}><Text style={s.videoTexte}>{v}</Text></View>
          ))}
        </ScrollView>
      )}
      {ecran==='Événements' && (
        <ScrollView style={s.page}>
          <Text style={s.titre}>📅 Événements</Text>
          {['⛪ Culte de louange - Dimanche 9h','🙏 Veillée de prière - Vendredi 22h','📖 Conférence biblique - Samedi 14h'].map(e=>(
            <View key={e} style={s.carte}><Text style={s.auteur}>{e}</Text></View>
          ))}
        </ScrollView>
      )}
      {ecran==='Messages' && (
        <View style={{flex:1}}>
          <ScrollView style={s.page}>
            <Text style={s.titre}>💬 Messagerie</Text>
            {messages.map((m,i)=>(
              <View key={i} style={[s.bulle, m.moi ? s.bulleMoi : s.bulleAutre]}>
                <Text style={{color:m.moi ? '#fff' : '#000', fontSize:16}}>{m.texte}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={s.barreMsg}>
            <TextInput style={s.champCom} placeholder="Écris un message..." value={msg} onChangeText={setMsg} />
            <TouchableOpacity style={s.bouton} onPress={()=>{if(msg.trim()){setMessages([...messages,{de:'Moi',texte:msg,moi:true}]); setMsg('');}}}>
              <Text style={s.boutonTexte}>Envoyer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {ecran==='Profil' && (
        <ScrollView style={s.page}>
          <View style={{alignItems:'center', marginVertical:16}}>
            <View style={s.grandAvatar}><Text style={{fontSize:50}}>👤</Text></View>
            <Text style={s.titre}>{nom}</Text>
           

            <Text style={s.heure}>✝ Membre de LINE CHERCH</Text>
          </View>
          <Text style={s.auteur}>Changer mon nom :</Text>
          <TextInput style={s.champNom} value={nom} onChangeText={setNom} />
          <Text style={s.texteGris}>Tes publications, tes amis et tes photos seront ici.</Text>
        </ScrollView>
      )}
      {ecran==='Plus' && (
        <ScrollView style={s.page}>
          <Text style={s.titre}>Plus</Text>
          {['Bible','Prières','Louange','Églises','Paramètres'].map(x=>(
            <TouchableOpacity key={x} style={s.carte}><Text style={s.auteur}>{x}</Text></TouchableOpacity>
          ))}
        </ScrollView>
      )}
      </View>
      <View style={s.barreBas}>
        <TouchableOpacity style={s.onglet} onPress={()=>setEcran('Accueil')}>
          <Text style={{fontSize:32}}>🏠</Text><Text style={s.ongletTexte}>Accueil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.onglet} onPress={()=>setEcran('Amis')}>
          <Text style={{fontSize:32}}>👥</Text><Text style={s.ongletTexte}>Amis</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.plus} onPress={()=>setEcran('Publier')}>
          <Text style={{fontSize:38, color:'#fff', fontWeight:'bold'}}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.onglet} onPress={()=>setEcran('Messages')}>
          <Text style={{fontSize:32}}>💬</Text><Text style={s.ongletTexte}>Messagerie</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.onglet} onPress={()=>setEcran('Profil')}>
          <Text style={{fontSize:32}}>👤</Text><Text style={s.ongletTexte}>Profil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  racine:{flex:1, backgroundColor:'#EEF2F9'},
  entete:{backgroundColor:BLEU, paddingTop:42, padding:16, flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  logo:{color:'#fff', fontSize:26, fontWeight:'bold'},
  slogan:{color:'#FFD54F', fontSize:12, fontStyle:'italic'},
  barreHaut:{flexDirection:'row', backgroundColor:'#fff', paddingTop:10, borderBottomWidth:1, borderBottomColor:'#DDD'},
  ongletHaut:{flex:1, alignItems:'center'},
  texteHaut:{fontSize:13, color:'#666', marginTop:2},
  actif:{color:BLEU2, fontWeight:'bold'},
  trait:{backgroundColor:BLEU2, height:4, width:'80%', borderRadius:2, marginTop:6},
  page:{flex:1, padding:16},
  titre:{fontSize:26, fontWeight:'bold', color:BLEU, marginBottom:16},
  publier:{flexDirection:'row', alignItems:'center', backgroundColor:'#fff', padding:12},
  champ:{flex:1, backgroundColor:'#EEF2F9', borderRadius:24, paddingHorizontal:16, paddingVertical:13, marginHorizontal:10},
  verset:{backgroundColor:BLEU, margin:12, borderRadius:16, padding:18, borderLeftWidth:6, borderLeftColor:OR},
  versetTitre:{color:OR, fontWeight:'bold', fontSize:17, marginBottom:8},
  versetTexte:{color:'#fff', fontSize:16, fontStyle:'italic', lineHeight:24},
  versetRef:{color:OR, fontWeight:'bold', textAlign:'right', marginTop:8},
  post:{backgroundColor:'#fff', padding:16, marginBottom:10},
  ligne:{flexDirection:'row', alignItems:'center'},
  avatar:{backgroundColor:'#E8EFFB', width:48, height:48, borderRadius:24, alignItems:'center', justifyContent:'center'},
  grandAvatar:{backgroundColor:'#E8EFFB', width:110, height:110, borderRadius:55, alignItems:'center', justifyContent:'center'},
  auteur:{fontWeight:'bold', fontSize:16, marginLeft:8},
  heure:{color:'#888', fontSize:12, marginLeft:8},
  textePost:{fontSize:16, lineHeight:23, marginTop:12},
  compteur:{color:'#666', marginTop:14, fontSize:13},
  actions:{flexDirection:'row', borderTopWidth:1, borderTopColor:'#EEE', marginTop:10, paddingTop:10},
  action:{flex:1, alignItems:'center'},
  actionTexte:{fontSize:15, fontWeight:'600', color:'#555'},
  com:{backgroundColor:'#EEF2F9', borderRadius:12, padding:10, marginTop:8, fontSize:15},
  champCom:{flex:1, backgroundColor:'#EEF2F9', borderRadius:24, paddingHorizontal:16, paddingVertical:11, marginTop:10, marginRight:8},
  bouton:{backgroundColor:BLEU2, borderRadius:10, paddingHorizontal:16, paddingVertical:11, marginTop:10},
  boutonGris:{backgroundColor:'#888', borderRadius:10, paddingHorizontal:16, paddingVertical:11, marginTop:10},
  boutonTexte:{color:'#fff', fontWeight:'bold'},
  carte:{backgroundColor:'#fff', borderRadius:14, padding:16, marginBottom:12, flexDirection:'row', justifyContent:'space-between', alignItems:'center'},
  video:{backgroundColor:BLEU, borderRadius:16, padding:34, marginBottom:14, alignItems:'center'},
  videoTexte:{color:'#fff', fontSize:17, fontWeight:'bold', textAlign:'center'},
  zone:{backgroundColor:'#fff', borderRadius:16, padding:16, fontSize:17, minHeight:160, textAlignVertical:'top'},
  grosBouton:{backgroundColor:BLEU2, borderRadius:14, padding:17, alignItems:'center', marginTop:16},
  grosBoutonTexte:{color:'#fff', fontSize:18, fontWeight:'bold'},
  bulle:{borderRadius:18, padding:13, marginBottom:10, maxWidth:'80%'},
  bulleMoi:{backgroundColor:BLEU2, alignSelf:'flex-end'},
  bulleAutre:{backgroundColor:'#fff', alignSelf:'flex-start'},
  barreMsg:{flexDirection:'row', alignItems:'center', backgroundColor:'#fff', padding:10},
  champNom:{backgroundColor:'#fff', borderRadius:12, padding:14, fontSize:17, marginVertical:10},
  texteGris:{color:'#666', fontSize:15, lineHeight:22, marginTop:10},
  barreBas:{flexDirection:'row', backgroundColor:'#fff', borderTopWidth:2, borderTopColor:'#DDD', paddingTop:10, paddingBottom:14, alignItems:'center'},
  onglet:{flex:1, alignItems:'center'},
  ongletTexte:{fontSize:13, color:'#888', marginTop:2},
  plus:{backgroundColor:BLEU2, width:64, height:64, borderRadius:32, alignItems:'center', justifyContent:'center', marginHorizontal:6},
});
