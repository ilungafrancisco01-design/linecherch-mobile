package com.linecherch.app

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.WifiOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.UserProfileChangeRequest
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.delay

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Projet Firebase de LineCherch (même configuration que la version Expo)
        if (FirebaseApp.getApps(this).isEmpty()) {
            FirebaseApp.initializeApp(this, FirebaseOptions.Builder()
                .setApiKey("AIzaSyB9uLFCkLGZF0-sbrWFVfgYlaYCCKbRAao")
                .setApplicationId("1:61114776287:web:366c28d2dc87e2b7fec76a")
                .setProjectId("linecherch")
                .build())
        }
        val prefs = getSharedPreferences("apparence", Context.MODE_PRIVATE)
        setContent {
            var theme by remember {
                mutableStateOf(ThemeChoix.values().firstOrNull { it.name == prefs.getString("theme", null) } ?: ThemeChoix.CLAIR)
            }
            LineCherchTheme(theme) {
                Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                    Racine(theme) { choix ->
                        theme = choix
                        prefs.edit().putString("theme", choix.name).apply()
                    }
                }
            }
        }
    }
}

// Sans connexion, l'application ne s'ouvre pas
@Composable
fun enLigne(essai: Int): Boolean {
    val context = LocalContext.current
    val cm = remember { context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager }
    fun actif() = cm.getNetworkCapabilities(cm.activeNetwork)
        ?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
    var etat by remember { mutableStateOf(actif()) }
    DisposableEffect(essai) {
        etat = actif()
        val suivi = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) { etat = true }
            override fun onLost(network: Network) { etat = false }
        }
        cm.registerDefaultNetworkCallback(suivi)
        onDispose { cm.unregisterNetworkCallback(suivi) }
    }
    return etat
}

@Composable
fun Racine(theme: ThemeChoix, choisir: (ThemeChoix) -> Unit) {
    var essai by remember { mutableIntStateOf(0) }
    if (!enLigne(essai)) {
        Column(
            Modifier.fillMaxSize().padding(32.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(Icons.Outlined.WifiOff, null, Modifier.size(72.dp), tint = MaterialTheme.colorScheme.primary)
            Spacer(Modifier.height(16.dp))
            Text("Pas de connexion", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(16.dp))
            Button(onClick = { essai++ }) { Text("Réessayer") }
        }
        return
    }

    val auth = remember { FirebaseAuth.getInstance() }
    var user by remember { mutableStateOf<FirebaseUser?>(auth.currentUser) }
    DisposableEffect(Unit) {
        val suivi = FirebaseAuth.AuthStateListener { user = it.currentUser }
        auth.addAuthStateListener(suivi)
        onDispose { auth.removeAuthStateListener(suivi) }
    }

    val u = user
    if (u == null) Connexion() else {
        // Annuaire des membres et présence "en ligne"
        LaunchedEffect(u.uid) {
            while (true) {
                val fiche = hashMapOf<String, Any>("vuLe" to FieldValue.serverTimestamp())
                auth.currentUser?.displayName?.let { fiche["nom"] = it }
                FirebaseFirestore.getInstance().collection("users").document(u.uid).set(fiche, SetOptions.merge())
                delay(60_000)
            }
        }
        Principal(u, theme, choisir)
    }
}

@Composable
fun Connexion() {
    val auth = remember { FirebaseAuth.getInstance() }
    var inscription by remember { mutableStateOf(false) }
    var nom by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var mdp by remember { mutableStateOf("") }
    var erreur by remember { mutableStateOf("") }
    var attente by remember { mutableStateOf(false) }

    fun entrer() {
        if (email.isBlank() || mdp.isBlank() || (inscription && nom.isBlank())) {
            erreur = "Remplis tous les champs."
            return
        }
        attente = true
        erreur = ""
        if (inscription) {
            auth.createUserWithEmailAndPassword(email.trim(), mdp)
                .addOnSuccessListener { r ->
                    val choisi = nom.trim()
                    val uid = r.user?.uid ?: return@addOnSuccessListener
                    r.user?.updateProfile(UserProfileChangeRequest.Builder().setDisplayName(choisi).build())
                    FirebaseFirestore.getInstance().collection("users").document(uid)
                        .set(mapOf("nom" to choisi), SetOptions.merge())
                }
                .addOnFailureListener { erreur = it.localizedMessage ?: "Erreur"; attente = false }
        } else {
            auth.signInWithEmailAndPassword(email.trim(), mdp)
                .addOnFailureListener { erreur = it.localizedMessage ?: "Erreur"; attente = false }
        }
    }

    Column(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface)
            .verticalScroll(rememberScrollState()).padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(Modifier.height(48.dp))
        Logo(120)
        Spacer(Modifier.height(28.dp))
        Text("Bienvenue sur la plateforme LineCherch", fontSize = 26.sp, lineHeight = 33.sp,
            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Spacer(Modifier.height(28.dp))
        if (inscription) OutlinedTextField(nom, { nom = it }, Modifier.fillMaxWidth(), label = { Text("Nom complet") }, singleLine = true)
        OutlinedTextField(email, { email = it }, Modifier.fillMaxWidth(), label = { Text("Email") }, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email))
        OutlinedTextField(mdp, { mdp = it }, Modifier.fillMaxWidth(), label = { Text("Mot de passe") }, singleLine = true,
            visualTransformation = PasswordVisualTransformation())
        if (erreur.isNotEmpty()) Text(erreur, color = Rouge, modifier = Modifier.padding(top = 8.dp))
        Spacer(Modifier.height(20.dp))
        Button(onClick = { entrer() }, enabled = !attente, modifier = Modifier.fillMaxWidth()) {
            Text(if (inscription) "Créer mon compte" else "Se connecter")
        }
        TextButton(onClick = { inscription = !inscription; erreur = "" }) {
            Text(if (inscription) "J'ai déjà un compte" else "Pas encore de compte ? S'inscrire")
        }
    }
}
