package com.linecherch.app

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query

private data class Salon(val chemin: String, val titre: String)

private val General = Salon("salons/general", "Général")

private fun connecte(u: DocumentSnapshot): Boolean {
    val vu = u.getTimestamp("vuLe") ?: return false
    return Timestamp.now().seconds - vu.seconds < 120
}

@Composable
fun Messagerie(user: FirebaseUser) {
    val db = remember { FirebaseFirestore.getInstance() }
    var salon by remember { mutableStateOf(General) }
    var texte by remember { mutableStateOf("") }
    var choisi by remember { mutableStateOf<String?>(null) }
    var reponse by remember { mutableStateOf<String?>(null) }
    var modification by remember { mutableStateOf<DocumentSnapshot?>(null) }
    var voirMembres by remember { mutableStateOf(false) }
    var creer by remember { mutableStateOf(false) }

    val membres = ecouter("users") { db.collection("users") }
    val groupes = ecouter("groupes") { db.collection("salons").whereArrayContains("membres", user.uid) }
    val messages = ecouter(salon.chemin) { db.collection(salon.chemin + "/messages").orderBy("createdAt") }
    val liste = rememberLazyListState()
    LaunchedEffect(messages.size) { if (messages.isNotEmpty()) liste.scrollToItem(messages.size - 1) }

    fun changer(nouveau: Salon) {
        salon = nouveau; texte = ""; choisi = null; reponse = null; modification = null
    }
    BackHandler(salon != General) { changer(General) }

    fun envoyer() {
        val t = texte.trim()
        if (t.isEmpty()) return
        val ancien = modification
        if (ancien != null) {
            ancien.reference.update("texte", t, "modifie", true)
        } else {
            val m = hashMapOf<String, Any>(
                "de" to user.uid, "nom" to (user.displayName ?: "Membre"),
                "texte" to t, "createdAt" to FieldValue.serverTimestamp()
            )
            reponse?.let { m["reponse"] = it }
            db.collection(salon.chemin + "/messages").add(m)
        }
        texte = ""; reponse = null; modification = null
    }

    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.primary).padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(salon.titre, color = Color.White, fontSize = 18.sp, maxLines = 1, modifier = Modifier.weight(1f))
            TextButton(onClick = { voirMembres = true }) {
                Text("En ligne (${membres.count { connecte(it) }})", color = Color.White)
            }
        }
        LazyRow(contentPadding = PaddingValues(8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            item { FilterChip(salon == General, { changer(General) }, { Text("Général") }) }
            items(groupes, key = { it.id }) { g ->
                val s = Salon("salons/" + g.id, g.getString("nom") ?: "Groupe")
                FilterChip(salon.chemin == s.chemin, { changer(s) }, { Text(s.titre) })
            }
            item { AssistChip({ creer = true }, { Text("+ Groupe") }) }
        }
        LazyColumn(Modifier.weight(1f).fillMaxWidth(), state = liste, contentPadding = PaddingValues(8.dp)) {
            items(messages, key = { it.id }) { m ->
                val moi = m.getString("de") == user.uid
                val fond = if (moi) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface
                val encre = if (moi) Color.White else MaterialTheme.colorScheme.onSurface
                Column(
                    Modifier.fillMaxWidth().padding(vertical = 3.dp),
                    horizontalAlignment = if (moi) Alignment.End else Alignment.Start
                ) {
                    Column(
                        Modifier.widthIn(max = 280.dp).clip(RoundedCornerShape(14.dp)).background(fond)
                            .clickable { choisi = if (choisi == m.id) null else m.id }.padding(10.dp)
                    ) {
                        if (!moi) Text(m.getString("nom") ?: salon.titre, color = encre, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        m.getString("reponse")?.let { Text("↪ $it", color = encre.copy(alpha = 0.7f), fontSize = 12.sp, maxLines = 2) }
                        Text(m.getString("texte") ?: "", color = encre)
                        if (m.getBoolean("modifie") == true) Text("modifié", color = encre.copy(alpha = 0.7f), fontSize = 10.sp)
                    }
                    if (choisi == m.id) Row {
                        TextButton(onClick = {
                            reponse = m.getString("texte"); modification = null; choisi = null
                        }) { Text("Répondre") }
                        if (moi) {
                            TextButton(onClick = {
                                modification = m; texte = m.getString("texte") ?: ""; reponse = null; choisi = null
                            }) { Text("Modifier") }
                            TextButton(onClick = { m.reference.delete(); choisi = null }) { Text("Supprimer", color = Rouge) }
                        }
                    }
                }
            }
        }
        if (reponse != null || modification != null) Row(
            Modifier.fillMaxWidth().padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically
        ) {
            Text(if (modification != null) "Modification du message" else "Réponse à : $reponse",
                maxLines = 1, fontSize = 12.sp, modifier = Modifier.weight(1f))
            TextButton(onClick = { if (modification != null) texte = ""; reponse = null; modification = null }) { Text("Annuler") }
        }
        Row(Modifier.fillMaxWidth().padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(texte, { texte = it }, Modifier.weight(1f), placeholder = { Text("Message…") }, maxLines = 4)
            Spacer(Modifier.width(6.dp))
            FilledIconButton(onClick = { envoyer() }) { Icon(Icons.AutoMirrored.Filled.Send, "Envoyer") }
        }
    }

    if (voirMembres) AlertDialog(
        onDismissRequest = { voirMembres = false },
        confirmButton = { TextButton(onClick = { voirMembres = false }) { Text("Fermer") } },
        title = { Text("Membres") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                membres.sortedByDescending { connecte(it) }.forEach { u ->
                    if (u.id != user.uid) Row(
                        Modifier.fillMaxWidth().clickable {
                            val paire = listOf(user.uid, u.id).sorted().joinToString("_")
                            changer(Salon("chats/$paire", u.getString("nom") ?: "Membre"))
                            voirMembres = false
                        }.padding(vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(Modifier.size(10.dp).clip(CircleShape).background(if (connecte(u)) Color(0xFF2E7D32) else Color.Gray))
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(u.getString("nom") ?: "Membre", fontWeight = FontWeight.Medium)
                            Text(if (connecte(u)) "En ligne" else "Hors ligne", fontSize = 12.sp, color = Color.Gray)
                        }
                    }
                }
            }
        }
    )

    if (creer) {
        var nomGroupe by remember { mutableStateOf("") }
        var coches by remember { mutableStateOf(setOf<String>()) }
        AlertDialog(
            onDismissRequest = { creer = false },
            dismissButton = { TextButton(onClick = { creer = false }) { Text("Annuler") } },
            confirmButton = {
                TextButton(
                    enabled = nomGroupe.isNotBlank() && coches.isNotEmpty(),
                    onClick = {
                        db.collection("salons").add(hashMapOf("nom" to nomGroupe.trim(), "membres" to (coches + user.uid).toList()))
                        creer = false
                    }
                ) { Text("Créer") }
            },
            title = { Text("Nouveau groupe") },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    OutlinedTextField(nomGroupe, { nomGroupe = it }, label = { Text("Nom du groupe") }, singleLine = true)
                    membres.filter { it.id != user.uid }.forEach { u ->
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(u.id in coches, { coches = if (it) coches + u.id else coches - u.id })
                            Text(u.getString("nom") ?: "Membre")
                        }
                    }
                }
            }
        )
    }
}
