do $$
declare
  question_record jsonb;
  option_record jsonb;
  inserted_question_id uuid;
begin
  for question_record in
    select value
    from jsonb_array_elements(
      $quiz_seed$
      [
        {
          "slug": "remo-ano-fundacao",
          "group": "RE_PA",
          "club": "remo",
          "prompt": "Em que ano o Clube do Remo foi fundado?",
          "explanation": "O Clube do Remo foi fundado em 5 de fevereiro de 1905.",
          "difficulty": "EASY",
          "sourceLabel": "Clube do Remo — História",
          "sourceUrl": "https://www.clubedoremo.com.br/historia",
          "options": [
            {"text": "1903", "position": 1, "correct": false},
            {"text": "1905", "position": 2, "correct": true},
            {"text": "1914", "position": 3, "correct": false},
            {"text": "1924", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "remo-nome-original",
          "group": "RE_PA",
          "club": "remo",
          "prompt": "Qual era o nome original do Clube do Remo?",
          "explanation": "A agremiação foi fundada originalmente com o nome Grupo do Remo.",
          "difficulty": "MEDIUM",
          "sourceLabel": "Clube do Remo — História",
          "sourceUrl": "https://www.clubedoremo.com.br/historia",
          "options": [
            {"text": "Grupo do Remo", "position": 1, "correct": true},
            {"text": "Remo Atlético Clube", "position": 2, "correct": false},
            {"text": "Clube Náutico Paraense", "position": 3, "correct": false},
            {"text": "Associação Azulina", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "remo-nome-oficial-baenao",
          "group": "RE_PA",
          "club": "remo",
          "prompt": "Qual é o nome oficial do estádio conhecido como Baenão?",
          "explanation": "O Baenão é oficialmente chamado Estádio Evandro Almeida.",
          "difficulty": "EASY",
          "sourceLabel": "Clube do Remo — Patrimônio",
          "sourceUrl": "https://www.clubedoremo.com.br/patrimonio",
          "options": [
            {"text": "Estádio Evandro Almeida", "position": 1, "correct": true},
            {"text": "Estádio Leônidas Castro", "position": 2, "correct": false},
            {"text": "Estádio Maximino Porpino", "position": 3, "correct": false},
            {"text": "Estádio Zinho de Oliveira", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "paysandu-ano-fundacao",
          "group": "RE_PA",
          "club": "paysandu",
          "prompt": "Em que ano o Paysandu Sport Club foi fundado?",
          "explanation": "O Paysandu Sport Club foi fundado em 2 de fevereiro de 1914.",
          "difficulty": "EASY",
          "sourceLabel": "Paysandu Sport Club — História",
          "sourceUrl": "https://paysandu.com.br/clube/historia",
          "options": [
            {"text": "1905", "position": 1, "correct": false},
            {"text": "1910", "position": 2, "correct": false},
            {"text": "1914", "position": 3, "correct": true},
            {"text": "1924", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "paysandu-ano-criacao-mascote",
          "group": "RE_PA",
          "club": "paysandu",
          "prompt": "Em que ano foi criado o mascote Bicho-Papão do Paysandu?",
          "explanation": "O mascote Bicho-Papão foi criado em 1948 pelo jornalista Everardo Guilhon.",
          "difficulty": "HARD",
          "sourceLabel": "Paysandu Sport Club — Símbolos",
          "sourceUrl": "https://mtw.paysandu.com.br/clube/simbolos",
          "options": [
            {"text": "1938", "position": 1, "correct": false},
            {"text": "1948", "position": 2, "correct": true},
            {"text": "1958", "position": 3, "correct": false},
            {"text": "1968", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "paysandu-nome-oficial-curuzu",
          "group": "RE_PA",
          "club": "paysandu",
          "prompt": "Qual é o nome oficial do estádio conhecido como Curuzu?",
          "explanation": "A Curuzu é oficialmente o Estádio Leônidas Sodré de Castro.",
          "difficulty": "EASY",
          "sourceLabel": "Paysandu Sport Club — Estrutura",
          "sourceUrl": "https://paysandu.com.br/clube/estrutura",
          "options": [
            {"text": "Estádio Leônidas Sodré de Castro", "position": 1, "correct": true},
            {"text": "Estádio Evandro Almeida", "position": 2, "correct": false},
            {"text": "Estádio Colosso do Tapajós", "position": 3, "correct": false},
            {"text": "Estádio Parque do Bacurau", "position": 4, "correct": false}
          ]
        },

        {
          "slug": "tuna-ano-fundacao",
          "group": "OTHER_CLUB",
          "club": "tuna-luso",
          "prompt": "Em que ano a Tuna Luso Brasileira foi fundada?",
          "explanation": "A Tuna Luso Brasileira foi fundada em 1º de janeiro de 1903.",
          "difficulty": "MEDIUM",
          "sourceLabel": "Tuna Luso Brasileira — História",
          "sourceUrl": "https://tunaluso.com.br/historia/",
          "options": [
            {"text": "1903", "position": 1, "correct": true},
            {"text": "1905", "position": 2, "correct": false},
            {"text": "1914", "position": 3, "correct": false},
            {"text": "1924", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "tuna-grupo-parazao-2027",
          "group": "OTHER_CLUB",
          "club": "tuna-luso",
          "prompt": "Em qual grupo a Tuna Luso está no Parazão 2027?",
          "explanation": "A Tuna Luso foi sorteada para o Grupo A do Parazão 2027.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Grupo A", "position": 1, "correct": true},
            {"text": "Grupo B", "position": 2, "correct": false},
            {"text": "Grupo C", "position": 3, "correct": false},
            {"text": "Não há grupos", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "aguia-maraba-ano-fundacao",
          "group": "OTHER_CLUB",
          "club": "aguia-de-maraba",
          "prompt": "Em que ano o Águia de Marabá foi fundado?",
          "explanation": "O Águia de Marabá nasceu em 1982 como Águia Esporte Clube.",
          "difficulty": "MEDIUM",
          "sourceLabel": "Águia de Marabá — História",
          "sourceUrl": "https://aguiademaraba.com.br/clube/historia",
          "options": [
            {"text": "1972", "position": 1, "correct": false},
            {"text": "1982", "position": 2, "correct": true},
            {"text": "1992", "position": 3, "correct": false},
            {"text": "2002", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "aguia-primeiro-titulo-paraense",
          "group": "OTHER_CLUB",
          "club": "aguia-de-maraba",
          "prompt": "Em que ano o Águia de Marabá conquistou seu primeiro título paraense?",
          "explanation": "O Águia conquistou seu primeiro Campeonato Paraense em 2023.",
          "difficulty": "MEDIUM",
          "sourceLabel": "Águia de Marabá — História",
          "sourceUrl": "https://aguiademaraba.com.br/clube/historia",
          "options": [
            {"text": "2019", "position": 1, "correct": false},
            {"text": "2021", "position": 2, "correct": false},
            {"text": "2023", "position": 3, "correct": true},
            {"text": "2025", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "castanhal-mascote",
          "group": "OTHER_CLUB",
          "club": "castanhal",
          "prompt": "Qual é o mascote do Castanhal Esporte Clube?",
          "explanation": "O mascote do Castanhal é o Japiim, pássaro de plumagem amarela e preta.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Castanhal Esporte Clube",
          "sourceUrl": "https://www.fpfpara.com.br/filiado/4",
          "options": [
            {"text": "Japiim", "position": 1, "correct": true},
            {"text": "Mapará", "position": 2, "correct": false},
            {"text": "Pantera Negra", "position": 3, "correct": false},
            {"text": "Leão Azul", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "cameta-ano-fundacao",
          "group": "OTHER_CLUB",
          "club": "cameta",
          "prompt": "Em que ano o Cametá Sport Club foi fundado?",
          "explanation": "O Cametá Sport Club foi fundado em 22 de junho de 2007.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Cametá Sport Club",
          "sourceUrl": "https://www.fpfpara.com.br/filiado/3",
          "options": [
            {"text": "1997", "position": 1, "correct": false},
            {"text": "2002", "position": 2, "correct": false},
            {"text": "2007", "position": 3, "correct": true},
            {"text": "2012", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "sao-raimundo-ano-fundacao",
          "group": "OTHER_CLUB",
          "club": "sao-raimundo",
          "prompt": "Em que ano o São Raimundo de Santarém foi fundado?",
          "explanation": "O São Raimundo Esporte Clube foi fundado oficialmente em 9 de janeiro de 1944.",
          "difficulty": "MEDIUM",
          "sourceLabel": "São Raimundo Esporte Clube — História",
          "sourceUrl": "https://www.saoraimundo.com.br/historia.html",
          "options": [
            {"text": "1934", "position": 1, "correct": false},
            {"text": "1944", "position": 2, "correct": true},
            {"text": "1954", "position": 3, "correct": false},
            {"text": "1964", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "izabelense-estadio",
          "group": "OTHER_CLUB",
          "club": "izabelense",
          "prompt": "Qual é o estádio do Atlético Clube Izabelense?",
          "explanation": "O Izabelense possui o Estádio Edilson Abreu, conhecido como Abreuzão.",
          "difficulty": "HARD",
          "sourceLabel": "FPF — Atlético Clube Izabelense",
          "sourceUrl": "https://www.fpfpara.com.br/filiado/16",
          "options": [
            {"text": "Estádio Edilson Abreu", "position": 1, "correct": true},
            {"text": "Estádio Zinho de Oliveira", "position": 2, "correct": false},
            {"text": "Estádio Evandro Almeida", "position": 3, "correct": false},
            {"text": "Estádio Leônidas Castro", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "amazonia-independente-ano-fundacao",
          "group": "OTHER_CLUB",
          "club": "amazonia-independente",
          "prompt": "Em que ano o Amazônia Independente foi fundado?",
          "explanation": "O Amazônia Independente Futebol Clube foi fundado em 22 de junho de 2021.",
          "difficulty": "HARD",
          "sourceLabel": "FPF — Amazônia Independente",
          "sourceUrl": "https://www.fpfpara.com.br/filiado/46",
          "options": [
            {"text": "2015", "position": 1, "correct": false},
            {"text": "2018", "position": 2, "correct": false},
            {"text": "2021", "position": 3, "correct": true},
            {"text": "2024", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "capitao-poco-mascote",
          "group": "OTHER_CLUB",
          "club": "capitao-poco",
          "prompt": "O mascote do Capitão Poço representa qual produto característico da região?",
          "explanation": "O mascote do Capitão Poço é uma laranja, ligada à produção regional da fruta.",
          "difficulty": "EASY",
          "sourceLabel": "O Liberal — Capitão Poço",
          "sourceUrl": "https://www.oliberal.com/esportes/futebol/capitao-poco-estreia-no-parazao-serie-b-com-medalhoes-mas-com-objetivo-de-revelar-novos-talentos-1.424937",
          "options": [
            {"text": "Laranja", "position": 1, "correct": true},
            {"text": "Açaí", "position": 2, "correct": false},
            {"text": "Castanha", "position": 3, "correct": false},
            {"text": "Cacau", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "urumajo-estreia-elite",
          "group": "OTHER_CLUB",
          "club": "urumajo",
          "prompt": "Em qual edição o Urumajó fará sua estreia na elite do Campeonato Paraense?",
          "explanation": "O Urumajó fará sua primeira participação na elite estadual no Parazão 2027.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "2025", "position": 1, "correct": false},
            {"text": "2026", "position": 2, "correct": false},
            {"text": "2027", "position": 3, "correct": true},
            {"text": "2028", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "santa-rosa-grupo-parazao-2027",
          "group": "OTHER_CLUB",
          "club": "santa-rosa",
          "prompt": "Em qual grupo o Santa Rosa está no Parazão 2027?",
          "explanation": "O Santa Rosa foi sorteado para o Grupo B do Campeonato Paraense de 2027.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Grupo A", "position": 1, "correct": false},
            {"text": "Grupo B", "position": 2, "correct": true},
            {"text": "Grupo C", "position": 3, "correct": false},
            {"text": "Não há grupos", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "capitao-poco-supercopa-2027",
          "group": "OTHER_CLUB",
          "club": "capitao-poco",
          "prompt": "Qual clube enfrentará o Capitão Poço na abertura do Parazão 2027?",
          "explanation": "O Capitão Poço enfrentará o Paysandu em partida válida também pela Supercopa Grão-Pará.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Paysandu", "position": 1, "correct": true},
            {"text": "Remo", "position": 2, "correct": false},
            {"text": "Tuna Luso", "position": 3, "correct": false},
            {"text": "Águia de Marabá", "position": 4, "correct": false}
          ]
        },

        {
          "slug": "parazao-2027-numero-clubes",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Quantos clubes disputarão a Série A1 do Campeonato Paraense de 2027?",
          "explanation": "O Campeonato Paraense Série A1 de 2027 será disputado por 12 clubes.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "8", "position": 1, "correct": false},
            {"text": "10", "position": 2, "correct": false},
            {"text": "12", "position": 3, "correct": true},
            {"text": "16", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "parazao-2027-cabecas-chave",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Quais clubes são os cabeças de chave dos grupos do Parazão 2027?",
          "explanation": "Paysandu e Remo foram definidos como cabeças dos grupos A e B.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Paysandu e Remo", "position": 1, "correct": true},
            {"text": "Tuna e Castanhal", "position": 2, "correct": false},
            {"text": "Águia e Cametá", "position": 3, "correct": false},
            {"text": "São Raimundo e Amazônia", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "parazao-2027-supercopa-abertura",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Qual confronto abrirá o Parazão 2027 valendo também a Supercopa Grão-Pará?",
          "explanation": "Paysandu e Capitão Poço disputarão a abertura e o título da Supercopa Grão-Pará.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Paysandu x Capitão Poço", "position": 1, "correct": true},
            {"text": "Remo x Tuna Luso", "position": 2, "correct": false},
            {"text": "Águia x Cametá", "position": 3, "correct": false},
            {"text": "Castanhal x Izabelense", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "parazao-2027-rodada-repa",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Em qual rodada está previsto o primeiro Re-Pa do Parazão 2027?",
          "explanation": "O primeiro clássico Re-Pa do campeonato está previsto para a segunda rodada.",
          "difficulty": "EASY",
          "sourceLabel": "FPF — Congresso Técnico do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4598",
          "options": [
            {"text": "Primeira rodada", "position": 1, "correct": false},
            {"text": "Segunda rodada", "position": 2, "correct": true},
            {"text": "Terceira rodada", "position": 3, "correct": false},
            {"text": "Quarta rodada", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "parazao-2027-classificados-quartas",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Quantos clubes avançarão da primeira fase para as quartas de final?",
          "explanation": "Os oito melhores colocados da classificação geral avançarão às quartas de final.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Regulamento do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4607",
          "options": [
            {"text": "4", "position": 1, "correct": false},
            {"text": "6", "position": 2, "correct": false},
            {"text": "8", "position": 3, "correct": true},
            {"text": "10", "position": 4, "correct": false}
          ]
        },
        {
          "slug": "parazao-2027-formato-final",
          "group": "CHAMPIONSHIP",
          "club": null,
          "prompt": "Como será disputada a final do Campeonato Paraense de 2027?",
          "explanation": "A final será a única fase eliminatória disputada em jogos de ida e volta.",
          "difficulty": "MEDIUM",
          "sourceLabel": "FPF — Regulamento do Parazão 2027",
          "sourceUrl": "https://www.fpfpara.com.br/noticia/4607",
          "options": [
            {"text": "Jogo único", "position": 1, "correct": false},
            {"text": "Ida e volta", "position": 2, "correct": true},
            {"text": "Melhor de três jogos", "position": 3, "correct": false},
            {"text": "Quadrangular final", "position": 4, "correct": false}
          ]
        }
      ]
      $quiz_seed$::jsonb
    )
  loop
    insert into public.quiz_questions (
      slug,
      question_group,
      club_slug,
      prompt,
      explanation,
      difficulty,
      source_label,
      source_url,
      is_active
    )
    values (
      question_record ->> 'slug',
      question_record ->> 'group',
      question_record ->> 'club',
      question_record ->> 'prompt',
      question_record ->> 'explanation',
      question_record ->> 'difficulty',
      question_record ->> 'sourceLabel',
      question_record ->> 'sourceUrl',
      true
    )
    on conflict (slug)
    do update set
      question_group =
        excluded.question_group,
      club_slug =
        excluded.club_slug,
      prompt =
        excluded.prompt,
      explanation =
        excluded.explanation,
      difficulty =
        excluded.difficulty,
      source_label =
        excluded.source_label,
      source_url =
        excluded.source_url,
      is_active =
        true
    returning id
    into inserted_question_id;

    delete from public.quiz_options
    where question_id =
      inserted_question_id;

    for option_record in
      select value
      from jsonb_array_elements(
        question_record -> 'options'
      )
    loop
      insert into public.quiz_options (
        question_id,
        option_text,
        position,
        is_correct
      )
      values (
        inserted_question_id,
        option_record ->> 'text',
        (
          option_record ->>
            'position'
        )::smallint,
        (
          option_record ->>
            'correct'
        )::boolean
      );
    end loop;
  end loop;
end;
$$;