/* ==========================================================================
   HKDSE ICT Official Curriculum Structure (S4–S6 C&A Guide)
   ========================================================================== */

window.ICT_CURRICULUM = {
  meta: {
    title: "How to ICT",
    subtitle: "HKDSE Senior Secondary Curriculum Study & Review Portal",
    totalHours: 250,
    compulsoryHours: 144,
    electiveHours: 76,
    sbaHours: 30,
    driveFolderId: "1bJO6FLNl62MOw76XwJxq2ERhLge1Hafq",
    driveFolderUrl: "https://drive.google.com/drive/folders/1bJO6FLNl62MOw76XwJxq2ERhLge1Hafq"
  },
  modules: [
    {
      id: "comp-a",
      part: "compulsory",
      num: "01",
      code: "A",
      title: "A. Information Processing",
      titleZh: "數據處理",
      shortSummary: "Data representation, spreadsheet, data manipulation",
      hours: 37,
      paper: "Paper 1 (55%)",
      description: "Understand information systems, data vs. information, data control (validation & verification), binary/hex/Two's complement & multimedia representation, and data analysis using spreadsheets & single-table databases.",
      topics: [
        {
          code: "A.a",
          name: "Introduction to Information Processing",
          nameZh: "資訊處理解說",
          hours: 3,
          outcomes: [
            "Components of an information system: purposes, data, processes, technologies, personnel",
            "Seven information processes: collection, organisation, analysis, storage, processing, transmission, presentation",
            "Data vs. Information & data types (text, number, image, audio, video); Information Age & information literacy"
          ]
        },
        {
          code: "A.b",
          name: "Data Organisation and Data Control",
          nameZh: "數據組織及數據控制",
          hours: 4,
          outcomes: [
            "Data hierarchy: bits, bytes/characters, fields, records, files, databases",
            "Sequential access vs. Direct (random) file access: storage media, pros & cons",
            "Data control: Validation checks (range, type, length, format, check digit), Verification (double entry), Parity check"
          ]
        },
        {
          code: "A.c",
          name: "Data Representation",
          nameZh: "數據表示",
          hours: 10,
          outcomes: [
            "Analog vs. Digital data (ADC / DAC conversions) & bit pattern combinations (2^n)",
            "Denary, Binary & Hexadecimal conversions; Signed integers using Two's Complement (up to 2 bytes) & overflow analysis",
            "Character encoding: ASCII, Big-5, GB, Unicode; Multimedia digitisation & file formats (BMP, PNG, JPG, WAV, MP3, AVI, MP4)"
          ]
        },
        {
          code: "A.d",
          name: "Data Manipulation and Analysis",
          nameZh: "數據操作及分析",
          hours: 20,
          outcomes: [
            "Spreadsheet cell references (relative/absolute), mathematical/logical/lookup functions (IF, VLOOKUP, COUNTIF, SUMIF)",
            "Filtering, multi-criteria sorting, Pivot Tables, Pivot Charts, and 'What-if' scenario analysis",
            "Single-table DBMS forms, data extraction queries, simple SQL tracing, and formatted reports"
          ]
        }
      ]
    },
    {
      id: "comp-b",
      part: "compulsory",
      num: "02",
      code: "B",
      title: "B. Computer System Fundamentals",
      titleZh: "電腦系統基礎",
      shortSummary: "CPU, hardware, system software",
      hours: 20,
      paper: "Paper 1 (55%)",
      description: "Explore how CPU, registers, buses, primary memory (RAM/ROM/cache), secondary storage, and peripheral I/O devices work together alongside operating systems, utility programs, and processing modes.",
      topics: [
        {
          code: "B.a",
          name: "Basic Machine Organisation",
          nameZh: "基本機器組織",
          hours: 14,
          outcomes: [
            "CPU (ALU, CU, Registers: PC, MAR, MDR, IR, ACC) & GPU roles; clock frequency & time units (ms, µs, ns, ps)",
            "Fetch-Decode-Execute machine cycle across Address Bus, Data Bus, and Control Bus",
            "RAM, ROM & Cache characteristics, word length, address bus width vs. addressable memory; Binary prefixes (1 KB = 1024 B) vs. SI",
            "Input/Output peripherals & Secondary storage (Magnetic, Optical, Flash/SSD, Network storage)"
          ]
        },
        {
          code: "B.b",
          name: "System Software",
          nameZh: "系統軟件",
          hours: 6,
          outcomes: [
            "Relationship among Hardware, System Software (OS, Utilities, Drivers), Application Software, and Users",
            "Core Operating System functions & platform comparisons (Desktop, Server, Mobile, Embedded OS)",
            "Modes of operation: Batch, Real-time, Parallel, Distributed processing, and Virtualisation"
          ]
        }
      ]
    },
    {
      id: "comp-c",
      part: "compulsory",
      num: "03",
      code: "C",
      title: "C. Internet and its Applications",
      titleZh: "互聯網及其應用",
      shortSummary: "Network basics, security, web authoring",
      hours: 31,
      paper: "Paper 1 (55%)",
      description: "Master LAN/WAN networking hardware, TCP/IP, IPv4/IPv6, DNS, HTTP/HTTPS, streaming & cloud/IoT services, elementary HTML authoring, and cybersecurity (malware, firewall, PKI asymmetric encryption & digital signatures).",
      topics: [
        {
          code: "C.a",
          name: "Networking and Internet Basics",
          nameZh: "建網及互聯網基本知識",
          hours: 9,
          outcomes: [
            "LAN vs. WAN, network services, transmission media (UTP, Fibre optic, Wi-Fi/Microwave, Satellite)",
            "NIC, Switch, Router, Modem; Wireless standards (802.11), bandwidth, interference & roaming",
            "TCP/IP packet transmission, IPv4 vs. IPv6, URL structure, DNS resolution, HTTP vs. HTTPS"
          ]
        },
        {
          code: "C.b",
          name: "Internet Services and Applications",
          nameZh: "互聯網服務及應用",
          hours: 5,
          outcomes: [
            "Search engine strategies & source credibility evaluation; Web multimedia formats & streaming technology",
            "FTP, remote logon, email, collaborative platforms, Smart City applications with IoT & Cloud services"
          ]
        },
        {
          code: "C.c",
          name: "Elementary Web Authoring",
          nameZh: "初階網頁製作",
          hours: 3,
          outcomes: [
            "Basic HTML constructs for cross-platform publishing",
            "Information architecture: navigation clarity, links, tables, multimedia, typography & accessibility"
          ]
        },
        {
          code: "C.d",
          name: "Threats and Security on the Internet",
          nameZh: "互聯網上的威脅及保安",
          hours: 14,
          outcomes: [
            "Malware (Virus, Worm, Trojan, Spyware, Ransomware), Phishing, DoS attacks & interception",
            "Security controls: Firewall, WPA, VPN, Anti-virus, Authentication vs. Authorisation, 2FA tokens",
            "Symmetric vs. Asymmetric (Public/Private Key) Encryption, PKI, Digital Certificates, Digital Signatures & SSL/TLS"
          ]
        }
      ]
    },
    {
      id: "comp-d",
      part: "compulsory",
      num: "04",
      code: "D",
      title: "D. Computational Thinking & Programming",
      titleZh: "計算思維與編程",
      shortSummary: "Algorithms, Python/C++, testing",
      hours: 48,
      paper: "Paper 1 (55%)",
      description: "Decompose problems, design algorithms with pseudocode and flowcharts, trace 1D arrays and loops with trace tables, write Python / C++ programs, and test boundary cases & debug syntax/run-time/logic errors.",
      topics: [
        {
          code: "D.a",
          name: "Problem-Formulation and Analysis",
          nameZh: "問題建構及分析",
          hours: 5,
          outcomes: [
            "Define problem scope, required inputs, processes, and expected outputs (IPO)",
            "Problem decomposition into manageable sub-problems and pattern recognition across similar tasks"
          ]
        },
        {
          code: "D.b",
          name: "Algorithm Design",
          nameZh: "算法設計",
          hours: 12,
          outcomes: [
            "Represent algorithms via Flowcharts and Pseudocode; perform dry runs & construct Trace Tables",
            "Data types (Integer, Real, Character, Boolean), Strings, 1D Arrays, and Boolean logic (AND, OR, NOT)",
            "Control structures (Sequence, Selection, Iteration), Modularity, and locating/fixing logic errors"
          ]
        },
        {
          code: "D.c",
          name: "Program Development",
          nameZh: "程式編寫",
          hours: 20,
          outcomes: [
            "Variables, constants, 1D lists/arrays, arithmetic/relational/modulus operators in Python / C++",
            "Standard algorithms: min/max/average, linear search, counting criteria matches, string extraction, order checking"
          ]
        },
        {
          code: "D.d",
          name: "Program Testing and Debugging",
          nameZh: "程式測試及除錯",
          hours: 11,
          outcomes: [
            "Design test data sets (Normal, Extreme/Boundary, Invalid cases)",
            "Distinguish & fix Syntax errors, Run-time errors, and Logic errors; compare algorithm efficiency"
          ]
        }
      ]
    },
    {
      id: "comp-e",
      part: "compulsory",
      num: "05",
      code: "E",
      title: "E. Social Implications",
      titleZh: "社會影響",
      shortSummary: "Tech innovation, health & ethical issues, intellectual property",
      hours: 8,
      paper: "Paper 1 (55%)",
      description: "Examine emerging technologies (AI, Data Science, 3D Printing, AR/VR), ergonomics & RSI prevention, digital divide & accessibility equity, software licensing schemes, and copyright law in Hong Kong.",
      topics: [
        {
          code: "E.a",
          name: "Technological Innovations",
          nameZh: "科技創新",
          hours: 3,
          outcomes: [
            "Applications & societal impact of Artificial Intelligence (AI), pattern recognition & Data Science",
            "3D Printing technologies, Augmented Reality (AR), and Virtual Reality (VR) in daily life & industry"
          ]
        },
        {
          code: "E.b",
          name: "Health and Ethical Issues",
          nameZh: "健康及道德議題",
          hours: 3,
          outcomes: [
            "ICT health hazards (RSI, eye strain, posture) and ergonomic workstation & UI design practices",
            "Equity of access: narrowing the Digital Divide, gender equity, and assistive technologies for disabilities",
            "Freedom of information vs. ethical responsibilities, netiquette, and data privacy"
          ]
        },
        {
          code: "E.c",
          name: "Intellectual Property",
          nameZh: "知識產權",
          hours: 2,
          outcomes: [
            "Copyright concepts and licensing comparisons: Copyrighted commercial software, Shareware, Freeware, Open-Source Software (OSS)",
            "Digital protection measures (Digital Watermarks, Digital Signatures, DRM) & legal consequences of piracy in HK"
          ]
        }
      ],
      conceptCards: [
        {
          title: "E.a AI, AR/VR & 3D Printing Key Clues",
          body: "AI/Data Science excels at pattern recognition (fraud detection, medical imaging) but raises bias & job-displacement concerns. AR overlays digital info onto the real world; VR immerses users in a fully simulated 3D environment."
        },
        {
          title: "E.b Ergonomics & Digital Divide",
          body: "Prevent RSI & eye strain: top of monitor at/slightly below eye level, wrists neutral, regular breaks (20-20-20), high-contrast accessible UI (screen readers, captions). Bridge the Digital Divide via public Wi-Fi, device subsidies & digital literacy training."
        },
        {
          title: "E.c Software Licences (DSE High-Frequency!)",
          body: "• Open Source (OSS): Source code open to inspect/modify/redistribute.\n• Freeware: Free of charge, closed source, copyright retained.\n• Shareware: Free trial period/limited features, pay to unlock.\n• Digital Watermark: Identifies copyright owner to deter piracy."
        }
      ]
    },
    {
      id: "elec-a",
      part: "elective",
      num: "01",
      code: "2A",
      title: "A. Databases",
      titleZh: "數據庫",
      shortSummary: "Relational database concepts, SQL, ER diagrams, 3NF normalization",
      hours: 38,
      paper: "Paper 2A (25%)",
      description: "Design relational schemas with ER diagrams, eliminate redundancy up to 3NF, enforce entity/referential/domain integrity, and master multi-table SQL (Equi-Join, LEFT JOIN, Subqueries, GROUP BY/HAVING, Set Operators & Views).",
      topics: [
        {
          code: "2A.a",
          name: "Relational Databases Concepts",
          nameZh: "關係數據庫概念",
          hours: 6,
          outcomes: [
            "Entities, attributes, domains, indexes, Candidate Key, Primary Key (PK), Foreign Key (FK)",
            "Entity Integrity (PK not null & unique), Referential Integrity (FK matches existing PK or null), Domain Integrity",
            "Transaction management & purpose of ROLLBACK"
          ]
        },
        {
          code: "2A.b",
          name: "SQL (Structured Query Language)",
          nameZh: "結構化查詢語言 (SQL)",
          hours: 18,
          outcomes: [
            "DDL & DML: CREATE/ALTER/DROP TABLE, INSERT, UPDATE, DELETE, CREATE VIEW",
            "SELECT with WHERE, IN, BETWEEN, LIKE (% / _), ORDER BY, aggregate (COUNT, SUM, AVG, MAX, MIN) & string functions",
            "GROUP BY & HAVING; Multi-table Equi-Join, Natural Join, Outer Join (LEFT JOIN), Self-Join, Set Operators & 1-level Subqueries"
          ]
        },
        {
          code: "2A.c",
          name: "Database Design Methodology",
          nameZh: "數據庫設計方法",
          hours: 14,
          outcomes: [
            "Construct ER Diagrams (1:1, 1:M, M:N binary relationships, mandatory | vs. optional O participation) & resolve M:N",
            "Reduce redundancy & update/insert/delete anomalies via Normalisation (1NF → 2NF → 3NF) and justify Denormalisation",
            "Transform ER diagrams into relational tables & manage user access rights for data privacy"
          ]
        }
      ]
    },
    {
      id: "elec-b",
      part: "elective",
      num: "02",
      code: "2B",
      title: "B. Web Application Development",
      titleZh: "網絡應用程式開發",
      shortSummary: "Client-server, CSS/HTML, client & server-side web scripting",
      hours: 38,
      paper: "Paper 2B (25%)",
      description: "Understand client-server architecture, TCP ports, HTTP GET vs. POST, DHCP/DNS/Proxy/Web/DB servers, style responsive pages with HTML & CSS, and build interactive apps combining client-side JavaScript, Cookies, and server-side PHP + SQL.",
      topics: [
        {
          code: "2B.a",
          name: "Network Services and Implementation",
          nameZh: "網絡服務及實踐",
          hours: 14,
          outcomes: [
            "Client-server request/response model, TCP port numbers, and HTTP GET vs. POST methods",
            "Roles of DHCP server, Domain Controller, File server, Proxy server, Web server, Database server & Gateway",
            "Ethernet & Wi-Fi setup, resource sharing, and read/write/execute folder permissions"
          ]
        },
        {
          code: "2B.b",
          name: "Web Programming and Applications",
          nameZh: "網絡編程及應用",
          hours: 24,
          outcomes: [
            "HTML structure & Cascading Style Sheets (CSS selectors: Tag, .Class, #ID specificity & consistent styling)",
            "Client-side vs. Server-side technologies: JavaScript form validation & DOM interactivity vs. PHP database processing",
            "State management with Cookies & sessions; integrating HTML forms + JS + PHP + SQL into full web applications"
          ]
        }
      ]
    }
  ],
  collections: {
    "compulsory": {
      title: "Compulsory Part (必修部分 A–E) — All Interactive Lessons",
      titleZh: "必修部分（單元 A 至 E）全部互動教材",
      kicker: "HKDSE ICT Paper 1 · 144 Hours · 55% Weighting",
      desc: "Browse every interactive HTML lab, simulator, and exam guide across Compulsory Modules A, B, C, D, and E."
    },
    "elective": {
      title: "Elective Part (選修部分 2A & 2B) — All Interactive Lessons",
      titleZh: "選修部分（2A 數據庫 及 2B 網絡應用程式開發）全部互動教材",
      kicker: "HKDSE ICT Paper 2 · 76 Hours · 25% Weighting",
      desc: "Complete interactive labs, visualizers, and past paper walkthroughs for Elective A (Databases) and Elective B (Web Application Development)."
    },
    "resources": {
      title: "Study Resources & SBA Library | 學習資源及校本評核庫",
      titleZh: "全部互動教學工具、PDF 筆記、工作紙及 SBA 原型",
      kicker: "All Study Tools, PDF Worksheets & SBA Prototype",
      desc: "One-stop library of all interactive visualizers, classroom worksheets, PDF study handouts, and the SBA TicketThunder prototype."
    },
    "past-papers": {
      title: "Past Papers Interactive Archive | 歷屆試題互動題解",
      titleZh: "HKDSE / CE / AL 歷屆試題互動拆解及評卷關鍵字分析",
      kicker: "HKDSE 2013–2026 · Interactive Question + Answer + Reasoning",
      desc: "Practice real HKDSE ICT past paper questions interactively with click-to-reveal marking scheme answers, keyword clues, and SQL/algorithm tracers."
    },
    "mock": {
      title: "MOCK Examinations | 模擬試卷互動溫習平台",
      titleZh: "S6 模擬試卷 (Paper 1B, Paper 2A & 2B) 及 160 分全套互動拆解平台",
      kicker: "S6 Mock Sets · Paper 1B & Paper 2 (2A + 2B)",
      desc: "Full-length HKDSE ICT Mock Examination interactive platforms with key-clue highlighting, scoring breakdowns, and model explanations."
    },
    "exam": {
      title: "EXAM Key-Clue & Revision Guides | 應試精讀與解題攻略",
      titleZh: "DSE 應試關鍵字線索 (Key-Clue) 精讀及高頻題型攻略",
      kicker: "Exam Strategy · Key-Clue Guides & Question Explainers",
      desc: "Targeted exam explainers focusing on HKEAA marking keywords, common student traps, and step-by-step question dissection."
    }
  }
};
