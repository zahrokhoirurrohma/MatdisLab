import { StudyModule } from '../types/matdis';

export const BUILTIN_GRAPH_MODULE: StudyModule = {
  id: 'builtin-graf-1',
  title: 'Dasar Teori Graf (Bagian 1)',
  subtitle:
    'Definisi formal graf, terminologi dasar, teorema jabat tangan, subgraf & komplemen, graf khusus, serta representasi matriks & daftar.',
  sourceType: 'builtin',
  sourceFileName: '8.GrafBag1-MZI_ff86b21e.pdf (77 Slide)',
  createdAt: '2026-12-04T00:00:00.000Z',
  chapters: [
    {
      id: 'ch-1',
      order: 1,
      title: '1. Latar Belakang dan Motivasi',
      summary:
        'Pemodelan keterhubungan antar objek diskrit menggunakan himpunan simpul (vertex) dan himpunan sisi (edge), seperti jaringan jalan raya antar kota dan topologi jaringan komunikasi.',
      keyFormulas: ['G = (V, E)', 'V = himpunan simpul (vertices)', 'E = himpunan sisi (edges)'],
    },
    {
      id: 'ch-2',
      order: 2,
      title: '2. Beberapa Definisi Formal Graf',
      summary:
        'Formalisasi graf berarah dan tak berarah menggunakan pasangan (V, E) maupun triplet (V, E, f) untuk mengakomodasi sisi ganda (parallel edge) dan gelang (loop).',
      keyFormulas: [
        'Graf ganda berarah: G = (V, E, f), f : E → V × V',
        'Graf semu (pseudograph): f : E → {{u, v} | u, v ∈ V}',
        'Digraf tanpa sisi ganda: G = (V, E), E ⊆ V × V',
        'Graf sederhana (simple graph): tanpa sisi ganda & tanpa gelang',
      ],
    },
    {
      id: 'ch-3',
      order: 3,
      title: '3. Beberapa Terminologi Dasar',
      summary:
        'Konsep bertetangga (adjacent), bertumpuan (incident), lingkungan N(v), derajat simpul deg(v), simpul terisolasi & bandul, serta Teorema Jabat Tangan untuk graf tak berarah dan berarah.',
      keyFormulas: [
        'N(v) = {u ∈ V | {u, v} ∈ E}',
        'Teorema Jabat Tangan: 2|E| = ∑_{v ∈ V} deg(v)',
        'Graf berarah: ∑ deg⁻(v) = ∑ deg⁺(v) = |E|',
      ],
    },
    {
      id: 'ch-4',
      order: 4,
      title: '4. Subgraf, Komplemen, dan Gabungan',
      summary:
        'Membandingkan subgraf H = (W, F), subgraf sejati, subgraf perentang (spanning subgraph dengan W = V), graf komplemen Ḡ, komplemen subgraf, serta gabungan dua graf sederhana.',
      keyFormulas: [
        'Subgraf: W ⊆ V dan F ⊆ E',
        'Subgraf perentang: W = V dan F ⊆ E',
        'Graf komplemen: {u, v} ∈ E_G ⇔ {u, v} ∉ E_{Ḡ}',
        'Gabungan: G₁ ∪ G₂ = (V₁ ∪ V₂, E₁ ∪ E₂)',
      ],
    },
    {
      id: 'ch-5',
      order: 5,
      title: '5. Graf Sederhana dengan Struktur Khusus',
      summary:
        'Karakteristik dan jumlah sisi pada graf lengkap K_n, graf siklis C_n, graf roda W_n, graf regular, graf bipartit, dan graf bipartit lengkap K_{m,n}.',
      keyFormulas: [
        '|E(K_n)| = n(n - 1) / 2',
        '|E(C_n)| = n (untuk n ≥ 3)',
        '|E(W_n)| = 2n (n + 1 simpul, n ≥ 3)',
        '|E(K_{m,n})| = m · n',
      ],
    },
    {
      id: 'ch-6',
      order: 6,
      title: '6. Representasi Graf dengan Matriks dan Daftar',
      summary:
        'Menyajikan graf dalam Matriks Ketetanggaan A_G, Daftar Ketetanggaan (Adjacency List) untuk graf jarang, dan Matriks Bertumpuan/Insidensi B_G berukuran |V| × |E|.',
      keyFormulas: [
        'deg(vᵢ) = ∑ⱼ aᵢⱼ (graf sederhana tanpa gelang)',
        'deg_in(vᵢ) = ∑ⱼ aⱼᵢ (jumlah kolom ke-i)',
        'deg_out(vᵢ) = ∑ⱼ aᵢⱼ (jumlah baris ke-i)',
        'Matriks Insidensi B = [bᵢⱼ] ukuran |V| × |E|',
      ],
    },
  ],
  mindMapNodes: [
    {
      id: 'root',
      chapterId: 'ch-1',
      parentId: null,
      label: 'Dasar Teori Graf',
      category: 'root',
      summary:
        'Peta konsep menyeluruh untuk modul Dasar Teori Graf (Bagian 1): mulai dari pemodelan objek diskrit, definisi formal, terminologi derajat, operasi subgraf, keluarga graf khusus, hingga representasi matriks.',
      notation: 'G = (V, E) atau G = (V, E, f)',
    },
    // Topic 1
    {
      id: 't1',
      chapterId: 'ch-1',
      parentId: 'root',
      label: '1. Latar Belakang & Motivasi',
      category: 'topic',
      summary:
        'Graf memodelkan keterhubungan antar objek diskrit seperti jaringan kota di Jawa Tengah atau topologi jaringan komputer.',
      notation: 'V = himpunan simpul, E = himpunan sisi',
    },
    {
      id: 't1-def',
      chapterId: 'ch-1',
      parentId: 't1',
      label: 'Definisi Informal Graf',
      category: 'definition',
      summary:
        'Struktur matematika yang terdiri atas himpunan simpul (vertex) dan himpunan sisi (edge/arc) yang menghubungkan simpul-simpul tersebut.',
      formalDefinition:
        'Objek-objek diskrit dimodelkan sebagai titik/simpul (V) dan keterhubungannya dimodelkan sebagai garis/sisi (E).',
      notation: 'G = (V, E)',
      example:
        'Peta jalan Jawa Tengah: kota (Semarang, Solo, Purwokerto, dll.) sebagai simpul V dan jalan penghubung sebagai sisi E.',
      graphVisual: {
        title: 'Contoh Graf Keterhubungan 4 Kota',
        directed: false,
        nodes: [
          { id: '1', label: 'Semarang', x: 160, y: 40 },
          { id: '2', label: 'Kendal', x: 65, y: 110 },
          { id: '3', label: 'Salatiga', x: 255, y: 110 },
          { id: '4', label: 'Solo', x: 160, y: 180 },
        ],
        edges: [
          { id: 'e1', from: '1', to: '2' },
          { id: 'e2', from: '1', to: '3' },
          { id: 'e3', from: '2', to: '3' },
          { id: 'e4', from: '3', to: '4' },
        ],
      },
    },
    // Topic 2
    {
      id: 't2',
      chapterId: 'ch-2',
      parentId: 'root',
      label: '2. Definisi Formal Graf',
      category: 'topic',
      summary:
        'Pemisahan formal graf berdasarkan arah sisi (berarah vs tak berarah) dan keberadaan sisi ganda atau gelang.',
      notation: 'Pasangan (V, E) vs Triplet (V, E, f)',
    },
    {
      id: 't2-dir-multi',
      chapterId: 'ch-2',
      parentId: 't2',
      label: 'Graf Ganda Berarah',
      category: 'definition',
      summary:
        'Graf berarah yang diperbolehkan memiliki sisi ganda maupun gelang (loop), dinyatakan dalam triplet (V, E, f).',
      formalDefinition:
        'Suatu graf G = (V, E, f) dengan V himpunan simpul, E himpunan sisi, dan f adalah fungsi total f : E → V × V.',
      notation: 'f : E → V × V (pasangan terurut)',
      example:
        'Pada Latihan 1: V = {1,2,3,4}, f(e₁) = f(e₂) = (1,2) (sisi ganda), dan f(e₅) = f(e₆) = (4,4) (gelang).',
      graphVisual: {
        title: 'Graf Ganda Berarah (Latihan 1)',
        directed: true,
        nodes: [
          { id: '1', label: '1', x: 75, y: 60 },
          { id: '2', label: '2', x: 245, y: 60 },
          { id: '3', label: '3', x: 75, y: 165 },
          { id: '4', label: '4', x: 245, y: 165 },
        ],
        edges: [
          { id: 'e1', from: '1', to: '2', label: 'e₁', curvedOffset: -22 },
          { id: 'e2', from: '1', to: '2', label: 'e₂', curvedOffset: 22 },
          { id: 'e3', from: '3', to: '4', label: 'e₃', curvedOffset: -20 },
          { id: 'e4', from: '4', to: '3', label: 'e₄', curvedOffset: -20 },
          { id: 'e5', from: '4', to: '4', label: 'e₅' },
        ],
      },
    },
    {
      id: 't2-pseudo',
      chapterId: 'ch-2',
      parentId: 't2',
      label: 'Graf Semu (Pseudograph)',
      category: 'definition',
      summary:
        'Graf tak berarah yang dapat memiliki sisi ganda (parallel edge) maupun gelang (loop).',
      formalDefinition:
        'Suatu graf G = (V, E, f) dengan f : E → {{u, v} | u, v ∈ V}. Jika f(e) = {u, u} = {u}, maka e adalah gelang.',
      notation: 'f(e₁) = f(e₂) ⇒ sisi ganda; f(e) = {u} ⇒ gelang',
      example:
        'Pada Latihan 5 (G₃): f₃(e₃) = f₃(e₄) = {1, 3} adalah sisi ganda dan f₃(e₈) = {3} adalah gelang.',
      graphVisual: {
        title: 'Graf G₃ (Pseudograph dengan Gelang)',
        directed: false,
        nodes: [
          { id: '1', label: '1', x: 160, y: 38 },
          { id: '2', label: '2', x: 70, y: 110 },
          { id: '3', label: '3', x: 240, y: 110 },
          { id: '4', label: '4', x: 160, y: 182 },
        ],
        edges: [
          { id: 'e1', from: '1', to: '2', label: 'e₁' },
          { id: 'e2', from: '2', to: '3', label: 'e₂' },
          { id: 'e3', from: '1', to: '3', label: 'e₃', curvedOffset: -18 },
          { id: 'e4', from: '1', to: '3', label: 'e₄', curvedOffset: 18 },
          { id: 'e5', from: '2', to: '4', label: 'e₅' },
          { id: 'e6', from: '3', to: '4', label: 'e₆', curvedOffset: -18 },
          { id: 'e7', from: '3', to: '4', label: 'e₇', curvedOffset: 18 },
          { id: 'e8', from: '3', to: '3', label: 'e₈' },
        ],
      },
    },
    {
      id: 't2-simple',
      chapterId: 'ch-2',
      parentId: 't2',
      label: 'Graf Sederhana & Digraf',
      category: 'definition',
      summary:
        'Graf tanpa sisi ganda cukup dinyatakan sebagai pasangan (V, E). Jika tak berarah dan tanpa gelang, disebut graf sederhana (simple graph).',
      formalDefinition:
        'Digraf: G = (V, E) dengan E ⊆ V × V (boleh ada gelang). Graf Sederhana: E ⊆ {{u, v} | u, v ∈ V, u ≠ v}.',
      notation: 'G = (V, E), |V| = n ∈ ℕ (graf berhingga)',
      example:
        'G₁ pada Latihan 5: V₁ = {1,2,3,4} dan E₁ = {{1,2}, {1,3}, {2,3}, {2,4}, {3,4}}.',
    },
    // Topic 3
    {
      id: 't3',
      chapterId: 'ch-3',
      parentId: 'root',
      label: '3. Terminologi & Derajat',
      category: 'topic',
      summary:
        'Hubungan ketetanggaan antar simpul, lingkungan tetangga, derajat simpul, dan Teorema Jabat Tangan.',
      notation: 'deg(v), N(v), 2|E| = ∑ deg(v)',
    },
    {
      id: 't3-adj',
      chapterId: 'ch-3',
      parentId: 't3',
      label: 'Tetangga & Lingkungan N(v)',
      category: 'definition',
      summary:
        'Dua simpul bertetangga (adjacent) jika ada sisi yang menghubungkannya; sisi tersebut bertumpuan (incident) pada kedua simpul ujungnya.',
      formalDefinition:
        'Lingkungan (neighborhood) N(v) adalah himpunan semua simpul u ∈ V yang bertetangga dengan v.',
      notation: 'N(v) = {u ∈ V | ∃e ∈ E, f(e) = {u, v}}',
      example:
        'Pada graf G₁ berdiamond (1-2, 1-3, 2-3, 2-4, 3-4): N(1) = {2, 3} dan N(2) = {1, 3, 4}.',
    },
    {
      id: 't3-deg',
      chapterId: 'ch-3',
      parentId: 't3',
      label: 'Derajat, Terisolasi & Bandul',
      category: 'definition',
      summary:
        'Derajat simpul deg(v) adalah banyaknya sisi yang bertumpuan dengan v, dengan gelang dihitung dua kali.',
      formalDefinition:
        'Simpul terisolasi (isolated vertex) memiliki deg(v) = 0. Simpul bandul (pendant) memiliki deg(v) = 1.',
      notation: 'deg(v) = 0 (terisolasi) · deg(v) = 1 (bandul)',
      example:
        'Pada graf slide halaman 29–31: simpul b memiliki 4 sisi biasa + 1 gelang sehingga deg(b) = 4 + 2 = 6; simpul d berderajat 1 (pendant); simpul e berderajat 0 (isolated).',
      graphVisual: {
        title: 'Ilustrasi Derajat, Gelang, Bandul & Terisolasi',
        directed: false,
        nodes: [
          { id: 'a', label: 'a', x: 55, y: 165 },
          { id: 'b', label: 'b', x: 115, y: 75 },
          { id: 'c', label: 'c', x: 195, y: 75 },
          { id: 'd', label: 'd', x: 270, y: 75 },
          { id: 'g', label: 'g', x: 115, y: 165 },
          { id: 'f', label: 'f', x: 195, y: 165 },
          { id: 'e', label: 'e', x: 270, y: 165 },
        ],
        edges: [
          { id: 's1', from: 'a', to: 'b' },
          { id: 's2', from: 'b', to: 'c' },
          { id: 's3', from: 'b', to: 'g' },
          { id: 's4', from: 'b', to: 'f' },
          { id: 's5', from: 'b', to: 'b' },
          { id: 's6', from: 'a', to: 'g' },
          { id: 's7', from: 'g', to: 'f' },
          { id: 's8', from: 'g', to: 'c' },
          { id: 's9', from: 'c', to: 'f' },
          { id: 's10', from: 'c', to: 'd' },
        ],
      },
    },
    {
      id: 't3-hand',
      chapterId: 'ch-3',
      parentId: 't3',
      label: 'Teorema Jabat Tangan',
      category: 'theorem',
      summary:
        'Setiap sisi menyumbang 2 ke total derajat seluruh simpul (baik sisi biasa maupun gelang). Akibatnya, jumlah simpul berderajat ganjil selalu genap.',
      formalDefinition:
        'Jika G = (V, E, f) graf tak berarah, maka 2|E| = ∑_{v ∈ V} deg(v). Pada graf berarah: ∑ deg⁻(v) = ∑ deg⁺(v) = |E|.',
      notation: '2|E| = ∑_{v ∈ V} deg(v)',
      example:
        'Latihan 7: Barisan derajat (2, 3, 1, 1, 2) berjumlah 9 (ganjil), sehingga tidak mungkin membentuk graf. Barisan (2, 3, 3, 4, 4) berjumlah 16, sehingga |E| = 8 sisi.',
    },
    // Topic 4
    {
      id: 't4',
      chapterId: 'ch-4',
      parentId: 'root',
      label: '4. Subgraf, Komplemen & Gabungan',
      category: 'topic',
      summary:
        'Operasi struktur bagian dan penggabungan pada graf tak berarah sederhana.',
      notation: 'H ⊆ G, Ḡ, G₁ ∪ G₂',
    },
    {
      id: 't4-sub',
      chapterId: 'ch-4',
      parentId: 't4',
      label: 'Subgraf & Subgraf Perentang',
      category: 'definition',
      summary:
        'Subgraf mengambil sebagian simpul dan sisi dari G. Subgraf perentang (spanning subgraph) wajib mempertahankan seluruh simpul G (W = V).',
      formalDefinition:
        'H = (W, F) subgraf dari G = (V, E) bila W ⊆ V dan F ⊆ E. H adalah subgraf perentang bila W = V. Jika H ≠ G, disebut subgraf sejati.',
      notation: 'W = V dan F ⊆ E (Spanning Subgraph)',
      example:
        'Latihan 9: Graf dengan 4 simpul dan 3 sisi memiliki 2³ = 8 subgraf perentang berbeda karena setiap sisi bisa dipilih atau tidak.',
    },
    {
      id: 't4-comp',
      chapterId: 'ch-4',
      parentId: 't4',
      label: 'Graf Komplemen & Gabungan',
      category: 'definition',
      summary:
        'Komplemen Ḡ membalik ketetanggaan graf sederhana G. Gabungan G₁ ∪ G₂ menyatukan himpunan simpul dan sisi kedua graf.',
      formalDefinition:
        'Pada graf komplemen Ḡ: V_{Ḡ} = V_G dan {u, v} ∈ E_G ⇔ {u, v} ∉ E_{Ḡ}. Gabungan: G₁ ∪ G₂ = (V₁ ∪ V₂, E₁ ∪ E₂).',
      notation: 'Ḡ = (V, Ē) · G₁ ∪ G₂ = (V₁ ∪ V₂, E₁ ∪ E₂)',
      example:
        'Graf bintang 4 simpul (v₂ terhubung ke v₁, v₃, v₄) memiliki komplemen berupa segitiga (v₁, v₃, v₄) ditambah simpul terisolasi v₂.',
    },
    // Topic 5
    {
      id: 't5',
      chapterId: 'ch-5',
      parentId: 'root',
      label: '5. Graf Struktur Khusus',
      category: 'topic',
      summary:
        'Keluarga graf sederhana dengan pola simetri dan jumlah sisi yang terdefinisi secara matematis.',
      notation: 'K_n, C_n, W_n, K_{m,n}',
    },
    {
      id: 't5-kn-cn',
      chapterId: 'ch-5',
      parentId: 't5',
      label: 'Graf Lengkap K_n & Siklis C_n',
      category: 'definition',
      summary:
        'K_n menghubungkan setiap pasang simpul berbeda; C_n (n ≥ 3) membentuk satu lintasan tertutup berderajat 2.',
      formalDefinition:
        'Pada K_n setiap simpul berderajat n - 1 sehingga jumlah sisinya n(n - 1)/2. Pada C_n himpunan sisinya {{v₁,v₂}, ..., {vₙ,v₁}} dengan n sisi.',
      notation: '|E(K_n)| = C(n, 2) = n(n - 1)/2 · |E(C_n)| = n',
      example: 'K₄ memiliki 4(3)/2 = 6 sisi; C₅ memiliki 5 sisi.',
      graphVisual: {
        title: 'Graf Lengkap K₄',
        directed: false,
        nodes: [
          { id: 'v1', label: 'v₁', x: 95, y: 50 },
          { id: 'v2', label: 'v₂', x: 225, y: 50 },
          { id: 'v3', label: 'v₃', x: 225, y: 170 },
          { id: 'v4', label: 'v₄', x: 95, y: 170 },
        ],
        edges: [
          { id: 'e1', from: 'v1', to: 'v2' },
          { id: 'e2', from: 'v2', to: 'v3' },
          { id: 'e3', from: 'v3', to: 'v4' },
          { id: 'e4', from: 'v4', to: 'v1' },
          { id: 'e5', from: 'v1', to: 'v3' },
          { id: 'e6', from: 'v2', to: 'v4' },
        ],
      },
    },
    {
      id: 't5-wn-reg',
      chapterId: 'ch-5',
      parentId: 't5',
      label: 'Graf Roda W_n & Graf Regular',
      category: 'definition',
      summary:
        'W_n dibentuk dengan menambahkan satu simpul pusat v_{n+1} pada C_n yang terhubung ke seluruh n simpul lingkaran.',
      formalDefinition:
        'W_n memiliki n + 1 simpul dan 2n sisi (n ≥ 3). Graf regular adalah graf sederhana yang setiap simpulnya memiliki derajat sama.',
      notation: '|V(W_n)| = n + 1 · |E(W_n)| = 2n',
      example: 'W₄ memiliki 5 simpul dan 8 sisi. K₄ adalah graf 3-regular.',
      graphVisual: {
        title: 'Graf Roda W₄ (5 Simpul, 8 Sisi)',
        directed: false,
        nodes: [
          { id: 'v1', label: 'v₁', x: 95, y: 45 },
          { id: 'v2', label: 'v₂', x: 225, y: 45 },
          { id: 'v3', label: 'v₃', x: 225, y: 175 },
          { id: 'v4', label: 'v₄', x: 95, y: 175 },
          { id: 'v5', label: 'v₅', x: 160, y: 110 },
        ],
        edges: [
          { id: 'c1', from: 'v1', to: 'v2' },
          { id: 'c2', from: 'v2', to: 'v3' },
          { id: 'c3', from: 'v3', to: 'v4' },
          { id: 'c4', from: 'v4', to: 'v1' },
          { id: 'r1', from: 'v5', to: 'v1' },
          { id: 'r2', from: 'v5', to: 'v2' },
          { id: 'r3', from: 'v5', to: 'v3' },
          { id: 'r4', from: 'v5', to: 'v4' },
        ],
      },
    },
    {
      id: 't5-bip',
      chapterId: 'ch-5',
      parentId: 't5',
      label: 'Graf Bipartit & K_{m,n}',
      category: 'definition',
      summary:
        'Himpunan simpul V dapat dipartisi menjadi V₁ dan V₂ (saling lepas, tak kosong) sehingga setiap sisi hanya menghubungkan V₁ dengan V₂.',
      formalDefinition:
        'V = V₁ ∪ V₂, V₁ ∩ V₂ = ∅. Pada graf bipartit lengkap K_{m,n}, |V₁| = m, |V₂| = n, dan setiap simpul di V₁ bertetangga dengan semua simpul di V₂.',
      notation: '|E(K_{m,n})| = m · n',
      example: 'K₂,₃ memiliki 5 simpul (2 di V₁, 3 di V₂) dan 2 × 3 = 6 sisi.',
      graphVisual: {
        title: 'Graf Bipartit Lengkap K₂,₃',
        directed: false,
        nodes: [
          { id: 'a1', label: 'u₁', x: 90, y: 70, partition: 1 },
          { id: 'a2', label: 'u₂', x: 90, y: 150, partition: 1 },
          { id: 'b1', label: 'v₁', x: 230, y: 45, partition: 2 },
          { id: 'b2', label: 'v₂', x: 230, y: 110, partition: 2 },
          { id: 'b3', label: 'v₃', x: 230, y: 175, partition: 2 },
        ],
        edges: [
          { id: 'e1', from: 'a1', to: 'b1' },
          { id: 'e2', from: 'a1', to: 'b2' },
          { id: 'e3', from: 'a1', to: 'b3' },
          { id: 'e4', from: 'a2', to: 'b1' },
          { id: 'e5', from: 'a2', to: 'b2' },
          { id: 'e6', from: 'a2', to: 'b3' },
        ],
      },
    },
    // Topic 6
    {
      id: 't6',
      chapterId: 'ch-6',
      parentId: 'root',
      label: '6. Representasi Matriks & Daftar',
      category: 'topic',
      summary:
        'Representasi komputasional graf menggunakan Matriks Ketetanggaan, Daftar Ketetanggaan, dan Matriks Insidensi.',
      notation: 'A_G (n × n) · Adj List · B_G (m × n)',
    },
    {
      id: 't6-adj-mat',
      chapterId: 'ch-6',
      parentId: 't6',
      label: 'Matriks Ketetanggaan A_G',
      category: 'definition',
      summary:
        'Matriks berukuran n × n dengan entri aᵢⱼ menyatakan banyaknya sisi yang menghubungkan simpul vᵢ dan vⱼ.',
      formalDefinition:
        'Untuk multigraf/pseudograf, aᵢⱼ = |{e ∈ E | f(e) = {vᵢ, vⱼ}}|. Untuk digraf tanpa sisi ganda, aᵢⱼ = 1 jika (vᵢ, vⱼ) ∈ E, 0 lainnya.',
      notation: 'deg_out(vᵢ) = ∑ⱼ aᵢⱼ · deg_in(vᵢ) = ∑ⱼ aⱼᵢ',
      example:
        'Pada graf berarah slide 67: baris 2 = [1, 0, 1, 1] ⇒ deg⁺(2) = 3; kolom 2 = [1, 0, 0, 1] ⇒ deg⁻(2) = 2.',
    },
    {
      id: 't6-adj-list',
      chapterId: 'ch-6',
      parentId: 't6',
      label: 'Daftar Ketetanggaan (Adjacency List)',
      category: 'example',
      summary:
        'Mencatat tetangga masing-masing simpul secara ringkas. Lebih hemat memori daripada matriks untuk graf jarang (sparse graph).',
      formalDefinition:
        'Matriks ketetanggaan unggul pada graf padat (|E| ≈ |V|²) dan pengecekan sisi O(1). Daftar ketetanggaan unggul pada graf jarang (|E| ≪ |V|²) karena tidak menyimpan |V|² entri.',
      notation: '1 → [2, 3] · 2 → [1, 3] · 5 → ∅',
      example:
        'Jika simpul 5 terisolasi, daftar ketetanggaannya kosong (-) tanpa perlu menyimpan baris nol sepanjang n.',
    },
    {
      id: 't6-inc-mat',
      chapterId: 'ch-6',
      parentId: 't6',
      label: 'Matriks Insidensi B_G',
      category: 'definition',
      summary:
        'Matriks berukuran |V| × |E| yang memetakan keterhubungan antara setiap simpul (baris) dan setiap sisi (kolom).',
      formalDefinition:
        'Graf tak berarah: bᵢⱼ = 1 jika vᵢ ujung eⱼ (bukan gelang), 2 jika eⱼ gelang di vᵢ, 0 lainnya. Graf berarah: 1 untuk simpul awal, -1 untuk simpul akhir, 2 untuk gelang.',
      notation: 'B_G = [bᵢⱼ] ukuran m × n (m = |V|, n = |E|)',
      example:
        'Pada graf 4 simpul dengan 9 sisi termasuk gelang di simpul 4 (Latihan 11), entri kolom terakhir pada baris 4 bernilai 2.',
    },
  ],
  quizzes: [
    {
      id: 'q-1',
      chapterId: 'ch-1',
      type: 'multiple_choice',
      difficulty: 'Dasar',
      prompt:
        'Dalam pemodelan peta keterhubungan kota-kota di Jawa Tengah menggunakan graf G = (V, E), apa yang direpresentasikan oleh himpunan E?',
      options: [
        'Kota-kota yang ditinjau di Jawa Tengah',
        'Jalan raya yang menghubungkan antar kota secara langsung',
        'Jarak kilometer dari setiap kota ke ibu kota provinsi',
        'Banyaknya rute berulang dalam satu minggu',
      ],
      correctIndex: 1,
      explanation:
        'Pada pemodelan graf keterhubungan kota, kota-kota dimodelkan sebagai simpul (vertex/V) dan jalan-jalan yang menghubungkan kota tersebut dimodelkan sebagai sisi (edge/E).',
    },
    {
      id: 'q-2',
      chapterId: 'ch-2',
      type: 'multiple_choice',
      difficulty: 'Dasar',
      prompt:
        'Suatu graf tak berarah dinyatakan sebagai graf sederhana (simple graph) apabila...',
      options: [
        'Memiliki maksimal satu gelang di tiap simpul',
        'Setiap simpulnya berderajat minimal 2',
        'Tidak memiliki sisi ganda maupun gelang (loop)',
        'Dapat dinyatakan dengan fungsi f : E → V × V',
      ],
      correctIndex: 2,
      explanation:
        'Sesuai definisi pada slide halaman 17, graf sederhana (simple graph) adalah graf tak berarah yang tidak memiliki sisi ganda (parallel edge) maupun gelang (loop).',
    },
    {
      id: 'q-3',
      chapterId: 'ch-2',
      type: 'short_answer',
      difficulty: 'Menengah',
      prompt:
        'Perhatikan graf tak berarah G₃ pada gambar: simpul 3 memiliki gelang e₈. Dalam definisi formal G₃ = (V₃, E₃, f₃), tuliskan hasil pemetaan f₃(e₈) dalam notasi himpunan paling ringkas!',
      graphData: {
        title: 'Graf G₃ (Latihan 5)',
        directed: false,
        nodes: [
          { id: '1', label: '1', x: 155, y: 38 },
          { id: '2', label: '2', x: 65, y: 110 },
          { id: '3', label: '3', x: 235, y: 110 },
          { id: '4', label: '4', x: 155, y: 182 },
        ],
        edges: [
          { id: 'e1', from: '1', to: '2', label: 'e₁' },
          { id: 'e2', from: '2', to: '3', label: 'e₂' },
          { id: 'e3', from: '1', to: '3', label: 'e₃', curvedOffset: -16 },
          { id: 'e4', from: '1', to: '3', label: 'e₄', curvedOffset: 16 },
          { id: 'e5', from: '2', to: '4', label: 'e₅' },
          { id: 'e6', from: '3', to: '4', label: 'e₆', curvedOffset: -16 },
          { id: 'e7', from: '3', to: '4', label: 'e₇', curvedOffset: 16 },
          { id: 'e8', from: '3', to: '3', label: 'e₈' },
        ],
      },
      acceptedAnswers: ['{3}', '{3,3}', '{3, 3}'],
      placeholder: 'Contoh: {1}',
      hint: 'Ingat pada graf tak berarah dengan gelang di simpul u, f(e) = {u, u} = {u}.',
      explanation:
        'Pada graf tak berarah, fungsi f memetakan sisi ke himpunan simpul ujungnya. Karena e₈ adalah gelang di simpul 3, maka f₃(e₈) = {3, 3} = {3}.',
    },
    {
      id: 'q-4',
      chapterId: 'ch-3',
      type: 'graph_case',
      difficulty: 'Dasar',
      caseTask: 'select_vertices',
      prompt:
        'Studi Kasus Graf: Klik langsung pada kanvas graf untuk memilih seluruh simpul yang merupakan LINGKUNGAN dari simpul a, yaitu N(a) pada graf G di bawah ini!',
      graphData: {
        title: 'Graf G (Latihan 6 — Lingkungan & Derajat)',
        directed: false,
        nodes: [
          { id: 'a', label: 'a', x: 75, y: 65 },
          { id: 'b', label: 'b', x: 170, y: 65 },
          { id: 'c', label: 'c', x: 265, y: 65 },
          { id: 'd', label: 'd', x: 170, y: 170 },
          { id: 'e', label: 'e', x: 75, y: 170 },
        ],
        edges: [
          { id: 's1', from: 'a', to: 'b' },
          { id: 's2', from: 'a', to: 'd' },
          { id: 's3', from: 'a', to: 'e', curvedOffset: -18 },
          { id: 's4', from: 'a', to: 'e', curvedOffset: 18 },
          { id: 's5', from: 'b', to: 'c' },
          { id: 's6', from: 'b', to: 'd' },
          { id: 's7', from: 'b', to: 'e' },
          { id: 's8', from: 'b', to: 'b' },
          { id: 's9', from: 'e', to: 'd', curvedOffset: -16 },
          { id: 's10', from: 'e', to: 'd', curvedOffset: 16 },
        ],
      },
      targetVertices: ['b', 'd', 'e'],
      explanation:
        'Lingkungan N(a) adalah himpunan simpul yang bertetangga langsung dengan a. Simpul a memiliki sisi ke b, d, dan e (sisi ganda ke e tetap dihitung satu simpul tetangga). Jadi N(a) = {b, d, e}.',
    },
    {
      id: 'q-5',
      chapterId: 'ch-3',
      type: 'graph_case',
      difficulty: 'Menengah',
      caseTask: 'count_value',
      prompt:
        'Studi Kasus Graf: Perhatikan graf tak berarah yang sama (terdapat gelang di simpul b dan sisi ganda). Berapakah derajat simpul b, yaitu deg(b)?',
      graphData: {
        title: 'Hitung deg(b) pada Graf G',
        directed: false,
        nodes: [
          { id: 'a', label: 'a', x: 75, y: 65 },
          { id: 'b', label: 'b', x: 170, y: 65 },
          { id: 'c', label: 'c', x: 265, y: 65 },
          { id: 'd', label: 'd', x: 170, y: 170 },
          { id: 'e', label: 'e', x: 75, y: 170 },
        ],
        edges: [
          { id: 's1', from: 'a', to: 'b' },
          { id: 's2', from: 'a', to: 'd' },
          { id: 's3', from: 'a', to: 'e', curvedOffset: -18 },
          { id: 's4', from: 'a', to: 'e', curvedOffset: 18 },
          { id: 's5', from: 'b', to: 'c' },
          { id: 's6', from: 'b', to: 'd' },
          { id: 's7', from: 'b', to: 'e' },
          { id: 's8', from: 'b', to: 'b' },
          { id: 's9', from: 'e', to: 'd', curvedOffset: -16 },
          { id: 's10', from: 'e', to: 'd', curvedOffset: 16 },
        ],
      },
      acceptedAnswers: ['6'],
      placeholder: 'Masukkan bilangan bulat',
      hint: 'Hitung sisi ke a, c, d, e, lalu tambahkan 2 untuk gelang di b.',
      explanation:
        'Simpul b bertumpuan dengan 4 sisi biasa ({a,b}, {b,c}, {b,d}, {b,e}) dan 1 buah gelang ({b}). Karena gelang dihitung 2 kali dalam derajat, maka deg(b) = 4 + 2 = 6.',
    },
    {
      id: 'q-6',
      chapterId: 'ch-3',
      type: 'multiple_choice',
      difficulty: 'Analisis',
      prompt:
        'Diberikan dua spesifikasi derajat untuk 5 simpul {a, b, c, d, e}:\n(1) deg(a)=2, deg(b)=3, deg(c)=1, deg(d)=1, deg(e)=2\n(2) deg(a)=2, deg(b)=3, deg(c)=3, deg(d)=4, deg(e)=4\nManakah yang dapat digambarkan sebagai graf tak berarah?',
      options: [
        'Hanya (1) dengan 4 sisi',
        'Hanya (2) dengan 8 sisi',
        'Keduanya dapat digambarkan',
        'Tidak keduanya karena ada derajat ganjil',
      ],
      correctIndex: 1,
      explanation:
        'Berdasarkan Teorema Jabat Tangan (Latihan 7), total derajat pada (1) adalah 2+3+1+1+2 = 9 (ganjil), sehingga |E| = 9/2 bukan bilangan bulat—mustahil ada grafnya. Total derajat pada (2) adalah 2+3+3+4+4 = 16, sehingga |E| = 8 sisi dan valid.',
    },
    {
      id: 'q-7',
      chapterId: 'ch-3',
      type: 'graph_case',
      difficulty: 'Menengah',
      caseTask: 'select_vertices',
      prompt:
        'Studi Kasus Graf Berarah: Klik pada kanvas untuk memilih seluruh simpul yang memiliki derajat masuk deg⁻(v) = 0 (tidak ada panah masuk sama sekali)!',
      graphData: {
        title: 'Graf Berarah (Identifikasi Sumber & Simpul Terisolasi)',
        directed: true,
        nodes: [
          { id: 'a', label: 'a', x: 60, y: 160 },
          { id: 'b', label: 'b', x: 115, y: 65 },
          { id: 'c', label: 'c', x: 195, y: 65 },
          { id: 'd', label: 'd', x: 265, y: 65 },
          { id: 'e', label: 'e', x: 265, y: 160 },
          { id: 'f', label: 'f', x: 195, y: 160 },
          { id: 'g', label: 'g', x: 120, y: 160 },
        ],
        edges: [
          { id: 'd1', from: 'a', to: 'b' },
          { id: 'd2', from: 'g', to: 'a' },
          { id: 'd3', from: 'g', to: 'b' },
          { id: 'd4', from: 'g', to: 'c' },
          { id: 'd5', from: 'f', to: 'g' },
          { id: 'd6', from: 'f', to: 'b' },
          { id: 'd7', from: 'f', to: 'c' },
          { id: 'd8', from: 'b', to: 'c' },
          { id: 'd9', from: 'c', to: 'd' },
        ],
      },
      targetVertices: ['e', 'f'],
      explanation:
        'Perhatikan arah panah pada tiap simpul: simpul f hanya memiliki panah keluar (ke g, b, c) sehingga deg⁻(f) = 0, sedangkan simpul e terisolasi (deg⁻(e) = 0). Simpul g menerima panah dari f, dan a menerima panah dari g.',
    },
    {
      id: 'q-8',
      chapterId: 'ch-4',
      type: 'short_answer',
      difficulty: 'Analisis',
      prompt:
        'Sebuah graf tak berarah G memiliki 4 simpul {a, b, c, d} dan 3 buah sisi: {c, b}, {a, b}, dan {b, d}. Berapakah banyaknya subgraf perentang (spanning subgraph) berbeda yang dimiliki oleh graf G?',
      acceptedAnswers: ['8'],
      placeholder: 'Masukkan angka bulat',
      hint: 'Pada subgraf perentang H = (W, F), W harus sama dengan V, sedangkan F boleh sebarang himpunan bagian dari E.',
      explanation:
        'Pada Latihan 9, setiap subgraf perentang wajib memuat seluruh 4 simpul (W = V), sedangkan himpunan sisinya F ⊆ E. Karena |E| = 3, banyaknya himpunan bagian dari E adalah 2³ = 8 subgraf perentang berbeda.',
    },
    {
      id: 'q-9',
      chapterId: 'ch-4',
      type: 'multiple_choice',
      difficulty: 'Menengah',
      prompt:
        'Diketahui graf sederhana G = ({v₁, v₂, v₃, v₄}, {{v₁, v₂}, {v₂, v₃}, {v₂, v₄}}). Bagaimana struktur graf komplemennya Ḡ?',
      options: [
        'Graf siklis C₄ yang menghubungkan keempat simpul',
        'Segitiga {v₁, v₃, v₄} dengan simpul v₂ terisolasi (deg(v₂) = 0)',
        'Graf lengkap K₄ karena semua sisi ditambahkan',
        'Hanya terdiri dari satu sisi {v₁, v₃}',
      ],
      correctIndex: 1,
      explanation:
        'Pada G, v₂ bertetangga dengan semua simpul lain (v₁, v₃, v₄). Sehingga pada komplemennya Ḡ, v₂ tidak bertetangga dengan siapa pun (terisolasi), sementara pasangan {v₁, v₃}, {v₁, v₄}, dan {v₃, v₄} menjadi bertetangga membentuk segitiga.',
    },
    {
      id: 'q-10',
      chapterId: 'ch-5',
      type: 'short_answer',
      difficulty: 'Menengah',
      prompt:
        'Mengacu pada Latihan 10 di materi: tentukan banyaknya sisi pada graf roda W₂₀₁₉!',
      acceptedAnswers: ['4038'],
      placeholder: 'Masukkan angka tanpa titik',
      hint: 'W_n dibentuk dari C_n (n sisi lingkaran) ditambah n sisi jari-jari dari simpul pusat v_{n+1}.',
      explanation:
        'Graf roda W_n memiliki n sisi pada lingkaran C_n dan n sisi yang menghubungkan simpul pusat ke tiap simpul di C_n, sehingga |E(W_n)| = 2n. Untuk n = 2019, banyaknya sisi adalah 2 × 2019 = 4038.',
    },
    {
      id: 'q-11',
      chapterId: 'ch-5',
      type: 'graph_case',
      difficulty: 'Analisis',
      caseTask: 'select_vertices',
      prompt:
        'Studi Kasus Graf Bipartit: Perhatikan graf sederhana di bawah ini. Jika simpul a dimasukkan ke dalam partisi V₁, klik seluruh simpul yang harus berada pada partisi V₁ (termasuk simpul a) agar setiap sisi menghubungkan V₁ ke V₂!',
      graphData: {
        title: 'Graf G — Penentuan Partisi Bipartit V₁',
        directed: false,
        nodes: [
          { id: 'a', label: 'a', x: 75, y: 55 },
          { id: 'b', label: 'b', x: 160, y: 55 },
          { id: 'c', label: 'c', x: 245, y: 55 },
          { id: 'd', label: 'd', x: 75, y: 165 },
          { id: 'e', label: 'e', x: 160, y: 165 },
          { id: 'f', label: 'f', x: 245, y: 165 },
        ],
        edges: [
          { id: 'p1', from: 'a', to: 'b' },
          { id: 'p2', from: 'a', to: 'd' },
          { id: 'p3', from: 'c', to: 'b' },
          { id: 'p4', from: 'c', to: 'd' },
          { id: 'p5', from: 'c', to: 'f' },
          { id: 'p6', from: 'e', to: 'b' },
          { id: 'p7', from: 'e', to: 'f' },
        ],
      },
      targetVertices: ['a', 'c', 'e'],
      explanation:
        'Karena a ∈ V₁ dan a bertetangga dengan b serta d, maka b, d ∈ V₂. Selanjutnya b bertetangga dengan c dan e, sehingga c, e ∈ V₁. Terakhir c dan e bertetangga dengan f, sehingga f ∈ V₂. Diperoleh partisi valid V₁ = {a, c, e} dan V₂ = {b, d, f}.',
    },
    {
      id: 'q-12',
      chapterId: 'ch-6',
      type: 'graph_case',
      difficulty: 'Menengah',
      caseTask: 'matrix_entry',
      prompt:
        'Studi Kasus Matriks Ketetanggaan: Lengkapi entri Matriks Ketetanggaan A_G (4 × 4) untuk graf sederhana tak berarah di bawah ini dengan mengklik sel matriks untuk beralih antara 0 dan 1.',
      graphData: {
        title: 'Graf G₁ untuk Matriks Ketetanggaan A_G',
        directed: false,
        nodes: [
          { id: '1', label: '1', x: 160, y: 38 },
          { id: '2', label: '2', x: 75, y: 110 },
          { id: '3', label: '3', x: 245, y: 110 },
          { id: '4', label: '4', x: 160, y: 182 },
        ],
        edges: [
          { id: 'e1', from: '1', to: '2' },
          { id: 'e2', from: '1', to: '3' },
          { id: 'e3', from: '2', to: '3' },
          { id: 'e4', from: '2', to: '4' },
          { id: 'e5', from: '3', to: '4' },
        ],
      },
      matrixConfig: {
        kind: 'adjacency',
        rowLabels: ['1', '2', '3', '4'],
        colLabels: ['1', '2', '3', '4'],
        expectedMatrix: [
          [0, 1, 1, 0],
          [1, 0, 1, 1],
          [1, 1, 0, 1],
          [0, 1, 1, 0],
        ],
      },
      explanation:
        'Simpul 1 bertetangga dengan 2 dan 3 (baris 1: [0, 1, 1, 0]). Simpul 2 bertetangga dengan 1, 3, 4 ([1, 0, 1, 1]). Simpul 3 bertetangga dengan 1, 2, 4 ([1, 1, 0, 1]). Simpul 4 bertetangga dengan 2 dan 3 ([0, 1, 1, 0]).',
    },
    {
      id: 'q-13',
      chapterId: 'ch-6',
      type: 'multiple_choice',
      difficulty: 'Dasar',
      prompt:
        'Dalam Matriks Insidensi (Matriks Bertumpuan) B_G untuk graf berarah yang memiliki satu gelang (loop) eⱼ pada simpul vᵢ, berapakah nilai entri bᵢⱼ?',
      options: ['0', '1', '-1', '2'],
      correctIndex: 3,
      explanation:
        'Sesuai definisi pada slide halaman 72, jika eⱼ adalah gelang pada simpul vᵢ (sekaligus simpul awal dan simpul akhir), maka nilai entrinya pada matriks insidensi B_G adalah 2.',
    },
    {
      id: 'q-14',
      chapterId: 'ch-6',
      type: 'short_answer',
      difficulty: 'Menengah',
      prompt:
        'Diketahui matriks ketetanggaan sebuah graf berarah G (simpul 1, 2, 3, 4) memiliki baris ke-2 berupa [1, 0, 1, 1] dan kolom ke-2 berupa [1, 0, 0, 1]. Berapakah derajat keluar deg_out(2)?',
      acceptedAnswers: ['3'],
      placeholder: 'Masukkan angka',
      hint: 'deg_out(vᵢ) adalah jumlah nilai pada baris ke-i.',
      explanation:
        'Pada graf berarah, deg_out(vᵢ) = ∑ aᵢⱼ merupakan jumlah elemen pada baris ke-i. Baris ke-2 adalah [1, 0, 1, 1], sehingga deg_out(2) = 1 + 0 + 1 + 1 = 3.',
    },
  ],
};
