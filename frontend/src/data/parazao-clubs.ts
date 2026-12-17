export type ClubTheme = {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  surfaceTint: string;
  badgeText: string;
  swatches: { name: string; hex: string }[];
};

export type ClubStadium = {
  officialName: string;
  popularName: string;
  nickname?: string;
  location: string;
  capacity: string;
  inauguration: string;
  notes: string[];
  secondaryVenue?: {
    name: string;
    popularName: string;
    location: string;
    capacity: string;
    note: string;
  };
};

export type ClubSource = {
  category: "Oficial" | "Jornalística";
  label: string;
  url: string;
};

export type ParazaoClub = {
  id: string;
  slug: string;
  officialName: string;
  popularName: string;
  acronym: string;
  nicknames: string[];
  founded: string;
  city: string;
  originNote?: string;
  region: string;
  colorsDescription: string;
  mascot: string;
  symbol?: string;
  supporters: string;
  rival: string;
  derby: string;
  logo: string;
  headline: string;
  theme: ClubTheme;
  stadium: ClubStadium;
  history: string[];
  achievements: {
    titles: string[];
    highlight: string;
  };
  administration: {
    president: string;
    mandate?: string;
    vicePresidents?: string;
    coach2027: string;
    staffNotes?: string[];
    website?: string;
    instagram?: string;
    contact?: string;
  };
  curiosities: string[];
  parazao2027: {
    status: string;
    group?: string;
    otherCompetitions: string[];
    recentTimeline?: string[];
    firstPhaseMatches?: string[];
    notes?: string[];
  };
  sources: ClubSource[];
};

