package com.jutsyl.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.Bookmarks
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Forest = Color(0xFF173C2E)
private val Lime = Color(0xFFD6F27A)
private val Canvas = Color(0xFFF7F8F4)
private val Ink = Color(0xFF203A2D)

private enum class ResourceType(val label: String) {
    ALL("All"), SYLLABUS("Syllabus"), PYQ("Question papers"), BOOKS("Reference books")
}
private data class ResourceCard(val title: String, val type: ResourceType, val detail: String, val status: String)

private val demoResources = listOf(
    ResourceCard("Official syllabus catalogue", ResourceType.SYLLABUS, "Browse curriculum documents by scheme, branch, and semester.", "Catalogue setup"),
    ResourceCard("Previous-year question papers", ResourceType.PYQ, "Find papers by subject, examination session, and year.", "Content to be added"),
    ResourceCard("Syllabus-recommended books", ResourceType.BOOKS, "Explore bibliographic details and authorized access links.", "Content to be added")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = lightColorScheme(
                primary = Forest,
                secondary = Color(0xFF668047),
                background = Canvas,
                surface = Color.White,
                onPrimary = Color.White,
                onBackground = Ink,
                onSurface = Ink
            )) {
                JutsylHome()
            }
        }
    }
}

@Composable
private fun JutsylHome() {
    var search by remember { mutableStateOf("") }
    var selected by remember { mutableStateOf(ResourceType.ALL) }
    var branch by remember { mutableStateOf("Computer Science & Engineering") }
    var semester by remember { mutableStateOf(1) }

    val results = demoResources.filter {
        (selected == ResourceType.ALL || selected == it.type) &&
            (it.title + it.detail + it.type.label).contains(search, ignoreCase = true)
    }

    Surface(modifier = Modifier.fillMaxSize(), color = Canvas) {
        Column(modifier = Modifier.fillMaxSize()) {
            Row(
                modifier = Modifier.fillMaxWidth().background(Forest).padding(horizontal = 20.dp, vertical = 17.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier.size(42.dp).background(Lime, RoundedCornerShape(13.dp)),
                    contentAlignment = Alignment.Center
                ) { Text("J", color = Forest, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold) }
                Spacer(Modifier.width(12.dp))
                Column {
                    Text("JUTSYL", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                    Text("JUT academic library", color = Color(0xFFBED0C3), fontSize = 11.sp)
                }
            }
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = androidx.compose.foundation.layout.PaddingValues(18.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                item {
                    Column(
                        modifier = Modifier.fillMaxWidth().background(Color(0xFFE9EFDF), RoundedCornerShape(20.dp)).padding(20.dp)
                    ) {
                        Text("YOUR STUDY SPACE, ORGANIZED", color = Color(0xFF75846C), fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.3.sp)
                        Spacer(Modifier.height(10.dp))
                        Text("Everything for your next semester.", color = Forest, fontSize = 29.sp, lineHeight = 34.sp, fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(8.dp))
                        Text("Syllabi, previous-year papers, and recommended books in one structured place.", color = Color(0xFF647369), fontSize = 13.sp, lineHeight = 19.sp)
                        Spacer(Modifier.height(15.dp))
                        OutlinedTextField(
                            value = search,
                            onValueChange = { search = it },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            leadingIcon = { androidx.compose.material3.Icon(Icons.Default.Search, contentDescription = "Search") },
                            placeholder = { Text("Search resources") }
                        )
                    }
                }
                item {
                    Text("YOUR STUDY PLAN", color = Color(0xFF75846C), fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.3.sp)
                    Spacer(Modifier.height(8.dp))
                    Text("Branch", fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                    Spacer(Modifier.height(6.dp))
                    Text(branch, modifier = Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(10.dp)).clickable {
                        branch = if (branch.startsWith("Computer")) "Electronics & Communication" else "Computer Science & Engineering"
                    }.padding(13.dp), fontSize = 13.sp)
                    Spacer(Modifier.height(10.dp))
                    Text("Semester", fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                    Spacer(Modifier.height(6.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        (1..8).forEach { n ->
                            FilterChip(selected = semester == n, onClick = { semester = n }, label = { Text("$n") })
                        }
                    }
                }
                item {
                    Text("Find your resources", color = Ink, fontSize = 23.sp, fontWeight = FontWeight.ExtraBold)
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        ResourceType.values().forEach { type ->
                            FilterChip(selected = selected == type, onClick = { selected = type }, label = { Text(type.label, fontSize = 11.sp) })
                        }
                    }
                }
                items(results) { resource ->
                    ResourceItem(resource)
                }
                item {
                    Card(colors = CardDefaults.cardColors(containerColor = Color(0xFFF0F4E9))) {
                        Row(modifier = Modifier.padding(15.dp), verticalAlignment = Alignment.Top) {
                            androidx.compose.material3.Icon(Icons.Default.Bookmarks, contentDescription = null, tint = Color(0xFF547145))
                            Spacer(Modifier.width(10.dp))
                            Column {
                                Text("Accuracy before quantity", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Spacer(Modifier.height(4.dp))
                                Text("This starter has no claimed official documents yet. Resources will be published after source, academic mapping, and distribution rights are checked.", color = Color(0xFF6F7F68), fontSize = 11.sp, lineHeight = 16.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ResourceItem(resource: ResourceCard) {
    val icon = when (resource.type) {
        ResourceType.SYLLABUS -> Icons.Default.Book
        ResourceType.PYQ -> Icons.Default.Description
        ResourceType.BOOKS -> Icons.Default.MenuBook
        ResourceType.ALL -> Icons.Default.Bookmarks
    }
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(15.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(modifier = Modifier.padding(17.dp)) {
            androidx.compose.material3.Icon(icon, contentDescription = null, tint = Color(0xFF668047), modifier = Modifier.size(24.dp))
            Spacer(Modifier.height(11.dp))
            Text(resource.type.label.uppercase(), color = Color(0xFF7F8C7E), fontSize = 10.sp, letterSpacing = 1.sp)
            Spacer(Modifier.height(5.dp))
            Text(resource.title, color = Ink, fontSize = 16.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(5.dp))
            Text(resource.detail, color = Color(0xFF7C877F), fontSize = 12.sp, lineHeight = 18.sp)
            Spacer(Modifier.height(12.dp))
            Text(resource.status, color = Color(0xFF668047), fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
        }
    }
}
