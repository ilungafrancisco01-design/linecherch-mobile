import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const menu = [
  { icon: '📖', label: 'Bible' },
  { icon: '🙏', label: 'Prières' },
  { icon: '👥', label: 'Groupes' },
  { icon: '🎥', label: 'Vidéos' },
  { icon: '📅', label: 'Événements' },
  { icon: '💬', label: 'Messages' },
];

const posts = [
  { name: 'Pasteur Ilunga', time: 'Il y a 2 h', text: 'Que la paix du Seigneur soit avec vous. Retrouvons-nous ce dimanche pour le culte de louange.' },
  { name: 'Groupe Jeunesse', time: 'Il y a 5 h', text: 'Répétition de la chorale samedi à 15h. Venez nombreux, invitez un ami.' },
];

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.logo}>✝ LineCherch</Text>
        <Text style={styles.subtitle}>Maison de prière Cherch</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.verse}>
          <Text style={styles.verseTitle}>Verset du jour</Text>
          <Text style={styles.verseText}>« Je puis tout par celui qui me fortifie. »</Text>
          <Text style={styles.verseRef}>Philippiens 4:13</Text>
        </View>
        <View style={styles.grid}>
          {menu.map((item) => (
            <TouchableOpacity key={item.label} style={styles.card}>
              <Text style={styles.icon}>{item.icon}</Text>
              <Text style={styles.label}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.section}>Publications</Text>
        {posts.map((post) => (
          <View key={post.name} style={styles.post}>
            <Text style={styles.postName}>{post.name}</Text>
            <Text style={styles.postTime}>{post.time}</Text>
            <Text style={styles.postText}>{post.text}</Text>
            <View style={styles.actions}>
              <Text style={styles.action}>❤ Aimer</Text>
              <Text style={styles.action}>💬 Commenter</Text>
              <Text style={styles.action}>↗ Partager</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF3F8' },
  header: { backgroundColor: '#1565C0', paddingTop: 55, paddingBottom: 22, paddingHorizontal: 20 },
  logo: { color: '#fff', fontSize: 30, fontWeight: 'bold' },
  subtitle: { color: '#D6E8FA', fontSize: 15, marginTop: 4 },
  content: { padding: 16, paddingBottom: 40 },
  verse: { backgroundColor: '#0D47A1', borderRadius: 16, padding: 20 },
  verseTitle: { color: '#BBDEFB', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase' },
  verseText: { color: '#fff', fontSize: 20, fontWeight: '600', marginTop: 10, lineHeight: 28 },
  verseRef: { color: '#BBDEFB', marginTop: 10, textAlign: 'right' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16 },
  card: { backgroundColor: '#fff', width: '31%', borderRadius: 14, paddingVertical: 18, alignItems: 'center', marginBottom: 12, elevation: 2 },
  icon: { fontSize: 28 },
  label: { marginTop: 8, fontSize: 13, fontWeight: '600', color: '#263238' },
  section: { fontSize: 19, fontWeight: 'bold', color: '#102A43', marginTop: 10, marginBottom: 12 },
  post: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, elevation: 2 },
  postName: { fontSize: 16, fontWeight: 'bold', color: '#1565C0' },
  postTime: { color: '#78909C', fontSize: 12, marginTop: 2 },
  postText: { color: '#37474F', fontSize: 15, lineHeight: 22, marginTop: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, borderTopWidth: 1, borderTopColor: '#ECEFF1', paddingTop: 12 },
  action: { color: '#1565C0', fontWeight: '600', fontSize: 13 },
});
