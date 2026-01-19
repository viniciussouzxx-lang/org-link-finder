export interface Unit {
  id: string;
  cidade: string;
  estado: string;
  codigo: string;
  contrato: string;
  endereco: string;
  universidade: string;
  coordenador: {
    nome: string;
    telefone: string;
    email: string;
  };
  gerente: {
    nome: string;
    telefone: string;
    email: string;
  };
  responsavelRH: string;
  responsavelCalendario: string;
  responsavelCAP: string;
}

export const units: Unit[] = [
  {
    id: "AB01",
    cidade: "Abaetetuba",
    estado: "PA",
    codigo: "AB01",
    contrato: "Aluguel Mínimo (06 Salas)",
    endereco: "Rua Barão do Rio Branco 1376 - Centro, Abaetetuba - PA, Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Elisa Beatriz da Silva Bentes",
      telefone: "(91) 98465-7967",
      email: "elisa.bentes@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra da Costa do Rosario",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "AD01",
    cidade: "Açailândia",
    estado: "MA",
    codigo: "AD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Rua Pernambuco 14 - Getat, Açailândia, MA - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Karla Carolina de Oliveira Rodrigues",
      telefone: "(99) 99114-8962",
      email: "karla.rodrigues@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "AH01",
    cidade: "Alagoinhas",
    estado: "BA",
    codigo: "AH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Avenida Severino Vieira 295 - Centro, Alagoinhas, BA - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Monica Dias dos Santos",
      telefone: "(75) 98814-1290",
      email: "monica.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Klesilani Nascimento Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "AI01",
    cidade: "Altamira",
    estado: "PA",
    codigo: "AI01",
    contrato: "Fixo",
    endereco: "Rua Primeiro De Janeiro 758 - Centro, Altamira, PA - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Kemila Larissa Branches Froes",
      telefone: "(93) 99142-9365",
      email: "kemila@grupoavp.com.br"
    },
    gerente: {
      nome: "Naiarah De Aviz Goncalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "AE01",
    cidade: "Ananindeua",
    estado: "PA",
    codigo: "AE01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Rua Sn-17 181 - Cidade Nova, Ananindeua, PA - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Flavia Karina Souza de Amorim",
      telefone: "(91) 98201-7544",
      email: "flavia.amorim@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra da Costa do Rosario",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "AN01",
    cidade: "Anápolis",
    estado: "GO",
    codigo: "AN01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Rua Péricles Ramos S/N - Jundiaí, Anápolis, GO - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Pollyana Santos Santana",
      telefone: "(62) 99442-5531",
      email: "pollyana.santana@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "AQ01",
    cidade: "Aquiraz",
    estado: "CE",
    codigo: "AQ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Rua Virgílio Coelho 1136 - Centro, Aquiraz, CE - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Dandara Araújo Viana",
      telefone: "(85) 99986-2375",
      email: "dandara.viana@unigrande.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: ""
  },
  {
    id: "SE02",
    cidade: "Aracaju",
    estado: "SE",
    codigo: "SE02",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tenente Wendel Quaranta Santos 1386 - Suíssa, Aracaju, SE - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Klesilani Nascimento Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    gerente: {
      nome: "Klesilani Nascimento Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "RI01",
    cidade: "Aracati",
    estado: "CE",
    codigo: "RI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Rua Coronel Pompeu 720 - Centro, Aracati, CE - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Mayra Josuelida da Silva",
      telefone: "(88) 99450-7463",
      email: "mayra.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: ""
  },
  {
    id: "AT01",
    cidade: "Araçatuba",
    estado: "SP",
    codigo: "AT01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Rua Cacique 16 - Planalto, Araçatuba, SP - Brasil",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Raphael Dos Santos Serra",
      telefone: "(18) 99202-6257",
      email: "raphael.serra@grupoavp.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "AG01",
    cidade: "Araguaína",
    estado: "TO",
    codigo: "AG01",
    contrato: "Fixo",
    endereco: "Rua 02 S/N - Setor Coimbra, Araguaína, TO - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Kelly Cristina Pereira Da Silva",
      telefone: "(91) 99601-7212",
      email: "kelly.silva@grupoavp.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "AR02",
    cidade: "Arapiraca",
    estado: "AL",
    codigo: "AR02",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Rua São João 680 - Santa Esmeralda, Arapiraca, AL - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Wellington dos Santos",
      telefone: "(82) 99974-2648",
      email: "wellingtonsantos@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "AA01",
    cidade: "Araripina",
    estado: "PE",
    codigo: "AA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Avenida Ministro Marcos De Barros Freire 4 - Universitário, Araripina, PE - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Francisca Gilliane Alencar Dias",
      telefone: "(87) 99180-1078",
      email: "gilliane.dias@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "AV01",
    cidade: "Arcoverde",
    estado: "PE",
    codigo: "AV01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Avenida Dom Pedro Ii 792 - Centro, Arcoverde, PE - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Amanda Lais de Oliveira Pereira",
      telefone: "(87) 98133-7184",
      email: "amandapereira@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "BB01",
    cidade: "Bacabal",
    estado: "MA",
    codigo: "BB01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Rua Dias Carneiro 1804 - Ramal, Bacabal, MA - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Anderson Cristiano Lopes de Sousa",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "BL01",
    cidade: "Balsas",
    estado: "MA",
    codigo: "BL01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Praça Dr. Rooselvet Cury 8 - Centro, Balsas, MA - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Daniela Pamella Rocha Sousa",
      telefone: "(99) 99224-2329",
      email: "daniella@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "BC01",
    cidade: "Barbacena",
    estado: "MG",
    codigo: "BC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Rua Doutor Claudio 82 - Boa Morte, Barbacena, MG - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Maria Antônia Porto da Costa",
      telefone: "(32) 99146-1623",
      email: "antonia.costa@unigrande.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: ""
  },
  {
    id: "BN01",
    cidade: "Barcarena",
    estado: "PA",
    codigo: "BN01",
    contrato: "Fixo",
    endereco: "Avenida Padre Casemiro Pereira De Souza Q 296 - Vila Dos Cabanos, Barcarena, PA - Brasil",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Sarah Michelle Sena Palheta",
      telefone: "(91) 99621-6767",
      email: "sarah@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "PA01",
    cidade: "Belém",
    estado: "PA",
    codigo: "PA01",
    contrato: "Fixo",
    endereco: "Av. Generalíssimo Deodoro 1152 - Nazaré, Belém, PA - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Nayandra da Costa do Rosario",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "RR03",
    cidade: "Boa Vista",
    estado: "RR",
    codigo: "RR03",
    contrato: "Fixo",
    endereco: "Avenida Mario Homem De Melo 5008 - Caimbé, Boa Vista, RR - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Jaynah Santos de Oliveira Braga",
      telefone: "(96) 99157-8886",
      email: "jaynah@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "CE04",
    cidade: "Fortaleza - AVP",
    estado: "CE",
    codigo: "CE04",
    contrato: "Fixo (13 de Maio e Paula Rodrigues) Aluguel Mínimo",
    endereco: "Av. 13 De Maio 389 - Fátima, Fortaleza, CE - Brasil",
    universidade: "UNIP/FAECE/FAFOR",
    coordenador: {
      nome: "Michele Guimaraes Da Silva Cavalcante",
      telefone: "(85) 99703-1516",
      email: "michele@grupoavp.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Thabyta",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "CE01",
    cidade: "Fortaleza - UNG",
    estado: "CE",
    codigo: "CE01",
    contrato: "Fixo",
    endereco: "Avenida Lineu Machado 419 - Jóquei Clube, Fortaleza, CE - Brasil",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Henrelly Raony da Silva Viana",
      telefone: "(85) 98648-5702",
      email: "raony@unigrande.edu.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Thabyta",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "CG02",
    cidade: "Campina Grande",
    estado: "PB",
    codigo: "CG02",
    contrato: "Aluguel Mínimo - NDI (06 Salas) 11 de Outubro (03 Salas)",
    endereco: "Avenida Marechal Floriano Peixoto 1461 - Santo Antônio, Campina Grande, PB - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Allysson Sthephen Macedo de Azevedo",
      telefone: "(83) 98612-5909",
      email: "allysson.azevedo@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "CR01",
    cidade: "Caruaru",
    estado: "PE",
    codigo: "CR01",
    contrato: "Aluguel Mínimo - Principal (08 Salas) Anexo (02 Salas)",
    endereco: "Monte Cassino 200 - Universitário, Caruaru, PE - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Lucas Emidio Nascimento",
      telefone: "(81) 98968-4422",
      email: "lucas.nascimento@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "CT01",
    cidade: "Castanhal",
    estado: "PA",
    codigo: "CT01",
    contrato: "Aluguel Mínimo (08 Salas)",
    endereco: "Travessa Floriano Peixoto 2235 - Centro, Castanhal, PA - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Valeria Martins Silva",
      telefone: "(91) 98027-0055",
      email: "valeria@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "SL02",
    cidade: "São Luís",
    estado: "MA",
    codigo: "SL02",
    contrato: "Fixo",
    endereco: "Rua Grande 1254 - Centro, São Luís, MA - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Marcos Paulo Silva",
      telefone: "(98) 98765-4321",
      email: "marcos.paulo@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "AM01",
    cidade: "Manaus",
    estado: "AM",
    codigo: "AM01",
    contrato: "Fixo",
    endereco: "Avenida Eduardo Ribeiro 520 - Centro, Manaus, AM - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "TE01",
    cidade: "Teresina",
    estado: "PI",
    codigo: "TE01",
    contrato: "Aluguel Mínimo (06 Salas)",
    endereco: "Rua Coelho de Resende 456 - Centro, Teresina, PI - Brasil",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Fernanda Lopes",
      telefone: "(86) 99876-5432",
      email: "fernanda.lopes@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Denise"
  },
  {
    id: "JP01",
    cidade: "João Pessoa",
    estado: "PB",
    codigo: "JP01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Avenida Epitácio Pessoa 1200 - Miramar, João Pessoa, PB - Brasil",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  }
];
