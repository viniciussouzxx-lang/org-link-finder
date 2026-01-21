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
    endereco: "Rua Barão do Rio Branco 1376 - Centro, Abaetetuba - PA",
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
    endereco: "Rua Pernambuco 14 - Getat, Açailândia - MA",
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
    endereco: "Avenida Severino Vieira 295 - Centro, Alagoinhas - BA",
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
    endereco: "Rua Primeiro De Janeiro 758 - Centro, Altamira - PA",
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
    endereco: "Rua Sn-17 181 - Cidade Nova, Ananindeua - PA",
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
    endereco: "Rua Péricles Ramos S/N - Jundiaí, Anápolis - GO",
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
    endereco: "Rua Virgílio Coelho 1136 - Centro, Aquiraz - CE",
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
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "SE02",
    cidade: "Aracaju",
    estado: "SE",
    codigo: "SE02",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tenente Wendel Quaranta Santos 1386 - Suíssa, Aracaju - SE",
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
    endereco: "Rua Coronel Pompeu 720 - Centro, Aracati - CE",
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
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "AT01",
    cidade: "Araçatuba",
    estado: "SP",
    codigo: "AT01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Rua Cacique 16 - Planalto, Araçatuba - SP",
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
    endereco: "Rua 02 S/N - Setor Coimbra, Araguaína - TO",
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
    endereco: "Rua São João 680 - Santa Esmeralda, Arapiraca - AL",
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
    endereco: "Avenida Ministro Marcos De Barros Freire 4 - Universitário, Araripina - PE",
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
    endereco: "Avenida Dom Pedro II 792 - Centro, Arcoverde - PE",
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
    endereco: "Rua Dias Carneiro 1804 - Ramal, Bacabal - MA",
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
    endereco: "Praça Dr. Rooselvet Cury 8 - Centro, Balsas - MA",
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
    endereco: "Rua Doutor Claudio 82 - Boa Morte, Barbacena - MG",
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
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "BN01",
    cidade: "Barcarena",
    estado: "PA",
    codigo: "BN01",
    contrato: "Fixo",
    endereco: "Avenida Padre Casemiro Pereira De Souza Q 296 - Vila Dos Cabanos, Barcarena - PA",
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
    id: "OA01",
    cidade: "Barra do Corda",
    estado: "MA",
    codigo: "OA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Barra do Corda - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Vitor Pereira Sousa",
      telefone: "(98) 99195-8571",
      email: "vitor.sousa@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "BE01",
    cidade: "Barreiras",
    estado: "BA",
    codigo: "BE01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Barreiras - BA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Maria De Fatima Franca dos Santos",
      telefone: "(77) 99918-6157",
      email: "fatimafranca@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "BR01",
    cidade: "Barreirinhas",
    estado: "MA",
    codigo: "BR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Barreirinhas - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Aldair Ferreira Santos",
      telefone: "(98) 98489-0062",
      email: "aldair.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "BU01",
    cidade: "Bauru",
    estado: "SP",
    codigo: "BU01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Bauru - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Carlos Eduardo Borges Junior",
      telefone: "(14) 99622-1391",
      email: "carlos.borges@grupoavp.com.br"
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
    id: "PA01",
    cidade: "Belém",
    estado: "PA",
    codigo: "PA01",
    contrato: "Fixo",
    endereco: "Av. Generalíssimo Deodoro 1152 - Nazaré, Belém - PA",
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
    responsavelCalendario: "",
    responsavelCAP: "Denise"
  },
  {
    id: "RR03",
    cidade: "Boa Vista",
    estado: "RR",
    codigo: "RR03",
    contrato: "Fixo",
    endereco: "Avenida Mario Homem De Melo 5008 - Caimbé, Boa Vista - RR",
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
    id: "LP01",
    cidade: "Bom Jesus da Lapa",
    estado: "BA",
    codigo: "LP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Bom Jesus da Lapa - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fabiana da Costa Santos",
      telefone: "(77) 99931-9784",
      email: "fabiana.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "BT02",
    cidade: "Botucatu",
    estado: "SP",
    codigo: "BT02",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Botucatu - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Junior Cristino da Silva",
      telefone: "(14) 99696-4942",
      email: "junior.cristino@avpuniplan.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "BG02",
    cidade: "Bragança",
    estado: "PA",
    codigo: "BG02",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Bragança - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Kercy Cristina de Nazare Costa",
      telefone: "(91) 99149-0303",
      email: "kercy@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "BV01",
    cidade: "Breves",
    estado: "PA",
    codigo: "BV01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Breves - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fernanda Tamires Oliveira Silva",
      telefone: "(96) 98420-0673",
      email: "fernanda.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "BD01",
    cidade: "Brumado",
    estado: "BA",
    codigo: "BD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Brumado - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Gisela Victoria da Silva Costa",
      telefone: "(87) 98872-6174",
      email: "gisela.costa@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "BP01",
    cidade: "Buriticupu",
    estado: "MA",
    codigo: "BP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Buriticupu - MA",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Renato Alves Sousa",
      telefone: "(98) 98836-0950",
      email: "renatosousa@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "CN01",
    cidade: "Cabo de Santo Agostinho",
    estado: "PE",
    codigo: "CN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cabo de Santo Agostinho - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "RE01",
    cidade: "Cáceres",
    estado: "MT",
    codigo: "RE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cáceres - MT",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Carla Fabiane Pantaleão Leite",
      telefone: "(65) 99994-3203",
      email: "carla.leite@unigrande.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "IM01",
    cidade: "Cachoeira de Itapemirim",
    estado: "ES",
    codigo: "IM01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cachoeira de Itapemirim - ES",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Stefany Santos Marcal",
      telefone: "(27) 98118-0209",
      email: "stefany.marcal@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "CL01",
    cidade: "Cacoal",
    estado: "RO",
    codigo: "CL01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Cacoal - RO",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Euler Noiman Goncalves",
      telefone: "(69) 99226-7821",
      email: "euler.goncalves@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "CI01",
    cidade: "Caicó",
    estado: "RN",
    codigo: "CI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Caicó - RN",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Tassia Dantas de Brito Faria",
      telefone: "(84) 99647-0946",
      email: "tassia.faria@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "CJ01",
    cidade: "Cajazeiras",
    estado: "PB",
    codigo: "CJ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cajazeiras - PB",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Iane Gabriele de Brito Medeiros",
      telefone: "(84) 99940-8006",
      email: "iane.medeiros@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "CB01",
    cidade: "Camaragibe",
    estado: "PE",
    codigo: "CB01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Camaragibe - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Nathalia Lacerda",
      telefone: "(85) 98140-3637",
      email: "nathalia.lacerda@unigrande.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "CM02",
    cidade: "Cametá",
    estado: "PA",
    codigo: "CM02",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Cametá - PA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Abdo Halley Valente Frances",
      telefone: "(91) 99314-0827",
      email: "halley@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "AO01",
    cidade: "Camocim",
    estado: "CE",
    codigo: "AO01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Camocim - CE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ligia de Lima Conceição",
      telefone: "(88) 99423-4323",
      email: "ligia.conceicao@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "CG02",
    cidade: "Campina Grande",
    estado: "PB",
    codigo: "CG02",
    contrato: "Aluguel Mínimo - NDI (06 Salas) 11 de Outubro (03 Salas)",
    endereco: "Campina Grande - PB",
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
    id: "NE01",
    cidade: "Canindé",
    estado: "CE",
    codigo: "NE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Canindé - CE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Sara Nascimento Moreira",
      telefone: "(85) 99960-0084",
      email: "sara.moreira@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "CP01",
    cidade: "Carpina",
    estado: "PE",
    codigo: "CP01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Carpina - PE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Anderson Monteiro de Lima",
      telefone: "(81) 99821-8268",
      email: "anderson@grupoavp.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "CR01",
    cidade: "Caruaru",
    estado: "PE",
    codigo: "CR01",
    contrato: "Aluguel Mínimo - Principal (08 Salas) Anexo (02 Salas)",
    endereco: "Caruaru - PE",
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
    endereco: "Castanhal - PA",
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
    id: "CD01",
    cidade: "Catanduva",
    estado: "SP",
    codigo: "CD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Catanduva - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Jane Alice Pereira Taqueto",
      telefone: "(17) 99776-3679",
      email: "jane@avpuniplan.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "CC01",
    cidade: "Caucaia",
    estado: "CE",
    codigo: "CC01",
    contrato: "Aluguel Mínimo (03 Salas)",
    endereco: "Caucaia - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Pedro Julio da Rocha Chagas",
      telefone: "(85) 99614-3000",
      email: "pedro.chagas@grupoavp.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "CX01",
    cidade: "Caxias",
    estado: "MA",
    codigo: "CX01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Caxias - MA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Crislene Mescouto da Silva",
      telefone: "(99) 98417-1070",
      email: "crislene@grupoavp.com.br"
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
    id: "CH01",
    cidade: "Chapadinha",
    estado: "MA",
    codigo: "CH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Chapadinha - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Gleysson Monteiro da Silva",
      telefone: "(98) 98507-2705",
      email: "gleysson.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "OI01",
    cidade: "Coari",
    estado: "AM",
    codigo: "OI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Coari - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fernanda da Silva Torres",
      telefone: "(92) 99335-8087",
      email: "fernanda.torres@unigrande.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Denise"
  },
  {
    id: "CO01",
    cidade: "Codó",
    estado: "MA",
    codigo: "CO01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Codó - MA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Lívia Maria Silva Magalhães",
      telefone: "(99) 98457-6743",
      email: "livia.magalhaes@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "UC01",
    cidade: "Corumbá",
    estado: "MS",
    codigo: "UC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Corumbá - MS",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Stefany Mayara",
      telefone: "(67) 99637-4436",
      email: "stefany.conceicao@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "CA01",
    cidade: "Crateús",
    estado: "CE",
    codigo: "CA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Crateús - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Paulo Melo da Silva Junior",
      telefone: "(88) 98103-0440",
      email: "paulo.melo@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Ingrid (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "RT01",
    cidade: "Crato",
    estado: "CE",
    codigo: "RT01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Crato - CE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Francisca Mabel dos Santos Cavalcante",
      telefone: "(88) 99405-0691",
      email: "mabel.cavalcante@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "CS01",
    cidade: "Cruzeiro do Sul",
    estado: "AC",
    codigo: "CS01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cruzeiro do Sul - AC",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Jennifer Cassia da Silva Pereira",
      telefone: "(92) 98439-3454",
      email: "jennifer.pereira@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "MT01",
    cidade: "Cuiabá",
    estado: "MT",
    codigo: "MT01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Cuiabá - MT",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Alana Cristina dos Santos Mendes",
      telefone: "(99) 98226-6774",
      email: "alana.mendes@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "DV01",
    cidade: "Divinópolis",
    estado: "MG",
    codigo: "DV01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Divinópolis - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Magda Patrícia de Sousa Melo",
      telefone: "(99) 99141-8134",
      email: "magda.melo@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "DE01",
    cidade: "Dom Eliseu",
    estado: "PA",
    codigo: "DE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Dom Eliseu - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Cristiano Dias de Miranda",
      telefone: "(96) 99184-1168",
      email: "cristiano.miranda@unigrande.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "DD01",
    cidade: "Dourados",
    estado: "MS",
    codigo: "DD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Dourados - MS",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Juliana dos Santos Gomes",
      telefone: "(96) 98107-6805",
      email: "juliana.gomes@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "ET01",
    cidade: "Estância",
    estado: "SE",
    codigo: "ET01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Estância - SE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fabiana Santos Dinizio",
      telefone: "(79) 99928-5482",
      email: "fabiana.dinizio@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "EC01",
    cidade: "Euclides da Cunha",
    estado: "BA",
    codigo: "EC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Euclides da Cunha - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Camila Borges Lima",
      telefone: "(94) 99105-7056",
      email: "camila.lima@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "EP01",
    cidade: "Eunápolis",
    estado: "BA",
    codigo: "EP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Eunápolis - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Itanajara Franca Tavares",
      telefone: "(73) 98145-7017",
      email: "itanajara.tavares@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "FS01",
    cidade: "Feira de Santana",
    estado: "BA",
    codigo: "FS01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Feira de Santana - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Jamile Ferreira da Silva",
      telefone: "(74) 99140-8238",
      email: "jamile.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "FL01",
    cidade: "Floriano",
    estado: "PI",
    codigo: "FL01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Floriano - PI",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fernanda Fernandes Barros Lopes",
      telefone: "(99) 98543-9579",
      email: "fernanda.lopes@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "CE04",
    cidade: "Fortaleza - AVP",
    estado: "CE",
    codigo: "CE04",
    contrato: "Fixo (13 de Maio e Paula Rodrigues) Aluguel Mínimo - Dom Bosco (03 Salas) Tomás de Aquino (04 Salas)",
    endereco: "Av. 13 De Maio 389 - Fátima, Fortaleza - CE",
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
    endereco: "Avenida Lineu Machado 419 - Jóquei Clube, Fortaleza - CE",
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
    id: "GA02",
    cidade: "Gama",
    estado: "DF",
    codigo: "GA02",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Gama - DF",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Mikaela Pereira Ribeiro",
      telefone: "(61) 99360-8390",
      email: "mikaela.ribeiro@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "GH01",
    cidade: "Garanhuns",
    estado: "PE",
    codigo: "GH01",
    contrato: "Aluguel Mínimo - Principal (01 Sala) Anexo (02 Salas)",
    endereco: "Garanhuns - PE",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Paloma Francinele Pinheiro de Vasconcelos",
      telefone: "(81) 98256-3943",
      email: "paloma@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "GN01",
    cidade: "Goiana",
    estado: "PE",
    codigo: "GN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Goiana - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Lucas Gomes Alves",
      telefone: "(83) 98208-2931",
      email: "lucas.alves@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "GE01",
    cidade: "Goianésia",
    estado: "GO",
    codigo: "GE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Goianésia - GO",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Diana Barros",
      telefone: "(62) 98422-6148",
      email: "diana.sousa@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "GO02",
    cidade: "Goiânia",
    estado: "GO",
    codigo: "GO02",
    contrato: "Aluguel Mínimo (08 Salas)",
    endereco: "Goiânia - GO",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Patricia Alves Dias",
      telefone: "(62) 98593-9297",
      email: "patricia.dias@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "GD01",
    cidade: "Governador Valadares",
    estado: "MG",
    codigo: "GD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Governador Valadares - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Regina Lopes Amaral Da Silva",
      telefone: "(91) 98472-4361",
      email: "regina.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "GJ01",
    cidade: "Grajaú",
    estado: "MA",
    codigo: "GJ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Grajaú - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Kleverson Henrique de Sousa",
      telefone: "(99) 98106-8749",
      email: "kleverson.sousa@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "GV01",
    cidade: "Gravatá",
    estado: "PE",
    codigo: "GV01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Gravatá - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Tiago Cesar Bezerra da Silva",
      telefone: "(81) 99866-2951",
      email: "tiago.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Ingrid",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "GB01",
    cidade: "Guarabira",
    estado: "PB",
    codigo: "GB01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Guarabira - PB",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Paulo Imperiano dos Santos Neto",
      telefone: "(83) 98133-1511",
      email: "paulo.neto@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "GT01",
    cidade: "Guaratinguetá",
    estado: "SP",
    codigo: "GT01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Guaratinguetá - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Luis Otavio Fornitani Xavier",
      telefone: "(12) 98298-0017",
      email: "luis@grupoavp.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "GU01",
    cidade: "Gurupi",
    estado: "TO",
    codigo: "GU01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Gurupi - TO",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Jessica Lorrany Menezes Dos Reis",
      telefone: "(62) 99322-4835",
      email: "jessica.reis@grupoavp.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP)/ Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "HZ01",
    cidade: "Horizonte",
    estado: "CE",
    codigo: "HZ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Horizonte - CE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Jhonatan Braga da Silva Pereira",
      telefone: "(85) 98750-6552",
      email: "jhonatan.pereira@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "IG02",
    cidade: "Iguatu",
    estado: "CE",
    codigo: "IG02",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Iguatu - CE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Estefson Bezerra dos Santos",
      telefone: "(88) 99913-8395",
      email: "estefson@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "IH01",
    cidade: "Ilhéus",
    estado: "BA",
    codigo: "IH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ilhéus - BA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Layza Tanielissa Rodrigues da Silva",
      telefone: "(73) 98166-2829",
      email: "layzasilva@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "IP01",
    cidade: "Imperatriz",
    estado: "MA",
    codigo: "IP01",
    contrato: "Aluguel Mínimo - Figueiredo (05 Salas) Peniel (04 Salas)",
    endereco: "Imperatriz - MA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Michelle Lima Batista Sobral",
      telefone: "(99) 99904-1495",
      email: "michelle.sobral@grupoavp.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "UI01",
    cidade: "Ipatinga",
    estado: "MG",
    codigo: "UI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ipatinga - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Wellington Silva Lima do Nascimento",
      telefone: "(33) 99807-5022",
      email: "wellington.nascimento@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "IE01",
    cidade: "Irecê",
    estado: "BA",
    codigo: "IE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Irecê - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Vandiclea de Jesus Dos Santos",
      telefone: "(71) 99223-3302",
      email: "vandiclea.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Denise"
  },
  {
    id: "IB01",
    cidade: "Itabaiana",
    estado: "SE",
    codigo: "IB01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Itabaiana - SE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Risoneide Moreira dos Santos",
      telefone: "(79) 99685-2191",
      email: "risoneide@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "IR01",
    cidade: "Itaberaba",
    estado: "BA",
    codigo: "IR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itaberaba - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Laisnara Cristina dos Reis",
      telefone: "(94) 99203-0178",
      email: "laisnara.reis@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "TR01",
    cidade: "Itabira",
    estado: "MG",
    codigo: "TR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itabira - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Alex Peixoto de Sousa",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "IA01",
    cidade: "Itabuna",
    estado: "BA",
    codigo: "IA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itabuna - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Rhuan Charles Silva Ribeiro",
      telefone: "(73) 98893-6265",
      email: "rhuan.ribeiro@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "TT01",
    cidade: "Itacoatiara",
    estado: "AM",
    codigo: "TT01",
    contrato: "Aluguel Fixo - (Nossa Sra. do Rosário) / Anexo Aluguel Mínimo (01 Sala)",
    endereco: "Itacoatiara - AM",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Rafael Sydney Rego dos Santos",
      telefone: "(93) 99107-4051",
      email: "rafael.santos@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "IT01",
    cidade: "Itaituba",
    estado: "PA",
    codigo: "IT01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itaituba - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Ernesto Geovane Amora de Lima",
      telefone: "(93) 99195-9555",
      email: "ernesto@grupoavp.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "IJ01",
    cidade: "Itajubá",
    estado: "MG",
    codigo: "IJ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itajubá - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Carlos Henrique A.F Ribeiro",
      telefone: "(35) 99849-8598",
      email: "carlos.ribeiro@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "IU01",
    cidade: "Itaperuna",
    estado: "RJ",
    codigo: "IU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itaperuna - RJ",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "André Luiz Machado",
      telefone: "(22) 97399-8736",
      email: "andre.alves@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "IN01",
    cidade: "Itapetinga",
    estado: "BA",
    codigo: "IN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Itapetinga - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ana Lúcia Chaves de Lima",
      telefone: "(77) 99837-3976",
      email: "ana.lucia@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Mateus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "IC01",
    cidade: "Itapipoca",
    estado: "CE",
    codigo: "IC01",
    contrato: "Aluguel Mínimo (03 Salas)",
    endereco: "Itapipoca - CE",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Wladia Santos Lima",
      telefone: "(88) 98102-8302",
      email: "wladia.lima@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "UU01",
    cidade: "Ituiutaba",
    estado: "MG",
    codigo: "UU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ituiutaba - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Marcelo Wallas Lemes Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "JC01",
    cidade: "Jacobina",
    estado: "BA",
    codigo: "JC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Jacobina - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Rhaissa Kelle Silva da Conceição",
      telefone: "(91) 98493-2570",
      email: "rhaissa.conceicao@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "JQ01",
    cidade: "Jequié",
    estado: "BA",
    codigo: "JQ01",
    contrato: "Aluguel Mínimo (02 Salas)",
    endereco: "Jequié - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Carla Cintia da Silva Ferreira",
      telefone: "(73) 99144-9076",
      email: "carla.ferreira@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "JI01",
    cidade: "Ji-Paraná",
    estado: "RO",
    codigo: "JI01",
    contrato: "Fixo",
    endereco: "Ji-Paraná - RO",
    universidade: "UNIP",
    coordenador: {
      nome: "Mariene de Paula Braga",
      telefone: "(69) 98144-0337",
      email: "mariene@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "PB02",
    cidade: "João Pessoa",
    estado: "PB",
    codigo: "PB02",
    contrato: "Aluguel Mínimo (08 Salas)",
    endereco: "João Pessoa - PB",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "João Rafael Souza",
      telefone: "(83) 98875-7406",
      email: "rafael.souza@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "JE01",
    cidade: "Juazeiro",
    estado: "BA",
    codigo: "JE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Juazeiro - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ayla Hialy Oliveira de Carvalho Nunes",
      telefone: "(74) 99923-2503",
      email: "ayla.nunes@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "JN02",
    cidade: "Juazeiro do Norte",
    estado: "CE",
    codigo: "JN02",
    contrato: "Fixo",
    endereco: "Juazeiro do Norte - CE",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Kamilla Augusta dos Santos Silva",
      telefone: "(88) 99446-0552",
      email: "kamilla@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "LG01",
    cidade: "Lagarto",
    estado: "SE",
    codigo: "LG01",
    contrato: "Fixo",
    endereco: "Lagarto - SE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Aline Lacerda de Oliveira Alves",
      telefone: "(79) 99928-3412",
      email: "alinealves@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "LH01",
    cidade: "Linhares",
    estado: "ES",
    codigo: "LH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Linhares - ES",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Emilly Isabel Nascimento da Silva",
      telefone: "(27) 99501-0631",
      email: "emilly.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "LS01",
    cidade: "Lins",
    estado: "SP",
    codigo: "LS01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Lins - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Patrícia Vieira",
      telefone: "(14) 98150-4730",
      email: "patricia.vieira@grupoavp.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "LR01",
    cidade: "Lucas do Rio Verde",
    estado: "MT",
    codigo: "LR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Lucas do Rio Verde - MT",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Aline Ferreira de Sousa",
      telefone: "(91) 99122-4516",
      email: "aline.soares@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "LD01",
    cidade: "Luis Eduardo Magalhães",
    estado: "BA",
    codigo: "LD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Luis Eduardo Magalhães - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Patrícia Calixto dos Santos",
      telefone: "(77) 98109-5751",
      email: "patricia.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "AP04",
    cidade: "Macapá",
    estado: "AP",
    codigo: "AP04",
    contrato: "Fixo",
    endereco: "Macapá - AP",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Samara De Lima Silva",
      telefone: "(96) 99181-1185",
      email: "samara@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "AL01",
    cidade: "Maceió",
    estado: "AL",
    codigo: "AL01",
    contrato: "Fixo",
    endereco: "Maceió - AL",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Ygor Valenca de Araujo",
      telefone: "(82) 99834-5347",
      email: "ygoraraujo@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "MP01",
    cidade: "Manacapuru",
    estado: "AM",
    codigo: "MP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Manacapuru - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Josy da Silva Holanda Jesus",
      telefone: "(92) 99125-6156",
      email: "josy.holanda@unigrande.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "AM01",
    cidade: "Manaus",
    estado: "AM",
    codigo: "AM01",
    contrato: "Fixo",
    endereco: "Manaus - AM",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Rebeca Bevilaqua da Silva",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "MC01",
    cidade: "Manicoré",
    estado: "AM",
    codigo: "MC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Manicoré - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Jaine Barros Benlolo",
      telefone: "(97) 98407-9725",
      email: "jaine.benlolo@unigrande.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "MB01",
    cidade: "Marabá",
    estado: "PA",
    codigo: "MB01",
    contrato: "Fixo",
    endereco: "Marabá - PA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Camile Vitoria Gadelha Camilo",
      telefone: "(91) 98996-9022",
      email: "camile@avpunip.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "MR01",
    cidade: "Maracanaú",
    estado: "CE",
    codigo: "MR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Maracanaú - CE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Sandra Maria Cavelozo Ricardo",
      telefone: "(85) 98934-0508",
      email: "sandracavelozo@unigrande.edu.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "MN02",
    cidade: "Maranguape",
    estado: "CE",
    codigo: "MN02",
    contrato: "Fixo",
    endereco: "Maranguape - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Isabel Aline Pinho Romão",
      telefone: "(85) 99743-7101",
      email: "isabel.pinho@grupoavp.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "ML02",
    cidade: "Marília",
    estado: "SP",
    codigo: "ML02",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Marília - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Alessandra Bruna Bicalho",
      telefone: "(14) 99790-0758",
      email: "alessandrabicalho@grupoavp.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "MI01",
    cidade: "Marituba",
    estado: "PA",
    codigo: "MI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Marituba - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Guaraciaba Silva Sarmento",
      telefone: "(91) 99233-5427",
      email: "guaraciaba@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "MU01",
    cidade: "Maués",
    estado: "AM",
    codigo: "MU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Maués - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Franciline Brandão da Silva",
      telefone: "(92) 98408-2078",
      email: "franciline.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "ME01",
    cidade: "Monte Alegre",
    estado: "PA",
    codigo: "ME01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Monte Alegre - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Jonas da Silva Gomes",
      telefone: "(93) 99134-6614",
      email: "jonas.gomes@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "MO01",
    cidade: "Mossoró",
    estado: "RN",
    codigo: "MO01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Mossoró - RN",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Pedro Rafael Sousa Dantas",
      telefone: "(84) 99855-3141",
      email: "pedrorafael@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "UM01",
    cidade: "Muriaé",
    estado: "MG",
    codigo: "UM01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Muriaé - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Munique de Paula Peixoto Ferreira",
      telefone: "(32) 99956-5349",
      email: "munique.ferreira@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "RN05",
    cidade: "Natal",
    estado: "RN",
    codigo: "RN05",
    contrato: "Aluguel Mínimo (08 Salas)",
    endereco: "Natal - RN",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Wellingthon Lima Rodrigues",
      telefone: "(84) 98818-1585",
      email: "wellingthon@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "NR01",
    cidade: "Novo Repartimento",
    estado: "PA",
    codigo: "NR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Novo Repartimento - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Erica Pereira de Sousa",
      telefone: "(94) 99194-7981",
      email: "erica.sousa@unigrande.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "OL01",
    cidade: "Olinda",
    estado: "PE",
    codigo: "OL01",
    contrato: "Fixo",
    endereco: "Olinda - PE",
    universidade: "IESO",
    coordenador: {
      nome: "Rubens Thiago Santos Araújo",
      telefone: "(81) 98918-7006",
      email: "rubens@avpieso.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "OX01",
    cidade: "Oriximiná",
    estado: "PA",
    codigo: "OX01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Oriximiná - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Maria De Nazaré de Jesus Sousa",
      telefone: "(91) 99329-3579",
      email: "nazare.sousa@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "OU01",
    cidade: "Ouricuri",
    estado: "PE",
    codigo: "OU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ouricuri - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Antonio Walisson dos Santos",
      telefone: "(71) 37086-1443",
      email: "walisson.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "UH01",
    cidade: "Palhoça",
    estado: "SC",
    codigo: "UH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Palhoça - SC",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Lennon Cesar Faustino",
      telefone: "(49) 99185-2090",
      email: "lennon.faustino@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "TO02",
    cidade: "Palmas",
    estado: "TO",
    codigo: "TO02",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Palmas - TO",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Katia Rodrigues Borges da Costa",
      telefone: "(63) 98420-7959",
      email: "katia.borges@grupoavp.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "DI01",
    cidade: "Palmeira dos Índios",
    estado: "AL",
    codigo: "DI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Palmeira dos Índios - AL",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Alessandra Bezerra Ribeiro",
      telefone: "(87) 99977-7155",
      email: "alessandra.ribeiro@unigrande.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "UP01",
    cidade: "Pará de Minas",
    estado: "MG",
    codigo: "UP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Pará de Minas - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Michele Soares dos Santos",
      telefone: "(37) 99965-5785",
      email: "michele.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "AU01",
    cidade: "Paracatu",
    estado: "MG",
    codigo: "AU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Paracatu - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "André de Medeiros Oliveira",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "PM01",
    cidade: "Paragominas",
    estado: "PA",
    codigo: "PM01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Paragominas - PA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Raissa Ragyza Ruiz de Souza",
      telefone: "(91) 98030-7162",
      email: "ragyza@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "PP01",
    cidade: "Parauapebas",
    estado: "PA",
    codigo: "PP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Parauapebas - PA",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Patricia Carneiro Melo",
      telefone: "(91) 98140-0099",
      email: "patricia@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "PN01",
    cidade: "Parintins",
    estado: "AM",
    codigo: "PN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Parintins - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Débora Lúcia Andrade de Sá",
      telefone: "(92) 99276-5028",
      email: "debora.andrade@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "PR01",
    cidade: "Parnaíba",
    estado: "PI",
    codigo: "PR01",
    contrato: "Aluguel Mínima (01 Sala)",
    endereco: "Parnaíba - PI",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Flavio Pereira Rosal",
      telefone: "(86) 99807-0070",
      email: "flavio.rosal@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "SS01",
    cidade: "Passo Fundo",
    estado: "RS",
    codigo: "SS01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Passo Fundo - RS",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Tayna Novello Santos Ribas",
      telefone: "(54) 99105-8458",
      email: "tayna.ribas@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "US01",
    cidade: "Passos",
    estado: "MG",
    codigo: "US01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Passos - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Naiara Gomes Moraes",
      telefone: "(24) 99833-7586",
      email: "naiara.moraes@unigrande.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "PS03",
    cidade: "Patos",
    estado: "PB",
    codigo: "PS03",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Patos - PB",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Cassia Carla da Silva",
      telefone: "(81) 98937-8986",
      email: "cassia.silva@grupoavp.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "PU01",
    cidade: "Paulista",
    estado: "PE",
    codigo: "PU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Paulista - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fabiula Maria de Oliveira",
      telefone: "(81) 98742-6426",
      email: "fabiula.oliveira@unigrande.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "PF01",
    cidade: "Paulo Afonso",
    estado: "BA",
    codigo: "PF01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Paulo Afonso - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Stefani Fayne Gomes Feitoza",
      telefone: "(64) 98423-0870",
      email: "stefani.feitoza@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "PT01",
    cidade: "Petrolina",
    estado: "PE",
    codigo: "PT01",
    contrato: "Aluguel Mínimo (09 Salas)",
    endereco: "Petrolina - PE",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Lorena Guimaraes dos Santos",
      telefone: "(87) 98856-0843",
      email: "lorenasantos@grupoavp.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "PC01",
    cidade: "Picos",
    estado: "PI",
    codigo: "PC01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Picos - PI",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Anne Loyse Almeida dos Santos",
      telefone: "(91) 98493-8188",
      email: "anne.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "PH01",
    cidade: "Pinheiro",
    estado: "MA",
    codigo: "PH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Pinheiro - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Tharleson Almeida Brandao",
      telefone: "(99) 98148-7289",
      email: "tharleson.brandao@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "II01",
    cidade: "Piripiri",
    estado: "PI",
    codigo: "II01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Piripiri - PI",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Antônio Kayke",
      telefone: "(86) 99951-9035",
      email: "antonio.kayke@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "PD01",
    cidade: "Poços de Caldas",
    estado: "MG",
    codigo: "PD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Poços de Caldas - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Herani Maria da Silva",
      telefone: "(87) 99621-9362",
      email: "herani.silva@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "GR01",
    cidade: "Ponta Grossa",
    estado: "PR",
    codigo: "GR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ponta Grossa - PR",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Tainara Vilela dos Santos Amaro",
      telefone: "(43) 99832-9026",
      email: "tainara.amaro@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "PO01",
    cidade: "Porto Seguro",
    estado: "BA",
    codigo: "PO01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Porto Seguro - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Fabianny Nascimento de Menezes",
      telefone: "(79) 99127-2344",
      email: "fabianny.menezes@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "RO02",
    cidade: "Porto Velho",
    estado: "RO",
    codigo: "RO02",
    contrato: "Fixo",
    endereco: "Porto Velho - RO",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Dayane da Costa Pereira",
      telefone: "(69) 98170-8701",
      email: "dayane.pereira@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "PL01",
    cidade: "Pouso Alegre",
    estado: "MG",
    codigo: "PL01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Pouso Alegre - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ana Carolina Souza Soares",
      telefone: "(92) 98435-6848",
      email: "ana.soares@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "PV01",
    cidade: "Primavera do Leste",
    estado: "MT",
    codigo: "PV01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Primavera do Leste - MT",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Kauana Cavalcante Ferreira",
      telefone: "(66) 99665-8161",
      email: "kauana.ferreira@unigrande.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "QX02",
    cidade: "Quixadá",
    estado: "CE",
    codigo: "QX02",
    contrato: "Fixo",
    endereco: "Quixadá - CE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Alex Peixoto de Sousa",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "PE01",
    cidade: "Recife",
    estado: "PE",
    codigo: "PE01",
    contrato: "Aluguel Mínimo - Inst. Maria Auxiliadora (10 Salas) Fixo - Salesiano",
    endereco: "Recife - PE",
    universidade: "UNIP/UNIPESU/UNIGRANDE",
    coordenador: {
      nome: "Amanda Soares Ubirata Braga Monteiro",
      telefone: "(81) 98828-0855",
      email: "amanda@grupoavp.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "RD01",
    cidade: "Redenção",
    estado: "PA",
    codigo: "RD01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Redenção - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Andreia Alves dos Santos",
      telefone: "(94) 99111-5055",
      email: "andreia.santos@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "UR01",
    cidade: "Resende",
    estado: "RJ",
    codigo: "UR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Resende - RJ",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Felipe Lessa Cardoso",
      telefone: "(21) 97904-1558",
      email: "felipe.cardoso@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "AC03",
    cidade: "Rio Branco",
    estado: "AC",
    codigo: "AC03",
    contrato: "Aluguel Mínimo (09 Salas)",
    endereco: "Rio Branco - AC",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Alessandro da Costa Pinheiro",
      telefone: "(68) 98124-0004",
      email: "alessandro@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "RL01",
    cidade: "Rondonópolis",
    estado: "MT",
    codigo: "RL01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Rondonópolis - MT",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Paulo Fernando Gaffo",
      telefone: "(66) 99689-3147",
      email: "paulo.gaffo@grupoavp.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "RS01",
    cidade: "Russas",
    estado: "CE",
    codigo: "RS01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Russas - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Carlos Edberto de Oliveira Tavares",
      telefone: "(88) 99414-0611",
      email: "carlos.tavares@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "SG01",
    cidade: "Salgueiro",
    estado: "PE",
    codigo: "SG01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Salgueiro - PE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Jescika Cisbelly Alves Costa",
      telefone: "(87) 98824-4376",
      email: "jescika.costa@grupoavp.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "BA04",
    cidade: "Salvador",
    estado: "BA",
    codigo: "BA04",
    contrato: "Aluguel Mínimo (08 Salas)",
    endereco: "Salvador - BA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Angela Silva de Assis",
      telefone: "(71) 98736-3424",
      email: "angela@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "SN01",
    cidade: "Santana",
    estado: "AP",
    codigo: "SN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Santana - AP",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Carem Camila Pacheco Costa",
      telefone: "(96) 99914-0242",
      email: "carem@grupoavp.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "SA01",
    cidade: "Santana do Araguaia",
    estado: "PA",
    codigo: "SA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Santana do Araguaia - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Adrya Lorena Nascimento Moraes",
      telefone: "(91) 98993-0337",
      email: "adrya.moraes@unigrande.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "ST01",
    cidade: "Santarém",
    estado: "PA",
    codigo: "ST01",
    contrato: "Fixo",
    endereco: "Santarém - PA",
    universidade: "UNIP/UNIGRANDE",
    coordenador: {
      nome: "Naiarah De Aviz Goncalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    gerente: {
      nome: "Naiarah Gonçalves",
      telefone: "(93) 98804-2340",
      email: "naiarah@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "SZ01",
    cidade: "Santa Cruz do Capibaribe",
    estado: "PE",
    codigo: "SZ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Santa Cruz do Capibaribe - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ilma Carla Moura Silva",
      telefone: "(81) 99483-8034",
      email: "ilma.carla@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "SI01",
    cidade: "Santa Inês",
    estado: "MA",
    codigo: "SI01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Santa Inês - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Osiel Rodrigues Dos Santos Filho",
      telefone: "(98) 98566-3700",
      email: "osiel.rodrigues@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Matheus",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "IZ01",
    cidade: "Santa Izabel Do Pará",
    estado: "PA",
    codigo: "IZ01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Santa Izabel Do Pará - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Leticia Morais do Carmo",
      telefone: "(91) 98253-2561",
      email: "leticia.carmo@unigrande.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "SJ01",
    cidade: "Santo Antônio de Jesus",
    estado: "BA",
    codigo: "SJ01",
    contrato: "Aluguel Mínimo (05 Salas)",
    endereco: "Santo Antônio de Jesus - BA",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Anderson Souza da Silva",
      telefone: "(71) 99992-6525",
      email: "andersonsilva@grupoavp.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "RP01",
    cidade: "São José do Rio Preto",
    estado: "SP",
    codigo: "RP01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "São José do Rio Preto - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Jose Carlos Vicente Pallu",
      telefone: "(17) 99756-9425",
      email: "josepallu@grupoavp.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "LE01",
    cidade: "São Leopoldo",
    estado: "RS",
    codigo: "LE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "São Leopoldo - RS",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Bruna da Silva Tavares",
      telefone: "(51) 98317-7952",
      email: "bruna.tavares@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "MA01",
    cidade: "São Luis",
    estado: "MA",
    codigo: "MA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "São Luis - MA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ana Raquel Mesquita dos Santos",
      telefone: "(99) 99125-4214",
      email: "ana.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Anderson Cristiano",
      telefone: "(99) 98401-7804",
      email: "andersonsousa@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Denise"
  },
  {
    id: "SO01",
    cidade: "São Mateus",
    estado: "ES",
    codigo: "SO01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "São Mateus - ES",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Carla Soares Souza",
      telefone: "(27) 99911-2742",
      email: "carla.leonarde@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "SM01",
    cidade: "Senhor do Bonfim",
    estado: "BA",
    codigo: "SM01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Senhor do Bonfim - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Daynara Barbosa dos Santos",
      telefone: "(91) 99208-6743",
      email: "daynara.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "SR01",
    cidade: "Serra Talhada",
    estado: "PE",
    codigo: "SR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Serra Talhada - PE",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Wesley Mateus Alves de Souza",
      telefone: "(87) 99637-7036",
      email: "wesley.alves@grupoavp.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(81) 98874-8687",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "SH01",
    cidade: "Serrinha",
    estado: "BA",
    codigo: "SH01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Serrinha - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Marli Santos da Anunciação",
      telefone: "(75) 99802-4150",
      email: "marli.santos@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "EE01",
    cidade: "Sete Lagoas",
    estado: "MG",
    codigo: "EE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Sete Lagoas - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Rômulo Oliveira Alves",
      telefone: "(99) 98815-7180",
      email: "romulo.alves@unigrande.com.br"
    },
    gerente: {
      nome: "Guillermo Higino",
      telefone: "(83) 98802-3725",
      email: "Guillermo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "SB01",
    cidade: "Sobral",
    estado: "CE",
    codigo: "SB01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Sobral - CE",
    universidade: "UNIP",
    coordenador: {
      nome: "Flavia Elane dos Santos Freitas",
      telefone: "(99) 98434-3994",
      email: "flavia.freitas@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Flaviane (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "SU01",
    cidade: "Surubim",
    estado: "PE",
    codigo: "SU01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Surubim - PE",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "João Victor Bernardo de Oliveira Ferreira",
      telefone: "(87) 98139-5819",
      email: "joao.ferreira@unigrande.com.br"
    },
    gerente: {
      nome: "Izabel Medeiros",
      telefone: "(85) 98140-3637",
      email: "izabel@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "DF05",
    cidade: "Taguatinga",
    estado: "DF",
    codigo: "DF05",
    contrato: "Fixo",
    endereco: "Taguatinga - DF",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Rayanne Bastos Koch",
      telefone: "(61) 98611-6792",
      email: "rayanne@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Júlio",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "TL01",
    cidade: "Tailândia",
    estado: "PA",
    codigo: "TL01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Tailândia - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Keven Alexssandro Brito dos Santos",
      telefone: "(91) 99151-1752",
      email: "keven@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Mateus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "TS01",
    cidade: "Tangará da Serra",
    estado: "MT",
    codigo: "TS01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tangará da Serra - MT",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Thais Pereira Matos",
      telefone: "(65) 98416-7701",
      email: "thais.matos@unigrande.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "TA01",
    cidade: "Tauá",
    estado: "CE",
    codigo: "TA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tauá - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Francisco Lauberio Cavalcante",
      telefone: "(88) 99652-6999",
      email: "lauberio@grupoavp.com.br"
    },
    gerente: {
      nome: "Alex Peixoto",
      telefone: "(88) 99865-2309",
      email: "alex@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "TB01",
    cidade: "Taubaté",
    estado: "SP",
    codigo: "TB01",
    contrato: "Aluguel Mínimo (04 Salas)",
    endereco: "Taubaté - SP",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Camila Aparecida de Almeida",
      telefone: "(12) 99798-2021",
      email: "camila.almeida@grupoavp.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Denise"
  },
  {
    id: "TF01",
    cidade: "Tefé",
    estado: "AM",
    codigo: "TF01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tefé - AM",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ralberlany Brasil Rodrigues",
      telefone: "(92) 99490-1412",
      email: "ralberlany.rodrigues@unigrande.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "FR01",
    cidade: "Teixeira de Freitas",
    estado: "BA",
    codigo: "FR01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Teixeira de Freitas - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Claudiane Carvalho",
      telefone: "(73) 99996-1267",
      email: "claudiane.morais@unigrande.com.br"
    },
    gerente: {
      nome: "Elias Serafim",
      telefone: "(87) 98110-3406",
      email: "elias@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Denise"
  },
  {
    id: "TN01",
    cidade: "Teófilo Otoni",
    estado: "MG",
    codigo: "TN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Teófilo Otoni - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Luana Estéfani Neves Ferreira",
      telefone: "(27) 99941-7673",
      email: "luana.ferreira@unigrande.com.br"
    },
    gerente: {
      nome: "Euclides Lima",
      telefone: "(85) 98166-3590",
      email: "euclides@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Samuel"
  },
  {
    id: "PI01",
    cidade: "Teresina",
    estado: "PI",
    codigo: "PI01",
    contrato: "Fixo",
    endereco: "Teresina - PI",
    universidade: "UNIP/UNIGRANDE/UNIFAPI/IEST",
    coordenador: {
      nome: "Jerry Soares Alves",
      telefone: "(86) 98814-5782",
      email: "jerry.alves@grupoavp.com.br"
    },
    gerente: {
      nome: "Ana Paula",
      telefone: "(85) 98166-3590",
      email: "anapaula@grupoavp.com.br"
    },
    responsavelRH: "Thabyta (AVP) / Cintya (UNIGRANDE)",
    responsavelCalendario: "Janayna Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "TI02",
    cidade: "Tianguá",
    estado: "CE",
    codigo: "TI02",
    contrato: "Fixo",
    endereco: "Tianguá - CE",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Greicy Kelly Pinto Fontenele",
      telefone: "(88) 99216-4755",
      email: "greicy.fontenele@grupoavp.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  },
  {
    id: "TM01",
    cidade: "Tomé-Açu",
    estado: "PA",
    codigo: "TM01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Tomé-Açu - PA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Andressa dos Santos Pinheiro",
      telefone: "(91) 98125-4326",
      email: "andresa.pinheiro@unigrande.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "TE01",
    cidade: "Três Lagoas",
    estado: "MS",
    codigo: "TE01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Três Lagoas - MS",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Marcelo Pereira Firmino",
      telefone: "(67) 99140-2325",
      email: "marcelo.fermino@unigrande.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "TU02",
    cidade: "Tucuruí",
    estado: "PA",
    codigo: "TU02",
    contrato: "Aluguel Mínimo (06 Salas)",
    endereco: "Tucuruí - PA",
    universidade: "UNIPLAN/UNIGRANDE",
    coordenador: {
      nome: "Andressa dos Anjos Torres",
      telefone: "(94) 98150-5512",
      email: "andressa@grupoavp.com.br"
    },
    gerente: {
      nome: "Nayandra Costa",
      telefone: "(91) 98362-0178",
      email: "nayandra@grupoavp.com.br"
    },
    responsavelRH: "Erickson (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Nívea Rocha",
    responsavelCAP: "Samuel"
  },
  {
    id: "UA01",
    cidade: "Ubá",
    estado: "MG",
    codigo: "UA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Ubá - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Bruno Moura de Azevedo",
      telefone: "(32) 98485-1782",
      email: "bruno.azevedo@unigrande.com.br"
    },
    gerente: {
      nome: "Guaraciaba Sarmento",
      telefone: "(91) 99233-5427",
      email: "Guaraciaba@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "UB01",
    cidade: "Uberaba",
    estado: "MG",
    codigo: "UB01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Uberaba - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Renato Eduardo Rodrigues de Abreu",
      telefone: "(34) 98442-7266",
      email: "renato.abreu@unigrande.com.br"
    },
    gerente: {
      nome: "Marcelo Viola",
      telefone: "(14) 99903-2609",
      email: "marcelo@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "UN01",
    cidade: "Unaí",
    estado: "MG",
    codigo: "UN01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Unaí - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Ana Vitória Campos",
      telefone: "(38) 99857-1488",
      email: "ana.campos@unigrande.com.br"
    },
    gerente: {
      nome: "André Medeiros",
      telefone: "(61) 98411-3707",
      email: "andre@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "VA01",
    cidade: "Valença",
    estado: "BA",
    codigo: "VA01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Valença - BA",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Gessianne Lima de Andrade",
      telefone: "(71) 99287-8769",
      email: "gessiane.andrade@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Vinícius Souza",
    responsavelCAP: "Iago"
  },
  {
    id: "VG01",
    cidade: "Varginha",
    estado: "MG",
    codigo: "VG01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Varginha - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Taíne Maria Pereira",
      telefone: "(35) 99143-3052",
      email: "taine.pereira@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "VO01",
    cidade: "Viçosa",
    estado: "MG",
    codigo: "VO01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Viçosa - MG",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Eryca Lyane Lopes Mota",
      telefone: "(33) 99983-4493",
      email: "eryca.mota@unigrande.com.br"
    },
    gerente: {
      nome: "Kleslani Lima",
      telefone: "(79) 98854-7102",
      email: "klesilani@grupoavp.com.br"
    },
    responsavelRH: "",
    responsavelCalendario: "",
    responsavelCAP: ""
  },
  {
    id: "VV01",
    cidade: "Vila Velha",
    estado: "ES",
    codigo: "VV01",
    contrato: "Aluguel Mínimo (01 Sala)",
    endereco: "Vila Velha - ES",
    universidade: "UNIGRANDE",
    coordenador: {
      nome: "Laisa Lecco Rampinelli",
      telefone: "(27) 98133-0582",
      email: "laisa.rampinelli@unigrande.com.br"
    },
    gerente: {
      nome: "Erlicía Flores",
      telefone: "(12) 99651-6142",
      email: "ercilia@grupoavp.com.br"
    },
    responsavelRH: "Cintya",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Samuel"
  },
  {
    id: "VH01",
    cidade: "Vilhena",
    estado: "RO",
    codigo: "VH01",
    contrato: "Aluguel Mínimo (03 Salas)",
    endereco: "Vilhena - RO",
    universidade: "UNIPLAN",
    coordenador: {
      nome: "Rayane Tallyta Tertuliano Silva",
      telefone: "(69) 98421-4099",
      email: "rayane.silva@grupoavp.com.br"
    },
    gerente: {
      nome: "Rebeca Lima",
      telefone: "(92) 98193-2229",
      email: "rebeca@grupoavp.com.br"
    },
    responsavelRH: "Júlio (AVP) / Matheus (UNIGRANDE)",
    responsavelCalendario: "Anna Maryelle",
    responsavelCAP: "Denise"
  }
];
