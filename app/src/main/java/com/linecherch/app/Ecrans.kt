package com.linecherch.app

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ThumbUp
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import java.util.Calendar

private val versets = listOf(
    "Voici, oh! qu'il est agréable, qu'il est doux Pour des frères de demeurer ensemble!" to "Psaume 133:1",
    "L'Éternel est mon berger: je ne manquerai de rien." to "Psaume 23:1",
    "Ta parole est une lampe à mes pieds, Et une lumière sur mon sentier." to "Psaume 119:105"
)

// Écoute une requête Firestore tant que l'écran est affiché
@Composable
fun ecouter(cle: String, requete: () -> Query): List<DocumentSnapshot> {
    var docs by remember(cle) { mutableStateOf<List<DocumentSnapshot>>(emptyList()) }
    DisposableEffect(cle) {
        val suivi = requete().addSnapshotListener { s, _ -> if (s != null) docs = s.documents }
        onDispose { suivi.remove() }
    }
    return docs
}

@Composable
fun Logo(taille: Int) {
    Box(
        Modifier.size(taille.dp).clip(CircleShape).background(Color.White),
        contentAlignment = Alignment.Center
    ) {
        Box(Modifier.width((taille / 9).dp).height((taille * 2 / 3).dp).background(Bleu))
        Box(
            Modifier.offset(y = (-taille / 10).dp).width((taille * 4 / 9).dp)
                .height((taille / 9).dp).background(Bleu)
        )
    }
}

@Composable
fun Carte(content: @Composable ColumnScope.() -> Unit) {
    Card(
        Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 14.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) { Column(Modifier.padding(16.dp), content = content) }
}

@Composable
fun Titre(texte: String) {
    Row(Modifier.padding(start = 16.dp, top = 22.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.width(4.dp).height(22.dp).background(Orange))
        Spacer(Modifier.width(10.dp))
        Text(texte, fontSize = 18.sp, color = MaterialTheme.colorScheme.onBackground)
    }
}

@Composable
fun Principal(user: FirebaseUser, theme: ThemeChoix, choisir: (ThemeChoix) -> Unit) {
    var ecran by remember { mutableStateOf("Accueil") }
    val menu = listOf(
        "Accueil" to Icons.Outlined.Home,
        "Pour vous" to Icons.Outlined.Groups,
        "Messages" to Icons.Outlined.Forum,
        "Médias" to Icons.Outlined.SmartDisplay,
        "Dons" to Icons.Outlined.VolunteerActivism
    )
    Scaffold(
        topBar = {
            Row(
                Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surface).padding(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Logo(44)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text("LINE CHERCH", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    Text("Bienvenue chez vous", fontSize = 12.sp, color = Color.Gray)
                }
                IconButton(onClick = { ecran = "Accueil" }) {
                    Icon(Icons.Outlined.Notifications, "Actualités", tint = MaterialTheme.colorScheme.primary)
                }
                FilledIconButton(
                    onClick = { ecran = "Paramètres" },
                    colors = IconButtonDefaults.filledIconButtonColors(containerColor = Rouge, contentColor = Color.White)
                ) { Icon(Icons.Outlined.Settings, "Paramètres") }
            }
        },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.background) {
                menu.forEach { (nom, icone) ->
                    NavigationBarItem(
                        selected = ecran == nom,
                        onClick = { ecran = nom },
                        icon = { Icon(icone, nom) },
                        label = { Text(nom, fontSize = 11.sp, maxLines = 1) }
                    )
                }
            }
        }
    ) { marges ->
        Box(Modifier.padding(marges).fillMaxSize()) {
            when (ecran) {
                "Accueil" -> Accueil()
                "Pour vous" -> Fil(user)
                "Messages" -> Messagerie(user)
                "Médias" -> Medias()
                "Dons" -> Dons()
                else -> Parametres(user, theme, choisir)
            }
        }
    }
}

@Composable
fun Videos() {
    val context = LocalContext.current
    val videos = ecouter("videos") { FirebaseFirestore.getInstance().collection("videos") }
    if (videos.isEmpty()) Carte { Text("Aucune vidéo pour le moment.", color = Color.Gray) }
    videos.forEach { v ->
        val id = v.getString("youtubeId") ?: return@forEach
        Carte {
            Column(Modifier.clickable {
                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.youtube.com/watch?v=$id")))
            }) {
                AsyncImage(
                    model = "https://img.youtube.com/vi/$id/hqdefault.jpg",
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxWidth().height(190.dp).clip(RoundedCornerShape(12.dp))
                )
                Text(v.getString("titre") ?: "", fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 8.dp))
            }
        }
    }
}

@Composable
fun Accueil() {
    val verset = remember { versets[Calendar.getInstance().get(Calendar.DAY_OF_YEAR) % versets.size] }
    val evenements = ecouter("evenements") { FirebaseFirestore.getInstance().collection("evenements") }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Column(
            Modifier.fillMaxWidth().background(Brush.verticalGradient(listOf(BleuFonce, Bleu))).padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Logo(120)
            Spacer(Modifier.height(12.dp))
            Text("Bienvenue", color = Color.White, fontSize = 14.sp)
            Text("LineCherch", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(16.dp))
        Column(Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surface).padding(18.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.FormatQuote, null, tint = MaterialTheme.colorScheme.primary)
                Spacer(Modifier.width(8.dp))
                Text("VERSET DU JOUR", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            }
            Spacer(Modifier.height(10.dp))
            Text(verset.first, fontSize = 17.sp, lineHeight = 25.sp, color = MaterialTheme.colorScheme.onSurface)
            Text(verset.second + " • LSG", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold,
                fontSize = 13.sp, textAlign = TextAlign.End, modifier = Modifier.fillMaxWidth().padding(top = 10.dp))
        }
        Titre("Les événements")
        if (evenements.isEmpty()) Carte { Text("Aucun événement annoncé pour le moment.", color = Color.Gray) }
        evenements.forEach { e ->
            Carte {
                Text(e.getString("titre") ?: "", fontWeight = FontWeight.Bold)
                Text(e.getString("date") ?: "", color = Orange)
                Text(e.getString("lieu") ?: "", color = Color.Gray)
            }
        }
        Titre("Les dernières vidéos")
        Videos()
        Spacer(Modifier.height(20.dp))
    }
}

