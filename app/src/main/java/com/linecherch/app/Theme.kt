package com.linecherch.app

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

enum class ThemeChoix(val label: String) {
    SYSTEME("Système"), CLAIR("Clair"), SOMBRE("Sombre"), PAPIER("Papier")
}

val Bleu = Color(0xFF0055D4)
val BleuFonce = Color(0xFF0D47A1)
val Orange = Color(0xFFFF9800)
val Rouge = Color(0xFFF44336)

@Composable
fun LineCherchTheme(choix: ThemeChoix, content: @Composable () -> Unit) {
    val sombre = choix == ThemeChoix.SOMBRE || (choix == ThemeChoix.SYSTEME && isSystemInDarkTheme())
    val couleurs = when {
        sombre -> darkColorScheme(
            primary = Color(0xFF4C8DF0), onPrimary = Color.White,
            background = Color(0xFF0F172A), onBackground = Color(0xFFE8EEF7),
            surface = Color(0xFF1E293B), onSurface = Color(0xFFE8EEF7),
            secondaryContainer = Color(0xFF273A5E)
        )
        choix == ThemeChoix.PAPIER -> lightColorScheme(
            primary = Color(0xFF8B5A2B), onPrimary = Color.White,
            background = Color(0xFFF4ECD8), onBackground = Color(0xFF3B2F20),
            surface = Color(0xFFFBF5E6), onSurface = Color(0xFF3B2F20),
            secondaryContainer = Color(0xFFE6D5B0)
        )
        else -> lightColorScheme(
            primary = Bleu, onPrimary = Color.White,
            background = Color(0xFFEFF7FD), onBackground = Color(0xFF1F1F1F),
            surface = Color.White, onSurface = Color(0xFF1F1F1F),
            secondaryContainer = Color(0xFFC3DAF7)
        )
    }
    MaterialTheme(colorScheme = couleurs, content = content)
}