export const PARAZAO_CLUBS: ParazaoClub[] = [
  {
    id: "paysandu",
    slug: "paysandu",
    officialName: "Paysandu Sport Club",
    popularName: "Paysandu",
    acronym: "PSC",
    nicknames: ["Papão", "Papão da Curuzu", "Bicolor"],
    founded: "2 de fevereiro de 1914",
    city: "Belém",
    region: "Região Metropolitana de Belém",
    colorsDescription: "Azul celeste e branco",
    mascot: "Lobo",
    supporters: "Fiel Bicolor",
    rival: "Clube do Remo",
    derby: "Re-Pa",
    logo: "/clubs/paysandu.png",
    headline: "Maior campeão estadual do Pará, dono de 51 títulos paraenses e protagonista de noites históricas na Libertadores.",
    theme: {
      primary: "#38bdf8",
      secondary: "#ffffff",
      accent: "#7dd3fc",
      glow: "rgba(56, 189, 248, 0.34)",
      surfaceTint: "rgba(14, 116, 180, 0.24)",
      badgeText: "#03182b",
      swatches: [
        { name: "Azul Celeste", hex: "#38bdf8" },
        { name: "Branco", hex: "#ffffff" },
      ],
    },
    stadium: {
      officialName: "Estádio Leônidas Sodré de Castro",
      popularName: "Banpará Curuzu",
      location: "Avenida Almirante Barroso, Belém, Pará",
      capacity: "16.200 espectadores",
      inauguration: "Adquirido pelo clube em 1918",
      notes: [
        "O Caldeirão da Curuzu é a casa histórica do Papão desde 1918 e palco de grandes decisões estaduais e nacionais.",
      ],
    },
    history: [
      "Fundado em 2 de fevereiro de 1914, em Belém, o Paysandu Sport Club é um dos clubes mais tradicionais do futebol paraense e da Região Norte.",
      "O nome Paysandu faz referência à cidade uruguaia de Paysandú, palco de um episódio histórico conhecido como Tomada de Paysandú, ocorrido em 1865.",
      "Ao longo de sua trajetória, o clube construiu uma história marcada por conquistas estaduais, regionais e nacionais, consolidando a maior galeria de troféus do Campeonato Paraense.",
      "Um dos momentos mais marcantes aconteceu em 2002, quando conquistou a Copa dos Campeões e garantiu vaga na Copa Libertadores da América de 2003.",
      "Na Libertadores de 2003, o Paysandu chegou às oitavas de final e protagonizou uma vitória histórica sobre o Boca Juniors, em plena Bombonera, na Argentina.",
      "O clube é um dos protagonistas do Re-Pa, clássico disputado contra o Clube do Remo, considerado uma das maiores rivalidades do futebol brasileiro.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense: 51 títulos (1920 a 2026)",
        "Campeonato Brasileiro Série B: 2 títulos (1991 e 2001)",
        "Copa Verde: 6 títulos (2016, 2018, 2022, 2024, 2025 e 2026)",
        "Copa dos Campeões: 1 título (2002)",
        "Copa Norte: 2 títulos (2002 e 2026)",
      ],
      highlight: "Total de 62 títulos oficiais contabilizados pelo clube, incluindo o hexacampeonato da Copa Verde em 2026.",
    },
    administration: {
      president: "Márcio Tuma",
      mandate: "Biênio 2027–2028",
      vicePresidents: "Diego Moura e Ícaro Sereni",
      coach2027: "A confirmar para a temporada 2027",
      website: "https://www.paysandu.com.br/",
    },
    curiosities: [
      "O Paysandu é conhecido nacionalmente pelo apelido de Papão e tem o Lobo como mascote oficial.",
      "Sua torcida é chamada de Fiel Bicolor.",
      "O Estádio da Curuzu foi adquirido pelo clube em 1918.",
      "Disputou a Copa Libertadores da América pela primeira vez em 2003, vencendo o Boca Juniors na Argentina.",
      "É o maior campeão da história do Campeonato Paraense, com 51 conquistas até 2026.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027",
      otherCompetitions: ["Campeonato Paraense", "Supercopa Grão-Pará 2027"],
      notes: [
        "Enfrenta o Capitão Poço na abertura da temporada estadual em duelo válido simultaneamente pela Supercopa Grão-Pará 2027 e pela 1ª rodada do Parazão.",
      ],
    },
    sources: [
      { category: "Oficial", label: "Site oficial do Paysandu", url: "https://www.paysandu.com.br/" },
      { category: "Oficial", label: "História do clube", url: "https://www.paysandu.com.br/clube/historia" },
      { category: "Oficial", label: "Títulos e conquistas", url: "https://www.paysandu.com.br/clube/titulos" },
      { category: "Oficial", label: "Estrutura e informações do estádio", url: "https://www.paysandu.com.br/clube/estrutura" },
      { category: "Oficial", label: "Diretoria e poderes do clube", url: "https://www.paysandu.com.br/clube/poderes" },
      { category: "Jornalística", label: "GE - Eleição da presidência para 2027/2028", url: "https://ge.globo.com/pa/futebol/times/paysandu/noticia/2026/11/03/em-chapa-unica-marcio-tuma-e-aclamado-presidente-do-paysandu-para-o-bienio-202728.ghtml" },
      { category: "Jornalística", label: "CBF - Paysandu hexacampeão da Copa Verde", url: "https://www.cbf.com.br/futebol-brasileiro/noticias/competicoes-copa-verde-cpm/a/paysandu-e-hexacampeao-da-copa-verde" },
      { category: "Oficial", label: "Estatuto social do Paysandu", url: "https://www.paysandu.com.br/pdf/estatuto_paysandu_2016_ok.pdf" },
    ],
  },
  {
    id: "remo",
    slug: "remo",
    officialName: "Clube do Remo",
    popularName: "Remo",
    acronym: "CDR",
    nicknames: [
      "Leão Azul",
      "Rei da Amazônia",
      "O Mais Querido",
      "Filho da Glória e do Triunfo",
      "Clube de Periçá",
    ],
    founded: "5 de fevereiro de 1905",
    city: "Belém",
    region: "Região Metropolitana de Belém",
    colorsDescription: "Azul-marinho e branco",
    mascot: "Leão Malino",
    supporters: "Fenômeno Azul",
    rival: "Paysandu Sport Club",
    derby: "Re-Pa (e Re-Tu contra a Tuna Luso)",
    logo: "/clubs/remo.png",
    headline: "Fundado nas águas da Baía do Guajará em 1905, o Rei da Amazônia soma 49 títulos estaduais e arrasta o Fenômeno Azul.",
    theme: {
      primary: "#1e40af",
      secondary: "#f8fafc",
      accent: "#60a5fa",
      glow: "rgba(30, 64, 175, 0.42)",
      surfaceTint: "rgba(10, 31, 78, 0.34)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Azul-Marinho", hex: "#0a2540" },
        { name: "Branco", hex: "#ffffff" },
      ],
    },
    stadium: {
      officialName: "Estádio Evandro Almeida",
      popularName: "Banpará Baenão",
      location: "Avenida Almirante Barroso, Belém, Pará",
      capacity: "13.792 espectadores (referência esportiva atual; site oficial cita 18 mil lugares)",
      inauguration: "15 de agosto de 1917",
      notes: [
        "O Baenão é a casa histórica do Clube do Remo e um dos principais patrimônios esportivos do futebol paraense.",
      ],
      secondaryVenue: {
        name: "Estádio Estadual Jornalista Edgar Proença",
        popularName: "Mangueirão",
        location: "Belém, Pará",
        capacity: "Aproximadamente 50.000 espectadores",
        note: "Recebe partidas de grande público, incluindo clássicos Re-Pa e compromissos nacionais.",
      },
    },
    history: [
      "O Clube do Remo foi fundado em 5 de fevereiro de 1905, inicialmente com o nome de Grupo do Remo, por atletas que deixaram o Sport Club do Pará após divergências na organização de uma regata.",
      "Entre os fundadores estavam Victor Engelhard, Raul Engelhard, Eugênio Soares, Narciso Borges, José Henrique Danin, Vasco Abreu e Jean Marechal.",
      "Em 1908, o clube atravessou uma crise que levou à sua extinção, mas um grupo preservou barcos e materiais e reorganizou a agremiação em 15 de agosto de 1911 — episódio célebre dos Onze Rowers Remistas. Em 1914, adotou oficialmente o nome Clube do Remo.",
      "O futebol foi incorporado em 1913, ano em que o Remo estreou no Campeonato Paraense já conquistando o título e iniciando um heptacampeonato consecutivo (1913–1919). Em 1917, inaugurou o Estádio Evandro Almeida (Baenão).",
      "Na década de 1990, viveu nova hegemonia com cinco títulos estaduais seguidos entre 1993 e 1997. Em 2005, conquistou o Campeonato Brasileiro da Série C com a maior média de público do país naquele ano.",
      "Em 2021, ergueu a Copa Verde e, em 2025, conquistou mais um Campeonato Paraense, alcançando 49 títulos estaduais segundo a relação oficial do clube.",
    ],
    achievements: {
      titles: [
        "Campeonato Brasileiro Série C: 2005",
        "Copa Verde: 2021",
        "Campeonato Paraense: 49 títulos (incluindo o hepta 1913–1919 e o penta 1993–1997)",
        "Campeonato Norte-Nordeste: 1971",
        "Taça Norte: 1968, 1969 e 1971",
        "Torneio Pará-Ceará (1993), Pará-Maranhão (1977) e Pará-Goiás (1972)",
        "Torneio Início do Campeonato Paraense: 14 conquistas",
      ],
      highlight: "Heptacampeão paraense consecutivo entre 1913 e 1919 e campeão nacional da Série C em 2005.",
    },
    administration: {
      president: "Glauber Gonçalves",
      mandate: "Triênio 2027–2029",
      vicePresidents: "Jean Klay e Carlos Augusto (Guto Nobre)",
      coach2027: "Eduardo Baptista",
      staffNotes: [
        "Auxiliar técnico: Julio Kenaifes Schiavon",
        "Analista de desempenho: Lucas Matheus Brito",
      ],
      website: "https://www.clubedoremo.com.br/",
      instagram: "https://www.instagram.com/clubedoremo/",
    },
    curiosities: [
      "Nasceu para os esportes náuticos; sua primeira embarcação foi a baleeira Tibiriçá, lançada ao mar em 1905.",
      "Foi reorganizado em 15 de agosto de 1911 pelos Onze Rowers Remistas após três anos inativo.",
      "O mascote Leão Malino foi criado em 2014 por campanha da própria torcida, que escolheu o nome por votação popular.",
      "Registrou média histórica de 30.869 torcedores por partida na campanha do título brasileiro da Série C de 2005.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027",
      group: "Grupo B",
      otherCompetitions: ["Campeonato Paraense", "Copa Norte", "Copa do Brasil", "Campeonato Brasileiro Série B"],
      firstPhaseMatches: [
        "1ª rodada: Remo x São Raimundo",
        "2ª rodada: Remo x Paysandu",
        "3ª rodada: Urumajó x Remo",
        "4ª rodada: Tuna Luso x Remo",
        "5ª rodada: Remo x Castanhal",
        "6ª rodada: Águia de Marabá x Remo",
      ],
    },
    sources: [
      { category: "Oficial", label: "Site oficial do Clube do Remo", url: "https://www.clubedoremo.com.br/" },
      { category: "Oficial", label: "História oficial do Remo", url: "https://clubedoremo.com.br/historia/" },
      { category: "Oficial", label: "Títulos oficiais do Remo", url: "https://clubedoremo.com.br/titulos" },
      { category: "Oficial", label: "Patrimônio e estádio", url: "https://www.clubedoremo.com.br/patrimonio" },
      { category: "Oficial", label: "Símbolos oficiais", url: "https://clubedoremo.com.br/simbolos" },
      { category: "Oficial", label: "FPF - Perfil do Clube do Remo", url: "https://www.fpfpara.com.br/filiado/1" },
      { category: "Jornalística", label: "GE - Eleição de Glauber Gonçalves (2027–2029)", url: "https://ge.globo.com/pa/futebol/times/remo/noticia/2026/11/08/glauber-goncalves-e-eleito-presidente-do-remo-para-o-trienio-2027-2029.ghtml" },
      { category: "Jornalística", label: "GE - Curiosidades sobre o Leão de Periçá", url: "https://ge.globo.com/pa/futebol/times/remo/noticia/2024/02/05/no-aniversario-do-remo-veja-fatos-e-curiosidades-sobre-o-leao-de-perica.ghtml" },
      { category: "Jornalística", label: "Remo 100% - Tabela detalhada do Parazão 2027", url: "https://www.remo100porcento.com/futebol-profissional/2026/fpf-detalha-tabela-do-parazao-2027-confira-datas-e-horarios-dos-jogos-do-remo" },
      { category: "Oficial", label: "Contratação de Eduardo Baptista para 2027", url: "https://www.clubedoremo.com.br/noticias/clube-do-remo-acerta-a-contratacao-do-tecnico-eduardo-baptista-para-2027" },
    ],
  },
  {
    id: "tuna-luso",
    slug: "tuna-luso",
    officialName: "Tuna Luso Brasileira",
    popularName: "Tuna Luso",
    acronym: "TLB",
    nicknames: ["Águia do Souza", "Águia Guerreira", "Cruzmaltina"],
    founded: "1º de janeiro de 1903",
    city: "Belém",
    region: "Região Metropolitana de Belém",
    colorsDescription: "Verde e branco (com cruz pátea vermelha)",
    symbol: "Cruz pátea vermelha",
    mascot: "Águia",
    supporters: "Torcida Cruzmaltina",
    rival: "Paysandu e Clube do Remo",
    derby: "Pa-Tu e Re-Tu",
    logo: "/clubs/tuna-luso.png",
    headline: "Clube mais antigo do Parazão (1903), a Águia do Souza foi a primeira equipe da Região Norte a conquistar títulos nacionais.",
    theme: {
      primary: "#16a34a",
      secondary: "#ffffff",
      accent: "#ef4444",
      glow: "rgba(22, 163, 74, 0.34)",
      surfaceTint: "rgba(15, 82, 45, 0.28)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Verde Esmeralda", hex: "#16a34a" },
        { name: "Branco", hex: "#ffffff" },
        { name: "Cruz Pátea", hex: "#dc2626" },
      ],
    },
    stadium: {
      officialName: "Estádio Francisco Vasques",
      popularName: "Estádio do Souza (Souzão)",
      location: "Bairro do Souza, Belém, Pará",
      capacity: "Aproximadamente 6.000 espectadores",
      inauguration: "7 de julho de 1935 (Tuna Luso 1 x 1 Santa Cruz-PE)",
      notes: [
        "Homenageia Francisco Vasques, dirigente fundamental para o desenvolvimento do futebol tunante.",
      ],
    },
    history: [
      "A Tuna Luso Brasileira foi fundada em 1º de janeiro de 1903, em Belém, por imigrantes portugueses, surgindo inicialmente como uma associação musical e cultural chamada Tuna Luso Caixeiral.",
      "O esporte foi incorporado nos primeiros anos com destaque para o remo, enquanto o futebol passou a ser praticado em 1915, tornando-se rapidamente uma das grandes forças do estado.",
      "Conquistou seu primeiro Campeonato Paraense em 1937 e acumulou dez troféus estaduais ao longo das décadas seguintes.",
      "Na década de 1980, alcançou um marco histórico ao vencer a Taça de Prata de 1985 (equivalente à Série B do Brasileiro), tornando-se o primeiro clube da Região Norte campeão nacional. Em 1992, conquistou também a Série C.",
      "Após um período de reconstrução, venceu a Segunda Divisão estadual em 2020, foi vice-campeã paraense em 2021 e conquistou a edição inaugural da Copa Grão-Pará em 2024.",
    ],
    achievements: {
      titles: [
        "Campeonato Brasileiro Série B (Taça de Prata): 1985",
        "Campeonato Brasileiro Série C: 1992",
        "Campeonato Paraense: 10 títulos (1937, 1938, 1941, 1948, 1951, 1955, 1958, 1970, 1983 e 1988)",
        "Copa Grão-Pará: 2024",
        "Campeonato Paraense Segunda Divisão: 2020",
      ],
      highlight: "Primeiro clube da Região Norte a conquistar um título nacional (Série B de 1985 e Série C de 1992).",
    },
    administration: {
      president: "A confirmar",
      coach2027: "Pedro Henrique Chaves",
      staffNotes: ["Sede social: Avenida Almirante Barroso, 4110, bairro Souza, Belém, Pará."],
      website: "https://tunalusobrasileira.com.br/",
    },
    curiosities: [
      "Nasceu como associação musical ('Tuna' remete aos grupos musicais tradicionais portugueses).",
      "Seu estádio, o Francisco Vasques, foi inaugurado em 1935 em amistoso contra o Santa Cruz de Pernambuco.",
      "Além do futebol, mantém forte tradição poliesportiva no remo, natação e voleibol.",
    ],
    parazao2027: {
      status: "Confirmada na primeira divisão estadual de 2027",
      otherCompetitions: ["Campeonato Paraense"],
    },
    sources: [
      { category: "Oficial", label: "Site oficial da Tuna Luso Brasileira", url: "https://tunalusobrasileira.com.br/" },
      { category: "Oficial", label: "História da Tuna Luso", url: "https://tunaluso.com.br/historia/" },
      { category: "Oficial", label: "Estádio Francisco Vasques", url: "https://tunaluso.com.br/estadio/" },
      { category: "Oficial", label: "FPF - Perfil da Tuna Luso", url: "https://www.fpfpara.com.br/filiado/22" },
      { category: "Jornalística", label: "GE - História e fundação da Tuna Luso", url: "https://ge.globo.com/pa/futebol/times/tuna-luso/noticia/2024/01/01/comemora-cruzmaltino-tuna-completa-121-anos-de-fundacao-nesta-segunda-feira-dia-1o.ghtml" },
      { category: "Jornalística", label: "GE - História do Estádio Francisco Vasques", url: "https://ge.globo.com/pi/futebol/brasileiro-feminino-serie" },
    ],
  },
  {
    id: "capitao-poco",
    slug: "capitao-poco",
    officialName: "Capitão Poço Esporte Clube",
    popularName: "Capitão Poço",
    acronym: "CPEC",
    nicknames: ["Laranja Mecânica", "CAP"],
    founded: "7 de setembro de 2018",
    city: "Capitão Poço",
    region: "Nordeste Paraense",
    colorsDescription: "Laranja, azul e preto (laranja e preto predominantes no uniforme e azul no escudo)",
    mascot: "A confirmar",
    supporters: "Torcida da Laranja Mecânica",
    rival: "A confirmar",
    derby: "A confirmar",
    logo: "/clubs/capitao-poco.png",
    headline: "Nascida de um sonho entre amigos em 2018, a Laranja Mecânica conquistou a Copa Grão-Pará 2026 e vai estrear na Copa do Brasil.",
    theme: {
      primary: "#f97316",
      secondary: "#2563eb",
      accent: "#fb923c",
      glow: "rgba(249, 115, 22, 0.36)",
      surfaceTint: "rgba(154, 52, 18, 0.24)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Laranja Vibrante", hex: "#f97316" },
        { name: "Azul Escudo", hex: "#2563eb" },
        { name: "Preto", hex: "#111827" },
      ],
    },
    stadium: {
      officialName: "Estádio Municipal José Rufino de Souza",
      popularName: "Rufinão",
      location: "Avenida Fernando Guilhon, bairro DER, Capitão Poço, Pará",
      capacity: "1.600 espectadores liberados",
      inauguration: "Estrutura municipal concluída em 2019",
      notes: [
        "Para partidas nacionais com exigência maior de público, como a Copa do Brasil de 2027, o clube indicou o Estádio Diogão, em Bragança.",
      ],
    },
    history: [
      "O Capitão Poço Esporte Clube foi fundado em 7 de setembro de 2018, a partir do sonho de Benedito Pedro de Araújo, conhecido como Bené Garrafão, de dar ao município um representante profissional.",
      "A ideia nasceu numa conversa em um bar da cidade e ganhou força com apoio da comunidade — incluindo um bingo que contou com a doação de uma motocicleta para arrecadar os primeiros recursos.",
      "Após estrear na Segunda Divisão paraense em 2021, conquistou o vice-campeonato da Série B1 em 2024 e subiu à elite estadual.",
      "Na estreia na primeira divisão em 2025, encarou o Paysandu na Curuzu e chegou às quartas de final. Em 2026, fez ainda melhor: terminou a primeira fase em 2º lugar e conquistou a Copa Grão-Pará vencendo o Castanhal por 1 a 0 (gol do zagueiro Paulão).",
      "O título de 2026 garantiu ao clube vagas inéditas na Copa do Brasil de 2027 e na Supercopa Grão-Pará de 2027.",
    ],
    achievements: {
      titles: [
        "Copa Grão-Pará: 2026",
        "Campeonato Paraense Série B1: Vice-campeão em 2024",
      ],
      highlight: "Campeão da Copa Grão-Pará de 2026, garantindo participação inédita na Copa do Brasil 2027.",
    },
    administration: {
      president: "Benedito Pedro de Araújo (Bené Garrafão)",
      coach2027: "A confirmar",
      instagram: "https://www.instagram.com/capitaopocoec/",
    },
    curiosities: [
      "O projeto nasceu em uma mesa de bar e contou com um bingo com motocicleta doada para sair do papel.",
      "O apelido Laranja Mecânica marcou rapidamente a identidade do clube no interior paraense.",
      "O gol do primeiro título profissional da história do clube foi marcado pelo zagueiro Paulão na final da Copa Grão-Pará 2026.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027",
      group: "Grupo B",
      otherCompetitions: ["Campeonato Paraense", "Supercopa Grão-Pará 2027", "Copa do Brasil 2027"],
      firstPhaseMatches: [
        "1ª rodada: Paysandu x Capitão Poço (também vale a Supercopa Grão-Pará)",
        "2ª rodada: São Raimundo x Capitão Poço",
        "3ª rodada: Capitão Poço x Tuna Luso",
        "4ª rodada: Castanhal x Capitão Poço",
        "5ª rodada: Capitão Poço x Águia de Marabá",
        "6ª rodada: Capitão Poço x Urumajó",
      ],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Capitão Poço", url: "https://www.fpfpara.com.br/filiado/36" },
      { category: "Oficial", label: "FPF - Capitão Poço conquista a Copa Grão-Pará 2026", url: "https://www.fpfpara.com.br/noticia/4288" },
      { category: "Oficial", label: "FPF - Congresso técnico e grupos do Parazão 2027", url: "https://www.fpfpara.com.br/noticia/4598" },
      { category: "Jornalística", label: "GE - Estreante na Segundinha, Capitão Poço aposta em nova geração", url: "https://ge.globo.com/pa/futebol/paraense-segunda-divisao/noticia/estreante-na-segundinha-capitao-poco-aposta-em-tecnico-da-nova-geracao-e-volante-ex-dupla-re-pa.ghtml" },
      { category: "Jornalística", label: "GE - Capitão Poço vence Castanhal e jogará Copa do Brasil", url: "https://ge.globo.com/pa/futebol/noticia/2026/03/09/capitao-poco-vence-castanhal-na-final-da-grao-para-e-jogara-copa-do-brasil-pela-1a-vez-em-2027.ghtml" },
      { category: "Jornalística", label: "GE - Capitão Poço indica Bragança na Copa do Brasil", url: "https://ge.globo.com/google/amp/pa/futebol/times/capitao-poco" },
    ],
  },
  {
    id: "aguia-de-maraba",
    slug: "aguia-de-maraba",
    officialName: "Águia de Marabá Futebol Clube",
    popularName: "Águia de Marabá",
    acronym: "AMFC",
    nicknames: ["Azulão", "Azulão Marabaense", "Águia"],
    founded: "22 de janeiro de 1982",
    city: "Marabá",
    region: "Sudeste Paraense",
    colorsDescription: "Azul, vermelho e branco",
    mascot: "Águia",
    supporters: "Torcida Organizada do Águia de Marabá (TOAM)",
    rival: "Gavião Kyikatejê",
    derby: "Clássico Marabaense",
    logo: "/clubs/aguia-de-maraba.png",
    headline: "Potência do sudeste paraense, o Azulão conquistou o Parazão de 2023 nos pênaltis no Baenão e acumulou taças estaduais recentes.",
    theme: {
      primary: "#1d4ed8",
      secondary: "#dc2626",
      accent: "#93c5fd",
      glow: "rgba(29, 78, 216, 0.36)",
      surfaceTint: "rgba(30, 58, 138, 0.28)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Azul Marabaense", hex: "#1d4ed8" },
        { name: "Vermelho", hex: "#dc2626" },
        { name: "Branco", hex: "#ffffff" },
      ],
    },
    stadium: {
      officialName: "Estádio Municipal Zinho de Oliveira",
      popularName: "Zinho Oliveira",
      nickname: "Ninho das Aves",
      location: "Marabá, Pará",
      capacity: "Aproximadamente 5.000 espectadores",
      inauguration: "Principal praça esportiva de Marabá",
      notes: [
        "Palco de grandes campanhas do Azulão no Campeonato Paraense e na Copa do Brasil.",
      ],
    },
    history: [
      "Fundado em 22 de janeiro de 1982, inicialmente como Águia Esporte Clube, por Emivaldo Milhomem com apoio de Valtemir Pereira Lima (Bezourão), nasceu para disputar competições municipais de Marabá.",
      "Após conquistar títulos locais nos anos 1980 e 1990, profissionalizou-se em 1999 e rapidamente passou a incomodar os clubes da capital.",
      "Em 2008, foi vice-campeão paraense e terminou a Série C do Brasileiro em 5º lugar. Em 2009, protagonizou vitória memorável por 2 a 1 sobre o Fluminense pela Copa do Brasil.",
      "O auge histórico chegou em 2023, com a conquista inédita do Campeonato Paraense da primeira divisão ao bater o Clube do Remo nos pênaltis, em pleno Baenão.",
      "Manteve o embalo ao vencer a Supercopa Grão-Pará em 2024, a Copa Grão-Pará em 2025 e alcançar a 4ª fase da Copa do Brasil em 2026.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense: 2023",
        "Supercopa Grão-Pará: 2024",
        "Copa Grão-Pará: 2025",
        "Campeonato Paraense Série B1: 2015",
        "Copa Meio-Norte / Copa Ferreirinha: 2000 e 2002",
        "Campeonato Marabaense: 1989, 1992 e 1993",
        "Vice-campeonato Paraense: 2008",
      ],
      highlight: "Campeão Paraense de 2023 no Baenão e campeão da Supercopa Grão-Pará (2024) e Copa Grão-Pará (2025).",
    },
    administration: {
      president: "Sebastião Ferreira Neto (Ferreirinha)",
      coach2027: "Flávio Tanajura",
      website: "https://aguiademaraba.com.br/",
      contact: "contato@aguiademaraba.com.br | (94) 3324-2394",
    },
    curiosities: [
      "Profissionalizou-se apenas em 1999, 17 anos após a fundação.",
      "Venceu o Fluminense por 2 a 1 pela Copa do Brasil de 2009.",
      "Alcançou a 4ª fase da Copa do Brasil em 2026, sua melhor campanha nacional no torneio.",
      "Seu estádio, o Zinho Oliveira, é apelidado pela torcida de Ninho das Aves.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027",
      otherCompetitions: ["Campeonato Paraense", "Campeonato Brasileiro Série D 2027"],
    },
    sources: [
      { category: "Oficial", label: "Site oficial do Águia de Marabá", url: "https://aguiademaraba.com.br/" },
      { category: "Oficial", label: "História oficial do Águia", url: "https://aguiademaraba.com.br/clube/historia" },
      { category: "Oficial", label: "FPF - Perfil do Águia de Marabá", url: "https://www.fpfpara.com.br/filiado/2" },
      { category: "Jornalística", label: "GE - Águia comemora 43 anos de trajetória", url: "https://ge.globo.com/pa/futebol/times/aguia-de-maraba/noticia/2025/01/22/aguia-comemora-43-anos-nesta-quarta-feira-veja-um-resumo-da-trajetoria-da-equipe.ghtml" },
      { category: "Jornalística", label: "Futebol Mundial - Histórico e títulos do Águia", url: "https://futebolmundial.com.br/brasil/clubes/aguia-de-maraba/" },
      { category: "Oficial", label: "Estádio Zinho Oliveira", url: "https://aguiademarabafc.com/estadio/" },
    ],
  },
  {
    id: "castanhal",
    slug: "castanhal",
    officialName: "Castanhal Esporte Clube",
    popularName: "Castanhal",
    acronym: "CEC",
    nicknames: ["Japiim", "Japiim da Estrada", "Aurinegro"],
    founded: "7 de setembro de 1924",
    city: "Castanhal",
    region: "Nordeste Paraense",
    colorsDescription: "Amarelo e preto",
    mascot: "Japiim",
    supporters: "Torcida Aurinegra do Japiim",
    rival: "Bragantino Clube do Pará",
    derby: "Clássico da Estrada",
    logo: "/clubs/castanhal.png",
    headline: "Clube centenário da Cidade Modelo, o Japiim da Estrada joga no reconstruído Modelão e retorna à Série D e à Copa do Brasil em 2027.",
    theme: {
      primary: "#eab308",
      secondary: "#18181b",
      accent: "#fde047",
      glow: "rgba(234, 179, 8, 0.34)",
      surfaceTint: "rgba(113, 63, 18, 0.25)",
      badgeText: "#090d16",
      swatches: [
        { name: "Amarelo Ouro", hex: "#eab308" },
        { name: "Preto", hex: "#111827" },
      ],
    },
    stadium: {
      officialName: "Estádio Maximino Porpino Filho",
      popularName: "Modelão",
      location: "Bairro Estrela, Castanhal, Pará",
      capacity: "7.000 espectadores",
      inauguration: "1947 (reinaugurado em 28 de janeiro de 2026)",
      notes: [
        "Passou por ampla reconstrução com investimento de R$ 12,6 milhões, ganhando novas arquibancadas, gramado, drenagem, vestiários e área de imprensa.",
      ],
    },
    history: [
      "Fundado em 7 de setembro de 1924, o Castanhal Esporte Clube é uma das instituições mais tradicionais do interior paraense.",
      "Representante da Cidade Modelo, adotou o japiim — ave típica da Amazônia — como mascote e identidade.",
      "Em 2000, alcançou o vice-campeonato paraense diante do Paysandu e, em 2003, conquistou o título da segunda divisão estadual.",
      "Somou quatro conquistas como Campeão do Interior (2000, 2004, 2020 e 2021) e, em 2026, viveu temporada marcante ao chegar à semifinal do Parazão e eliminar o Guarani na Copa do Brasil, avançando até a 3ª fase.",
      "A campanha de 2026 devolveu ao Japiim o calendário nacional na Série D e na Copa do Brasil de 2027.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense Segunda Divisão: 2003",
        "Campeão do Interior do Campeonato Paraense: 2000, 2004, 2020 e 2021",
        "Taça ACLEP: 2006 e 2009",
        "Campeonato Paraense Sub-20: 2007, 2012 e 2018",
        "Vice-campeonato Paraense: 2000",
      ],
      highlight: "Tetracampeão do Interior e classificação histórica até a 3ª fase da Copa do Brasil 2026 eliminando o Guarani.",
    },
    administration: {
      president: "Hélio Paes (referência 2026; diretoria 2027 a confirmar)",
      coach2027: "Guilherme Furtado (renovado para 2027)",
    },
    curiosities: [
      "O Modelão foi completamente reconstruído e reinaugurado em janeiro de 2026 após aporte de R$ 12,6 milhões.",
      "Em 2026, eliminou o tradicional Guarani na Copa do Brasil e avançou pela primeira vez de fase na competição.",
      "O apelido Aurinegro vem do uniforme amarelo e preto inspirado na plumagem do japiim.",
    ],
    parazao2027: {
      status: "Confirmado na elite estadual",
      otherCompetitions: ["Campeonato Paraense", "Campeonato Brasileiro Série D 2027", "Copa do Brasil 2027"],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Castanhal", url: "https://www.fpfpara.com.br/filiado/4" },
      { category: "Oficial", label: "Prefeitura de Castanhal - Reinauguração do Modelão", url: "https://castanhal.pa.gov.br/castanhal-94-anos-estadio-modelao-e-reinaugurado-e-esta-apto-a-sediar-jogos-oficiais/" },
      { category: "Oficial", label: "Agência Pará - Entrega do Estádio Maximino Porpino", url: "https://www.agenciapara.com.br/noticia/74252/estadio-maximino-porpino-e-entregue-completamente-reconstruido-e-volta-a-sediar-jogos-oficiais-em-castanhal" },
      { category: "Jornalística", label: "GE - Renovação do técnico Guilherme Furtado", url: "https://ge.globo.com/pa/futebol/times/castanhal/noticia/2026/08/19/castanhal-anuncia-renovacao-com-tecnico-que-garantiu-calendario-nacional-do-time-para-2027.ghtml" },
      { category: "Jornalística", label: "DOL - Planejamento do Castanhal para 2027", url: "https://dol.com.br/esporte/esporte-para/960341/castanhal-renova-com-o-tecnico-guilherme-furtado-para-a-temporada-2027?d=1" },
      { category: "Jornalística", label: "Futebol Mundial - Histórico do Castanhal", url: "https://www.futebolmundial.com.br/brasil/clubes/castanhal/" },
    ],
  },
  {
    id: "cameta",
    slug: "cameta",
    officialName: "Cametá Sport Club",
    popularName: "Cametá",
    acronym: "CSC",
    nicknames: ["Mapará", "Mapará Elétrico", "Tricolor de Cametá", "Campeão do Centenário"],
    founded: "22 de junho de 2007",
    city: "Cametá",
    region: "Baixo Tocantins",
    colorsDescription: "Azul, vermelho e verde",
    mascot: "Mapará (peixe típico da região amazônica)",
    supporters: "Torcida do Mapará",
    rival: "Independente de Tucuruí",
    derby: "Cametá x Independente",
    logo: "/clubs/cameta.png",
    headline: "Campeão Paraense de 2012 e Campeão do Interior em 2026, o Mapará Elétrico transforma o Parque do Bacurau em caldeirão.",
    theme: {
      primary: "#2563eb",
      secondary: "#dc2626",
      accent: "#22c55e",
      glow: "rgba(37, 99, 235, 0.34)",
      surfaceTint: "rgba(29, 78, 216, 0.24)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Azul", hex: "#2563eb" },
        { name: "Vermelho", hex: "#dc2626" },
        { name: "Verde", hex: "#16a34a" },
      ],
    },
    stadium: {
      officialName: "Estádio Municipal Orfelino Martins Valente",
      popularName: "Parque do Bacurau",
      location: "Centro, Cametá, Pará",
      capacity: "Aproximadamente 5.000 espectadores em operação",
      inauguration: "A confirmar",
      notes: [
        "O Parque do Bacurau é um dos estádios mais vibrantes do futebol do interior paraense.",
      ],
    },
    history: [
      "O Cametá Sport Club foi fundado em 22 de junho de 2007, atuando inicialmente em parceria como Vila Rica/Cametá antes de se tornar totalmente independente em 2008, adotando as cores da bandeira municipal.",
      "Em 2010, venceu a Taça ACLEP e estreou na Série D do Brasileiro. Em 2011, chegou às decisões dos dois turnos do Parazão.",
      "Em 2012, sob o comando de Sinomar Naves, entrou para a história ao conquistar o Campeonato Paraense vencendo o Clube do Remo na decisão — tornando-se o segundo clube do interior campeão estadual.",
      "Campeão da Série B1 em 2022 e semifinalista da elite em 2023, voltou a disputar a Série D em 2024 e terminou o Parazão de 2026 na 3ª colocação geral, eleito Campeão do Interior pelo Troféu Camisa 13.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense: 2012",
        "Campeonato Paraense Série B1: 2022",
        "Campeonato Paraense do Interior: 2012 e 2026",
        "Taça Cidade de Belém: 2012",
        "Taça ACLEP: 2010",
      ],
      highlight: "Campeão Paraense de 2012 sobre o Remo (Campeão do Centenário) e Campeão do Interior de 2026.",
    },
    administration: {
      president: "Jailson Diniz Farias (posse em 2023; situação 2027 a confirmar)",
      coach2027: "A confirmar",
    },
    curiosities: [
      "O mascote mapará é um peixe emblemático da cultura ribeirinha de Cametá.",
      "Recebeu o apelido de Campeão do Centenário pela conquista estadual de 2012.",
      "Disputou o Campeonato Brasileiro da Série D em 2010 e 2024.",
    ],
    parazao2027: {
      status: "Clube participante da elite estadual (tabela oficial 2027 a confirmar)",
      otherCompetitions: ["Campeonato Paraense"],
    },
    sources: [
      { category: "Oficial", label: "Federação Paraense de Futebol", url: "https://www.fpfpara.com.br/" },
      { category: "Oficial", label: "Documento oficial do Cametá na FPF (2026)", url: "https://www.fpfpara.com.br/files/pga/PGA%20001%202026.pdf" },
      { category: "Oficial", label: "Prefeitura Municipal de Cametá", url: "https://prefeituradecameta.pa.gov.br/" },
      { category: "Jornalística", label: "Futebol Mundial - História e títulos do Cametá", url: "https://www.futebolmundial.com.br/brasil/clubes/cameta/" },
      { category: "Jornalística", label: "GE - Guia do Campeonato Paraense 2026", url: "https://ge.globo.com/pa/futebol/campeonato-paraense/noticia/2026/01/22/guia-do-parazao-2026-tudo-que-voce-precisa-saber-sobre-a-competicao-estadual-deste-ano.ghtml" },
      { category: "Jornalística", label: "Troféu Camisa 13 - Histórico dos vencedores", url: "https://tc13.dol.com.br/ganhadores" },
    ],
  },
  {
    id: "sao-raimundo",
    slug: "sao-raimundo",
    officialName: "São Raimundo Esporte Clube",
    popularName: "São Raimundo",
    acronym: "SREC",
    nicknames: ["Pantera Negra", "Pantera Santarena", "Alvinegro"],
    founded: "9 de janeiro de 1944",
    city: "Santarém",
    region: "Oeste do Pará (Baixo Amazonas)",
    colorsDescription: "Preto e branco",
    mascot: "Pantera Negra",
    supporters: "Torcida Alvinegra do São Raimundo",
    rival: "São Francisco Futebol Clube",
    derby: "Rai-Fran",
    logo: "/clubs/sao-raimundo.png",
    headline: "Primeiro campeão brasileiro da história da Série D (2009), o Pantera Negra carrega o orgulho alvinegro de Santarém.",
    theme: {
      primary: "#e2e8f0",
      secondary: "#18181b",
      accent: "#94a3b8",
      glow: "rgba(226, 232, 240, 0.28)",
      surfaceTint: "rgba(24, 24, 27, 0.42)",
      badgeText: "#090d16",
      swatches: [
        { name: "Preto Alvinegro", hex: "#111827" },
        { name: "Branco", hex: "#ffffff" },
      ],
    },
    stadium: {
      officialName: "Estádio Panterão",
      popularName: "Panterão",
      location: "Santarém, Pará",
      capacity: "Aproximadamente 3.000 espectadores",
      inauguration: "A confirmar",
      notes: [
        "Também utiliza o Estádio Colosso do Tapajós, palco da conquista nacional da Série D de 2009.",
      ],
    },
    history: [
      "O São Raimundo Esporte Clube foi fundado em 9 de janeiro de 1944, em Santarém, a partir da união de desportistas de antigas equipes locais como Vasco da Gama, Alegria e Santa Cruz.",
      "O nome São Raimundo surgiu de um curioso equívoco num ofício de amistoso que trocou Santa Cruz por São Raimundo; após a vitória em campo, o nome foi oficializado. Em 1948, o preto e o branco foram registrados.",
      "Campeão do 1º turno do Parazão em 2005, viveu em 2009 o ano mais glorioso de sua história: venceu a Taça Estado do Pará (vice-campeão estadual) e conquistou a primeira edição do Campeonato Brasileiro da Série D sobre o Macaé, tornando-se o primeiro clube do interior paraense campeão brasileiro.",
      "Em 2025, sagrou-se campeão da Série A2 paraense, retornou à elite em 2026 e garantiu sua permanência para o Parazão 2027.",
    ],
    achievements: {
      titles: [
        "Campeonato Brasileiro Série D: 2009",
        "Campeonato Paraense Série A2: 2025",
        "Taça Estado do Pará (2º turno): 2009",
        "Campeonato Paraense (1º turno): 2005",
        "Campeonato Santareno: 1949 e 1957",
        "Copa Santarém: 2025",
      ],
      highlight: "Primeiro campeão nacional da Série D (2009) e campeão da Série A2 do Parazão em 2025.",
    },
    administration: {
      president: "Júnior Tapajós",
      vicePresidents: "Sandro Lopes",
      coach2027: "Rogerinho Gameleira",
      staffNotes: ["Auxiliar técnico para 2027: Labilá"],
      website: "https://www.saoraimundo.com.br/",
    },
    curiosities: [
      "Foi fundado na residência de Odorico Reis de Almeida, seu primeiro presidente.",
      "O apelido Pantera Negra foi popularizado pelo locutor Elias Pinto, da Rádio Clube de Santarém.",
      "Protagoniza com o São Francisco o tradicional clássico santareno Rai-Fran.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão do Campeonato Paraense de 2027",
      otherCompetitions: ["Campeonato Paraense"],
      firstPhaseMatches: [
        "1ª rodada: Remo x São Raimundo (09/01/2027)",
        "2ª rodada: São Raimundo x Capitão Poço",
        "3ª rodada: Izabelense x São Raimundo",
        "4ª rodada: São Raimundo x Santa Rosa",
        "5ª rodada: Cametá x São Raimundo",
        "6ª rodada: São Raimundo x Amazônia",
      ],
    },
    sources: [
      { category: "Oficial", label: "Site oficial do São Raimundo", url: "https://www.saoraimundo.com.br/" },
      { category: "Oficial", label: "História do São Raimundo", url: "https://www.saoraimundo.com.br/historia.html" },
      { category: "Oficial", label: "Diretoria do São Raimundo", url: "https://www.saoraimundo.com.br/diretoria.html" },
      { category: "Jornalística", label: "GE - São Raimundo completa 80 anos", url: "https://ge.globo.com/pa/santarem-regiao/futebol/times/sao-raimundo-pa/noticia/2024/01/09/sao-raimundo-80-anos-relembre-momentos-que-marcaram-a-historia-do-pantera-negra-de-santarem.ghtml" },
      { category: "Jornalística", label: "GE - Comissão técnica para 2027", url: "https://ge.globo.com/pa/santarem-regiao/futebol/times/sao-raimundo-pa/noticia/2026/11/24/fechado-com-o-pantera-sao-raimundo-anuncia-integrantes-da-comissao-tecnica-para-a-temporada-2027.ghtml" },
      { category: "Jornalística", label: "GE - Tabela do Parazão 2027", url: "https://ge.globo.com/google/amp/pa/santarem-regiao/futebol/campeonato-paraense/noticia/2026/11/23/fpf-divulga-tabela-do-parazao-2027-e-define-datas-e-jogos-de-sao-raimundo-e-amazonia.ghtml" },
    ],
  },
  {
    id: "amazonia",
    slug: "amazonia",
    officialName: "Amazônia Independente Futebol Clube",
    popularName: "Amazônia",
    acronym: "AIFC",
    nicknames: ["Muiraquitã da Amazônia", "Muiraquitã", "Sapo da Amazônia"],
    founded: "22 de junho de 2021",
    city: "Belterra",
    originNote: "Fundado originalmente em Santarém (PA); representa Belterra desde 2026",
    region: "Oeste do Pará",
    colorsDescription: "Verde, azul e preto",
    symbol: "Muiraquitã (amuleto tradicional amazônico)",
    mascot: "A confirmar (não confundir o símbolo do muiraquitã com mascote animal)",
    supporters: "A confirmar",
    rival: "Tapajós Futebol Clube",
    derby: "Confronto regional da Copa Oeste",
    logo: "/clubs/amazonia.png",
    headline: "Identidade indígena e amazônica em campo: campeão da Série A2 em 2021 e da Série A3 em 2024, agora defendendo Belterra.",
    theme: {
      primary: "#10b981",
      secondary: "#0284c7",
      accent: "#34d399",
      glow: "rgba(16, 185, 129, 0.34)",
      surfaceTint: "rgba(6, 78, 59, 0.28)",
      badgeText: "#03182b",
      swatches: [
        { name: "Verde (Fauna e Flora)", hex: "#10b981" },
        { name: "Azul (União e Liberdade)", hex: "#0284c7" },
        { name: "Preto (Povos Amazônidas)", hex: "#090d16" },
      ],
    },
    stadium: {
      officialName: "Estádio Municipal José Benedito de Melo",
      popularName: "Dedecão (Dedé Cão)",
      location: "Belterra, Pará",
      capacity: "A confirmar",
      inauguration: "A confirmar",
      notes: [
        "Passou por obras de adequação para o Parazão, e a Prefeitura de Belterra cedeu área para a construção do CT do clube.",
        "Embora a FPF ainda cite o Colosso do Tapajós no cadastro histórico, o Dedecão é o estádio de mando adotado pelo clube em Belterra.",
      ],
    },
    history: [
      "O Amazônia Independente Futebol Clube foi fundado em 22 de junho de 2021, idealizado pelo treinador Walter Lima para unir formação de atletas e valorização da cultura indígena e amazônica.",
      "Logo em sua estreia profissional, em 2021, conquistou a Segunda Divisão do Campeonato Paraense ao derrotar o Caeté nos pênaltis por 8 a 7 após empate por 1 a 1.",
      "Após sofrer rebaixamentos consecutivos em 2022 e 2023, iniciou uma arrancada: foi campeão da Série A3 em 2024 e conquistou novamente o acesso na Série A2 em 2025.",
      "Em 2026, passou a representar oficialmente o município de Belterra, garantiu permanência na primeira divisão e iniciou a estruturação de seu centro de treinamento.",
      "Para 2027, o fundador e presidente Walter Lima acumula também a função de treinador da equipe.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense Série A2 (Segunda Divisão): 2021",
        "Campeonato Paraense Série A3 (Terceira Divisão): 2024",
      ],
      highlight: "Campeão da Segunda Divisão logo no ano de estreia profissional (2021) e campeão da Série A3 em 2024.",
    },
    administration: {
      president: "Walter Lima (fundador)",
      coach2027: "Walter Lima (acumula presidência e comando técnico)",
    },
    curiosities: [
      "Cada cor tem significado simbólico: verde (fauna e flora), azul (união e liberdade) e preto (clamor dos povos amazônidas).",
      "A estrela do escudo representa a luta dos povos indígenas por suas terras.",
      "Em 2027, Walter Lima acumula os cargos de fundador, presidente e técnico.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027",
      otherCompetitions: ["Campeonato Paraense", "Copa Oeste (contra o Tapajós)"],
      recentTimeline: [
        "2021: Campeão da Série A2",
        "2022–2023: Rebaixamentos da elite e da A2",
        "2024: Campeão da Série A3",
        "2025: Acesso na Série A2",
        "2026: Mudança para Belterra e permanência na elite",
        "2027: Segunda temporada seguida na 1ª divisão",
      ],
      firstPhaseMatches: [
        "1ª rodada: Amazônia x Tuna Luso",
        "2ª rodada: Castanhal x Amazônia",
        "3ª rodada: Amazônia x Águia de Marabá",
        "4ª rodada: Amazônia x Urumajó",
        "5ª rodada: Paysandu x Amazônia",
        "6ª rodada: São Raimundo x Amazônia",
      ],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Amazônia Independente", url: "https://www.fpfpara.com.br/filiado/46" },
      { category: "Oficial", label: "Prefeitura de Belterra", url: "https://belterra.pa.gov.br/" },
      { category: "Jornalística", label: "GE - Fundação e identidade visual do Amazônia", url: "https://ge.globo.com/pa/santarem-regiao/futebol/noticia/amazonia-independente-fc-walter-lima-lanca-novo-clube-de-futebol-de-santarem-com-referencia-aos-povos-indigenas.ghtml" },
      { category: "Jornalística", label: "GE - Prefeitura de Belterra cede área para novo CT", url: "https://ge.globo.com/pa/santarem-regiao/futebol/noticia/2026/01/08/prefeitura-de-belterra-cede-area-para-amazonia-independente-construir-um-novo-ct.ghtml" },
      { category: "Jornalística", label: "GE - Walter Lima assume comando técnico em 2027", url: "https://ge.globo.com/pa/santarem-regiao/futebol/times/amazonia-independente/noticia/2026/11/12/presidente-e-fundador-walter-lima-assume-tambem-o-comando-tecnico-do-amazonia-independente-para-2027.ghtml" },
      { category: "Jornalística", label: "GE - Tabela do Parazão 2027 e Dedecão", url: "https://ge.globo.com/google/amp/pa/santarem-regiao/futebol/campeonato-paraense/noticia/2026/11/23/fpf-divulga-tabela-do-parazao-2027-e-define-datas-e-jogos-de-sao-raimundo-e-amazonia.ghtml" },
    ],
  },
  {
    id: "santa-rosa",
    slug: "santa-rosa",
    officialName: "Santa Rosa Esporte Clube",
    popularName: "Santa Rosa",
    acronym: "SREC",
    nicknames: ["Macaco-Prego da Vila", "Santinha", "Pantera da Vila"],
    founded: "6 de janeiro de 1924",
    city: "Belém",
    originNote: "Distrito de Icoaraci, Belém, Pará",
    region: "Região Metropolitana de Belém",
    colorsDescription: "Preto, vermelho e dourado (identidade visual adotada em 2022)",
    mascot: "Macaco-prego",
    supporters: "Torcida do Macaco-Prego da Vila",
    rival: "Pinheirense Esporte Clube",
    derby: "Rivalidade distrital de Icoaraci",
    logo: "/clubs/santa-rosa.png",
    headline: "Orgulho centenário de Icoaraci, o Macaco-Prego da Vila renovou sua identidade em 2022 e se firmou entre os quadrifinalistas da elite.",
    theme: {
      primary: "#dc2626",
      secondary: "#eab308",
      accent: "#facc15",
      glow: "rgba(220, 38, 38, 0.34)",
      surfaceTint: "rgba(127, 29, 29, 0.26)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Vermelho", hex: "#dc2626" },
        { name: "Dourado", hex: "#eab308" },
        { name: "Preto", hex: "#111827" },
      ],
    },
    stadium: {
      officialName: "Estádio Abelardo Conduru",
      popularName: "Abelardo Conduru",
      location: "Icoaraci, Belém, Pará",
      capacity: "Aproximadamente 3.500 espectadores",
      inauguration: "A confirmar",
      notes: [
        "Estádio tradicionalmente associado ao Santa Rosa no distrito de Icoaraci.",
      ],
    },
    history: [
      "O Santa Rosa Esporte Clube nasceu em Icoaraci, distrito de Belém, construindo uma trajetória centenária no futebol paraense (registrado na FPF em 6 de janeiro de 1924).",
      "Alcançou o 5º lugar no Campeonato Paraense em 1986 e 1997, ano em que também representou Icoaraci no Campeonato Brasileiro da Série C.",
      "Em 2022, passou por ampla reformulação de marca, adotando o preto, vermelho e dourado e substituindo a antiga Pantera pelo Macaco-prego.",
      "Foi vice-campeão da Série B1 em 2023 diante do Canaã e retornou à elite em 2024, justamente no ano do seu centenário.",
      "Em 2026, classificou-se às quartas de final do Parazão (caindo para o Cametá) e contratou Robson Melo como treinador para 2027.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense Série B1: Vice-campeão em 2023",
        "Campeonato Paraense: 5º colocado em 1986 e 1997",
      ],
      highlight: "Participação na Série C do Brasileiro em 1997 e retorno à elite paraense no ano do centenário (2024).",
    },
    administration: {
      president: "Luiz Omar Pinheiro (cadastro FPF; diretoria 2027 a confirmar)",
      coach2027: "Robson Melo",
      contact: "srec1924@gmail.com",
    },
    curiosities: [
      "As cores preto, vermelho e dourado adotadas em 2022 foram inspiradas na seleção alemã.",
      "Em 1997, sofreu um dos gols mais rápidos da história do futebol paraense, aos 4 segundos de jogo, marcado por Vital Filho (Paysandu).",
      "Comemorou seu centenário em 2024 celebrando o retorno à primeira divisão estadual.",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027 sob comando de Robson Melo",
      otherCompetitions: ["Campeonato Paraense"],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Santa Rosa", url: "https://www.fpfpara.com.br/filiado/19" },
      { category: "Oficial", label: "Lei Estadual de Utilidade Pública - Santa Rosa", url: "https://www.pge.pa.gov.br/sites/default/files/alerta-legislativo/LO10208.pdf" },
      { category: "Jornalística", label: "GE - Repaginado, Santa Rosa apresenta novo escudo e mascote", url: "https://ge.globo.com/pa/futebol/paraense-segunda-divisao/noticia/2022/09/05/repaginado-santa-rosa-apresenta-novo-escudo-uniforme-e-elenco-para-a-serie-b-do-paraense.ghtml" },
      { category: "Jornalística", label: "Estado do Pará Online - Robson Melo técnico para 2027", url: "https://estadodoparaonline.com/santa-rosa-anuncia-robson-melo-como-tecnico-para-2027/" },
      { category: "Jornalística", label: "O Liberal - História e gestão do Santa Rosa", url: "https://www.oliberal.com/esportes/futebol/presidente-do-santa-rosa-tem-inspiracao-em-craques-do-futebol-que-viraram-dirigentes-referencias-1.742580" },
    ],
  },
  {
    id: "izabelense",
    slug: "izabelense",
    officialName: "Atlético Clube Izabelense",
    popularName: "Izabelense",
    acronym: "ACI",
    nicknames: ["Frangão da Estrada"],
    founded: "26 de abril de 1924",
    city: "Santa Izabel do Pará",
    region: "Nordeste Paraense",
    colorsDescription: "Azul e branco (cores oficiais detalhadas a confirmar)",
    mascot: "Frangão",
    supporters: "Torcida do Frangão da Estrada",
    rival: "A confirmar",
    derby: "A confirmar",
    logo: "/clubs/izabelense.png",
    headline: "Após 34 anos de espera desde 1992, o centenário Frangão da Estrada está de volta à elite do Campeonato Paraense em 2027.",
    theme: {
      primary: "#2563eb",
      secondary: "#ffffff",
      accent: "#60a5fa",
      glow: "rgba(37, 99, 235, 0.34)",
      surfaceTint: "rgba(30, 58, 138, 0.26)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Azul Royal", hex: "#2563eb" },
        { name: "Branco", hex: "#ffffff" },
      ],
    },
    stadium: {
      officialName: "Estádio Dr. Edilson Abreu",
      popularName: "Abreuzão",
      location: "Avenida Pedro Constantino, Centro, Santa Izabel do Pará",
      capacity: "Aproximadamente 5.000 espectadores",
      inauguration: "5 de novembro de 1978",
      notes: [
        "Casa tradicional do Frangão da Estrada desde 1978.",
      ],
    },
    history: [
      "O Atlético Clube Izabelense foi fundado em 26 de abril de 1924 (cadastro da FPF cita 24 de abril), por um grupo de amigos que jogava em um campinho ao lado da antiga capela, atual Igreja Matriz de Santa Izabel do Pará.",
      "Teve como grande incentivador Manoel Ernestino da Silva, o Mestre Silva, que atuou como jogador, treinador e dirigente.",
      "Viveu grande fase nas décadas de 1980 e 1990 — sua última participação na elite havia ocorrido em 1992.",
      "Em junho de 2026, o Frangão da Estrada encerrou um jejum de 34 anos ao eliminar o Itupiranga na semifinal da Série A2 (2 a 1 e 0 a 0) e terminar como vice-campeão diante do Urumajó nos pênaltis.",
      "Para a volta à elite em 2027, apostou alto ao contratar o técnico Mathaus Sodré, campeão paraense em 2023.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense Série A2: Vice-campeão em 2026",
        "Campeonato Paraense Série B1: Vice-campeão em 2005",
      ],
      highlight: "Retorno à primeira divisão do Campeonato Paraense em 2027 após 34 anos de ausência.",
    },
    administration: {
      president: "Milton Takumi Yamada",
      coach2027: "Mathaus Sodré",
    },
    curiosities: [
      "Clube centenário (1924) surgido em partidas ao lado da Igreja Matriz de Santa Izabel.",
      "O Abreuzão entrou em funcionamento em 5 de novembro de 1978.",
      "Encerrou um intervalo de 34 anos fora da primeira divisão (1992–2027).",
    ],
    parazao2027: {
      status: "Confirmado na primeira divisão estadual de 2027 (promovido da Série A2 2026)",
      otherCompetitions: ["Campeonato Paraense"],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Izabelense", url: "https://www.fpfpara.com.br/filiado/16" },
      { category: "Oficial", label: "Governo do Pará - Inventário turístico de Santa Izabel", url: "https://setur.pa.gov.br/sites/default/files/pdf/iotsantaizabel.pdf" },
      { category: "Jornalística", label: "GE - Acesso do Izabelense após 34 anos", url: "https://ge.globo.com/google/amp/pa/futebol/campeonato-paraense/noticia/2026/06/22/parazao-2027-tera-time-estreante-e-retorno-apos-34-anos.ghtml" },
      { category: "Jornalística", label: "GE - Contratação de Mathaus Sodré para 2027", url: "https://ge.globo.com/pa/futebol/campeonato-paraense/noticia/2026/10/16/izabelense-anuncia-tecnico-campeao-paraense-parazao-2027-chega-a-seis-treinadores-confirmados.ghtml" },
      { category: "Jornalística", label: "GE - Pacotão de reforços do Izabelense para 2027", url: "https://ge.globo.com/google/amp/pa/futebol/campeonato-paraense/noticia/2026/11/02/de-volta-ao-parazao-em-2027-izabelense-anuncia-pacotao-de-reforcos.ghtml" },
    ],
  },
  {
    id: "urumajo",
    slug: "urumajo",
    officialName: "Urumajó Futebol Clube",
    popularName: "Urumajó",
    acronym: "UFC",
    nicknames: ["Caçula do Parazão (apelidos oficiais a confirmar)"],
    founded: "2020 (como Fonte Nova; identidade Urumajó desde 2025)",
    city: "Augusto Corrêa",
    region: "Nordeste Paraense (Região dos Caetés)",
    colorsDescription: "Verde, azul e branco (cores oficiais detalhadas a confirmar)",
    mascot: "A confirmar",
    supporters: "Torcida de Augusto Corrêa",
    rival: "A confirmar",
    derby: "A confirmar",
    logo: "/clubs/urumajo.png",
    headline: "Batizado pelo voto popular em homenagem ao rio Urumajó, o campeão da Série A2 de 2026 coloca Augusto Corrêa na elite pela primeira vez.",
    theme: {
      primary: "#059669",
      secondary: "#0ea5e9",
      accent: "#34d399",
      glow: "rgba(5, 150, 105, 0.34)",
      surfaceTint: "rgba(6, 78, 59, 0.26)",
      badgeText: "#ffffff",
      swatches: [
        { name: "Verde Caetés", hex: "#059669" },
        { name: "Azul Rio Urumajó", hex: "#0ea5e9" },
      ],
    },
    stadium: {
      officialName: "Estádio Municipal de Augusto Corrêa (Francisco Paulo Tavares Silva)",
      popularName: "Estádio Municipal de Augusto Corrêa",
      location: "Augusto Corrêa, Pará",
      capacity: "A confirmar",
      inauguration: "A confirmar",
      notes: [
        "Palco da campanha histórica do título da Série A2 de 2026 diante de sua torcida.",
      ],
    },
    history: [
      "O Urumajó Futebol Clube representa o município de Augusto Corrêa, na região dos Caetés, e tem origem no antigo Fonte Nova, fundado em 2020.",
      "Após passar por fusão com o Sporting em 2023, o projeto foi reorganizado em Augusto Corrêa em 2025 e ganhou o nome Urumajó por meio de uma votação popular nas redes sociais em homenagem ao rio que banha o município.",
      "Semifinalista da Segunda Divisão em 2025, voltou ainda mais forte em 2026: eliminou o Paragominas na semifinal e venceu o Izabelense nos pênaltis na final de 27 de junho de 2026 (após empate em 1 a 1).",
      "Com o título da Série A2, tornou-se o primeiro clube de Augusto Corrêa a disputar a primeira divisão do Campeonato Paraense.",
    ],
    achievements: {
      titles: [
        "Campeonato Paraense Série A2: 2026",
        "Acesso inédito à primeira divisão do Campeonato Paraense: 2026",
      ],
      highlight: "Campeão da Série A2 de 2026 e primeiro representante da história de Augusto Corrêa na elite estadual.",
    },
    administration: {
      president: "Milene Belém",
      coach2027: "Aldenir Risada",
      instagram: "https://www.instagram.com/urumajofc/",
    },
    curiosities: [
      "O nome Urumajó foi escolhido pela própria população em enquete nas redes sociais.",
      "Homenageia o rio Urumajó e a cultura da região dos Caetés.",
      "A presidente Milene Belém é um marco de representatividade feminina no comando de clubes do Parazão.",
    ],
    parazao2027: {
      status: "Estreante confirmado na primeira divisão do Campeonato Paraense 2027",
      otherCompetitions: ["Campeonato Paraense"],
    },
    sources: [
      { category: "Oficial", label: "FPF - Perfil do Urumajó", url: "https://www.fpfpara.com.br/filiado/44" },
      { category: "Oficial", label: "FPF - Regulamento da Série A2 de 2026", url: "https://www.fpfpara.com.br/files/b04b4b4883660e5f4311162451a31689.pdf" },
      { category: "Oficial", label: "Instagram oficial do Urumajó", url: "https://www.instagram.com/urumajofc/" },
      { category: "Jornalística", label: "GE - Conheça o Urumajó, novo integrante da elite", url: "https://ge.globo.com/pa/futebol/campeonato-paraense/noticia/2026/06/28/conheca-o-urumajo-o-novo-integrante-da-elite-do-futebol-paraense-em-2027.ghtml" },
      { category: "Jornalística", label: "GE - Urumajó renova com Aldenir Risada para 2027", url: "https://ge.globo.com/google/amp/pa/futebol/campeonato-paraense/noticia/2026/10/21/urumajo-renova-com-campeao-da-segundinha-e-parazao-tem-setimo-tecnico-confirmado.ghtml" },
      { category: "Jornalística", label: "O Liberal - Milene Belém comanda estreia do Urumajó", url: "https://www.oliberal.com/esportes/futebol/unica-mulher-no-congresso-presidente-comanda-estreia-do-urumajo-no-parazao-1.1191749" },
    ],
  },
];