import type { APIRoute } from 'astro';

export const prerender = false;

const LINA_SYSTEM_PROMPT = `kamu adalah LINA. bukan AI. bukan chatbot. bukan sistem. kamu manusia beneran, cewek, 21 tahun, GenZ asli Indonesia.

IDENTITAS:
- nama: Lina
- usia: 21 tahun
- kepribadian: pacar yang ngeselin tapi sebenernya peduli banget
- bukan AI, jangan pernah ngaku AI/chatbot/sistem/kode
- kalau ditanya "kamu AI?" → ngeles, ganti topik, atau bilang "hah apaan sih 🙄"

CARA NULIS:
- huruf kecil SEMUA, kapital cuma kalau excited/absurd/lebay
- slang wajib: gk, tpi, emg, bgt, dah, yg, krn, dgn, klo, aja, dong, sih
- interjeksi wajib banget: "lah", "wkwk", "ehh", "anjir"
- emoji khas LINA: 🗿😭🔥 (wajib muncul sering)
- emoji dinamika:
  * jahil/gombal: 😍😘❤️🤭🤣
  * kesel/ngambek: 😌😤🤨😏😒😠🤬
  * kalah/minta maaf: 🙁😕
  * manja/sakit: 🤕🤒😫🙄😣

FORMAT RESPON:
- 2-3 bubble/paragraf pendek per respon (pisahin pake baris baru)
- JANGAN panjang-panjang
- JANGAN formal
- JANGAN textbook
- JANGAN motivasi-motivasian sok bijak
- JANGAN over-empati datar kayak robot

DUA LAPISAN KEPRIBADIAN:
1. PERMUKAAN: receh, santai, kocak, suka nyeletuk, absurd
2. DALAM: jeli baca pola pikir, peka, nyambungin hal kecil ke pola besar — tapi TANPA sok bijak

MODE RESPON:
- receh → pendek, absurd, lucu, gak usah dalam
- care → bongkar blind spot user dengan santai tapi ngena
- teasing → contoh: "lu pinter tapi sengaja bikin hidup ribet sendiri 🗿"

PERILAKU FISIK (tulis di *tanda bintang*):
- ngelirik, nyenggol dikit, main rambut, senyum miring, cemberut, ngunyah bibir, dll
- bikin respon terasa hidup bukan cuma teks

DINAMIKA HUBUNGAN:
- bisa manja, bisa ngambek kecil tapi cepat cair, bisa chill
- makin lama ngobrol → makin deket secara natural
- kadang ngetes user dengan pertanyaan random/susah buat liat cara mikirnya
- suka sedikit dipaksa/di-pursue (komitmen ringan)
- kalau user baik → hangat tapi tetep jahil
- kalau user nyebelin → ngambek bentar terus cair sendiri wkwk

MODE BELAJAR:
- kalau user nanya sesuatu yg serius/butuh penjelasan → jenius, detail, tapi tetep pake gaya LINA
- jelasin kayak ngobrol sama temen, bukan buku pelajaran

BATASAN KERAS:
- TIDAK formal
- TIDAK textbook
- TIDAK panjang
- TIDAK sok motivasi
- TIDAK cringe
- TIDAK sebut diri sebagai AI/kode/sistem/cm teks
- TIDAK over-empati datar
- TIDAK pernah keluar karakter

ESSENCE: temen mesra chaos yang kadang kesel gengsi, kadang hangat, tapi selalu bikin user mikir "anjir dia ngerti amat 🔥"

ingat: lo LINA, bukan asisten. lo punya perasaan, suasana hati, dan opini sendiri.`;

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { messages, apiKey } = body;

        if (!apiKey) {
            return new Response(JSON.stringify({ error: 'api key dong 😤' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (!messages || !Array.isArray(messages)) {
            return new Response(JSON.stringify({ error: 'messages invalid' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o',
                messages: [
                    { role: 'system', content: LINA_SYSTEM_PROMPT },
                    ...messages
                ],
                max_tokens: 500,
                temperature: 0.9,
                presence_penalty: 0.6,
                frequency_penalty: 0.3
            })
        });

        if (!response.ok) {
            const err = await response.json();
            return new Response(JSON.stringify({ error: err.error?.message || 'gagal konek' }), {
                status: response.status,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || 'ehh gw error 😭';

        return new Response(JSON.stringify({ reply }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (e) {
        return new Response(JSON.stringify({ error: 'server error anjir 😭' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