@Composable
fun Fil(user: FirebaseUser) {
    val db = remember { FirebaseFirestore.getInstance() }
    var texte by remember { mutableStateOf("") }
    val posts = ecouter("posts") { db.collection("posts").orderBy("createdAt", Query.Direction.DESCENDING) }
    val nom = user.displayName ?: "Membre"
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Carte {
            Text("Bonjour $nom", fontWeight = FontWeight.Bold)
            OutlinedTextField(texte, { texte = it }, Modifier.fillMaxWidth(),
                placeholder = { Text("Partage une parole, un témoignage...") })
            Button(
                onClick = {
                    if (texte.isNotBlank()) {
                        db.collection("posts").add(
                            hashMapOf(
                                "auteur" to nom, "auteurId" to user.uid, "texte" to texte.trim(),
                                "likes" to emptyList<String>(), "commentaires" to emptyList<Any>(),
                                "createdAt" to FieldValue.serverTimestamp()
                            )
                        )
                        texte = ""
                    }
                },
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
            ) { Text("Publier") }
        }
        posts.forEach { p -> key(p.id) { Publication(p, user) } }
        Spacer(Modifier.height(20.dp))
    }
}

@Composable
fun Publication(p: DocumentSnapshot, user: FirebaseUser) {
    var ouvert by remember { mutableStateOf(false) }
    var commentaire by remember { mutableStateOf("") }
    val likes = (p.get("likes") as? List<*>) ?: emptyList<Any>()
    val commentaires = (p.get("commentaires") as? List<*>) ?: emptyList<Any>()
    val aime = likes.contains(user.uid)
    Carte {
        Text(p.getString("auteur") ?: "Membre", fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
        Text(p.getString("texte") ?: "", fontSize = 16.sp, modifier = Modifier.padding(vertical = 8.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            TextButton(onClick = {
                p.reference.update("likes", if (aime) FieldValue.arrayRemove(user.uid) else FieldValue.arrayUnion(user.uid))
            }) {
                Icon(if (aime) Icons.Filled.ThumbUp else Icons.Outlined.ThumbUp, null, Modifier.size(20.dp))
                Text("  J'aime (${likes.size})")
            }
            TextButton(onClick = { ouvert = !ouvert }) {
                Icon(Icons.Outlined.ChatBubbleOutline, null, Modifier.size(20.dp))
                Text("  Commentaires (${commentaires.size})")
            }
        }
        if (ouvert) {
            commentaires.forEach { c ->
                val m = c as? Map<*, *> ?: return@forEach
                Text(m["auteur"]?.toString() ?: "", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text(m["texte"]?.toString() ?: "", modifier = Modifier.padding(bottom = 8.dp))
            }
            OutlinedTextField(commentaire, { commentaire = it }, Modifier.fillMaxWidth(),
                placeholder = { Text("Écris un commentaire...") })
            Button(onClick = {
                if (commentaire.isNotBlank()) {
                    p.reference.update("commentaires", FieldValue.arrayUnion(
                        hashMapOf("auteur" to (user.displayName ?: "Membre"), "texte" to commentaire.trim(), "date" to System.currentTimeMillis())
                    ))
                    commentaire = ""
                }
            }, modifier = Modifier.padding(top = 8.dp)) { Text("Commenter") }
        }
    }
}

@Composable
fun Medias() {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Titre("Toutes les vidéos")
        Videos()
        Spacer(Modifier.height(20.dp))
    }
}

@Composable
fun Dons() {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Carte {
            Text("Faire un don", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
            Text("« Que chacun donne comme il l'a résolu en son cœur. » 2 Corinthiens 9:7", modifier = Modifier.padding(vertical = 10.dp))
            listOf("M-Pesa", "Airtel Money", "Orange Money").forEach { Text("$it : à compléter", fontWeight = FontWeight.Bold) }
        }
    }
}

@Composable
fun Parametres(user: FirebaseUser, theme: ThemeChoix, choisir: (ThemeChoix) -> Unit) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Titre("Apparence")
        Carte {
            ThemeChoix.values().forEach { c ->
                Row(Modifier.fillMaxWidth().clickable { choisir(c) }, verticalAlignment = Alignment.CenterVertically) {
                    RadioButton(selected = theme == c, onClick = { choisir(c) })
                    Text(c.label)
                }
            }
        }
        Carte {
            Text((user.displayName ?: "Membre") + " • " + (user.email ?: ""))
            Button(
                onClick = { FirebaseAuth.getInstance().signOut() },
                colors = ButtonDefaults.buttonColors(containerColor = Rouge),
                modifier = Modifier.fillMaxWidth().padding(top = 12.dp)
            ) { Text("Se déconnecter") }
        }
    }
}
