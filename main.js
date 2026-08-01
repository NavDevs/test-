const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
// This will create a real file in your CollabCode workspace!
const DB_FILE = path.join(__dirname, 'notes.json'); 

// 1. Initialize DB file if it doesn't exist
async function initDB() {
    try {
        await fs.access(DB_FILE);
    } catch {
        await fs.writeFile(DB_FILE, JSON.stringify([{ 
            id: 1, 
            text: "# Welcome!\\nThis note was saved to the file system.\\n\\nTry making text **bold** or adding a [link](https://github.com)!" 
        }]));
    }
}

// 2. API Routes
app.get('/api/notes', async (req, res) => {
    const data = await fs.readFile(DB_FILE, 'utf8');
    res.json(JSON.parse(data));
});

app.get('/api/notes/save', async (req, res) => {
    const text = req.query.text;
    if (!text) return res.status(400).json({ error: "Text required" });
    
    const notes = JSON.parse(await fs.readFile(DB_FILE, 'utf8'));
    const newNote = { id: Date.now(), text };
    notes.push(newNote);
    
    await fs.writeFile(DB_FILE, JSON.stringify(notes, null, 2));
    res.json(newNote);
});

app.get('/api/notes/delete', async (req, res) => {
    const id = parseInt(req.query.id);
    let notes = JSON.parse(await fs.readFile(DB_FILE, 'utf8'));
    notes = notes.filter(n => n.id !== id);
    
    await fs.writeFile(DB_FILE, JSON.stringify(notes, null, 2));
    res.json({ success: true });
});

// 3. Frontend UI (using CDN for Markdown parsing)
const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Markdown Notes</title>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <style>
        body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 30px; display: flex; gap: 30px; height: 100vh; box-sizing: border-box; }
        h2 { margin-top: 0; color: #fff; border-bottom: 2px solid #334155; padding-bottom: 10px; }
        .panel { flex: 1; background: #1e293b; padding: 25px; border-radius: 12px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); display: flex; flex-direction: column; overflow: hidden; }
        textarea { flex: 1; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 8px; padding: 15px; font-family: monospace; font-size: 14px; resize: none; margin-bottom: 15px; }
        textarea:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,0.2); }
        button { background: #3b82f6; color: white; border: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; transition: 0.2s; }
        button:hover { background: #2563eb; }
        
        #preview { margin-top: 20px; padding: 20px; background: #0f172a; border-radius: 8px; border: 1px dashed #475569; min-height: 100px; overflow-y: auto; }
        #notes-list { overflow-y: auto; flex: 1; padding-right: 10px; }
        
        .note-card { background: #0f172a; margin-bottom: 15px; padding: 20px; border-radius: 8px; position: relative; border-left: 4px solid #3b82f6; }
        .note-card img { max-width: 100%; }
        .delete-btn { position: absolute; top: 15px; right: 15px; background: #ef4444; padding: 6px 10px; font-size: 12px; }
        .delete-btn:hover { background: #dc2626; }
    </style>
</head>
<body>
    <div class="panel">
        <h2>Write a Note</h2>
        <textarea id="editor" placeholder="# Type some markdown here...\\n\\n- List item 1\\n- List item 2\\n\\n**Bold text**"></textarea>
        <button onclick="saveNote()">💾 Save to File System</button>
        <div id="preview"></div>
    </div>
    
    <div class="panel">
        <h2>Saved Notes</h2>
        <div id="notes-list"></div>
    </div>

    <script>
        const editor = document.getElementById('editor');
        const preview = document.getElementById('preview');
        
        // Render markdown as you type
        editor.addEventListener('input', () => {
            preview.innerHTML = marked.parse(editor.value || '*Preview will appear here...*');
        });

        async function loadNotes() {
            const res = await fetch('api/notes');
            const notes = await res.json();
            const list = document.getElementById('notes-list');
            list.innerHTML = notes.reverse().map(n => 
                '<div class="note-card">' + 
                marked.parse(n.text) + 
                '<button class="delete-btn" onclick="deleteNote(' + n.id + ')">🗑️</button>' +
                '</div>'
            ).join('');
        }

        async function saveNote() {
            const text = editor.value;
            if (!text.trim()) return;
            
            await fetch('api/notes/save?text=' + encodeURIComponent(text));
            editor.value = '';
            preview.innerHTML = '';
            loadNotes();
        }

        async function deleteNote(id) {
            if(!confirm("Delete this note?")) return;
            await fetch('api/notes/delete?id=' + id);
            loadNotes();
        }

        // Initial render
        editor.dispatchEvent(new Event('input'));
        loadNotes();
    </script>
</body>
</html>
`;

app.get('/', (req, res) => res.send(html));

initDB().then(() => {
    app.listen(PORT, () => {
        console.log('\\n📝 Markdown Note Taker is running!');
        console.log('👉 Open your Live Preview to test it');
        console.log('👀 Keep an eye on your CollabCode file explorer: You will see a "notes.json" file automatically created!\\n');
    });
});