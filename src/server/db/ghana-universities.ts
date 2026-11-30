export type GhanaCampusSeed = {
  name: string;
  slug: string;
  town: string;
  region: string;
  isMain?: boolean;
};

export type GhanaUniversitySeed = {
  name: string;
  shortName: string;
  slug: string;
  ownership: "public" | "technical" | "private" | "professional" | "regional";
  region: string;
  website?: string;
  campuses: GhanaCampusSeed[];
};

/**
 * Accredited Ghana tertiary institutions with known campus locations.
 * Source: GTEC / public university pages / Wikipedia list (2024–2026).
 */
export const GHANA_UNIVERSITIES: GhanaUniversitySeed[] = [
  {
    name: "University of Ghana",
    shortName: "UG",
    slug: "university-of-ghana",
    ownership: "public",
    region: "Greater Accra",
    website: "https://www.ug.edu.gh",
    campuses: [
      { name: "Legon Campus", slug: "legon", town: "Legon", region: "Greater Accra", isMain: true },
      { name: "Korle Bu Campus", slug: "korle-bu", town: "Korle Bu", region: "Greater Accra" },
      { name: "Accra City Campus", slug: "accra-city", town: "Accra", region: "Greater Accra" },
      { name: "Noguchi Memorial Institute", slug: "noguchi", town: "Legon", region: "Greater Accra" },
    ],
  },
  {
    name: "Kwame Nkrumah University of Science and Technology",
    shortName: "KNUST",
    slug: "knust",
    ownership: "public",
    region: "Ashanti",
    website: "https://www.knust.edu.gh",
    campuses: [
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti", isMain: true },
      { name: "Obuasi Campus", slug: "obuasi", town: "Obuasi", region: "Ashanti" },
    ],
  },
  {
    name: "University of Cape Coast",
    shortName: "UCC",
    slug: "university-of-cape-coast",
    ownership: "public",
    region: "Central",
    website: "https://www.ucc.edu.gh",
    campuses: [
      { name: "Cape Coast Campus", slug: "cape-coast", town: "Cape Coast", region: "Central", isMain: true },
    ],
  },
  {
    name: "University of Education, Winneba",
    shortName: "UEW",
    slug: "university-of-education-winneba",
    ownership: "public",
    region: "Central",
    website: "https://www.uew.edu.gh",
    campuses: [
      { name: "Winneba Campus", slug: "winneba", town: "Winneba", region: "Central", isMain: true },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
      { name: "Mampong Campus", slug: "mampong", town: "Mampong", region: "Ashanti" },
      { name: "Ajumako Campus", slug: "ajumako", town: "Ajumako", region: "Central" },
    ],
  },
  {
    name: "University for Development Studies",
    shortName: "UDS",
    slug: "university-for-development-studies",
    ownership: "public",
    region: "Northern",
    website: "https://www.uds.edu.gh",
    campuses: [
      { name: "Tamale Campus", slug: "tamale", town: "Tamale", region: "Northern", isMain: true },
      { name: "Nyankpala Campus", slug: "nyankpala", town: "Nyankpala", region: "Northern" },
      { name: "Wa Campus", slug: "wa", town: "Wa", region: "Upper West" },
      { name: "Navrongo Campus", slug: "navrongo", town: "Navrongo", region: "Upper East" },
    ],
  },
  {
    name: "University of Professional Studies, Accra",
    shortName: "UPSA",
    slug: "upsa",
    ownership: "public",
    region: "Greater Accra",
    website: "https://www.upsa.edu.gh",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "University of Mines and Technology",
    shortName: "UMaT",
    slug: "umat",
    ownership: "public",
    region: "Western",
    website: "https://www.umat.edu.gh",
    campuses: [
      { name: "Tarkwa Campus", slug: "tarkwa", town: "Tarkwa", region: "Western", isMain: true },
    ],
  },
  {
    name: "University of Health and Allied Sciences",
    shortName: "UHAS",
    slug: "uhas",
    ownership: "public",
    region: "Volta",
    website: "https://www.uhas.edu.gh",
    campuses: [
      { name: "Ho Campus", slug: "ho", town: "Ho", region: "Volta", isMain: true },
      { name: "Hohoe Campus", slug: "hohoe", town: "Hohoe", region: "Volta" },
    ],
  },
  {
    name: "University of Energy and Natural Resources",
    shortName: "UENR",
    slug: "uenr",
    ownership: "public",
    region: "Bono",
    website: "https://www.uenr.edu.gh",
    campuses: [
      { name: "Sunyani Campus", slug: "sunyani", town: "Sunyani", region: "Bono", isMain: true },
      { name: "Nsoatre Campus", slug: "nsoatre", town: "Nsoatre", region: "Bono" },
      { name: "Dormaa Campus", slug: "dormaa", town: "Dormaa Ahenkro", region: "Bono" },
    ],
  },
  {
    name: "University of Environment and Sustainable Development",
    shortName: "UESD",
    slug: "uesd",
    ownership: "public",
    region: "Eastern",
    website: "https://www.uesd.edu.gh",
    campuses: [
      { name: "Somanya Campus", slug: "somanya", town: "Somanya", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development",
    shortName: "AAMUSTED",
    slug: "aamusted",
    ownership: "public",
    region: "Ashanti",
    website: "https://www.aamusted.edu.gh",
    campuses: [
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti", isMain: true },
      { name: "Mampong Campus", slug: "mampong", town: "Mampong", region: "Ashanti" },
    ],
  },
  {
    name: "C.K. Tedam University of Technology and Applied Sciences",
    shortName: "CKT-UTAS",
    slug: "ckt-utas",
    ownership: "public",
    region: "Upper East",
    website: "https://www.cktutas.edu.gh",
    campuses: [
      { name: "Navrongo Campus", slug: "navrongo", town: "Navrongo", region: "Upper East", isMain: true },
    ],
  },
  {
    name: "Simon Diedong Dombo University of Business and Integrated Development Studies",
    shortName: "SDD-UBIDS",
    slug: "sdd-ubids",
    ownership: "public",
    region: "Upper West",
    website: "https://www.ubids.edu.gh",
    campuses: [
      { name: "Wa Campus", slug: "wa", town: "Wa", region: "Upper West", isMain: true },
    ],
  },
  {
    name: "Ghana Institute of Management and Public Administration",
    shortName: "GIMPA",
    slug: "gimpa",
    ownership: "public",
    region: "Greater Accra",
    website: "https://www.gimpa.edu.gh",
    campuses: [
      { name: "Greenhill Campus", slug: "greenhill", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Tema Campus", slug: "tema", town: "Tema", region: "Greater Accra" },
      { name: "Takoradi Campus", slug: "takoradi", town: "Takoradi", region: "Western" },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "Ghana Communication Technology University",
    shortName: "GCTU",
    slug: "gctu",
    ownership: "public",
    region: "Greater Accra",
    website: "https://www.gctu.edu.gh",
    campuses: [
      { name: "Tesano Campus", slug: "tesano", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Accra Technical University",
    shortName: "ATU",
    slug: "accra-technical-university",
    ownership: "technical",
    region: "Greater Accra",
    website: "https://www.atu.edu.gh",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Kumasi Technical University",
    shortName: "KsTU",
    slug: "kumasi-technical-university",
    ownership: "technical",
    region: "Ashanti",
    website: "https://www.kstu.edu.gh",
    campuses: [
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti", isMain: true },
    ],
  },
  {
    name: "Cape Coast Technical University",
    shortName: "CCTU",
    slug: "cape-coast-technical-university",
    ownership: "technical",
    region: "Central",
    website: "https://www.cctu.edu.gh",
    campuses: [
      { name: "Cape Coast Campus", slug: "cape-coast", town: "Cape Coast", region: "Central", isMain: true },
    ],
  },
  {
    name: "Takoradi Technical University",
    shortName: "TTU",
    slug: "takoradi-technical-university",
    ownership: "technical",
    region: "Western",
    website: "https://www.ttu.edu.gh",
    campuses: [
      { name: "Takoradi Campus", slug: "takoradi", town: "Takoradi", region: "Western", isMain: true },
    ],
  },
  {
    name: "Ho Technical University",
    shortName: "HTU",
    slug: "ho-technical-university",
    ownership: "technical",
    region: "Volta",
    website: "https://www.htu.edu.gh",
    campuses: [
      { name: "Ho Campus", slug: "ho", town: "Ho", region: "Volta", isMain: true },
    ],
  },
  {
    name: "Koforidua Technical University",
    shortName: "KTU",
    slug: "koforidua-technical-university",
    ownership: "technical",
    region: "Eastern",
    website: "https://www.ktu.edu.gh",
    campuses: [
      { name: "Koforidua Campus", slug: "koforidua", town: "Koforidua", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Sunyani Technical University",
    shortName: "STU",
    slug: "sunyani-technical-university",
    ownership: "technical",
    region: "Bono",
    website: "https://www.stu.edu.gh",
    campuses: [
      { name: "Sunyani Campus", slug: "sunyani", town: "Sunyani", region: "Bono", isMain: true },
    ],
  },
  {
    name: "Tamale Technical University",
    shortName: "TaTU",
    slug: "tamale-technical-university",
    ownership: "technical",
    region: "Northern",
    website: "https://www.tatu.edu.gh",
    campuses: [
      { name: "Tamale Campus", slug: "tamale", town: "Tamale", region: "Northern", isMain: true },
    ],
  },
  {
    name: "Bolgatanga Technical University",
    shortName: "BolTU",
    slug: "bolgatanga-technical-university",
    ownership: "technical",
    region: "Upper East",
    website: "https://www.bolgatu.edu.gh",
    campuses: [
      { name: "Bolgatanga Campus", slug: "bolgatanga", town: "Bolgatanga", region: "Upper East", isMain: true },
    ],
  },
  {
    name: "Wa Technical University",
    shortName: "WaTU",
    slug: "wa-technical-university",
    ownership: "technical",
    region: "Upper West",
    campuses: [
      { name: "Wa Campus", slug: "wa", town: "Wa", region: "Upper West", isMain: true },
    ],
  },
  {
    name: "Regional Maritime University",
    shortName: "RMU",
    slug: "regional-maritime-university",
    ownership: "regional",
    region: "Greater Accra",
    website: "https://www.rmu.edu.gh",
    campuses: [
      { name: "Nungua Campus", slug: "nungua", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Ashesi University",
    shortName: "Ashesi",
    slug: "ashesi-university",
    ownership: "private",
    region: "Eastern",
    website: "https://www.ashesi.edu.gh",
    campuses: [
      { name: "Berekuso Campus", slug: "berekuso", town: "Berekuso", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Central University",
    shortName: "Central",
    slug: "central-university",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.central.edu.gh",
    campuses: [
      { name: "Miotso Campus", slug: "miotso", town: "Miotso", region: "Greater Accra", isMain: true },
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra" },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
      { name: "Cape Coast Campus", slug: "cape-coast", town: "Cape Coast", region: "Central" },
    ],
  },
  {
    name: "Valley View University",
    shortName: "VVU",
    slug: "valley-view-university",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.vvu.edu.gh",
    campuses: [
      { name: "Oyibi Campus", slug: "oyibi", town: "Oyibi", region: "Greater Accra", isMain: true },
      { name: "Techiman Campus", slug: "techiman", town: "Techiman", region: "Bono East" },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "Pentecost University",
    shortName: "PentVars",
    slug: "pentecost-university",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.pentvars.edu.gh",
    campuses: [
      { name: "Sowutuom Campus", slug: "sowutuom", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Methodist University Ghana",
    shortName: "MUG",
    slug: "methodist-university-ghana",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.mug.edu.gh",
    campuses: [
      { name: "Dansoman Campus", slug: "dansoman", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Tema Campus", slug: "tema", town: "Tema", region: "Greater Accra" },
      { name: "Wenchi Campus", slug: "wenchi", town: "Wenchi", region: "Bono" },
    ],
  },
  {
    name: "Presbyterian University, Ghana",
    shortName: "PUG",
    slug: "presbyterian-university-ghana",
    ownership: "private",
    region: "Eastern",
    website: "https://www.presbyuniversity.edu.gh",
    campuses: [
      { name: "Abetifi Campus", slug: "abetifi", town: "Abetifi-Kwahu", region: "Eastern", isMain: true },
      { name: "Akropong Campus", slug: "akropong", town: "Akropong-Akuapem", region: "Eastern" },
      { name: "Agogo Campus", slug: "agogo", town: "Agogo", region: "Ashanti" },
      { name: "Tema Campus", slug: "tema", town: "Tema", region: "Greater Accra" },
    ],
  },
  {
    name: "Catholic University of Ghana",
    shortName: "CUG",
    slug: "catholic-university-of-ghana",
    ownership: "private",
    region: "Bono",
    website: "https://www.cug.edu.gh",
    campuses: [
      { name: "Fiapre Campus", slug: "fiapre", town: "Fiapre", region: "Bono", isMain: true },
    ],
  },
  {
    name: "All Nations University",
    shortName: "ANU",
    slug: "all-nations-university",
    ownership: "private",
    region: "Eastern",
    website: "https://www.anu.edu.gh",
    campuses: [
      { name: "Koforidua Campus", slug: "koforidua", town: "Koforidua", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Academic City University",
    shortName: "ACity",
    slug: "academic-city-university",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.acity.edu.gh",
    campuses: [
      { name: "Haatso Campus", slug: "haatso", town: "Haatso", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "KAAF University",
    shortName: "KAAF",
    slug: "kaaf-university",
    ownership: "private",
    region: "Central",
    website: "https://www.kaafuni.edu.gh",
    campuses: [
      { name: "Gomoa Fetteh Campus", slug: "gomoa-fetteh", town: "Gomoa Fetteh", region: "Central", isMain: true },
    ],
  },
  {
    name: "Ensign Global University",
    shortName: "Ensign",
    slug: "ensign-global-university",
    ownership: "private",
    region: "Eastern",
    website: "https://www.ensign.edu.gh",
    campuses: [
      { name: "Kpong Campus", slug: "kpong", town: "Kpong", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Heritage Christian University",
    shortName: "HCU",
    slug: "heritage-christian-university",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Amasaman Campus", slug: "amasaman", town: "Amasaman", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Lancaster University Ghana",
    shortName: "LUG",
    slug: "lancaster-university-ghana",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.lancaster.edu.gh",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Wisconsin International University College",
    shortName: "WIUC",
    slug: "wisconsin-international-university-college",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.wiuc-ghana.edu.gh",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "Regent University College of Science and Technology",
    shortName: "Regent",
    slug: "regent-university-college",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.regent.edu.gh",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Garden City University College",
    shortName: "GCUC",
    slug: "garden-city-university-college",
    ownership: "private",
    region: "Ashanti",
    website: "https://www.gcuc.edu.gh",
    campuses: [
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti", isMain: true },
    ],
  },
  {
    name: "Christian Service University",
    shortName: "CSU",
    slug: "christian-service-university",
    ownership: "private",
    region: "Ashanti",
    website: "https://www.csuc.edu.gh",
    campuses: [
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti", isMain: true },
    ],
  },
  {
    name: "Islamic University College, Ghana",
    shortName: "IUCG",
    slug: "islamic-university-college-ghana",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "East Legon Campus", slug: "east-legon", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Accra Institute of Technology",
    shortName: "AIT",
    slug: "accra-institute-of-technology",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.ait.edu.gh",
    campuses: [
      { name: "Cantonments Campus", slug: "cantonments", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Data Link Institute of Business and Technology",
    shortName: "DLIBT",
    slug: "data-link-institute",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Tema Campus", slug: "tema", town: "Tema", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "University College of Management Studies",
    shortName: "UCOMS",
    slug: "university-college-of-management-studies",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "Zenith University College",
    shortName: "ZUC",
    slug: "zenith-university-college",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "La Campus", slug: "la", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "BlueCrest University College",
    shortName: "BCUC",
    slug: "bluecrest-university-college",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Accra Campus", slug: "accra", town: "Accra", region: "Greater Accra", isMain: true },
      { name: "Kumasi Campus", slug: "kumasi", town: "Kumasi", region: "Ashanti" },
    ],
  },
  {
    name: "African University College of Communications",
    shortName: "AUCC",
    slug: "african-university-college-of-communications",
    ownership: "private",
    region: "Greater Accra",
    website: "https://www.aucc.edu.gh",
    campuses: [
      { name: "Adabraka Campus", slug: "adabraka", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Knutsford University College",
    shortName: "Knutsford",
    slug: "knutsford-university-college",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "East Legon Campus", slug: "east-legon", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "Ghana Baptist University College",
    shortName: "GBUC",
    slug: "ghana-baptist-university-college",
    ownership: "private",
    region: "Ashanti",
    campuses: [
      { name: "Abuakwa Campus", slug: "abuakwa", town: "Kumasi", region: "Ashanti", isMain: true },
    ],
  },
  {
    name: "Evangelical Presbyterian University College",
    shortName: "EPUC",
    slug: "evangelical-presbyterian-university-college",
    ownership: "private",
    region: "Volta",
    campuses: [
      { name: "Ho Campus", slug: "ho", town: "Ho", region: "Volta", isMain: true },
    ],
  },
  {
    name: "Spiritan University College",
    shortName: "Spiritan",
    slug: "spiritan-university-college",
    ownership: "private",
    region: "Ashanti",
    campuses: [
      { name: "Ejisu Campus", slug: "ejisu", town: "Ejisu", region: "Ashanti", isMain: true },
    ],
  },
  {
    name: "Mountcrest University College",
    shortName: "MCUC",
    slug: "mountcrest-university-college",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Kanda Campus", slug: "kanda", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
  {
    name: "University College of Agriculture and Environmental Studies",
    shortName: "UCAES",
    slug: "ucaes",
    ownership: "private",
    region: "Eastern",
    campuses: [
      { name: "Bunso Campus", slug: "bunso", town: "Bunso", region: "Eastern", isMain: true },
    ],
  },
  {
    name: "Family Health Medical School",
    shortName: "FHMS",
    slug: "family-health-medical-school",
    ownership: "private",
    region: "Greater Accra",
    campuses: [
      { name: "Teshie Campus", slug: "teshie", town: "Accra", region: "Greater Accra", isMain: true },
    ],
  },
];
