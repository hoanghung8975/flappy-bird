    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");

    let W = 420;
    let H = 700;
    const groundHeight = 70;
    let groundY = H - groundHeight;
    const pipeWidth = 72;
    const referenceSpeed = 2.75;

    // Vật lý cơ bản ở tốc độ tham chiếu.
    const baseGravity = 0.26;
    const baseFlapStrength = -5.8;
    const baseMaxFallSpeed = 5.6;

    // ---- Cấu hình màn thưởng & Siêu Cổng 100 ----
    const BONUS_TRIGGER_SCORE = 20;
    const BONUS_DURATION = 300;       // 5.0 giây (Chuẩn)
    const MAGNET_DURATION = 270;      // 4.5 giây (Nam châm)
    const TURBO_DURATION = 270;       // 4.5 giây (Siêu tốc)
    const JACKPOT_DURATION = 480;     // 8.0 giây (Siêu Cổng mốc 100, 200...)
    const PORTAL_DURATION = 72;       // 1.2 giây (0.4s Khe nứt hút ống + 0.8s Cổng quét qua)
    const RIFT_SUCTION_TIME = 24;

    const levels = {
      easy: {
        name: "DỄ",
        baseSpeed: 2.35,
        speedGain: 0.09,
        maxSpeedBonus: 1.35,
        gap: 195,
        spacing: 285
      },
      normal: {
        name: "VỪA",
        baseSpeed: 2.75,
        speedGain: 0.10,
        maxSpeedBonus: 1.45,
        gap: 180,
        spacing: 285
      },
      hard: {
        name: "KHÓ",
        baseSpeed: 3.10,
        speedGain: 0.11,
        maxSpeedBonus: 1.55,
        gap: 165,
        spacing: 300
      }
    };

    const mapOrder = [
      "default", "hell", "heaven", "abyssalSea", "spaceStation",
      "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"
    ];

    const maps = {
      default: {
        name: "MẶC ĐỊNH",
        short: "Cổ điển",
        hint: "Ống xanh chuẩn gốc • Xu x1",
        accent: "#62c8ef"
      },
      hell: {
        name: "ĐỊA NGỤC",
        short: "Xu x2",
        hint: "Nhũ đá di chuyển • Khí nóng • Xu Lửa x2",
        accent: "#ff5a36"
      },
      heaven: {
        name: "THIÊN ĐƯỜNG",
        short: "Khiên x1",
        hint: "Cột cẩm thạch hoàng hôn • Vòng gió • 1 Khiên miễn tử",
        accent: "#f59e0b"
      },
      abyssalSea: {
        name: "ĐÁY ĐẠI DƯƠNG",
        short: "Lực nổi",
        hint: "Rặng san hô • Bay êm dưới nước • Hải lưu",
        accent: "#2dd4bf"
      },
      spaceStation: {
        name: "TRẠM KHÔNG GIAN",
        short: "Gia tốc x2",
        hint: "Trụ Plasma • Cổng +2 điểm • Thiên thạch",
        accent: "#818cf8"
      },
      cyberCity: {
        name: "CYBERPUNK",
        short: "Dịch chuyển",
        hint: "Tháp Neon • Cổng +3 điểm • Nhiễu mất điện",
        accent: "#ec4899"
      },
      mysticForest: {
        name: "RỪNG MA THUẬT",
        short: "Thu nhỏ",
        hint: "Hoa ăn thịt co bóp • Trái phép thu nhỏ 30%",
        accent: "#10b981"
      },
      clockworkRealm: {
        name: "THỜI KHÔNG",
        short: "Slow-Mo",
        hint: "Trụ đồng hồ • Vùng làm chậm thời gian 55%",
        accent: "#f59e0b"
      },
      metroStreet: {
        name: "ĐẠI LỘ MÙA THU",
        short: "Đèn Giao Thông",
        hint: "Đại lộ lá đỏ • Đèn Xanh +2đ • Đèn Đỏ chậm nhịp",
        accent: "#ea580c"
      }
    };

    const portalTierInfo = {
      standard: {
        label: "KHO BÁU",
        sub: "5s Chuẩn",
        title: "KHO BÁU CHUẨN",
        color: "#ffd43b",
        glow: "rgba(255, 212, 59, 0.72)",
        tint: "rgba(255, 210, 60, "
      },
      magnet: {
        label: "NAM CHÂM",
        sub: "4.5s Hút xu",
        title: "TỪ TRƯỜNG NAM CHÂM",
        color: "#38bdf8",
        glow: "rgba(56, 189, 248, 0.72)",
        tint: "rgba(56, 189, 248, "
      },
      turbo: {
        label: "SIÊU TỐC",
        sub: "4.5s +25% xu",
        title: "CƠN LỐC SIÊU TỐC",
        color: "#f43f5e",
        glow: "rgba(244, 63, 94, 0.75)",
        tint: "rgba(225, 29, 72, "
      },
      jackpot: {
        label: "JACKPOT x3",
        sub: "8s Toàn năng",
        title: "★ SIÊU THƯỞNG x3 ★",
        color: "#ffe66d",
        glow: "rgba(255, 230, 109, 0.85)",
        tint: "rgba(255, 215, 70, "
      }
    };

    const skins = {
      classic: {
        name: "Cơ bản",
        price: 0,
        body1: "#fff36b",
        body2: "#ff9d27",
        wing: "#f6a623",
        beak: "#ff6b35",
        particle: "#ffffff",
        effect: "feather",
        desc: "Lông vũ nhẹ nhàng",
        tier: 0
      },
      ocean: {
        name: "Đại dương",
        price: 15,
        body1: "#9bf8ff",
        body2: "#0e6cc4",
        wing: "#3ee0f5",
        beak: "#ff9d57",
        particle: "#8ff6ff",
        effect: "bubble",
        desc: "Bong bóng & vây sóng",
        tier: 1
      },
      emerald: {
        name: "Ngọc lục bảo",
        price: 25,
        body1: "#a8ffcb",
        body2: "#0d8a4e",
        wing: "#38d982",
        beak: "#ffd166",
        particle: "#6effb2",
        effect: "leaf",
        desc: "Tinh thể ngọc & lá bay",
        tier: 1
      },
      sunset: {
        name: "Hoàng hôn",
        price: 35,
        body1: "#ffe869",
        body2: "#e62e53",
        wing: "#ff8c3b",
        beak: "#fff08a",
        particle: "#ff7b39",
        effect: "ember",
        desc: "Đuôi phượng hoàng lửa",
        tier: 2
      },
      frost: {
        name: "Băng giá",
        price: 50,
        body1: "#ffffff",
        body2: "#5eb8ff",
        wing: "#bce4ff",
        beak: "#ff9f68",
        particle: "#d6f2ff",
        effect: "snowflake",
        desc: "Gai băng & bông tuyết",
        tier: 2
      },
      phantom: {
        name: "Bóng ma",
        price: 60,
        body1: "#d5b8ff",
        body2: "#3b2366",
        wing: "#8c64cc",
        beak: "#7df9ff",
        particle: "#b98aff",
        effect: "wisp",
        desc: "Tàng hình & lửa ma trơi",
        tier: 3
      },
      galaxy: {
        name: "Ngân hà",
        price: 70,
        body1: "#eca8ff",
        body2: "#3c2fb8",
        wing: "#b795ff",
        beak: "#75eaff",
        particle: "#e0aaff",
        effect: "star",
        desc: "Vành đai sao Thổ",
        tier: 3
      },
      cyberpunk: {
        name: "Cyberpunk",
        price: 85,
        body1: "#2a2347",
        body2: "#120d24",
        wing: "#ff2a85",
        beak: "#00f5d4",
        particle: "#00f5d4",
        effect: "pixel",
        desc: "Kính Neon & hạt điện tử",
        tier: 3
      },
      magma: {
        name: "Dung nham",
        price: 95,
        body1: "#4a2525",
        body2: "#1c0b0b",
        wing: "#ff4d00",
        beak: "#ffb703",
        particle: "#ff5400",
        effect: "lava",
        desc: "Vỏ đá nứt & tia nham thạch",
        tier: 4
      },
      rainbow: {
        name: "Cầu vồng",
        price: 110,
        body1: "#ff6b6b",
        body2: "#4d96ff",
        wing: "#ffd93d",
        beak: "#ff9f1c",
        particle: "#ffffff",
        effect: "prism",
        desc: "Đổi sắc & cánh thiên thần",
        tier: 4
      },
      royal: {
        name: "Hoàng kim",
        price: 120,
        body1: "#fff9b0",
        body2: "#d9880f",
        wing: "#fff099",
        beak: "#ff5e3a",
        particle: "#ffe66d",
        effect: "royal",
        desc: "Vương miện & hào quang thần",
        tier: 5
      },
      // ---- 5 Skin Thần Thoại (500 xu) ----
      shadowDragon: {
        name: "Hắc Long",
        price: 500,
        body1: "#4c1d95",
        body2: "#0f051d",
        wing: "#9333ea",
        beak: "#f0abfc",
        particle: "#c084fc",
        effect: "dragonFire",
        desc: "Sừng đôi & cánh dơi rồng",
        tier: 6,
        afterimage: "#7e22ce"
      },
      thunderGod: {
        name: "Thần Sấm",
        price: 500,
        body1: "#fef08a",
        body2: "#b45309",
        wing: "#38bdf8",
        beak: "#ffffff",
        particle: "#38bdf8",
        effect: "lightning",
        desc: "Vòng lôi công & sét giáng",
        tier: 6,
        afterimage: "#0284c7"
      },
      nebulaPhoenix: {
        name: "Tinh Vân",
        price: 500,
        body1: "#2dd4bf",
        body2: "#6b21a8",
        wing: "#f43f5e",
        beak: "#fde047",
        particle: "#f43f5e",
        effect: "nebula",
        desc: "3 dải lụa sóng & dư ảnh sao",
        tier: 6,
        afterimage: "#db2777"
      },
      bloodMoon: {
        name: "Huyết Nguyệt",
        price: 500,
        body1: "#fb7185",
        body2: "#4c0519",
        wing: "#be123c",
        beak: "#ffe4e6",
        particle: "#f43f5e",
        effect: "petal",
        desc: "Trăng lưỡi liềm & kiếm khí",
        tier: 6,
        afterimage: "#9f1239"
      },
      mechaTitan: {
        name: "Cơ Khí Titan",
        price: 500,
        body1: "#f1f5f9",
        body2: "#334155",
        wing: "#f59e0b",
        beak: "#ef4444",
        particle: "#38bdf8",
        effect: "thruster",
        desc: "Phản lực kép & tia laser quét",
        tier: 6,
        afterimage: "#0ea5e9"
      },
      // ---- 6 Skin Tối Thượng (1000 xu) ----
      cosmicSovereign: {
        name: "Chúa Tể Vũ Trụ",
        price: 1000,
        body1: "#ffffff",
        body2: "#ffd166",
        wing: "#72efdd",
        beak: "#ffffff",
        particle: "#ffe66d",
        effect: "sovereign",
        desc: "4 hành tinh & vương miện",
        tier: 7,
        afterimage: "#fbbf24"
      },
      voidSingularity: {
        name: "Hố Đen Hư Không",
        price: 1000,
        body1: "#1e1b4b",
        body2: "#020617",
        wing: "#a855f7",
        beak: "#f97316",
        particle: "#f97316",
        effect: "void",
        desc: "Giáp hắc thạch & vành đĩa",
        tier: 7,
        afterimage: "#581c87"
      },
      celestialDragon: {
        name: "Bạch Kim Long Thần",
        price: 1000,
        body1: "#ffffff",
        body2: "#cbd5e1",
        wing: "#fde047",
        beak: "#34d399",
        particle: "#fde047",
        effect: "celestial",
        desc: "Thân rồng uốn & Long Châu",
        tier: 7,
        afterimage: "#eab308"
      },
      archangelSeraph: {
        name: "Thiên Sứ Seraphim",
        price: 1000,
        body1: "#fffbeb",
        body2: "#f59e0b",
        wing: "#ffffff",
        beak: "#fcd34d",
        particle: "#fef08a",
        effect: "seraph",
        desc: "6 cánh thần & mũ giáp vàng",
        tier: 7,
        afterimage: "#fde047"
      },
      abyssalOverlord: {
        name: "Ma Vương Địa Ngục",
        price: 1000,
        body1: "#7f1d1d",
        body2: "#09090b",
        wing: "#ea580c",
        beak: "#facc15",
        particle: "#ef4444",
        effect: "abyss",
        desc: "4 cánh quỷ & con mắt thứ 3",
        tier: 7,
        afterimage: "#b91c1c"
      },
      quantumGlitch: {
        name: "Thực Thể Lượng Tử",
        price: 1000,
        body1: "#0f172a",
        body2: "#020617",
        wing: "#22d3ee",
        beak: "#e879f9",
        particle: "#22d3ee",
        effect: "quantum",
        desc: "Cánh năng lượng tách rời",
        tier: 7,
        afterimage: "#06b6d4"
      },
      // ---- 5 Skin Tối Thượng Mới (1000 xu, tier: 7) ----
      oceanEmperor: {
        name: "Hải Vương Poseidon",
        price: 1000,
        body1: "#e0f2fe",
        body2: "#0369a1",
        wing: "#38bdf8",
        beak: "#fbbf24",
        particle: "#38bdf8",
        effect: "tide",
        desc: "Vương miện đinh ba & sóng cuộn",
        tier: 7,
        afterimage: "#0284c7"
      },
      frostMonarch: {
        name: "Băng Đế Tuyệt Đối",
        price: 1000,
        body1: "#f0f9ff",
        body2: "#1d4ed8",
        wing: "#bae6fd",
        beak: "#7dd3fc",
        particle: "#e0f2fe",
        effect: "blizzard",
        desc: "Vương miện pha lê & mảnh băng",
        tier: 7,
        afterimage: "#38bdf8"
      },
      cyberSamurai: {
        name: "Chiến Thần Samurai",
        price: 1000,
        body1: "#dc2626",
        body2: "#18181b",
        wing: "#fbbf24",
        beak: "#f8fafc",
        particle: "#f472b6",
        effect: "sakuraBlade",
        desc: "Mũ Kabuto, mặt nạ Oni & anh đào",
        tier: 7,
        afterimage: "#be123c"
      },
      pharaohRa: {
        name: "Hoàng Đế Ai Cập",
        price: 1000,
        body1: "#fef08a",
        body2: "#b45309",
        wing: "#f59e0b",
        beak: "#fde047",
        particle: "#fde047",
        effect: "solarSand",
        desc: "Mũ Nemes, mắt Horus & cánh ưng",
        tier: 7,
        afterimage: "#d97706"
      },
      sylvanQueen: {
        name: "Nữ Hoàng Tinh Linh",
        price: 1000,
        body1: "#d1fae5",
        body2: "#059669",
        wing: "#6ee7b7",
        beak: "#fbcfe8",
        particle: "#a7f3d0",
        effect: "fairyDust",
        desc: "Cánh bướm ngọc & vương miện hoa",
        tier: 7,
        afterimage: "#10b981"
      },
      // ---- 2 Skin Vĩnh Cửu (2000 xu — Đại tu ngoại hình rõ nét) ----
      chronosEternal: {
        name: "Thần Thời Gian",
        price: 2000,
        body1: "#fef3c7",
        body2: "#b45309",
        wing: "#fbbf24",
        beak: "#fde68a",
        particle: "#fbbf24",
        effect: "chronos",
        desc: "Mũ thần, giáp đồng hồ & đuôi công",
        tier: 8,
        afterimage: "#f59e0b"
      },
      genesisPrimordial: {
        name: "Sáng Thế Nguyên Thủy",
        price: 2000,
        body1: "#fffbeb",
        body2: "#311042",
        wing: "#ffffff",
        beak: "#fde047",
        particle: "#e9d5ff",
        effect: "genesis",
        desc: "Song cánh Thiên-Ma & ngọc khởi nguyên",
        tier: 8,
        afterimage: "#c084fc"
      },
      // ---- 5 Skin Vĩnh Cửu Mới (2000 xu, tier: 8) ----
      stormLeviathan: {
        name: "Vua Rồng Bão Tố",
        price: 2000,
        body1: "#e0f2fe",
        body2: "#0f766e",
        wing: "#2dd4bf",
        beak: "#fde047",
        particle: "#38bdf8",
        effect: "tempest",
        desc: "Sừng lôi điện & 2 cầu bão tố",
        tier: 8,
        afterimage: "#0ea5e9"
      },
      eclipseReaper: {
        name: "Thần Chết Hư Vô",
        price: 2000,
        body1: "#334155",
        body2: "#020617",
        wing: "#1e293b",
        beak: "#94a3b8",
        particle: "#38bdf8",
        effect: "soulReap",
        desc: "Áo choàng hắc ám & lưỡi hái hồn",
        tier: 8,
        afterimage: "#0f172a"
      },
      astralMecha: {
        name: "Cơ Giáp Thiên Hà",
        price: 2000,
        body1: "#ffffff",
        body2: "#1d4ed8",
        wing: "#f59e0b",
        beak: "#ef4444",
        particle: "#38bdf8",
        effect: "photon",
        desc: "Giáp Gundam & 4 cánh phản lực V",
        tier: 8,
        afterimage: "#2563eb"
      },
      sacredQilin: {
        name: "Tứ Linh Kỳ Lân",
        price: 2000,
        body1: "#ecfdf5",
        body2: "#047857",
        wing: "#fde047",
        beak: "#f59e0b",
        particle: "#fde047",
        effect: "qilinCloud",
        desc: "Bờm ngũ sắc, sừng pha lê & mây lành",
        tier: 8,
        afterimage: "#10b981"
      },
      celestialMaestro: {
        name: "Chúa Tể Nhạc Trưởng",
        price: 2000,
        body1: "#1e1b4b",
        body2: "#09090b",
        wing: "#fde047",
        beak: "#fbbf24",
        particle: "#fde047",
        effect: "symphony",
        desc: "Áo tinh tú, khóa Sol & khuông nhạc",
        tier: 8,
        afterimage: "#eab308"
      },
      // ---- 1 Skin Độc Tôn 10.000 xu (2 Dạng Biến Hình: E / 2 Ngón) ----
      immortalPhoenix: {
        name: "Phượng Hoàng Bất Tử",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#fde047",
        body2: "#dc2626",
        wing: "#f97316",
        beak: "#fef08a",
        particle: "#fb923c",
        effect: "phoenix",
        desc: "2 Dạng biến hình (E / Chạm 2 ngón)",
        tier: 9,
        afterimage: "#ea580c"
      },
      // ---- 2 Skin Thành Tựu 2 Dạng (250 & 500 Điểm) ----
      symbioteWeaver: {
        name: "Dệt Hồn Cộng Sinh",
        price: 0,
        unlockScore: 250,
        dualForm: true,
        body1: "#dc2626",
        body2: "#1d4ed8",
        wing: "#38bdf8",
        beak: "#ffffff",
        particle: "#dc2626",
        effect: "symbiote",
        desc: "2 Dạng (Spider / Venom) — Kỷ lục 250đ",
        tier: 9,
        afterimage: "#dc2626"
      },
      bladeSovereign: {
        name: "Vạn Kiếm Tối Cao",
        price: 0,
        unlockScore: 500,
        dualForm: true,
        body1: "#f8fafc",
        body2: "#eab308",
        wing: "#fef08a",
        beak: "#fde047",
        particle: "#eab308",
        effect: "blade",
        desc: "2 Dạng (Thánh Kiếm / Ma Kiếm) — Kỷ lục 500đ",
        tier: 9,
        afterimage: "#eab308"
      },
      pixelOverlord: {
        name: "Chúa Tể Pixel",
        price: 10000,
        unlockScore: 0,
        dualForm: true, // Tận dụng sẵn luồng phím E / chạm 2 ngón / gợi ý UI
        body1: "#9bbc0f",
        body2: "#306230",
        wing: "#8bac0f",
        beak: "#0f380f",
        particle: "#9bbc0f",
        effect: "pixelEra",
        desc: "4 Kỷ Nguyên Pixel biến đổi theo thời gian",
        tier: 9,
        afterimage: "#8bac0f"
      },
      cyberPrime: {
        name: "Thủ Lĩnh Cybertron",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#dc2626",
        body2: "#1d4ed8",
        wing: "#94a3b8",
        beak: "#38bdf8",
        particle: "#38bdf8",
        effect: "energon",
        desc: "2 Dạng (Prime / Nemesis) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#38bdf8"
      },
      kitsuneSpirit: {
        name: "Cửu Vĩ Hồ Ly",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#f8fafc",
        body2: "#38bdf8",
        wing: "#bae6fd",
        beak: "#fbbf24",
        particle: "#38bdf8",
        effect: "kitsuneAura",
        desc: "2 Dạng (Bạch Hồ / Xích Hồ) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#38bdf8"
      },
      celestialFallen: {
        name: "Thiên Sứ & Ác Quỷ",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#fefce8",
        body2: "#fde047",
        wing: "#ffffff",
        beak: "#f59e0b",
        particle: "#fde047",
        effect: "angelDemon",
        desc: "2 Dạng (Thiên Sứ / Ma Vương) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#fde047"
      },
      twinDragon: {
        name: "Song Long Thái Cực",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#10b981",
        body2: "#047857",
        wing: "#34d399",
        beak: "#fde047",
        particle: "#10b981",
        effect: "twinDragon",
        desc: "2 Dạng (Thanh Long / Hắc Long) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#10b981"
      },
      shinobiShogun: {
        name: "Ảnh Nhẫn & Quỷ Võ",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#1e293b",
        body2: "#38bdf8",
        wing: "#94a3b8",
        beak: "#e2e8f0",
        particle: "#38bdf8",
        effect: "shinobiOni",
        desc: "2 Dạng (Bạch Nhẫn / Xích Quỷ) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#38bdf8"
      },
      anubisHorus: {
        name: "Thần Quyền Ai Cập",
        price: 10000,
        unlockScore: 0,
        dualForm: true,
        body1: "#fbbf24",
        body2: "#1d4ed8",
        wing: "#fde047",
        beak: "#ffffff",
        particle: "#fbbf24",
        effect: "egyptDivine",
        desc: "2 Dạng (Horus / Anubis) — E / Chạm 2 ngón",
        tier: 9,
        afterimage: "#fbbf24"
      }
    };

    const specialSkins = [
      "immortalPhoenix", "symbioteWeaver", "bladeSovereign", "pixelOverlord", "cyberPrime",
      "kitsuneSpirit", "celestialFallen", "twinDragon", "shinobiShogun", "anubisHorus"
    ];

    const skinOrder = [
      // Trang 1 (6)
      "classic", "ocean", "emerald", "sunset", "frost", "phantom",
      // Trang 2 (6)
      "galaxy", "cyberpunk", "magma", "rainbow", "royal", "shadowDragon",
      // Trang 3 (6)
      "thunderGod", "nebulaPhoenix", "bloodMoon", "mechaTitan", "cosmicSovereign", "voidSingularity",
      // Trang 4 (6)
      "celestialDragon", "archangelSeraph", "abyssalOverlord", "quantumGlitch",
      // 5 Skin Tối Thượng Mới (1000 xu, tier: 7)
      "oceanEmperor", "frostMonarch", "cyberSamurai", "pharaohRa", "sylvanQueen",
      "chronosEternal", "genesisPrimordial",
      // 5 Skin Vĩnh Cửu Mới (2000 xu, tier: 8)
      "stormLeviathan", "eclipseReaper", "astralMecha", "sacredQilin", "celestialMaestro",
      // Bệ Vinh Danh Độc Tôn & Thành Tựu (Skin Đặc Biệt 2 Dạng)
      "immortalPhoenix", "symbioteWeaver", "bladeSovereign", "pixelOverlord", "cyberPrime",
      "kitsuneSpirit", "celestialFallen", "twinDragon", "shinobiShogun", "anubisHorus"
    ];

    const regularSkins = skinOrder.filter(id => !specialSkins.includes(id));

    function readNumber(key, fallback = 0) {
      try {
        return Number(localStorage.getItem(key)) || fallback;
      } catch {
        return fallback;
      }
    }

    function loadOwnedSkins() {
      try {
        const saved = JSON.parse(localStorage.getItem("flappyOwnedSkins"));
        if (Array.isArray(saved)) {
          return new Set(["classic", ...saved.filter(id => skins[id])]);
        }
      } catch {
        // Dữ liệu lỗi -> dùng skin cơ bản.
      }
      return new Set(["classic"]);
    }

    let wallet = readNumber("flappyWallet");
    let ownedSkins = loadOwnedSkins();

    let equippedSkin = "classic";
    try {
      const savedSkin = localStorage.getItem("flappyEquippedSkin");
      if (savedSkin && ownedSkins.has(savedSkin)) {
        equippedSkin = savedSkin;
      }
    } catch {
      // Dùng skin cơ bản nếu lỗi.
    }

    // Quản lý 4 Kỷ Nguyên Pixel Overlord
    const PIXEL_ERAS = ["8bit", "16bit", "neon", "glitch"];
    let pixelEraTimer = 0;
    const PIXEL_ERA_CONFIG = {
      "8bit": {
        name: "Kỷ Nguyên 1: GameBoy 8-Bit",
        text: "8-BIT RETRO!",
        body1: "#9bbc0f",
        body2: "#306230",
        afterimage: "#8bac0f"
      },
      "16bit": {
        name: "Kỷ Nguyên 2: Arcade 16-Bit",
        text: "16-BIT UP!",
        body1: "#fde047",
        body2: "#dc2626",
        afterimage: "#f59e0b"
      },
      "neon": {
        name: "Kỷ Nguyên 3: Neon Synthwave",
        text: "32-BIT NEON!",
        body1: "#ff2a85",
        body2: "#00f5d4",
        afterimage: "#ff2a85"
      },
      "glitch": {
        name: "Kỷ Nguyên 4: Siêu Thực Thể Glitch",
        text: "GLITCH MAX!",
        body1: "#ffffff",
        body2: "#ff0055",
        afterimage: "#00ffcc"
      }
    };

    // Quản lý trạng thái 2 Dạng tổng quát (skinForms)
    const skinForms = {
      immortalPhoenix: "solar",
      symbioteWeaver: "spider",
      bladeSovereign: "divine",
      pixelOverlord: "8bit",
      cyberPrime: "prime",
      kitsuneSpirit: "celestial",
      celestialFallen: "angel",
      twinDragon: "jade",
      shinobiShogun: "shinobi",
      anubisHorus: "horus"
    };

    // Dạng biến hình của Phượng Hoàng Bất Tử ("solar" | "azure") - giữ tương thích ngược
    let phoenixForm = "solar";
    try {
      const savedPhoenix = localStorage.getItem("flappyPhoenixForm");
      if (savedPhoenix === "solar" || savedPhoenix === "azure") {
        skinForms.immortalPhoenix = savedPhoenix;
        phoenixForm = savedPhoenix;
      }
      const savedSymbiote = localStorage.getItem("flappySymbioteForm");
      if (savedSymbiote === "spider" || savedSymbiote === "venom") {
        skinForms.symbioteWeaver = savedSymbiote;
      }
      const savedBlade = localStorage.getItem("flappyBladeForm");
      if (savedBlade === "divine" || savedBlade === "abyssal") {
        skinForms.bladeSovereign = savedBlade;
      }
      const savedPixel = localStorage.getItem("flappyPixelEra");
      if (PIXEL_ERAS.includes(savedPixel)) {
        skinForms.pixelOverlord = savedPixel;
      }
      const savedCyberPrime = localStorage.getItem("flappyCyberPrimeForm");
      if (savedCyberPrime === "prime" || savedCyberPrime === "nemesis") {
        skinForms.cyberPrime = savedCyberPrime;
      }
      const savedKitsune = localStorage.getItem("flappyKitsuneForm");
      if (savedKitsune === "celestial" || savedKitsune === "crimson") {
        skinForms.kitsuneSpirit = savedKitsune;
      }
      const savedCelestialFallen = localStorage.getItem("flappyCelestialFallenForm");
      if (savedCelestialFallen === "angel" || savedCelestialFallen === "demon") {
        skinForms.celestialFallen = savedCelestialFallen;
      }
      const savedTwinDragon = localStorage.getItem("flappyTwinDragonForm");
      if (savedTwinDragon === "jade" || savedTwinDragon === "obsidian") {
        skinForms.twinDragon = savedTwinDragon;
      }
      const savedShinobi = localStorage.getItem("flappyShinobiForm");
      if (savedShinobi === "shinobi" || savedShinobi === "oni") {
        skinForms.shinobiShogun = savedShinobi;
      }
      const savedAnubisHorus = localStorage.getItem("flappyAnubisHorusForm");
      if (savedAnubisHorus === "horus" || savedAnubisHorus === "anubis") {
        skinForms.anubisHorus = savedAnubisHorus;
      }
    } catch {
      // Mặc định.
    }

    // ---- Chế Độ Nhà Phát Triển Ẩn (Developer God Mode) ----
    let devMode = false;

    function _h(s) {
      let h = 5381;
      for (let i = 0; i < s.length; i++) {
        h = ((h << 5) + h) ^ s.charCodeAt(i);
      }
      return h >>> 0;
    }

    function __sys(code) {
      if (typeof code === "string" && _h(code) === 3340183997) {
        devMode = true;
        wallet += 10000;
        for (const id of skinOrder) {
          ownedSkins.add(id);
        }
        allTimeBest = Math.max(allTimeBest, 500);
        console.log("DEV_MODE: ON");
        return "DEV_MODE: ON";
      }
    }

    window.__sys = __sys;
    window.unlockDev = __sys;

    function saveSkinForms() {
      if (devMode) return;
      try {
        localStorage.setItem("flappyPhoenixForm", skinForms.immortalPhoenix);
        localStorage.setItem("flappySymbioteForm", skinForms.symbioteWeaver);
        localStorage.setItem("flappyBladeForm", skinForms.bladeSovereign);
        localStorage.setItem("flappyPixelEra", skinForms.pixelOverlord);
        localStorage.setItem("flappyCyberPrimeForm", skinForms.cyberPrime);
        localStorage.setItem("flappyKitsuneForm", skinForms.kitsuneSpirit);
        localStorage.setItem("flappyCelestialFallenForm", skinForms.celestialFallen);
        localStorage.setItem("flappyTwinDragonForm", skinForms.twinDragon);
        localStorage.setItem("flappyShinobiForm", skinForms.shinobiShogun);
        localStorage.setItem("flappyAnubisHorusForm", skinForms.anubisHorus);
      } catch {
        // Bỏ qua.
      }
    }

    function savePhoenixForm() {
      if (devMode) return;
      try {
        localStorage.setItem("flappyPhoenixForm", phoenixForm);
      } catch {
        // Bỏ qua.
      }
    }

    // ---- Theo dõi kỷ lục tổng allTimeBest & Mở khóa Thành Tựu ----
    let allTimeBest = readNumber("flappyAllTimeBest");
    for (const lvl of ["easy", "normal", "hard"]) {
      for (const m of ["default", "hell", "heaven", "spaceStation", "abyssalSea", "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"]) {
        const k = m === "default" ? "flappyBest-" + lvl : "flappyBest-" + lvl + "-" + m;
        const s = readNumber(k);
        if (s > allTimeBest) allTimeBest = s;
      }
    }
    function saveAllTimeBest() {
      if (devMode) return;
      try {
        localStorage.setItem("flappyAllTimeBest", String(allTimeBest));
      } catch {
        // Bỏ qua.
      }
    }
    saveAllTimeBest();

    let unlockBanner = null;

    function checkAchievementUnlocks() {
      if (allTimeBest >= 250 && !ownedSkins.has("symbioteWeaver")) {
        ownedSkins.add("symbioteWeaver");
        saveCollection();
        unlockBanner = {
          title: "🎉 MỞ KHÓA THÀNH TỰU 250 ĐIỂM!",
          sub: "Đã nhận Skin 2 Dạng: Dệt Hồn Cộng Sinh",
          color: "#dc2626",
          timer: 210
        };
      }
      if (allTimeBest >= 500 && !ownedSkins.has("bladeSovereign")) {
        ownedSkins.add("bladeSovereign");
        saveCollection();
        unlockBanner = {
          title: "👑 MỞ KHÓA HUYỀN THOẠI 500 ĐIỂM!",
          sub: "Đã nhận Skin 2 Dạng: Vạn Kiếm Tối Cao",
          color: "#eab308",
          timer: 210
        };
      }
    }
    checkAchievementUnlocks();

    let selectedMap = "default";
    try {
      const savedMap = localStorage.getItem("flappySelectedMap");
      if (savedMap && maps[savedMap]) {
        selectedMap = savedMap;
      }
    } catch {
      // Dùng map mặc định nếu lỗi.
    }

    // ---- Bộ Chọn Chế Độ Chơi (selectedMode) ----
    let selectedMode = "classic";
    try {
      const savedMode = localStorage.getItem("flappySelectedMode");
      if (savedMode === "classic" || savedMode === "bossRaid" || savedMode === "tapGlide" || savedMode === "roguelike" || savedMode === "diveBounce") {
        selectedMode = savedMode;
      }
    } catch {
      // Dùng mặc định nếu lỗi.
    }

    function saveSelectedMode() {
      if (devMode) return;
      try {
        localStorage.setItem("flappySelectedMode", selectedMode);
      } catch {
        // Bỏ qua.
      }
    }

    function selectMode(mode) {
      if (selectedMode === mode) return;
      selectedMode = mode;
      if (mode !== "diveBounce") {
        tryUnlockOrientation();
      }
      saveSelectedMode();
      bestScore = loadBestScore();
    }

    function saveCollection() {
      if (devMode) return;
      try {
        localStorage.setItem("flappyWallet", String(wallet));
        localStorage.setItem(
          "flappyOwnedSkins",
          JSON.stringify([...ownedSkins])
        );
        localStorage.setItem("flappyEquippedSkin", equippedSkin);
      } catch {
        // Bỏ qua nếu không lưu được.
      }
    }

    function saveSelectedMap() {
      if (devMode) return;
      try {
        localStorage.setItem("flappySelectedMap", selectedMap);
      } catch {
        // Bỏ qua.
      }
    }

    let selectedLevel = "normal";

    function bestScoreKey() {
      if (selectedMode === "bossRaid") {
        return "flappyBest-boss-" + selectedLevel;
      }
      if (selectedMode === "tapGlide") {
        return "flappyBest-glide-" + selectedLevel;
      }
      if (selectedMode === "roguelike") {
        return "flappyBest-rogue-" + selectedLevel;
      }
      if (selectedMode === "diveBounce") {
        return "flappyBest-dive-" + selectedLevel;
      }
      return selectedMap === "default"
        ? "flappyBest-" + selectedLevel
        : "flappyBest-" + selectedLevel + "-" + selectedMap;
    }

    function loadBestScore() {
      return readNumber(bestScoreKey());
    }

    let bestScore = loadBestScore();

    const bird = {
      x: 105,
      y: 310,
      radius: 16,
      velocity: 0,
      rotation: 0
    };

    let pipes = [];
    let coins = [];
    let particles = [];
    let afterimages = [];
    let birdRibbonTrail = [];
    let updrafts = [];
    let windRings = [];
    let hyperGates = [];
    let meteors = [];
    let ambientParticles = [];
    let suckedObjects = [];

    // ---- Cơ chế Đàn Cá Ngược Chiều (Map Đáy Đại Dương) ----
    const FISH_CONFIG = {
      easy: { minSpawn: 840, maxSpawn: 1080, count: 18, fgAlpha: 0.65, speedMult: 1.15 },
      normal: { minSpawn: 660, maxSpawn: 900, count: 26, fgAlpha: 0.78, speedMult: 1.25 },
      hard: { minSpawn: 480, maxSpawn: 720, count: 36, fgAlpha: 0.88, speedMult: 1.35 }
    };
    let fishList = [];
    let fishSpawnTimer = 420; // đếm ngược theo frame @ 60fps; đàn đầu tiên sau ~7s
    let fishWarnTimer = 0;   // đếm ngược 60 frames = 1.0s cảnh báo trước khi đàn cá bơi vào
    let fishWarnY = 300;     // tâm trục Y của đàn cá sắp tới

    // ---- Chế độ Săn Boss Trên Không (bossRaid) ----
    const BOSS_TYPES = [
      { id: "mechaCarrier",    name: "CHIM ƯNG CƠ KHÍ",    baseHp: 100, color: "#38bdf8", accent: "#ef4444" },
      { id: "ancientDragon",   name: "HẮC LONG CỔ ĐẠI",    baseHp: 120, color: "#dc2626", accent: "#7c3aed" },
      { id: "voidEntity",      name: "NHÃN MA HƯ KHÔNG",   baseHp: 140, color: "#a855f7", accent: "#f59e0b" },
      { id: "abyssalKraken",   name: "HẢI MA KRAKEN",      baseHp: 155, color: "#2dd4bf", accent: "#a855f7" },
      { id: "stormArchon",     name: "LÔI ĐIỂU THẦN SẤM",   baseHp: 170, color: "#38bdf8", accent: "#fde047" },
      { id: "glacialEmpress",  name: "BĂNG LONG MA NỮ",    baseHp: 185, color: "#7dd3fc", accent: "#ffffff" },
      { id: "chronosColossus", name: "CÚ THẦN THỜI GIAN",   baseHp: 200, color: "#f59e0b", accent: "#38bdf8" },
      { id: "solarEmperor",    name: "HỎA SƯ MA THẦN",     baseHp: 220, color: "#f97316", accent: "#fde047" }
    ];
    let boss = null;
    let bossRound = 1;
    let bossDefeatedTimer = 0;
    let bossProjectiles = [];
    let playerProjectiles = [];
    let shockGems = [];
    let playerShootTimer = 72; // 1.2s @ 60fps
    let gemSpawnTimer = 180;   // 3.0s lần đầu, sau đó 4.5s (270 frames)

    // ---- Chế độ Vượt Hầm Nhấn-Giữ (tapGlide) ----
    const GLIDE_HOLD_FRAMES = 6;
    let isHoldingInput = false;
    let holdDuration = 0;
    let tunnels = [];
    let tunnelRings = [];
    let gusts = [];
    let tunnelsCleared = 0;
    let tunnelShield = false;
    let tunnelBoostTimer = 0;
    let tunnelGlitchTimer = 0;
    let tunnelGlitchCooldown = 660;
    let tunnelSlowTimer = 0;
    const TAP_GLIDE_MAP_TWISTS = {
      default: "Cổ điển chuẩn mực: cân bằng tốc độ & nhịp vỗ giữ.",
      hell: "Địa Ngục: Hầm trôi nhẹ lên xuống • Vòng thưởng x2 xu.",
      heaven: "Thiên Đường: Có sẵn 1 Khiên Hầm • Lướt nhẹ hơn 15%.",
      abyssalSea: "Đáy Đại Dương: Hải lưu đổi tốc ±14% • Hút Vòng tầm gần.",
      spaceStation: "Trạm Không Gian: Vòng Vàng Siêu Tốc 1.35x & bất tử.",
      cyberCity: "Cyberpunk: Nhiễu Glitch sáng laser Neon & x2 xu.",
      mysticForest: "Rừng Ma Thuật: Hầm co bóp nhẹ • Hoàn Hảo +3 xu.",
      clockworkRealm: "Thời Không: Hoàn Hảo Hầm bật Slow-Mo 2.2s.",
      metroStreet: "Đại Lộ Mùa Thu: Đèn Xanh siêu tốc x2 xu, Đèn Đỏ chậm dễ lướt."
    };
    const TUNNEL_SETTINGS = {
      easy:   { gap: 145, maxDeltaY: 120, gustForce: 0.24, minLen: 240, maxLen: 360, nextGapMin: 250, nextGapMax: 300 },
      normal: { gap: 125, maxDeltaY: 140, gustForce: 0.30, minLen: 250, maxLen: 380, nextGapMin: 240, nextGapMax: 295 },
      hard:   { gap: 108, maxDeltaY: 155, gustForce: 0.36, minLen: 260, maxLen: 400, nextGapMin: 235, nextGapMax: 285 }
    };

    // ---- Chế độ Bật Nảy Quán Tính kiểu Bouncemasters (diveBounce) ----
    const DIVE_UPGRADE_COSTS = [100, 250, 500, 900];
    const diveUpgrades = { launchPower: 1, bounciness: 1, slamBoost: 1 };
    try {
      const savedUp = JSON.parse(localStorage.getItem("flappyDiveUpgrades"));
      if (savedUp && typeof savedUp === "object") {
        for (const k of ["launchPower", "bounciness", "slamBoost"]) {
          const v = Number(savedUp[k]);
          if (Number.isInteger(v) && v >= 1 && v <= 5) diveUpgrades[k] = v;
        }
      }
    } catch {
      // Dùng mặc định.
    }

    function saveDiveUpgrades() {
      if (devMode) return;
      try {
        localStorage.setItem("flappyDiveUpgrades", JSON.stringify(diveUpgrades));
      } catch {
        // Bỏ qua.
      }
    }

    function isMobileDevice() {
      const ua = typeof navigator !== "undefined" ? (navigator.userAgent || "") : "";
      const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
      const vw = Math.max(1, window.innerWidth || W);
      const vh = Math.max(1, window.innerHeight || H);
      return (touch || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)) && Math.min(vw, vh) <= 650;
    }

    function needsDiveLandscapeRotate() {
      if (selectedMode !== "diveBounce") return false;
      if (state !== "ready" && state !== "playing") return false;
      if (divePortraitOverride || !isMobileDevice()) return false;
      const vw = Math.max(1, window.innerWidth || W);
      const vh = Math.max(1, window.innerHeight || H);
      return vw < vh;
    }

    function tryLockDiveLandscape(requestFs = false) {
      try {
        if (requestFs && document.documentElement && !document.fullscreenElement && typeof document.documentElement.requestFullscreen === "function") {
          const fsRes = document.documentElement.requestFullscreen();
          if (fsRes && typeof fsRes.catch === "function") fsRes.catch(() => {});
        }
      } catch {}
      try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.lock === "function") {
          const res = window.screen.orientation.lock("landscape");
          if (res && typeof res.catch === "function") res.catch(() => {});
        }
      } catch {}
    }

    function tryUnlockOrientation() {
      try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.unlock === "function") {
          window.screen.orientation.unlock();
        }
      } catch {}
    }

    function getDiveRotateOverlayRects() {
      const w = Math.min(340, W - 32);
      const h = 286;
      const x = Math.round((W - w) / 2);
      const y = Math.round((H - h) / 2);
      return {
        panel: { x, y, w, h },
        lockBtn: { x: x + 20, y: y + 174, w: w - 40, h: 46 },
        skipBtn: { x: x + 44, y: y + 232, w: w - 88, h: 36 }
      };
    }

    function getGameOverPanelY() {
      return H < 640 ? Math.max(76, Math.round((H - 315) / 2)) : 230;
    }

    function getDiveVisibleWorldBounds() {
      const z = Math.max(0.5, diveCamZoom);
      return {
        left: bird.x - bird.x / z + diveCamLeadX - 110,
        right: bird.x + (W - bird.x) / z + diveCamLeadX + 110
      };
    }

    function canAffordAnyDiveUpgrade() {
      for (const k of ["launchPower", "bounciness", "slamBoost"]) {
        const lv = diveUpgrades[k] || 1;
        if (lv < 5 && wallet >= DIVE_UPGRADE_COSTS[lv - 1]) return true;
      }
      return false;
    }

    function getDiveUpgradeToggleRect() {
      const y = state === "over"
        ? Math.min(H - 44, getGameOverPanelY() + 272)
        : Math.min(H - 44, groundY + 14);
      return { x: Math.round(W / 2 - 74), y, w: 148, h: 36 };
    }

    function getDiveUpgradeModalRects() {
      const w = Math.min(344, W - 32);
      const h = 286;
      const x = Math.round((W - w) / 2);
      const y = Math.round((H - h) / 2);
      const specs = [
        { key: "launchPower", title: "LỰC PHÓNG", desc: "Tăng vận tốc & tầm bắn Đại Bác", icon: "🚀" },
        { key: "bounciness",  title: "ĐÀN HỒI",   desc: "Giữ đà tốt hơn khi nảy đất & đệm", icon: "🟢" },
        { key: "slamBoost",   title: "BỔ NHÀO",   desc: "Tăng bùng nổ khi Slam trúng đệm", icon: "⚡" }
      ];
      const rows = specs.map((sp, i) => {
        const ry = y + 60 + i * 68;
        return {
          ...sp,
          x: x + 14,
          y: ry,
          w: w - 28,
          h: 58,
          btn: { key: sp.key, title: sp.title, x: x + w - 98, y: ry + 11, w: 84, h: 36 }
        };
      });
      return {
        panel: { x, y, w, h },
        closeBtn: { x: x + w - 40, y: y + 10, w: 30, h: 30 },
        rows
      };
    }

    function getDiveUpgradeButtonRects() {
      return getDiveUpgradeModalRects().rows.map(r => r.btn);
    }

    function buyDiveUpgrade(statKey) {
      if (!Object.prototype.hasOwnProperty.call(diveUpgrades, statKey)) return false;
      const lv = diveUpgrades[statKey];
      if (lv >= 5) return false;
      const cost = DIVE_UPGRADE_COSTS[lv - 1];
      if (!devMode && wallet < cost) {
        floatingTexts.push({ x: bird.x, y: bird.y - 26, text: "Thiếu " + cost + " xu!", color: "#f87171", life: 36, maxLife: 36, vy: -0.9 });
        return false;
      }
      if (!devMode) wallet -= cost;
      diveUpgrades[statKey] = lv + 1;
      saveCollection();
      saveDiveUpgrades();
      makeParticles(bird.x, bird.y, "#fde047", "star", 10);
      floatingTexts.push({ x: bird.x, y: bird.y - 30, text: "▲ " + statKey.toUpperCase() + " Lv." + (lv + 1) + "!", color: "#fde047", life: 42, maxLife: 42, vy: -1.1 });
      return true;
    }

    const DIVE_BOUNCE_SETTINGS = {
      easy:   { gravity: 0.25, baseLaunchVx: 10.6, baseLaunchVy: -10.8, slamSpeed: 13.5, groundFriction: 0.76, spacingMin: 400, spacingMax: 580, trapChance: 0.16 },
      normal: { gravity: 0.28, baseLaunchVx: 10.2, baseLaunchVy: -10.4, slamSpeed: 14.2, groundFriction: 0.72, spacingMin: 440, spacingMax: 650, trapChance: 0.24 },
      hard:   { gravity: 0.31, baseLaunchVx: 9.8,  baseLaunchVy: -10.0, slamSpeed: 15.0, groundFriction: 0.68, spacingMin: 480, spacingMax: 720, trapChance: 0.30 }
    };
    const DIVE_CHARGE_FRAMES = 7.2; // ~0.12s @ 60 FPS nén phồng trước khi khai hỏa
    let divePhase = "aiming";
    let diveAimPhase = 0;
    let diveChargeTimer = 0;
    let divePendingMeter = null;
    let diveLaunchAnimTimer = 0;
    let diveBlastFlashTimer = 0;
    let diveBlastAngle = -0.78;
    let diveCannonHopY = 0;
    let diveCannonHopVy = 0;
    let diveVx = 0;
    let diveDistance = 0;
    let diveCamY = 0;
    let diveCamZoom = 1;
    let diveCamLeadX = 0;
    let divePortraitOverride = false;
    let diveRocketTimer = 0;
    let diveLaunchQuality = "";
    let diveUpgradeModalOpen = false;
    let diveCannonRecoil = 0;
    let diveCannonAngle = -0.78;
    let diveCannonWorldX = 0;
    let diveBestFlagPassed = false;
    let diveRunStartBest = 0;
    let diveOpenedChests = [];
    let diveDebris = [];
    let diveRingBursts = [];
    let diveSmokeRings = [];
    let bounceObjects = [];
    let bounceRings = [];
    let bounceCoins = [];
    let bounceCombo = 0;
    let diveBestCombo = 0;
    let diveSlamActive = false;
    let diveCooldown = 0;
    let padsCleared = 0;
    let diveNextGroundX = 0;

    function getModeButtonRects(panelX) {
      const w = 67;
      const h = 44;
      const y = 186;
      const gap = 4;
      const startX = panelX + 34;
      return [
        { key: "classic",    x: startX + (w + gap) * 0, y, w, h, label: "CỔ ĐIỂN",   sub: "Ống nước" },
        { key: "bossRaid",   x: startX + (w + gap) * 1, y, w, h, label: "SĂN BOSS",  sub: "Đòn skin" },
        { key: "tapGlide",   x: startX + (w + gap) * 2, y, w, h, label: "VƯỢT HẦM",  sub: "Nhấn-giữ" },
        { key: "roguelike",  x: startX + (w + gap) * 3, y, w, h, label: "ROGUELIKE", sub: "Thẻ bài" },
        { key: "diveBounce", x: startX + (w + gap) * 4, y, w, h, label: "BẬT NẢY",   sub: "1 chạm" }
      ];
    }

    // ---- Chế độ Roguelike (roguelike) ----
    const {
      MAX_ROGUE_SLOTS,
      ROGUE_MYTHIC_CARDS,
      ROGUE_BONUS_CARD,
      ROGUE_COMBO_HINTS,
      ROGUE_CARDS
    } = window.RogueCore;
    let rogueFloor = 1;           // Tầng hiện tại
    let roguePipesCleared = 0;    // Số trụ đã vượt trong tầng hiện tại
    let rogueDraftCards = [];     // 3 thẻ đang bày để chọn khi state === "rogueDraft"
    let rogueInputLock = 0;       // Khóa click nhầm lúc mới mở bảng thẻ
    let rogueRestartLock = 0;     // Khóa phím R ngắn sau khi chọn thẻ
    let rogueWaitingResume = false; // Đợi người chơi chạm thêm lần nữa sau khi chọn thẻ
    let rogueResumeBaseY = 310;
    let rogueHoverCardIndex = -1; // Thẻ đang hover trên PC trong rogueDraft
    let roguePreviewMythicId = null; // Thẻ Mythic đang mở xem trước trên Mobile
    let rogueDraftInfoBounds = []; // Vùng bấm nút xem trước Combo cạnh thẻ (Mobile)
    let inspectedRogueCardId = null;
    let pauseResumeBtnBounds = { x: 0, y: 0, w: 0, h: 0 };
    let roguePauseCardBounds = [];
    let showExitConfirm = false;
    let allowAppExit = false;
    let backTrapArmed = false;
    let exitConfirmStayBounds = { x: 0, y: 0, w: 0, h: 0 };
    let exitConfirmQuitBounds = { x: 0, y: 0, w: 0, h: 0 };
    let exitConfirmCardBounds = { x: 0, y: 0, w: 0, h: 0 };
    let rogueStacks = {};         // { cardId: level }
    let rogueMergedStacks = {};     // Lưu cấp độ của các thẻ thành phần đã gộp vào Mythic
    let rogueShieldTimer = 0;     // Bộ đếm hồi khiên
    let rogueBreakerTimer = 0;    // Bộ đếm đạn phá trụ
    let roguePhaseCount = 0;      // Đếm số trụ để kích hoạt Xuyên Không
    let roguePhaseTimer = 0;      // Thời gian xuyên thấu còn lại
    let roguePhaseMaxTimer = 132; // Thời gian tối đa của nhịp xuyên thấu hiện tại
    let rogueHasRevive = false;   // Có quyền hồi sinh hay không
    let rogueHasShield = false;   // Khiên bảo vệ đang kích hoạt hay không
    let rogueRerollLeft = 1;      // Lượt đổi thẻ còn lại mỗi tầng
    let rogueMidasCount = 0;      // Đếm trụ cho Bàn Tay Midas
    let rogueGhostOrbs = [];      // Cầu linh hồn hút xu [{ x, y, life, maxLife, radius }]
    let rogueCloneY = 352;        // Tọa độ Y nội suy mượt của Phân Thân Ảnh Ảo
    let rogueClone2Y = 268;       // Tọa độ Y của Phân Thân 2
    let rogueCloneAlive = true;          // Trạng thái Phân Thân Vệ Sĩ còn sống hay đang hồi sinh
    let rogueCloneRespawnTimer = 0;      // Bộ đếm hồi sinh Phân Thân (14s)
    let rogueClone2Alive = true;         // Phân thân thứ 2 (Mythic Quân Đoàn Ảnh Ảo)
    let rogueClone2RespawnTimer = 0;     // Bộ đếm hồi sinh Phân Thân 2
    let rogueGoldRushCount = 0;   // Đếm xu kích hoạt Lướt Siêu Tốc (mythicGoldstorm)
    let rogueGoldRushTimer = 0;   // Thời gian đang Lướt Siêu Tốc 2.5s
    let rogueFreezeHazardTimer = 0; // Đóng băng ống di chuyển/hoa/con lắc (mythicTimeLord)
    let rogueThrownBlades = [];   // Lưỡi cưa phóng thẳng khi GRAZE (mythicBladeStorm)
    let roguePhoenixReviveFloors = 0; // Đếm 2 tầng hồi lại Hồi Sinh (mythicPhoenixGod)

    function canFuseImmediately(cardId) {
      return window.RogueCore.canFuseImmediately(rogueStacks, cardId);
    }

    function getRogueLv(id) {
      return window.RogueCore.getCardLevel(rogueStacks, rogueMergedStacks, id);
    }

    function getUsedRogueSlots() {
      return window.RogueCore.getUsedSlots(rogueStacks);
    }

    function getRogueFloorTarget(floor) {
      return window.RogueCore.getFloorTarget(floor);
    }

    function getEffectiveBirdRadius() {
      if (selectedMode === "roguelike") {
        return bird.radius * window.RogueCore.computeRadiusMult(rogueStacks, rogueMergedStacks);
      }
      if (window.RogueCore.isMapMechanicActive(selectedMode) && selectedMap === "mysticForest" && shrinkTimer > 0) {
        return Math.min(bird.radius, 11);
      }
      return bird.radius;
    }

    function applyRogueSurvival(hitType, pipe) {
      const rState = {
        stacks: rogueStacks,
        mergedStacks: rogueMergedStacks,
        shieldInvuln: shieldInvuln,
        phaseTimer: roguePhaseTimer,
        goldRushTimer: rogueGoldRushTimer,
        hasShield: rogueHasShield,
        hasRevive: rogueHasRevive,
        cloneAlive: rogueCloneAlive,
        clone2Alive: rogueClone2Alive,
        cloneRespawnTimer: rogueCloneRespawnTimer,
        clone2RespawnTimer: rogueClone2RespawnTimer
      };
      const res = window.RogueCore.resolveLethalHit(hitType, rState, pipe);
      rogueHasShield = rState.hasShield;
      rogueHasRevive = rState.hasRevive;
      rogueCloneAlive = rState.cloneAlive;
      rogueClone2Alive = rState.clone2Alive;
      rogueCloneRespawnTimer = rState.cloneRespawnTimer;
      rogueClone2RespawnTimer = rState.clone2RespawnTimer;

      if (res.invulnFrames > 0) {
        shieldInvuln = Math.max(shieldInvuln, res.invulnFrames);
      }

      if (res.outcome === "ignore") {
        if (hitType === "boundary") {
          const hitGround = bird.y > groundY * 0.5;
          clampBirdToPlayArea();
          if (hitGround) bird.velocity = -3;
        }
        return true;
      }

      if (res.outcome === "destroyPipe") {
        if (pipe) onRoguePipeDestroyed(pipe, true);
        if (res.midasBurst && pipe) {
          for (let i = 0; i < 8; i++) {
            coins.push({
              x: pipe.x + pipeWidth / 2 + (Math.random() - 0.5) * 30,
              y: pipe.gapY + pipe.gap / 2 + (Math.random() - 0.5) * 30,
              radius: 12,
              phase: Math.random() * Math.PI * 2,
              collected: false,
              isJackpot: true,
              autoPull: true
            });
          }
          if (getRogueLv("mythicMidasKing") > 0) {
            for (const c of coins) { c.isJackpot = true; }
          }
          makeParticles(pipe.x + pipeWidth / 2, bird.y, "#fde047", "star", 18);
          screenShake = 5;
          floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "👑 HÚC VỠ TRỤ VÀNG!", color: "#fde047", life: 45, maxLife: 45, vy: -1.2 });
        }
        return true;
      }

      if (res.outcome === "shield") {
        if (hitType === "pipe" && pipe) pipe.broken = true;
        if (hitType === "boundary") {
          const hitGround = bird.y > groundY * 0.5;
          clampBirdToPlayArea();
          if (hitGround) bird.velocity = -3;
        }
        screenShake = 6;
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 25, maxLife: 25, color: res.shieldNova ? "#f97316" : "#38bdf8", kind: "shockwave", size: 28
        });
        makeParticles(bird.x, bird.y, res.shieldNova ? "#f97316" : "#38bdf8", "spark", 18);
        floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "🛡 KHIÊN VỠ!", color: "#38bdf8", life: 40, maxLife: 40, vy: -1.0 });
        if (res.fortressBurst) triggerMythicFortressBurst();
        if (res.shieldNova) {
          const nextPipe = pipes.find(p => !p.broken && p.x > bird.x);
          if (nextPipe) {
            onRoguePipeDestroyed(nextPipe, true);
            floatingTexts.push({
              x: nextPipe.x + pipeWidth / 2,
              y: nextPipe.gapY + nextPipe.gap / 2,
              text: "💥 KHIÊN PHẢN CHẤN!",
              color: "#f97316",
              life: 45,
              maxLife: 45,
              vy: -1.0
            });
          }
        }
        return true;
      }

      if (res.outcome === "clone1" || res.outcome === "clone2") {
        if (hitType === "pipe" && pipe) onRoguePipeDestroyed(pipe, true);
        if (hitType === "boundary") {
          const hitGround = bird.y > groundY * 0.5;
          clampBirdToPlayArea();
          if (hitGround) bird.velocity = -3;
        }
        particles.push({ x: bird.x, y: bird.y, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#38bdf8", kind: "shockwave", size: 32 });
        floatingTexts.push({
          x: bird.x, y: bird.y - 25,
          text: res.outcome === "clone2" ? "👥 PHÂN THÂN 2 ĐỠ ĐÒN!" : "👥 PHÂN THÂN ĐỠ ĐÒN!",
          color: "#38bdf8", life: 45, maxLife: 45, vy: -1.0
        });
        return true;
      }

      if (res.outcome === "revive") {
        pipes = [];
        meteors = [];
        pendulums = [];
        bird.y = groundY * 0.45;
        bird.velocity = -3;
        triggerPhoenixReviveFX();
        if (res.phoenixCoins > 0) {
          wallet += res.phoenixCoins;
          saveCollection();
          floatingTexts.push({ x: bird.x, y: bird.y - 35, text: "+" + res.phoenixCoins + " XU PHƯỢNG HOÀNG!", color: "#f59e0b", life: 50, maxLife: 50, vy: -1.2 });
        }
        return true;
      }

      return false;
    }

    let score = 0;
    let state = "menu"; // menu, shop, ready, playing, dying, over
    let deathTimer = 0;       // 38 frames (~0.63s) trước khi hiện bảng GAME OVER
    let hitStopTimer = 0;     // 4 frames đóng băng nhẹ tạo lực va chạm
    let deathCause = "impact"; // "impact" | "bossBullet" | "bossLaser"
    let deathFlash = 0;       // chớp sáng trắng ngắn khi va chạm
    let deathBird = null;     // { x, y, vx, vy, rot, rotSpeed, alpha, scale, mode }
    let shopPage = 0;
    function getSkinsPerPage() {
      return W >= 820 ? 8 : 6;
    }
    function getRegularShopPages() {
      return Math.ceil(regularSkins.length / getSkinsPerPage());
    }
    function getTotalShopPages() {
      return getRegularShopPages() + specialSkins.length;
    }
    let isPaused = false;

    let canvasRenderScale = 1;

    // ---- Mở rộng Dynamic Full-Screen Viewport (Android & PC tràn viền) ----
    function resizeCanvas() {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      if (vw > vh) {
        divePortraitOverride = false;
      }
      const aspect = vw / vh;
      if (aspect > 0.85) {
        if (selectedMode === "diveBounce" && state !== "menu" && state !== "shop" && aspect > 1.25 && vh <= 520) {
          H = 560;
          W = Math.round(Math.min(1220, Math.max(820, H * aspect)));
        } else {
          H = 700;
          W = Math.round(Math.min(1320, Math.max(720, H * aspect)));
        }
      } else {
        W = 420;
        H = Math.round(Math.max(700, Math.min(960, W / aspect)));
      }
      groundY = H - groundHeight;

      const cssScale = Math.min(vw / W, vh / H);
      canvasRenderScale = Math.min(Math.max(1, cssScale * (window.devicePixelRatio || 1)), 2);
      canvas.width = Math.round(W * canvasRenderScale);
      canvas.height = Math.round(H * canvasRenderScale);
      canvas.style.width = `${Math.round(W * cssScale)}px`;
      canvas.style.height = `${Math.round(H * cssScale)}px`;
      canvas.style.aspectRatio = `${W} / ${H}`;
      canvas.style.maxWidth = "100vw";
      canvas.style.maxHeight = "100dvh";

      if (selectedMode === "diveBounce" && W >= 720) {
        bird.x = Math.round(W * 0.17);
      } else {
        bird.x = isMobileBoss() ? 74 : (W <= 500 ? 105 : Math.round(W * 0.22));
      }

      shopPage = Math.min(shopPage, Math.max(0, getTotalShopPages() - 1));
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 60));
    resizeCanvas();

    let spawnDistance = 0;
    let worldTime = 0;
    let groundOffset = 0;
    let effectTimer = 0;
    let afterimageTimer = 0;
    let flapPulse = 0;
    let lastTime = 0;

    // ---- Hiệu ứng rung & chớp sáng ----
    let screenShake = 0;
    let portalFlash = 0;
    let transformFlash = 0;
    let transformFlashColor = "#f97316";
    let postFxPulse = 0;
    let postFxColor = "#38bdf8";

    function triggerPostFxPulse(color, strength = 0.85) {
      postFxColor = color || "#38bdf8";
      postFxPulse = Math.max(postFxPulse, strength);
    }

    function drawPostFxPulse() {
      const strength = Math.max(postFxPulse, transformFlash);
      if (strength <= 0.01) return;
      const col = postFxPulse >= transformFlash ? postFxColor : transformFlashColor;

      ctx.save();
      const rad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
      rad.addColorStop(0, "rgba(0, 0, 0, 0)");
      rad.addColorStop(0.55, "rgba(0, 0, 0, 0)");
      rad.addColorStop(1, col);
      ctx.globalAlpha = Math.min(0.42, strength * 0.36);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);

      // High-contrast 4-corner anime speed-cut impact streaks
      ctx.globalAlpha = Math.min(0.75, strength * 0.75);
      const corners = [
        [0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]
      ];
      for (const [cx, cy, dx, dy] of corners) {
        for (let k = 0; k < 2; k++) {
          const ox = cx + dx * (16 + k * 28);
          const oy = cy + dy * (k === 0 ? 48 : 18);
          const tx = cx + dx * (72 + strength * 42);
          const ty = cy + dy * (68 + strength * 36);
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 4.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.strokeStyle = k === 0 ? col : "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // ---- Cấu hình Lướt Lượng Tử theo độ khó (Map Trạm Không Gian) ----
    const HYPER_SETTINGS = {
      easy:   { timer: 240, speedMult: 1.08, gravityMult: 1.0, flapMult: 1.0, fallMult: 1.0 },
      normal: { timer: 240, speedMult: 1.12, gravityMult: 1.0, flapMult: 1.0, fallMult: 1.0 },
      hard:   { timer: 240, speedMult: 1.15, gravityMult: 1.0, flapMult: 1.0, fallMult: 1.0 }
    };

    // ---- Cơ chế riêng theo Map ----
    let heavenShield = false;
    let shieldInvuln = 0;
    let magnetTimer = 0;
    let hyperTimer = 0;
    let updraftSpawnTimer = 180;
    let meteorSpawnTimer = 240;

    // ---- Biến cơ chế 3 Map mới (Cyberpunk, Rừng Ma Thuật, Thời Không) ----
    let warpGates = [];
    let cyberWarpTimer = 0;
    let cyberWarpPipesLeft = 0;
    let blackoutCooldown = 900;
    let blackoutTimer = 0;
    let magicFruits = [];
    let shrinkTimer = 0;
    let timeBubbles = [];
    let slowMoTimer = 0;
    let streetLightPhase = "green";
    let streetLightTimer = 420;
    let streetNextPhase = "red";
    let metroTickets = [];

    // ---- Spec Mở rộng Boss Raid, Rừng Ma Thuật, Vương Quốc Thời Không ----
    function isMobileBoss() { return selectedMode === "bossRaid" && W <= 600; }
    let floatingTexts = [];
    let bossRage = 0;
    let overdriveTimer = 0;
    let bossShield = false;
    let shieldOrbs = [];
    let shieldOrbTimer = 1140;
    let bounceCaps = [];
    let rewindCharges = 0;
    let rewindBubbleCount = 0;
    let rewindHistory = [];
    let rewindSampleTimer = 0;
    let pendulums = [];

    // ---- Trạng thái màn thưởng & Cổng 3 tầng / Siêu Cổng 100 ----
    let nextBonusScore = BONUS_TRIGGER_SCORE;
    let bonusPhase = "none";          // "none" | "portal" | "active"
    let bonusTimer = 0;
    let bonusCoinsEarned = 0;
    let bonusMaxDuration = BONUS_DURATION;
    let portalTimer = 0;
    let lastFormationIndex = -1;
    let isJackpotPortal = false;
    let jackpotMilestone = 100;
    let portalTiers = ["standard", "magnet", "turbo"];
    let activeBonusType = "standard";
    let portalPassed = false;
    let fireworkTimer = 0;

    // ---- Theo dõi đa chạm cho chuyển dạng 2 ngón ----
    const activePointers = new Set();

    function getLevel() {
      return levels[selectedLevel];
    }

    function getMap() {
      return maps[selectedMap];
    }

    function currentPipeSpeed() {
      const level = getLevel();
      const progressMetric = selectedMode === "tapGlide" ? tunnelsCleared : score;
      const bonus = Math.min(
        progressMetric * level.speedGain,
        level.maxSpeedBonus
      );

      let speed = level.baseSpeed + bonus;

      if (selectedMode === "roguelike") {
        const baseFloorSpeed = level.baseSpeed + bonus + (rogueFloor - 1) * 0.12;
        speed = baseFloorSpeed * window.RogueCore.computeSpeedMult(rogueStacks, rogueMergedStacks, {
          goldRushActive: rogueGoldRushTimer > 0,
          phaseActive: roguePhaseTimer > 0
        });
      }

      if (selectedMode === "tapGlide") {
        if (selectedMap === "abyssalSea") {
          speed *= 1 + Math.sin(worldTime * 0.025) * 0.14;
        }
        if (selectedMap === "spaceStation" && tunnelBoostTimer > 0) {
          speed *= 1.35;
        }
        if (selectedMap === "metroStreet") {
          if (streetLightPhase === "green") speed *= 1.15;
          else if (streetLightPhase === "red") speed *= 0.82;
        }
      }

      if (selectedMode === "diveBounce") {
        speed = (divePhase === "aiming" || divePhase === "charging") ? 0 : Math.max(0.5, diveVx);
      }

      if (window.RogueCore.isMapMechanicActive(selectedMode)) {
        if (selectedMap === "abyssalSea") {
          // Hải lưu tăng giảm tốc độ nhịp nhàng
          speed *= 1 + Math.sin(worldTime * 0.024) * 0.16;
        }
        if (selectedMap === "spaceStation" && hyperTimer > 0) {
          const hSet = HYPER_SETTINGS[selectedLevel] || HYPER_SETTINGS.normal;
          speed *= hSet.speedMult;
        }
        if (selectedMap === "cyberCity" && cyberWarpPipesLeft > 0) {
          speed *= 3.4;
        }
        if (selectedMap === "metroStreet") {
          if (streetLightPhase === "green") speed *= 1.18;
          else if (streetLightPhase === "red") speed *= 0.82;
        }
      }

      return speed;
    }

    function currentPhysics() {
      const level = getLevel();
      const progressMetric = selectedMode === "tapGlide" ? tunnelsCleared : score;
      const baseSpd = level.baseSpeed + Math.min(progressMetric * level.speedGain, level.maxSpeedBonus);
      const factor = baseSpd / referenceSpeed;

      let gravityMult = 1.0;
      let flapMult = 1.0;
      let fallMult = 1.0;

      if (window.RogueCore.isMapMechanicActive(selectedMode)) {
        if (selectedMap === "heaven") {
          gravityMult = 0.88;
          fallMult = 0.92;
        } else if (selectedMap === "abyssalSea") {
          gravityMult = 0.78;
          flapMult = 0.86;
          fallMult = 0.78;
        } else if (selectedMap === "spaceStation" && hyperTimer > 0) {
          // Lướt lượng tử: quỹ đạo ổn định êm ái theo từng cấp độ
          const hSet = HYPER_SETTINGS[selectedLevel] || HYPER_SETTINGS.normal;
          gravityMult = hSet.gravityMult;
          flapMult = hSet.flapMult;
          fallMult = hSet.fallMult;
        }
      }

      if (selectedMode === "roguelike") {
        const featherMult = window.RogueCore.computeGravityMult(rogueStacks, rogueMergedStacks);
        gravityMult *= featherMult;
        fallMult *= featherMult;
      }

      return {
        gravity: baseGravity * factor * factor * gravityMult,
        flapStrength: baseFlapStrength * factor * flapMult,
        maxFallSpeed: baseMaxFallSpeed * factor * fallMult
      };
    }

    function selectLevel(level) {
      selectedLevel = level;
      bestScore = loadBestScore();
    }

    function selectMap(mapId) {
      selectedMap = mapId;
      saveSelectedMap();
      bestScore = loadBestScore();
      ambientParticles = [];
    }

    function cycleMap(dir) {
      const idx = mapOrder.indexOf(selectedMap);
      const next = (idx + dir + mapOrder.length) % mapOrder.length;
      selectMap(mapOrder[next]);
    }

    function toggleDualForm(forcedSkinId) {
      let targetSkin = forcedSkinId;
      if (!targetSkin) {
        const regularPages = getRegularShopPages();
        if (state === "shop" && shopPage >= regularPages) {
          targetSkin = specialSkins[shopPage - regularPages];
        } else if (skins[equippedSkin]?.dualForm) {
          targetSkin = equippedSkin;
        }
      }

      if (!targetSkin || !skins[targetSkin]?.dualForm) return;

      const panelX = Math.round(W / 2 - 210);
      const fx = state === "menu" ? panelX + 210 : state === "shop" ? W / 2 : bird.x;
      const fy = state === "menu" ? 514 : state === "shop" ? 285 : bird.y;

      if (targetSkin === "immortalPhoenix") {
        skinForms.immortalPhoenix = skinForms.immortalPhoenix === "solar" ? "azure" : "solar";
        phoenixForm = skinForms.immortalPhoenix;
        saveSkinForms();
        savePhoenixForm();
        screenShake = 8;
        const c1 = phoenixForm === "solar" ? "#f97316" : "#38bdf8";
        const c2 = phoenixForm === "solar" ? "#fde047" : "#e0f2fe";
        transformFlash = 1.0;
        transformFlashColor = c1;

        particles.push({
          x: fx - 4, y: fy,
          vx: -1.2, vy: 0,
          life: 28, maxLife: 28,
          color: c1, subColor: c2,
          kind: "phoenixWingBurst", size: 1.35
        });
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: c1, kind: "shockwave", size: 14
        });
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 26, maxLife: 26, color: c2, kind: "shockwave", size: 24
        });
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const spd = 2.6 + Math.random() * 2.2;
          const swirlAng = a + 0.35;
          particles.push({
            x: fx, y: fy,
            vx: Math.cos(swirlAng) * spd,
            vy: Math.sin(swirlAng) * spd,
            life: 30 + Math.random() * 12,
            maxLife: 42,
            color: i % 2 === 0 ? c1 : c2,
            kind: i % 3 === 0 ? "star" : "feather",
            size: i % 3 === 0 ? 4.5 : 5.8
          });
        }
      } else if (targetSkin === "symbioteWeaver") {
        skinForms.symbioteWeaver = skinForms.symbioteWeaver === "spider" ? "venom" : "spider";
        saveSkinForms();
        screenShake = 8;
        const isVenom = skinForms.symbioteWeaver === "venom";
        const c1 = isVenom ? "#7e22ce" : "#dc2626";
        const c2 = isVenom ? "#0f172a" : "#ffffff";
        transformFlash = 1.0;
        transformFlashColor = c1;

        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 16
        });
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 28, maxLife: 28, color: c2, kind: "shockwave", size: 26
        });
        if (isVenom) {
          particles.push({
            x: fx - 6, y: fy, vx: -1.5, vy: 0,
            life: 28, maxLife: 28, color: "#7e22ce", subColor: "#0f172a",
            kind: "symbioteLash", size: 1.4
          });
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            const spd = 2.5 + Math.random() * 2.5;
            particles.push({
              x: fx, y: fy,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 26 + Math.random() * 12, maxLife: 38,
              color: i % 2 === 0 ? "#a855f7" : "#3b0764",
              kind: "wisp", size: 5.5
            });
          }
        } else {
          particles.push({
            x: fx - 4, y: fy, vx: -1.2, vy: 0,
            life: 28, maxLife: 28, color: "#ffffff", subColor: "#dc2626",
            kind: "webBurst", size: 1.3
          });
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            const spd = 2.5 + Math.random() * 2.2;
            particles.push({
              x: fx, y: fy,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 26 + Math.random() * 10, maxLife: 36,
              color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#dc2626" : "#2563eb"),
              kind: "star", size: 4.5
            });
          }
        }
      } else if (targetSkin === "bladeSovereign") {
        skinForms.bladeSovereign = skinForms.bladeSovereign === "divine" ? "abyssal" : "divine";
        saveSkinForms();
        screenShake = 8;
        const isAbyssal = skinForms.bladeSovereign === "abyssal";
        const c1 = isAbyssal ? "#b91c1c" : "#eab308";
        const c2 = isAbyssal ? "#18181b" : "#fef08a";
        transformFlash = 1.0;
        transformFlashColor = c1;

        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 16
        });
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 28, maxLife: 28, color: c2, kind: "shockwave", size: 26
        });

        if (isAbyssal) {
          for (let k = -1; k <= 1; k++) {
            particles.push({
              x: fx + 10, y: fy + k * 14,
              vx: 5.5, vy: k * 1.0,
              life: 24, maxLife: 24,
              color: k === 0 ? "#dc2626" : "#7f1d1d",
              kind: "slash", size: 26
            });
          }
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            const spd = 2.4 + Math.random() * 2.4;
            particles.push({
              x: fx, y: fy,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 24 + Math.random() * 12, maxLife: 36,
              color: i % 2 === 0 ? "#ef4444" : "#18181b",
              kind: "ember", size: 5.0
            });
          }
        } else {
          particles.push({
            x: fx + 10, y: fy,
            vx: 5.2, vy: 0,
            life: 24, maxLife: 24,
            color: "#eab308", subColor: "#ffffff",
            kind: "bladeCross", size: 22
          });
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2;
            const spd = 2.6 + Math.random() * 2.2;
            particles.push({
              x: fx, y: fy,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 26 + Math.random() * 10, maxLife: 36,
              color: i % 2 === 0 ? "#fde047" : "#ffffff",
              kind: "royal", size: 5.0
            });
          }
        }
      } else if (targetSkin === "pixelOverlord") {
        const curIdx = PIXEL_ERAS.indexOf(skinForms.pixelOverlord || "8bit");
        skinForms.pixelOverlord = PIXEL_ERAS[(curIdx + 1) % PIXEL_ERAS.length];
        pixelEraTimer = 0;
        saveSkinForms();
        if (state === "playing") {
          screenShake = 6;
        }
        const eraCfg = PIXEL_ERA_CONFIG[skinForms.pixelOverlord];
        transformFlash = 0.8;
        transformFlashColor = eraCfg.body1;

        particles.push({
          x: fx, y: fy, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: eraCfg.body1, kind: "pixelShockwave", size: 18
        });

        const pColors = [eraCfg.body1, eraCfg.body2];
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const spd = 2.0 + Math.random() * 2.2;
          particles.push({
            x: fx, y: fy,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            life: 24 + Math.random() * 12, maxLife: 36,
            color: pColors[i % pColors.length],
            kind: "pixel", size: 4
          });
        }
      } else if (targetSkin === "cyberPrime") {
        skinForms.cyberPrime = skinForms.cyberPrime === "prime" ? "nemesis" : "prime";
        saveSkinForms();
        screenShake = 12;
        const isNemesis = skinForms.cyberPrime === "nemesis";
        const c1 = isNemesis ? "#a855f7" : "#38bdf8";
        const c2 = isNemesis ? "#ef4444" : "#f59e0b";
        transformFlash = 1.0;
        transformFlashColor = c1;

        for (const [r, col, life] of [[18, c1, 22], [30, c2, 28], [40, "#ffffff", 18]]) {
          particles.push({ x: fx, y: fy, vx: 0, vy: 0, life, maxLife: life, color: col, kind: "shockwave", size: r });
        }
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isNemesis ? "cyberDarkRift" : "cyberMatrixGrid",
          size: 1.15, rot: 0
        });
        if (isNemesis) {
          particles.push({ x: fx - 6, y: fy + 4, vx: -1.4, vy: -0.4, life: 26, maxLife: 26, color: "#1e1b4b", kind: "inkCloud", size: 22 });
        }
        triggerPostFxPulse(c1, 0.95);
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const spd = 2.8 + Math.random() * 3.2;
          particles.push({
            x: fx, y: fy,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            life: 24 + Math.random() * 14, maxLife: 38,
            color: i % 4 === 0 ? "#ffffff" : (i % 3 === 0 ? "#cbd5e1" : (i % 2 === 0 ? c1 : c2)),
            kind: i % 4 === 0 ? "bolt" : (i % 3 === 0 ? "debris" : (i % 2 === 0 ? "vaporStreak" : "spark")),
            rotSpeed: 0.28, seed: i + 1,
            length: 16,
            size: i % 4 === 0 ? 11 : (i % 3 === 0 ? 4.0 : 4.2)
          });
        }
        floatingTexts.push({
          x: fx, y: fy - 30,
          text: isNemesis ? "⚡ DARK NEMESIS PRIME!" : "⚡ MATRIX AUTOBOT PRIME!",
          color: c1,
          life: 48, maxLife: 48, vy: -1.2
        });
      } else if (targetSkin === "kitsuneSpirit") {
        skinForms.kitsuneSpirit = skinForms.kitsuneSpirit === "celestial" ? "crimson" : "celestial";
        saveSkinForms();
        screenShake = 9;
        const isCrimson = skinForms.kitsuneSpirit === "crimson";
        const c1 = isCrimson ? "#ef4444" : "#38bdf8";
        const c2 = isCrimson ? "#f97316" : "#fef08a";
        transformFlash = 1.0;
        transformFlashColor = c1;
        triggerPostFxPulse(c1, 0.9);
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isCrimson ? "crimsonMoonSlash" : "kitsunePetalSeal",
          size: 1.15, rot: 0
        });
        particles.push({ x: fx, y: fy, vx: 0, vy: 0, life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 22 });
        if (isCrimson) {
          particles.push({ x: fx - 4, y: fy, vx: -1.2, vy: 0, life: 24, maxLife: 24, color: "#450a0a", kind: "inkCloud", size: 22 });
        }
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          particles.push({
            x: fx, y: fy, vx: Math.cos(a) * (2.5 + Math.random() * 2.4), vy: Math.sin(a) * (2.5 + Math.random() * 2.4),
            life: 24 + Math.random() * 10, maxLife: 34, color: i % 2 === 0 ? c1 : c2, kind: i % 3 === 0 ? "star" : "ember", size: 4.5
          });
        }
        floatingTexts.push({ x: fx, y: fy - 28, text: isCrimson ? "🦊 XÍCH HỒ HUYẾT NGUYỆT!" : "🦊 BẠCH HỒ TIÊN CẢNH!", color: c1, life: 44, maxLife: 44, vy: -1.1 });
      } else if (targetSkin === "celestialFallen") {
        skinForms.celestialFallen = skinForms.celestialFallen === "angel" ? "demon" : "angel";
        saveSkinForms();
        screenShake = 10;
        const isDemon = skinForms.celestialFallen === "demon";
        const c1 = isDemon ? "#dc2626" : "#fde047";
        const c2 = isDemon ? "#f97316" : "#ffffff";
        transformFlash = 1.0;
        transformFlashColor = c1;
        triggerPostFxPulse(c1, 0.9);
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isDemon ? "infernoCrackBurst" : "seraphHaloBurst",
          size: 1.15, rot: 0
        });
        particles.push({ x: fx, y: fy, vx: 0, vy: 0, life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 24 });
        if (isDemon) {
          particles.push({ x: fx - 4, y: fy, vx: -1.2, vy: 0, life: 26, maxLife: 26, color: "#1c0505", kind: "inkCloud", size: 24 });
        }
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          particles.push({
            x: fx, y: fy, vx: Math.cos(a) * (2.8 + Math.random() * 2.5), vy: Math.sin(a) * (2.8 + Math.random() * 2.5),
            life: 24 + Math.random() * 10, maxLife: 34, color: i % 2 === 0 ? c1 : c2, kind: i % 2 === 0 ? "royal" : "feather", size: 4.5
          });
        }
        floatingTexts.push({ x: fx, y: fy - 28, text: isDemon ? "😈 MA VƯƠNG ĐỊA NGỤC!" : "😇 THÁNH NỮ THIÊN GIỚI!", color: c1, life: 44, maxLife: 44, vy: -1.1 });
      } else if (targetSkin === "twinDragon") {
        skinForms.twinDragon = skinForms.twinDragon === "jade" ? "obsidian" : "jade";
        saveSkinForms();
        screenShake = 10;
        const isObs = skinForms.twinDragon === "obsidian";
        const c1 = isObs ? "#a855f7" : "#10b981";
        const c2 = isObs ? "#f43f5e" : "#fde047";
        transformFlash = 1.0;
        transformFlashColor = c1;
        triggerPostFxPulse(c1, 0.92);
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isObs ? "voidFangTear" : "taijiWaveBurst",
          size: 1.15, rot: 0
        });
        particles.push({ x: fx, y: fy, vx: 0, vy: 0, life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 22 });
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * Math.PI * 2;
          particles.push({
            x: fx, y: fy, vx: Math.cos(a) * (3 + Math.random() * 2.4), vy: Math.sin(a) * (3 + Math.random() * 2.4),
            life: 24 + Math.random() * 10, maxLife: 34, color: i % 2 === 0 ? c1 : c2, kind: i % 3 === 0 ? "bolt" : "star", seed: i + 3, size: 5.5
          });
        }
        floatingTexts.push({ x: fx, y: fy - 28, text: isObs ? "🐉 HẮC LONG HỦY DIỆT!" : "🐉 THANH LONG NGỌC ĐẾ!", color: c1, life: 44, maxLife: 44, vy: -1.1 });
      } else if (targetSkin === "shinobiShogun") {
        skinForms.shinobiShogun = skinForms.shinobiShogun === "shinobi" ? "oni" : "shinobi";
        saveSkinForms();
        screenShake = 10;
        const isOni = skinForms.shinobiShogun === "oni";
        const c1 = isOni ? "#ef4444" : "#38bdf8";
        const c2 = isOni ? "#fbbf24" : "#e2e8f0";
        transformFlash = 1.0;
        transformFlashColor = c1;
        triggerPostFxPulse(c1, 0.92);
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isOni ? "shogunInkCleave" : "shinobiWindVortex",
          size: 1.15, rot: 0
        });
        particles.push({ x: fx, y: fy, vx: 0, vy: 0, life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 22 });
        if (isOni) {
          particles.push({ x: fx - 4, y: fy, vx: -1.2, vy: 0, life: 24, maxLife: 24, color: "#18181b", kind: "inkCloud", size: 22 });
        }
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          particles.push({
            x: fx, y: fy, vx: Math.cos(a) * (3.2 + Math.random() * 2.4), vy: Math.sin(a) * (3.2 + Math.random() * 2.4),
            life: 22 + Math.random() * 10, maxLife: 32, color: i % 2 === 0 ? c1 : c2, kind: i % 2 === 0 ? "slash" : "spark", size: 7
          });
        }
        floatingTexts.push({ x: fx, y: fy - 28, text: isOni ? "👹 XÍCH QUỶ TƯỚNG QUÂN!" : "🥷 BẠCH NHẪN SƯ!", color: c1, life: 44, maxLife: 44, vy: -1.1 });
      } else if (targetSkin === "anubisHorus") {
        skinForms.anubisHorus = skinForms.anubisHorus === "horus" ? "anubis" : "horus";
        saveSkinForms();
        screenShake = 10;
        const isAnubis = skinForms.anubisHorus === "anubis";
        const c1 = isAnubis ? "#8b5cf6" : "#fbbf24";
        const c2 = isAnubis ? "#2dd4bf" : "#ffffff";
        transformFlash = 1.0;
        transformFlashColor = c1;
        triggerPostFxPulse(c1, 0.9);
        particles.push({
          x: fx, y: fy, vx: 0, vy: 0, life: 26, maxLife: 26,
          color: c1, subColor: c2,
          kind: isAnubis ? "anubisSoulVortex" : "horusSunGlyph",
          size: 1.15, rot: 0
        });
        particles.push({ x: fx, y: fy, vx: 0, vy: 0, life: 22, maxLife: 22, color: c1, kind: "shockwave", size: 22 });
        if (isAnubis) {
          particles.push({ x: fx - 4, y: fy, vx: -1.2, vy: 0, life: 24, maxLife: 24, color: "#1e1b4b", kind: "inkCloud", size: 22 });
        }
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          particles.push({
            x: fx, y: fy, vx: Math.cos(a) * (2.6 + Math.random() * 2.5), vy: Math.sin(a) * (2.6 + Math.random() * 2.5),
            life: 24 + Math.random() * 10, maxLife: 34, color: i % 2 === 0 ? c1 : c2, kind: i % 2 === 0 ? "royal" : "star", size: 4.5
          });
        }
        floatingTexts.push({ x: fx, y: fy - 28, text: isAnubis ? "🐺 ANUBIS THẦN CHẾT!" : "🦅 HORUS MẶT TRỜI!", color: c1, life: 44, maxLife: 44, vy: -1.1 });
      }
    }

    function togglePhoenixForm() {
      toggleDualForm("immortalPhoenix");
    }

    function triggerSkinFlapSkill() {
      flapPulse = 1.0;
      const id = equippedSkin;

      if (id === "shadowDragon") {
        for (let i = 0; i < 10; i++) {
          const ang = -0.8 + (i / 9) * 1.6;
          particles.push({
            x: bird.x, y: bird.y,
            vx: -Math.cos(ang) * 3.8, vy: Math.sin(ang) * 3.8,
            life: 24, maxLife: 24,
            color: i % 2 === 0 ? "#c084fc" : "#f43f5e",
            kind: "wisp", size: 5.5
          });
        }
      } else if (id === "thunderGod") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#38bdf8", kind: "shockwave", size: 14
        });
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: bird.x + (Math.random() - 0.5) * 40,
            y: bird.y - 50 + i * 20,
            vx: (Math.random() - 0.5) * 2, vy: 0,
            life: 16, maxLife: 16, color: "#fef08a", kind: "bolt", size: 11
          });
        }
      } else if (id === "nebulaPhoenix") {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2,
            life: 26, maxLife: 26,
            color: i % 2 === 0 ? "#2dd4bf" : "#f43f5e",
            kind: "star", size: 4.5
          });
        }
      } else if (id === "bloodMoon") {
        particles.push({
          x: bird.x + 16, y: bird.y,
          vx: 5.8, vy: 0,
          life: 24, maxLife: 24,
          color: "#fb7185", kind: "slash", size: 22
        });
      } else if (id === "mechaTitan") {
        for (let i = 0; i < 12; i++) {
          particles.push({
            x: bird.x - 18, y: bird.y + (Math.random() - 0.5) * 10,
            vx: -5.5 - Math.random() * 2.5, vy: (Math.random() - 0.5) * 2.2,
            life: 20, maxLife: 20,
            color: i % 2 === 0 ? "#38bdf8" : "#f59e0b",
            kind: "pixel", size: 5.5
          });
        }
      } else if (id === "cosmicSovereign") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#ffe66d", kind: "shockwave", size: 16
        });
        makeParticles(bird.x, bird.y, "#ffffff", "royal", 10);
      } else if (id === "voidSingularity") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 22, maxLife: 22, color: "#a855f7", kind: "implosion", size: 44
        });
        makeParticles(bird.x, bird.y, "#f97316", "star", 10);
      } else if (id === "celestialDragon") {
        particles.push({
          x: bird.x + 24, y: bird.y, vx: 4.5, vy: 0,
          life: 24, maxLife: 24, color: "#34d399", kind: "shockwave", size: 12
        });
        makeParticles(bird.x + 20, bird.y, "#fde047", "royal", 10);
      } else if (id === "archangelSeraph") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#fef08a", kind: "shockwave", size: 18
        });
        makeParticles(bird.x, bird.y, "#ffffff", "feather", 12);
      } else if (id === "abyssalOverlord") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 22, maxLife: 22, color: "#ef4444", kind: "shockwave", size: 16
        });
        makeParticles(bird.x, bird.y, "#f97316", "ember", 12);
      } else if (id === "quantumGlitch") {
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x + (Math.random() - 0.5) * 44,
            y: bird.y + (Math.random() - 0.5) * 44,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
            life: 18, maxLife: 18,
            color: i % 2 === 0 ? "#22d3ee" : "#e879f9",
            kind: "pixel", size: 6
          });
        }
      } else if (id === "chronosEternal") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 28, maxLife: 28, color: "#fbbf24", kind: "timeRing", size: 18
        });
        makeParticles(bird.x, bird.y, "#38bdf8", "royal", 12);
      } else if (id === "genesisPrimordial") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#ffffff", kind: "shockwave", size: 16
        });
        const elemColors = ["#ef4444", "#38bdf8", "#34d399", "#f59e0b", "#a855f7", "#fef08a"];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + worldTime * 0.1;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 4.5, vy: Math.sin(a) * 4.5,
            life: 24, maxLife: 24,
            color: elemColors[i], kind: "royal", size: 5.5
          });
        }
      } else if (id === "immortalPhoenix") {
        // Đôi cánh phượng hoàng 2 lớp xòe về phía sau + 2 sóng đồng tâm + chùm 6-8 lông vũ quạt sau
        const isAzure = phoenixForm === "azure";
        const mainColor = isAzure ? "#38bdf8" : "#f97316";
        const subColor = isAzure ? "#e0f2fe" : "#fde047";

        particles.push({
          x: bird.x - 8, y: bird.y,
          vx: -1.5, vy: 0,
          life: 26, maxLife: 26,
          color: mainColor, subColor,
          kind: "phoenixWingBurst", size: 1.0
        });

        // 2 vòng sóng đồng tâm (lớn + nhỏ)
        particles.push({
          x: bird.x - 4, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: subColor, kind: "shockwave", size: 12
        });
        particles.push({
          x: bird.x - 4, y: bird.y, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: mainColor, kind: "shockwave", size: 22
        });

        // Chùm 6-8 lông vũ tỏa hình quạt phía sau
        const featherCount = 7;
        for (let i = 0; i < featherCount; i++) {
          const fanAng = Math.PI - 0.65 + (i / (featherCount - 1)) * 1.3;
          const spd = 2.0 + Math.random() * 2.2;
          particles.push({
            x: bird.x - 12,
            y: bird.y,
            vx: Math.cos(fanAng) * spd,
            vy: Math.sin(fanAng) * spd,
            life: 26 + Math.random() * 12,
            maxLife: 38,
            color: i % 2 === 0 ? mainColor : subColor,
            kind: "feather",
            size: 5.2 + Math.random() * 1.8
          });
        }
      } else if (id === "symbioteWeaver") {
        const isVenom = skinForms.symbioteWeaver === "venom";
        if (isVenom) {
          particles.push({
            x: bird.x - 10, y: bird.y,
            vx: -2.2, vy: 0,
            life: 24, maxLife: 24,
            color: "#7e22ce", subColor: "#0f172a",
            kind: "symbioteLash", size: 1.15
          });
          particles.push({
            x: bird.x - 4, y: bird.y, vx: 0, vy: 0,
            life: 18, maxLife: 18, color: "#581c87", kind: "shockwave", size: 14
          });
          for (let i = 0; i < 8; i++) {
            const spd = 2.4 + Math.random() * 2.2;
            const a = Math.PI - 0.7 + (i / 7) * 1.4;
            particles.push({
              x: bird.x - 10, y: bird.y,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 22 + Math.random() * 10, maxLife: 32,
              color: i % 2 === 0 ? "#9333ea" : "#18181b",
              kind: "wisp", size: 5.2
            });
          }
        } else {
          particles.push({
            x: bird.x - 8, y: bird.y,
            vx: -1.6, vy: 0,
            life: 24, maxLife: 24,
            color: "#ffffff", subColor: "#dc2626",
            kind: "webBurst", size: 1.1
          });
          particles.push({
            x: bird.x - 4, y: bird.y, vx: 0, vy: 0,
            life: 18, maxLife: 18, color: "#ffffff", kind: "shockwave", size: 14
          });
          for (let i = 0; i < 8; i++) {
            const spd = 2.2 + Math.random() * 2.0;
            const a = Math.PI - 0.65 + (i / 7) * 1.3;
            particles.push({
              x: bird.x - 10, y: bird.y,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              life: 22 + Math.random() * 10, maxLife: 32,
              color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#dc2626" : "#2563eb"),
              kind: "star", size: 4.2
            });
          }
        }
      } else if (id === "oceanEmperor") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#38bdf8", kind: "shockwave", size: 16
        });
        for (let i = 0; i < 8; i++) {
          particles.push({
            x: bird.x - 12, y: bird.y + (Math.random() - 0.5) * 12,
            vx: -2.8 - Math.random() * 2.5, vy: (Math.random() - 0.5) * 2.2,
            life: 24, maxLife: 24, color: "#38bdf8", kind: "bubble", size: 3.5 + Math.random() * 2
          });
        }
      } else if (id === "frostMonarch") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#bae6fd", kind: "shockwave", size: 16
        });
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2,
            life: 24, maxLife: 24, color: "#e0f2fe", kind: "snowflake", size: 4.5
          });
        }
      } else if (id === "cyberSamurai") {
        particles.push({
          x: bird.x + 18, y: bird.y, vx: 4.5, vy: 0,
          life: 16, maxLife: 16, color: "#f472b6", kind: "slash", size: 22
        });
        for (let i = 0; i < 8; i++) {
          particles.push({
            x: bird.x - 10, y: bird.y + (Math.random() - 0.5) * 14,
            vx: -2.5 - Math.random() * 2.2, vy: (Math.random() - 0.5) * 2.4,
            life: 26, maxLife: 26, color: Math.random() < 0.5 ? "#f472b6" : "#ffffff", kind: "leaf", size: 4
          });
        }
      } else if (id === "pharaohRa") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#f59e0b", kind: "shockwave", size: 16
        });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 3.4, vy: Math.sin(a) * 3.4,
            life: 20, maxLife: 20, color: "#fde047", kind: "spark", size: 4
          });
        }
      } else if (id === "sylvanQueen") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#10b981", kind: "shockwave", size: 16
        });
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 2.8, vy: Math.sin(a) * 2.8,
            life: 24, maxLife: 24,
            color: i % 2 === 0 ? "#6ee7b7" : "#f472b6",
            kind: i % 2 === 0 ? "leaf" : "star", size: 4
          });
        }
      } else if (id === "stormLeviathan") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#2dd4bf", kind: "shockwave", size: 18
        });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2,
            life: 16, maxLife: 16, color: "#38bdf8", kind: "bolt", size: 12
          });
        }
      } else if (id === "eclipseReaper") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: "#0f172a", kind: "implosion", size: 24
        });
        particles.push({
          x: bird.x + 14, y: bird.y - 8, vx: 4.8, vy: -1.2,
          life: 16, maxLife: 16, color: "#38bdf8", kind: "slash", size: 20
        });
        particles.push({
          x: bird.x + 14, y: bird.y + 8, vx: 4.8, vy: 1.2,
          life: 16, maxLife: 16, color: "#7dd3fc", kind: "slash", size: 20
        });
      } else if (id === "astralMecha") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#38bdf8", kind: "shockwave", size: 16
        });
        for (let i = 0; i < 12; i++) {
          particles.push({
            x: bird.x - 14, y: bird.y + (Math.random() - 0.5) * 14,
            vx: -3.5 - Math.random() * 3.5, vy: (Math.random() - 0.5) * 2.4,
            life: 20, maxLife: 20,
            color: Math.random() < 0.6 ? "#38bdf8" : "#fbbf24",
            kind: "pixel", size: 3.2
          });
        }
      } else if (id === "sacredQilin") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: "#10b981", kind: "shockwave", size: 18
        });
        const qilinColors = ["#fde047", "#38bdf8", "#f472b6", "#10b981", "#fb923c"];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 3.4, vy: Math.sin(a) * 3.4,
            life: 24, maxLife: 24,
            color: qilinColors[i % qilinColors.length],
            kind: "star", size: 4.5
          });
        }
      } else if (id === "celestialMaestro") {
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 16, maxLife: 16, color: "#fde047", kind: "shockwave", size: 14
        });
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#c084fc", kind: "shockwave", size: 26
        });
        const notes = ["♪", "♫", "𝄞", "♩"];
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          particles.push({
            x: bird.x, y: bird.y,
            vx: Math.cos(a) * 2.8, vy: Math.sin(a) * 2.8,
            life: 28, maxLife: 28, color: "#fde047", kind: "glyph", text: notes[i], size: 18
          });
        }
      } else if (id === "bladeSovereign") {
        const isAbyssal = skinForms.bladeSovereign === "abyssal";
        if (isAbyssal) {
          for (let k = -1; k <= 1; k++) {
            particles.push({
              x: bird.x + 14, y: bird.y + k * 12,
              vx: 5.8, vy: k * 0.7,
              life: 22, maxLife: 22,
              color: k === 0 ? "#dc2626" : "#7f1d1d",
              kind: "slash", size: 24
            });
          }
          particles.push({
            x: bird.x, y: bird.y, vx: 0, vy: 0,
            life: 20, maxLife: 20, color: "#ef4444", kind: "shockwave", size: 18
          });
          makeParticles(bird.x, bird.y, "#ef4444", "ember", 8);
        } else {
          particles.push({
            x: bird.x + 12, y: bird.y,
            vx: 5.2, vy: 0,
            life: 22, maxLife: 22,
            color: "#eab308", subColor: "#ffffff",
            kind: "bladeCross", size: 20
          });
          particles.push({
            x: bird.x + 4, y: bird.y, vx: 0, vy: 0,
            life: 18, maxLife: 18, color: "#fef08a", kind: "shockwave", size: 16
          });
          for (let i = 0; i < 8; i++) {
            particles.push({
              x: bird.x + 8, y: bird.y + (Math.random() - 0.5) * 16,
              vx: 3.5 + Math.random() * 2, vy: (Math.random() - 0.5) * 2,
              life: 18, maxLife: 18,
              color: i % 2 === 0 ? "#fde047" : "#ffffff",
              kind: "royal", size: 4.5
            });
          }
        }
      } else if (id === "pixelOverlord") {
        const curEra = skinForms.pixelOverlord || "8bit";
        let pColors = ["#9bbc0f", "#306230"];
        let swColor = "#9bbc0f";
        if (curEra === "16bit") {
          pColors = ["#fde047", "#dc2626"];
          swColor = "#fde047";
        } else if (curEra === "neon") {
          pColors = ["#00f5d4", "#ff2a85"];
          swColor = "#ff2a85";
        } else if (curEra === "glitch") {
          pColors = ["#ff0055", "#00ffcc", "#ffffff"];
          swColor = "#00ffcc";
        }

        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 18, maxLife: 18, color: swColor, kind: "pixelShockwave", size: 14
        });
        if (curEra === "neon") {
          particles.push({
            x: bird.x, y: bird.y, vx: 0, vy: 0,
            life: 22, maxLife: 22, color: "#00f5d4", kind: "pixelShockwave", size: 22
          });
        }

        const count = 7;
        for (let i = 0; i < count; i++) {
          const ang = Math.PI - 0.6 + (i / (count - 1)) * 1.2;
          const spd = 2.2 + Math.random() * 2.0;
          let vx = Math.cos(ang) * spd;
          let vy = Math.sin(ang) * spd;
          if (curEra === "glitch" && i % 2 === 0) {
            vx += (Math.random() - 0.5) * 2;
            vy += (Math.random() - 0.5) * 2;
          }
          particles.push({
            x: bird.x - 8, y: bird.y + (Math.random() - 0.5) * 12,
            vx, vy,
            life: 18 + Math.random() * 8, maxLife: 26,
            color: pColors[i % pColors.length],
            kind: "pixel", size: 3.5
          });
        }
      } else if (id === "cyberPrime") {
        const isNemesis = skinForms.cyberPrime === "nemesis";
        const jetCol = isNemesis ? "#a855f7" : "#38bdf8";
        const subCol = isNemesis ? "#ef4444" : "#f59e0b";
        particles.push({
          x: bird.x - 10, y: bird.y, vx: -1.6, vy: 0,
          life: 20, maxLife: 20, color: jetCol, subColor: subCol,
          kind: isNemesis ? "cyberDarkRift" : "cyberMatrixGrid", size: 0.9, rot: 0
        });
        particles.push({
          x: bird.x - 10, y: bird.y, vx: -1.0, vy: 0,
          life: 18, maxLife: 18, color: jetCol, kind: "shockwave", size: 18
        });
        for (let i = 0; i < 16; i++) {
          const stack = i % 2 === 0 ? -8 : 6;
          particles.push({
            x: bird.x - 14, y: bird.y + stack + (Math.random() - 0.5) * 6,
            vx: -4.0 - Math.random() * 2.6, vy: (Math.random() - 0.5) * 1.8,
            life: 18 + Math.random() * 10, maxLife: 28,
            color: i % 3 === 0 ? "#ffffff" : (i % 2 === 0 ? jetCol : subCol),
            kind: i % 3 === 0 ? "bolt" : (i % 2 === 0 ? "vaporStreak" : "spark"),
            seed: i + 5, length: 18 + Math.random() * 12,
            size: i % 3 === 0 ? 10 : 3.4
          });
        }
      } else if (id === "kitsuneSpirit") {
        const isCrimson = skinForms.kitsuneSpirit === "crimson";
        const c1 = isCrimson ? "#ef4444" : "#38bdf8";
        const c2 = isCrimson ? "#f97316" : "#fef08a";
        particles.push({
          x: bird.x - 8, y: bird.y, vx: -1.5, vy: 0, life: 22, maxLife: 22,
          color: c1, subColor: c2,
          kind: isCrimson ? "crimsonMoonSlash" : "kitsunePetalSeal", size: 0.9, rot: 0
        });
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x - 14, y: bird.y + (Math.random() - 0.5) * 16,
            vx: -3.2 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.4,
            life: 20 + Math.random() * 8, maxLife: 28, color: i % 2 === 0 ? c1 : c2, kind: i % 3 === 0 ? "star" : "ember", size: 4.0
          });
        }
      } else if (id === "celestialFallen") {
        const isDemon = skinForms.celestialFallen === "demon";
        const c1 = isDemon ? "#dc2626" : "#fde047";
        const c2 = isDemon ? "#f97316" : "#ffffff";
        particles.push({
          x: bird.x - 6, y: bird.y, vx: -1.4, vy: 0, life: 22, maxLife: 22,
          color: c1, subColor: c2,
          kind: isDemon ? "infernoCrackBurst" : "seraphHaloBurst", size: 0.9, rot: 0
        });
        if (isDemon) {
          particles.push({ x: bird.x - 10, y: bird.y, vx: -2.2, vy: 0.4, life: 22, maxLife: 22, color: "#1c0505", kind: "inkCloud", size: 16 });
        }
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x - 10, y: bird.y + (Math.random() - 0.5) * 18,
            vx: -3.0 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.6,
            life: 22 + Math.random() * 8, maxLife: 30, color: i % 2 === 0 ? c1 : c2, kind: isDemon ? "ember" : "feather", size: 4.2
          });
        }
      } else if (id === "twinDragon") {
        const isObs = skinForms.twinDragon === "obsidian";
        const c1 = isObs ? "#a855f7" : "#10b981";
        const c2 = isObs ? "#f43f5e" : "#fde047";
        particles.push({
          x: bird.x - 8, y: bird.y, vx: -1.5, vy: 0, life: 22, maxLife: 22,
          color: c1, subColor: c2,
          kind: isObs ? "voidFangTear" : "taijiWaveBurst", size: 0.9, rot: 0
        });
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x - 12, y: bird.y + Math.sin(i) * 8,
            vx: -3.5 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.5,
            life: 20 + Math.random() * 8, maxLife: 28, color: i % 2 === 0 ? c1 : c2, kind: i % 3 === 0 ? "bolt" : "star", seed: i + 2, size: 5.5
          });
        }
      } else if (id === "shinobiShogun") {
        const isOni = skinForms.shinobiShogun === "oni";
        const c1 = isOni ? "#ef4444" : "#38bdf8";
        const c2 = isOni ? "#fbbf24" : "#e2e8f0";
        particles.push({
          x: bird.x - 6, y: bird.y, vx: isOni ? 3.5 : -1.4, vy: 0, life: 20, maxLife: 20,
          color: c1, subColor: c2,
          kind: isOni ? "shogunInkCleave" : "shinobiWindVortex", size: 0.9, rot: 0
        });
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x - 12, y: bird.y + (Math.random() - 0.5) * 14,
            vx: -3.8 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.4,
            life: 18 + Math.random() * 8, maxLife: 26, color: i % 2 === 0 ? c1 : c2, kind: i % 2 === 0 ? "slash" : "spark", size: 6.5
          });
        }
      } else if (id === "anubisHorus") {
        const isAnubis = skinForms.anubisHorus === "anubis";
        const c1 = isAnubis ? "#8b5cf6" : "#fbbf24";
        const c2 = isAnubis ? "#2dd4bf" : "#ffffff";
        particles.push({
          x: bird.x - 8, y: bird.y, vx: -1.4, vy: 0, life: 22, maxLife: 22,
          color: c1, subColor: c2,
          kind: isAnubis ? "anubisSoulVortex" : "horusSunGlyph", size: 0.9, rot: 0
        });
        if (isAnubis) {
          particles.push({ x: bird.x - 12, y: bird.y, vx: -2.0, vy: 0, life: 22, maxLife: 22, color: "#1e1b4b", kind: "inkCloud", size: 16 });
        }
        for (let i = 0; i < 10; i++) {
          particles.push({
            x: bird.x - 12, y: bird.y + (Math.random() - 0.5) * 16,
            vx: -3.2 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.5,
            life: 20 + Math.random() * 8, maxLife: 28, color: i % 2 === 0 ? c1 : c2, kind: "royal", size: 4.2
          });
        }
      }
    }

    function flap() {
      const p = currentPhysics();
      bird.velocity = selectedMode === "tapGlide" ? p.flapStrength * 0.88 : p.flapStrength;
      triggerSkinFlapSkill();

      if (selectedMode === "roguelike" && getRogueLv("ghostTrail") > 0) {
        const lv = getRogueLv("ghostTrail");
        const orbLife = lv >= 2 ? 150 : 90;
        if (rogueGhostOrbs.length >= 16) rogueGhostOrbs.shift();
        rogueGhostOrbs.push({
          x: bird.x - 10,
          y: bird.y,
          life: orbLife,
          maxLife: orbLife,
          radius: 18
        });
        if (getRogueLv("mythicShadowLegion") > 0) {
          if (rogueCloneAlive) {
            rogueGhostOrbs.push({
              x: bird.x - 10,
              y: rogueCloneY,
              life: orbLife,
              maxLife: orbLife,
              radius: 18
            });
          }
          if (rogueClone2Alive) {
            rogueGhostOrbs.push({
              x: bird.x - 10,
              y: rogueClone2Y,
              life: orbLife,
              maxLife: orbLife,
              radius: 18
            });
          }
        }
      }

      // Giật mình tản đàn khi vỗ cánh ở Map Đáy Đại Dương
      if (window.RogueCore.isMapMechanicActive(selectedMode) && selectedMap === "abyssalSea" && fishList.length > 0) {
        for (const f of fishList) {
          const dx = f.x - bird.x;
          const dy = f.y - bird.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 95) {
            const angle = dist < 1 ? Math.random() * Math.PI * 2 : 0;
            const nx = dist < 1 ? Math.cos(angle) : dx / dist;
            const ny = dist < 1 ? Math.sin(angle) : dy / dist;
            const push = (1 - dist / 95) * 6.5 + 2.0;
            f.scatterVx += nx * push;
            f.scatterVy += ny * push * 1.15;
          }
        }
      }
    }

    function spawnBoss(round = 1) {
      bossRound = round;
      const typeIndex = (round - 1) % BOSS_TYPES.length;
      const typeConfig = BOSS_TYPES[typeIndex];
      const hpMultiplier = 1 + (round - 1) * 0.28 + Math.max(0, round - 5) * 0.08;
      const mobileHpScale = W <= 600 ? 0.85 : 1.0;
      const maxHp = Math.round(typeConfig.baseHp * hpMultiplier * mobileHpScale);
      const targetX = W > 600 ? W - 135 : W - 62;
      const entryX = W + 110;
      const baseY = Math.round(groundY * 0.44);

      boss = {
        type: typeConfig.id,
        name: typeConfig.name,
        round: round,
        hp: maxHp,
        maxHp: maxHp,
        targetX: targetX,
        entryX: entryX,
        hitFlash: 0,
        recoilX: 0,
        deathTimer: 0,
        jawOpen: 0,
        chargeTimer: 0,
        turretAngle: Math.PI,
        laserPhase: 0,
        x: entryX,
        baseY: baseY,
        y: baseY,
        radius: W <= 600 ? 36 : 44,
        defeated: false,
        stunTimer: 0,
        skillCooldown: 90,
        skillStep: 0,
        laserWarnTimer: 0,
        laserActiveTimer: 0,
        laserY: baseY,
        rifts: [],
        hazards: [],
        supernovaTimer: 0,
        windPushTimer: 0,
        chronoWave2Timer: 0,
        webDebuff: 0,
        isChargingFireball: false,
        castAnimTimer: 0,     // Hoạt ảnh lấy đà cơ thể trước khi ra chiêu (18..24 frames)
        clawWavesLeft: 0,     // Số vệt Nhật Thực Hỏa Trảo còn lại (solarEmperor)
        clawWaveTimer: 0      // Khoảng nghỉ 22 frames giữa các vệt Hỏa Trảo
      };
    }

    function devKillCurrentBoss() {
      if (!devMode || state !== "playing" || selectedMode !== "bossRaid" || !boss || boss.defeated) return;
      boss.hp = 0;
      boss.defeated = true;
      boss.deathTimer = 36;
      bossDefeatedTimer = 90;
      bossProjectiles = [];
      boss.rifts = [];
      boss.hazards = [];
      boss.supernovaTimer = 0;
      boss.windPushTimer = 0;
      boss.chronoWave2Timer = 0;
      boss.laserWarnTimer = 0;
      boss.laserActiveTimer = 0;
      boss.isChargingFireball = false;
      boss.chargeTimer = 0;
      boss.jawOpen = 0;
      boss.castAnimTimer = 0;
      boss.clawWavesLeft = 0;
      boss.clawWaveTimer = 0;
      screenShake = 14;
      score += 1;
      wallet += 30;
      saveCollection();
      if (score > bestScore) {
        bestScore = score;
        saveBestScore();
      }
      if (score > allTimeBest) {
        allTimeBest = score;
        saveAllTimeBest();
        checkAchievementUnlocks();
      }

      makeParticles(boss.x, boss.y, boss.color || "#ef4444", "spark", 20);
      makeParticles(boss.x, boss.y, "#fde047", "star", 16);
      makeParticles(boss.x, boss.y, "#ffffff", "pixel", 18);
      particles.push({
        x: boss.x, y: boss.y, vx: 0, vy: 0,
        life: 30, maxLife: 30,
        color: "#f59e0b", kind: "shockwave", size: 24
      });
      floatingTexts.push({ x: boss.x, y: boss.y - 20, text: "⚡ DEV KILL!", color: "#fde047", life: 50, maxLife: 50, vy: -1.2 });
    }

    function spawnTunnel(customX, isFirst = false) {
      const cfg = TUNNEL_SETTINGS[selectedLevel] || TUNNEL_SETTINGS.normal;
      const tLen = Math.round(cfg.minLen + Math.random() * (cfg.maxLen - cfg.minLen));
      const rawMinY = 95;
      const rawMaxY = Math.max(rawMinY + 20, groundY - cfg.gap - 95);
      const midY = (rawMinY + rawMaxY) / 2;
      const minY = rawMaxY - rawMinY > 340 ? Math.round(midY - 170) : rawMinY;
      const maxY = rawMaxY - rawMinY > 340 ? Math.round(midY + 170) : rawMaxY;
      const lastTunnel = tunnels[tunnels.length - 1];

      let gapY;
      if (isFirst || !lastTunnel) {
        const centered = bird.y - cfg.gap / 2 + (Math.random() - 0.5) * 60;
        gapY = Math.round(Math.max(minY, Math.min(maxY, centered)));
      } else {
        const minClampedY = Math.max(minY, lastTunnel.gapY - cfg.maxDeltaY);
        const maxClampedY = Math.min(maxY, lastTunnel.gapY + cfg.maxDeltaY);
        gapY = Math.round(minClampedY + Math.random() * (maxClampedY - minClampedY));
      }

      const spawnX = customX !== undefined ? customX : W + 50;
      const nextGap = Math.round(cfg.nextGapMin + Math.random() * (cfg.nextGapMax - cfg.nextGapMin));
      const numRings = tLen > 320 ? 3 : 2;
      const isMoving = selectedMap === "hell" && !isFirst && Math.random() < 0.45;
      const isBreathing = selectedMap === "mysticForest" && !isFirst && Math.random() < 0.45;
      const hasBoostRing = selectedMap === "spaceStation" && !isFirst && Math.random() < 0.40;

      const tunnel = {
        x: spawnX,
        length: tLen,
        gapY: gapY,
        baseGapY: gapY,
        gap: cfg.gap,
        baseGap: cfg.gap,
        centerY: gapY + cfg.gap / 2,
        nextGap: nextGap,
        scored: false,
        totalRings: numRings,
        collectedRings: 0,
        isMoving,
        moveAmp: isMoving ? 18 : 0,
        moveSpeed: isMoving ? 0.028 : 0,
        movePhase: Math.random() * Math.PI * 2,
        isBreathing,
        breathPhase: Math.random() * Math.PI * 2,
        isClosingNearMin: false
      };
      tunnels.push(tunnel);

      // 2–3 Vòng Năng Lượng Trong Hầm
      for (let i = 0; i < numRings; i++) {
        const ringX = tunnel.x + (i + 1) * (tLen / (numRings + 1));
        const ringY = gapY + cfg.gap / 2;
        tunnelRings.push({
          x: ringX,
          y: ringY,
          offsetY: 0,
          radius: 12,
          tunnel: tunnel,
          isBoost: hasBoostRing && i === numRings - 1,
          collected: false
        });
      }

      // Luồng Gió Xoáy Giữa Hầm Trước & Hầm Mới (hướng hỗ trợ theo chênh lệch độ cao)
      if (lastTunnel && !isFirst) {
        const corridorStart = lastTunnel.x + lastTunnel.length;
        const dy = gapY - lastTunnel.gapY;
        const dir = dy < -50 ? "up" : (dy > 50 ? "down" : (Math.random() < 0.5 ? "up" : "down"));
        gusts.push({
          x: Math.round(corridorStart + (spawnX - corridorStart - 52) / 2),
          width: 52,
          dir
        });
      }
    }

    function seedInitialTunnels() {
      if (selectedMode !== "tapGlide") return;
      const firstX = Math.round(Math.min(W + 50, bird.x + (W >= 720 ? 340 : 260)));
      spawnTunnel(firstX, true);
      while (tunnels.length > 0) {
        const last = tunnels[tunnels.length - 1];
        const nextX = last.x + last.length + last.nextGap;
        if (nextX > W + 50) break;
        spawnTunnel(nextX, false);
      }
    }

    function resetBonusState() {
      nextBonusScore = BONUS_TRIGGER_SCORE;
      bonusPhase = "none";
      bonusTimer = 0;
      bonusCoinsEarned = 0;
      bonusMaxDuration = BONUS_DURATION;
      portalTimer = 0;
      isJackpotPortal = false;
      jackpotMilestone = 100;
      portalTiers = ["standard", "magnet", "turbo"];
      activeBonusType = "standard";
      portalPassed = false;
      suckedObjects = [];
      screenShake = 0;
      portalFlash = 0;
      transformFlash = 0;
      postFxPulse = 0;
      fireworkTimer = 0;
    }

    function startGame(skipBriefing = false) {
      bird.x = isMobileBoss() ? 74 : (W <= 500 ? 105 : Math.round(W * 0.22));
      bird.y = Math.round(groundY * 0.48);
      bird.velocity = 0;
      bird.rotation = 0;
      isPaused = false;
      deathTimer = 0;
      hitStopTimer = 0;
      deathFlash = 0;
      deathBird = null;
      deathCause = "impact";
      pixelEraTimer = 0;

      pipes = [];
      coins = [];
      particles = [];
      afterimages = [];
      birdRibbonTrail = [];
      postFxPulse = 0;
      updrafts = [];
      windRings = [];
      hyperGates = [];
      meteors = [];
      fishList = [];
      fishSpawnTimer = 420;
      fishWarnTimer = 0;
      fishWarnY = 300;
      score = 0;
      spawnDistance = 0;
      effectTimer = 0;
      afterimageTimer = 0;
      flapPulse = 0;
      state = "playing";

      rogueFloor = 1;
      roguePipesCleared = 0;
      rogueDraftCards = [];
      rogueInputLock = 0;
      rogueRestartLock = 0;
      rogueWaitingResume = false;
      rogueHoverCardIndex = -1;
      roguePreviewMythicId = null;
      rogueDraftInfoBounds = [];
      canvas.style.cursor = "default";
      rogueStacks = {};
      rogueMergedStacks = {};
      rogueShieldTimer = 0;
      rogueBreakerTimer = 0;
      roguePhaseCount = 0;
      roguePhaseTimer = 0;
      roguePhaseMaxTimer = 132;
      rogueHasRevive = false;
      rogueHasShield = false;
      rogueRerollLeft = 1;
      rogueMidasCount = 0;
      rogueGhostOrbs = [];
      rogueCloneY = 352;
      rogueClone2Y = 268;
      rogueCloneAlive = true;
      rogueCloneRespawnTimer = 0;
      rogueClone2Alive = true;
      rogueClone2RespawnTimer = 0;
      rogueGoldRushCount = 0;
      rogueGoldRushTimer = 0;
      rogueFreezeHazardTimer = 0;
      rogueThrownBlades = [];
      roguePhoenixReviveFloors = 0;

      heavenShield = (selectedMode === "classic" && selectedMap === "heaven");
      shieldInvuln = 0;
      magnetTimer = 0;
      hyperTimer = 0;
      updraftSpawnTimer = 150;
      meteorSpawnTimer = 220;

      // Khởi tạo trạng thái Chế độ chơi
      isHoldingInput = false;
      holdDuration = 0;
      boss = null;
      bossRound = 1;
      bossDefeatedTimer = 0;
      bossProjectiles = [];
      playerProjectiles = [];
      shockGems = [];
      cyberWarpTimer = 0;
      cyberWarpPipesLeft = 0;
      inspectedRogueCardId = null;
      playerShootTimer = 72;
      gemSpawnTimer = 180;
      if (selectedMode === "bossRaid") {
        spawnBoss(1);
      }

      tunnels = [];
      tunnelRings = [];
      gusts = [];
      tunnelsCleared = 0;
      tunnelShield = (selectedMode === "tapGlide" && selectedMap === "heaven");
      tunnelBoostTimer = 0;
      tunnelGlitchTimer = 0;
      tunnelGlitchCooldown = 660;
      tunnelSlowTimer = 0;
      if (selectedMode === "tapGlide") {
        seedInitialTunnels();
      }
      divePhase = "aiming";
      diveAimPhase = 0;
      diveChargeTimer = 0;
      divePendingMeter = null;
      diveLaunchAnimTimer = 0;
      diveBlastFlashTimer = 0;
      diveBlastAngle = -0.78;
      diveCannonHopY = 0;
      diveCannonHopVy = 0;
      diveVx = 0;
      diveDistance = 0;
      diveCamY = 0;
      diveCamZoom = 1;
      diveCamLeadX = 0;
      diveRocketTimer = 0;
      diveLaunchQuality = "";
      diveUpgradeModalOpen = false;
      diveCannonRecoil = 0;
      diveCannonAngle = -0.78;
      diveCannonWorldX = bird.x - 16;
      diveBestFlagPassed = false;
      diveRunStartBest = bestScore;
      diveOpenedChests = [];
      diveDebris = [];
      diveRingBursts = [];
      diveSmokeRings = [];
      bounceObjects = [];
      bounceRings = [];
      bounceCoins = [];
      bounceCombo = 0;
      diveBestCombo = 0;
      diveSlamActive = false;
      diveCooldown = 0;
      padsCleared = 0;
      diveNextGroundX = 0;
      if (selectedMode === "diveBounce") {
        tryLockDiveLandscape(true);
        resizeCanvas();
        seedInitialDiveWorld();
      }

      warpGates = [];
      blackoutCooldown = 900;
      blackoutTimer = 0;
      magicFruits = [];
      shrinkTimer = 0;
      timeBubbles = [];
      slowMoTimer = 0;
      streetLightPhase = "green";
      streetLightTimer = 420;
      streetNextPhase = "red";
      metroTickets = [];
      floatingTexts = [];
      bossRage = 0;
      overdriveTimer = 0;
      bossShield = false;
      shieldOrbs = [];
      shieldOrbTimer = 1140;
      bounceCaps = [];
      rewindCharges = 0;
      rewindBubbleCount = 0;
      rewindHistory = [];
      rewindSampleTimer = 0;
      pendulums = [];

      resetBonusState();
      seedInitialPipes();
      if (!skipBriefing) {
        state = "ready";
      } else {
        state = "playing";
        if (selectedMode === "diveBounce") {
          divePhase = "aiming";
          diveVx = 0;
          bird.y = groundY - 36 + Math.sin(diveCannonAngle) * 20;
          bird.velocity = 0;
          bird.rotation = diveCannonAngle;
        } else {
          flap();
        }
      }
    }

    function launchFromReady(isHolding = false) {
      if (state !== "ready") return;
      if (rogueWaitingResume) {
        rogueWaitingResume = false;
        shieldInvuln = Math.max(shieldInvuln, 55);
        rogueRestartLock = 30;
      }
      state = "playing";
      if (selectedMode === "diveBounce") {
        tryLockDiveLandscape(true);
        resizeCanvas();
        divePhase = "aiming";
        diveVx = 0;
        bird.y = groundY - 36 + Math.sin(diveCannonAngle) * 20;
        bird.velocity = 0;
        bird.rotation = diveCannonAngle;
        return;
      }
      if (selectedMode === "tapGlide" && isHolding) {
        isHoldingInput = true;
        holdDuration = 0;
      }
      flap();
    }

    function goHome() {
      deathTimer = 0;
      hitStopTimer = 0;
      deathFlash = 0;
      deathBird = null;
      deathCause = "impact";
      pipes = [];
      coins = [];
      particles = [];
      afterimages = [];
      birdRibbonTrail = [];
      postFxPulse = 0;
      updrafts = [];
      windRings = [];
      hyperGates = [];
      meteors = [];
      fishList = [];
      fishSpawnTimer = 420;
      fishWarnTimer = 0;
      boss = null;
      bossProjectiles = [];
      playerProjectiles = [];
      shockGems = [];
      cyberWarpTimer = 0;
      cyberWarpPipesLeft = 0;
      inspectedRogueCardId = null;
      tunnels = [];
      tunnelRings = [];
      gusts = [];
      tunnelsCleared = 0;
      tunnelShield = false;
      tunnelBoostTimer = 0;
      tunnelGlitchTimer = 0;
      tunnelGlitchCooldown = 660;
      tunnelSlowTimer = 0;
      isHoldingInput = false;
      holdDuration = 0;
      divePhase = "aiming";
      diveAimPhase = 0;
      diveChargeTimer = 0;
      divePendingMeter = null;
      diveLaunchAnimTimer = 0;
      diveBlastFlashTimer = 0;
      diveBlastAngle = -0.78;
      diveCannonHopY = 0;
      diveCannonHopVy = 0;
      diveVx = 0;
      diveDistance = 0;
      diveCamY = 0;
      diveCamZoom = 1;
      diveCamLeadX = 0;
      divePortraitOverride = false;
      diveRocketTimer = 0;
      tryUnlockOrientation();
      diveLaunchQuality = "";
      diveUpgradeModalOpen = false;
      diveCannonRecoil = 0;
      diveCannonAngle = -0.78;
      diveCannonWorldX = bird.x - 16;
      diveBestFlagPassed = false;
      diveRunStartBest = 0;
      diveOpenedChests = [];
      diveDebris = [];
      diveRingBursts = [];
      diveSmokeRings = [];
      bounceObjects = [];
      bounceRings = [];
      bounceCoins = [];
      bounceCombo = 0;
      diveBestCombo = 0;
      diveSlamActive = false;
      diveCooldown = 0;
      padsCleared = 0;
      diveNextGroundX = 0;

      rogueFloor = 1;
      roguePipesCleared = 0;
      rogueDraftCards = [];
      rogueInputLock = 0;
      rogueRestartLock = 0;
      rogueHoverCardIndex = -1;
      roguePreviewMythicId = null;
      rogueDraftInfoBounds = [];
      canvas.style.cursor = "default";
      rogueStacks = {};
      rogueMergedStacks = {};
      rogueShieldTimer = 0;
      rogueBreakerTimer = 0;
      roguePhaseCount = 0;
      roguePhaseTimer = 0;
      roguePhaseMaxTimer = 132;
      rogueHasRevive = false;
      rogueHasShield = false;
      rogueRerollLeft = 1;
      rogueMidasCount = 0;
      rogueGhostOrbs = [];
      rogueCloneY = 352;
      rogueClone2Y = 268;
      rogueCloneAlive = true;
      rogueCloneRespawnTimer = 0;
      rogueClone2Alive = true;
      rogueClone2RespawnTimer = 0;
      rogueGoldRushCount = 0;
      rogueGoldRushTimer = 0;
      rogueFreezeHazardTimer = 0;
      rogueThrownBlades = [];
      roguePhoenixReviveFloors = 0;
      rogueWaitingResume = false;
      state = "menu";
      resizeCanvas();
      bird.x = W <= 500 ? 105 : Math.round(W * 0.22);
      bird.y = Math.round(groundY * 0.48);
      bird.velocity = 0;
      isPaused = false;
      showExitConfirm = false;
      heavenShield = false;
      shieldInvuln = 0;
      magnetTimer = 0;
      hyperTimer = 0;
      warpGates = [];
      blackoutCooldown = 900;
      blackoutTimer = 0;
      magicFruits = [];
      shrinkTimer = 0;
      timeBubbles = [];
      slowMoTimer = 0;
      streetLightPhase = "green";
      streetLightTimer = 420;
      streetNextPhase = "red";
      metroTickets = [];
      floatingTexts = [];
      bossRage = 0;
      overdriveTimer = 0;
      bossShield = false;
      shieldOrbs = [];
      shieldOrbTimer = 1140;
      bounceCaps = [];
      rewindCharges = 0;
      rewindBubbleCount = 0;
      rewindHistory = [];
      rewindSampleTimer = 0;
      pendulums = [];
      resetBonusState();
    }

    function saveBestScore() {
      if (devMode) return;
      try {
        localStorage.setItem(bestScoreKey(), String(bestScore));
      } catch {
        // Bỏ qua.
      }
    }

    function syncHighScores(prevScore) {
      if (score > bestScore) {
        bestScore = score;
        saveBestScore();
      }
      if (score > allTimeBest) {
        allTimeBest = score;
        saveAllTimeBest();
        checkAchievementUnlocks();
      }
      if (window.RogueCore.isMapMechanicActive(selectedMode) && selectedMap === "clockworkRealm" && prevScore !== undefined) {
        if (Math.floor(score / 15) > Math.floor(prevScore / 15)) {
          rewindCharges = 1;
        }
      }
    }

    function hitTest(x, y, box) {
      return (
        x >= box.x &&
        x <= box.x + box.w &&
        y >= box.y &&
        y <= box.y + box.h
      );
    }

    function armBackTrap(force = false) {
      if (!window.history || typeof window.history.pushState !== "function") return;
      if (backTrapArmed && !force) return;
      try {
        if (!backTrapArmed) {
          window.history.replaceState({ flappyBackGuard: "root" }, "");
        }
        window.history.pushState({ flappyBackGuard: "trap" }, "");
        backTrapArmed = true;
      } catch {
        // Bỏ qua.
      }
    }

    function handleBackAction() {
      if (diveUpgradeModalOpen) {
        diveUpgradeModalOpen = false;
        return "handled";
      }
      if (showExitConfirm) {
        showExitConfirm = false;
        return "handled";
      }
      if (isPaused) {
        isPaused = false;
        inspectedRogueCardId = null;
        return "handled";
      }
      if (state === "rogueDraft" && roguePreviewMythicId) {
        roguePreviewMythicId = null;
        return "handled";
      }
      if (state === "shop") {
        state = "menu";
        return "handled";
      }
      if (state === "ready" || state === "playing" || state === "dying" || state === "over" || state === "rogueDraft") {
        goHome();
        return "handled";
      }
      if (state === "menu") {
        showExitConfirm = true;
        return "confirm";
      }
      return "handled";
    }

    function handlePointer(event) {
      if (event && event.preventDefault) event.preventDefault();
      if (event && event.pointerType === "mouse" && event.button !== 0) return;
      armBackTrap();
      activePointers.add(event.pointerId);

      // Chạm 2 ngón tay cùng lúc -> Đổi dạng Skin 2 Dạng (không bị vỗ cánh nhầm)
      if (activePointers.size === 2) {
        toggleDualForm();
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (W / rect.width);
      const y = (event.clientY - rect.top) * (H / rect.height);

      if (showExitConfirm) {
        if (hitTest(x, y, exitConfirmQuitBounds)) {
          showExitConfirm = false;
          allowAppExit = true;
          try {
            if (window.history && typeof window.history.go === "function") {
              window.history.go(-2);
            }
          } catch {}
          try {
            if (typeof window.close === "function") window.close();
          } catch {}
          return;
        }
        if (hitTest(x, y, exitConfirmStayBounds) || !hitTest(x, y, exitConfirmCardBounds)) {
          showExitConfirm = false;
          return;
        }
        return;
      }

      if (isPaused) {
        if (selectedMode === "roguelike") {
          for (const b of roguePauseCardBounds) {
            if (hitTest(x, y, b)) {
              inspectedRogueCardId = b.id;
              return;
            }
          }
        }
        if (hitTest(x, y, pauseResumeBtnBounds)) {
          isPaused = false;
          inspectedRogueCardId = null;
          return;
        }
        return;
      }

      if (state === "menu") {
        const panelX = Math.round(W / 2 - 210);

        // Chọn Chế độ chơi: 5 Mode
        for (const btn of getModeButtonRects(panelX)) {
          if (hitTest(x, y, btn)) {
            selectMode(btn.key);
            return;
          }
        }

        // Thanh chọn 5 Bản đồ: ◀ [Thẻ Map] ▶
        if (hitTest(x, y, { x: panelX + 40, y: 260, w: 48, h: 44 })) {
          cycleMap(-1);
          return;
        }
        if (hitTest(x, y, { x: panelX + 332, y: 260, w: 48, h: 44 })) {
          cycleMap(1);
          return;
        }
        if (hitTest(x, y, { x: panelX + 94, y: 260, w: 232, h: 44 })) {
          cycleMap(1);
          return;
        }

        // Chọn Cấp độ
        if (y >= 332 && y <= 376) {
          if (x >= panelX + 40 && x < panelX + 146) selectLevel("easy");
          else if (x >= panelX + 157 && x < panelX + 263) selectLevel("normal");
          else if (x >= panelX + 274 && x <= panelX + 380) selectLevel("hard");
          return;
        }

        if (hitTest(x, y, { x: panelX + 100, y: 394, w: 220, h: 46 })) {
          startGame();
          return;
        }

        if (hitTest(x, y, { x: panelX + 100, y: 448, w: 220, h: 42 })) {
          shopPage = 0;
          state = "shop";
          return;
        }

        // Dev shortcut ẩn: chạm vào biểu tượng chim ở sảnh để mở khóa toàn bộ skin
        if (hitTest(x, y, { x: panelX + 178, y: 496, w: 64, h: 56 })) {
          for (const id of Object.keys(skins)) {
            ownedSkins.add(id);
          }
          saveCollection();
        }
        return;
      }

      if (state === "shop") {
        const isPC = W >= 820;
        const shopW = isPC ? 780 : W - 32;
        const shopX = isPC ? Math.round((W - 780) / 2) : 16;
        const navLeftX = isPC ? shopX + 28 : 32;
        const navRightX = isPC ? shopX + shopW - 100 : W - 104;
        const perPage = getSkinsPerPage();
        const totalPages = getTotalShopPages();
        const regularPages = getRegularShopPages();

        if (hitTest(x, y, { x: navLeftX, y: 552, w: 72, h: 42 })) {
          shopPage = (shopPage - 1 + totalPages) % totalPages;
          return;
        }

        if (hitTest(x, y, { x: navRightX, y: 552, w: 72, h: 42 })) {
          shopPage = (shopPage + 1) % totalPages;
          return;
        }

        if (hitTest(x, y, { x: Math.round(W / 2 - 110), y: 606, w: 220, h: 48 })) {
          state = "menu";
          return;
        }

        if (shopPage >= regularPages) {
          const specialSkinId = specialSkins[shopPage - regularPages];
          const btnW = isPC ? 320 : 272;
          const btnX = Math.round((W - btnW) / 2);

          // Nút Đổi dạng xem trước (E)
          if (hitTest(x, y, { x: btnX, y: 414, w: btnW, h: 40 })) {
            toggleDualForm(specialSkinId);
            return;
          }
          // Nút Mua / Chọn skin
          if (hitTest(x, y, { x: btnX, y: 466, w: btnW, h: 46 })) {
            if (ownedSkins.has(specialSkinId)) {
              equippedSkin = specialSkinId;
              saveCollection();
            } else if (!skins[specialSkinId].unlockScore && wallet >= skins[specialSkinId].price) {
              wallet -= skins[specialSkinId].price;
              ownedSkins.add(specialSkinId);
              equippedSkin = specialSkinId;
              saveCollection();
            }
            return;
          }
          return;
        }

        const startIndex = shopPage * perPage;
        const pageSkins = regularSkins.slice(startIndex, startIndex + perPage);

        if (isPC) {
          const cardW = 175;
          const cardH = 160;
          const colGap = 13;
          for (let i = 0; i < pageSkins.length; i++) {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const cx = shopX + 20 + col * (cardW + colGap);
            const cy = 152 + row * (cardH + 18);
            if (hitTest(x, y, { x: cx, y: cy, w: cardW, h: cardH })) {
              const id = pageSkins[i];
              if (ownedSkins.has(id)) {
                equippedSkin = id;
                saveCollection();
              } else if (!skins[id].unlockScore && wallet >= skins[id].price) {
                wallet -= skins[id].price;
                ownedSkins.add(id);
                equippedSkin = id;
                saveCollection();
              }
              return;
            }
          }
        } else {
          const cardWidth = 181;
          const cardHeight = 122;
          const cardXs = [22, 217];
          const cardYs = [152, 286, 420];

          for (let i = 0; i < pageSkins.length; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const box = {
              x: cardXs[col],
              y: cardYs[row],
              w: cardWidth,
              h: cardHeight
            };

            if (hitTest(x, y, box)) {
              const id = pageSkins[i];
              if (ownedSkins.has(id)) {
                equippedSkin = id;
                saveCollection();
              } else if (!skins[id].unlockScore && wallet >= skins[id].price) {
                wallet -= skins[id].price;
                ownedSkins.add(id);
                equippedSkin = id;
                saveCollection();
              }
              return;
            }
          }
        }
        return;
      }

      const homeButton = { x: 16, y: 14, w: 56, h: 48 };
      const pauseButton = { x: W - 134, y: 14, w: 50, h: 48 };
      const restartButton = { x: W - 72, y: 14, w: 56, h: 48 };

      if (needsDiveLandscapeRotate()) {
        if (hitTest(x, y, homeButton)) {
          goHome();
          return;
        }
        const rot = getDiveRotateOverlayRects();
        if (hitTest(x, y, rot.lockBtn)) {
          tryLockDiveLandscape(true);
          resizeCanvas();
          return;
        }
        if (hitTest(x, y, rot.skipBtn)) {
          divePortraitOverride = true;
          return;
        }
        return;
      }

      if (state === "ready") {
        if (hitTest(x, y, homeButton)) {
          goHome();
          return;
        }
        if (rogueWaitingResume && hitTest(x, y, restartButton)) {
          startGame(true);
          return;
        }
        launchFromReady(true);
        return;
      }

      if (state === "rogueDraft") {
        if (roguePreviewMythicId) {
          roguePreviewMythicId = null;
          return;
        }
        for (const infoBtn of rogueDraftInfoBounds) {
          if (hitTest(x, y, infoBtn)) {
            roguePreviewMythicId = infoBtn.mythicId;
            return;
          }
        }
        if (rogueInputLock > 0) return;
        const rBtn = getRogueRerollButtonBounds();
        if (hitTest(x, y, rBtn)) {
          if (rogueRerollLeft > 0) {
            rogueRerollLeft--;
            openRogueDraft(true);
          }
          return;
        }
        const bounds = getRogueDraftCardBounds();
        for (let i = 0; i < bounds.length; i++) {
          if (hitTest(x, y, bounds[i])) {
            pickRogueCard(i);
            return;
          }
        }
        return;
      }

      if (state === "playing" || state === "over" || state === "dying") {
        if (hitTest(x, y, homeButton)) {
          goHome();
          return;
        }

        if (hitTest(x, y, restartButton)) {
          startGame(true);
          return;
        }
      }

      if (state === "playing") {
        if (hitTest(x, y, pauseButton)) {
          isPaused = true;
          inspectedRogueCardId = null;
          isHoldingInput = false;
          holdDuration = 0;
          return;
        }
      }

      if (state === "dying") {
        if (deathTimer < 24) {
          startGame(true);
        }
        return;
      }

      if (state === "playing") {
        if (selectedMode === "diveBounce" && diveUpgradeModalOpen) {
          const modal = getDiveUpgradeModalRects();
          if (hitTest(x, y, modal.closeBtn) || !hitTest(x, y, modal.panel)) {
            diveUpgradeModalOpen = false;
            return;
          }
          for (const row of modal.rows) {
            if (hitTest(x, y, row.btn)) {
              buyDiveUpgrade(row.key);
              return;
            }
          }
          return;
        }
        if (devMode && selectedMode === "bossRaid" && boss && !boss.defeated) {
          const devKillBtn = { x: 16, y: groundY - 56, w: 112, h: 38 };
          if (hitTest(x, y, devKillBtn)) {
            devKillCurrentBoss();
            return;
          }
        }

        if (selectedMode === "tapGlide") {
          if (!isHoldingInput) {
            isHoldingInput = true;
            holdDuration = 0;
            flap();
          }
        } else if (selectedMode === "diveBounce") {
          if (divePhase === "aiming" && hitTest(x, y, getDiveUpgradeToggleRect())) {
            diveUpgradeModalOpen = true;
            return;
          }
          triggerDiveSlam();
        } else {
          flap();
        }
        return;
      }

      if (state === "over") {
        if (selectedMode === "diveBounce") {
          if (diveUpgradeModalOpen) {
            const modal = getDiveUpgradeModalRects();
            if (hitTest(x, y, modal.closeBtn) || !hitTest(x, y, modal.panel)) {
              diveUpgradeModalOpen = false;
              return;
            }
            for (const row of modal.rows) {
              if (hitTest(x, y, row.btn)) {
                buyDiveUpgrade(row.key);
                return;
              }
            }
            return;
          }
          if (hitTest(x, y, getDiveUpgradeToggleRect())) {
            diveUpgradeModalOpen = true;
            return;
          }
        }
        const panelX = Math.round(W / 2 - 210);
        const goBtnY = getGameOverPanelY() + 175;
        if (hitTest(x, y, { x: panelX + 52, y: goBtnY, w: 145, h: 52 })) {
          startGame(true);
          return;
        }

        if (hitTest(x, y, { x: panelX + 218, y: goBtnY, w: 150, h: 52 })) {
          goHome();
        }
      }
    }

    canvas.addEventListener("pointerdown", handlePointer);
    document.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });
    armBackTrap();
    window.addEventListener("popstate", () => {
      if (allowAppExit) return;
      handleBackAction();
      armBackTrap(true);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (state !== "rogueDraft" || W < 720) {
        if (rogueHoverCardIndex !== -1) rogueHoverCardIndex = -1;
        canvas.style.cursor = "default";
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (W / rect.width);
      const y = (e.clientY - rect.top) * (H / rect.height);
      const bounds = getRogueDraftCardBounds();
      let hovered = -1;
      for (let i = 0; i < bounds.length; i++) {
        if (hitTest(x, y, bounds[i])) {
          hovered = i;
          break;
        }
      }
      rogueHoverCardIndex = hovered;
      const onReroll = rogueRerollLeft > 0 && hitTest(x, y, getRogueRerollButtonBounds());
      canvas.style.cursor = (hovered !== -1 || onReroll) && rogueInputLock <= 0 ? "pointer" : "default";
    });
    const releasePointer = (e) => {
      if (e && e.pointerId !== undefined) {
        activePointers.delete(e.pointerId);
      }
      if (e && e.type === "pointerleave") {
        rogueHoverCardIndex = -1;
        canvas.style.cursor = "default";
      }
      isHoldingInput = false;
      holdDuration = 0;
    };
    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("pointerleave", releasePointer);
    window.addEventListener("blur", () => {
      activePointers.clear();
      isHoldingInput = false;
      holdDuration = 0;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        activePointers.clear();
        isHoldingInput = false;
        holdDuration = 0;
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
      }

      if (event.code === "KeyK") {
        devKillCurrentBoss();
        return;
      }

      if (event.code === "KeyP") {
        if (state === "playing") {
          isPaused = !isPaused;
          isHoldingInput = false;
          holdDuration = 0;
          if (!isPaused) inspectedRogueCardId = null;
        }
        return;
      }

      if (event.code === "KeyF") {
        try {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {}
        return;
      }

      if (showExitConfirm) {
        if (event.code === "Escape" || event.code === "Space") {
          showExitConfirm = false;
        }
        return;
      }

      if (isPaused) {
        if (event.code === "Space" || event.code === "Enter" || event.code === "Escape") {
          isPaused = false;
          inspectedRogueCardId = null;
        }
        return;
      }

      if (event.code === "KeyE") {
        toggleDualForm();
        return;
      }

      if (event.code === "Escape") {
        if (diveUpgradeModalOpen) {
          diveUpgradeModalOpen = false;
          return;
        }
        handleBackAction();
        return;
      }

      if (state === "rogueDraft") {
        if (roguePreviewMythicId) {
          if (event.code === "Space" || event.code === "Enter") {
            roguePreviewMythicId = null;
          }
          return;
        }
        if (rogueInputLock > 0) return;
        if (event.code === "Digit1" && rogueDraftCards.length >= 1) {
          pickRogueCard(0);
          return;
        }
        if (event.code === "Digit2" && rogueDraftCards.length >= 2) {
          pickRogueCard(1);
          return;
        }
        if (event.code === "Digit3" && rogueDraftCards.length >= 3) {
          pickRogueCard(2);
          return;
        }
        if (event.code === "KeyR") {
          if (rogueRerollLeft > 0) {
            rogueRerollLeft--;
            openRogueDraft(true);
          }
          return;
        }
        return;
      }

      if (state === "menu") {
        if (event.code === "Digit1") selectLevel("easy");
        if (event.code === "Digit2") selectLevel("normal");
        if (event.code === "Digit3") selectLevel("hard");
        if (event.code === "ArrowLeft") cycleMap(-1);
        if (event.code === "ArrowRight") cycleMap(1);

        if (event.code === "Space" || event.code === "Enter") {
          event.preventDefault();
          startGame();
        }
        return;
      }

      if (state === "shop") {
        const totalPages = getTotalShopPages();
        if (event.code === "ArrowLeft") {
          shopPage = (shopPage - 1 + totalPages) % totalPages;
        } else if (event.code === "ArrowRight") {
          shopPage = (shopPage + 1) % totalPages;
        }
        return;
      }

      if (event.code === "KeyR") {
        if (rogueRestartLock > 0) return;
        startGame(true);
        return;
      }

      if (
        event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "Enter"
      ) {
        event.preventDefault();

        if (state === "ready") {
          if (event.repeat) return;
          launchFromReady(true);
          return;
        }

        if (state === "over") {
          if (event.repeat) return;
          startGame(true);
        } else if (state === "dying") {
          if (event.repeat) return;
          if (deathTimer < 24) {
            startGame(true);
          }
        } else if (state === "playing") {
          if (event.repeat) return;
          if (selectedMode === "tapGlide") {
            if (!isHoldingInput) {
              isHoldingInput = true;
              holdDuration = 0;
              flap();
            }
          } else if (selectedMode === "diveBounce") {
            triggerDiveSlam();
          } else {
            flap();
          }
        }
      }
    });

    document.addEventListener("keyup", (event) => {
      if (event.code === "Space" || event.code === "ArrowUp" || event.code === "Enter") {
        isHoldingInput = false;
        holdDuration = 0;
      }
    });

    function addPipe(initialX) {
      const pipeX = initialX !== undefined ? initialX : W + 25;
      let gap = getLevel().gap;
      if (selectedMode === "roguelike") {
        if (rogueFloor >= 3) {
          gap -= Math.min(24, (rogueFloor - 2) * 4);
        }
        gap = gap - (getRogueLv("riskReward") ? 14 : 0);
        gap = Math.max(120, gap);
      }
      const rawMinGapY = 105;
      const rawMaxGapY = Math.max(rawMinGapY + 20, groundY - gap - 85);
      const midGapY = (rawMinGapY + rawMaxGapY) / 2;
      const minGapY = rawMaxGapY - rawMinGapY > 300 ? Math.round(midGapY - 150) : rawMinGapY;
      const maxGapY = rawMaxGapY - rawMinGapY > 300 ? Math.round(midGapY + 150) : rawMaxGapY;
      const lastPipe = pipes[pipes.length - 1];
      let gapY;
      if (!lastPipe) {
        const targetFirstY = (bird.y || Math.round(groundY * 0.48)) - gap / 2;
        const lo = Math.max(minGapY, targetFirstY - 90);
        const hi = Math.min(maxGapY, targetFirstY + 90);
        gapY = lo + Math.random() * Math.max(1, hi - lo);
      } else {
        const lo = Math.max(minGapY, lastPipe.baseGapY - 175);
        const hi = Math.min(maxGapY, lastPipe.baseGapY + 175);
        gapY = lo + Math.random() * Math.max(1, hi - lo);
      }

      const mapMech = window.RogueCore.isMapMechanicActive(selectedMode);
      let isMoving = mapMech && selectedMap === "hell" && Math.random() < 0.55;
      let moveAmp = isMoving ? 24 + Math.random() * 18 : 0;
      let moveSpeed = isMoving ? 0.032 + Math.random() * 0.015 : 0;

      if (selectedMode === "roguelike" && rogueFloor >= 4 && !isMoving && Math.random() < 0.25) {
        isMoving = true;
        moveAmp = 20 + Math.random() * 14;
        moveSpeed = 0.028;
      }

      const isArmored = selectedMode === "roguelike" && rogueFloor >= 6 && Math.random() < 0.22;
      const isGold = selectedMode === "roguelike" && getRogueLv("mythicMidasKing") > 0 && Math.random() < 0.50;

      const pipe = {
        x: pipeX,
        gapY,
        baseGapY: gapY,
        gap,
        scored: false,
        broken: false,
        isMoving,
        moveAmp,
        moveSpeed,
        movePhase: Math.random() * Math.PI * 2,
        seed: Math.random() * 10,
        isArmored,
        isGold,
        isMidasPipe: false,
        goldAwarded: false,
        shaved: false,
        rogueGrazed: false
      };

      pipes.push(pipe);

      if (Math.random() < 0.9) {
        const isJackpot = selectedMode === "roguelike" && getRogueLv("luckyDice") > 0 && Math.random() < 0.25;
        coins.push({
          x: pipe.x + pipeWidth / 2,
          y: gapY + 32 + Math.random() * (gap - 64),
          radius: 13,
          phase: Math.random() * Math.PI * 2,
          isFire: mapMech && selectedMap === "hell",
          isJackpot
        });
      }

      // Xu Ngoại Biên (Risk Coins) cho Roguelike
      if (selectedMode === "roguelike" && Math.random() < 0.35) {
        const count = 2 + Math.floor(Math.random() * 2);
        const baseX = pipe.x + getLevel().spacing * 0.5;
        const isNearCeiling = Math.random() < 0.5;
        const riskY = isNearCeiling
          ? 48 + Math.random() * 40
          : groundY - 88 + Math.random() * 40;
        const isJackpot = getRogueLv("luckyDice") > 0 && Math.random() < 0.25;
        for (let i = 0; i < count; i++) {
          coins.push({
            x: baseX + i * 26,
            y: riskY,
            radius: 13,
            phase: Math.random() * Math.PI * 2,
            isFire: mapMech && selectedMap === "hell",
            isJackpot,
            isRiskCoin: true
          });
        }
      }

      if (mapMech && selectedMap === "heaven" && Math.random() < 0.38) {
        windRings.push({
          x: pipe.x + getLevel().spacing * 0.5,
          y: 150 + Math.random() * (groundY - 290),
          radius: 34,
          used: false
        });
      }

      // Trạm Không Gian: sinh Cổng Gia Tốc di chuyển chậm lên xuống giữa các trụ
      if (mapMech && selectedMap === "spaceStation" && Math.random() < 0.42) {
        const baseY = 170 + Math.random() * (groundY - 330);
        hyperGates.push({
          x: pipe.x + getLevel().spacing * 0.5,
          y: baseY,
          baseY,
          phase: Math.random() * Math.PI * 2,
          radius: 32,
          used: false
        });
      }

      // Cyberpunk: Cổng Dữ Liệu Dịch Chuyển (24% cơ hội)
      if (mapMech && selectedMap === "cyberCity" && Math.random() < 0.24) {
        warpGates.push({
          x: pipe.x + getLevel().spacing * 0.5,
          y: 150 + Math.random() * (groundY - 300),
          radius: 26,
          rot: 0
        });
      }

      // Rừng Ma Thuật: Nhịp Thở Rừng Già (50% co bóp) & Trái Cây Phép Thuật (35%) & Nấm Đàn Hồi (32%)
      if (mapMech && selectedMap === "mysticForest") {
        if (Math.random() < 0.50) {
          pipe.isBreathing = true;
          pipe.baseGap = gap;
          pipe.centerY = gapY + gap / 2;
          pipe.breathPhase = Math.random() * Math.PI * 2;
        }
        if (Math.random() < 0.35) {
          magicFruits.push({
            x: pipe.x + getLevel().spacing * 0.5,
            y: 140 + Math.random() * (groundY - 280),
            radius: 13,
            bob: Math.random() * Math.PI * 2
          });
        }
        if (Math.random() < 0.32) {
          bounceCaps.push({
            x: pipe.x + getLevel().spacing * 0.5,
            y: groundY - 16,
            radius: 26,
            bounced: false,
            squish: 0
          });
        }
      }

      // Vương Quốc Thời Không: Vùng Thời Gian Slow-Mo (38% cơ hội) & Con Lắc Hoàng Kim (28%)
      if (mapMech && selectedMap === "clockworkRealm") {
        if (Math.random() < 0.38) {
          timeBubbles.push({
            x: pipe.x + getLevel().spacing * 0.5,
            y: 140 + Math.random() * (groundY - 280),
            radius: 36,
            rot: 0
          });
        }
        if (Math.random() < 0.28) {
          pendulums.push({
            anchorX: pipe.x + getLevel().spacing * 0.5,
            anchorY: Math.random() < 0.5 ? 0 : groundY,
            len: Math.round(130 + Math.random() * 40),
            bobRadius: 15,
            phase: Math.random() * Math.PI * 2,
            broken: false
          });
        }
      }

      // Đại Lộ Đô Thị: Vé Metro thưởng +3 xu & bật nhanh Đèn Xanh
      if (mapMech && selectedMap === "metroStreet" && Math.random() < 0.32) {
        metroTickets.push({
          x: pipe.x + getLevel().spacing * 0.5,
          y: minGapY + 24 + Math.random() * Math.max(40, maxGapY + gap - minGapY - 48),
          radius: 15,
          rot: 0,
          collected: false
        });
      }
    }

    function seedInitialPipes() {
      if (selectedMode !== "classic" && selectedMode !== "roguelike") return;
      const spacing = getLevel().spacing;
      const firstX = Math.round(Math.min(W + 25, bird.x + (W >= 720 ? 360 : 280)));
      let lastX = firstX;
      for (let px = firstX; px <= W + 25; px += spacing) {
        addPipe(px);
        lastX = px;
      }
      spawnDistance = Math.max(0, (W + 25) - lastX);
    }

    const VFX_GLOW_CACHE = Object.create(null);

    function getGlowSprite(color) {
      if (VFX_GLOW_CACHE[color]) return VFX_GLOW_CACHE[color];
      if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
      try {
        const size = 64;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const gctx = c.getContext && c.getContext("2d");
        if (!gctx || typeof gctx.createRadialGradient !== "function") return null;
        const half = size / 2;
        const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.28, color);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, size, size);
        VFX_GLOW_CACHE[color] = c;
        return c;
      } catch {
        return null;
      }
    }

    function drawGlowSprite(color, x, y, radius, alpha = 0.45) {
      if (alpha <= 0 || radius <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const sprite = getGlowSprite(color);
      if (sprite && typeof ctx.drawImage === "function") {
        ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
      } else {
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.3, color);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const VFX_SMOKE_CACHE = Object.create(null);

    function getSmokeSprite(color) {
      if (VFX_SMOKE_CACHE[color]) return VFX_SMOKE_CACHE[color];
      if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
      try {
        const size = 64;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const sctx = c.getContext && c.getContext("2d");
        if (!sctx) return null;
        const puffs = [
          [32, 32, 18], [22, 29, 13], [42, 30, 12], [29, 21, 12], [33, 41, 12]
        ];
        sctx.fillStyle = "#09090b";
        for (const [px, py, pr] of puffs) {
          sctx.beginPath();
          sctx.arc(px, py, pr + 2.5, 0, Math.PI * 2);
          sctx.fill();
        }
        sctx.fillStyle = color || "#334155";
        for (const [px, py, pr] of puffs) {
          sctx.beginPath();
          sctx.arc(px, py, pr, 0, Math.PI * 2);
          sctx.fill();
        }
        sctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        sctx.beginPath();
        sctx.arc(28, 26, 9, 0, Math.PI * 2);
        sctx.fill();
        VFX_SMOKE_CACHE[color] = c;
        return c;
      } catch {
        return null;
      }
    }

    function drawSmokeSprite(color, x, y, radius, alpha = 0.72) {
      if (alpha <= 0 || radius <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const sprite = getSmokeSprite(color);
      if (sprite && typeof ctx.drawImage === "function") {
        ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
      } else {
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color || "#334155";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawEnergyShuriken(x, y, radius, rot, color) {
      drawGlowSprite(color, x, y, radius * 1.65, 0.35);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.86;

      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, "rgba(14, 165, 233, 0.25)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const tipX = Math.cos(a) * radius;
        const tipY = Math.sin(a) * radius;
        const midX = Math.cos(a + 0.55) * (radius * 0.42);
        const midY = Math.sin(a + 0.55) * (radius * 0.42);
        const innerX = Math.cos(a + 1.1) * (radius * 0.28);
        const innerY = Math.sin(a + 1.1) * (radius * 0.28);
        if (i === 0) ctx.moveTo(tipX, tipY);
        else ctx.lineTo(tipX, tipY);
        ctx.quadraticCurveTo(midX, midY, innerX, innerY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    function makeParticles(x, y, color, kind, count = 8) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.7 + Math.random() * 2.2;

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 24 + Math.random() * 18,
          maxLife: 42,
          color,
          kind,
          size: 2 + Math.random() * 4
        });
      }
    }

    function spawnFirework() {
      const fx = 55 + Math.random() * (W - 110);
      const fy = 85 + Math.random() * 260;
      const palette = ["#ffe66d", "#ff4d6d", "#00f5d4", "#c77dff", "#ffffff", "#ff9f1c"];
      const color = palette[Math.floor(Math.random() * palette.length)];

      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 2.8;
        particles.push({
          x: fx,
          y: fy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 32 + Math.random() * 16,
          maxLife: 48,
          color,
          kind: "royal",
          size: 2.5 + Math.random() * 2.5
        });
      }
    }

    function pushFormationCoins(speed, duration, startOffsetX, mode) {
      let idx = Math.floor(Math.random() * 20);
      if (idx === lastFormationIndex) {
        idx = (idx + 1) % 20;
      }
      lastFormationIndex = idx;

      const leadFrames = Math.max(0, (startOffsetX - bird.x) / speed);
      const activeFrames = Math.max(80, duration - (startOffsetX > bird.x + 225 ? (220 / speed) : leadFrames) - 25);
      const travelDist = speed * activeFrames;
      const startX = startOffsetX;
      const rawTopY = 85;
      const rawBotY = groundY - 55;
      const midBonusY = (rawTopY + rawBotY) / 2;
      const topY = rawBotY - rawTopY > 330 ? Math.round(midBonusY - 165) : rawTopY;
      const botY = rawBotY - rawTopY > 330 ? Math.round(midBonusY + 165) : rawBotY;
      const spanY = botY - topY;

      const pts = [];
      const pushPt = (nx, ny) => {
        const x = startX + nx * travelDist;
        const y = topY + Math.max(0, Math.min(1, ny)) * spanY;
        pts.push({ x, y });
      };

      switch (idx) {
        case 0:
          for (let c = 0; c < 9; c++) {
            for (let r = 0; r < 4; r++) {
              pushPt(c / 8, (r + 0.5) / 4);
            }
          }
          break;
        case 1:
          for (let i = 0; i < 19; i++) {
            const t = i / 18;
            const s = Math.sin(t * Math.PI * 3) * 0.28;
            pushPt(t, 0.34 + s);
            pushPt(t, 0.66 + s);
          }
          break;
        case 2: {
          const cx = 0.5, cy = 0.5, outerR = 0.42, innerR = 0.17;
          const verts = [];
          for (let k = 0; k < 10; k++) {
            const ang = -Math.PI / 2 + (k * Math.PI) / 5;
            const r = k % 2 === 0 ? outerR : innerR;
            verts.push([cx + Math.cos(ang) * r * 0.65, cy + Math.sin(ang) * r]);
          }
          for (let k = 0; k < 10; k++) {
            const a = verts[k];
            const b = verts[(k + 1) % 10];
            for (let s = 0; s < 3; s++) {
              const f = s / 3;
              pushPt(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
            }
          }
          for (let i = 0; i < 6; i++) {
            pushPt(0.03 + i * 0.03, 0.5);
            pushPt(0.82 + i * 0.03, 0.5);
          }
          break;
        }
        case 3: {
          const cx = 0.5, cy = 0.5;
          for (let i = 0; i < 20; i++) {
            const a = (i / 20) * Math.PI * 2;
            pushPt(cx + Math.cos(a) * 0.34, cy + Math.sin(a) * 0.43);
          }
          pushPt(cx - 0.12, cy - 0.15);
          pushPt(cx - 0.12, cy - 0.08);
          pushPt(cx + 0.12, cy - 0.15);
          pushPt(cx + 0.12, cy - 0.08);
          for (let i = 0; i < 12; i++) {
            const a = 0.2 * Math.PI + (i / 11) * 0.6 * Math.PI;
            pushPt(cx + Math.cos(a) * 0.2, cy + 0.04 + Math.sin(a) * 0.24);
          }
          break;
        }
        case 4:
          for (let i = 0; i < 36; i++) {
            const t = (i / 36) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            pushPt(0.5 + (hx / 16) * 0.36, 0.48 + (hy / 16) * 0.42);
          }
          break;
        case 5: {
          const layers = [
            { rx: 0.42, ry: 0.44, n: 24 },
            { rx: 0.20, ry: 0.22, n: 12 }
          ];
          for (const L of layers) {
            for (let i = 0; i < L.n; i++) {
              const t = (i / L.n) * 4;
              const side = Math.floor(t);
              const f = t - side;
              const corners = [[0, -1], [1, 0], [0, 1], [-1, 0]];
              const c1 = corners[side];
              const c2 = corners[(side + 1) % 4];
              pushPt(
                0.5 + (c1[0] + (c2[0] - c1[0]) * f) * L.rx,
                0.5 + (c1[1] + (c2[1] - c1[1]) * f) * L.ry
              );
            }
          }
          break;
        }
        case 6:
          for (let i = 0; i < 15; i++) {
            const nx = 0.05 + (i / 14) * 0.55;
            pushPt(nx, 0.38);
            pushPt(nx, 0.50);
            pushPt(nx, 0.62);
          }
          for (let k = 0; k < 5; k++) {
            const f = k / 4;
            pushPt(0.60 + f * 0.35, 0.15 + f * 0.35);
            pushPt(0.60 + f * 0.35, 0.85 - f * 0.35);
          }
          break;
        case 7:
          for (let i = 0; i < 12; i++) {
            const f = i / 11;
            pushPt(0.1 + f * 0.75, 0.16);
            pushPt(0.85 - f * 0.75, 0.16 + f * 0.68);
            pushPt(0.1 + f * 0.75, 0.84);
          }
          break;
        case 8:
          for (let i = 0; i < 19; i++) {
            const t = i / 18;
            const y1 = 0.5 + Math.sin(t * Math.PI * 3) * 0.38;
            const y2 = 0.5 - Math.sin(t * Math.PI * 3) * 0.38;
            pushPt(t, y1);
            pushPt(t, y2);
          }
          break;
        case 9: {
          for (let i = 0; i < 13; i++) {
            pushPt(0.12 + (i / 12) * 0.76, 0.78);
          }
          const peaks = [
            [0.12, 0.78], [0.12, 0.25], [0.31, 0.52],
            [0.50, 0.18], [0.69, 0.52], [0.88, 0.25], [0.88, 0.78]
          ];
          for (let p = 0; p < peaks.length - 1; p++) {
            for (let s = 1; s <= 4; s++) {
              const f = s / 4;
              pushPt(
                peaks[p][0] + (peaks[p + 1][0] - peaks[p][0]) * f,
                peaks[p][1] + (peaks[p + 1][1] - peaks[p][1]) * f
              );
            }
          }
          break;
        }
        case 10:
          for (let i = 0; i < 16; i++) {
            const f = i / 15;
            pushPt(0.12 + f * 0.76, 0.24 - Math.sin(f * Math.PI) * 0.12);
          }
          for (let col = 0; col < 5; col++) {
            for (let drop = 0; drop < 4; drop++) {
              pushPt(0.18 + col * 0.16, 0.42 + drop * 0.15);
            }
          }
          break;
        case 11:
          for (let c = 0; c < 12; c++) {
            for (let r = 0; r < 3; r++) {
              const offset = (c % 2) * 0.14;
              pushPt(c / 11, 0.14 + r * 0.30 + offset);
            }
          }
          break;
        case 12:
          for (let i = 0; i < 6; i++) {
            const f = i / 5;
            pushPt(0.06 + f * 0.11, 0.2 + f * 0.6);
            pushPt(0.28 - f * 0.11, 0.2 + f * 0.6);
          }
          for (let i = 0; i < 7; i++) {
            pushPt(0.46, 0.2 + (i / 6) * 0.6);
          }
          for (let i = 0; i < 7; i++) {
            pushPt(0.64, 0.2 + (i / 6) * 0.6);
          }
          for (let i = 0; i < 11; i++) {
            const a = -Math.PI / 2 + (i / 10) * Math.PI;
            pushPt(0.64 + Math.cos(a) * 0.22, 0.35 + Math.sin(a) * 0.15);
          }
          break;
        case 13:
          for (let i = 0; i < 18; i++) {
            const f = i / 17;
            pushPt(0.06 + f * 0.88, 0.12 + f * 0.76);
            pushPt(0.06 + f * 0.88, 0.88 - f * 0.76);
          }
          break;
        case 14:
          for (let i = 0; i < 12; i++) {
            const nx = i / 11;
            pushPt(nx, 0.20);
            pushPt(nx, 0.50);
            pushPt(nx, 0.80);
          }
          break;
        case 15:
          for (let i = 0; i < 36; i++) {
            const t = (i / 36) * Math.PI * 2;
            const r = Math.exp(Math.sin(t)) - 2 * Math.cos(4 * t);
            const bx = Math.sin(t) * r * 0.13;
            const by = -Math.cos(t) * r * 0.14;
            pushPt(0.5 + bx, 0.52 + by);
          }
          break;
        case 16:
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            pushPt(0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.43);
          }
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            pushPt(0.5 + Math.cos(a) * 0.17, 0.5 + Math.sin(a) * 0.21);
          }
          break;
        case 17:
          for (let i = 0; i < 18; i++) {
            const f = i / 17;
            const saw = Math.abs(((f * 4) % 2) - 1);
            pushPt(f, 0.18 + saw * 0.52);
            pushPt(f, 0.30 + saw * 0.52);
          }
          break;
        case 18:
          for (let i = 0; i < 18; i++) {
            const f = i / 17;
            const arch = Math.sin(f * Math.PI);
            pushPt(0.05 + f * 0.90, 0.72 - arch * 0.55);
            pushPt(0.12 + f * 0.76, 0.82 - arch * 0.42);
          }
          break;
        default:
          for (let streak = 0; streak < 6; streak++) {
            for (let k = 0; k < 6; k++) {
              pushPt(0.05 + streak * 0.15 + k * 0.03, 0.12 + k * 0.15);
            }
          }
          break;
      }

      if (mode === "turbo") {
        for (let i = 0; i < 10; i++) {
          const t = i / 9;
          pushPt(t, 0.5 + Math.cos(t * Math.PI * 4) * 0.35);
        }
      }

      const isJackpot = mode === "jackpot";
      for (const p of pts) {
        coins.push({
          x: p.x,
          y: p.y,
          radius: isJackpot ? 14 : 13,
          phase: (p.x + p.y) * 0.02,
          isBonus: true,
          isJackpot,
          isFire: !isJackpot && selectedMap === "hell",
          spawnProgress: 0
        });
      }
    }

    function buildBonusFormation(speed, mode) {
      if (mode === "jackpot") {
        const effSpeed = speed * 1.25;
        const start1 = bird.x + 220;
        const leadFrames = 220 / effSpeed;
        const totalActiveFrames = JACKPOT_DURATION - leadFrames - 30;
        const waveFrames = (totalActiveFrames - 24) / 2; // chừa 24 frames nghỉ giữa 2 đợt

        pushFormationCoins(effSpeed, leadFrames + waveFrames + 25, start1, "jackpot");
        const start2 = start1 + effSpeed * (waveFrames + 24);
        pushFormationCoins(effSpeed, leadFrames + waveFrames + 25, start2, "jackpot");
      } else if (mode === "turbo") {
        pushFormationCoins(speed * 1.35, TURBO_DURATION, bird.x + 220, "turbo");
      } else if (mode === "magnet") {
        pushFormationCoins(speed, MAGNET_DURATION, bird.x + 220, "magnet");
      } else {
        pushFormationCoins(speed, BONUS_DURATION, bird.x + 220, "standard");
      }
    }

    function shuffleTiers() {
      const arr = ["standard", "magnet", "turbo"];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function startPortal() {
      if (selectedMode === "roguelike") return;
      const milestone = nextBonusScore;
      isJackpotPortal = milestone % 100 === 0;
      jackpotMilestone = milestone;
      nextBonusScore += BONUS_TRIGGER_SCORE;

      bonusPhase = "portal";
      portalTimer = PORTAL_DURATION;
      bonusTimer = 0;
      portalPassed = false;
      portalTiers = shuffleTiers();
      screenShake = 14;

      suckedObjects = [];
      for (const p of pipes) {
        if (!p.broken) {
          suckedObjects.push({
            type: "pipe",
            x: p.x + pipeWidth / 2,
            y: groundY / 2,
            gapY: p.gapY,
            gap: p.gap,
            seed: p.seed,
            scale: 1,
            rot: 0
          });
        }
      }
      for (const c of coins) {
        if (!c.collected) {
          suckedObjects.push({
            type: "coin",
            x: c.x,
            y: c.y,
            radius: c.radius,
            isFire: c.isFire,
            scale: 1,
            rot: 0
          });
        }
      }

      pipes = [];
      coins = [];
      updrafts = [];
      windRings = [];
      hyperGates = [];
      meteors = [];
      fishList = [];
      fishSpawnTimer = 420;
      fishWarnTimer = 0;
      warpGates = [];
      magicFruits = [];
      timeBubbles = [];
      bounceCaps = [];
      pendulums = [];
    }

    function getPortalX() {
      const elapsed = PORTAL_DURATION - portalTimer;
      if (elapsed <= RIFT_SUCTION_TIME) {
        return W - 55;
      }
      const sweepProgress = (elapsed - RIFT_SUCTION_TIME) / (PORTAL_DURATION - RIFT_SUCTION_TIME);
      return (W - 55) - (W + 5) * sweepProgress;
    }

    function updatePortalPhase(dt, physics, speed) {
      portalTimer -= dt;

      bird.velocity += physics.gravity * dt;
      bird.velocity = Math.min(bird.velocity, physics.maxFallSpeed);
      bird.y += bird.velocity * dt;
      bird.rotation = Math.min(0.85, Math.max(-0.5, bird.velocity * 0.09));
      clampBirdToPlayArea();

      groundOffset = (groundOffset + speed * dt) % GROUND_TILE_W;

      const portalX = getPortalX();
      const targetY = groundY * 0.5;

      for (const obj of suckedObjects) {
        obj.x += (portalX - obj.x) * 0.16 * dt;
        obj.y += (targetY - obj.y) * 0.12 * dt;
        obj.scale = Math.max(0, obj.scale - 0.045 * dt);
        obj.rot += 0.18 * dt;
      }
      suckedObjects = suckedObjects.filter(obj => obj.scale > 0.05);

      if (!portalPassed && portalX <= bird.x) {
        portalPassed = true;
        portalFlash = 1.0;
        screenShake = isJackpotPortal ? 18 : 10;

        if (isJackpotPortal) {
          activeBonusType = "jackpot";
        } else {
          const tierIndex = Math.max(0, Math.min(2, Math.floor(bird.y / (groundY / 3))));
          activeBonusType = portalTiers[tierIndex];
        }

        const info = portalTierInfo[activeBonusType];
        makeParticles(bird.x, bird.y, info.color, "royal", 26);
      }

      if (portalTimer <= 0) {
        if (!portalPassed) {
          activeBonusType = isJackpotPortal ? "jackpot" : portalTiers[1];
        }
        suckedObjects = [];
        bonusPhase = "active";
        bonusCoinsEarned = 0;
        bonusMaxDuration =
          activeBonusType === "jackpot" ? JACKPOT_DURATION :
          activeBonusType === "magnet" ? MAGNET_DURATION :
          activeBonusType === "turbo" ? TURBO_DURATION : BONUS_DURATION;
        bonusTimer = bonusMaxDuration;
        fireworkTimer = 10;
        buildBonusFormation(speed, activeBonusType);
      }
    }

    function collectCoin(coin) {
      coin.collected = true;
      let value = coin.isJackpot ? 3 : coin.isFire ? 2 : 1;
      if (selectedMode === "roguelike") {
        if (getRogueLv("riskReward") > 0) {
          value *= 2;
        }
        if (rogueGoldRushTimer > 0) {
          value *= 2;
        }
        if (getRogueLv("mythicGoldstorm") > 0) {
          rogueGoldRushCount++;
          if (rogueGoldRushCount >= 12) {
            rogueGoldRushCount = 0;
            rogueGoldRushTimer = 150; // 2.5s
            floatingTexts.push({
              x: bird.x,
              y: bird.y - 25,
              text: "🌪️ CƠN LỐC HOÀNG KIM!",
              color: "#fde047",
              life: 50,
              maxLife: 50,
              vy: -1.2
            });
          }
        }
        if (getRogueLv("mythicTimeLord") > 0) {
          rogueFreezeHazardTimer = 90; // 1.5s
          floatingTexts.push({
            x: coin.x,
            y: coin.y - 10,
            text: "🕰️ ĐÓNG BĂNG!",
            color: "#38bdf8",
            life: 30,
            maxLife: 30,
            vy: -1.0
          });
        }
      }
      if (bonusPhase === "active") {
        bonusCoinsEarned += value;
      }
      wallet += value;
      saveCollection();
      makeParticles(
        coin.x,
        coin.y,
        coin.isJackpot ? "#ffe66d" : coin.isFire ? "#ff6b35" : "#ffd84d",
        coin.isJackpot ? "royal" : "star",
        coin.isJackpot ? 16 : coin.isFire ? 14 : 10
      );
    }

    function updateActiveBonus(dt, physics, speed) {
      bonusTimer -= dt;

      const speedMult =
        activeBonusType === "turbo" ? 1.35 :
        activeBonusType === "jackpot" ? 1.25 : 1.0;
      const effSpeed = speed * speedMult;

      bird.velocity += physics.gravity * dt;
      bird.velocity = Math.min(bird.velocity, physics.maxFallSpeed);
      bird.y += bird.velocity * dt;
      bird.rotation = Math.min(0.85, Math.max(-0.5, bird.velocity * 0.09));
      clampBirdToPlayArea();

      groundOffset = (groundOffset + effSpeed * dt) % GROUND_TILE_W;

      if (activeBonusType === "jackpot") {
        fireworkTimer -= dt;
        if (fireworkTimer <= 0) {
          spawnFirework();
          fireworkTimer = 26 + Math.random() * 14;
        }
      }

      const pullRadius =
        activeBonusType === "jackpot" ? 250 :
        activeBonusType === "magnet" ? 220 : 68;
      const pullSpeed = activeBonusType === "jackpot" ? 9.2 : (activeBonusType === "magnet" ? 7.8 : 5.5);

      for (const coin of coins) {
        if (coin.spawnProgress !== undefined && coin.spawnProgress < 1) {
          coin.spawnProgress = Math.min(1, coin.spawnProgress + 0.06 * dt);
        }
        coin.x -= effSpeed * dt;

        if (pullRadius > 0) {
          const dx = bird.x - coin.x;
          const dy = bird.y - coin.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pullRadius && dist > 1) {
            coin.x += (dx / dist) * pullSpeed * dt;
            coin.y += (dy / dist) * pullSpeed * dt;
          }
        }

        const distance = Math.hypot(bird.x - coin.x, bird.y - coin.y);
        if (distance < bird.radius + coin.radius) {
          collectCoin(coin);
        }
      }
      coins = coins.filter(coin => !coin.collected && coin.x > -30);

      if (bonusTimer <= 0) {
        endBonus();
      }
    }

    function endBonus() {
      bonusPhase = "none";
      bonusTimer = 0;
      coins = [];
      spawnDistance = 0;
      fishList = [];
      fishSpawnTimer = 420;
      fishWarnTimer = 0;
      shieldInvuln = Math.max(shieldInvuln, 60);
      if (bonusCoinsEarned > 0) {
        spawnFirework();
        floatingTexts.push({
          x: bird.x + 20,
          y: Math.max(95, bird.y - 26),
          text: "🎉 BONUS +" + bonusCoinsEarned + " XU!",
          color: "#fde047",
          life: 55,
          maxLife: 55,
          vy: -1.1
        });
      }
      bonusCoinsEarned = 0;
      makeParticles(bird.x, bird.y, "#ffd43b", "star", 16);
    }

    function emitSkinTrailParticle(skin) {
      const baseX = bird.x - 16;
      const baseY = bird.y + (Math.random() - 0.5) * 14;

      switch (skin.effect) {
        case "feather":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.1 - Math.random() * 0.8, vy: (Math.random() - 0.5) * 1.2,
            life: 22, maxLife: 22, color: "#fff8c9", kind: "feather", size: 3.5
          });
          break;
        case "bubble":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.2 - Math.random() * 1.2, vy: -0.6 - Math.random() * 1.0,
            life: 28, maxLife: 28, color: skin.particle, kind: "bubble", size: 2.5 + Math.random() * 3.5
          });
          break;
        case "leaf":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.4 - Math.random() * 1.3, vy: Math.sin(worldTime * 0.2) * 1.2,
            life: 28, maxLife: 28, color: Math.random() < 0.5 ? "#52ff9e" : "#b8ff66", kind: "leaf", size: 4
          });
          break;
        case "ember":
          particles.push({
            x: baseX - 6, y: baseY,
            vx: -1.8 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 1.8,
            life: 24, maxLife: 24, color: Math.random() < 0.5 ? "#ffae38" : "#ff4d38", kind: "ember", size: 3 + Math.random() * 2.5
          });
          break;
        case "snowflake":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.2 - Math.random() * 1.0, vy: 0.4 + Math.random() * 0.9,
            life: 32, maxLife: 32, color: "#e6f7ff", kind: "snowflake", size: 4.5
          });
          break;
        case "wisp":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.3 - Math.random() * 1.1, vy: -0.4 + (Math.random() - 0.5) * 1.4,
            life: 30, maxLife: 30, color: Math.random() < 0.5 ? "#c792ff" : "#7df9ff", kind: "wisp", size: 5 + Math.random() * 3
          });
          break;
        case "star":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.5 - Math.random() * 1.5, vy: (Math.random() - 0.5) * 1.5,
            life: 28, maxLife: 28, color: Math.random() < 0.5 ? "#e0aaff" : "#75eaff", kind: "star", size: 3.2 + Math.random() * 2
          });
          break;
        case "pixel":
          particles.push({
            x: baseX, y: baseY,
            vx: -2.2 - Math.random() * 1.5, vy: (Math.random() < 0.5 ? -1 : 1) * 0.8,
            life: 22, maxLife: 22, color: Math.random() < 0.5 ? "#00f5d4" : "#ff2a85", kind: "pixel", size: 4
          });
          break;
        case "pixelEra": {
          const curEra = skinForms.pixelOverlord || "8bit";
          let pColors = ["#9bbc0f", "#306230"];
          if (curEra === "16bit") pColors = ["#fde047", "#dc2626"];
          else if (curEra === "neon") pColors = ["#00f5d4", "#ff2a85"];
          else if (curEra === "glitch") pColors = ["#ff0055", "#00ffcc", "#ffffff"];

          const pColor = pColors[Math.floor(Math.random() * pColors.length)];
          particles.push({
            x: baseX, y: baseY,
            vx: -1.4 - Math.random() * 1.2, vy: (Math.random() - 0.5) * 1.4,
            life: 20 + Math.random() * 8, maxLife: 28,
            color: pColor, kind: "pixel", size: 3.5
          });
          break;
        }
        case "lava":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.6 - Math.random() * 1.5, vy: -0.9 + Math.random() * 1.8,
            life: 26, maxLife: 26, color: Math.random() < 0.6 ? "#ff5400" : "#ffbd00", kind: "lava", size: 3.5 + Math.random() * 2.5
          });
          break;
        case "prism": {
          const hue = (worldTime * 8 + Math.random() * 60) % 360;
          particles.push({
            x: baseX, y: baseY,
            vx: -1.8 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.6,
            life: 28, maxLife: 28, color: `hsl(${hue}, 95%, 65%)`, kind: "star", size: 3.5 + Math.random() * 2
          });
          break;
        }
        case "royal":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.7 - Math.random() * 1.6, vy: (Math.random() - 0.5) * 1.5,
            life: 30, maxLife: 30, color: Math.random() < 0.6 ? "#ffe66d" : "#ffffff", kind: "royal", size: 4 + Math.random() * 2
          });
          break;
        case "dragonFire":
          particles.push({
            x: baseX - 6, y: baseY,
            vx: -2.8 - Math.random() * 1.8, vy: Math.sin(worldTime * 0.4) * 1.6,
            life: 26, maxLife: 26, color: Math.random() < 0.5 ? "#a855f7" : "#ec4899", kind: "wisp", size: 4.5 + Math.random() * 2.5
          });
          break;
        case "lightning":
          particles.push({
            x: baseX, y: baseY,
            vx: -2.6 - Math.random() * 1.6, vy: (Math.random() - 0.5) * 2.4,
            life: 16, maxLife: 16, color: Math.random() < 0.6 ? "#38bdf8" : "#fef08a", kind: "bolt", size: 7
          });
          break;
        case "nebula": {
          const colors = ["#2dd4bf", "#f43f5e", "#a855f7", "#fde047"];
          particles.push({
            x: baseX - 6, y: baseY,
            vx: -2.0 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.6,
            life: 32, maxLife: 32, color: colors[Math.floor(Math.random() * colors.length)], kind: "royal", size: 4 + Math.random() * 2
          });
          break;
        }
        case "petal":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.5 - Math.random() * 1.3, vy: Math.sin(worldTime * 0.25 + baseY) * 1.4,
            life: 34, maxLife: 34, color: Math.random() < 0.6 ? "#fb7185" : "#be123c", kind: "leaf", size: 5
          });
          break;
        case "thruster":
          particles.push({
            x: baseX - 10, y: baseY,
            vx: -3.8 - Math.random() * 2.0, vy: (Math.random() - 0.5) * 1.1,
            life: 18, maxLife: 18, color: Math.random() < 0.6 ? "#38bdf8" : "#f59e0b", kind: "pixel", size: 4.5
          });
          break;
        case "energon": {
          const isNemesis = skinForms.cyberPrime === "nemesis";
          const eColor = isNemesis
            ? (Math.random() < 0.5 ? "#a855f7" : "#ef4444")
            : (Math.random() < 0.5 ? "#38bdf8" : "#f59e0b");
          for (const exhaustY of [-7, 5]) {
            particles.push({
              x: baseX - 15, y: bird.y + exhaustY,
              vx: -3.8 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 0.7,
              life: 18, maxLife: 18,
              color: eColor,
              kind: Math.random() < 0.4 ? "bolt" : "vaporStreak",
              length: 18,
              size: Math.random() < 0.4 ? 7.0 : 2.6
            });
          }
          particles.push({
            x: baseX - 6, y: bird.y + (Math.random() - 0.5) * 18,
            vx: -2.2, vy: (Math.random() - 0.5) * 0.8,
            life: 16, maxLife: 16,
            color: isNemesis ? "#f43f5e" : "#e0f2fe",
            kind: "spark",
            size: 2.8
          });
          break;
        }
        case "kitsuneAura": {
          const isCrimson = skinForms.kitsuneSpirit === "crimson";
          const col = isCrimson
            ? (Math.random() < 0.55 ? "#ef4444" : "#f97316")
            : (Math.random() < 0.55 ? "#38bdf8" : "#fef08a");
          particles.push({
            x: baseX - 14, y: bird.y + (Math.random() - 0.5) * 18,
            vx: -2.6 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.2,
            life: 24, maxLife: 24, color: col, kind: Math.random() < 0.5 ? "ember" : "star", size: 3.4
          });
          break;
        }
        case "angelDemon": {
          const isDemon = skinForms.celestialFallen === "demon";
          const col = isDemon
            ? (Math.random() < 0.6 ? "#dc2626" : "#f97316")
            : (Math.random() < 0.6 ? "#fde047" : "#ffffff");
          particles.push({
            x: baseX - 10, y: bird.y + (Math.random() - 0.5) * 20,
            vx: -2.4 - Math.random() * 1.2, vy: isDemon ? -0.6 - Math.random() : 0.4 + Math.random() * 0.6,
            life: 26, maxLife: 26, color: col, kind: isDemon ? "ember" : "feather", size: 3.6
          });
          break;
        }
        case "twinDragon": {
          const isObs = skinForms.twinDragon === "obsidian";
          const col = isObs
            ? (Math.random() < 0.5 ? "#a855f7" : "#f43f5e")
            : (Math.random() < 0.5 ? "#10b981" : "#fde047");
          particles.push({
            x: baseX - 12, y: bird.y + Math.sin(worldTime * 0.25) * 8,
            vx: -2.8 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.0,
            life: 22, maxLife: 22, color: col, kind: Math.random() < 0.4 ? "bolt" : "star", size: 4.0
          });
          break;
        }
        case "shinobiOni": {
          const isOni = skinForms.shinobiShogun === "oni";
          const col = isOni
            ? (Math.random() < 0.6 ? "#ef4444" : "#fbbf24")
            : (Math.random() < 0.6 ? "#38bdf8" : "#e2e8f0");
          particles.push({
            x: baseX - 12, y: bird.y + (Math.random() - 0.5) * 16,
            vx: -3.2 - Math.random() * 1.6, vy: (Math.random() - 0.5) * 1.0,
            life: 18, maxLife: 18, color: col, kind: Math.random() < 0.4 ? "slash" : "windStreak", length: 14, size: 4.5
          });
          break;
        }
        case "egyptDivine": {
          const isAnubis = skinForms.anubisHorus === "anubis";
          const col = isAnubis
            ? (Math.random() < 0.55 ? "#8b5cf6" : "#2dd4bf")
            : (Math.random() < 0.55 ? "#fbbf24" : "#ffffff");
          particles.push({
            x: baseX - 12, y: bird.y + (Math.random() - 0.5) * 18,
            vx: -2.5 - Math.random() * 1.3, vy: (Math.random() - 0.5) * 1.1,
            life: 24, maxLife: 24, color: col, kind: "royal", size: 3.6
          });
          break;
        }
        case "sovereign": {
          const hue = (worldTime * 10 + Math.random() * 90) % 360;
          particles.push({
            x: baseX - 6, y: baseY,
            vx: -2.2 - Math.random() * 1.6, vy: (Math.random() - 0.5) * 1.6,
            life: 32, maxLife: 32, color: `hsl(${hue}, 100%, 72%)`, kind: "royal", size: 4.5
          });
          break;
        }
        case "void":
          particles.push({
            x: bird.x - 24 + (Math.random() - 0.5) * 26,
            y: bird.y + (Math.random() - 0.5) * 34,
            vx: -1.5, vy: 0,
            life: 20, maxLife: 20,
            color: Math.random() < 0.5 ? "#f97316" : "#a855f7",
            kind: "star", size: 3.5
          });
          break;
        case "celestial":
          particles.push({
            x: baseX - 10, y: baseY,
            vx: -2.1 - Math.random() * 1.5, vy: Math.sin(worldTime * 0.3) * 1.5,
            life: 32, maxLife: 32,
            color: Math.random() < 0.5 ? "#fde047" : "#34d399",
            kind: "royal", size: 4.5
          });
          break;
        case "seraph":
          particles.push({
            x: baseX - 6, y: baseY,
            vx: -1.4 - Math.random() * 1.2, vy: 0.4 + Math.random() * 0.8,
            life: 36, maxLife: 36,
            color: Math.random() < 0.6 ? "#fef08a" : "#ffffff",
            kind: "feather", size: 5
          });
          break;
        case "abyss":
          particles.push({
            x: baseX - 8, y: baseY,
            vx: -2.5 - Math.random() * 1.6, vy: -0.5 + (Math.random() - 0.5) * 1.6,
            life: 26, maxLife: 26,
            color: Math.random() < 0.5 ? "#ef4444" : "#f97316",
            kind: "ember", size: 4.5
          });
          break;
        case "quantum":
          particles.push({
            x: baseX - 4, y: baseY,
            vx: -2.8 - Math.random() * 1.6, vy: 0,
            life: 18, maxLife: 18,
            color: Math.random() < 0.5 ? "#22d3ee" : "#e879f9",
            kind: "pixel", size: 4.8
          });
          break;
        case "chronos": {
          const glyphs = ["XII", "III", "VI", "IX", "✦"];
          particles.push({
            x: baseX - 10, y: baseY,
            vx: -1.8 - Math.random() * 1.2, vy: (Math.random() - 0.5) * 1.2,
            life: 32, maxLife: 32,
            color: Math.random() < 0.6 ? "#fbbf24" : "#38bdf8",
            kind: "glyph", text: glyphs[Math.floor(Math.random() * glyphs.length)], size: 10
          });
          break;
        }
        case "genesis": {
          const off = Math.sin(worldTime * 0.35) * 14;
          particles.push({
            x: baseX - 12, y: bird.y + off,
            vx: -2.3, vy: 0,
            life: 28, maxLife: 28,
            color: "#fef08a", kind: "royal", size: 3.8
          });
          particles.push({
            x: baseX - 12, y: bird.y - off,
            vx: -2.3, vy: 0,
            life: 28, maxLife: 28,
            color: "#c084fc", kind: "star", size: 3.8
          });
          break;
        }
        case "phoenix": {
          const isAzure = phoenixForm === "azure";
          const c1 = isAzure ? "#38bdf8" : "#f97316";
          const c2 = isAzure ? "#e0f2fe" : "#fde047";
          // Lông vũ phát sáng
          particles.push({
            x: baseX - 14, y: baseY,
            vx: -1.8 - Math.random() * 1.2,
            vy: 0.35 + Math.sin(worldTime * 0.25) * 0.9,
            life: 36, maxLife: 36,
            color: Math.random() < 0.55 ? c1 : c2,
            kind: "feather", size: 5.2
          });
          // Tàn lửa vàng (solar) hoặc tinh thể băng (azure) nhỏ gọn
          particles.push({
            x: baseX - 10, y: baseY + (Math.random() - 0.5) * 8,
            vx: -2.2 - Math.random() * 1.4,
            vy: (Math.random() - 0.5) * 1.4,
            life: 24 + Math.random() * 10,
            maxLife: 34,
            color: isAzure ? "#e0f2fe" : "#fde047",
            kind: isAzure ? "snowflake" : "spark",
            size: isAzure ? 3.6 : 3.0
          });
          break;
        }
        case "symbiote": {
          const isVenom = skinForms.symbioteWeaver === "venom";
          if (isVenom) {
            particles.push({
              x: baseX - 8, y: baseY,
              vx: -2.2 - Math.random() * 1.5,
              vy: (Math.random() - 0.5) * 1.8,
              life: 28, maxLife: 28,
              color: Math.random() < 0.6 ? "#7e22ce" : "#18181b",
              kind: "wisp", size: 4.8
            });
            particles.push({
              x: baseX - 12, y: baseY + (Math.random() - 0.5) * 8,
              vx: -2.0 - Math.random() * 1.2,
              vy: -0.4 + (Math.random() - 0.5) * 1.2,
              life: 22, maxLife: 22,
              color: "#a855f7",
              kind: "pixel", size: 3.5
            });
          } else {
            particles.push({
              x: baseX - 8, y: baseY,
              vx: -2.0 - Math.random() * 1.2,
              vy: (Math.random() - 0.5) * 1.2,
              life: 26, maxLife: 26,
              color: Math.random() < 0.6 ? "rgba(255,255,255,0.85)" : "#dc2626",
              kind: "star", size: 3.5
            });
            particles.push({
              x: baseX - 12, y: baseY + (Math.random() - 0.5) * 8,
              vx: -1.8 - Math.random() * 1.0,
              vy: Math.sin(worldTime * 0.2) * 1.0,
              life: 24, maxLife: 24,
              color: "#38bdf8",
              kind: "spark", size: 3.0
            });
          }
          break;
        }
        case "tide":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.4 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.5,
            life: 24, maxLife: 24, color: Math.random() < 0.6 ? "#38bdf8" : "#0284c7", kind: "bubble", size: 3.2
          });
          if (Math.random() < 0.5) {
            particles.push({
              x: baseX - 4, y: baseY,
              vx: -1.2, vy: (Math.random() - 0.5) * 1.0,
              life: 18, maxLife: 18, color: "#e0f2fe", kind: "spark", size: 2.2
            });
          }
          break;
        case "blizzard":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.6 - Math.random() * 1.2, vy: (Math.random() - 0.5) * 1.6,
            life: 24, maxLife: 24, color: Math.random() < 0.6 ? "#f0f9ff" : "#7dd3fc", kind: "snowflake", size: 3.8
          });
          break;
        case "sakuraBlade":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.5 - Math.random() * 1.3, vy: Math.sin(worldTime * 0.25) * 1.4,
            life: 26, maxLife: 26, color: "#f472b6", kind: "leaf", size: 4.2
          });
          break;
        case "solarSand":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.8 - Math.random() * 1.5, vy: (Math.random() - 0.5) * 1.2,
            life: 20, maxLife: 20, color: Math.random() < 0.7 ? "#fde047" : "#f59e0b", kind: "royal", size: 2.8
          });
          break;
        case "fairyDust":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.2 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.8,
            life: 24, maxLife: 24, color: Math.random() < 0.5 ? "#6ee7b7" : "#f472b6", kind: "star", size: 3.6
          });
          break;
        case "tempest":
          particles.push({
            x: baseX, y: baseY,
            vx: -2.0 - Math.random() * 1.8, vy: (Math.random() - 0.5) * 2.0,
            life: 18, maxLife: 18, color: "#38bdf8", kind: "bolt", size: 8
          });
          if (Math.random() < 0.5) {
            particles.push({
              x: baseX - 4, y: baseY,
              vx: -1.2, vy: (Math.random() - 0.5) * 1.2,
              life: 22, maxLife: 22, color: "#2dd4bf", kind: "wisp", size: 4
            });
          }
          break;
        case "soulReap":
          particles.push({
            x: baseX, y: baseY,
            vx: -1.2 - Math.random() * 1.2, vy: -0.4 + (Math.random() - 0.5) * 1.4,
            life: 26, maxLife: 26, color: Math.random() < 0.6 ? "#0f172a" : "#38bdf8", kind: "wisp", size: 4.8
          });
          break;
        case "photon":
          particles.push({
            x: baseX - 4, y: baseY,
            vx: -3.2 - Math.random() * 2.5, vy: (Math.random() - 0.5) * 1.4,
            life: 16, maxLife: 16, color: Math.random() < 0.6 ? "#38bdf8" : "#fbbf24", kind: "pixel", size: 2.8
          });
          break;
        case "qilinCloud": {
          const qCols = ["#fde047", "#38bdf8", "#f472b6", "#10b981", "#fb923c"];
          particles.push({
            x: baseX, y: baseY,
            vx: -1.4 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.4,
            life: 24, maxLife: 24, color: qCols[Math.floor(Math.random() * qCols.length)], kind: "royal", size: 3.5
          });
          break;
        }
        case "symphony": {
          const symGlyphs = ["♪", "♫", "𝄞"];
          particles.push({
            x: baseX, y: baseY,
            vx: -1.2 - Math.random() * 1.4, vy: (Math.random() - 0.5) * 1.6,
            life: 26, maxLife: 26,
            color: Math.random() < 0.6 ? "#fde047" : "#c084fc",
            kind: "glyph",
            text: symGlyphs[Math.floor(Math.random() * symGlyphs.length)],
            size: 15
          });
          break;
        }
        case "blade": {
          const isAbyssal = skinForms.bladeSovereign === "abyssal";
          if (isAbyssal) {
            particles.push({
              x: baseX - 8, y: baseY,
              vx: -2.5 - Math.random() * 1.6,
              vy: (Math.random() - 0.5) * 1.6,
              life: 26, maxLife: 26,
              color: Math.random() < 0.55 ? "#dc2626" : "#7f1d1d",
              kind: "slash", size: 10
            });
            particles.push({
              x: baseX - 12, y: baseY + (Math.random() - 0.5) * 8,
              vx: -2.0 - Math.random() * 1.2,
              vy: -0.5 + Math.random() * 1.2,
              life: 22, maxLife: 22,
              color: "#ef4444",
              kind: "ember", size: 3.8
            });
          } else {
            particles.push({
              x: baseX - 8, y: baseY,
              vx: -2.2 - Math.random() * 1.4,
              vy: (Math.random() - 0.5) * 1.2,
              life: 28, maxLife: 28,
              color: Math.random() < 0.55 ? "#eab308" : "#fef08a",
              kind: "royal", size: 4.2
            });
            particles.push({
              x: baseX - 12, y: baseY + (Math.random() - 0.5) * 8,
              vx: -2.0 - Math.random() * 1.0,
              vy: (Math.random() - 0.5) * 1.4,
              life: 24, maxLife: 24,
              color: "#ffffff",
              kind: "star", size: 3.2
            });
          }
          break;
        }
      }
    }

    function updateAmbient(dt) {
      if (selectedMap === "default") {
        ambientParticles = [];
        return;
      }

      const maxAmbient = W >= 820 ? 35 : 22;
      if (ambientParticles.length < maxAmbient && Math.random() < 0.28) {
        if (selectedMap === "hell") {
          ambientParticles.push({
            x: Math.random() * W, y: groundY,
            vx: -0.6 - Math.random() * 0.8, vy: -1.0 - Math.random() * 1.6,
            size: 1.5 + Math.random() * 2.5, life: 90 + Math.random() * 60, maxLife: 150,
            kind: "ember"
          });
        } else if (selectedMap === "heaven") {
          ambientParticles.push({
            x: Math.random() * (W + 60), y: -10,
            vx: -0.5 - Math.random() * 0.6, vy: 0.7 + Math.random() * 0.8,
            size: 3 + Math.random() * 2.5, life: 140 + Math.random() * 80, maxLife: 220,
            kind: "feather"
          });
        } else if (selectedMap === "abyssalSea") {
          ambientParticles.push({
            x: Math.random() * W, y: groundY,
            vx: -0.4 - Math.random() * 0.4, vy: -0.8 - Math.random() * 1.2,
            size: 2 + Math.random() * 4, life: 120 + Math.random() * 80, maxLife: 200,
            kind: "bubble"
          });
        } else if (selectedMap === "spaceStation") {
          ambientParticles.push({
            x: W + 10, y: Math.random() * groundY,
            vx: -1.2 - Math.random() * 2.2, vy: 0,
            size: 1 + Math.random() * 1.8, life: 200, maxLife: 200,
            kind: "star"
          });
        } else if (selectedMap === "cyberCity") {
          ambientParticles.push({
            x: Math.random() * (W + 80), y: -10,
            vx: -2.2, vy: 5.5,
            size: 2, life: 90, maxLife: 90,
            color: Math.random() < 0.5 ? "#06b6d4" : "#ec4899",
            kind: "neonRain"
          });
        } else if (selectedMap === "mysticForest") {
          ambientParticles.push({
            x: Math.random() * W, y: 100 + Math.random() * (groundY - 140),
            vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.4,
            size: 2 + Math.random() * 2, life: 180 + Math.random() * 90, maxLife: 270,
            kind: "firefly"
          });
        } else if (selectedMap === "clockworkRealm") {
          ambientParticles.push({
            x: Math.random() * W, y: Math.random() * groundY,
            vx: -0.4 - Math.random() * 0.4, vy: -0.2 - Math.random() * 0.4,
            size: 1.5 + Math.random() * 1.5, life: 160 + Math.random() * 80, maxLife: 240,
            kind: "goldDust"
          });
        }
      }

      for (const p of ambientParticles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      }
      ambientParticles = ambientParticles.filter(
        p => p.life > 0 && p.x > -80 && p.y > -20 && p.y < groundY + 10
      );
    }

    function createMeteor(startX, startY, vx, vy, warnTimer = 72) {
      const r = 13;
      const vertices = [];
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const rad = r * (0.78 + Math.random() * 0.40);
        vertices.push({
          x: Math.cos(angle) * rad,
          y: Math.sin(angle) * rad
        });
      }

      const craters = [];
      const numCraters = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < numCraters; i++) {
        const ca = Math.random() * Math.PI * 2;
        const cd = Math.random() * (r * 0.52);
        craters.push({
          ox: Math.cos(ca) * cd,
          oy: Math.sin(ca) * cd,
          r: 1.8 + Math.random() * 2.2
        });
      }

      const cracks = [];
      const numCracks = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < numCracks; i++) {
        cracks.push({
          ang: (Math.random() - 0.5) * 1.1,
          len: r * (0.38 + Math.random() * 0.42),
          branchAng: (Math.random() - 0.5) * 0.85
        });
      }

      return {
        x: startX,
        y: startY,
        vx,
        vy,
        radius: r,
        warnTimer,
        vertices,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.035 + Math.random() * 0.04),
        craters,
        cracks,
        destroyed: false
      };
    }

    function spawnFishSchool(centerY) {
      const cfg = FISH_CONFIG[selectedLevel] || FISH_CONFIG.normal;
      const count = cfg.count;
      const minX = W > 700 ? -340 : -260;
      const baseSpeed = currentPipeSpeed();

      for (let i = 0; i < count; i++) {
        const layer = i < count * 0.4 ? "bg" : "fg";
        const size = layer === "bg" ? (9 + Math.random() * 3) : (13 + Math.random() * 5);
        const vx = baseSpeed * cfg.speedMult * (layer === "bg" ? 0.85 : 1.0) * (0.9 + Math.random() * 0.2);

        const randColor = Math.random();
        const colorType = randColor < 0.45 ? "silver" : (randColor < 0.85 ? "coral" : "glow");

        const x = minX + Math.random() * (-25 - minX);
        const baseY = Math.max(85, Math.min(groundY - 65, centerY + (Math.random() - 0.5) * 260));

        fishList.push({
          x,
          y: baseY,
          baseY,
          vx,
          scatterVx: 0,
          scatterVy: 0,
          size,
          layer,
          colorType,
          waveAmp: 10 + Math.random() * 12,
          waveFreq: 0.04 + Math.random() * 0.03,
          phase: Math.random() * Math.PI * 2,
          tailPhase: Math.random() * Math.PI * 2
        });
      }
    }

    // =========================================================================
    // SPEC 2: CHẾ ĐỘ SĂN BOSS & VƯỢT HẦM (LOGIC & HIỆU ỨNG CHIÊU THỨC THEO SKIN)
    // =========================================================================

    function spawnPlayerAttack(isHeavy) {
      const roundScale = isHeavy ? (1 + (bossRound - 1) * 0.24) : (1 + (bossRound - 1) * 0.22);
      const overdriveMult = overdriveTimer > 0 ? 1.25 : 1.0;
      const dmg = Math.round((isHeavy ? 42 : 10) * roundScale * overdriveMult);
      const vx = isHeavy ? 13 : 8.5;
      const startX = bird.x + bird.radius + 6;
      const startY = bird.y;

      let style = "feather";
      let color1 = "#ffffff";
      let color2 = "#ffd700";
      let size = isHeavy ? 18 : 10;

      // Ánh xạ đồ họa chiêu thức tương xứng giá trị 27 skin
      if (equippedSkin === "immortalPhoenix") {
        const form = skinForms.immortalPhoenix || "solar";
        if (form === "azure") {
          style = isHeavy ? "heavyAzurePhoenix" : "azurePhoenix";
          color1 = "#38bdf8";
          color2 = "#ffffff";
          size = isHeavy ? 26 : 14;
        } else {
          style = isHeavy ? "heavySolarPhoenix" : "solarPhoenix";
          color1 = "#f59e0b";
          color2 = "#ef4444";
          size = isHeavy ? 26 : 14;
        }
      } else if (equippedSkin === "symbioteWeaver") {
        const form = skinForms.symbioteWeaver || "spider";
        if (form === "venom") {
          style = isHeavy ? "heavyVenomTendril" : "venomTendril";
          color1 = "#0f172a";
          color2 = "#a855f7";
          size = isHeavy ? 24 : 12;
        } else {
          style = isHeavy ? "heavySpiderWeb" : "spiderWeb";
          color1 = "#ffffff";
          color2 = "#ef4444";
          size = isHeavy ? 22 : 11;
        }
      } else if (equippedSkin === "bladeSovereign") {
        const form = skinForms.bladeSovereign || "divine";
        if (form === "abyssal") {
          style = isHeavy ? "heavyAbyssalBlade" : "abyssalBlade";
          color1 = "#dc2626";
          color2 = "#7c3aed";
          size = isHeavy ? 26 : 14;
        } else {
          style = isHeavy ? "heavyDivineSword" : "divineSword";
          color1 = "#fde047";
          color2 = "#ffffff";
          size = isHeavy ? 26 : 14;
        }
      } else if (equippedSkin === "classic") {
        style = "feather";
        color1 = "#f8fafc";
        color2 = "#fde047";
      } else if (equippedSkin === "ocean") {
        style = "waterArrow";
        color1 = "#0284c7";
        color2 = "#38bdf8";
      } else if (equippedSkin === "emerald") {
        style = "emeraldShuriken";
        color1 = "#10b981";
        color2 = "#34d399";
      } else if (equippedSkin === "sunset") {
        style = "fireball";
        color1 = "#f97316";
        color2 = "#ef4444";
      } else if (equippedSkin === "magma") {
        style = "magmaRock";
        color1 = "#dc2626";
        color2 = "#f97316";
      } else if (equippedSkin === "frost") {
        style = "iceArrow";
        color1 = "#67e8f9";
        color2 = "#ffffff";
      } else if (equippedSkin === "phantom") {
        style = "ghostFlame";
        color1 = "#8b5cf6";
        color2 = "#38bdf8";
      } else if (equippedSkin === "cyberpunk") {
        style = "neonLaser";
        color1 = "#06b6d4";
        color2 = "#ec4899";
      } else if (equippedSkin === "galaxy") {
        style = "galaxyStar";
        color1 = "#a855f7";
        color2 = "#ec4899";
      } else if (equippedSkin === "rainbow") {
        style = "rainbowOrb";
        color1 = "#f43f5e";
        color2 = "#10b981";
      } else if (equippedSkin === "royal") {
        style = "royalSpear";
        color1 = "#eab308";
        color2 = "#ffffff";
      } else if (equippedSkin === "shadowDragon") {
        style = isHeavy ? "heavyShadowDragon" : "shadowDragon";
        color1 = "#1e1b4b";
        color2 = "#ec4899";
      } else if (equippedSkin === "thunderGod") {
        style = isHeavy ? "heavyThunderGod" : "thunderGod";
        color1 = "#38bdf8";
        color2 = "#fde047";
      } else if (equippedSkin === "nebulaPhoenix") {
        style = "nebulaComet";
        color1 = "#c084fc";
        color2 = "#38bdf8";
      } else if (equippedSkin === "bloodMoon") {
        style = "bloodMoonCrescent";
        color1 = "#991b1b";
        color2 = "#ef4444";
      } else if (equippedSkin === "mechaTitan") {
        style = "mechaMissile";
        color1 = "#475569";
        color2 = "#f97316";
      } else if (equippedSkin === "cosmicSovereign") {
        style = "cosmicPlanet";
        color1 = "#6366f1";
        color2 = "#f59e0b";
      } else if (equippedSkin === "voidSingularity") {
        style = isHeavy ? "heavyVoidSingularity" : "voidSingularity";
        color1 = "#09090b";
        color2 = "#f97316";
      } else if (equippedSkin === "celestialDragon") {
        style = "celestialPearl";
        color1 = "#10b981";
        color2 = "#fbbf24";
      } else if (equippedSkin === "archangelSeraph") {
        style = "seraphSpear";
        color1 = "#ffffff";
        color2 = "#fde047";
      } else if (equippedSkin === "abyssalOverlord") {
        style = "abyssalOrb";
        color1 = "#7f1d1d";
        color2 = "#f97316";
      } else if (equippedSkin === "quantumGlitch") {
        style = "quantumCube";
        color1 = "#06b6d4";
        color2 = "#f43f5e";
      } else if (equippedSkin === "chronosEternal") {
        style = isHeavy ? "heavyChronosClock" : "chronosClock";
        color1 = "#38bdf8";
        color2 = "#fbbf24";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "genesisPrimordial") {
        style = isHeavy ? "heavyGenesisDna" : "genesisDna";
        color1 = "#fde047";
        color2 = "#8b5cf6";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "oceanEmperor") {
        style = isHeavy ? "heavyTrident" : "trident";
        color1 = "#38bdf8";
        color2 = "#fbbf24";
        size = isHeavy ? 24 : 12;
      } else if (equippedSkin === "frostMonarch") {
        style = isHeavy ? "heavyFrostLance" : "frostLance";
        color1 = "#f0f9ff";
        color2 = "#7dd3fc";
        size = isHeavy ? 24 : 12;
      } else if (equippedSkin === "cyberSamurai") {
        style = isHeavy ? "heavySakuraSlash" : "sakuraSlash";
        color1 = "#f472b6";
        color2 = "#dc2626";
        size = isHeavy ? 24 : 12;
      } else if (equippedSkin === "pharaohRa") {
        style = isHeavy ? "heavySolarAnkh" : "solarAnkh";
        color1 = "#fde047";
        color2 = "#f59e0b";
        size = isHeavy ? 24 : 12;
      } else if (equippedSkin === "sylvanQueen") {
        style = isHeavy ? "heavyPetalStorm" : "petalStorm";
        color1 = "#6ee7b7";
        color2 = "#f472b6";
        size = isHeavy ? 24 : 12;
      } else if (equippedSkin === "stormLeviathan") {
        style = isHeavy ? "heavyStormFang" : "stormFang";
        color1 = "#2dd4bf";
        color2 = "#fde047";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "eclipseReaper") {
        style = isHeavy ? "heavySoulScythe" : "soulScythe";
        color1 = "#38bdf8";
        color2 = "#0f172a";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "astralMecha") {
        style = isHeavy ? "heavyPhotonBeam" : "photonBeam";
        color1 = "#38bdf8";
        color2 = "#fde047";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "sacredQilin") {
        style = isHeavy ? "heavyQilinOrb" : "qilinOrb";
        color1 = "#10b981";
        color2 = "#fde047";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "celestialMaestro") {
        style = isHeavy ? "heavySoundWave" : "soundWave";
        color1 = "#fde047";
        color2 = "#c084fc";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "pixelOverlord") {
        const curEra = skinForms.pixelOverlord || "8bit";
        if (curEra === "8bit") {
          style = isHeavy ? "heavyPixel8bit" : "pixel8bit";
          color1 = "#9bbc0f";
          color2 = "#306230";
          size = isHeavy ? 26 : 12;
        } else if (curEra === "16bit") {
          style = isHeavy ? "heavyPixel16bit" : "pixel16bit";
          color1 = "#fde047";
          color2 = "#dc2626";
          size = isHeavy ? 26 : 12;
        } else if (curEra === "neon") {
          style = isHeavy ? "heavyPixelNeon" : "pixelNeon";
          color1 = "#ff2a85";
          color2 = "#00f5d4";
          size = isHeavy ? 26 : 12;
        } else if (curEra === "glitch") {
          style = isHeavy ? "heavyPixelGlitch" : "pixelGlitch";
          color1 = "#ff0055";
          color2 = "#00ffcc";
          size = isHeavy ? 26 : 12;
        }
      } else if (equippedSkin === "cyberPrime") {
        const isNemesis = skinForms.cyberPrime === "nemesis";
        style = isNemesis
          ? (isHeavy ? "heavyFusionCannon" : "fusionCannon")
          : (isHeavy ? "heavyIonCannon" : "ionCannon");
        color1 = isNemesis ? "#a855f7" : "#38bdf8";
        color2 = isNemesis ? "#ef4444" : "#f59e0b";
        size = isHeavy ? 28 : 15;
      } else if (equippedSkin === "kitsuneSpirit") {
        const isCrimson = skinForms.kitsuneSpirit === "crimson";
        style = isCrimson
          ? (isHeavy ? "heavyCrimsonFoxfire" : "crimsonFoxfire")
          : (isHeavy ? "heavyCelestialFoxfire" : "celestialFoxfire");
        color1 = isCrimson ? "#ef4444" : "#38bdf8";
        color2 = isCrimson ? "#f97316" : "#fef08a";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "celestialFallen") {
        const isDemon = skinForms.celestialFallen === "demon";
        style = isDemon
          ? (isHeavy ? "heavyDemonCrescent" : "demonCrescent")
          : (isHeavy ? "heavyAngelLance" : "angelLance");
        color1 = isDemon ? "#dc2626" : "#fde047";
        color2 = isDemon ? "#f97316" : "#ffffff";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "twinDragon") {
        const isObs = skinForms.twinDragon === "obsidian";
        style = isObs
          ? (isHeavy ? "heavyObsidianDragonFang" : "obsidianDragonFang")
          : (isHeavy ? "heavyJadeDragonOrb" : "jadeDragonOrb");
        color1 = isObs ? "#a855f7" : "#10b981";
        color2 = isObs ? "#f43f5e" : "#fde047";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "shinobiShogun") {
        const isOni = skinForms.shinobiShogun === "oni";
        style = isOni
          ? (isHeavy ? "heavyOniBloodSlash" : "oniBloodSlash")
          : (isHeavy ? "heavyRasenShuriken" : "rasenShuriken");
        color1 = isOni ? "#ef4444" : "#38bdf8";
        color2 = isOni ? "#fbbf24" : "#ffffff";
        size = isHeavy ? 26 : 14;
      } else if (equippedSkin === "anubisHorus") {
        const isAnubis = skinForms.anubisHorus === "anubis";
        style = isAnubis
          ? (isHeavy ? "heavyAnubisSoulFang" : "anubisSoulFang")
          : (isHeavy ? "heavyHorusSolarEye" : "horusSolarEye");
        color1 = isAnubis ? "#8b5cf6" : "#fbbf24";
        color2 = isAnubis ? "#2dd4bf" : "#ffffff";
        size = isHeavy ? 26 : 14;
      }

      playerProjectiles.push({
        x: startX,
        y: startY,
        vx,
        vy: 0,
        dmg,
        isHeavy,
        style,
        color1,
        color2,
        size,
        rot: 0,
        rotSpeed: isHeavy ? 0.12 : 0.08,
        radius: size,
        trail: [],
        age: 0
      });

      // Muzzle Flash hiệu ứng xuất chiêu
      particles.push({
        x: bird.x + 20,
        y: bird.y,
        vx: 0,
        vy: 0,
        life: 12,
        maxLife: 12,
        color: color1 || "#fde047",
        kind: "shockwave",
        size: isHeavy ? 18 : 8
      });
      const muzzleCount = isHeavy ? 8 : 4;
      for (let i = 0; i < muzzleCount; i++) {
        const ang = (Math.random() - 0.5) * 1.3;
        const spd = 2.5 + Math.random() * (isHeavy ? 5.0 : 3.5);
        particles.push({
          x: bird.x + 20,
          y: bird.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 14 + Math.random() * 10,
          maxLife: 24,
          color: Math.random() < 0.5 ? color1 : color2,
          kind: isHeavy ? "star" : "spark",
          size: isHeavy ? 2.5 : 1.5
        });
      }

      if (isHeavy) {
        if (style === "heavyDivineSword") {
          playerProjectiles.push(
            { x: startX - 16, y: startY - 26, vx, vy: 0, dmg: 0, isCompanion: true, style: "divineSword", color1, color2, size: 14, radius: 10, trail: [], age: 0 },
            { x: startX - 16, y: startY + 26, vx, vy: 0, dmg: 0, isCompanion: true, style: "divineSword", color1, color2, size: 14, radius: 10, trail: [], age: 0 },
            { x: startX - 32, y: startY - 48, vx, vy: 0, dmg: 0, isCompanion: true, style: "divineSword", color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 32, y: startY + 48, vx, vy: 0, dmg: 0, isCompanion: true, style: "divineSword", color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        } else if (style === "heavyVenomTendril") {
          playerProjectiles.push(
            { x: startX - 12, y: startY - 20, vx, vy: 0, dmg: 0, isCompanion: true, style: "venomTendril", color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 12, y: startY + 20, vx, vy: 0, dmg: 0, isCompanion: true, style: "venomTendril", color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        } else if (style === "heavyAbyssalBlade") {
          playerProjectiles.push(
            { x: startX - 14, y: startY - 24, vx: vx * 0.96, vy: 0, dmg: 0, isCompanion: true, style: "abyssalBlade", color1, color2, size: 16, radius: 10, trail: [], age: 0 },
            { x: startX - 14, y: startY + 24, vx: vx * 0.96, vy: 0, dmg: 0, isCompanion: true, style: "abyssalBlade", color1, color2, size: 16, radius: 10, trail: [], age: 0 }
          );
        } else if (style === "heavyFrostLance") {
          playerProjectiles.push(
            { x: startX - 14, y: startY - 22, vx, vy: 0, dmg: 0, isCompanion: true, style: "frostLance", color1, color2, size: 14, radius: 10, trail: [], age: 0 },
            { x: startX - 14, y: startY + 22, vx, vy: 0, dmg: 0, isCompanion: true, style: "frostLance", color1, color2, size: 14, radius: 10, trail: [], age: 0 }
          );
        } else if (style === "heavyPixel16bit") {
          playerProjectiles.push(
            { x: startX - 10, y: startY - 22, vx: vx * 0.96, vy: 0, dmg: 0, isCompanion: true, style: "pixel16bit", color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 10, y: startY + 22, vx: vx * 0.96, vy: 0, dmg: 0, isCompanion: true, style: "pixel16bit", color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        } else if (style === "heavyIonCannon") {
          playerProjectiles.splice(
            playerProjectiles.length - 1,
            0,
            { x: startX - 12, y: startY - 24, vx: vx * 1.02, vy: 0, dmg: 0, isCompanion: true, style: "ionCannon", color1: "#38bdf8", color2: "#f59e0b", size: 14, radius: 10, trail: [], age: 0 },
            { x: startX - 12, y: startY + 24, vx: vx * 1.02, vy: 0, dmg: 0, isCompanion: true, style: "ionCannon", color1: "#38bdf8", color2: "#f59e0b", size: 14, radius: 10, trail: [], age: 0 }
          );
        } else if (style === "heavyFusionCannon") {
          playerProjectiles.splice(
            playerProjectiles.length - 1,
            0,
            { x: startX - 12, y: startY - 24, vx: vx * 0.98, vy: 0, dmg: 0, isCompanion: true, style: "fusionCannon", color1: "#a855f7", color2: "#ef4444", size: 14, radius: 10, trail: [], age: 0 },
            { x: startX - 12, y: startY + 24, vx: vx * 0.98, vy: 0, dmg: 0, isCompanion: true, style: "fusionCannon", color1: "#a855f7", color2: "#ef4444", size: 14, radius: 10, trail: [], age: 0 }
          );
        } else if (style === "heavyCelestialFoxfire" || style === "heavyCrimsonFoxfire") {
          const baseStyle = style === "heavyCrimsonFoxfire" ? "crimsonFoxfire" : "celestialFoxfire";
          playerProjectiles.push(
            { x: startX - 14, y: startY - 22, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 14, y: startY + 22, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        } else if (style === "heavyAngelLance" || style === "heavyDemonCrescent") {
          const baseStyle = style === "heavyDemonCrescent" ? "demonCrescent" : "angelLance";
          playerProjectiles.push(
            { x: startX - 14, y: startY - 24, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 14, y: startY + 24, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        } else if (style === "heavyObsidianDragonFang" || style === "heavyJadeDragonOrb") {
          const baseStyle = style === "heavyObsidianDragonFang" ? "obsidianDragonFang" : "jadeDragonOrb";
          playerProjectiles.push(
            { x: startX - 14, y: startY - 22, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 },
            { x: startX - 14, y: startY + 22, vx, vy: 0, dmg: 0, isCompanion: true, style: baseStyle, color1, color2, size: 12, radius: 8, trail: [], age: 0 }
          );
        }
      }
    }

    function spawnHitImpact(proj, boss) {
      if (proj.isCompanion || proj.dmg === 0) return;
      const bx = boss.x;
      const by = boss.y;
      const style = (proj.style || "").toLowerCase();

      if (style.includes("solarphoenix")) {
        makeParticles(bx, by, "#f97316", "spark", 14);
        makeParticles(bx, by, "#fde047", "star", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: -0.4, vy: 0,
            life: 28, maxLife: 28,
            color: "#ea580c", kind: "phoenixWingBurst", size: 0.95
          });
        }
      } else if (style.includes("azurephoenix")) {
        makeParticles(bx, by, "#38bdf8", "snowflake", 12);
        makeParticles(bx, by, "#ffffff", "spark", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: -0.4, vy: 0,
            life: 28, maxLife: 28,
            color: "#0284c7", kind: "phoenixWingBurst", size: 0.95
          });
        }
      } else if (style === "fireball") {
        makeParticles(bx, by, "#f97316", "ember", 12);
        makeParticles(bx, by, "#fde047", "spark", 8);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#f97316", kind: "shockwave", size: 16
          });
        }
      } else if (style === "magmarock") {
        makeParticles(bx, by, "#292524", "pixel", 6);
        makeParticles(bx, by, "#dc2626", "pixel", 6);
        makeParticles(bx, by, "#f97316", "lava", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#dc2626", kind: "shockwave", size: 18
          });
        }
      } else if (style === "icearrow") {
        makeParticles(bx, by, "#67e8f9", "snowflake", 14);
        makeParticles(bx, by, "#ffffff", "pixel", 8);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#67e8f9", kind: "shockwave", size: 18
          });
        }
      } else if (style.includes("spiderweb")) {
        makeParticles(bx, by, "#ffffff", "spark", 12);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 35, maxLife: 35,
            color: "#ffffff", kind: "webBurst", size: 0.9
          });
        }
      } else if (style.includes("venomtendril")) {
        makeParticles(bx, by, "#a855f7", "spark", 12);
        makeParticles(bx, by, "#0f172a", "pixel", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: -0.2, vy: 0,
            life: 28, maxLife: 28,
            color: "#9333ea", kind: "symbioteLash", size: 0.9
          });
        }
      } else if (style.includes("divinesword")) {
        makeParticles(bx, by, "#fde047", "royal", 14);
        makeParticles(bx, by, "#ffffff", "spark", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: -0.3, vy: 0,
            life: 30, maxLife: 30,
            color: "#fde047", kind: "bladeCross", size: 36
          });
        }
      } else if (style.includes("abyssalblade") || style === "bloodmooncrescent") {
        makeParticles(bx, by, "#dc2626", "spark", 14);
        makeParticles(bx, by, "#7c3aed", "spark", 10);
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20,
          color: "#ef4444", kind: "slash", size: 28
        });
      } else if (style.includes("thundergod")) {
        makeParticles(bx, by, "#38bdf8", "bolt", 16);
        makeParticles(bx, by, "#fde047", "spark", 12);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#fde047", kind: "shockwave", size: 32
          });
        }
      } else if (style.includes("chronosclock")) {
        makeParticles(bx, by, "#38bdf8", "star", 10);
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 30, maxLife: 30,
          color: "#fbbf24", kind: "timeRing", size: 22
        });
        if (proj.isHeavy) {
          for (const num of ["XII", "III", "VI", "IX"]) {
            particles.push({
              x: bx + (Math.random() - 0.5) * 40,
              y: by + (Math.random() - 0.5) * 40,
              vx: (Math.random() - 0.5) * 3,
              vy: (Math.random() - 0.5) * 3,
              life: 35, maxLife: 35,
              color: "#fde047", kind: "glyph", text: num, size: 14
            });
          }
        }
      } else if ((style.includes("genesisdna") || style === "genesisdna")) {
        for (const c of ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"]) {
          makeParticles(bx, by, c, "star", 3);
        }
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 25, maxLife: 25,
          color: "#fde047", kind: "shockwave", size: 28
        });
      } else if ((style.includes("quantumcube") || style === "quantumcube")) {
        makeParticles(bx, by, "#06b6d4", "pixel", 12);
        makeParticles(bx, by, "#ec4899", "pixel", 12);
      } else if (style.includes("voidsingularity")) {
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 25, maxLife: 25,
          color: "#f97316", kind: "implosion", size: 28
        });
        makeParticles(bx, by, "#7c3aed", "spark", 10);
      } else if (style === "waterarrow") {
        makeParticles(bx, by, "#38bdf8", "bubble", 12);
      } else if (style === "emeraldshuriken") {
        makeParticles(bx, by, "#10b981", "leaf", 12);
      } else if (style === "feather") {
        makeParticles(bx, by, "#f8fafc", "feather", 8);
      } else if (style.includes("trident")) {
        makeParticles(bx, by, "#38bdf8", "bubble", 12);
        makeParticles(bx, by, "#0284c7", "spark", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#0284c7", kind: "shockwave", size: 18
          });
        }
      } else if (style.includes("frostlance")) {
        makeParticles(bx, by, "#f0f9ff", "snowflake", 14);
        makeParticles(bx, by, "#ffffff", "pixel", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#7dd3fc", kind: "shockwave", size: 18
          });
        }
      } else if (style.includes("sakuraslash")) {
        makeParticles(bx, by, "#f472b6", "leaf", 12);
        particles.push({
          x: bx, y: by, vx: 2.5, vy: 0,
          life: 18, maxLife: 18,
          color: "#dc2626", kind: "slash", size: 24
        });
      } else if (style.includes("solarankh")) {
        makeParticles(bx, by, "#fde047", "royal", 12);
        makeParticles(bx, by, "#ffffff", "spark", 8);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#f59e0b", kind: "shockwave", size: 20
          });
        }
      } else if (style.includes("petalstorm")) {
        makeParticles(bx, by, "#6ee7b7", "leaf", 12);
        makeParticles(bx, by, "#f472b6", "star", 10);
      } else if (style.includes("stormfang")) {
        makeParticles(bx, by, "#38bdf8", "bolt", 8);
        makeParticles(bx, by, "#fde047", "spark", 10);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#2dd4bf", kind: "shockwave", size: 20
          });
        }
      } else if (style.includes("soulscythe")) {
        makeParticles(bx, by, "#38bdf8", "wisp", 10);
        makeParticles(bx, by, "#0f172a", "wisp", 8);
        particles.push({
          x: bx, y: by, vx: 2.2, vy: 0,
          life: 16, maxLife: 16,
          color: "#38bdf8", kind: "slash", size: 22
        });
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 22, maxLife: 22,
            color: "#0f172a", kind: "implosion", size: 26
          });
        }
      } else if (style.includes("photonbeam")) {
        makeParticles(bx, by, "#38bdf8", "pixel", 12);
        makeParticles(bx, by, "#fbbf24", "pixel", 8);
        makeParticles(bx, by, "#ffffff", "spark", 8);
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#38bdf8", kind: "shockwave", size: 22
          });
        }
      } else if (style.includes("qilinorb")) {
        const qCols = ["#fde047", "#38bdf8", "#f472b6", "#10b981", "#fb923c"];
        for (const qc of qCols) {
          makeParticles(bx, by, qc, "royal", 3);
        }
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#10b981", kind: "shockwave", size: 20
          });
        }
      } else if (style.includes("soundwave")) {
        const notes = ["♪", "♫", "𝄞"];
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: bx + (Math.random() - 0.5) * 20,
            y: by + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
            life: 24, maxLife: 24,
            color: Math.random() < 0.6 ? "#fde047" : "#c084fc",
            kind: "glyph",
            text: notes[i % notes.length],
            size: 16
          });
        }
        if (proj.isHeavy) {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 24, maxLife: 24,
            color: "#fde047", kind: "shockwave", size: 22
          });
        }
      } else if (style.includes("pixel8bit")) {
        makeParticles(bx, by, "#9bbc0f", "pixel", 12);
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: "#9bbc0f", kind: "pixelShockwave", size: 16
        });
      } else if (style.includes("pixel16bit")) {
        makeParticles(bx, by, "#fde047", "pixel", 7);
        makeParticles(bx, by, "#dc2626", "pixel", 7);
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: "#fde047", kind: "pixelShockwave", size: 18
        });
      } else if (style.includes("pixelneon")) {
        makeParticles(bx, by, "#ff2a85", "pixel", 7);
        makeParticles(bx, by, "#00f5d4", "pixel", 7);
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: "#ff2a85", kind: "pixelShockwave", size: 16
        });
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#00f5d4", kind: "pixelShockwave", size: 24
        });
      } else if (style.includes("pixelglitch")) {
        makeParticles(bx, by, "#ff0055", "pixel", 6);
        makeParticles(bx, by, "#00ffcc", "pixel", 6);
        makeParticles(bx, by, "#ffffff", "pixel", 6);
        particles.push({
          x: bx - 4, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20, color: "#ff0055", kind: "pixelShockwave", size: 16
        });
        particles.push({
          x: bx + 4, y: by, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: "#00ffcc", kind: "pixelShockwave", size: 22
        });
      } else if (style.includes("ioncannon")) {
        makeParticles(bx, by, "#38bdf8", "bolt", 10);
        makeParticles(bx, by, "#f59e0b", "spark", 12);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#38bdf8", kind: "shockwave", size: proj.isHeavy ? 30 : 16 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 26, maxLife: 26, color: "#38bdf8", subColor: "#f59e0b", kind: "cyberMatrixGrid", size: 1.25, rot: 0 });
          triggerPostFxPulse("#38bdf8", 0.75);
        }
      } else if (style.includes("fusioncannon")) {
        makeParticles(bx, by, "#a855f7", "bolt", 10);
        makeParticles(bx, by, "#ef4444", "debris", 10);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#a855f7", kind: "shockwave", size: proj.isHeavy ? 32 : 16 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 26, maxLife: 26, color: "#a855f7", subColor: "#ef4444", kind: "cyberDarkRift", size: 1.25, rot: 0 });
          triggerPostFxPulse("#a855f7", 0.78);
        }
      } else if (style.includes("foxfire")) {
        makeParticles(bx, by, proj.color1, "ember", 12);
        makeParticles(bx, by, proj.color2, "star", 8);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: proj.color1, kind: "shockwave", size: proj.isHeavy ? 28 : 14 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: proj.color1, subColor: proj.color2, kind: style.includes("crimson") ? "crimsonMoonSlash" : "kitsunePetalSeal", size: 1.2, rot: 0 });
          triggerPostFxPulse(proj.color1, 0.7);
        }
      } else if (style.includes("angellance") || style.includes("demoncrescent")) {
        makeParticles(bx, by, proj.color1, "royal", 12);
        makeParticles(bx, by, proj.color2, "slash", 6);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: proj.color1, kind: "shockwave", size: proj.isHeavy ? 28 : 15 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: proj.color1, subColor: proj.color2, kind: style.includes("demon") ? "infernoCrackBurst" : "seraphHaloBurst", size: 1.2, rot: 0 });
          triggerPostFxPulse(proj.color1, 0.7);
        }
      } else if (style.includes("dragonorb") || style.includes("dragonfang")) {
        makeParticles(bx, by, proj.color1, "bolt", 8);
        makeParticles(bx, by, proj.color2, "star", 10);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: proj.color1, kind: "shockwave", size: proj.isHeavy ? 30 : 15 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: proj.color1, subColor: proj.color2, kind: style.includes("obsidian") ? "voidFangTear" : "taijiWaveBurst", size: 1.2, rot: 0 });
          triggerPostFxPulse(proj.color1, 0.72);
        }
      } else if (style.includes("rasenshuriken") || style.includes("onibloodslash")) {
        makeParticles(bx, by, proj.color1, "slash", 8);
        makeParticles(bx, by, proj.color2, "spark", 12);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: proj.color1, kind: "shockwave", size: proj.isHeavy ? 28 : 15 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: proj.color1, subColor: proj.color2, kind: style.includes("oni") ? "shogunInkCleave" : "shinobiWindVortex", size: 1.2, rot: 0 });
          triggerPostFxPulse(proj.color1, 0.72);
        }
      } else if (style.includes("horussolareye") || style.includes("anubissoulfang")) {
        makeParticles(bx, by, proj.color1, "royal", 12);
        makeParticles(bx, by, proj.color2, "star", 10);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: proj.color1, kind: "shockwave", size: proj.isHeavy ? 30 : 16 });
        if (proj.isHeavy) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: proj.color1, subColor: proj.color2, kind: style.includes("anubis") ? "anubisSoulVortex" : "horusSunGlyph", size: 1.2, rot: 0 });
          triggerPostFxPulse(proj.color1, 0.72);
        }
      } else {
        makeParticles(bx, by, proj.color1 || "#ffd700", "star", 10);
        makeParticles(bx, by, proj.color2 || "#ffffff", "spark", 8);
      }
    }

    function handleBossPlayerHit(cause = "bossBullet", meta = null) {
      if (devMode || shieldInvuln > 0) return false;
      if (bossShield) {
        bossShield = false;
        shieldInvuln = 55;
        bossProjectiles = bossProjectiles.filter(p => {
          if (p.kind === "shockwaveWall") {
            return Math.abs(p.x - bird.x) > 130;
          }
          const d = Math.hypot(p.x - bird.x, p.y - bird.y);
          return d > 130;
        });
        screenShake = 8;
        particles.push({
          x: bird.x, y: bird.y, vx: 0, vy: 0,
          life: 25, maxLife: 25,
          color: "#10b981", kind: "shockwave", size: 8
        });
        return false;
      }
      endGame(cause, meta);
      return true;
    }

    function updateBossRaid(dt, physics, speed) {
      if (!boss) spawnBoss(bossRound);

      let cdMult = selectedLevel === "easy" ? 1.25 : (selectedLevel === "hard" ? 0.8 : 1.0);
      const isEnraged = !boss.defeated && (boss.hp / boss.maxHp <= 0.4);
      if (isEnraged) {
        cdMult *= 0.88;
        if (Math.floor(worldTime) % 6 === 0) {
          const eyeX = boss.x - (W <= 600 ? 11 : 14);
          const eyeY = boss.y - (W <= 600 ? 1.6 : 2);
          const enragedColor = (boss.type === "mechaCarrier" || boss.type === "ancientDragon" || boss.type === "solarEmperor")
            ? (Math.random() < 0.5 ? "#ef4444" : "#f59e0b")
            : (boss.type === "voidEntity"
              ? (Math.random() < 0.5 ? "#c084fc" : "#e879f9")
              : (Math.random() < 0.5 ? "#38bdf8" : "#22d3ee"));
          particles.push({
            x: eyeX + (Math.random() - 0.5) * 4,
            y: eyeY + (Math.random() - 0.5) * 4,
            vx: -0.8 - Math.random() * 1.4,
            vy: (Math.random() - 0.5) * 1.5,
            life: 16,
            maxLife: 16,
            color: enragedColor,
            kind: "ember",
            size: 2.2
          });
        }
      }

      if (boss.castAnimTimer > 0) {
        boss.castAnimTimer = Math.max(0, boss.castAnimTimer - dt);
      }
      if (boss.type === "glacialEmpress" && boss.castAnimTimer > 0 && Math.random() < 0.7) {
        particles.push({
          x: boss.x - 40,
          y: boss.y + 4,
          vx: -3.2 - Math.random() * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          life: 14 + Math.random() * 6,
          maxLife: 20,
          color: "#e0f2fe",
          kind: "spark",
          size: 2.2
        });
      }
      const spdMult = selectedLevel === "easy" ? 0.85 : (selectedLevel === "hard" ? 1.15 : 1.0);
      const mobileSpd = W <= 600 ? 0.62 : 1.0;
      const finalSpd = spdMult * mobileSpd;

      if (boss.webDebuff > 0) {
        boss.webDebuff -= dt;
      }

      // Vị trí mục tiêu và trượt vào mượt mà
      const targetX = W > 600 ? W - 135 : W - 62;
      boss.targetX = targetX;
      boss.entryX += (targetX - boss.entryX) * 0.1 * dt;
      boss.x = boss.entryX + boss.recoilX;
      boss.radius = W <= 600 ? 36 : 44;

      // Giảm chấn độ giật và chớp sáng trúng đạn
      if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
      boss.recoilX *= Math.pow(0.82, dt);
      if (Math.abs(boss.recoilX) < 0.05) boss.recoilX = 0;

      // Trôi nhịp nhàng khi còn sống (dao động chậm hơn 0.7x khi đang quét Laser)
      if (!boss.defeated) {
        boss.baseY = Math.round(groundY * 0.44);
        const moveAmp = boss.webDebuff > 0 ? 30 : (W <= 600 ? 68 : 85);
        const phaseStep = (boss.laserActiveTimer > 0 ? 0.024 : 0.035) * dt;
        boss.laserPhase = (boss.laserPhase !== undefined ? boss.laserPhase : worldTime * 0.035) + phaseStep;
        boss.y = boss.baseY + Math.sin(boss.laserPhase) * moveAmp;

        // Boss 1 Hàng Không Mẫu Hạm: nòng pháo bám theo chim trong góc ±0.45 rad (hướng trái Math.PI)
        if (boss.type === "mechaCarrier") {
          const aimAng = Math.atan2(bird.y - boss.y, bird.x - boss.x);
          let diff = aimAng - Math.PI;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          const clampedDiff = Math.max(-0.45, Math.min(0.45, diff));
          boss.turretAngle = Math.PI + clampedDiff;
        }

        // Boss 2 Hắc Long: Tụ chiêu Cầu Lửa 0.4s (24 frames) há hàm và hút tàn lửa
        if (boss.type === "ancientDragon" && boss.isChargingFireball) {
          boss.chargeTimer -= dt;
          boss.jawOpen = Math.min(1.0, (boss.jawOpen || 0) + 0.12 * dt);
          if (Math.random() < 0.85) {
            const startAng = Math.random() * Math.PI * 2;
            const startDist = 32 + Math.random() * 24;
            const mouthX = boss.x - 34;
            const mouthY = boss.y + 6;
            const sx = mouthX + Math.cos(startAng) * startDist;
            const sy = mouthY + Math.sin(startAng) * startDist;
            particles.push({
              x: sx,
              y: sy,
              vx: (mouthX - sx) * 0.12,
              vy: (mouthY - sy) * 0.12,
              life: 14,
              maxLife: 14,
              color: Math.random() < 0.5 ? "#f97316" : "#fde047",
              kind: "ember",
              size: 2.2
            });
          }

          if (boss.chargeTimer <= 0) {
            boss.isChargingFireball = false;
            boss.jawOpen = 0;
            const baseAngle = Math.atan2(bird.y - boss.y, bird.x - boss.x);
            const offsets = W <= 600 ? [-0.45, 0, 0.45] : [-0.55, -0.28, 0, 0.28, 0.55];
            for (const offset of offsets) {
              const ang = baseAngle + offset;
              bossProjectiles.push({
                x: boss.x - 25,
                y: boss.y + 4,
                vx: Math.cos(ang) * 3.8 * finalSpd,
                vy: Math.sin(ang) * 3.8 * finalSpd,
                radius: 11,
                kind: "fireball",
                color: "#f97316",
                grazed: false
              });
            }
            boss.skillCooldown = 160 * cdMult;
          }
        }
      }

      // Chuỗi 3 vệt Nhật Thực Hỏa Trảo (solarEmperor)
      if (boss.clawWavesLeft > 0 && !boss.defeated && boss.stunTimer <= 0) {
        boss.clawWaveTimer -= dt;
        if (boss.clawWaveTimer <= 0) {
          boss.clawWavesLeft--;
          boss.clawWaveTimer = 22;
          const clawOriginX = boss.x - 28;
          const clawOriginY = boss.y + 12;
          const dy = bird.y - clawOriginY;
          const dx = Math.max(1, clawOriginX - bird.x);
          const targetVy = (dy / dx) * 4.6 * finalSpd;
          const clampedVy = Math.max(-1.35 * finalSpd, Math.min(1.35 * finalSpd, targetVy));
          bossProjectiles.push({
            x: clawOriginX,
            y: clawOriginY,
            vx: -4.6 * finalSpd,
            vy: clampedVy,
            kind: "solarClaw",
            radius: 18,
            w: 24,
            h: 68,
            color: "#f97316",
            trail: [],
            grazed: false
          });
          makeParticles(clawOriginX, clawOriginY, "#f97316", "ember", 8);
        }
      }

      // Xử lý chuỗi nổ 3 nhịp khi Boss bị hạ gục
      if (boss.defeated) {
        bossDefeatedTimer -= dt;

        if (boss.deathTimer > 0) {
          const prevDeath = boss.deathTimer;
          boss.deathTimer -= dt;

          const milestones = [22, 8];
          for (const m of milestones) {
            if (prevDeath >= m && boss.deathTimer < m) {
              const ex = boss.x + (Math.random() - 0.5) * 16;
              const ey = boss.y + (Math.random() - 0.5) * 16;
              makeParticles(ex, ey, "#ef4444", "spark", 18);
              makeParticles(ex, ey, "#fde047", "star", 16);
              makeParticles(ex, ey, "#ffffff", "pixel", 16);
              particles.push({
                x: ex, y: ey, vx: 0, vy: 0,
                life: 24, maxLife: 24,
                color: "#f59e0b", kind: "shockwave", size: 22
              });
              screenShake = Math.max(screenShake, 10);
            }
          }
        }

        if (bossDefeatedTimer <= 0) {
          bossRound++;
          spawnBoss(bossRound);
        }
      } else {
        if (boss.stunTimer > 0) {
          boss.stunTimer -= dt;
        } else {
          // Chỉ đếm hồi chiêu khi Boss đã vào vị trí chiến đấu
          if (Math.abs(boss.entryX - targetX) < 12) {
            if (!boss.isChargingFireball) {
              boss.skillCooldown -= dt;
            }
          }
        }

        if (boss.skillCooldown <= 0 && !boss.isChargingFireball) {
          boss.skillStep = (boss.skillStep || 0) + 1;

          if (boss.type === "mechaCarrier") {
            if (boss.skillStep % 2 === 1) {
              boss.laserWarnTimer = W <= 600 ? 84 : 58;
              boss.laserActiveTimer = 64;
              boss.laserY = boss.y;
              boss.skillCooldown = 150 * cdMult;
            } else {
              const baseAngle = boss.turretAngle || Math.atan2(bird.y - boss.y, bird.x - boss.x);
              const beakX = boss.x - 48;
              const beakY = boss.y + 4;
              for (const offset of [-0.25, 0, 0.25]) {
                const ang = baseAngle + offset;
                bossProjectiles.push({
                  x: beakX,
                  y: beakY,
                  vx: Math.cos(ang) * 4.4 * finalSpd,
                  vy: Math.sin(ang) * 4.4 * finalSpd,
                  radius: 10,
                  kind: "plasma",
                  color: "#38bdf8",
                  trail: [],
                  grazed: false
                });
              }
              makeParticles(beakX, beakY, "#38bdf8", "spark", 8);
              boss.skillCooldown = 130 * cdMult;
            }
          } else if (boss.type === "ancientDragon") {
            if (boss.skillStep % 2 === 1) {
              // Kích hoạt tụ chiêu Cầu Lửa
              boss.isChargingFireball = true;
              boss.chargeTimer = 24;
              boss.jawOpen = 0.2;
            } else {
              boss.castAnimTimer = 18;
              const gapTop = Math.random() < 0.5;
              const gapH = W <= 600 ? 175 : 140;
              const gapY = gapTop ? 50 : groundY - (gapH + 50);
              bossProjectiles.push({
                x: boss.x - 30,
                vx: -3.5 * finalSpd,
                kind: "shockwaveWall",
                gapY: gapY,
                gapH: gapH,
                width: 22,
                color: "#dc2626",
                grazed: false
              });
              boss.skillCooldown = 180 * cdMult;
            }
          } else if (boss.type === "voidEntity") {
            if (boss.skillStep % 2 === 1) {
              const px1 = bird.x + 90 + Math.random() * (W * 0.4);
              const py1 = 120 + Math.random() * (groundY - 240);
              const px2 = bird.x + 120 + Math.random() * (W * 0.35);
              const py2 = 120 + Math.random() * (groundY - 240);
              boss.rifts.push(
                { x: px1, y: py1, timer: 48, linkTimer: 14, fired: false, rot: 0 },
                { x: px2, y: py2, timer: 48, linkTimer: 14, fired: false, rot: 0 }
              );
              boss.skillCooldown = 160 * cdMult;
            } else {
              const spawnX = Math.min(W - 20, bird.x + 350 + Math.random() * 200);
              const spawnY = -20;
              const targetX = bird.x + (Math.random() - 0.5) * 60;
              const targetY = bird.y + (Math.random() - 0.5) * 60;
              const ang = Math.atan2(targetY - spawnY, targetX - spawnX);
              const meteorSpd = 4.8 * finalSpd;

              bossProjectiles.push({
                x: spawnX,
                y: spawnY,
                vx: Math.cos(ang) * meteorSpd,
                vy: Math.sin(ang) * meteorSpd,
                radius: 16,
                rot: 0,
                kind: "voidMeteor",
                color: "#a855f7",
                trail: [],
                grazed: false
              });
              boss.skillCooldown = 150 * cdMult;
            }
          } else if (boss.type === "abyssalKraken") {
            if (boss.skillStep % 2 === 1) {
              // Chiêu 1: Bão Bong Bóng Nổ (bubbleBomb)
              const count = W <= 600 ? 3 : 4;
              for (let i = 0; i < count; i++) {
                const spreadY = (i - (count - 1) / 2) * 36;
                const targetVy = ((bird.y - (boss.y + spreadY)) / 85) * finalSpd;
                bossProjectiles.push({
                  x: boss.x - 34,
                  y: boss.y + spreadY,
                  vx: -2.8 * finalSpd,
                  vy: Math.max(-2.5 * finalSpd, Math.min(2.5 * finalSpd, targetVy)),
                  radius: 15,
                  burstTimer: 65,
                  kind: "bubbleBomb",
                  color: "#2dd4bf",
                  trail: [],
                  grazed: false
                });
              }
              boss.skillCooldown = 140 * cdMult;
            } else {
              // Chiêu 2: Roi Xúc Tu (tentacleSweep)
              boss.castAnimTimer = 22;
              const isTop = Math.random() < 0.5;
              const y1 = isTop ? 0 : groundY * 0.54;
              const y2 = isTop ? groundY * 0.46 : groundY;
              const wTimer = W <= 600 ? 80 : 60;
              boss.hazards.push({
                type: "tentacleSweep",
                side: isTop ? "top" : "bottom",
                y1: y1,
                y2: y2,
                warnTimer: wTimer,
                maxWarn: wTimer,
                activeTimer: 0
              });
              boss.skillCooldown = 160 * cdMult;
            }
          } else if (boss.type === "stormArchon") {
            if (boss.skillStep % 2 === 1) {
              // Chiêu 1 Mới: Lôi Linh Trận (thunderSprite)
              boss.castAnimTimer = 20;
              const count = W <= 600 ? 2 : 3;
              const minGap = 115;
              const wTimer = W <= 600 ? 62 : 44;
              const minY = 85;
              const maxY = groundY - 85;
              const lanes = [];
              for (let i = 0; i < count; i++) {
                let py = minY + Math.random() * (maxY - minY);
                let attempts = 0;
                while (lanes.some(ly => Math.abs(ly - py) < minGap) && attempts < 25) {
                  py = minY + Math.random() * (maxY - minY);
                  attempts++;
                }
                lanes.push(py);
                boss.hazards.push({
                  type: "thunderSprite",
                  startX: boss.x,
                  startY: boss.y,
                  x: boss.x,
                  y: boss.y,
                  targetX: boss.x - 48,
                  targetY: py,
                  moveTimer: 22,
                  warnTimer: wTimer,
                  activeTimer: 22
                });
              }
              boss.skillCooldown = 150 * cdMult;
            } else {
              // Chiêu 2: Cầu Lôi Liên Hoàn (linkedOrb) xuất phát từ đúng quả cầu điện dưới vuốt (boss.x - 2, boss.y + 30)
              const targetY = Math.max(70, Math.min(groundY - 70, bird.y + (Math.random() - 0.5) * 40));
              bossProjectiles.push({
                x: boss.x - 2,
                y: boss.y + 30,
                y1: targetY - 47.5,
                y2: targetY + 47.5,
                vx: -3.8 * finalSpd,
                radius: 11,
                kind: "linkedOrb",
                color: "#38bdf8",
                trail: [],
                grazed: false
              });
              boss.skillCooldown = 150 * cdMult;
            }
          } else if (boss.type === "glacialEmpress") {
            if (boss.skillStep % 2 === 1) {
              // Chiêu 1: Mưa Gai Băng (iceShardDelay)
              boss.castAnimTimer = 20;
              const count = W <= 600 ? 3 : 4;
              for (let i = 0; i < count; i++) {
                const sy = boss.y + (i - (count - 1) / 2) * 32;
                bossProjectiles.push({
                  x: boss.x - 50,
                  y: sy,
                  delayTimer: (i + 1) * 18,
                  vx: 0,
                  vy: 0,
                  ang: Math.PI,
                  radius: 9,
                  kind: "iceShardDelay",
                  color: "#7dd3fc",
                  trail: [],
                  grazed: false
                });
              }
              boss.skillCooldown = 160 * cdMult;
            } else {
              // Chiêu 2: Bão Tuyết Đẩy Lùi (windPushTimer + iceRing)
              boss.windPushTimer = 90;
              const count = 6;
              for (let i = 0; i < count; i++) {
                const spreadAngle = Math.PI - 0.55 + (i / (count - 1)) * 1.1;
                bossProjectiles.push({
                  x: boss.x - 30,
                  y: boss.y,
                  vx: Math.cos(spreadAngle) * 3.6 * finalSpd,
                  vy: Math.sin(spreadAngle) * 3.6 * finalSpd,
                  radius: 8,
                  kind: "iceRing",
                  color: "#e0f2fe",
                  trail: [],
                  grazed: false
                });
              }
              boss.skillCooldown = 180 * cdMult;
            }
          } else if (boss.type === "chronosColossus") {
            if (boss.skillStep % 2 === 1) {
              // Chiêu 1: Kim Quét 360° (chronoBolt) - Đợt 1
              makeParticles(boss.x - 2, boss.y + 18, "#f59e0b", "spark", 8);
              const count = W <= 600 ? 4 : 5;
              for (let i = 0; i < count; i++) {
                const ang = Math.PI - 0.65 + (i / (count - 1)) * 1.3;
                bossProjectiles.push({
                  x: boss.x - 2,
                  y: boss.y + 18,
                  vx: Math.cos(ang) * 4.0 * finalSpd,
                  vy: Math.sin(ang) * 4.0 * finalSpd,
                  radius: 8,
                  kind: "chronoBolt",
                  color: "#f59e0b",
                  trail: [],
                  grazed: false
                });
              }
              boss.chronoWave2Timer = 24;
              boss.skillCooldown = 160 * cdMult;
            } else {
              // Chiêu 2: Đảo Nhịp Đạn (timeStopOrb)
              makeParticles(boss.x - 2, boss.y + 18, "#38bdf8", "spark", 8);
              const count = W <= 600 ? 4 : 5;
              for (let i = 0; i < count; i++) {
                const offsetVy = (i - (count - 1) / 2) * 1.3 * finalSpd;
                bossProjectiles.push({
                  x: boss.x - 2,
                  y: boss.y + 18,
                  vx: -4.0 * finalSpd,
                  vy: offsetVy,
                  radius: 10,
                  flyTimer: 24,
                  pauseTimer: 0,
                  lockAngle: 0,
                  kind: "timeStopOrb",
                  color: "#38bdf8",
                  trail: [],
                  grazed: false
                });
              }
              boss.skillCooldown = 170 * cdMult;
            }
          } else if (boss.type === "solarEmperor") {
            if (boss.skillStep % 2 === 1) {
              // Chiêu 1 Mới: Nhật Thực Hỏa Trảo (solarClaw)
              boss.castAnimTimer = 18;
              boss.clawWavesLeft = 3;
              boss.clawWaveTimer = 12;
              boss.skillCooldown = 180 * cdMult;
            } else {
              // Chiêu 2: Vụ Nổ Siêu Tân Tinh (supernovaTimer)
              boss.castAnimTimer = 24;
              boss.supernovaTimer = 72;
              boss.skillCooldown = 200 * cdMult;
            }
          }
        }
      }

      // Bộ đếm Laser của Hàng Không Mẫu Hạm: gắn chặt tọa độ Laser vào Mắt Boss (-14, -2)
      const eyeX = boss.x - (W <= 600 ? 11 : 14);
      boss.laserY = boss.y - (W <= 600 ? 1.6 : 2);

      if (boss.laserWarnTimer > 0) {
        boss.laserWarnTimer -= dt;
      } else if (boss.laserActiveTimer > 0) {
        boss.laserActiveTimer -= dt;
        boss.recoilX = Math.min(14, boss.recoilX + 0.8 * dt);
        if (Math.abs(bird.y - boss.laserY) < 10 + bird.radius && bird.x <= eyeX) {
          if (handleBossPlayerHit("bossLaser")) return;
        }
      }

      // Xử lý Khe nứt Hư Không
      for (const rift of boss.rifts) {
        if (rift.linkTimer > 0) rift.linkTimer -= dt;
        rift.timer -= dt;
        rift.rot = (rift.rot || 0) + (1.0 + (48 - Math.max(0, rift.timer)) * 0.08) * 0.06 * dt;
        if (rift.timer <= 0 && !rift.fired) {
          rift.fired = true;
          const ang = Math.atan2(bird.y - rift.y, bird.x - rift.x);
          bossProjectiles.push({
            x: rift.x,
            y: rift.y,
            vx: Math.cos(ang) * 5.2 * finalSpd,
            vy: Math.sin(ang) * 5.2 * finalSpd,
            radius: 9,
            kind: "voidDart",
            color: "#c084fc",
            trail: [],
            grazed: false
          });
          makeParticles(rift.x, rift.y, "#c084fc", "spark", 8);
        }
      }
      boss.rifts = boss.rifts.filter(r => r.timer > -15);

      // Xử lý Đợt 2 của Chúa Tể Thời Gian (chronoWave2Timer)
      if (boss.chronoWave2Timer > 0) {
        boss.chronoWave2Timer -= dt;
        if (boss.chronoWave2Timer <= 0) {
          const count = W <= 600 ? 4 : 5;
          makeParticles(boss.x - 2, boss.y + 18, "#38bdf8", "spark", 8);
          for (let i = 0; i < count; i++) {
            const ang = Math.PI - 0.65 + (i / (count - 1)) * 1.3;
            bossProjectiles.push({
              x: boss.x - 2,
              y: boss.y + 18,
              vx: Math.cos(ang) * 4.0 * finalSpd,
              vy: Math.sin(ang) * 4.0 * finalSpd,
              radius: 8,
              kind: "chronoBolt",
              color: "#38bdf8",
              trail: [],
              grazed: false
            });
          }
        }
      }

      // Xử lý Siêu Tân Tinh (solarEmperor)
      if (boss.supernovaTimer > 0) {
        if (boss.stunTimer > 0) {
          boss.supernovaTimer = 0;
        } else {
          boss.supernovaTimer -= dt;
          if (Math.random() < 0.85) {
            const sa = Math.random() * Math.PI * 2;
            const sd = 45 + Math.random() * 35;
            particles.push({
              x: boss.x + Math.cos(sa) * sd,
              y: boss.y + Math.sin(sa) * sd,
              vx: -Math.cos(sa) * 3.5,
              vy: -Math.sin(sa) * 3.5,
              life: 14,
              maxLife: 14,
              color: Math.random() < 0.6 ? "#f97316" : "#fde047",
              kind: "ember",
              size: 2.5
            });
          }
          if (boss.supernovaTimer <= 0) {
            transformFlashColor = "#f59e0b";
            transformFlash = 12;
            screenShake = 12;
            for (let i = 0; i < 8; i++) {
              const spiralAng = (i * Math.PI * 2) / 8 + worldTime * 0.1;
              bossProjectiles.push({
                x: boss.x,
                y: boss.y,
                vx: Math.cos(spiralAng) * 3.8 * finalSpd,
                vy: Math.sin(spiralAng) * 3.8 * finalSpd,
                radius: 12,
                spiralOffset: i * 0.4,
                kind: "solarSpiral",
                color: "#f97316",
                trail: [],
                grazed: false
              });
            }
          }
        }
      }

      // Xử lý Gió Bão Tuyết Đẩy Lùi (glacialEmpress)
      if (boss.windPushTimer > 0) {
        boss.windPushTimer -= dt;
        bird.velocity += Math.sin(worldTime * 0.2) * 0.14 * dt;
        if (Math.random() < 0.65) {
          particles.push({
            x: W + 10,
            y: Math.random() * groundY,
            vx: -6.5 - Math.random() * 4.5,
            vy: (Math.random() - 0.5) * 1.5,
            life: 25,
            maxLife: 25,
            color: "#e0f2fe",
            kind: "spark",
            size: 1.8
          });
        }
      }

      // Xử lý Hazards (roi xúc tu, tinh linh sét)
      if (boss.hazards && boss.hazards.length > 0) {
        for (const h of boss.hazards) {
          if (h.type === "tentacleSweep") {
            if (h.warnTimer > 0) {
              h.warnTimer -= dt;
              if (h.warnTimer <= 0) h.activeTimer = 32;
            } else if (h.activeTimer > 0) {
              h.activeTimer -= dt;
              if (bird.y > h.y1 - bird.radius && bird.y < h.y2 + bird.radius) {
                if (handleBossPlayerHit("bossBullet", { vx: -5, vy: 0, color: "#2dd4bf" })) return;
              }
            }
          } else if (h.type === "thunderSprite") {
            if (h.moveTimer > 0) {
              h.moveTimer -= dt;
              const p = 1 - Math.max(0, h.moveTimer) / 22;
              const smoothP = p * p * (3 - 2 * p);
              h.x = h.startX + (h.targetX - h.startX) * smoothP;
              h.y = h.startY + (h.targetY - h.startY) * smoothP;
            } else if (h.warnTimer > 0) {
              h.warnTimer -= dt;
              if (h.warnTimer <= 0) {
                h.activeTimer = 22;
                screenShake = 7;
              }
            } else if (h.activeTimer > 0) {
              h.activeTimer -= dt;
              if (Math.abs(bird.y - h.y) < 11 + bird.radius && bird.x <= h.x) {
                if (handleBossPlayerHit("bossBullet", { vx: -5, vy: 0, color: "#38bdf8" })) return;
              }
              if (h.activeTimer <= 0) {
                makeParticles(h.x, h.y, "#38bdf8", "spark", 8);
              }
            }
          }
        }
        boss.hazards = boss.hazards.filter(h => (h.moveTimer > 0 || h.warnTimer > 0 || h.activeTimer > 0));
      }

      // Cập nhật vị trí và vệt đạn của Boss
      for (const p of bossProjectiles) {
        if (p.kind === "shockwaveWall") {
          p.x += p.vx * dt;
          if (Math.floor(worldTime) % 3 === 0) {
            particles.push({
              x: p.x + p.width + (Math.random() - 0.5) * 4,
              y: (Math.random() < 0.5 ? Math.random() * p.gapY : (p.gapY + p.gapH) + Math.random() * (groundY - (p.gapY + p.gapH))),
              vx: 2 + Math.random() * 2,
              vy: (Math.random() - 0.5) * 1.5,
              life: 14,
              maxLife: 14,
              color: Math.random() < 0.6 ? "#f97316" : "#fde047",
              kind: "ember",
              size: 2.2
            });
          }
          if (!p.grazed && bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + p.width) {
            if (bird.y > p.gapY && bird.y < p.gapY + p.gapH) {
              if (bird.y - p.gapY < 26 || (p.gapY + p.gapH) - bird.y < 26) {
                p.grazed = true;
                bossRage = Math.min(100, bossRage + 14);
                makeParticles(bird.x, bird.y, "#ffffff", "spark", 5);
                floatingTexts.push({ x: bird.x, y: bird.y - 18, text: "GRAZE!", color: "#fef08a", life: 42, maxLife: 42, vy: -0.9 });
                if (bossRage >= 100) {
                  bossRage = 0;
                  overdriveTimer = 240;
                  screenShake = 8;
                  floatingTexts.push({ x: bird.x, y: bird.y - 28, text: "⚡ OVERDRIVE!", color: "#38bdf8", life: 42, maxLife: 42, vy: -0.9 });
                }
              }
            }
          }
        } else if (p.kind === "linkedOrb") {
          p.x += p.vx * dt;
          if (!p.grazed && Math.abs(bird.x - p.x) < bird.radius + 26) {
            const nearTop = Math.abs(bird.y - p.y1) < bird.radius + 26;
            const nearBot = Math.abs(bird.y - p.y2) < bird.radius + 26;
            if (nearTop || nearBot) {
              p.grazed = true;
              bossRage = Math.min(100, bossRage + 14);
              makeParticles(bird.x, bird.y, "#ffffff", "spark", 5);
              floatingTexts.push({ x: bird.x, y: bird.y - 18, text: "GRAZE!", color: "#fef08a", life: 42, maxLife: 42, vy: -0.9 });
              if (bossRage >= 100) {
                bossRage = 0;
                overdriveTimer = 240;
                screenShake = 8;
                floatingTexts.push({ x: bird.x, y: bird.y - 28, text: "⚡ OVERDRIVE!", color: "#38bdf8", life: 42, maxLife: 42, vy: -0.9 });
              }
            }
          }
        } else {
          // Xử lý các loại đạn đặc biệt
          if (p.kind === "bubbleBomb") {
            p.burstTimer -= dt;
            if (p.burstTimer <= 0 && !p.exploded) {
              p.exploded = true;
              p.destroyed = true;
              makeParticles(p.x, p.y, "#2dd4bf", "spark", 10);
              const angles = [Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4, -Math.PI / 4];
              for (const a of angles) {
                bossProjectiles.push({
                  x: p.x,
                  y: p.y,
                  vx: Math.cos(a) * 4.2 * finalSpd,
                  vy: Math.sin(a) * 4.2 * finalSpd,
                  radius: 7,
                  kind: "waterDart",
                  color: "#2dd4bf",
                  trail: [],
                  grazed: false
                });
              }
            }
          } else if (p.kind === "iceShardDelay") {
            if (p.delayTimer > 0) {
              p.delayTimer -= dt;
              p.ang = Math.atan2(bird.y - p.y, bird.x - p.x);
              if (p.delayTimer <= 0) {
                p.kind = "iceShard";
                p.vx = Math.cos(p.ang) * 5.8 * finalSpd;
                p.vy = Math.sin(p.ang) * 5.8 * finalSpd;
              }
            }
          } else if (p.kind === "timeStopOrb") {
            if (p.flyTimer > 0) {
              p.flyTimer -= dt;
              if (p.flyTimer <= 0) {
                p.pauseTimer = 36;
                p.vx = 0;
                p.vy = 0;
              }
            } else if (p.pauseTimer > 0) {
              p.pauseTimer -= dt;
              p.lockAngle = Math.atan2(bird.y - p.y, bird.x - p.x);
              if (p.pauseTimer <= 0) {
                p.vx = Math.cos(p.lockAngle) * 5.6 * finalSpd;
                p.vy = Math.sin(p.lockAngle) * 5.6 * finalSpd;
              }
            }
          }

          p.x += p.vx * dt;
          if (p.vy) p.y += p.vy * dt;
          if (p.kind === "voidMeteor") {
            p.rot = (p.rot || 0) + 0.05 * dt;
          }
          if (p.kind === "solarSpiral") {
            p.y += Math.sin(worldTime * 0.15 + (p.spiralOffset || 0)) * 1.5;
          }
          if (p.kind === "solarClaw" && Math.floor(worldTime) % 2 === 0) {
            particles.push({
              x: p.x + 8 + (Math.random() - 0.5) * 6,
              y: p.y + (Math.random() - 0.5) * 50,
              vx: 1.5 + Math.random() * 2,
              vy: (Math.random() - 0.5) * 1.5,
              life: 14,
              maxLife: 14,
              color: Math.random() < 0.6 ? "#f97316" : "#fef08a",
              kind: "ember",
              size: 2.4
            });
          }
          if (p.kind === "solarClaw") {
            const nearX = Math.abs(bird.x - p.x) < 24 + bird.radius;
            const grazeY = Math.abs(bird.y - p.y) >= 34 + bird.radius && Math.abs(bird.y - p.y) < 56 + bird.radius;
            if (!p.grazed && nearX && grazeY) {
              p.grazed = true;
              bossRage = Math.min(100, bossRage + 14);
              makeParticles(bird.x, bird.y, "#ffffff", "spark", 5);
              floatingTexts.push({ x: bird.x, y: bird.y - 18, text: "GRAZE!", color: "#fef08a", life: 42, maxLife: 42, vy: -0.9 });
              if (bossRage >= 100) {
                bossRage = 0;
                overdriveTimer = 240;
                screenShake = 8;
                floatingTexts.push({ x: bird.x, y: bird.y - 28, text: "⚡ OVERDRIVE!", color: "#38bdf8", life: 42, maxLife: 42, vy: -0.9 });
              }
            }
          }
          if (p.kind === "iceShard" && Math.floor(worldTime) % 2 === 0) {
            particles.push({
              x: p.x + (Math.random() - 0.5) * 4,
              y: p.y + (Math.random() - 0.5) * 4,
              vx: -p.vx * 0.1,
              vy: (Math.random() - 0.5) * 1.0,
              life: 12,
              maxLife: 12,
              color: "#e0f2fe",
              kind: "spark",
              size: 1.6
            });
          }
          if (p.kind === "fireball" && Math.floor(worldTime) % 3 === 0) {
            particles.push({
              x: p.x + (Math.random() - 0.5) * 6,
              y: p.y + (Math.random() - 0.5) * 6,
              vx: -p.vx * 0.15,
              vy: -p.vy * 0.15,
              life: 14,
              maxLife: 14,
              color: Math.random() < 0.5 ? "#f97316" : "#fde047",
              kind: "ember",
              size: 2.2
            });
          }
          const dist = Math.hypot(bird.x - p.x, bird.y - p.y);
          if (p.kind !== "solarClaw" && !p.grazed && dist >= bird.radius + p.radius && dist < bird.radius + p.radius + 26) {
            p.grazed = true;
            bossRage = Math.min(100, bossRage + 14);
            makeParticles(bird.x, bird.y, "#ffffff", "spark", 5);
            floatingTexts.push({ x: bird.x, y: bird.y - 18, text: "GRAZE!", color: "#fef08a", life: 42, maxLife: 42, vy: -0.9 });
            if (bossRage >= 100) {
              bossRage = 0;
              overdriveTimer = 240;
              screenShake = 8;
              floatingTexts.push({ x: bird.x, y: bird.y - 28, text: "⚡ OVERDRIVE!", color: "#38bdf8", life: 42, maxLife: 42, vy: -0.9 });
            }
          }
        }
      }

      // Xóa đạn bay ra khỏi màn hình
      bossProjectiles = bossProjectiles.filter(p => {
        if (p.destroyed) return false;
        if (p.kind === "shockwaveWall" || p.kind === "linkedOrb") return p.x > -50;
        return p.x > -60 && p.x < W + 120 && p.y > -80 && p.y < H + 60;
      });

      // Va chạm đạn Boss với Chim
      for (const p of bossProjectiles) {
        if (p.kind === "shockwaveWall") {
          if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + p.width) {
            if (bird.y - bird.radius < p.gapY || bird.y + bird.radius > p.gapY + p.gapH) {
              if (handleBossPlayerHit("bossBullet", { vx: p.vx || -4, vy: p.vy || 0, color: p.color || "#ef4444" })) return;
            }
          }
        } else if (p.kind === "linkedOrb") {
          const d1 = Math.hypot(bird.x - p.x, bird.y - p.y1);
          const d2 = Math.hypot(bird.x - p.x, bird.y - p.y2);
          const inBetween = Math.abs(bird.x - p.x) < bird.radius + 6 && bird.y >= p.y1 && bird.y <= p.y2;
          if (d1 < bird.radius + p.radius || d2 < bird.radius + p.radius || inBetween) {
            if (handleBossPlayerHit("bossBullet", { vx: p.vx || -4, vy: 0, color: p.color || "#fde047" })) return;
          }
        } else if (p.kind === "solarClaw") {
          if (Math.abs(bird.x - p.x) < 12 + bird.radius && Math.abs(bird.y - p.y) < 34 + bird.radius) {
            if (handleBossPlayerHit("bossBullet", { vx: p.vx || -4.6, vy: p.vy || 0, color: "#f97316" })) return;
          }
        } else {
          const dist = Math.hypot(bird.x - p.x, bird.y - p.y);
          if (dist < bird.radius + p.radius) {
            if (handleBossPlayerHit("bossBullet", { vx: p.vx || -4, vy: p.vy || 0, color: p.color || "#ef4444" })) return;
          }
        }
      }

      // Bắn đạn tự động của chim
      if (overdriveTimer > 0) {
        overdriveTimer -= dt;
      }

      playerShootTimer -= dt;
      if (playerShootTimer <= 0) {
        const baseShootCd = Math.max(46, 72 - (bossRound - 1) * 3);
        playerShootTimer = overdriveTimer > 0 ? 26 : baseShootCd;
        spawnPlayerAttack(false);
      }

      // Sinh ngọc sốc điện (gom quanh tầm chiến đấu trên màn hình dài)
      const itemMinY = Math.max(110, boss.baseY - 120);
      const itemMaxY = Math.min(groundY - 110, boss.baseY + 120);
      gemSpawnTimer -= dt;
      if (gemSpawnTimer <= 0) {
        gemSpawnTimer = W <= 600 ? 225 : 270;
        const minGemX = bird.x + 100;
        const maxGemX = Math.max(minGemX + 60, W * 0.65);
        shockGems.push({
          x: minGemX + Math.random() * (maxGemX - minGemX),
          y: itemMinY + Math.random() * Math.max(1, itemMaxY - itemMinY),
          radius: 14,
          rot: 0,
          collected: false
        });
      }

      for (const gem of shockGems) {
        gem.x -= (W > 600 ? 2.4 : 1.5) * dt;
        gem.rot += 0.04 * dt;
        const dist = Math.hypot(bird.x - gem.x, bird.y - gem.y);
        if (dist < bird.radius + gem.radius) {
          gem.collected = true;
          screenShake = 6;
          spawnPlayerAttack(true);
          makeParticles(gem.x, gem.y, "#fde047", "star", 14);
          makeParticles(gem.x, gem.y, "#38bdf8", "spark", 10);
        }
      }
      shockGems = shockGems.filter(g => !g.collected && g.x > -40);

      // Cập nhật Shield Orb
      shieldOrbTimer -= dt;
      if (shieldOrbTimer <= 0) {
        shieldOrbTimer = 1080 + Math.random() * 240;
        shieldOrbs.push({
          x: W + 20,
          y: itemMinY + Math.random() * Math.max(1, itemMaxY - itemMinY),
          radius: 15,
          vx: W > 600 ? -2.2 : -1.4
        });
      }

      for (let i = shieldOrbs.length - 1; i >= 0; i--) {
        const orb = shieldOrbs[i];
        orb.x += orb.vx * dt;
        const d = Math.hypot(bird.x - orb.x, bird.y - orb.y);
        if (d < bird.radius + orb.radius) {
          bossShield = true;
          makeParticles(orb.x, orb.y, "#10b981", "spark", 12);
          floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "🛡 KHIÊN HỘ MỆNH", color: "#10b981", life: 42, maxLife: 42, vy: -0.9 });
          shieldOrbs.splice(i, 1);
        } else if (orb.x < -40) {
          shieldOrbs.splice(i, 1);
        }
      }

      // Cập nhật đạn của người chơi
      for (const proj of playerProjectiles) {
        proj.age = (proj.age || 0) + dt;
        if (!proj.trail) proj.trail = [];
        proj.trail.push({ x: proj.x, y: proj.y });
        const maxTrail = proj.isHeavy ? 12 : 7;
        if (proj.trail.length > maxTrail) proj.trail.shift();

        if (Math.random() < 0.42) {
          particles.push({
            x: proj.x - Math.random() * 8,
            y: proj.y + (Math.random() - 0.5) * 8,
            vx: -1.2 - Math.random() * 1.8,
            vy: (Math.random() - 0.5) * 1.0,
            life: 12 + Math.random() * 8,
            maxLife: 20,
            color: Math.random() < 0.6 ? (proj.color1 || "#ffd700") : (proj.color2 || "#ffffff"),
            kind: proj.isHeavy ? "star" : "spark",
            size: proj.isHeavy ? 2.2 : 1.4
          });
        }

        proj.x += proj.vx * dt;
        if (proj.vy) proj.y += proj.vy * dt;
        if (W <= 600 && !boss.defeated && proj.x < boss.x) {
          const dyToBoss = boss.y - proj.y;
          if (Math.abs(dyToBoss) < 110) {
            proj.y += Math.max(-2.2, Math.min(2.2, dyToBoss * 0.045)) * dt;
          }
        }
        if (proj.rot !== undefined) proj.rot += (proj.rotSpeed || 0.08) * dt;

        if (proj.isHeavy) {
          for (const bp of bossProjectiles) {
            if (bp.kind !== "shockwaveWall") {
              const d = Math.hypot(proj.x - bp.x, proj.y - bp.y);
              if (d < (proj.radius || 16) + bp.radius + 6) {
                makeParticles(bp.x, bp.y, "#38bdf8", "spark", 6);
                bp.x = -999;
              }
            }
          }
        }

        if (!boss.defeated) {
          const bDist = Math.hypot(proj.x - boss.x, proj.y - boss.y);
          if (bDist < boss.radius + (proj.radius || 14)) {
            // Kiểm tra Ngắt Chiêu & STUN
            const isHazardCharging = boss.hazards && boss.hazards.some(h => (h.warnTimer > 0 || (h.moveTimer && h.moveTimer > 0)));
            if (proj.isHeavy && (boss.laserWarnTimer > 0 || (boss.rifts && boss.rifts.length > 0) || boss.isChargingFireball || boss.supernovaTimer > 0 || isHazardCharging || boss.clawWavesLeft > 0)) {
              boss.laserWarnTimer = 0;
              boss.laserActiveTimer = 0;
              boss.rifts = [];
              boss.hazards = [];
              boss.isChargingFireball = false;
              boss.chargeTimer = 0;
              boss.jawOpen = 0;
              boss.supernovaTimer = 0;
              boss.windPushTimer = 0;
              boss.chronoWave2Timer = 0;
              boss.clawWavesLeft = 0;
              boss.clawWaveTimer = 0;
              boss.castAnimTimer = 0;
              boss.stunTimer = 132;
              screenShake = 12;
              floatingTexts.push({ x: boss.x, y: boss.y - boss.radius - 15, text: "💥 STUNNED!", color: "#fde047", life: 42, maxLife: 42, vy: -0.9 });
            }

            const dmgMult = boss.stunTimer > 0 ? 1.5 : 1.0;
            boss.hp -= Math.round(proj.dmg * dmgMult);
            boss.hitFlash = proj.isHeavy ? 6 : 3;
            boss.recoilX = Math.min(12, boss.recoilX + (proj.isHeavy ? 7 : 3.5));

            if (proj.style && proj.style.toLowerCase().includes("spiderweb") && proj.isHeavy) {
              boss.webDebuff = 36;
            }
            spawnHitImpact(proj, boss);
            proj.destroyed = true;

            if (boss.hp <= 0 && !boss.defeated) {
              boss.defeated = true;
              boss.deathTimer = 36;
              bossDefeatedTimer = 90;
              bossProjectiles = [];
              boss.rifts = [];
              boss.hazards = [];
              boss.supernovaTimer = 0;
              boss.windPushTimer = 0;
              boss.chronoWave2Timer = 0;
              boss.laserWarnTimer = 0;
              boss.laserActiveTimer = 0;
              boss.isChargingFireball = false;
              boss.chargeTimer = 0;
              boss.jawOpen = 0;
              boss.clawWavesLeft = 0;
              boss.clawWaveTimer = 0;
              boss.castAnimTimer = 0;
              screenShake = 14;
              score += 1;
              wallet += 30;
              saveCollection();
              if (score > bestScore) {
                bestScore = score;
                saveBestScore();
              }
              if (score > allTimeBest) {
                allTimeBest = score;
                saveAllTimeBest();
                checkAchievementUnlocks();
              }

              makeParticles(boss.x, boss.y, "#ef4444", "spark", 20);
              makeParticles(boss.x, boss.y, "#fde047", "star", 16);
              makeParticles(boss.x, boss.y, "#ffffff", "pixel", 18);
              particles.push({
                x: boss.x, y: boss.y, vx: 0, vy: 0,
                life: 30, maxLife: 30,
                color: "#f59e0b", kind: "shockwave", size: 24
              });
              const hadNoShield = !bossShield;
              bossShield = true;
              floatingTexts.push({
                x: boss.x, y: boss.y - 20,
                text: "+30 XU • ⚔️ LV." + (bossRound + 1) + (hadNoShield ? " +🛡" : ""),
                color: "#fde047",
                life: 52, maxLife: 52, vy: -1.1
              });
            }
          }
        }
      }
      playerProjectiles = playerProjectiles.filter(p => !p.destroyed && p.x < W + 60);
    }

    function updateTapGlide(dt, physics, speed) {
      const cfg = TUNNEL_SETTINGS[selectedLevel] || TUNNEL_SETTINGS.normal;
      if (tunnelBoostTimer > 0) tunnelBoostTimer = Math.max(0, tunnelBoostTimer - dt);
      if (tunnelSlowTimer > 0) tunnelSlowTimer = Math.max(0, tunnelSlowTimer - dt);
      if (selectedMap === "cyberCity") {
        tunnelGlitchCooldown -= dt;
        if (tunnelGlitchCooldown <= 0) {
          tunnelGlitchTimer = 108; // 1.8s glitch neon
          tunnelGlitchCooldown = 600 + Math.random() * 180;
          floatingTexts.push({ x: bird.x, y: bird.y - 28, text: "⚡ GLITCH NEON x2 XU!", color: "#06b6d4", life: 42, maxLife: 42, vy: -1.0 });
        }
        if (tunnelGlitchTimer > 0) tunnelGlitchTimer = Math.max(0, tunnelGlitchTimer - dt);
      }

      const moveDt = (selectedMap === "clockworkRealm" && tunnelSlowTimer > 0) ? dt * 0.65 : dt;
      const lastTunnel = tunnels[tunnels.length - 1];
      const needSpawn = !lastTunnel || (lastTunnel.x + lastTunnel.length + lastTunnel.nextGap <= W + 50);

      if (needSpawn) {
        spawnTunnel();
      }

      const laserPad = 2.5;
      for (const tunnel of tunnels) {
        tunnel.x -= speed * moveDt;

        if (tunnel.isMoving) {
          const minGapY = 85;
          const maxGapY = groundY - tunnel.gap - 85;
          tunnel.gapY = Math.max(minGapY, Math.min(maxGapY, tunnel.baseGapY + Math.sin(worldTime * tunnel.moveSpeed + tunnel.movePhase) * tunnel.moveAmp));
        }

        if (tunnel.isBreathing) {
          const offset = Math.sin(worldTime * 0.045 + tunnel.breathPhase) * 16;
          tunnel.gap = tunnel.baseGap + offset;
          tunnel.gapY = tunnel.centerY - tunnel.gap / 2;
          tunnel.isClosingNearMin = (offset < -8);
        }

        if (bird.x + bird.radius > tunnel.x + 2 && bird.x - bird.radius < tunnel.x + tunnel.length - 2) {
          const hitsCeiling = bird.y - bird.radius + laserPad < tunnel.gapY;
          const hitsFloor = bird.y + bird.radius - laserPad > tunnel.gapY + tunnel.gap;

          if (hitsCeiling || hitsFloor) {
            if (shieldInvuln > 0) {
              continue;
            }
            if (devMode) {
              if (hitsCeiling) {
                bird.y = tunnel.gapY + bird.radius - laserPad;
                if (bird.velocity < 0) bird.velocity = 0;
              }
              if (hitsFloor) {
                bird.y = tunnel.gapY + tunnel.gap - bird.radius + laserPad;
                if (bird.velocity > 0) bird.velocity = 0;
              }
            } else if (tunnelShield) {
              tunnelShield = false;
              shieldInvuln = 48;
              bird.y = tunnel.gapY + tunnel.gap / 2;
              bird.velocity = 0;
              screenShake = 6;
              makeParticles(bird.x, bird.y, "#fff3b0", "royal", 20);
              floatingTexts.push({ x: bird.x, y: bird.y - 24, text: "🛡 KHIÊN HẦM!", color: "#fde047", life: 45, maxLife: 45, vy: -1.0 });
            } else {
              endGame();
              return;
            }
          }
        }

        if (!tunnel.scored && tunnel.x + tunnel.length < bird.x) {
          tunnel.scored = true;
          tunnelsCleared++;
          const prevScore = score;
          score += 1;
          syncHighScores(prevScore);
        }
      }
      tunnels = tunnels.filter(t => t.x + t.length > -80);

      for (const ring of tunnelRings) {
        ring.x -= speed * moveDt;
        if (ring.tunnel && (ring.tunnel.isMoving || ring.tunnel.isBreathing)) {
          ring.y = ring.tunnel.gapY + ring.tunnel.gap / 2;
        }
        if (!ring.collected) {
          if (selectedMap === "abyssalSea") {
            const dxPull = bird.x - ring.x;
            const dyPull = bird.y - ring.y;
            const pullDist = Math.hypot(dxPull, dyPull);
            if (pullDist < 58 && pullDist > 1) {
              ring.x += (dxPull / pullDist) * 4.2 * moveDt;
              ring.y += (dyPull / pullDist) * 4.2 * moveDt;
            }
          }

          const dist = Math.hypot(bird.x - ring.x, bird.y - ring.y);
          if (dist < bird.radius + ring.radius) {
            ring.collected = true;
            const prevScore = score;
            const coinGain = (selectedMap === "hell" || (selectedMap === "cyberCity" && tunnelGlitchTimer > 0) || (selectedMap === "metroStreet" && streetLightPhase === "green")) ? 2 : 1;
            let scoreGain = 2;
            if (ring.isBoost) {
              scoreGain += 2;
              tunnelBoostTimer = 60;
              shieldInvuln = Math.max(shieldInvuln, 36);
              makeParticles(ring.x, ring.y, "#fde047", "royal", 14);
              floatingTexts.push({ x: ring.x, y: ring.y - 16, text: "🚀 SIÊU TỐC +4Đ +" + coinGain + " XU", color: "#fde047", life: 40, maxLife: 40, vy: -1.0 });
            } else {
              floatingTexts.push({ x: ring.x, y: ring.y - 14, text: "+2Đ +" + coinGain + " XU", color: coinGain > 1 ? "#fbbf24" : "#22d3ee", life: 36, maxLife: 36, vy: -0.9 });
            }
            score += scoreGain;
            wallet += coinGain;
            if (ring.tunnel) {
              ring.tunnel.collectedRings = (ring.tunnel.collectedRings || 0) + 1;
              if (ring.tunnel.totalRings > 0 && ring.tunnel.collectedRings === ring.tunnel.totalRings) {
                const perfectCoins = selectedMap === "mysticForest" ? 3 : 2;
                score += 3;
                wallet += perfectCoins;
                makeParticles(ring.x, ring.y, "#fde047", "royal", 16);
                floatingTexts.push({ x: bird.x, y: bird.y - 46, text: "⚡ HOÀN HẢO! +3Đ +" + perfectCoins + " XU", color: "#fde047", life: 52, maxLife: 52, vy: -1.1 });
                if (selectedMap === "clockworkRealm") {
                  tunnelSlowTimer = 132;
                  floatingTexts.push({ x: bird.x, y: bird.y - 68, text: "⏳ SLOW-MO 2.2s!", color: "#38bdf8", life: 48, maxLife: 48, vy: -1.0 });
                }
              }
            }
            saveCollection();
            syncHighScores(prevScore);
            makeParticles(ring.x, ring.y, "#06b6d4", "star", 12);
            makeParticles(ring.x, ring.y, "#ffffff", "spark", 8);
          }
        }
      }
      tunnelRings = tunnelRings.filter(r => !r.collected && r.x > -80);

      for (const gust of gusts) {
        gust.x -= speed * moveDt;
        if (bird.x > gust.x && bird.x < gust.x + gust.width) {
          if (gust.dir === "up") {
            bird.velocity -= cfg.gustForce * moveDt;
          } else {
            bird.velocity += cfg.gustForce * moveDt;
          }
          bird.velocity = Math.max(-physics.maxFallSpeed * 0.85, Math.min(physics.maxFallSpeed * 0.85, bird.velocity));
        }
      }
      gusts = gusts.filter(g => g.x + g.width > -80);
    }

    function getDiveCannonMuzzle(recoil = 0, extraDist = 30) {
      const pivotX = diveCannonWorldX + 12;
      const pivotY = groundY - 34 + diveCannonHopY;
      const dist = extraDist - recoil * 12;
      return {
        pivotX,
        pivotY,
        x: pivotX + Math.cos(diveCannonAngle) * dist,
        y: pivotY + Math.sin(diveCannonAngle) * dist
      };
    }

    function startDiveCannonCharge(forcedMeter = null) {
      if (selectedMode !== "diveBounce" || divePhase !== "aiming") return;
      const angleFrac = (Math.sin(diveAimPhase) + 1) * 0.5;
      divePendingMeter = forcedMeter !== null
        ? Math.max(0, Math.min(1, forcedMeter))
        : Math.max(0.18, 1 - Math.abs(angleFrac - 0.5) * 1.75);
      diveUpgradeModalOpen = false;
      divePhase = "charging";
      diveChargeTimer = DIVE_CHARGE_FRAMES;
      bird.velocity = 0;
    }

    function makeDiveMapBounceParticles(cx, cy, mapId) {
      const palette = {
        default:        ["#86efac", "#fef08a", "spark"],
        hell:           ["#fb923c", "#fde047", "ember"],
        heaven:         ["#fef3c7", "#ffffff", "star"],
        abyssalSea:     ["#67e8f9", "#a5f3fc", "spark"],
        spaceStation:   ["#38bdf8", "#e0f2fe", "star"],
        cyberCity:      ["#f472b6", "#22d3ee", "star"],
        mysticForest:   ["#5eead4", "#c084fc", "spark"],
        clockworkRealm: ["#fbbf24", "#fde68a", "spark"],
        metroStreet:    ["#fdba74", "#ffffff", "spark"]
      }[mapId] || ["#fde047", "#ffffff", "star"];
      makeParticles(cx, cy, palette[0], palette[2], 7);
      makeParticles(cx, cy, palette[1], "star", 4);
    }

    function getDiveTrapShardColors(mapId) {
      return {
        hell:           ["#571316", "#f97316", "#fde047"],
        heaven:         ["#e0f2fe", "#38bdf8", "#ffffff"],
        abyssalSea:     ["#334155", "#64748b", "#ef4444"],
        spaceStation:   ["#475569", "#a855f7", "#f43f5e"],
        cyberCity:      ["#1e1b4b", "#ef4444", "#f472b6"],
        mysticForest:   ["#581c87", "#c084fc", "#f472b6"],
        clockworkRealm: ["#92400e", "#d97706", "#fde047"],
        metroStreet:    ["#facc15", "#3b2b27", "#f97316"]
      }[mapId] || ["#92400e", "#f87171", "#fef3c7"];
    }

    function launchDiveBounce(forcedMeter = null) {
      if (selectedMode !== "diveBounce" || (divePhase !== "aiming" && divePhase !== "charging")) return;
      const cfg = DIVE_BOUNCE_SETTINGS[selectedLevel] || DIVE_BOUNCE_SETTINGS.normal;
      const angleFrac = (Math.sin(diveAimPhase) + 1) * 0.5;
      const meter = forcedMeter !== null
        ? Math.max(0, Math.min(1, forcedMeter))
        : (divePendingMeter !== null ? divePendingMeter : Math.max(0.18, 1 - Math.abs(angleFrac - 0.5) * 1.75));
      let qMult = 0.85;
      let qText = "💨 PHÓNG YẾU!";
      let qCol = "#38bdf8";
      if (meter >= 0.82) {
        qMult = 1.24;
        qText = "💥 KHAI HỎA HOÀN HẢO!";
        qCol = "#fde047";
      } else if (meter >= 0.52) {
        qMult = 1.05;
        qText = "⚡ PHÓNG TỐT!";
        qCol = "#34d399";
      }
      diveLaunchQuality = qText;
      diveUpgradeModalOpen = false;
      diveChargeTimer = 0;
      divePendingMeter = null;
      diveCannonRecoil = 1.0;
      diveCannonHopY = 0;
      diveCannonHopVy = meter >= 0.82 ? -5.0 : -3.8;
      diveLaunchAnimTimer = 28;
      diveBlastFlashTimer = 14;
      diveBlastAngle = diveCannonAngle;
      const launchMult = 1 + (diveUpgrades.launchPower - 1) * 0.12;
      const muz = getDiveCannonMuzzle(0, 32);
      divePhase = "flying";
      diveVx = cfg.baseLaunchVx * qMult * launchMult;
      bird.y = muz.y;
      bird.velocity = cfg.baseLaunchVy * qMult * (1 + (diveUpgrades.launchPower - 1) * 0.08);
      diveSlamActive = false;
      diveCooldown = 10;
      screenShake = meter >= 0.82 ? 12 : 7;
      triggerPostFxPulse(qCol, meter >= 0.82 ? 0.92 : 0.68);
      const sk = skins[equippedSkin] || skins.classic;
      diveSmokeRings.push({
        x: muz.x,
        y: muz.y,
        vx: Math.cos(diveCannonAngle) * 2.4,
        vy: Math.sin(diveCannonAngle) * 2.4,
        r: 9,
        maxR: meter >= 0.82 ? 40 : 31,
        angle: diveCannonAngle,
        life: 22,
        maxLife: 22
      });
      for (let i = 0; i < 6; i++) {
        particles.push({
          x: muz.x,
          y: muz.y,
          vx: Math.cos(diveCannonAngle) * (1.8 + Math.random() * 2.8) + (Math.random() - 0.5) * 1.4,
          vy: Math.sin(diveCannonAngle) * (1.8 + Math.random() * 2.8) + (Math.random() - 0.5) * 1.4,
          life: 18 + Math.random() * 10,
          maxLife: 28,
          color: "#64748b",
          kind: "inkCloud",
          size: 9 + Math.random() * 7
        });
      }
      makeParticles(muz.x, muz.y, "#f97316", "ember", 12);
      makeParticles(muz.x, muz.y, sk.particle || qCol, "star", 10);
      makeParticles(muz.x, muz.y, sk.body1 || "#fef08a", "spark", 7);
      particles.push({ x: muz.x, y: muz.y, vx: 0, vy: 0, life: 22, maxLife: 22, color: qCol, kind: "shockwave", size: 28 });
      floatingTexts.push({ x: muz.x + 8, y: muz.y - 36, text: qText, color: qCol, life: 46, maxLife: 46, vy: -1.1 });
    }

    function triggerDiveSlam() {
      if (state !== "playing" || selectedMode !== "diveBounce") return;
      if (divePhase === "aiming") {
        startDiveCannonCharge();
        return;
      }
      if (divePhase === "charging") return;
      if (diveSlamActive || diveCooldown > 0 || diveRocketTimer > 0) return;
      const cfg = DIVE_BOUNCE_SETTINGS[selectedLevel] || DIVE_BOUNCE_SETTINGS.normal;
      diveSlamActive = true;
      diveCooldown = 8;
      bird.velocity = Math.max(bird.velocity + 6, cfg.slamSpeed);
      bird.rotation = 0.78;
      flapPulse = 1;
      for (let i = 0; i < 6; i++) {
        particles.push({
          x: bird.x + (Math.random() - 0.5) * 18,
          y: bird.y - 10 - Math.random() * 14,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -2.2 - Math.random() * 1.8,
          life: 14 + Math.random() * 6,
          maxLife: 20,
          color: "#38bdf8",
          kind: "windStreak",
          size: 2.2
        });
      }
    }

    function spawnDiveCluster(startX) {
      const cfg = DIVE_BOUNCE_SETTINGS[selectedLevel] || DIVE_BOUNCE_SETTINGS.normal;
      const gap = cfg.spacingMin + Math.random() * (cfg.spacingMax - cfg.spacingMin);
      const x = Math.round(startX + gap);
      const roll = Math.random();
      let type = "bouncer";
      let w = 68;
      let h = 22;
      if (roll < cfg.trapChance) {
        type = "trap";
        w = 48;
        h = 28;
      } else if (roll < cfg.trapChance + 0.14) {
        type = "rocket";
        w = 44;
        h = 34;
      } else if (roll < cfg.trapChance + 0.28) {
        type = "treasure";
        w = 48;
        h = 30;
      }

      bounceObjects.push({
        x,
        y: groundY - h,
        w,
        h,
        type,
        compress: 0,
        broken: false,
        scored: false
      });

      if (Math.random() < 0.42) {
        const ringY = groundY - 220 - Math.round(Math.random() * 240);
        bounceRings.push({
          x: x + Math.round(gap * 0.4),
          y: ringY,
          radius: 26,
          collected: false,
          phase: Math.random() * Math.PI * 2
        });
        for (let c = -1; c <= 1; c++) {
          bounceCoins.push({
            x: x + Math.round(gap * 0.4) + c * 32,
            y: ringY - Math.abs(c) * 10,
            radius: 11,
            collected: false,
            phase: c + Math.random()
          });
        }
      } else {
        for (let c = 0; c < 3; c++) {
          bounceCoins.push({
            x: x - 40 + c * 36,
            y: groundY - 85 - Math.sin((c / 2) * Math.PI) * 55,
            radius: 11,
            collected: false,
            phase: c * 0.8
          });
        }
      }
      diveNextGroundX = x + w;
    }

    function seedInitialDiveWorld() {
      bounceObjects = [];
      bounceRings = [];
      bounceCoins = [];
      diveOpenedChests = [];
      diveDebris = [];
      diveRingBursts = [];
      diveSmokeRings = [];
      bounceCombo = 0;
      diveBestCombo = 0;
      diveSlamActive = false;
      diveCooldown = 0;
      padsCleared = 0;
      diveRocketTimer = 0;
      diveVx = 0;
      diveDistance = 0;
      diveCamY = 0;
      diveCamZoom = 1;
      diveCamLeadX = 0;
      diveUpgradeModalOpen = false;
      diveChargeTimer = 0;
      divePendingMeter = null;
      diveLaunchAnimTimer = 0;
      diveBlastFlashTimer = 0;
      diveBlastAngle = -0.78;
      diveCannonHopY = 0;
      diveCannonHopVy = 0;
      diveCannonRecoil = 0;
      diveCannonAngle = -0.78;
      diveCannonWorldX = bird.x - 16;
      diveRunStartBest = bestScore;
      diveBestFlagPassed = false;
      divePhase = "aiming";
      bird.y = getDiveCannonMuzzle(0, 22).y;
      bird.velocity = 0;
      bird.rotation = diveCannonAngle;

      diveNextGroundX = bird.x + 260;
      const maxSeedX = Math.max(W + 640, bird.x + (W - bird.x) / 0.58 + 360);
      while (diveNextGroundX < maxSeedX) {
        spawnDiveCluster(diveNextGroundX);
      }
    }

    function updateDiveBounce(dt, physics, speed) {
      const cfg = DIVE_BOUNCE_SETTINGS[selectedLevel] || DIVE_BOUNCE_SETTINGS.normal;
      if (diveCooldown > 0) diveCooldown = Math.max(0, diveCooldown - dt);

      if (divePhase === "aiming") {
        if (!diveUpgradeModalOpen) {
          diveAimPhase += 0.055 * dt;
        }
        const angleFrac = (Math.sin(diveAimPhase) + 1) * 0.5;
        diveCannonAngle = -(0.36 + angleFrac * 0.82);
        diveCannonWorldX = bird.x - 16;
        bird.y = getDiveCannonMuzzle(0, 22).y;
        bird.velocity = 0;
        bird.rotation = diveCannonAngle;
        diveCamZoom += (1 - diveCamZoom) * Math.min(1, 0.14 * dt);
        diveCamLeadX += (0 - diveCamLeadX) * Math.min(1, 0.14 * dt);
        diveCamY = 0;
        return;
      }

      if (divePhase === "charging") {
        diveChargeTimer -= dt;
        diveCannonWorldX = bird.x - 16;
        bird.y = getDiveCannonMuzzle(0, 14).y;
        bird.velocity = 0;
        bird.rotation = diveCannonAngle;
        diveCamZoom += (1 - diveCamZoom) * Math.min(1, 0.14 * dt);
        diveCamLeadX += (0 - diveCamLeadX) * Math.min(1, 0.14 * dt);
        diveCamY = 0;
        if (Math.random() < 0.75) {
          const bp = getDiveCannonMuzzle(0, -18);
          makeParticles(bp.x, bp.y, "#fde047", "ember", 1);
        }
        if (diveChargeTimer <= 0) {
          launchDiveBounce(divePendingMeter);
        }
        return;
      }

      if (diveCannonRecoil > 0) diveCannonRecoil = Math.max(0, diveCannonRecoil - 0.08 * dt);
      if (diveLaunchAnimTimer > 0) diveLaunchAnimTimer = Math.max(0, diveLaunchAnimTimer - dt);
      if (diveBlastFlashTimer > 0) diveBlastFlashTimer = Math.max(0, diveBlastFlashTimer - dt);
      if (diveCannonHopY < 0 || diveCannonHopVy !== 0) {
        diveCannonHopVy += 0.55 * dt;
        diveCannonHopY += diveCannonHopVy * dt;
        if (diveCannonHopY >= 0) {
          diveCannonHopY = 0;
          diveCannonHopVy = 0;
        }
      }

      if (diveRocketTimer > 0) {
        diveRocketTimer = Math.max(0, diveRocketTimer - dt);
        diveVx = Math.max(diveVx, 16.5);
        if (Math.random() < 0.7) {
          particles.push({ x: bird.x - 18, y: bird.y + (Math.random() - 0.5) * 8, vx: -4.8, vy: (Math.random() - 0.5) * 1.4, life: 16, maxLife: 16, color: Math.random() < 0.5 ? "#f97316" : "#fde047", kind: "ember", size: 4.5 });
        }
        if (Math.random() < 0.24) {
          diveSmokeRings.push({ x: bird.x - 26, y: bird.y + 4, vx: -2.2, vy: (Math.random() - 0.5) * 0.6, r: 5, maxR: 22, angle: 0, life: 16, maxLife: 16 });
        }
      } else {
        diveVx *= Math.pow(0.9986, dt);
      }

      const dx = diveVx * dt;
      diveCannonWorldX -= dx;
      const prevScore = score;
      diveDistance += dx * 0.16;
      score = Math.max(score, Math.floor(diveDistance));
      syncHighScores(prevScore);

      if (diveRunStartBest >= 20 && !diveBestFlagPassed && diveDistance >= diveRunStartBest) {
        diveBestFlagPassed = true;
        triggerPostFxPulse("#fde047", 0.85);
        makeParticles(bird.x, bird.y - 10, "#fde047", "royal", 18);
        floatingTexts.push({ x: bird.x, y: bird.y - 38, text: "🏆 PHÁ KỶ LỤC " + diveRunStartBest + "m!", color: "#fde047", life: 56, maxLife: 56, vy: -1.1 });
      }

      // Bouncemasters Camera: kéo zoom-out theo độ cao + tốc độ, neo mép dưới & giữ chân trời rộng
      const altitude = Math.max(0, groundY - bird.y);
      const minZoom = W >= 720 ? 0.58 : 0.68;
      const altZoom = Math.max(minZoom, 1 - Math.max(0, altitude - 105) / 840);
      const spdZoom = Math.max(minZoom + 0.08, 1 - Math.max(0, diveVx - 10) * 0.022);
      const targetZoom = Math.min(altZoom, spdZoom);
      diveCamZoom += (targetZoom - diveCamZoom) * Math.min(1, 0.085 * dt);

      const targetLeadX = W >= 720 ? Math.min(54, Math.max(0, (diveVx - 8) * 3.8)) : 0;
      diveCamLeadX += (targetLeadX - diveCamLeadX) * Math.min(1, 0.08 * dt);

      const topMargin = W >= 720 ? 94 : 118;
      const targetCamY = Math.min(0, bird.y - H + (H - topMargin) / Math.max(0.5, diveCamZoom));
      diveCamY += (targetCamY - diveCamY) * Math.min(1, 0.16 * dt);

      diveNextGroundX -= dx;
      const visRight = bird.x + (W - bird.x) / Math.max(0.55, diveCamZoom) + diveCamLeadX + 380;
      while (diveNextGroundX < Math.max(W + 640, visRight)) {
        spawnDiveCluster(diveNextGroundX);
      }

      let hitGroundObj = false;
      const currBottom = bird.y + bird.radius;
      const prevVy = bird.velocity - (diveRocketTimer > 0 ? 0 : cfg.gravity * dt);

      for (const obj of bounceObjects) {
        obj.x -= dx;
        if (obj.compress > 0) {
          obj.compress = Math.max(0, obj.compress - 0.048 * dt);
          obj.springPhase = (obj.springPhase || 0) + 0.42 * dt;
        }
        if (obj.broken || hitGroundObj) continue;

        const withinX = bird.x + bird.radius * 0.75 >= obj.x && bird.x - bird.radius * 0.75 <= obj.x + obj.w;
        const hitsY = currBottom >= obj.y && bird.y - bird.radius <= obj.y + obj.h;
        if (withinX && hitsY) {
          hitGroundObj = true;
          const wasSlam = diveSlamActive;
          diveSlamActive = false;
          diveCooldown = 6;
          const center = obj.x + obj.w * 0.5;

          if (obj.type === "bouncer") {
            bird.y = obj.y - bird.radius;
            obj.compress = 1.0;
            obj.springPhase = 0;
            if (!obj.scored) {
              obj.scored = true;
              padsCleared++;
            }
            makeDiveMapBounceParticles(center, obj.y, selectedMap);
            if (wasSlam) {
              const slamMult = 1 + (diveUpgrades.slamBoost - 1) * 0.12;
              const bounceMult = 1 + (diveUpgrades.bounciness - 1) * 0.06;
              diveVx = Math.min(22, Math.max(diveVx + 3.4 * slamMult, 10.5 * slamMult));
              bird.velocity = -12.6 * bounceMult;
              bounceCombo++;
              diveBestCombo = Math.max(diveBestCombo, bounceCombo);
              wallet += 1;
              saveCollection();
              screenShake = 8;
              hitStopTimer = 2;
              triggerPostFxPulse("#38bdf8", 0.72);
              makeParticles(center, obj.y, "#38bdf8", "star", 12);
              particles.push({ x: center, y: obj.y, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#38bdf8", kind: "shockwave", size: 22 });
              floatingTexts.push({ x: center, y: obj.y - 24, text: "⚡ SUPER BOUNCE x" + bounceCombo + "!", color: "#38bdf8", life: 40, maxLife: 40, vy: -1.1 });
            } else {
              const bounceMult = 1 + (diveUpgrades.bounciness - 1) * 0.05;
              diveVx = Math.min(20, Math.max(diveVx * 0.96 + 1.4, 7.5));
              bird.velocity = -9.6 * bounceMult;
              bounceCombo = 0;
              makeParticles(center, obj.y, "#ffffff", "spark", 7);
            }
          } else if (obj.type === "rocket") {
            obj.broken = true;
            diveRocketTimer = 95;
            diveVx = Math.max(diveVx + 5.5, 16.5);
            bird.velocity = Math.min(bird.velocity, -6.5);
            bounceCombo++;
            diveBestCombo = Math.max(diveBestCombo, bounceCombo);
            wallet += 2;
            saveCollection();
            screenShake = 9;
            triggerPostFxPulse("#f97316", 0.9);
            diveSmokeRings.push({ x: center, y: obj.y + 8, vx: -1.8, vy: -0.6, r: 8, maxR: 32, angle: -0.3, life: 20, maxLife: 20 });
            makeParticles(center, obj.y, "#f97316", "ember", 16);
            particles.push({ x: center, y: obj.y, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#f97316", kind: "shockwave", size: 28 });
            floatingTexts.push({ x: center, y: obj.y - 26, text: "🚀 SIÊU TÊN LỬA +2 XU!", color: "#f97316", life: 44, maxLife: 44, vy: -1.1 });
          } else if (obj.type === "treasure") {
            obj.broken = true;
            diveOpenedChests.push({ x: obj.x, y: obj.y, w: obj.w, h: obj.h, timer: 34, maxTimer: 34 });
            for (let c = 0; c < 6; c++) {
              diveDebris.push({
                kind: "arcCoin",
                x: center + (c - 2.5) * 4,
                y: obj.y + 8,
                vx: (c - 2.5) * 1.9 + (Math.random() - 0.5) * 0.8,
                vy: -6.8 - Math.random() * 3.8,
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 0.35,
                size: 5.5,
                color: "#fde047",
                life: 44,
                maxLife: 44,
                bounced: false
              });
            }
            wallet += 5;
            saveCollection();
            bird.velocity = -10.4;
            diveVx = Math.max(diveVx, 9.0);
            screenShake = 7;
            triggerPostFxPulse("#fde047", 0.72);
            makeParticles(center, obj.y, "#fde047", "royal", 16);
            floatingTexts.push({ x: center, y: obj.y - 24, text: "💎 RƯƠNG BÁU +5 XU!", color: "#fde047", life: 44, maxLife: 44, vy: -1.1 });
          } else if (obj.type === "trap") {
            obj.broken = true;
            if (diveRocketTimer > 0 || diveVx >= 12.5) {
              diveDistance += 15;
              wallet += 2;
              saveCollection();
              screenShake = 8;
              hitStopTimer = 2;
              const cols = getDiveTrapShardColors(selectedMap);
              for (let s = 0; s < 6; s++) {
                diveDebris.push({
                  kind: "trapShard",
                  x: center + (Math.random() - 0.5) * 16,
                  y: obj.y + 10 + (Math.random() - 0.5) * 10,
                  vx: 2.2 + (Math.random() - 0.2) * 5.8,
                  vy: -4.2 - Math.random() * 4.5,
                  rot: Math.random() * Math.PI * 2,
                  vrot: (Math.random() - 0.5) * 0.45,
                  size: 6 + Math.random() * 5,
                  color: cols[s % cols.length],
                  life: 38 + Math.random() * 12,
                  maxLife: 50,
                  bounced: false
                });
              }
              makeParticles(center, obj.y, "#38bdf8", "debris", 12);
              floatingTexts.push({ x: center, y: obj.y - 24, text: "💥 HÚC VỠ +15m +2 XU!", color: "#38bdf8", life: 40, maxLife: 40, vy: -1.1 });
            } else {
              diveVx *= 0.45;
              bird.velocity = -4.2;
              bounceCombo = 0;
              screenShake = 7;
              particles.push({ x: center, y: obj.y, vx: -1, vy: 0, life: 20, maxLife: 20, color: "#1e293b", kind: "inkCloud", size: 20 });
              floatingTexts.push({ x: center, y: obj.y - 22, text: "⚠ BỊ HÃM ĐÀ!", color: "#f87171", life: 36, maxLife: 36, vy: -0.9 });
            }
          }
        }
      }

      for (const chest of diveOpenedChests) {
        chest.x -= dx;
        chest.timer -= dt;
      }
      diveOpenedChests = diveOpenedChests.filter(c => c.timer > 0 && c.x + c.w > -100);

      for (const sr of diveSmokeRings) {
        sr.x += sr.vx * dt - dx * 0.45;
        sr.y += sr.vy * dt;
        sr.life -= dt;
        const p = Math.max(0, Math.min(1, 1 - sr.life / Math.max(1, sr.maxLife)));
        sr.r = 8 + (sr.maxR - 8) * Math.sqrt(p);
      }
      diveSmokeRings = diveSmokeRings.filter(sr => sr.life > 0);

      for (const rb of diveRingBursts) {
        rb.x -= dx;
        rb.life -= dt;
      }
      diveRingBursts = diveRingBursts.filter(rb => rb.life > 0);

      for (const d of diveDebris) {
        d.x += d.vx * dt - dx * (d.kind === "arcCoin" ? 0.65 : 0.85);
        d.vy += 0.34 * dt;
        d.y += d.vy * dt;
        d.rot += d.vrot * dt;
        if (d.y + d.size >= groundY && d.vy > 0 && !d.bounced) {
          d.y = groundY - d.size;
          d.vy = -d.vy * 0.46;
          d.vx *= 0.72;
          d.bounced = true;
        }
        d.life -= dt;
      }
      diveDebris = diveDebris.filter(d => d.life > 0);

      if (!hitGroundObj && currBottom >= groundY) {
        const wasSlam = diveSlamActive;
        diveSlamActive = false;
        bird.y = groundY - bird.radius;
        const bKeep = 0.56 + (diveUpgrades.bounciness - 1) * 0.04;
        const fKeep = wasSlam ? 0.54 : (cfg.groundFriction + (diveUpgrades.bounciness - 1) * 0.03);
        diveVx *= fKeep;
        bounceCombo = 0;
        particles.push({ x: bird.x, y: groundY - 4, vx: -1.5, vy: -0.6, life: 18, maxLife: 18, color: "#334155", kind: "inkCloud", size: 15 });

        if (diveVx <= 0.55) {
          diveVx = 0;
          if (!devMode) {
            endGame();
            return;
          }
          bird.velocity = -5.0;
          diveVx = 5.0;
        } else {
          bird.velocity = -Math.max(2.6, Math.min(9.2, Math.abs(prevVy) * bKeep));
        }
      }

      for (const ring of bounceRings) {
        ring.x -= dx;
        if (!ring.collected && Math.hypot(bird.x - ring.x, bird.y - ring.y) < bird.radius + ring.radius + 6) {
          ring.collected = true;
          diveRingBursts.push({ x: ring.x, y: ring.y, r: ring.radius, life: 18, maxLife: 18 });
          diveVx = Math.min(22, diveVx + 3.2);
          bird.velocity = Math.min(bird.velocity, -5.8);
          wallet += 2;
          saveCollection();
          makeParticles(ring.x, ring.y, "#22d3ee", "star", 12);
          floatingTexts.push({ x: ring.x, y: ring.y - 16, text: "🌀 TĂNG TỐC +2 XU!", color: "#22d3ee", life: 38, maxLife: 38, vy: -1.0 });
        }
      }

      for (const coin of bounceCoins) {
        coin.x -= dx;
        if (!coin.collected && Math.hypot(bird.x - coin.x, bird.y - coin.y) < bird.radius + coin.radius + 6) {
          coin.collected = true;
          wallet += 1;
          saveCollection();
          makeParticles(coin.x, coin.y, "#fde047", "star", 8);
          floatingTexts.push({ x: coin.x, y: coin.y - 12, text: "+1 XU", color: "#fde047", life: 30, maxLife: 30, vy: -0.9 });
        }
      }

      bounceObjects = bounceObjects.filter(o => !o.broken && o.x + o.w > -120);
      bounceRings = bounceRings.filter(r => !r.collected && r.x > -100);
      bounceCoins = bounceCoins.filter(c => !c.collected && c.x > -80);
    }

    function drawBoss() {
      if (!boss) return;
      if (boss.defeated && boss.deathTimer <= 0) return;

      ctx.save();
      let drawBossX = boss.x;
      let drawBossY = boss.y;
      if (boss.stunTimer > 0 || (boss.defeated && boss.deathTimer > 0)) {
        drawBossX += (Math.random() - 0.5) * 6;
        drawBossY += (Math.random() - 0.5) * 6;
      }
      ctx.translate(drawBossX, drawBossY);
      if (W <= 600) {
        ctx.scale(0.82, 0.82);
      }

      // Trạng thái Cuồng Nộ Phase 2 (HP <= 40%)
      const isEnraged = !boss.defeated && (boss.hp / boss.maxHp <= 0.4);
      const animSpd = isEnraged ? 1.35 : 1.0;
      const animTime = worldTime * animSpd;

      // Nhịp thở hữu cơ cho cả 8 quái vật
      const breath = 1 + Math.sin(animTime * 0.08) * 0.035;
      ctx.scale(1, breath);

      // Thu nhỏ dần trong 12 frames cuối khi bị tiêu diệt
      if (boss.defeated && boss.deathTimer > 0 && boss.deathTimer < 12) {
        const sc = Math.max(0, boss.deathTimer / 12);
        ctx.scale(sc, sc);
      }

      // Ngôi sao choáng váng khi bị stun
      if (boss.stunTimer > 0) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const starAng = worldTime * 0.12 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(starAng) * (boss.radius + 12);
          const sy = -boss.radius - 12 + Math.sin(starAng) * 6;
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (boss.type === "mechaCarrier") {
        // Boss 1: Chim Ưng Cơ Khí (Cyber Griffin)
        const wingRot = Math.sin(animTime * 0.12) * 0.3;

        // 1. ĐÔI CÁNH CƠ KHÍ 2 LỚP
        // Cánh sau (màu tối #1e293b)
        ctx.save();
        ctx.translate(14, -8);
        ctx.rotate(-0.25 + wingRot * 0.8);
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(28, -38);
        ctx.lineTo(46, -26);
        ctx.lineTo(24, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 2. THÂN & VUỐT ĐẠI BÀNG THÉP
        // Thân thuôn khí động học có Gradient dọc 3D & Viền phản sáng mảnh 1.5px
        const griffinBodyGrad = ctx.createLinearGradient(0, -26, 0, 24);
        griffinBodyGrad.addColorStop(0, "#475569");
        griffinBodyGrad.addColorStop(0.5, "#334155");
        griffinBodyGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = griffinBodyGrad;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-32, -6);
        ctx.lineTo(-14, -26);
        ctx.lineTo(28, -18);
        ctx.lineTo(38, 2);
        ctx.lineTo(24, 20);
        ctx.lineTo(-16, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng mảnh (1.5px rim light) mép trước hướng sang chim
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, -26);
        ctx.lineTo(-32, -6);
        ctx.lineTo(-16, 24);
        ctx.stroke();

        // Đường mạch năng lượng Cyan #38bdf8
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-22, -2);
        ctx.lineTo(-4, -12);
        ctx.lineTo(18, -10);
        ctx.moveTo(-20, 4);
        ctx.lineTo(-4, 12);
        ctx.lineTo(16, 10);
        ctx.stroke();

        // Cặp vuốt thép gấp dưới bụng
        ctx.fillStyle = "#64748b";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        for (const [vx, vy] of [[-12, 22], [4, 20]]) {
          ctx.beginPath();
          ctx.moveTo(vx, vy);
          ctx.lineTo(vx - 8, vy + 10);
          ctx.lineTo(vx - 2, vy + 12);
          ctx.lineTo(vx + 4, vy + 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Cánh trước (#334155 viền #64748b, 4 thanh lông kim loại xếp quạt có lửa phản lực cam)
        ctx.save();
        ctx.translate(10, -4);
        ctx.rotate(wingRot);
        const feathers = [
          { x: 34, y: -44, w: 9 },
          { x: 48, y: -30, w: 8 },
          { x: 44, y: -12, w: 8 },
          { x: 32, y: 4, w: 7 }
        ];
        for (const f of feathers) {
          ctx.fillStyle = "#334155";
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(f.x, f.y);
          ctx.lineTo(f.x - f.w, f.y + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Tia lửa phản lực nhỏ màu cam ở đầu lông cánh
          const flameLen = 6 + Math.sin(worldTime * 0.4 + f.x) * 3;
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.moveTo(f.x - 2, f.y - 2);
          ctx.lineTo(f.x + flameLen, f.y - flameLen * 0.4);
          ctx.lineTo(f.x - 1, f.y + 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 3. ĐẦU ĐẠI BÀNG THÉP & MỎ KHOẰM NHỌN
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-22, -18);
        ctx.lineTo(-38, -6);
        ctx.lineTo(-34, 12);
        ctx.lineTo(-18, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mỏ thép khoằm nhọn: (-36, -4) -> (-50, 4) -> (-34, 10) màu #94a3b8
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-36, -4);
        ctx.lineTo(-50, 4);
        ctx.lineTo(-34, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Đường xẻ mỏ
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-36, 3);
        ctx.lineTo(-46, 4);
        ctx.stroke();

        // 4. MẮT ĐỎ PHÁT LASER: Cố định tại (-14, -2)
        const isLaser = boss.laserWarnTimer > 0 || boss.laserActiveTimer > 0;
        const eyeScale = isLaser ? 1.3 : 1.0;
        const eyeR = 6.5 * eyeScale;

        // Vòng đệm hốc mắt kim loại
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(-14, -2, eyeR + 3, 0, Math.PI * 2);
        ctx.fill();

        // Quầng mắt đỏ
        ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
        ctx.beginPath();
        ctx.arc(-14, -2, eyeR + (isLaser ? 5 : 2), 0, Math.PI * 2);
        ctx.fill();

        // Lõi mắt đỏ rực #ef4444
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(-14, -2, eyeR, 0, Math.PI * 2);
        ctx.fill();

        // Tâm trắng #ffffff
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-14, -2, eyeR * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // Tia sáng chớp vàng khi gồng/bắn Laser
        if (isLaser) {
          ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + worldTime * 0.12;
            ctx.beginPath();
            ctx.moveTo(-14 + Math.cos(a) * (eyeR + 2), -2 + Math.sin(a) * (eyeR + 2));
            ctx.lineTo(-14 + Math.cos(a) * (eyeR + 12), -2 + Math.sin(a) * (eyeR + 12));
            ctx.stroke();
          }
        }

      } else if (boss.type === "ancientDragon") {
        // Boss 2: Hắc Long Cổ Đại (Ancient Dragon)

        // 1. ĐUÔI RỒNG CÓ GAI dài 46px uốn sóng phía sau (x = 24 -> 66)
        const tailWave = Math.sin(animTime * 0.1) * 8;
        ctx.save();
        ctx.strokeStyle = "#7f1d1d";
        ctx.fillStyle = "#0f172a";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(24, 6);
        ctx.quadraticCurveTo(42, 6 + tailWave * 1.2, 66, 4 - tailWave);
        ctx.stroke();

        // 3 gai sống lưng màu #7f1d1d
        for (let i = 0; i < 3; i++) {
          const gx = 28 + i * 12;
          const gy = 6 + Math.sin(animTime * 0.1 + i * 0.8) * 5;
          ctx.fillStyle = "#7f1d1d";
          ctx.beginPath();
          ctx.moveTo(gx - 4, gy);
          ctx.lineTo(gx, gy - 10);
          ctx.lineTo(gx + 4, gy);
          ctx.closePath();
          ctx.fill();
        }

        // Chóp đuôi hình mũi tên đỏ #dc2626
        const tipX = 66;
        const tipY = 4 - tailWave;
        ctx.fillStyle = "#dc2626";
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY - 8);
        ctx.lineTo(tipX + 14, tipY);
        ctx.lineTo(tipX, tipY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 2. CÁNH DƠI 2 LỚP
        // Cánh sau (tối hơn #0c0a09, viền #991b1b)
        ctx.save();
        ctx.rotate(Math.sin(animTime * 0.08 + 0.3) * 0.25);
        ctx.fillStyle = "#0c0a09";
        ctx.strokeStyle = "#991b1b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, -6);
        ctx.quadraticCurveTo(34, -58, -6, -66);
        ctx.quadraticCurveTo(-1, -40, -20, -36);
        ctx.quadraticCurveTo(-10, -18, 14, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Cánh trước đập mượt (#1c1917, viền #dc2626) - khi gồng chiêu mở rộng biên độ thêm +0.25 rad
        const wingAmp = 0.35 + (boss.castAnimTimer > 0 ? 0.25 : 0);
        const wingFlap = Math.sin(animTime * 0.08) * wingAmp;
        ctx.save();
        ctx.rotate(wingFlap);
        ctx.fillStyle = "#1c1917";
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.quadraticCurveTo(30, -50, -10, -60);
        ctx.quadraticCurveTo(-5, -35, -25, -30);
        ctx.quadraticCurveTo(-15, -15, 10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gân màng cánh đỏ
        ctx.strokeStyle = "rgba(220, 38, 38, 0.65)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-10, -60);
        ctx.moveTo(5, -15);
        ctx.lineTo(-25, -30);
        ctx.stroke();
        ctx.restore();

        // 3. THÂN & ĐẦU RỒNG GÓC CẠNH (Gradient dọc 3D #1e293b -> #09090b)
        const dragonGrad = ctx.createLinearGradient(0, -28, 0, 28);
        dragonGrad.addColorStop(0, "#1e293b");
        dragonGrad.addColorStop(1, "#09090b");
        ctx.fillStyle = dragonGrad;
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-44, 0);
        ctx.lineTo(-20, -28);
        ctx.lineTo(24, -32);
        ctx.lineTo(36, 0);
        ctx.lineTo(24, 32);
        ctx.lineTo(-20, 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#ef4444)
        ctx.save();
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-20, -28);
        ctx.lineTo(-44, 0);
        ctx.lineTo(-20, 28);
        ctx.stroke();
        ctx.restore();

        // Cặp sừng rồng uốn ngược (#450a0a, viền #7f1d1d)
        ctx.fillStyle = "#450a0a";
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(10, -28);
        ctx.quadraticCurveTo(24, -48, 44, -46);
        ctx.quadraticCurveTo(28, -34, 18, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. MẮT RỒNG ĐỎ-VÀNG & LÔNG MÀY RỒNG XẾCH SẮC CẠNH
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(-16, -10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(-16, -10, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#7f1d1d";
        ctx.beginPath();
        ctx.arc(-15, -10, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Lông mày rồng xếch sắc cạnh che nhẹ nửa trên mắt
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-25, -16);
        ctx.lineTo(-10, -11);
        ctx.lineTo(-11, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 5. HÀM TRÊN CÓ RĂNG NANH
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-38, 0);
        ctx.lineTo(-33, 7);
        ctx.lineTo(-28, 0);
        ctx.lineTo(-23, 7);
        ctx.lineTo(-18, 0);
        ctx.fill();

        // 6. HÀM DƯỚI TÁCH RỜI CÓ RĂNG NANH (xoay theo boss.jawOpen)
        const jawRad = (boss.jawOpen || 0) * 0.42;
        ctx.save();
        ctx.translate(-18, 4);
        ctx.rotate(jawRad);
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(0, 0);
        ctx.lineTo(2, 8);
        ctx.lineTo(-16, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Răng nanh hàm dưới
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-13, -6);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-7, -6);
        ctx.lineTo(-4, 0);
        ctx.fill();
        ctx.restore();

        // Quả cầu lửa đang tụ trong họng khi gồng chiêu
        if (boss.isChargingFireball) {
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.arc(-22, 5, 8 + (boss.jawOpen || 0) * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(-22, 5, 4.5 + (boss.jawOpen || 0) * 2, 0, Math.PI * 2);
          ctx.fill();
        }

      } else if (boss.type === "voidEntity") {
        // Boss 3: Quái Vật Nhãn Ma (Void Beholder)

        // 1. 6 XÚC TU BÓNG TỐI (vươn tỏa ra phía sau và trên/dưới)
        for (let i = 0; i < 6; i++) {
          const tentacleWave = Math.sin(animTime * 0.09 + i * 1.05) * 12;
          const a = -Math.PI * 0.7 + (i / 5) * Math.PI * 1.4;
          const rootX = Math.cos(a) * 22;
          const rootY = Math.sin(a) * 22;
          const midX = rootX + Math.cos(a) * 24;
          const midY = rootY + Math.sin(a) * 20 + tentacleWave;
          const endX = rootX + Math.cos(a) * 48 + 10;
          const endY = rootY + Math.sin(a) * 38 + tentacleWave * 1.4;

          ctx.save();
          ctx.strokeStyle = "#1e1b4b";
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(rootX, rootY);
          ctx.quadraticCurveTo(midX, midY, endX, endY);
          ctx.stroke();

          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 2.0;
          ctx.stroke();

          // Đốm sáng hư không ở chóp xúc tu
          ctx.fillStyle = "#d8b4fe";
          ctx.beginPath();
          ctx.arc(endX, endY, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 2. ĐẦU QUÁI VẬT TRÒN-MÉO HỮU CƠ (Gradient dọc 3D #1e1b4b -> #05020a)
        ctx.save();
        const voidGrad = ctx.createLinearGradient(0, -28, 0, 28);
        voidGrad.addColorStop(0, "#1e1b4b");
        voidGrad.addColorStop(1, "#05020a");
        ctx.fillStyle = voidGrad;
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-32, -4);
        ctx.bezierCurveTo(-34, -28, -6, -34, 14, -26);
        ctx.bezierCurveTo(34, -20, 36, 18, 14, 28);
        ctx.bezierCurveTo(-8, 34, -32, 26, -32, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#c084fc)
        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6, -34);
        ctx.bezierCurveTo(-34, -28, -32, -4, -32, -4);
        ctx.bezierCurveTo(-32, 26, -8, 34, 14, 28);
        ctx.stroke();

        // 3 chóp gai thịt nhọn trên đỉnh đầu
        for (const [gx, gy, hx, hy] of [[-14, -26, -18, -36], [0, -30, 2, -42], [14, -24, 18, -34]]) {
          ctx.fillStyle = "#581c87";
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx - 3, gy);
          ctx.lineTo(hx, hy);
          ctx.lineTo(gx + 3, gy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // 3. CON MẮT TRỤC TÂM KHỔNG LỒ BIẾT NHÌN THEO CHIM
        const eyeX = -6;
        const eyeY = -2;
        const eyeAngle = Math.atan2(bird.y - (boss.y + eyeY), bird.x - (boss.x + eyeX));
        const pupilDist = 5.5;
        const px = eyeX + Math.cos(eyeAngle) * pupilDist;
        const py = eyeY + Math.sin(eyeAngle) * pupilDist;

        // Tròng trắng tím mờ
        ctx.fillStyle = "#f3e8ff";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 13, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tròng đen & Đồng tử đỏ rực hư không
        ctx.fillStyle = "#581c87";
        ctx.beginPath();
        ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px - 1.5, py - 1.5, 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Lông mày xếch hung dữ trên mắt
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(eyeX - 14, eyeY - 10);
        ctx.lineTo(eyeX + 12, eyeY - 14);
        ctx.stroke();

        // 4. HÀM RỘNG MỞ PHÍA TRƯỚC VỚI 5 RĂNG NANH SẮC NHỌN
        ctx.fillStyle = "#1e1b4b";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-34, -4);
        ctx.lineTo(-20, -1);
        ctx.lineTo(-18, 14);
        ctx.lineTo(-32, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 5 răng nanh phát sáng tím nhạt
        ctx.fillStyle = "#f3e8ff";
        const fangs = [
          [-32, -4, -28, 4],
          [-26, -3, -23, 5],
          [-21, -1, -18, 6],
          [-30, 16, -26, 8],
          [-24, 15, -21, 9]
        ];
        for (const [fx, fy, tx, ty] of fangs) {
          ctx.beginPath();
          ctx.moveTo(fx - 1.5, fy);
          ctx.lineTo(tx, ty);
          ctx.lineTo(fx + 1.5, fy);
          ctx.closePath();
          ctx.fill();
        }

      } else if (boss.type === "abyssalKraken") {
        // Boss 4: Hải Ma Kraken

        // 1. 4 XÚC TU DÀI PHÍA SAU (uốn sóng mềm, có 3 giác hút)
        for (let i = 0; i < 4; i++) {
          const tWave = Math.sin(animTime * 0.1 + i * 0.8) * 14;
          const startY = -18 + i * 12;
          const endX = 30 + (i % 2 === 0 ? 38 : 46);
          const endY = startY + tWave;

          ctx.save();
          ctx.strokeStyle = "#0f766e";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(14, startY);
          ctx.quadraticCurveTo(34, startY - tWave * 0.8, endX, endY);
          ctx.stroke();

          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // 3 giác hút tròn nhỏ #5eead4 dọc mép xúc tu
          for (let s = 1; s <= 3; s++) {
            const frac = s / 3.5;
            const gx = 14 + (endX - 14) * frac;
            const gy = startY + (endY - startY) * frac + 3;
            ctx.fillStyle = "#5eead4";
            ctx.beginPath();
            ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. ĐẦU KRAKEN & GIÁP SAN HÔ (Gradient dọc 3D #0d9488 -> #042f2e)
        ctx.save();
        const krakenGrad = ctx.createLinearGradient(0, -28, 0, 28);
        krakenGrad.addColorStop(0, "#0d9488");
        krakenGrad.addColorStop(1, "#042f2e");
        ctx.fillStyle = krakenGrad;
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-32, 0);
        ctx.lineTo(-18, -26);
        ctx.lineTo(16, -30);
        ctx.lineTo(34, -10);
        ctx.lineTo(34, 10);
        ctx.lineTo(16, 30);
        ctx.lineTo(-18, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#5eead4)
        ctx.strokeStyle = "#5eead4";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-18, -26);
        ctx.lineTo(-32, 0);
        ctx.lineTo(-18, 26);
        ctx.stroke();

        // Vương miện gai san hô tím-ngọc trên trán
        const coralSpikes = [
          { x1: -12, y1: -26, x2: -14, y2: -42 },
          { x1: -2, y1: -28, x2: 0, y2: -46 },
          { x1: 8, y1: -29, x2: 12, y2: -44 }
        ];
        for (const sp of coralSpikes) {
          ctx.fillStyle = "#0f766e";
          ctx.strokeStyle = "#5eead4";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sp.x1 - 3, sp.y1);
          ctx.lineTo(sp.x2, sp.y2);
          ctx.lineTo(sp.x1 + 3, sp.y1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // Mắt quỷ biển vàng-đen với lông mày xếch
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(-14, -6, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#042f2e";
        ctx.beginPath();
        ctx.arc(-15, -6, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-16, -7, 1.2, 0, Math.PI * 2);
        ctx.fill();
        // Lông mày xếch
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-22, -12);
        ctx.lineTo(-8, -8);
        ctx.stroke();

        // 3. CẶP CÀNG KRAKEN KHỔNG LỒ PHÍA TRƯỚC (khi gồng chiêu: ép góc -0.35 nửa đầu rồi bung mạnh +0.35)
        let clawAng = Math.sin(animTime * 0.12) * 0.22;
        if (boss.castAnimTimer > 0) {
          clawAng = boss.castAnimTimer > 11 ? -0.35 : 0.35;
        }

        // Càng trên
        ctx.save();
        ctx.translate(-24, -10);
        ctx.rotate(-clawAng);
        ctx.fillStyle = "#0d9488";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-14, -14, -28, -6);
        ctx.quadraticCurveTo(-18, 0, -4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Răng càng
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-16, -3);
        ctx.lineTo(-14, 2);
        ctx.lineTo(-12, -2);
        ctx.fill();
        ctx.restore();

        // Càng dưới
        ctx.save();
        ctx.translate(-24, 10);
        ctx.rotate(clawAng);
        ctx.fillStyle = "#0d9488";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-14, 14, -28, 6);
        ctx.quadraticCurveTo(-18, 0, -4, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Răng càng
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-16, 3);
        ctx.lineTo(-14, -2);
        ctx.lineTo(-12, 2);
        ctx.fill();
        ctx.restore();

        // Mỏ sắc mực khổng lồ ở giữa 2 càng: (-26, 0)
        ctx.fillStyle = "#134e4a";
        ctx.strokeStyle = "#5eead4";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-22, -4);
        ctx.lineTo(-32, 0);
        ctx.lineTo(-22, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

      } else if (boss.type === "stormArchon") {
        // Boss 5: Lôi Điểu Thần Sấm (Thunderbird)
        let wingFlap = Math.sin(animTime * 0.14) * 0.38;
        if (boss.castAnimTimer > 0) {
          wingFlap -= 0.35; // Nâng góc cánh cao hơn khi gồng chiêu
        }

        // 1. ĐÔI CÁNH SẤM SÉT KHỔNG LỒ (Đầu lông kiểu tia sét zíc-zắc)
        // Cánh sau xanh thẫm #0f172a
        ctx.save();
        ctx.translate(14, -6);
        ctx.rotate(-0.2 + wingFlap * 0.8);
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(26, -34);
        ctx.lineTo(38, -32);
        ctx.lineTo(48, -48);
        ctx.lineTo(34, -14);
        ctx.lineTo(44, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 2. THÂN & ĐẦU QUÁI ĐIỂU (Gradient dọc 3D #2563eb -> #0f172a)
        const stormGrad = ctx.createLinearGradient(0, -28, 0, 28);
        stormGrad.addColorStop(0, "#2563eb");
        stormGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = stormGrad;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-28, -6);
        ctx.lineTo(-14, -26);
        ctx.lineTo(22, -18);
        ctx.lineTo(34, 4);
        ctx.lineTo(20, 24);
        ctx.lineTo(-14, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#7dd3fc)
        ctx.save();
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, -26);
        ctx.lineTo(-28, -6);
        ctx.lineTo(-14, 26);
        ctx.stroke();
        ctx.restore();

        // Cánh trước (vỗ mạnh, lông cánh zíc-zắc tia sét)
        ctx.save();
        ctx.translate(10, -2);
        ctx.rotate(wingFlap);
        ctx.fillStyle = "#1e3a8a";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(20, -32);
        ctx.lineTo(32, -30);
        ctx.lineTo(46, -52);
        ctx.lineTo(36, -22);
        ctx.lineTo(54, -28);
        ctx.lineTo(38, -6);
        ctx.lineTo(48, 6);
        ctx.lineTo(24, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lõi năng lượng vàng dọc cánh
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(32, -24);
        ctx.lineTo(42, -26);
        ctx.stroke();

        // 2 đường tia điện mảnh #fde047 chạy dọc mép cánh khi gồng chiêu
        if (boss.castAnimTimer > 0) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(20, -32);
          ctx.lineTo(32, -30);
          ctx.lineTo(46, -52);
          ctx.moveTo(36, -22);
          ctx.lineTo(54, -28);
          ctx.stroke();
        }
        ctx.restore();

        // 3. ĐẦU CHIM ƯNG & MÀO 3 TIA SÉT
        // Đầu chim hướng trái
        ctx.fillStyle = "#1e3a8a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-16, -20);
        ctx.lineTo(-34, -4);
        ctx.lineTo(-28, 14);
        ctx.lineTo(-10, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mào 3 tia sét dựng ngược trên đỉnh đầu (#fde047, viền #ea580c)
        for (const [mx, my, dx, dy] of [[-20, -18, -26, -34], [-12, -22, -14, -42], [-4, -20, -2, -36]]) {
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#ea580c";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(mx - 3, my);
          ctx.lineTo(dx, dy);
          ctx.lineTo(mx + 3, my);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Mỏ vàng khoằm sắc bén: (-24, -2) -> (-46, 4) -> (-22, 10)
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-26, -4);
        ctx.lineTo(-46, 4);
        ctx.lineTo(-24, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mắt chim ưng trắng-cyan sáng quắc với lông mày xếch
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-18, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-19, -4, 2, 0, Math.PI * 2);
        ctx.fill();
        // Lông mày xếch
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-24, -8);
        ctx.lineTo(-12, -5);
        ctx.stroke();

        // 4. VUỐT QUẮP CẦU LÔI ĐIỆN
        ctx.save();
        ctx.translate(-2, 22);
        // Cặp vuốt vàng
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1.5;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 6, -4);
          ctx.lineTo(side * 9, 6);
          ctx.lineTo(side * 3, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Quả cầu sét xanh #38bdf8
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 8, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tia điện nhỏ zíc-zắc chớp nháy
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          const a = animTime * 0.2 + (i * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 7, 8 + Math.sin(a) * 7);
          ctx.lineTo(Math.cos(a) * 14 + (Math.random() - 0.5) * 4, 8 + Math.sin(a) * 14);
          ctx.stroke();
        }
        ctx.restore();

      } else if (boss.type === "glacialEmpress") {
        // Boss 6: Băng Long Ma Nữ (Frost Wyrm)
        const wyrmWave = Math.sin(animTime * 0.09) * 10;
        const wingFlap = Math.sin(animTime * 0.07) * 0.28;

        // 1. THÂN & ĐUÔI RỒNG BĂNG UỐN LƯỢN (x = 0 -> 68)
        ctx.save();
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.bezierCurveTo(28, wyrmWave * 1.2, 46, -wyrmWave * 1.2, 68, wyrmWave);
        ctx.stroke();

        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 4;
        ctx.stroke();

        // 5 gai pha lê trắng dọc sống lưng
        for (let i = 1; i <= 5; i++) {
          const frac = i / 6;
          const sx = 10 + (68 - 10) * frac;
          const sy = (frac < 0.5 ? wyrmWave * 1.2 : -wyrmWave * 1.2) * (1 - frac * 0.3);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy);
          ctx.lineTo(sx + 2, sy - 12);
          ctx.lineTo(sx + 5, sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Chóp đuôi: Mũi thương băng nhọn hoắt hình thoi
        const tipX = 68;
        const tipY = wyrmWave;
        ctx.fillStyle = "#bae6fd";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tipX - 4, tipY);
        ctx.lineTo(tipX + 8, tipY - 8);
        ctx.lineTo(tipX + 22, tipY);
        ctx.lineTo(tipX + 8, tipY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 2. ĐÔI CÁNH BĂNG SẮC CẠNH (màng bán trong suốt, khung xương xanh đậm)
        // Cánh sau
        ctx.save();
        ctx.translate(14, -8);
        ctx.rotate(-0.2 + wingFlap * 0.7);
        ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
        ctx.strokeStyle = "#0369a1";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(26, -42);
        ctx.lineTo(44, -30);
        ctx.lineTo(20, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Cánh trước
        ctx.save();
        ctx.translate(8, -4);
        ctx.rotate(wingFlap);
        ctx.fillStyle = "rgba(186, 230, 253, 0.75)";
        ctx.strokeStyle = "#0369a1";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(22, -48);
        ctx.lineTo(36, -34);
        ctx.lineTo(52, -38);
        ctx.lineTo(34, -12);
        ctx.lineTo(44, 4);
        ctx.lineTo(16, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Khung xương cánh băng
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(22, -48);
        ctx.moveTo(10, -20);
        ctx.lineTo(52, -38);
        ctx.stroke();
        ctx.restore();

        // 3. ĐẦU RỒNG BĂNG, SỪNG PHA LÊ & 4 NANH BĂNG (Gradient dọc 3D #ffffff -> #7dd3fc)
        ctx.save();
        const frostGrad = ctx.createLinearGradient(0, -28, 0, 28);
        frostGrad.addColorStop(0, "#ffffff");
        frostGrad.addColorStop(1, "#7dd3fc");
        ctx.fillStyle = frostGrad;
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-10, -18);
        ctx.lineTo(-38, -6);
        ctx.lineTo(-44, 4);
        ctx.lineTo(-24, 14);
        ctx.lineTo(6, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#e0f2fe)
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-10, -18);
        ctx.lineTo(-38, -6);
        ctx.lineTo(-44, 4);
        ctx.lineTo(-24, 14);
        ctx.stroke();

        // Cặp sừng pha lê cong ngược (#7dd3fc)
        ctx.fillStyle = "#7dd3fc";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-16, -16);
        ctx.quadraticCurveTo(-6, -36, 18, -34);
        ctx.quadraticCurveTo(2, -24, -6, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Mắt rồng băng lam sáng rực & Lông mày xếch
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-22, -3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-23, -3, 2, 0, Math.PI * 2);
        ctx.fill();
        // Lông mày xếch
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-30, -9);
        ctx.lineTo(-16, -6);
        ctx.stroke();

        // Miệng rồng băng & 4 răng nanh pha lê nhọn hoắt
        ctx.fillStyle = "#0369a1";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-40, 4);
        ctx.lineTo(-24, 4);
        ctx.lineTo(-22, 10);
        ctx.lineTo(-36, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4 răng nanh băng trắng
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) {
          const fx = -38 + i * 4.2;
          ctx.beginPath();
          ctx.moveTo(fx - 1.5, 4);
          ctx.lineTo(fx, 9);
          ctx.lineTo(fx + 1.5, 4);
          ctx.closePath();
          ctx.fill();
        }

      } else if (boss.type === "chronosColossus") {
        // Boss 7: Ma Thú Cú Thời Gian (Chrono Gargoyle)
        const wingRot = Math.sin(animTime * 0.1) * 0.32;

        // 1. ĐÔI CÁNH CƠ KHÍ CÓ BÁNH RĂNG
        // Khớp vai gắn 2 bánh răng đồng xoay chậm
        ctx.save();
        ctx.translate(14, -8);
        ctx.rotate(animTime * 0.05);
        ctx.fillStyle = "#78350f";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let r = 0; r < 6; r++) {
          const ra = (r * Math.PI) / 3;
          ctx.fillRect(Math.cos(ra) * 6 - 1.5, Math.sin(ra) * 6 - 1.5, 3, 3);
        }
        ctx.restore();

        // Cánh lông kim loại màu đồng tối (#451a03 viền #fbbf24)
        ctx.save();
        ctx.translate(12, -4);
        ctx.rotate(wingRot);
        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(26, -38);
        ctx.lineTo(44, -28);
        ctx.lineTo(54, -42);
        ctx.lineTo(40, -12);
        ctx.lineTo(48, 4);
        ctx.lineTo(20, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Xương cánh đồng
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(36, -22);
        ctx.stroke();
        ctx.restore();

        // 2. THÂN & ĐẦU MA THÚ CÓ SỪNG (Gradient dọc 3D #78350f -> #1c0a00)
        const chronoGrad = ctx.createLinearGradient(0, -28, 0, 28);
        chronoGrad.addColorStop(0, "#78350f");
        chronoGrad.addColorStop(1, "#1c0a00");
        ctx.fillStyle = chronoGrad;
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-28, -8);
        ctx.lineTo(-14, -24);
        ctx.lineTo(22, -18);
        ctx.lineTo(34, 6);
        ctx.lineTo(20, 26);
        ctx.lineTo(-14, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#fde047)
        ctx.save();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, -24);
        ctx.lineTo(-28, -8);
        ctx.lineTo(-14, 24);
        ctx.stroke();
        ctx.restore();

        // Cặp sừng gargoyle uốn cong (#451a03)
        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -22);
        ctx.quadraticCurveTo(0, -42, 22, -38);
        ctx.quadraticCurveTo(8, -26, 4, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3. MẶT CÚ THẦN: MẮT ĐỒNG HỒ LA MÃ KHỔNG LỒ & MỎ SẮT
        // Mắt đồng hồ cổ mặt tròn viền vàng #f59e0b
        ctx.save();
        ctx.translate(-14, -4);
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4 vạch số đồng hồ chính (12, 3, 6, 9)
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
          ctx.lineTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5);
          ctx.stroke();
        }

        // Kim giờ & kim phút quay ngược chiều
        ctx.save();
        ctx.rotate(animTime * 0.03);
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -6);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-animTime * 0.1);
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 7.5);
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Lông mày cú xếch nghiêm nghị che mắt
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-24, -12);
        ctx.lineTo(-6, -9);
        ctx.stroke();

        // Mỏ cú khoằm màu đồng tối: (-22, -2) -> (-40, 4) -> (-20, 10)
        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-22, -2);
        ctx.lineTo(-40, 4);
        ctx.lineTo(-20, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. VUỐT GẮP ĐỒNG HỒ CÁT THỜI GIAN PHÁT SÁNG XANH
        ctx.save();
        ctx.translate(-2, 18);

        // Đồng hồ cát ma thuật
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -8);
        ctx.lineTo(7, -8);
        ctx.lineTo(-1, 0);
        ctx.lineTo(7, 8);
        ctx.lineTo(-7, 8);
        ctx.lineTo(1, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cát xanh đang chảy ở giữa
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-1, -2, 2, 4);

        // Vuốt gargoyle quặp đồng hồ
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-8, -10);
        ctx.lineTo(-6, -4);
        ctx.moveTo(8, -10);
        ctx.lineTo(6, -4);
        ctx.stroke();
        ctx.restore();

      } else if (boss.type === "solarEmperor") {
        // Boss 8: Hỏa Sư Ma Thần (Solar Behemoth)
        const isSupernova = boss.supernovaTimer > 0;
        const wingScale = isSupernova ? 1.2 : 1.0;
        const wingRot = Math.sin(animTime * 0.13) * 0.35;
        const manePulse = Math.sin(animTime * 0.15) * 6;

        // 1. 4 CÁNH LỬA THIÊN THẦN (2 cặp cánh xòe rộng, bùng sáng khi Supernova)
        ctx.save();
        ctx.translate(14, -6);
        ctx.scale(wingScale, wingScale);

        // Cặp cánh dưới (nhỏ hơn, màu cam #ea580c)
        ctx.save();
        ctx.rotate(0.25 - wingRot * 0.7);
        ctx.fillStyle = "#ea580c";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(24, 20);
        ctx.lineTo(46, 26);
        ctx.lineTo(38, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Cặp cánh trên (lớn, vươn cao, viền vàng rực #fde047)
        ctx.save();
        ctx.rotate(-0.2 + wingRot);
        ctx.fillStyle = isSupernova ? "#f97316" : "#ea580c";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(26, -42);
        ctx.lineTo(42, -34);
        ctx.lineTo(56, -50);
        ctx.lineTo(44, -14);
        ctx.lineTo(54, 2);
        ctx.lineTo(20, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lông cánh lửa bên trong
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(10, -6);
        ctx.lineTo(32, -30);
        ctx.lineTo(38, -18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.restore();

        // 2. BỜM LỬA NHẬT THỰC (10 gai nhọn co giãn theo nhịp thở - khi gồng chiêu r2 *= 1.25)
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI * 2) / 10 + animTime * 0.04;
          const r1 = 26;
          let r2 = 38 + manePulse + (i % 2 === 0 ? 6 : 0);
          if (boss.castAnimTimer > 0) {
            r2 *= 1.25;
          }
          ctx.fillStyle = (i % 2 === 0) ? "#f97316" : "#fde047";
          ctx.strokeStyle = "#ea580c";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.2) * r1, Math.sin(a - 0.2) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.lineTo(Math.cos(a + 0.2) * r1, Math.sin(a + 0.2) * r1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // 3. ĐẦU SƯ TỬ LỬA & GƯƠNG MẶT DUNG NHAM (Gradient dọc 3D #7f1d1d -> #1c0404)
        ctx.save();
        const solarGrad = ctx.createLinearGradient(0, -28, 0, 28);
        solarGrad.addColorStop(0, "#7f1d1d");
        solarGrad.addColorStop(1, "#1c0404");
        ctx.fillStyle = solarGrad;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-36, -4);
        ctx.lineTo(-24, -24);
        ctx.lineTo(16, -26);
        ctx.lineTo(28, 4);
        ctx.lineTo(16, 26);
        ctx.lineTo(-24, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Viền phản sáng 1.5px (Rim Light) mép trái hướng sang chim (#fde047)
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-24, -24);
        ctx.lineTo(-36, -4);
        ctx.lineTo(-24, 24);
        ctx.stroke();

        // Mắt lửa trắng-vàng rực cháy với lông mày xếch cao
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.ellipse(-18, -8, 5.5, 3.5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-19, -8, 2, 0, Math.PI * 2);
        ctx.fill();
        // Lông mày lửa xếch
        ctx.strokeStyle = "#ea580c";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-25, -14);
        ctx.lineTo(-12, -10);
        ctx.stroke();

        // Hàm sư tử dung nham & 4 răng nanh phát sáng
        ctx.fillStyle = "#1c0404";
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-38, 2);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-20, 16);
        ctx.lineTo(-34, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4 răng nanh dung nham vàng rực
        ctx.fillStyle = "#fde047";
        for (let t = 0; t < 4; t++) {
          const rx = -34 + t * 4.5;
          ctx.beginPath();
          ctx.moveTo(rx - 1.5, 2);
          ctx.lineTo(rx, 8);
          ctx.lineTo(rx + 1.5, 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 4. CẶP VUỐT LỬA VƯƠN RA PHÍA TRƯỚC SẴN SÀNG VỒ MỒI (khi gồng chiêu: lõi sáng #fef08a viền #ffffff)
        ctx.save();
        const isCasting = boss.castAnimTimer > 0;
        ctx.strokeStyle = isCasting ? "#ffffff" : "#fde047";
        ctx.lineWidth = 1.8;
        for (const [vx, vy] of [[-26, 16], [-10, 24]]) {
          ctx.fillStyle = isCasting ? "#fef08a" : "#f97316";
          ctx.beginPath();
          ctx.moveTo(vx, vy);
          ctx.lineTo(vx - 12, vy + 8);
          ctx.lineTo(vx - 6, vy + 12);
          ctx.lineTo(vx + 4, vy + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Móng vuốt dung nham vàng
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(vx - 12, vy + 8);
          ctx.lineTo(vx - 18, vy + 10);
          ctx.lineTo(vx - 10, vy + 12);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Lớp chớp sáng trắng khi trúng đạn (4 frames)
      if (boss.hitFlash > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius + 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hiệu ứng Mạng Nhện debuff
      if (boss.webDebuff > 0) {
        const webAlpha = 0.65 * Math.min(1, boss.webDebuff / 10);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, " + webAlpha + ")";
        ctx.lineWidth = 1.6;
        const webR = boss.radius + 14;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * webR, Math.sin(a) * webR);
        }
        for (let r = 12; r <= webR; r += 12) {
          ctx.moveTo(r, 0);
          for (let i = 1; i <= 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Vết nứt năng lượng sáng trên giáp thân khi Cuồng Nộ Phase 2 (isEnraged)
      if (isEnraged) {
        ctx.save();
        const crackCol = (boss.type === "mechaCarrier" || boss.type === "ancientDragon" || boss.type === "solarEmperor")
          ? "#fde047"
          : (boss.type === "voidEntity" ? "#f472b6" : "#67e8f9");
        ctx.strokeStyle = crackCol;
        ctx.lineWidth = 1.6;
        // Vết nứt 1
        ctx.beginPath();
        ctx.moveTo(-16, -10);
        ctx.lineTo(-6, -2);
        ctx.lineTo(6, -8);
        ctx.lineTo(16, -3);
        ctx.stroke();
        // Vết nứt 2
        ctx.beginPath();
        ctx.moveTo(-12, 12);
        ctx.lineTo(2, 6);
        ctx.lineTo(14, 14);
        ctx.stroke();
        // Vết nứt 3
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(8, 4);
        ctx.lineTo(18, 1);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Vẽ Khe Nứt Hư Không với tia sét tím zíc-zắc
      for (const rift of boss.rifts) {
        // Trong 14 frame đầu vẽ tia sét tím zíc-zắc nối thẳng từ con mắt khổng lồ (boss.x - 6, boss.y - 2) đến tâm khe nứt
        if (rift.linkTimer > 0) {
          ctx.save();
          ctx.strokeStyle = (Math.floor(worldTime * 0.5) % 2 === 0) ? "#c084fc" : "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          const eyeStartX = boss.x - 6;
          const eyeStartY = boss.y - 2;
          ctx.moveTo(eyeStartX, eyeStartY);
          const segments = 6;
          for (let s = 1; s < segments; s++) {
            const t = s / segments;
            const lx = eyeStartX + (rift.x - eyeStartX) * t;
            const ly = eyeStartY + (rift.y - eyeStartY) * t + (Math.sin(worldTime * 0.4 + s * 1.5) * 8);
            ctx.lineTo(lx, ly);
          }
          ctx.lineTo(rift.x, rift.y);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(rift.x, rift.y);
        ctx.rotate(rift.rot || 0);

        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#180028";
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tia sét zíc-zắc tím
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-6, (Math.random() - 0.5) * 8);
        ctx.lineTo(4, (Math.random() - 0.5) * 8);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawBossProjectiles() {
      // 1. Vẽ Hazards (Roi Xúc Tu, Cột Sét, Tia Thái Dương Kép)
      if (boss && boss.hazards && boss.hazards.length > 0) {
        for (const h of boss.hazards) {
          if (h.type === "tentacleSweep") {
            if (h.warnTimer > 0) {
              const alpha = (Math.floor(worldTime * 0.4) % 2 === 0) ? 0.28 : 0.16;
              ctx.save();
              ctx.fillStyle = "rgba(45, 212, 191, " + alpha + ")";
              ctx.fillRect(0, h.y1, W, h.y2 - h.y1);
              ctx.strokeStyle = "rgba(45, 212, 191, 0.85)";
              ctx.lineWidth = 2;
              ctx.setLineDash([10, 8]);
              ctx.strokeRect(0, h.y1, W, h.y2 - h.y1);
              ctx.restore();
            } else if (h.activeTimer > 0) {
              ctx.save();
              ctx.fillStyle = "rgba(15, 118, 110, 0.45)";
              ctx.fillRect(0, h.y1, W, h.y2 - h.y1);
              // Vẽ 2 xúc tu lớn có giác hút vươn thẳng từ thân Kraken (boss.x, boss.y) quét ngang rồi rút lại
              const sweepProg = 1 - Math.abs(h.activeTimer - 16) / 16;
              const reachX = boss.x - (boss.x + 40) * sweepProg;
              for (const [ty, col] of [[h.y1 + (h.y2 - h.y1) * 0.35, "#2dd4bf"], [h.y1 + (h.y2 - h.y1) * 0.65, "#a855f7"]]) {
                ctx.strokeStyle = col;
                ctx.lineWidth = 14;
                ctx.beginPath();
                ctx.moveTo(boss.x, boss.y);
                const midX = (boss.x + reachX) / 2;
                const midY = (boss.y + ty) / 2 + Math.sin(worldTime * 0.3) * 20;
                ctx.quadraticCurveTo(midX, midY, reachX, ty);
                ctx.stroke();

                // Giác hút dọc xúc tu
                ctx.fillStyle = "#ffffff";
                for (let s = 1; s <= 4; s++) {
                  const t = s / 5;
                  const sx = boss.x + (reachX - boss.x) * t;
                  const sy = boss.y + (ty - boss.y) * t + Math.sin(worldTime * 0.3 + s) * 8;
                  ctx.beginPath();
                  ctx.arc(sx, sy - 5, 3.5, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              ctx.restore();
            }
          } else if (h.type === "thunderSprite") {
            ctx.save();
            if (h.moveTimer > 0) {
              // 1. Quả cầu điện xanh-vàng r: 9 có 2 cánh sét mini xoay nhanh
              const wingAng = worldTime * 0.4;
              ctx.fillStyle = "#fde047";
              ctx.beginPath();
              ctx.arc(h.x, h.y, 9, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "#38bdf8";
              ctx.lineWidth = 2;
              ctx.stroke();
              // 2 cánh sét mini
              for (const dir of [-1, 1]) {
                ctx.save();
                ctx.translate(h.x, h.y);
                ctx.rotate(wingAng * dir);
                ctx.strokeStyle = "#38bdf8";
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(dir * 14, -6);
                ctx.lineTo(dir * 8, 2);
                ctx.stroke();
                ctx.restore();
              }
            } else if (h.warnTimer > 0) {
              // 2. Tinh Linh đứng yên tụ điện, vòng năng lượng thu nhỏ và tia ngắm nét đứt sang mép trái x = 0
              const maxW = W <= 600 ? 62 : 44;
              const warnProgress = Math.max(0, h.warnTimer) / maxW;
              const ringR = 8 + warnProgress * 18;

              ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(h.x, h.y, ringR, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = "#fde047";
              ctx.beginPath();
              ctx.arc(h.x, h.y, 9, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = "rgba(253, 224, 71, 0.8)";
              ctx.lineWidth = 1.5;
              ctx.setLineDash([8, 6]);
              ctx.beginPath();
              ctx.moveTo(h.x, h.y);
              ctx.lineTo(0, h.y);
              ctx.stroke();
            } else if (h.activeTimer > 0) {
              // 3. Khai hỏa chùm tia sét ngang 3 lớp từ (h.x, h.y) sang x = 0
              // Lớp ngoài #38bdf8
              ctx.strokeStyle = "#38bdf8";
              ctx.lineWidth = 18;
              ctx.beginPath();
              ctx.moveTo(h.x, h.y);
              for (let x = h.x - 20; x >= 0; x -= 30) {
                const jY = h.y + Math.sin(x * 0.12 + worldTime) * 6 + ((x % 60 === 0) ? 5 : -5);
                ctx.lineTo(x, jY);
              }
              ctx.lineTo(0, h.y);
              ctx.stroke();

              // Lớp giữa #fde047
              ctx.strokeStyle = "#fde047";
              ctx.lineWidth = 8;
              ctx.beginPath();
              ctx.moveTo(h.x, h.y);
              for (let x = h.x - 20; x >= 0; x -= 30) {
                const jY = h.y - Math.sin(x * 0.12 + worldTime) * 4 + ((x % 60 === 0) ? -3 : 3);
                ctx.lineTo(x, jY);
              }
              ctx.lineTo(0, h.y);
              ctx.stroke();

              // Lõi trắng #ffffff
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(h.x, h.y);
              ctx.lineTo(0, h.y);
              ctx.stroke();

              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(h.x, h.y, 8, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }

      // 2. Cảnh báo Siêu Tân Tinh (solarEmperor)
      if (boss && boss.supernovaTimer > 0) {
        ctx.save();
        const prog = boss.supernovaTimer / 72;
        const ringR = 14 + prog * 60;
        ctx.strokeStyle = (Math.floor(worldTime * 0.4) % 2 === 0) ? "#ef4444" : "#fde047";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(boss.x, boss.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Tia Laser của Hàng Không Mẫu Hạm: bắn từ Mắt Boss (-14, -2) và quét mượt theo Boss
      if (boss && boss.type === "mechaCarrier") {
        const eyeX = boss.x - (W <= 600 ? 11 : 14);
        const eyeY = boss.y - (W <= 600 ? 1.6 : 2);

        if (boss.laserWarnTimer > 0) {
          // Pha Cảnh Báo: tia ngắm đỏ nét đứt chạy từ tâm mắt Boss sang mép trái x = 0
          const isUrgent = boss.laserWarnTimer <= 18;
          const warnAlpha = isUrgent
            ? ((Math.floor(worldTime * 0.6) % 2 === 0) ? 0.95 : 0.25)
            : (0.35 + 0.25 * Math.sin(worldTime * 0.3));

          ctx.save();
          ctx.strokeStyle = "rgba(239, 68, 68, " + warnAlpha + ")";
          ctx.lineWidth = isUrgent ? 2.5 : 1.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(eyeX, eyeY);
          ctx.lineTo(0, eyeY);
          ctx.stroke();
          ctx.restore();

          // Vòng năng lượng đỏ-vàng thu nhỏ dần tại tâm mắt Boss
          const maxWarn = W <= 600 ? 84 : 58;
          const progress = Math.max(0, Math.min(1, boss.laserWarnTimer / maxWarn));
          const ringR = 6 + progress * 24;

          ctx.strokeStyle = isUrgent ? "#ef4444" : "#fde047";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, ringR, 0, Math.PI * 2);
          ctx.stroke();

          // 4 tia sáng tụ vào mắt Boss
          const rayLen = ringR + 8;
          ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 4; i++) {
            const a = (Math.PI / 2) * i + worldTime * 0.05;
            ctx.beginPath();
            ctx.moveTo(eyeX + Math.cos(a) * rayLen, eyeY + Math.sin(a) * rayLen);
            ctx.lineTo(eyeX + Math.cos(a) * (ringR * 0.3), eyeY + Math.sin(a) * (ringR * 0.3));
            ctx.stroke();
          }
        } else if (boss.laserActiveTimer > 0) {
          // Pha Bắn: chùm tia 3 lớp xuất phát từ (eyeX, boss.y) kéo tới x = 0
          // 1. Hào quang ngoài: rgba(239, 68, 68, 0.30), cao 26px
          ctx.fillStyle = "rgba(239, 68, 68, 0.30)";
          ctx.fillRect(0, eyeY - 13, eyeX, 26);

          // 2. Thân tia chính: #ef4444, cao 12px (nhấp nháy nhẹ ±2px)
          const beamH = 12 + Math.sin(worldTime * 0.8) * 2;
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(0, eyeY - beamH / 2, eyeX, beamH);

          // 3. Lõi năng lượng: #ffffff, cao 4.5px
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, eyeY - 2.25, eyeX, 4.5);

          // Sóng năng lượng chạy dọc tia: 3-4 vòng elip trắng-vàng mỏng chạy từ eyeX về 0
          ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
          ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 4; i++) {
            const pulseOffset = (worldTime * 18 + i * (eyeX / 4)) % eyeX;
            const px = eyeX - pulseOffset;
            if (px > 0 && px < eyeX) {
              ctx.beginPath();
              ctx.ellipse(px, eyeY, 12, beamH * 0.45, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            }
          }

          // Ngôi sao 4 cánh chớp sáng ngay tại mắt Boss (eyeX, boss.y)
          ctx.save();
          ctx.translate(eyeX, eyeY);
          ctx.fillStyle = "#ffffff";
          const starScale = 1.0 + 0.2 * Math.sin(worldTime * 0.8);
          for (const rot of [0, Math.PI / 2]) {
            ctx.save();
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, 18 * starScale, 4 * starScale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
          for (const rot of [Math.PI / 4, -Math.PI / 4]) {
            ctx.save();
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, 10 * starScale, 2.5 * starScale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      }

      // Đạn Plasma, Cầu Lửa, Sóng Kích, Mũi Tên và Thiên Thạch
      for (const p of bossProjectiles) {
        if (p.kind === "shockwaveWall") {
          // Dải kiếm khí lửa 3 lớp cong hình lưỡi liềm (#991b1b 12px -> #f97316 6px -> #fde047 2.5px)
          ctx.save();
          for (const [sy1, sy2] of [[0, p.gapY], [p.gapY + p.gapH, groundY]]) {
            if (sy2 <= sy1) continue;
            const midY = (sy1 + sy2) / 2;

            // Lớp 1: #991b1b dày 12px
            ctx.strokeStyle = "#991b1b";
            ctx.lineWidth = 12;
            ctx.beginPath();
            ctx.moveTo(p.x, sy1);
            ctx.quadraticCurveTo(p.x - 14, midY, p.x, sy2);
            ctx.stroke();

            // Lớp 2: #f97316 dày 6px
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(p.x, sy1);
            ctx.quadraticCurveTo(p.x - 14, midY, p.x, sy2);
            ctx.stroke();

            // Lớp 3 (Lõi): #fde047 dày 2.5px
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(p.x, sy1);
            ctx.quadraticCurveTo(p.x - 14, midY, p.x, sy2);
            ctx.stroke();
          }

          // Mấu chỉ thị phát sáng khe hở an toàn
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(p.x, p.gapY, 5, 0, Math.PI * 2);
          ctx.arc(p.x, p.gapY + p.gapH, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "plasma") {
          // Đạn Plasma với đuôi thuôn nhọn 22px
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);

          // Dải đuôi thuôn nhọn 22px
          const grad = ctx.createLinearGradient(-22, 0, 0, 0);
          grad.addColorStop(0, "rgba(56, 189, 248, 0)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0.65)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-22, 0);
          ctx.lineTo(0, -p.radius * 0.7);
          ctx.lineTo(0, p.radius * 0.7);
          ctx.closePath();
          ctx.fill();

          // Lõi đạn Plasma cyan
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "fireball") {
          // Cầu Lửa hình giọt nước 3 lớp định hướng theo vận tốc
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);

          // Lớp 1 (ngoài): Cam rực rỡ
          ctx.fillStyle = "#ea580c";
          ctx.beginPath();
          ctx.moveTo(-p.radius * 1.8, 0);
          ctx.quadraticCurveTo(-p.radius * 0.6, -p.radius * 1.1, p.radius, 0);
          ctx.quadraticCurveTo(-p.radius * 0.6, p.radius * 1.1, -p.radius * 1.8, 0);
          ctx.fill();

          // Lớp 2 (giữa): Vàng sáng
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(-p.radius * 1.2, 0);
          ctx.quadraticCurveTo(-p.radius * 0.4, -p.radius * 0.7, p.radius * 0.7, 0);
          ctx.quadraticCurveTo(-p.radius * 0.4, p.radius * 0.7, -p.radius * 1.2, 0);
          ctx.fill();

          // Lớp 3 (lõi): Trắng nóng
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.radius * 0.2, 0, p.radius * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "voidDart") {
          // Mũi tên Hư Không sắc nhọn đuôi 20px
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);

          const grad = ctx.createLinearGradient(-20, 0, 0, 0);
          grad.addColorStop(0, "rgba(192, 132, 252, 0)");
          grad.addColorStop(1, "rgba(192, 132, 252, 0.7)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-20, 0);
          ctx.lineTo(0, -4);
          ctx.lineTo(0, 4);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#c084fc";
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(-4, -6);
          ctx.lineTo(0, 0);
          ctx.lineTo(-4, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "voidMeteor") {
          // Cảnh báo tam giác trên đỉnh nếu thiên thạch chưa vào màn hình
          if (p.y < 10) {
            ctx.save();
            ctx.fillStyle = "#facc15";
            ctx.beginPath();
            ctx.moveTo(p.x, 6);
            ctx.lineTo(p.x - 8, 22);
            ctx.lineTo(p.x + 8, 22);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#000000";
            ctx.font = "bold 10px Arial";
            ctx.textAlign = "center";
            ctx.fillText("!", p.x, 19);
            ctx.restore();
          }

          // Đuôi khí quyển 2 lớp bốc cháy phía sau thiên thạch
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);

          const tailGrad = ctx.createLinearGradient(-35, 0, 0, 0);
          tailGrad.addColorStop(0, "rgba(126, 34, 206, 0)");
          tailGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.45)");
          tailGrad.addColorStop(1, "rgba(232, 121, 249, 0.8)");
          ctx.fillStyle = tailGrad;
          ctx.beginPath();
          ctx.moveTo(-35, 0);
          ctx.lineTo(0, -p.radius * 0.9);
          ctx.lineTo(0, p.radius * 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Thân Thiên Thạch xoay tròn
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = "#581c87";
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            const r = p.radius * (0.8 + Math.sin(i * 2.3) * 0.2);
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

        } else if (p.kind === "bubbleBomb") {
          // Bóng nước lớn: khi burstTimer < 20 phồng lên 1.25x và nhấp nháy viền đỏ-trắng
          ctx.save();
          const isAboutToBurst = p.burstTimer < 20;
          const drawR = p.radius * (isAboutToBurst ? 1.25 : 1.0);
          ctx.fillStyle = "rgba(45, 212, 191, 0.72)";
          ctx.strokeStyle = isAboutToBurst ? ((Math.floor(worldTime * 0.4) % 2 === 0) ? "#ef4444" : "#ffffff") : "#2dd4bf";
          ctx.lineWidth = isAboutToBurst ? 2.8 : 2.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, drawR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Highlight trắng phản chiếu góc trên trái
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.beginPath();
          ctx.arc(p.x - drawR * 0.35, p.y - drawR * 0.35, drawR * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "waterDart") {
          // Tia nước nhỏ tỏa 4 hướng
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.fillStyle = "#2dd4bf";
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(-8, -4);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-8, 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(2, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "linkedOrb") {
          // Cầu Lôi Liên Hoàn: 2 cầu điện nối dây sét
          ctx.save();
          // Cầu trên (p.x, p.y1)
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y1, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y1, p.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();

          // Cầu dưới (p.x, p.y2)
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y2, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y2, p.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();

          // 2 sợi hồ quang xanh #38bdf8 và trắng #ffffff đan xoắn
          const steps = 14;
          const dy = (p.y2 - p.y1) / steps;
          // Sợi 1: Cyan #38bdf8
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y1);
          for (let s = 1; s <= steps; s++) {
            const sy = p.y1 + s * dy;
            const wave = Math.sin(worldTime * 0.35 + s * 0.6) * 7;
            ctx.lineTo(p.x + wave, sy);
          }
          ctx.stroke();

          // Sợi 2: Trắng #ffffff (ngược pha)
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y1);
          for (let s = 1; s <= steps; s++) {
            const sy = p.y1 + s * dy;
            const wave = -Math.sin(worldTime * 0.35 + s * 0.6) * 7;
            ctx.lineTo(p.x + wave, sy);
          }
          ctx.stroke();
          ctx.restore();

        } else if (p.kind === "iceShardDelay" || p.kind === "iceShard") {
          // Mưa Gai Băng (vòng ma pháp bông tuyết 6 cạnh xoay chậm khi delayTimer > 0)
          if (p.delayTimer > 0) {
            ctx.save();
            ctx.translate(p.x, p.y);
            const sfRot = worldTime * 0.05;
            ctx.rotate(sfRot);
            ctx.strokeStyle = "#7dd3fc";
            ctx.lineWidth = 1.4;
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(-11 * Math.cos(ang), -11 * Math.sin(ang));
              ctx.lineTo(11 * Math.cos(ang), 11 * Math.sin(ang));
              ctx.stroke();
            }
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.ang || Math.PI);
          ctx.fillStyle = "#7dd3fc";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-10, -5);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-10, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "iceRing") {
          // Mảnh băng tỏa hình quạt
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.fillStyle = "#e0f2fe";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(0, -6);
          ctx.lineTo(-8, 0);
          ctx.lineTo(0, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

        } else if (p.kind === "chronoBolt") {
          // Kim Quét 360°
          const ang = Math.atan2(p.vy, p.vx);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.fillStyle = "#f59e0b";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-10, -3.5);
          ctx.lineTo(-6, 0);
          ctx.lineTo(-10, 3.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

        } else if (p.kind === "timeStopOrb") {
          // Đảo Nhịp Đạn
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.fillStyle = "#38bdf8";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Vòng timeRing xoay quanh và tia ngắm nét đứt vàng 120px khi đang pause
          if (p.pauseTimer > 0) {
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, p.radius + 6, 0, Math.PI * 2);
            ctx.stroke();

            // Tia ngắm nét đứt vàng mảnh dài 120px chỉ hướng sắp lao tới
            ctx.save();
            ctx.rotate(p.lockAngle || 0);
            ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(p.radius + 8, 0);
            ctx.lineTo(120, 0);
            ctx.stroke();

            // Mũi ngắm chỉ hướng chim
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.moveTo(p.radius + 12, 0);
            ctx.lineTo(p.radius + 4, -4);
            ctx.lineTo(p.radius + 4, 4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();

        } else if (p.kind === "solarClaw") {
          // Nhật Thực Hỏa Trảo: 3 vệt móng vuốt lửa cong song song hình lưỡi liềm
          ctx.save();
          ctx.translate(p.x, p.y);
          const clawAng = Math.atan2(p.vy || 0, p.vx || -1);
          ctx.rotate(clawAng + Math.PI);

          for (const offset of [-16, 0, 16]) {
            // Vỏ ngoài đỏ sẫm #dc2626
            ctx.strokeStyle = "#dc2626";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(offset * 0.4, 0, 32 + offset * 0.2, -0.65, 0.65);
            ctx.stroke();

            // Thân cam #f97316
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(offset * 0.4, 0, 32 + offset * 0.2, -0.6, 0.6);
            ctx.stroke();

            // Lõi vàng sáng #fef08a nhọn 2 đầu
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(offset * 0.4, 0, 32 + offset * 0.2, -0.45, 0.45);
            ctx.stroke();
          }
          ctx.restore();
        } else if (p.kind === "solarSpiral") {
          // Cầu lửa mặt trời xoắn ốc có đuôi lửa thuôn dài 26px định hướng theo vận tốc
          ctx.save();
          const spAng = Math.atan2(p.vy || 0, p.vx || -1);
          const tailGrad = ctx.createLinearGradient(
            p.x - Math.cos(spAng) * 26, p.y - Math.sin(spAng) * 26,
            p.x, p.y
          );
          tailGrad.addColorStop(0, "rgba(220, 38, 38, 0)");
          tailGrad.addColorStop(0.5, "rgba(249, 115, 22, 0.6)");
          tailGrad.addColorStop(1, "#fde047");
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(p.x - Math.cos(spAng) * 26, p.y - Math.sin(spAng) * 26);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.translate(p.x, p.y);
          ctx.fillStyle = "#f97316";
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    function drawShockGems() {
      for (const gem of shockGems) {
        ctx.save();
        ctx.translate(gem.x, gem.y);
        ctx.rotate(gem.rot);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gem.radius + 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(0, -gem.radius);
        ctx.lineTo(gem.radius * 0.75, 0);
        ctx.lineTo(0, gem.radius);
        ctx.lineTo(-gem.radius * 0.75, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(0, -gem.radius * 0.5);
        ctx.lineTo(gem.radius * 0.38, 0);
        ctx.lineTo(0, gem.radius * 0.5);
        ctx.lineTo(-gem.radius * 0.38, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawPlayerProjectiles() {
      // PASS 1: World-space motion trails (tapered ribbons behind every projectile)
      for (const p of playerProjectiles) {
        if (!p.trail || p.trail.length < 1) continue;
        const pts = [...p.trail, { x: p.x, y: p.y }];
        const total = pts.length;
        if (total < 2) continue;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 0; i < total - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const t = (i + 1) / total;

          // Layer 0: Dark ink contrast backing so bullets pop on light & dark maps
          ctx.strokeStyle = "#09090b";
          ctx.globalAlpha = 0.42 * t;
          ctx.lineWidth = (p.isHeavy ? p.size * 1.15 : p.size * 0.92) * t;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();

          // Layer 1: Outer color trail
          ctx.strokeStyle = p.color1 || "#ffd700";
          ctx.globalAlpha = 0.58 * t;
          ctx.lineWidth = (p.isHeavy ? p.size * 0.95 : p.size * 0.75) * t;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();

          // Layer 2: Inner white core trail
          ctx.strokeStyle = "#ffffff";
          ctx.globalAlpha = 0.78 * t;
          ctx.lineWidth = Math.max(1, (p.isHeavy ? p.size * 0.38 : p.size * 0.28) * t);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // PASS 2: Projectile bodies
      for (const p of playerProjectiles) {
        ctx.save();
        ctx.translate(p.x, p.y);

        const isH = p.isHeavy;
        const style = (p.style || "").toLowerCase();
        const size = p.size || 12;
        const c1 = p.color1 || "#ffd700";
        const c2 = p.color2 || "#ffffff";
        const age = p.age || 0;

        if (style.includes("ioncannon")) {
          drawGlowSprite("#38bdf8", 0, 0, size * (isH ? 2.4 : 1.9), 0.62);
          ctx.globalCompositeOperation = "lighter";
          if (isH) {
            const mGrad = ctx.createLinearGradient(-size * 1.8, 0, size * 1.5, 0);
            mGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
            mGrad.addColorStop(0.5, "#38bdf8");
            mGrad.addColorStop(1, "#f59e0b");
            ctx.fillStyle = mGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.6, size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#f59e0b";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(size * 0.3, -size * 0.95);
            ctx.quadraticCurveTo(size * 1.35, 0, size * 0.3, size * 0.95);
            ctx.lineTo(size * 0.55, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
            ctx.fill();
          } else {
            for (const oy of [-size * 0.38, size * 0.38]) {
              const bGrad = ctx.createLinearGradient(-size * 1.2, oy, size * 1.1, oy);
              bGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
              bGrad.addColorStop(0.6, "#38bdf8");
              bGrad.addColorStop(1, "#ffffff");
              ctx.fillStyle = bGrad;
              ctx.beginPath();
              ctx.ellipse(0, oy, size * 1.15, size * 0.22, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 0.22, size * 0.65, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (style.includes("fusioncannon")) {
          drawGlowSprite("#a855f7", 0, 0, size * (isH ? 2.5 : 2.1), 0.65);
          ctx.globalCompositeOperation = "lighter";
          if (isH) {
            ctx.fillStyle = "#9333ea";
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(size * 1.4, 0);
            ctx.quadraticCurveTo(size * 0.2, -size * 1.25, -size * 0.95, -size * 0.95);
            ctx.quadraticCurveTo(-size * 0.1, 0, -size * 0.95, size * 0.95);
            ctx.quadraticCurveTo(size * 0.2, size * 1.25, size * 1.4, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rotate(age * 0.24);
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 2.0;
            for (let s = 0; s < 6; s++) {
              const ang = (s * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ang) * (size * 0.3), Math.sin(ang) * (size * 0.3));
              ctx.lineTo(Math.cos(ang) * (size * 1.15), Math.sin(ang) * (size * 1.15));
              ctx.stroke();
            }
            const orbGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 0.85);
            orbGrad.addColorStop(0, "#ffffff");
            orbGrad.addColorStop(0.42, "#ef4444");
            orbGrad.addColorStop(0.8, "#9333ea");
            orbGrad.addColorStop(1, "rgba(88, 28, 135, 0)");
            ctx.fillStyle = orbGrad;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.88, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("foxfire")) {
          const isCrim = style.includes("crimson");
          drawGlowSprite(c1, 0, 0, size * (isH ? 2.5 : 2.1), 0.62);
          ctx.globalCompositeOperation = "lighter";
          if (isH) {
            ctx.strokeStyle = c2;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, size * 1.05, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.rotate(age * (isCrim ? -0.18 : 0.16));
          const flamePts = isH ? 5 : 3;
          for (let f = 0; f < flamePts; f++) {
            const ang = (f * Math.PI * 2) / flamePts;
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = f % 2 === 0 ? c1 : c2;
            ctx.beginPath();
            ctx.moveTo(size * (isH ? 1.08 : 0.9), 0);
            ctx.quadraticCurveTo(size * 0.2, -size * 0.52, -size * 0.4, 0);
            ctx.quadraticCurveTo(size * 0.2, size * 0.52, size * (isH ? 1.08 : 0.9), 0);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("angellance")) {
          drawGlowSprite("#fde047", 0, 0, size * (isH ? 2.4 : 2.0), 0.58);
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = isH ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(size * 1.5, 0);
          ctx.lineTo(-size * 0.75, -size * (isH ? 0.55 : 0.35));
          ctx.lineTo(-size * 0.45, 0);
          ctx.lineTo(-size * 0.75, size * (isH ? 0.55 : 0.35));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (isH) {
            ctx.beginPath();
            ctx.moveTo(-size * 0.2, -size * 0.3);
            ctx.quadraticCurveTo(-size * 0.9, -size * 1.1, -size * 1.25, -size * 0.45);
            ctx.moveTo(-size * 0.2, size * 0.3);
            ctx.quadraticCurveTo(-size * 0.9, size * 1.1, -size * 1.25, size * 0.45);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.ellipse(-size * 0.2, 0, size * 0.22, size * (isH ? 0.85 : 0.55), 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (style.includes("demoncrescent")) {
          drawGlowSprite("#dc2626", 0, 0, size * (isH ? 2.5 : 2.2), 0.65);
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = "#dc2626";
          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = isH ? 2.6 : 1.8;
          ctx.beginPath();
          ctx.moveTo(size * 1.2, 0);
          ctx.quadraticCurveTo(size * 0.1, -size * 1.15, -size * 0.85, -size * 0.9);
          ctx.quadraticCurveTo(0, 0, -size * 0.85, size * 0.9);
          ctx.quadraticCurveTo(size * 0.1, size * 1.15, size * 1.2, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (isH) {
            ctx.strokeStyle = "#fef08a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-size * 0.2, 0, size * 0.95, -0.9, 0.9);
            ctx.stroke();
          }
        } else if (style.includes("jadedragonorb") || style.includes("obsidiandragonfang")) {
          const isObs = style.includes("obsidiandragonfang");
          drawGlowSprite(c1, 0, 0, size * (isH ? 2.5 : 2.2), 0.62);
          ctx.globalCompositeOperation = "lighter";
          if (isObs) {
            ctx.fillStyle = "#a855f7";
            ctx.strokeStyle = "#f43f5e";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(size * 1.4, -size * 0.15);
            ctx.lineTo(-size * 0.65, -size * (isH ? 0.82 : 0.45));
            ctx.lineTo(-size * 0.2, 0);
            ctx.lineTo(-size * 0.65, size * (isH ? 0.82 : 0.45));
            ctx.lineTo(size * 1.4, size * 0.15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.rotate(age * 0.15);
            ctx.fillStyle = "#10b981";
            ctx.beginPath();
            ctx.arc(0, 0, size * (isH ? 0.9 : 0.75), 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, size * (isH ? 0.65 : 0.55), 0, Math.PI * 1.35);
            ctx.stroke();
            if (isH) {
              ctx.beginPath();
              ctx.arc(0, 0, size * 1.1, Math.PI, Math.PI * 1.75);
              ctx.stroke();
            }
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.25, -size * 0.15, size * 0.22, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("rasenshuriken")) {
          drawGlowSprite("#38bdf8", 0, 0, size * (isH ? 2.5 : 2.2), 0.62);
          ctx.globalCompositeOperation = "lighter";
          ctx.rotate(age * 0.36);
          ctx.fillStyle = "#e0f2fe";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.8;
          for (let b = 0; b < 4; b++) {
            ctx.save();
            ctx.rotate((b * Math.PI) / 2);
            ctx.beginPath();
            ctx.moveTo(0, -size * 0.15);
            ctx.lineTo(size * (isH ? 1.3 : 1.0), -size * 0.36);
            ctx.lineTo(size * (isH ? 1.15 : 0.88), size * 0.14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, size * (isH ? 0.42 : 0.32), 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("onibloodslash")) {
          drawGlowSprite("#ef4444", 0, 0, size * (isH ? 2.5 : 2.2), 0.64);
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = isH ? 4.4 : 3.0;
          ctx.beginPath();
          ctx.moveTo(-size * 0.85, -size * 0.85);
          ctx.lineTo(size * 1.05, size * 0.85);
          if (isH) {
            ctx.moveTo(-size * 0.85, size * 0.85);
            ctx.lineTo(size * 1.05, -size * 0.85);
          }
          ctx.stroke();
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (style.includes("horussolareye") || style.includes("anubissoulfang")) {
          const isAnubis = style.includes("anubissoulfang");
          drawGlowSprite(c1, 0, 0, size * (isH ? 2.5 : 2.2), 0.62);
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = c1;
          ctx.strokeStyle = c2;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(size * 1.3, 0);
          ctx.lineTo(-size * 0.65, -size * (isH ? 0.92 : 0.6));
          ctx.lineTo(-size * 0.3, 0);
          ctx.lineTo(-size * 0.65, size * (isH ? 0.92 : 0.6));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isAnubis ? "#2dd4bf" : "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.1, 0, size * 0.28, 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("solarphoenix")) {
          if (isH) {
            // Dive phantom phoenix (span 54px, 3 silk ribbons, white bow shock)
            const span = size * 2.1;
            // Layer 1: Fire halo
            ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
            ctx.beginPath();
            ctx.moveTo(size * 1.3, 0);
            ctx.lineTo(-size * 0.7, -span * 0.55);
            ctx.lineTo(-size * 0.3, 0);
            ctx.lineTo(-size * 0.7, span * 0.55);
            ctx.closePath();
            ctx.fill();

            // Layer 2: Main body & wings
            ctx.fillStyle = "#ea580c";
            ctx.beginPath();
            ctx.moveTo(size * 1.2, 0);
            ctx.lineTo(-size * 0.6, -span * 0.48);
            ctx.lineTo(-size * 0.2, -span * 0.15);
            ctx.lineTo(-size * 0.8, 0);
            ctx.lineTo(-size * 0.2, span * 0.15);
            ctx.lineTo(-size * 0.6, span * 0.48);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#f59e0b";
            ctx.beginPath();
            ctx.moveTo(size * 0.9, 0);
            ctx.lineTo(-size * 0.4, -span * 0.35);
            ctx.lineTo(-size * 0.1, 0);
            ctx.lineTo(-size * 0.4, span * 0.35);
            ctx.closePath();
            ctx.fill();

            // Layer 3: Radiant core & head
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.arc(size * 0.5, 0, size * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.6, 0, size * 0.16, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(size * 0.7, -size * 0.1, 2, 0, Math.PI * 2);
            ctx.fill();

            // Bow shock wave at beak
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(size * 0.9, 0, size * 0.65, -Math.PI * 0.38, Math.PI * 0.38);
            ctx.stroke();

            // 3 streaming silk flame tails
            ctx.lineWidth = 2.2;
            const wTime = worldTime + age;
            for (let k = -1; k <= 1; k++) {
              const tailSine = Math.sin(wTime * 0.28 + k * 1.4) * (size * 0.35);
              ctx.strokeStyle = k === 0 ? "#fde047" : "#f97316";
              ctx.beginPath();
              ctx.moveTo(-size * 0.6, k * size * 0.25);
              ctx.quadraticCurveTo(-size * 1.3, k * size * 0.45 + tailSine, -size * 2.2, k * size * 0.6 + tailSine * 1.4);
              ctx.stroke();
            }
          } else {
            // Solar Feather
            ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.35, size * 0.65, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.moveTo(size * 1.1, 0);
            ctx.quadraticCurveTo(0, -size * 0.55, -size * 0.8, -size * 0.25);
            ctx.lineTo(-size * 0.5, 0);
            ctx.lineTo(-size * 0.8, size * 0.25);
            ctx.quadraticCurveTo(0, size * 0.55, size * 1.1, 0);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-size * 0.9, 0);
            ctx.lineTo(size * 1.15, 0);
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.25, 0, size * 0.22, 0, Math.PI * 2);
            ctx.fill();

            const flk = Math.sin((worldTime + age) * 0.4) * (size * 0.2);
            ctx.fillStyle = "#ea580c";
            ctx.beginPath();
            ctx.moveTo(-size * 0.7, -size * 0.15);
            ctx.lineTo(-size * 1.3, flk);
            ctx.lineTo(-size * 0.7, size * 0.15);
            ctx.closePath();
            ctx.fill();
          }
        } else if (style.includes("azurephoenix")) {
          if (isH) {
            // Ice Phoenix Phantom + 4 orbiting ice shards
            const span = size * 2.1;
            ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
            ctx.beginPath();
            ctx.moveTo(size * 1.3, 0);
            ctx.lineTo(-size * 0.7, -span * 0.55);
            ctx.lineTo(-size * 0.3, 0);
            ctx.lineTo(-size * 0.7, span * 0.55);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#0284c7";
            ctx.beginPath();
            ctx.moveTo(size * 1.2, 0);
            ctx.lineTo(-size * 0.6, -span * 0.48);
            ctx.lineTo(-size * 0.2, -span * 0.15);
            ctx.lineTo(-size * 0.8, 0);
            ctx.lineTo(-size * 0.2, span * 0.15);
            ctx.lineTo(-size * 0.6, span * 0.48);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.moveTo(size * 0.9, 0);
            ctx.lineTo(-size * 0.4, -span * 0.35);
            ctx.lineTo(-size * 0.1, 0);
            ctx.lineTo(-size * 0.4, span * 0.35);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath();
            ctx.arc(size * 0.5, 0, size * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.6, 0, size * 0.16, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(size * 0.9, 0, size * 0.65, -Math.PI * 0.38, Math.PI * 0.38);
            ctx.stroke();

            const orbitR = size * 1.25;
            for (let k = 0; k < 4; k++) {
              const ang = (worldTime + age) * 0.1 + (k * Math.PI) / 2;
              const sx = Math.cos(ang) * orbitR;
              const sy = Math.sin(ang) * (orbitR * 0.65);
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang + Math.PI / 4);
              ctx.fillStyle = "#7dd3fc";
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(5, 0);
              ctx.lineTo(0, -3);
              ctx.lineTo(-5, 0);
              ctx.lineTo(0, 3);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          } else {
            // Crystal ice feather
            ctx.fillStyle = "rgba(56, 189, 248, 0.32)";
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.35, size * 0.65, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.moveTo(size * 1.15, 0);
            ctx.lineTo(0, -size * 0.5);
            ctx.lineTo(-size * 0.8, -size * 0.25);
            ctx.lineTo(-size * 0.5, 0);
            ctx.lineTo(-size * 0.8, size * 0.25);
            ctx.lineTo(0, size * 0.5);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-size * 0.9, 0);
            ctx.lineTo(size * 1.2, 0);
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.25, 0, size * 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("spiderweb")) {
          if (isH) {
            // Web Net (radius 28px, corner dew drops)
            const netR = size * 1.35;
            ctx.save();
            ctx.rotate((p.rot || 0) * 0.35);

            ctx.fillStyle = "rgba(241, 245, 249, 0.18)";
            ctx.beginPath();
            ctx.arc(0, 0, netR + 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#f8fafc";
            ctx.lineWidth = 1.6;
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * netR, Math.sin(a) * netR);
              ctx.stroke();
            }

            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 1.3;
            for (const rFrac of [0.38, 0.72, 1.0]) {
              ctx.beginPath();
              for (let i = 0; i <= 8; i++) {
                const a = (i * Math.PI * 2) / 8;
                const wx = Math.cos(a) * netR * rFrac;
                const wy = Math.sin(a) * netR * rFrac;
                if (i === 0) ctx.moveTo(wx, wy);
                else ctx.lineTo(wx, wy);
              }
              ctx.stroke();
            }

            ctx.fillStyle = "#ffffff";
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8;
              ctx.beginPath();
              ctx.arc(Math.cos(a) * netR, Math.sin(a) * netR, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "rgba(226, 232, 240, 0.75)";
            ctx.lineWidth = 1.2;
            for (const offY of [-8, -3, 3, 8]) {
              ctx.beginPath();
              ctx.moveTo(-netR * 0.7, offY);
              ctx.lineTo(-netR * 1.8, offY * 1.6);
              ctx.stroke();
            }
            ctx.restore();
          } else {
            // Compressed silk core + trailing silk string
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-size * 0.9, 0);
            ctx.lineTo(size * 0.9, 0);
            ctx.moveTo(0, -size * 0.9);
            ctx.lineTo(0, size * 0.9);
            ctx.moveTo(-size * 0.6, -size * 0.6);
            ctx.lineTo(size * 0.6, size * 0.6);
            ctx.moveTo(-size * 0.6, size * 0.6);
            ctx.lineTo(size * 0.6, -size * 0.6);
            ctx.stroke();

            const vib = Math.sin((worldTime + age) * 0.6) * 2;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-size * 0.6, 0);
            ctx.quadraticCurveTo(-size * 1.5, vib, -size * 2.5, 0);
            ctx.stroke();
          }
        } else if (style.includes("venomtendril")) {
          if (isH) {
            // Symbiote beast jaws with sharp triangular white teeth + 3 whipping tendrils
            ctx.fillStyle = "#09090b";
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 2.5;

            ctx.beginPath();
            ctx.moveTo(size * 1.3, -size * 0.1);
            ctx.quadraticCurveTo(0, -size * 0.9, -size * 0.8, -size * 0.2);
            ctx.lineTo(-size * 0.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(size * 1.3, size * 0.1);
            ctx.quadraticCurveTo(0, size * 0.9, -size * 0.8, size * 0.2);
            ctx.lineTo(-size * 0.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            for (let t = 0; t < 4; t++) {
              const tx = size * 0.1 + t * size * 0.28;
              ctx.beginPath();
              ctx.moveTo(tx - 3, -size * 0.35 + t * 1.2);
              ctx.lineTo(tx, -2);
              ctx.lineTo(tx + 3, -size * 0.35 + t * 1.2);
              ctx.closePath();
              ctx.fill();

              ctx.beginPath();
              ctx.moveTo(tx - 3, size * 0.35 - t * 1.2);
              ctx.lineTo(tx, 2);
              ctx.lineTo(tx + 3, size * 0.35 - t * 1.2);
              ctx.closePath();
              ctx.fill();
            }

            ctx.fillStyle = "#ec4899";
            ctx.beginPath();
            ctx.ellipse(-size * 0.2, -size * 0.45, 4, 2, -0.3, 0, Math.PI * 2);
            ctx.fill();

            const wTime = worldTime + age;
            ctx.strokeStyle = "#9333ea";
            ctx.lineWidth = 2.0;
            for (let k = -1; k <= 1; k++) {
              const tw = Math.sin(wTime * 0.3 + k * 1.8) * (size * 0.4);
              ctx.beginPath();
              ctx.moveTo(-size * 0.7, k * size * 0.2);
              ctx.quadraticCurveTo(-size * 1.4, k * size * 0.5 + tw, -size * 2.3, k * size * 0.3 - tw);
              ctx.stroke();
            }
          } else {
            // Black fluid spear with writhing purple tendril
            ctx.fillStyle = "#09090b";
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(size * 1.3, 0);
            ctx.quadraticCurveTo(0, -size * 0.4, -size * 0.8, -size * 0.15);
            ctx.lineTo(-size * 0.8, size * 0.15);
            ctx.quadraticCurveTo(0, size * 0.4, size * 1.3, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            const tw = Math.sin((worldTime + age) * 0.35) * (size * 0.35);
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-size * 0.7, -tw);
            ctx.quadraticCurveTo(0, tw, size * 1.1, 0);
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.6, 0, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("divinesword")) {
          // Platinum sword with golden crossguard and hilt
          const bladeL = isH ? size * 1.8 : size * 1.3;
          const bladeW = isH ? size * 0.42 : size * 0.32;

          ctx.fillStyle = "#f8fafc";
          ctx.beginPath();
          ctx.moveTo(bladeL, 0);
          ctx.lineTo(-size * 0.4, -bladeW);
          ctx.lineTo(-size * 0.4, bladeW);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "#eab308";
          ctx.lineWidth = isH ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(-size * 0.3, 0);
          ctx.lineTo(bladeL * 0.85, 0);
          ctx.stroke();

          if (isH) {
            ctx.fillStyle = "#fde047";
            for (let r = 0; r < 3; r++) {
              ctx.fillRect(size * 0.1 + r * size * 0.35, -1.2, size * 0.18, 2.4);
            }
          }

          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#eab308";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-size * 0.35, -bladeW * 2.0);
          ctx.lineTo(-size * 0.2, 0);
          ctx.lineTo(-size * 0.35, bladeW * 2.0);
          ctx.lineTo(-size * 0.5, bladeW * 1.6);
          ctx.lineTo(-size * 0.42, 0);
          ctx.lineTo(-size * 0.5, -bladeW * 1.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(-size * 0.75, -2, size * 0.35, 4);
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(-size * 0.82, 0, isH ? 3.5 : 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(bladeL * 0.95, 0);
          ctx.lineTo(bladeL * 0.2, -bladeW * 0.6);
          ctx.stroke();
        } else if (style.includes("abyssalblade")) {
          // Serrated blood-red crescent slash
          ctx.save();
          ctx.rotate(p.rot || 0);

          const r = isH ? size * 1.3 : size * 0.95;
          ctx.fillStyle = "rgba(220, 38, 38, 0.35)";
          ctx.beginPath();
          ctx.arc(0, 0, r + 4, -Math.PI * 0.58, Math.PI * 0.58);
          ctx.quadraticCurveTo(-r * 0.3, 0, Math.cos(-Math.PI * 0.58) * (r + 4), Math.sin(-Math.PI * 0.58) * (r + 4));
          ctx.fill();

          ctx.fillStyle = "#dc2626";
          ctx.strokeStyle = "#7c3aed";
          ctx.lineWidth = isH ? 2.5 : 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, r, -Math.PI * 0.55, Math.PI * 0.55);
          ctx.quadraticCurveTo(-r * 0.25, 0, Math.cos(-Math.PI * 0.55) * r, Math.sin(-Math.PI * 0.55) * r);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#7f1d1d";
          for (let s = -2; s <= 2; s++) {
            const sang = (s * Math.PI) / 6;
            ctx.beginPath();
            ctx.moveTo(Math.cos(sang) * r * 0.7, Math.sin(sang) * r * 0.7);
            ctx.lineTo(Math.cos(sang) * r * 0.4, Math.sin(sang) * r * 0.4);
            ctx.lineTo(Math.cos(sang + 0.15) * r * 0.65, Math.sin(sang + 0.15) * r * 0.65);
            ctx.closePath();
            ctx.fill();
          }

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, r, -Math.PI * 0.48, Math.PI * 0.48);
          ctx.stroke();

          if (isH) {
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-r * 0.2, -r * 0.5);
            ctx.lineTo(0, 0);
            ctx.lineTo(-r * 0.2, r * 0.5);
            ctx.stroke();
          }
          ctx.restore();
        } else if (style.includes("chronosclock")) {
          // Antique clock-hand arrow + rotating gear (Heavy: Astral Clock)
          ctx.save();
          if (isH) {
            const clockR = size * 1.1;
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, clockR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = "rgba(3, 105, 161, 0.45)";
            ctx.beginPath();
            ctx.arc(0, 0, clockR - 1, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fde047";
            for (let h = 0; h < 12; h++) {
              const ha = (h * Math.PI * 2) / 12;
              const hx = Math.cos(ha) * (clockR - 4);
              const hy = Math.sin(ha) * (clockR - 4);
              ctx.beginPath();
              ctx.arc(hx, hy, h % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
              ctx.fill();
            }

            const minA = (worldTime + age) * 0.22;
            const hrA = (worldTime + age) * 0.08;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(minA) * (clockR * 0.72), Math.sin(minA) * (clockR * 0.72));
            ctx.stroke();

            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(hrA) * (clockR * 0.48), Math.sin(hrA) * (clockR * 0.48));
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rotate(p.rot || 0);
            const gearR = size * 0.75;
            ctx.fillStyle = "#d97706";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let g = 0; g < 6; g++) {
              const ga = (g * Math.PI * 2) / 6;
              const g1 = ga - 0.25;
              const g2 = ga + 0.25;
              const outR = gearR + 3;
              if (g === 0) ctx.moveTo(Math.cos(g1) * gearR, Math.sin(g1) * gearR);
              else ctx.lineTo(Math.cos(g1) * gearR, Math.sin(g1) * gearR);
              ctx.lineTo(Math.cos(g1) * outR, Math.sin(g1) * outR);
              ctx.lineTo(Math.cos(g2) * outR, Math.sin(g2) * outR);
              ctx.lineTo(Math.cos(g2) * gearR, Math.sin(g2) * gearR);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#38bdf8";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(size * 1.3, 0);
            ctx.lineTo(size * 0.4, -size * 0.4);
            ctx.lineTo(size * 0.5, 0);
            ctx.lineTo(size * 0.4, size * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (style.includes("trident")) {
          // Đinh Ba Thủy Triều vàng-lam 3 mũi
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-size * 1.2, 0);
          ctx.lineTo(size * 0.5, 0);
          ctx.stroke();

          ctx.fillStyle = "#fbbf24";
          ctx.strokeStyle = "#b45309";
          ctx.lineWidth = 1.2;
          // Mũi giữa
          ctx.beginPath();
          ctx.moveTo(size * 0.4, -3);
          ctx.lineTo(size * 1.3, 0);
          ctx.lineTo(size * 0.4, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // 2 mũi bên uốn cong
          for (const sy of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(size * 0.1, sy * 2);
            ctx.quadraticCurveTo(size * 0.6, sy * (size * 0.65), size * 1.05, sy * (size * 0.55));
            ctx.lineTo(size * 0.7, sy * (size * 0.35));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          if (isH) {
            // Vòng sóng nước cuộn quanh mũi
            ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(size * 0.4, 0, size * 0.45, size * 0.85, (p.rot || 0) * 2, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (style.includes("frostlance")) {
          // Thương Băng Vĩnh Cửu đa giác pha lê trắng-lam
          const flSize = isH ? size * 1.3 : size;
          ctx.fillStyle = "#f0f9ff";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(flSize * 1.4, 0);
          ctx.lineTo(flSize * 0.3, -flSize * 0.4);
          ctx.lineTo(-flSize * 1.0, -flSize * 0.15);
          ctx.lineTo(-flSize * 1.0, flSize * 0.15);
          ctx.lineTo(flSize * 0.3, flSize * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Sống thương tinh thể sắc nét
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-flSize * 0.8, 0);
          ctx.lineTo(flSize * 1.3, 0);
          ctx.stroke();
        } else if (style.includes("sakuraslash")) {
          // Trảm Đao Anh Đào / Nhát Chém Chữ Thập
          ctx.rotate(p.rot || 0);
          if (isH) {
            // Chém chữ thập (Cross Slash)
            for (const ang of [-0.42, 0.42]) {
              ctx.save();
              ctx.rotate(ang);
              ctx.fillStyle = "rgba(244, 114, 182, 0.85)";
              ctx.strokeStyle = "#dc2626";
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(-size * 1.2, -size * 0.2);
              ctx.quadraticCurveTo(0, size * 0.6, size * 1.3, -size * 0.2);
              ctx.quadraticCurveTo(0, 0, -size * 1.2, -size * 0.2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
            // 4 cánh hoa bay quanh
            for (let i = 0; i < 4; i++) {
              const pa = (i / 4) * Math.PI * 2 + (p.age || 0) * 0.1;
              ctx.fillStyle = "#f472b6";
              ctx.beginPath();
              ctx.arc(Math.cos(pa) * (size * 0.9), Math.sin(pa) * (size * 0.9), 3, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // Vệt chém vòng cung đơn
            ctx.fillStyle = "rgba(244, 114, 182, 0.85)";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-size * 1.1, -size * 0.2);
            ctx.quadraticCurveTo(0, size * 0.65, size * 1.2, -size * 0.2);
            ctx.quadraticCurveTo(0, 0, -size * 1.1, -size * 0.2);
            ctx.fill();
            ctx.stroke();
          }
        } else if (style.includes("solarankh")) {
          // Tia Nhật Quang / Cầu Thái Dương Ankh
          if (isH) {
            // Cầu Thái Dương Ankh tỏa 6 tia sáng
            ctx.fillStyle = "#fde047";
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // 6 tia sáng tỏa tròn
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * Math.PI * 2 + (p.rot || 0);
              ctx.beginPath();
              ctx.moveTo(Math.cos(a) * (size * 0.75), Math.sin(a) * (size * 0.75));
              ctx.lineTo(Math.cos(a) * (size * 1.35), Math.sin(a) * (size * 1.35));
              ctx.stroke();
            }
            // Biểu tượng Ankh ở tâm
            ctx.strokeStyle = "#b45309";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, -size * 0.2, size * 0.2, 0, Math.PI * 2);
            ctx.moveTo(0, 0);
            ctx.lineTo(0, size * 0.35);
            ctx.moveTo(-size * 0.2, size * 0.1);
            ctx.lineTo(size * 0.2, size * 0.1);
            ctx.stroke();
          } else {
            // Mũi giáo vàng Ankh
            ctx.fillStyle = "#fde047";
            ctx.strokeStyle = "#b45309";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(size * 1.2, 0);
            ctx.lineTo(-size * 0.3, -size * 0.35);
            ctx.lineTo(-size * 0.1, 0);
            ctx.lineTo(-size * 0.3, size * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Vòng Ankh ở chuôi
            ctx.beginPath();
            ctx.arc(-size * 0.5, 0, size * 0.25, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (style.includes("petalstorm")) {
          // Cánh Hoa Pha Lê / Bướm Tinh Linh
          if (isH) {
            // Bướm Tinh Linh sải cánh xanh ngọc
            const bFly = Math.sin((p.age || 0) * 0.3) * 0.3;
            ctx.save();
            ctx.fillStyle = "rgba(110, 231, 183, 0.88)";
            ctx.strokeStyle = "#f472b6";
            ctx.lineWidth = 1.4;
            // Cánh trên
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(size * 0.6, -size * (1.2 + bFly), size * 1.1, -size * 0.6);
            ctx.quadraticCurveTo(size * 0.5, -size * 0.1, 0, 0);
            ctx.fill();
            ctx.stroke();
            // Cánh dưới
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(size * 0.6, size * (1.2 + bFly), size * 1.1, size * 0.6);
            ctx.quadraticCurveTo(size * 0.5, size * 0.1, 0, 0);
            ctx.fill();
            ctx.stroke();
            // Thân bướm ngọc
            ctx.fillStyle = "#fbcfe8";
            ctx.beginPath();
            ctx.ellipse(size * 0.3, 0, size * 0.45, size * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            // 4 cánh hoa xoay
            ctx.rotate(p.rot || 0);
            for (let i = 0; i < 4; i++) {
              ctx.save();
              ctx.rotate((i * Math.PI) / 2);
              ctx.fillStyle = i % 2 === 0 ? "#6ee7b7" : "#f472b6";
              ctx.beginPath();
              ctx.ellipse(size * 0.5, 0, size * 0.5, size * 0.22, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        } else if (style.includes("stormfang")) {
          // Nanh Sét Bão Tố / Đầu Rồng Bão Tố
          if (isH) {
            // Đầu Rồng Bão Tố há miệng
            ctx.fillStyle = "#2dd4bf";
            ctx.strokeStyle = "#0f766e";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-size * 0.8, -size * 0.4);
            ctx.lineTo(size * 0.4, -size * 0.6);
            ctx.lineTo(size * 1.3, -size * 0.2); // Hàm trên
            ctx.lineTo(size * 0.5, 0); // Vòm họng
            ctx.lineTo(size * 1.2, size * 0.4); // Hàm dưới
            ctx.lineTo(size * 0.2, size * 0.6);
            ctx.lineTo(-size * 0.8, size * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Mắt rồng sáng
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(size * 0.3, -size * 0.3, 2.5, 0, Math.PI * 2);
            ctx.fill();
            // Sét quấn quanh đầu rồng
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-size * 0.6, -size * 0.7);
            ctx.lineTo(0, -size * 0.3);
            ctx.lineTo(size * 0.6, -size * 0.7);
            ctx.stroke();
          } else {
            // Nanh Sét Bão Tố
            ctx.fillStyle = "#2dd4bf";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(size * 1.2, 0);
            ctx.lineTo(-size * 0.8, -size * 0.35);
            ctx.lineTo(-size * 0.4, 0);
            ctx.lineTo(-size * 0.8, size * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (style.includes("soulscythe")) {
          // Lưỡi Hái Đoạt Hồn / Đại Lưỡi Hái Đôi
          ctx.rotate(p.rot || 0);
          const drawScythe = (scaleY = 1) => {
            ctx.save();
            ctx.scale(1, scaleY);
            ctx.strokeStyle = "#18181b";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(-size * 0.9, size * 0.9);
            ctx.lineTo(size * 0.6, -size * 0.8);
            ctx.stroke();

            ctx.fillStyle = "#38bdf8";
            ctx.strokeStyle = "#7dd3fc";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(size * 0.6, -size * 0.8);
            ctx.bezierCurveTo(size * 1.4, -size * 1.2, size * 1.6, -size * 0.3, size * 1.1, size * 0.2);
            ctx.quadraticCurveTo(size * 1.1, -size * 0.4, size * 0.6, -size * 0.8);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          };

          if (isH) {
            drawScythe(1);
            drawScythe(-1);
          } else {
            drawScythe(1);
          }
        } else if (style.includes("photonbeam")) {
          // Pháo Hạt Photon / Chùm Laser Gundam Đại Bác
          if (isH) {
            // Chùm Laser Gundam dày rộng + 2 vòng nạp
            const pLen = size * 2.2;
            const pH = size * 0.8;
            // Lớp ngoài
            ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
            ctx.fillRect(-pLen * 0.4, -pH * 0.9, pLen, pH * 1.8);
            // Lớp giữa
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(-pLen * 0.35, -pH * 0.55, pLen * 0.95, pH * 1.1);
            // Lõi trắng
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-pLen * 0.3, -pH * 0.25, pLen * 0.9, pH * 0.5);
            // 2 vòng nạp hội tụ
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2.2;
            ctx.strokeRect(-pLen * 0.2, -pH * 1.1, 4, pH * 2.2);
            ctx.strokeRect(pLen * 0.2, -pH * 1.1, 4, pH * 2.2);
          } else {
            // 3 lớp tia photon
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.1, size * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 0.75, size * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(size * 0.1, 0, size * 0.4, size * 0.12, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("qilinorb")) {
          // Ngọc Tứ Linh / Ấn Kỳ Lân Ngũ Sắc
          if (isH) {
            // Ấn Kỳ Lân Ngũ Sắc với 5 nguyên tố
            ctx.fillStyle = "#10b981";
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            const elemCols = ["#fde047", "#38bdf8", "#f472b6", "#10b981", "#fb923c"];
            for (let i = 0; i < 5; i++) {
              const ea = (i / 5) * Math.PI * 2 + (p.rot || 0);
              ctx.fillStyle = elemCols[i];
              ctx.beginPath();
              ctx.arc(Math.cos(ea) * (size * 1.1), Math.sin(ea) * (size * 1.1), 3.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // Ngọc Tứ Linh lục bảo viền vàng
            ctx.fillStyle = "#10b981";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Lõi ngọc
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(size * 0.15, -size * 0.15, size * 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("soundwave")) {
          // Sóng Âm Giao Hưởng / Khóa Sol Hoàng Kim
          if (isH) {
            // Khóa Sol Hoàng Kim tỏa 3 tầng sóng âm
            ctx.fillStyle = "#fde047";
            ctx.font = "bold " + Math.round(size * 1.4) + "px serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("𝄞", 0, 0);

            ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
            ctx.lineWidth = 1.6;
            for (let r = 1; r <= 3; r++) {
              ctx.beginPath();
              ctx.arc(0, 0, size * 0.5 + r * 6, -1.2, 1.2);
              ctx.stroke();
            }
          } else {
            // 2 vòng cung sóng âm vàng-tím
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(-size * 0.2, 0, size * 0.7, -1.0, 1.0);
            ctx.stroke();

            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.arc(size * 0.2, 0, size * 0.9, -1.0, 1.0);
            ctx.stroke();

            ctx.fillStyle = "#fde047";
            ctx.font = "bold 14px serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("♪", -size * 0.4, 0);
          }
        } else if (style.includes("pixel8bit")) {
          if (isH) {
            // Thanh Kiếm Pixel 8-Bit dài 44px có lưỡi bậc thang xanh sáng + chắn tay vuông
            ctx.fillStyle = "#306230";
            ctx.fillRect(-10, -10, 4, 20); // Chắn tay
            ctx.fillStyle = "#0f380f";
            ctx.fillRect(-18, -3, 8, 6); // Chuôi kiếm
            ctx.fillRect(-10, -10, 4, 2);
            ctx.fillRect(-10, 8, 4, 2);
            // Lưỡi kiếm bậc thang
            ctx.fillStyle = "#9bbc0f";
            ctx.fillRect(-6, -6, 26, 12);
            ctx.fillRect(20, -4, 4, 8);
            ctx.fillRect(24, -2, 4, 4);
            ctx.fillStyle = "#8bac0f";
            ctx.fillRect(-4, -4, 22, 8);
            ctx.strokeStyle = "#0f380f";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-6, -6, 26, 12);
          } else {
            // Khối vuông xanh #9bbc0f viền #0f380f (10x10px)
            ctx.fillStyle = "#9bbc0f";
            ctx.fillRect(-5, -5, 10, 10);
            ctx.strokeStyle = "#0f380f";
            ctx.lineWidth = 2;
            ctx.strokeRect(-5, -5, 10, 10);
            ctx.fillStyle = "#8bac0f";
            ctx.fillRect(-2, -2, 4, 4);
          }
        } else if (style.includes("pixel16bit")) {
          if (isH) {
            // Tia Đại Bác Pixel 16-Bit
            ctx.fillStyle = "#dc2626";
            ctx.fillRect(-18, -10, 36, 20);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(-14, -6, 32, 12);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-8, -2, 24, 4);
            ctx.strokeStyle = "#18181b";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-18, -10, 36, 20);
          } else {
            // Cầu lửa vuông 2 lớp đỏ-vàng Arcade
            ctx.fillStyle = "#dc2626";
            ctx.fillRect(-6, -6, 12, 12);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(-3, -3, 6, 6);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-1, -1, 2, 2);
            ctx.strokeStyle = "#18181b";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-6, -6, 12, 12);
          }
        } else if (style.includes("pixelneon")) {
          if (isH) {
            // Sóng Equalizer Neon gồm 5 cột pixel đứng cao thấp xếp tầng
            const cols = [-16, -8, 0, 8, 16];
            const barColors = ["#7e22ce", "#ff2a85", "#00f5d4"];
            for (let c = 0; c < 5; c++) {
              const h = 8 + Math.floor(Math.abs(Math.sin(age * 0.4 + c * 1.1)) * 14);
              ctx.fillStyle = barColors[c % 3];
              ctx.fillRect(cols[c], -h, 5, h * 2);
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(cols[c], -h, 5, 2);
              ctx.fillRect(cols[c], h - 2, 5, 2);
            }
          } else {
            // Đĩa vuông xoay hồng-cyan
            ctx.rotate(age * 0.25);
            ctx.fillStyle = "#ff2a85";
            ctx.fillRect(-6, -6, 12, 12);
            ctx.fillStyle = "#00f5d4";
            ctx.fillRect(-3, -3, 6, 6);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-6, -6, 12, 12);
          }
        } else if (style.includes("pixelglitch")) {
          if (isH) {
            // Chùm Laser Pixel RGB gồm 3 dải chữ nhật pixel (Đỏ-Trắng-Cyan)
            const jx = (Math.random() - 0.5) * 3;
            const jy = (Math.random() - 0.5) * 3;
            ctx.fillStyle = "rgba(255, 0, 85, 0.75)";
            ctx.fillRect(-22 + jx, -8 + jy, 48, 6);
            ctx.fillStyle = "rgba(0, 255, 204, 0.75)";
            ctx.fillRect(-22 - jx, 2 - jy, 48, 6);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-20, -3, 46, 6);
          } else {
            // Khối Voxel tách kênh RGB giật nhẹ
            const jx = Math.floor((Math.random() - 0.5) * 4);
            const jy = Math.floor((Math.random() - 0.5) * 4);
            ctx.fillStyle = "rgba(255, 0, 85, 0.7)";
            ctx.fillRect(-5 + jx, -5 + jy, 10, 10);
            ctx.fillStyle = "rgba(0, 255, 204, 0.7)";
            ctx.fillRect(-5 - jx, -5 - jy, 10, 10);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-4, -4, 8, 8);
            ctx.strokeStyle = "#09090b";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(-4, -4, 8, 8);
          }
        } else if (style.includes("genesisdna")) {
          // Double-helix DNA spiral (Heavy: Genesis Core)
          if (isH) {
            ctx.fillStyle = "rgba(253, 224, 71, 0.4)";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.75, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.rotate((worldTime + age) * 0.08);
            ctx.strokeStyle = "#eab308";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.25, size * 0.45, 0.45, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, size * 1.25, size * 0.45, -0.45, 0, Math.PI * 2);
            ctx.stroke();

            const motes = [
              { color: "#ef4444", aOff: 0 },
              { color: "#38bdf8", aOff: Math.PI * 0.5 },
              { color: "#10b981", aOff: Math.PI },
              { color: "#fde047", aOff: Math.PI * 1.5 }
            ];
            for (const m of motes) {
              const ma = (worldTime + age) * 0.15 + m.aOff;
              const mx = Math.cos(ma) * (size * 1.15);
              const my = Math.sin(ma) * (size * 0.65);
              ctx.fillStyle = m.color;
              ctx.beginPath();
              ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.arc(mx, my, 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else {
            const wTime = (worldTime + age) * 0.28;
            const strandLen = size * 2.2;
            ctx.lineWidth = 1.5;

            for (let step = -4; step <= 4; step++) {
              const sx = (step / 4) * (strandLen * 0.5);
              const sa = wTime + step * 0.65;
              const y1 = Math.sin(sa) * (size * 0.55);
              const y2 = -y1;

              ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
              ctx.beginPath();
              ctx.moveTo(sx, y1);
              ctx.lineTo(sx, y2);
              ctx.stroke();

              ctx.fillStyle = "#fde047";
              ctx.beginPath();
              ctx.arc(sx, y1, 3.2, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "#8b5cf6";
              ctx.beginPath();
              ctx.arc(sx, y2, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (style.includes("shadowdragon")) {
          // Shadow Dragon (Regular: dark flame orb; Heavy: dragon head)
          if (isH) {
            ctx.fillStyle = "#09090b";
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 2.4;

            ctx.beginPath();
            ctx.moveTo(size * 1.4, 0);
            ctx.lineTo(size * 0.6, -size * 0.55);
            ctx.lineTo(-size * 0.4, -size * 0.7);
            ctx.lineTo(-size * 0.2, -size * 0.25);
            ctx.lineTo(-size * 0.8, 0);
            ctx.lineTo(-size * 0.2, size * 0.25);
            ctx.lineTo(-size * 0.4, size * 0.7);
            ctx.lineTo(size * 0.6, size * 0.55);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            for (let t = 0; t < 3; t++) {
              const tx = size * 0.7 + t * size * 0.2;
              ctx.beginPath();
              ctx.moveTo(tx - 2, -size * 0.2);
              ctx.lineTo(tx, 0);
              ctx.lineTo(tx + 2, -size * 0.2);
              ctx.fill();
            }

            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(size * 0.55, -size * 0.22, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(size * 0.58, -size * 0.24, 1.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "rgba(168, 85, 247, 0.35)";
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.95, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#1e1b4b";
            ctx.strokeStyle = "#ec4899";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.68, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#a855f7";
            ctx.beginPath();
            ctx.arc(size * 0.15, 0, size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (style.includes("thundergod")) {
          // Dynamic zigzag lightning bolt (Heavy: 3-layer lightning javelin)
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          const len = isH ? size * 1.8 : size * 1.25;
          const jit = Math.sin((worldTime + age) * 0.8) * 3;

          ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
          ctx.lineWidth = isH ? 8 : 5;
          ctx.beginPath();
          ctx.moveTo(-len, -jit);
          ctx.lineTo(-len * 0.3, len * 0.25 + jit);
          ctx.lineTo(len * 0.2, -len * 0.2 - jit);
          ctx.lineTo(len, 0);
          ctx.stroke();

          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = isH ? 4.5 : 2.8;
          ctx.beginPath();
          ctx.moveTo(-len, -jit);
          ctx.lineTo(-len * 0.3, len * 0.25 + jit);
          ctx.lineTo(len * 0.2, -len * 0.2 - jit);
          ctx.lineTo(len, 0);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = isH ? 2.0 : 1.4;
          ctx.beginPath();
          ctx.moveTo(-len, -jit);
          ctx.lineTo(-len * 0.3, len * 0.25 + jit);
          ctx.lineTo(len * 0.2, -len * 0.2 - jit);
          ctx.lineTo(len, 0);
          ctx.stroke();

          if (isH) {
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-len * 0.2, len * 0.2);
            ctx.lineTo(0, len * 0.5);
            ctx.lineTo(len * 0.4, len * 0.1);
            ctx.stroke();
          }
        } else if (style.includes("nebulacomet") || style === "nebulacomet") {
          // 4-point star with intertwining cyan and pink silk ribbons
          const wTime = (worldTime + age) * 0.3;
          ctx.lineWidth = 2.0;

          const rLen = size * 2.2;
          ctx.strokeStyle = "#38bdf8";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-rLen * 0.4, Math.sin(wTime) * 10, -rLen * 0.7, -Math.sin(wTime) * 10, -rLen, Math.sin(wTime) * 12);
          ctx.stroke();

          ctx.strokeStyle = "#ec4899";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-rLen * 0.4, -Math.sin(wTime) * 10, -rLen * 0.7, Math.sin(wTime) * 10, -rLen, -Math.sin(wTime) * 12);
          ctx.stroke();

          ctx.fillStyle = "#c084fc";
          ctx.beginPath();
          ctx.moveTo(size * 1.1, 0);
          ctx.lineTo(size * 0.25, size * 0.35);
          ctx.lineTo(0, size * 1.0);
          ctx.lineTo(-size * 0.25, size * 0.35);
          ctx.lineTo(-size * 1.0, 0);
          ctx.lineTo(-size * 0.25, -size * 0.35);
          ctx.lineTo(0, -size * 1.0);
          ctx.lineTo(size * 0.25, -size * 0.35);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("bloodmoon") || style === "bloodmooncrescent") {
          // Sharp blood moon crescent
          ctx.save();
          ctx.rotate(p.rot || 0);
          const r = size * 1.05;

          ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
          ctx.beginPath();
          ctx.arc(0, 0, r + 3, -Math.PI * 0.55, Math.PI * 0.55);
          ctx.quadraticCurveTo(-r * 0.25, 0, Math.cos(-Math.PI * 0.55) * (r + 3), Math.sin(-Math.PI * 0.55) * (r + 3));
          ctx.fill();

          ctx.fillStyle = "#991b1b";
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, r, -Math.PI * 0.55, Math.PI * 0.55);
          ctx.quadraticCurveTo(-r * 0.25, 0, Math.cos(-Math.PI * 0.55) * r, Math.sin(-Math.PI * 0.55) * r);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fecaca";
          ctx.beginPath();
          ctx.arc(r * 0.55, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (style.includes("mechamissile") || style === "mechamissile") {
          // Alloy rocket with red nose, fins, and dual-color exhaust flame
          const ml = size * 1.3;
          const mw = size * 0.42;

          ctx.fillStyle = "#475569";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.2;
          ctx.fillRect(-ml * 0.6, -mw, ml * 1.1, mw * 2);
          ctx.strokeRect(-ml * 0.6, -mw, ml * 1.1, mw * 2);

          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.moveTo(ml * 0.5, -mw);
          ctx.lineTo(ml * 1.15, 0);
          ctx.lineTo(ml * 0.5, mw);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.moveTo(-ml * 0.6, -mw * 1.8);
          ctx.lineTo(-ml * 0.3, -mw);
          ctx.lineTo(-ml * 0.6, -mw);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-ml * 0.6, mw * 1.8);
          ctx.lineTo(-ml * 0.3, mw);
          ctx.lineTo(-ml * 0.6, mw);
          ctx.closePath();
          ctx.fill();

          const flen = size * 0.9 + Math.sin((worldTime + age) * 0.6) * 4;
          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.moveTo(-ml * 0.6, -mw * 0.7);
          ctx.lineTo(-ml * 0.6 - flen, 0);
          ctx.lineTo(-ml * 0.6, mw * 0.7);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(-ml * 0.6, -mw * 0.4);
          ctx.lineTo(-ml * 0.6 - flen * 0.55, 0);
          ctx.lineTo(-ml * 0.6, mw * 0.4);
          ctx.closePath();
          ctx.fill();
        } else if (style.includes("cosmicplanet") || style === "cosmicplanet") {
          // HSL cycling planet with 3D ring and 2 moons
          const hue = Math.round(((worldTime + age) * 3) % 360);
          ctx.fillStyle = `hsl(${hue}, 80%, 55%)`;
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.68, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `hsl(${(hue + 40) % 360}, 70%, 40%)`;
          ctx.beginPath();
          ctx.ellipse(0, -size * 0.2, size * 0.62, size * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.rotate(0.35);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 1.25, size * 0.4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          const m1A = (worldTime + age) * 0.15;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(Math.cos(m1A) * size * 1.1, Math.sin(m1A) * size * 0.5, 2.4, 0, Math.PI * 2);
          ctx.fill();

          const m2A = (worldTime + age) * 0.22 + Math.PI;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(Math.cos(m2A) * size * 1.3, Math.sin(m2A) * size * 0.6, 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("voidsingularity") || style === "voidsingularity" || style === "heavyvoidsingularity") {
          // Event horizon black hole with orange-violet accretion disk
          const diskR = size * 1.3;
          ctx.save();
          ctx.rotate((worldTime + age) * 0.08);

          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, diskR, diskR * 0.45, 0.4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(0, 0, diskR * 0.8, diskR * 0.35, -0.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = "#000000";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (style.includes("celestialpearl") || style === "celestialpearl") {
          // Emerald pearl with 2 golden sinuous dragon-spirit ribbon trails
          const wTime = (worldTime + age) * 0.28;
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = "#fbbf24";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-size * 1.0, Math.sin(wTime) * size * 0.8, -size * 2.2, Math.cos(wTime) * size * 0.5);
          ctx.stroke();

          ctx.strokeStyle = "#fde047";
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-size * 1.0, -Math.sin(wTime) * size * 0.8, -size * 2.2, -Math.cos(wTime) * size * 0.5);
          ctx.stroke();

          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#34d399";
          ctx.beginPath();
          ctx.arc(size * 0.2, -size * 0.2, size * 0.42, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.3, -size * 0.3, size * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else if (style.includes("seraphspear") || style === "seraphspear") {
          // Holy light spear with twin seraph wings at hilt
          const sl = size * 1.6;
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(sl, 0);
          ctx.lineTo(size * 0.2, -size * 0.38);
          ctx.lineTo(-size * 0.3, 0);
          ctx.lineTo(size * 0.2, size * 0.38);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(size * 0.1, -size * 0.25);
          ctx.quadraticCurveTo(-size * 0.6, -size * 0.9, -size * 1.3, -size * 0.7);
          ctx.lineTo(-size * 0.4, -size * 0.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(size * 0.1, size * 0.25);
          ctx.quadraticCurveTo(-size * 0.6, size * 0.9, -size * 1.3, size * 0.7);
          ctx.lineTo(-size * 0.4, size * 0.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-size * 1.4, 0);
          ctx.lineTo(-size * 0.2, 0);
          ctx.stroke();
        } else if (style.includes("abyssalorb") || style === "abyssalorb") {
          // Hellstone orb with 3 orbiting demonic hellhorns
          ctx.fillStyle = "#450a0a";
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#f97316";
          ctx.beginPath();
          ctx.arc(size * 0.15, -size * 0.15, size * 0.32, 0, Math.PI * 2);
          ctx.fill();

          const baseAng = (worldTime + age) * 0.12;
          for (let k = 0; k < 3; k++) {
            const ha = baseAng + (k * Math.PI * 2) / 3;
            const hx = Math.cos(ha) * (size * 1.15);
            const hy = Math.sin(ha) * (size * 1.15);
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(ha + Math.PI / 2);
            ctx.fillStyle = "#1c1917";
            ctx.strokeStyle = "#f97316";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.lineTo(3, 4);
            ctx.lineTo(-3, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        } else if (style.includes("quantumcube") || style === "quantumcube") {
          // Chromatic-aberration dual jittering glitch cubes
          ctx.save();
          ctx.rotate(p.rot || 0);
          const cs = size * 0.85;
          const jit = Math.sin((worldTime + age) * 0.9) * 2;

          ctx.strokeStyle = "#06b6d4";
          ctx.lineWidth = 2.2;
          ctx.strokeRect(-cs * 0.5 - 2, -cs * 0.5 + jit, cs, cs);

          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = 2.2;
          ctx.strokeRect(-cs * 0.5 + 2, -cs * 0.5 - jit, cs, cs);

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-cs * 0.2, -cs * 0.2, cs * 0.4, cs * 0.4);
          ctx.restore();
        } else if (style === "feather") {
          // Classic Feather
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 1.2, size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-size * 1.1, 0);
          ctx.lineTo(size * 1.2, 0);
          ctx.stroke();
        } else if (style === "waterarrow") {
          // Ocean Water Arrow
          ctx.fillStyle = "#0284c7";
          ctx.beginPath();
          ctx.moveTo(size * 1.3, 0);
          ctx.quadraticCurveTo(0, -size * 0.55, -size * 0.9, 0);
          ctx.quadraticCurveTo(0, size * 0.55, size * 1.3, 0);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(size * 0.35, 0, size * 0.32, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.55, -size * 0.1, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === "emeraldshuriken") {
          // Emerald Shuriken
          ctx.save();
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = "#10b981";
          ctx.strokeStyle = "#059669";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 1.1, size * 0.45, 0, 0, Math.PI * 2);
          ctx.ellipse(0, 0, size * 1.1, size * 0.45, Math.PI / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (style === "fireball") {
          // Sunset Fireball
          ctx.fillStyle = "rgba(249, 115, 22, 0.4)";
          ctx.beginPath();
          ctx.arc(0, 0, size * 1.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(size * 0.25, 0, size * 0.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.4, 0, size * 0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === "magmarock") {
          // Magma Rock
          ctx.fillStyle = "#292524";
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(-size * 0.8, -size * 0.4);
          ctx.lineTo(size * 0.5, -size * 0.6);
          ctx.lineTo(size * 1.0, 0);
          ctx.lineTo(size * 0.4, size * 0.6);
          ctx.lineTo(-size * 0.7, size * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-size * 0.4, -size * 0.2);
          ctx.lineTo(0, 0);
          ctx.lineTo(size * 0.6, -size * 0.1);
          ctx.stroke();
        } else if (style === "icearrow") {
          // Frost Ice Arrow
          ctx.fillStyle = "#67e8f9";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(size * 1.35, 0);
          ctx.lineTo(0, -size * 0.48);
          ctx.lineTo(-size * 0.85, -size * 0.35);
          ctx.lineTo(-size * 1.15, 0);
          ctx.lineTo(-size * 0.85, size * 0.35);
          ctx.lineTo(0, size * 0.48);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-size * 0.8, 0);
          ctx.lineTo(size * 1.2, 0);
          ctx.stroke();
        } else if (style === "ghostflame") {
          // Phantom Ghost Flame
          ctx.fillStyle = "rgba(139, 92, 246, 0.4)";
          ctx.beginPath();
          ctx.arc(0, 0, size * 1.05, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#8b5cf6";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(size * 0.2, 0, size * 0.38, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.35, 0, size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === "neonlaser") {
          // Cyberpunk Neon Laser
          ctx.lineCap = "round";
          const glowColor = isH ? "#ec4899" : (p.color1 || "#06b6d4");
          ctx.strokeStyle = glowColor;
          ctx.lineWidth = isH ? 8 : 5.5;
          ctx.beginPath();
          ctx.moveTo(-size * 1.6, 0);
          ctx.lineTo(size * 1.6, 0);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = isH ? 3.2 : 2.0;
          ctx.beginPath();
          ctx.moveTo(-size * 1.4, 0);
          ctx.lineTo(size * 1.4, 0);
          ctx.stroke();
        } else if (style === "galaxystar") {
          // Galaxy Star
          ctx.save();
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = "#a855f7";
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 1.1, size * 0.4, 0, 0, Math.PI * 2);
          ctx.ellipse(0, 0, size * 1.1, size * 0.4, Math.PI / 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ec4899";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (style === "rainboworb") {
          // Rainbow Orb
          ctx.fillStyle = "#f43f5e";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.75, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(size * 0.15, -size * 0.15, size * 0.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(size * 0.28, 0, size * 0.28, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.35, -size * 0.08, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === "royalspear") {
          // Royal Spear
          ctx.fillStyle = "#eab308";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(size * 1.35, 0);
          ctx.lineTo(-size * 0.7, -size * 0.4);
          ctx.lineTo(-size * 0.35, 0);
          ctx.lineTo(-size * 0.7, size * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.4, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Fallback / Generic
          ctx.fillStyle = c1 || "#ffd700";
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(size * 0.22, 0, size * 0.26, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    function drawTunnels() {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;

      for (const t of tunnels) {
        ctx.save();
        const bottomY = t.gapY + t.gap;

        // Nền hành lang nhuộm khí quyển giúp tia laser và vòng năng lượng nổi bật hài hòa
        ctx.fillStyle = L.contactShadow;
        ctx.fillRect(t.x, t.gapY, t.length, t.gap);

        // Tường trên: gradient đồng bộ bối cảnh + nướng hạt chất liệu hội họa
        if (t.gapY > 0) {
          const topG = ctx.createLinearGradient(0, 0, 0, t.gapY);
          topG.addColorStop(0, L.tunnelWallTop);
          topG.addColorStop(0.75, L.tunnelWallMid);
          topG.addColorStop(1, L.tunnelWallEdge);
          ctx.fillStyle = topG;
          ctx.fillRect(t.x, 0, t.length, t.gapY);
          applySurfaceGrain(ctx, selectedMap, t.x, 0, t.length, t.gapY, 0.24);
          // Cột gờ kiến trúc bên trong vòm hầm
          for (let rx = t.x + 48; rx < t.x + t.length - 16; rx += 64) {
            ctx.fillStyle = L.contactShadow;
            ctx.fillRect(rx, 0, 6, t.gapY - 14);
            ctx.fillStyle = L.rimLight;
            ctx.fillRect(rx + 6, 0, 1.5, t.gapY - 14);
          }
          // Viền mép vát nổi
          ctx.fillStyle = L.tunnelWallEdge;
          ctx.fillRect(t.x, Math.max(0, t.gapY - 14), t.length, Math.min(14, t.gapY));
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(t.x, Math.max(0, t.gapY - 14));
          ctx.lineTo(t.x + t.length, Math.max(0, t.gapY - 14));
          ctx.stroke();
        }

        // Tường dưới: đồng bộ kiến trúc trên
        const botH = groundY - bottomY;
        if (botH > 0) {
          const botG = ctx.createLinearGradient(0, bottomY, 0, groundY);
          botG.addColorStop(0, L.tunnelWallEdge);
          botG.addColorStop(0.25, L.tunnelWallMid);
          botG.addColorStop(1, L.tunnelWallTop);
          ctx.fillStyle = botG;
          ctx.fillRect(t.x, bottomY, t.length, botH);
          applySurfaceGrain(ctx, selectedMap, t.x, bottomY, t.length, botH, 0.24);
          for (let rx = t.x + 48; rx < t.x + t.length - 16; rx += 64) {
            ctx.fillStyle = L.contactShadow;
            ctx.fillRect(rx, bottomY + 14, 6, Math.max(0, botH - 14));
            ctx.fillStyle = L.rimLight;
            ctx.fillRect(rx + 6, bottomY + 14, 1.5, Math.max(0, botH - 14));
          }
          ctx.fillStyle = L.tunnelWallEdge;
          ctx.fillRect(t.x, bottomY, t.length, Math.min(14, botH));
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(t.x, bottomY + Math.min(14, botH));
          ctx.lineTo(t.x + t.length, bottomY + Math.min(14, botH));
          ctx.stroke();
        }

        const pulse = Math.sin(worldTime * 0.3) * 1.5;
        const isGlitchNeon = (selectedMap === "cyberCity" && tunnelGlitchTimer > 0);
        const isWarnBreath = (t.isBreathing && t.isClosingNearMin);
        const isMetroSignal = (selectedMap === "metroStreet");
        const laserGlow = isWarnBreath
          ? "rgba(249, 115, 22, 0.55)"
          : isGlitchNeon
          ? "rgba(6, 182, 212, 0.55)"
          : isMetroSignal
          ? (streetLightPhase === "green" ? "rgba(34, 197, 94, 0.45)" : (streetLightPhase === "yellow" ? "rgba(250, 204, 21, 0.5)" : "rgba(239, 68, 68, 0.42)"))
          : "rgba(239, 68, 68, 0.4)";
        const laserCore = isWarnBreath
          ? "#f97316"
          : isGlitchNeon
          ? "#06b6d4"
          : isMetroSignal
          ? (streetLightPhase === "green" ? "#22c55e" : (streetLightPhase === "yellow" ? "#facc15" : "#ef4444"))
          : "#ef4444";

        for (const edgeY of [t.gapY, bottomY]) {
          ctx.strokeStyle = laserGlow;
          ctx.lineWidth = 8 + pulse;
          ctx.beginPath();
          ctx.moveTo(t.x, edgeY);
          ctx.lineTo(t.x + t.length, edgeY);
          ctx.stroke();

          ctx.strokeStyle = laserCore;
          ctx.lineWidth = 3.2;
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Dải đèn dẫn hướng đồng bộ bảng màu map
        ctx.fillStyle = L.tunnelBeacon;
        for (let sx = t.x + 8; sx < t.x + t.length - 16; sx += 32) {
          ctx.fillRect(sx, t.gapY - 10, 14, 3.5);
          ctx.fillRect(sx, bottomY + 6.5, 14, 3.5);
        }

        // Đầu phát Laser bo góc viền shadowInk ở cửa vào/ra
        for (const ex of [t.x, t.x + t.length - 10]) {
          for (const [ey, beaconY] of [[t.gapY - 18, t.gapY - 2], [bottomY - 2, bottomY - 2]]) {
            ctx.fillStyle = L.tunnelWallMid;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.8;
            roundedRect(ex, ey, 10, 20, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = L.tunnelTrim;
            ctx.fillRect(ex + 3, beaconY, 4, 4);
          }
        }

        ctx.restore();
      }

      for (const ring of tunnelRings) {
        if (ring.collected) continue;
        ctx.save();
        ctx.translate(ring.x, ring.y);
        drawGlowSprite(ring.isBoost ? "#fde047" : "#22d3ee", 0, 0, ring.radius * 1.9, ring.isBoost ? 0.42 : 0.34);

        ctx.strokeStyle = ring.isBoost ? "rgba(250, 204, 21, 0.55)" : "rgba(6, 182, 212, 0.45)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, ring.radius + 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = ring.isBoost ? "#fde047" : "#22d3ee";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, ring.radius - 1.5, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        const rot = worldTime * 0.1;
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(Math.cos(rot) * ring.radius, Math.sin(rot) * ring.radius, 2.5, 0, Math.PI * 2);
        ctx.arc(Math.cos(rot + Math.PI) * ring.radius, Math.sin(rot + Math.PI) * ring.radius, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawGusts() {
      for (const g of gusts) {
        ctx.save();
        const isUp = g.dir === "up";
        const color = isUp ? "#22c55e" : "#f97316";

        ctx.fillStyle = isUp ? "rgba(34, 197, 94, 0.08)" : "rgba(249, 115, 22, 0.08)";
        ctx.fillRect(g.x, 0, g.width, groundY);

        ctx.strokeStyle = isUp ? "rgba(34, 197, 94, 0.35)" : "rgba(249, 115, 22, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 8]);
        ctx.strokeRect(g.x, 0, g.width, groundY);
        ctx.setLineDash([]);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        const arrowSpacing = 64;
        const offset = ((worldTime * 2.5) % arrowSpacing) * (isUp ? -1 : 1);

        for (let y = 30; y < groundY - 20; y += arrowSpacing) {
          const arrowY = (y + offset + groundY) % groundY;
          const cx = g.x + g.width / 2;
          ctx.beginPath();
          if (isUp) {
            ctx.moveTo(cx - 10, arrowY + 6);
            ctx.lineTo(cx, arrowY - 6);
            ctx.lineTo(cx + 10, arrowY + 6);
          } else {
            ctx.moveTo(cx - 10, arrowY - 6);
            ctx.lineTo(cx, arrowY + 6);
            ctx.lineTo(cx + 10, arrowY - 6);
          }
          ctx.stroke();
        }

        const labelX = Math.round(g.x + g.width / 2);
        const labelW = 62;
        const labelH = 18;
        const labelY = groundY - 35;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        roundedRect(labelX - labelW / 2, labelY, labelW, labelH, 6);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = "bold 9.5px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isUp ? "▲ LÊN" : "▼ XUỐNG", labelX, labelY + labelH / 2);

        ctx.restore();
      }
    }

    function drawDiveRocketRig(cx, cy, tilt, scale, firing, onStand = false) {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      ctx.save();
      if (onStand) {
        // Bóng tiếp đất & giá phóng nghiêng nhỏ trên mặt đất
        ctx.fillStyle = L.contactShadow;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 17, 22, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy + 16);
        ctx.lineTo(cx - 2, cy + 3);
        ctx.lineTo(cx + 12, cy + 16);
        ctx.stroke();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Tia mồi lách tách ở đuôi tên lửa chờ khai hỏa
        if (Math.sin(worldTime * 0.4) > 0.2) {
          drawGlowSprite("#fde047", cx - 15, cy + 9, 9, 0.45);
        }
      }
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);

      const pulse = 1 + Math.sin(worldTime * 0.45) * 0.16;
      const fLen = (firing ? 28 : 13) * pulse;
      drawGlowSprite("#f97316", -18, 0, firing ? 26 : 14, firing ? 0.55 : 0.3);

      // Lửa phản lực 2 lớp
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.quadraticCurveTo(-18 - fLen * 0.5, -9, -18 - fLen, 0);
      ctx.quadraticCurveTo(-18 - fLen * 0.5, 9, -14, 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(-14, -3.5);
      ctx.quadraticCurveTo(-16 - fLen * 0.35, -4.5, -16 - fLen * 0.65, 0);
      ctx.quadraticCurveTo(-16 - fLen * 0.35, 4.5, -14, 3.5);
      ctx.closePath();
      ctx.fill();

      // Vây đuôi trên/dưới
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-12, side * 6);
        ctx.lineTo(-20, side * 14);
        ctx.lineTo(-4, side * 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Thân tên lửa kim loại hòa màu rim-light
      const bodyG = ctx.createLinearGradient(0, -9, 0, 9);
      bodyG.addColorStop(0, "#f8fafc");
      bodyG.addColorStop(0.55, "#cbd5e1");
      bodyG.addColorStop(1, "#64748b");
      ctx.fillStyle = bodyG;
      roundedRect(-15, -8, 28, 16, 6);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.strokeStyle = L.rimLight;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10, -5.8); ctx.lineTo(10, -5.8); ctx.stroke();

      // Mũi nhọn đỏ
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(11, -8);
      ctx.quadraticCurveTo(25, -2, 26, 0);
      ctx.quadraticCurveTo(25, 2, 11, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cửa kính buồng lái cyan
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(3, 0, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(4.2, -1.3, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawDiveTreasureRig(x, y, w, h, openProgress) {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      const cx = x + w * 0.5;
      const idleBob = openProgress > 0 ? 0 : Math.sin(worldTime * 0.14 + x * 0.05) * 1.6;
      const wobble = openProgress > 0 ? 0 : Math.sin(worldTime * 0.16 + x * 0.04) * 0.06;
      const py = y + idleBob;
      const bodyH = h * 0.62;
      const lidH = h * 0.42;

      ctx.save();
      // Bóng tiếp đất mềm neo chặt rương vào mặt đất
      ctx.fillStyle = L.contactShadow;
      ctx.beginPath();
      ctx.ellipse(cx, y + h + 1, w * 0.56, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawGlowSprite("#fde047", cx, py + h * 0.45, w * 0.9, openProgress > 0 ? 0.55 : 0.34);

      if (openProgress === 0) {
        // Sao 4 cánh lấp lánh quanh rương kho báu đóng
        ctx.fillStyle = "#fef08a";
        for (let s = 0; s < 2; s++) {
          const phase = worldTime * 0.14 + s * 2.1 + x * 0.02;
          const sc = 0.5 + 0.5 * Math.sin(phase);
          if (sc < 0.25) continue;
          const sx = x + (s === 0 ? 4 : w - 4);
          const sy = py - 2 + (s === 0 ? 0 : 6);
          const r = 4.5 * sc;
          ctx.beginPath();
          ctx.moveTo(sx, sy - r);
          ctx.lineTo(sx + r * 0.32, sy - r * 0.32);
          ctx.lineTo(sx + r, sy);
          ctx.lineTo(sx + r * 0.32, sy + r * 0.32);
          ctx.lineTo(sx, sy + r);
          ctx.lineTo(sx - r * 0.32, sy + r * 0.32);
          ctx.lineTo(sx - r, sy);
          ctx.lineTo(sx - r * 0.32, sy - r * 0.32);
          ctx.closePath();
          ctx.fill();
        }
      }

      if (openProgress > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(253, 224, 71, " + (0.48 * (1 - openProgress * 0.5)).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(x + 8, py + h * 0.4);
        ctx.lineTo(cx - 26, py - 24 - openProgress * 18);
        ctx.lineTo(cx + 26, py - 24 - openProgress * 18);
        ctx.lineTo(x + w - 8, py + h * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Lắc nhẹ bập bênh cho rương sống động
      ctx.translate(cx, py + h);
      ctx.rotate(wobble);
      ctx.translate(-cx, -(py + h));

      // Thân rương gỗ viền hòa màu + đai vàng
      const woodG = ctx.createLinearGradient(x, py + lidH, x, py + h);
      woodG.addColorStop(0, "#b45309");
      woodG.addColorStop(1, "#6c2e09");
      ctx.fillStyle = woodG;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      roundedRect(x, py + lidH - 2, w, bodyH, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#facc15";
      ctx.fillRect(x + 7, py + lidH, 5, bodyH - 3);
      ctx.fillRect(x + w - 12, py + lidH, 5, bodyH - 3);

      // Nắp rương (mở bật ra sau khi vỡ)
      ctx.save();
      ctx.translate(x + 2, py + lidH);
      ctx.rotate(-openProgress * 0.95);
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      roundedRect(-2, -lidH, w, lidH + 3, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = L.rimLight;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(2, -lidH + 2.5); ctx.lineTo(w - 6, -lidH + 2.5); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(5, -lidH + 2, 5, lidH);
      ctx.fillRect(w - 14, -lidH + 2, 5, lidH);
      ctx.restore();

      // Ổ khóa trung tâm
      if (openProgress < 0.25) {
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        roundedRect(cx - 5, py + lidH - 4, 10, 9, 2);
        ctx.fill();
        ctx.stroke();
      } else {
        for (let c = -1; c <= 1; c++) {
          const cy = py - openProgress * (16 + (c === 0 ? 12 : 4));
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(cx + c * 11, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawDiveMapBouncer(obj) {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      const comp = obj.compress || 0;
      const cx = obj.x + obj.w * 0.5;
      const baseBottom = obj.y + obj.h;
      const idle = Math.sin(worldTime * 0.09 + obj.x * 0.03) * 0.035;
      // Lò xo dao động tắt dần (squash -> bật cao quá đà -> rung nhẹ)
      const osc = comp > 0 ? Math.cos(obj.springPhase || 0) * comp : 0;
      const sx = Math.max(0.76, 1 + osc * 0.28 + idle);
      const sy = Math.max(0.58, 1 - osc * 0.36 - idle * 0.8);

      ctx.save();
      ctx.translate(cx, baseBottom);
      // Bóng tiếp đất mềm neo bạt nhảy xuống mặt nền
      ctx.fillStyle = L.contactShadow;
      ctx.beginPath();
      ctx.ellipse(0, 1, obj.w * 0.54 * sx, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.scale(sx, sy);

      const bw = obj.w;
      const bh = obj.h;

      if (selectedMap === "abyssalSea") {
        // Sứa Khổng Lồ phát quang co bóp tua
        const bellPulse = Math.sin(worldTime * 0.14 + obj.x * 0.04) * 2.5;
        drawGlowSprite("#22d3ee", 0, -bh * 0.65, bw * 0.72, 0.36);
        ctx.strokeStyle = "#67e8f9";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        for (let t = -2; t <= 2; t++) {
          const sway = Math.sin(worldTime * 0.18 + t * 1.1) * 4;
          ctx.beginPath();
          ctx.moveTo(t * 9, -6);
          ctx.quadraticCurveTo(t * 9 + sway, -2, t * 8 - sway * 0.6, 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#0891b2";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -5, bw * 0.44 + bellPulse * 0.4, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#a5f3fc";
        ctx.beginPath();
        ctx.ellipse(0, -bh * 0.78, bw * 0.24, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (selectedMap === "hell") {
        // Ụ Dung Nham phồng xẹp tỏa tia sáng
        const boil = Math.sin(worldTime * 0.2 + obj.x * 0.03) * 2;
        drawGlowSprite("#f97316", 0, -bh * 0.6, bw * 0.72, 0.42);
        ctx.fillStyle = "#7c2d12";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, bw * 0.48, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.ellipse(0, -bh * 0.55 - boil * 0.3, bw * 0.34, 6 + boil * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.ellipse(0, -bh * 0.62 - boil * 0.3, bw * 0.18, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (selectedMap === "heaven") {
        // Đám Mây Vàng Thiên Đường có cánh nhỏ
        const bob = Math.sin(worldTime * 0.12 + obj.x * 0.04) * 2;
        drawGlowSprite("#fde047", 0, -bh * 0.55 + bob, bw * 0.75, 0.36);
        ctx.fillStyle = "#fffbeb";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        for (const [ox, oy, r] of [[-18, -9, 11], [0, -14, 14], [18, -9, 11]]) {
          ctx.beginPath();
          ctx.arc(ox, oy + bob, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#fde047";
        roundedRect(-bw * 0.25, -bh + bob, bw * 0.5, 4, 2);
        ctx.fill();
      } else if (selectedMap === "spaceStation") {
        // Đĩa Phản Lực Gravity-Pad phát sóng vòng xanh
        const wave = ((worldTime * 0.06) % 1);
        drawGlowSprite("#38bdf8", 0, -bh * 0.7, bw * 0.7, 0.35);
        ctx.strokeStyle = "rgba(56, 189, 248, " + (0.85 * (1 - wave)).toFixed(2) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -bh - wave * 12, bw * 0.36, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        roundedRect(-bw * 0.48, -bh * 0.65, bw * 0.96, bh * 0.65, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#22d3ee";
        roundedRect(-bw * 0.34, -bh * 0.78, bw * 0.68, 5, 2.5);
        ctx.fill();
      } else if (selectedMap === "cyberCity") {
        // Bệ Jump-Pad Hologram chớp nhịp neon
        drawGlowSprite("#ec4899", 0, -bh * 0.7, bw * 0.72, 0.38);
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 2.2;
        roundedRect(-bw * 0.48, -bh * 0.62, bw * 0.96, bh * 0.62, 5);
        ctx.fill();
        ctx.stroke();
        const chevOffset = Math.sin(worldTime * 0.25) * 3;
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-14, -bh * 0.78 + chevOffset);
        ctx.lineTo(0, -bh - 5 + chevOffset);
        ctx.lineTo(14, -bh * 0.78 + chevOffset);
        ctx.stroke();
      } else if (selectedMap === "mysticForest") {
        // Nấm Khổng Lồ Phát Sáng Rừng Huyền Bí
        const sway = Math.sin(worldTime * 0.1 + obj.x * 0.03) * 0.06;
        ctx.rotate(sway);
        drawGlowSprite("#2dd4bf", 0, -bh * 0.8, bw * 0.72, 0.36);
        ctx.fillStyle = "#fef3c7";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        roundedRect(-10, -bh * 0.55, 20, bh * 0.55, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0f766e";
        ctx.beginPath();
        ctx.arc(0, -bh * 0.45, bw * 0.46, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5eead4";
        for (const [dx, dy, r] of [[-14, -bh * 0.72, 4], [0, -bh * 0.95, 5], [14, -bh * 0.72, 4]]) {
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (selectedMap === "clockworkRealm") {
        // Lò Xo Dây Cót & Bánh Răng Đồng xoay
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(12, -5);
        ctx.lineTo(-12, -10);
        ctx.lineTo(12, -15);
        ctx.stroke();
        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        roundedRect(-bw * 0.48, -bh, bw * 0.96, 10, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        roundedRect(-bw * 0.3, -bh + 1.5, bw * 0.6, 4, 2);
        ctx.fill();
      } else if (selectedMap === "metroStreet") {
        // Đệm Hơi Cứu Hộ / Mái Xe Buýt Đô Thị
        drawGlowSprite("#38bdf8", 0, -bh * 0.5, bw * 0.65, 0.28);
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        roundedRect(-bw * 0.48, -bh * 0.85, bw * 0.96, bh * 0.85, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-bw * 0.32, -bh * 0.82, 8, bh * 0.78);
        ctx.fillRect(bw * 0.32 - 8, -bh * 0.82, 8, bh * 0.78);
        ctx.fillStyle = "#38bdf8";
        roundedRect(-bw * 0.16, -bh * 0.94, bw * 0.32, 4, 2);
        ctx.fill();
      } else {
        // Mặc Định: Đệm Nấm Lò Xo đỏ chấm trắng
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(10, -5);
        ctx.lineTo(-10, -10);
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        roundedRect(-bw * 0.48, -bh, bw * 0.96, 12, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        for (const dx of [-16, 0, 16]) {
          ctx.beginPath();
          ctx.arc(dx, -bh + 6, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawDiveMapTrap(obj) {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      const cx = obj.x + obj.w * 0.5;
      const cy = obj.y + obj.h * 0.5;
      const bw = obj.w;
      const bh = obj.h;

      ctx.save();
      ctx.fillStyle = L.contactShadow;
      ctx.beginPath();
      ctx.ellipse(cx, obj.y + bh + 1, bw * 0.52, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawGlowSprite("#ef4444", cx, cy, bw * 0.75, 0.3);

      if (selectedMap === "abyssalSea") {
        // Thủy Lôi Gai chớp đèn đỏ cảnh báo
        ctx.translate(cx, cy - 2);
        ctx.rotate(Math.sin(worldTime * 0.05) * 0.15);
        const r = bw * 0.34;
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.18) * (r - 2), Math.sin(a - 0.18) * (r - 2));
          ctx.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7));
          ctx.lineTo(Math.cos(a + 0.18) * (r - 2), Math.sin(a + 0.18) * (r - 2));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = Math.sin(worldTime * 0.25) > 0 ? "#ef4444" : "#7f1d1d";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (selectedMap === "clockworkRealm") {
        // Bẫy Răng Cưa Đồng quay tít
        ctx.translate(cx, obj.y + bh - 8);
        ctx.rotate(worldTime * 0.14);
        const r = bw * 0.42;
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI * 2) / 12;
          const rad = i % 2 === 0 ? r + 4 : r - 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (selectedMap === "cyberCity") {
        // Cổng Rào Laser Đỏ nhấp nháy
        for (const px of [obj.x + 5, obj.x + bw - 5]) {
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2;
          roundedRect(px - 4, obj.y, 8, bh, 3);
          ctx.fill();
          ctx.stroke();
        }
        const beamAlpha = (0.55 + Math.abs(Math.sin(worldTime * 0.28)) * 0.45).toFixed(2);
        ctx.strokeStyle = "rgba(239, 68, 68, " + beamAlpha + ")";
        ctx.lineWidth = 3;
        for (const ly of [obj.y + 7, obj.y + 15, obj.y + 23]) {
          ctx.beginPath();
          ctx.moveTo(obj.x + 7, ly);
          ctx.lineTo(obj.x + bw - 7, ly);
          ctx.stroke();
        }
      } else if (selectedMap === "metroStreet") {
        // Rào Chắn Công Trình sọc vàng-đen nhấp đèn cam
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        roundedRect(obj.x + 2, obj.y + 6, bw - 4, bh - 6, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1e293b";
        for (let sx = obj.x + 8; sx < obj.x + bw - 10; sx += 12) {
          ctx.fillRect(sx, obj.y + 8, 5, bh - 10);
        }
        ctx.fillStyle = Math.sin(worldTime * 0.25) > 0 ? "#f97316" : "#7c2d12";
        ctx.beginPath();
        ctx.arc(cx, obj.y + 4, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Gai nhọn chuyên biệt theo màu từng map (Default gỗ / Hell hắc diện thạch / Heaven pha lê / Space thiên thạch / Forest gai độc)
        const palette = {
          hell:         { fill: "#450a0a", edge: "#f97316", tip: "#fde047" },
          heaven:       { fill: "#e0f2fe", edge: "#38bdf8", tip: "#ffffff" },
          spaceStation: { fill: "#475569", edge: "#a855f7", tip: "#f43f5e" },
          mysticForest: { fill: "#581c87", edge: "#c084fc", tip: "#f472b6" }
        }[selectedMap] || { fill: "#78350f", edge: "#f87171", tip: "#fef3c7" };

        const sw = bw / 3;
        for (let i = 0; i < 3; i++) {
          const sx = obj.x + i * sw;
          const midX = sx + sw * 0.5;
          const tipY = obj.y - (i === 1 ? 6 : 1);
          ctx.fillStyle = palette.fill;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sx, obj.y + bh);
          ctx.lineTo(midX, tipY);
          ctx.lineTo(sx + sw, obj.y + bh);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = palette.edge;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(midX, tipY + 2);
          ctx.lineTo(sx + sw - 3, obj.y + bh - 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Đại bác hoạt hình mập tròn biến hóa theo đủ 9 bản đồ
    const DIVE_CANNON_THEMES = {
      default:        { barrelTop: "#7c512c", barrelMid: "#4d321c", barrelDark: "#2b1a0e", band: "#f59e0b", rim: "#fbbf24", carriage: "#8c4a1d", wheel: "#522a0e", accent: "#4ade80", fuse: "#fde047", motif: "pirateWood" },
      hell:           { barrelTop: "#6b1f22", barrelMid: "#3c1014", barrelDark: "#21070a", band: "#f97316", rim: "#fb923c", carriage: "#451212", wheel: "#2a090e", accent: "#fde047", fuse: "#fef08a", motif: "lavaCrag" },
      heaven:         { barrelTop: "#f5f0e6", barrelMid: "#cbd5e1", barrelDark: "#5b6f96", band: "#d97706", rim: "#fcd34d", carriage: "#92612b", wheel: "#6d4518", accent: "#fef3c7", fuse: "#fde047", motif: "marbleWing" },
      abyssalSea:     { barrelTop: "#1f6f7d", barrelMid: "#11465c", barrelDark: "#08293d", band: "#fb7185", rim: "#67e8f9", carriage: "#5a3d24", wheel: "#2b1d12", accent: "#5eead4", fuse: "#67e8f9", motif: "coralHull" },
      spaceStation:   { barrelTop: "#dbeafe", barrelMid: "#64748b", barrelDark: "#1e3254", band: "#38bdf8", rim: "#7dd3fc", carriage: "#2b3f63", wheel: "#172542", accent: "#22d3ee", fuse: "#67e8f9", motif: "plasmaTitan" },
      cyberCity:      { barrelTop: "#4c358f", barrelMid: "#2a1d57", barrelDark: "#181136", band: "#ec4899", rim: "#22d3ee", carriage: "#1c1340", wheel: "#140f30", accent: "#22d3ee", fuse: "#f472b6", motif: "cyberNeon" },
      mysticForest:   { barrelTop: "#6b4226", barrelMid: "#422714", barrelDark: "#1f150c", band: "#10b981", rim: "#34d399", carriage: "#362010", wheel: "#1d140c", accent: "#c084fc", fuse: "#5eead4", motif: "forestBark" },
      clockworkRealm: { barrelTop: "#f59e0b", barrelMid: "#a15014", barrelDark: "#3b1b06", band: "#fde047", rim: "#fbbf24", carriage: "#5c2d0c", wheel: "#361905", accent: "#fef08a", fuse: "#fde047", motif: "brassSteam" },
      metroStreet:    { barrelTop: "#f7f3ed", barrelMid: "#b8aea8", barrelDark: "#5c4e49", band: "#dc2626", rim: "#f59e0b", carriage: "#6e5a54", wheel: "#3b2b27", accent: "#fde047", fuse: "#fb923c", motif: "mapleSteel" }
    };

    function drawDiveCannon() {
      const L = getMapLighting(selectedMap);
      const T = DIVE_CANNON_THEMES[selectedMap] || DIVE_CANNON_THEMES.default;
      const ink = L.shadowInk;
      const vis = getDiveVisibleWorldBounds();
      if (diveCannonWorldX < vis.left - 100 || diveCannonWorldX > vis.right + 100) return;

      const baseX = diveCannonWorldX;
      const hopY = diveCannonHopY || 0;
      const pivotX = baseX + 12;
      const pivotY = groundY - 34 + hopY;
      const isCharging = divePhase === "charging";
      const cProg = isCharging ? Math.max(0, Math.min(1, 1 - diveChargeTimer / Math.max(1, DIVE_CHARGE_FRAMES))) : 0;
      const recoilOffX = -Math.cos(diveCannonAngle) * (diveCannonRecoil * 13 + cProg * 6);
      const recoilOffY = -Math.sin(diveCannonAngle) * (diveCannonRecoil * 13 + cProg * 6);
      const shakeX = isCharging ? Math.sin(worldTime * 2.4) * 1.8 * cProg : 0;
      const shakeY = isCharging ? Math.cos(worldTime * 2.9) * 1.4 * cProg : 0;

      ctx.save();
      // Bóng tiếp đất co nhẹ khi giá pháo nảy bật khỏi mặt đất
      const shadowScale = Math.max(0.62, 1 + hopY * 0.02);
      ctx.fillStyle = L.contactShadow;
      ctx.beginPath();
      ctx.ellipse(baseX + 8, groundY + 1, 32 * shadowScale, 6.2 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // 1. Đường ngắm PARABOL chấm bi cong từ miệng nòng (khi aiming)
      if (divePhase === "aiming") {
        const angleFrac = (Math.sin(diveAimPhase) + 1) * 0.5;
        const isSweet = Math.abs(angleFrac - 0.5) <= 0.14;
        const muzStart = getDiveCannonMuzzle(0, 36);
        const vx0 = Math.cos(diveCannonAngle) * 10.6;
        const vy0 = Math.sin(diveCannonAngle) * 10.6;
        const gSim = 0.28;

        ctx.save();
        for (let d = 1; d <= 8; d++) {
          const tSim = d * 2.9;
          const dx = muzStart.x + vx0 * tSim;
          const dy = muzStart.y + vy0 * tSim + 0.5 * gSim * tSim * tSim;
          if (dy > groundY - 4) break;
          const pulse = isSweet ? (1 + Math.sin(worldTime * 0.3 + d * 0.6) * 0.22) : 1;
          const dotR = Math.max(2.1, (5.0 - d * 0.34) * pulse);
          const alpha = Math.max(0.28, 0.96 - d * 0.085);
          ctx.globalAlpha = alpha;
          if (isSweet && d <= 5) drawGlowSprite("#fde047", dx, dy, dotR * 2.6, 0.35);
          ctx.fillStyle = isSweet ? "#fde047" : "#f8fafc";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. XẾP 3 LỚP ĐẠI BÁC HOẠT HÌNH (Lớp 1: Bầu pháo & Lòng nòng → Lớp 2: Chim chui trong nòng → Lớp 3: Vành miệng nòng trước)
      ctx.save();
      ctx.translate(pivotX + recoilOffX + shakeX, pivotY + recoilOffY + shakeY);
      ctx.rotate(diveCannonAngle);
      const barrelScaleX = isCharging ? (1 - cProg * 0.22) : (1 - diveCannonRecoil * 0.16);
      const barrelScaleY = isCharging ? (1 + cProg * 0.26) : (1 + diveCannonRecoil * 0.14);
      ctx.scale(barrelScaleX, barrelScaleY);

      // Dây mồi cháy lách tách phía đuôi pháo (tự rút ngắn khi nén 0.12s)
      const fuseLen = isCharging ? Math.max(0.25, 1 - cProg * 0.72) : 1;
      const fx = -24 - 6 * fuseLen;
      const fy = -11 * fuseLen - 3;
      ctx.strokeStyle = "#fef3c7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.quadraticCurveTo(fx - 4, fy + 4, fx, fy);
      ctx.stroke();
      const fuseSpark = (3.0 + Math.sin(worldTime * 0.65) * 1.4) * (isCharging ? 1.55 : 1);
      drawGlowSprite("#f97316", fx, fy, isCharging ? 16 : 11, isCharging ? 0.8 : 0.55);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(fx, fy, fuseSpark, 0, Math.PI * 2);
      ctx.fill();

      // Cánh/vây trang trí đặc trưng sau nòng cho một số map
      if (T.motif === "marbleWing") {
        ctx.fillStyle = "#fffbeb";
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -12);
        ctx.quadraticCurveTo(-22, -26, -30, -14);
        ctx.quadraticCurveTo(-18, -8, -8, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (T.motif === "brassSteam") {
        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        roundedRect(-16, -21, 9, 8, 2);
        ctx.fill();
        ctx.stroke();
      }

      // LỚP 1: Bầu pháo mập tròn hoạt hình + họa tiết theo map
      const barGrad = ctx.createLinearGradient(0, -18, 0, 18);
      barGrad.addColorStop(0, T.barrelTop);
      barGrad.addColorStop(0.45, T.barrelMid);
      barGrad.addColorStop(1, T.barrelDark);
      ctx.fillStyle = barGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-24, -10);
      ctx.quadraticCurveTo(-10, -21, 6, -15);
      ctx.lineTo(27, -14);
      ctx.lineTo(27, 14);
      ctx.lineTo(6, 15);
      ctx.quadraticCurveTo(-10, 21, -24, 10);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      applySurfaceGrain(ctx, selectedMap, -26, -22, 56, 44, 0.24, true);
      if (isCharging) {
        ctx.fillStyle = "rgba(251, 146, 60, " + (cProg * 0.42).toFixed(2) + ")";
        ctx.fillRect(-26, -22, 56, 44);
      }
      ctx.restore();
      ctx.stroke();

      // Núm đuôi pháo tròn
      ctx.fillStyle = T.band;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-25, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Đai trang trí giữa thân pháo
      ctx.fillStyle = T.band;
      roundedRect(-2, -16, 7, 32, 2.5);
      ctx.fill();
      ctx.stroke();

      // Điểm nhấn đặc trưng từng map trên thân pháo
      if (T.motif === "lavaCrag") {
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-4, 2); ctx.lineTo(14, -3); ctx.stroke();
      } else if (T.motif === "cyberNeon" || T.motif === "plasmaTitan") {
        ctx.strokeStyle = T.accent;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(20, 0); ctx.stroke();
      } else if (T.motif === "forestBark") {
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-12, -12); ctx.quadraticCurveTo(2, 0, 14, -10); ctx.stroke();
      } else if (T.motif === "mapleSteel") {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath(); ctx.ellipse(-10, -7, 4.5, 2.4, -0.4, 0, Math.PI * 2); ctx.fill();
      }

      // Phản quang rim-light trên lưng nòng pháo
      ctx.strokeStyle = L.rimLight;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.quadraticCurveTo(-2, -17, 20, -11.5);
      ctx.stroke();

      // Lòng nòng tối sâu (nửa sau của miệng pháo)
      ctx.fillStyle = "#0b0f17";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(27, 0, 7.5, 14.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // LỚP 2: Chim nằm chặt ĐÚNG BÊN TRONG miệng nòng (cắt clip đúng đường cong miệng nòng để đuôi/cánh không bao giờ lòi ra ngoài thân pháo!)
      if ((state === "ready" || state === "playing") && (divePhase === "aiming" || divePhase === "charging")) {
        const peekBob = Math.sin(worldTime * 0.18) * 1.8;
        const birdLocalX = isCharging ? (27 - cProg * 14) : (27 + peekBob);
        ctx.save();
        ctx.beginPath();
        // Clip theo đường cong lòng miệng nòng -> che kín 100% đuôi, cánh và thân dưới phía sau vành pháo
        ctx.moveTo(28, -14.5);
        ctx.quadraticCurveTo(22.5, 0, 28, 14.5);
        ctx.lineTo(78, 34);
        ctx.lineTo(78, -34);
        ctx.closePath();
        ctx.clip();
        drawBirdAt(birdLocalX, 0, 0.78, 0, equippedSkin);
        ctx.restore();
      }

      // LỚP 3: Vành miệng nòng phía trước đè che nửa thân dưới chim -> tạo cảm giác chui lọt vào nòng
      const lipG = ctx.createLinearGradient(20, -17, 20, 17);
      lipG.addColorStop(0, "#fef3c7");
      lipG.addColorStop(0.35, T.rim);
      lipG.addColorStop(1, T.band);
      ctx.fillStyle = lipG;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(20, -16);
      ctx.lineTo(28, -16);
      ctx.quadraticCurveTo(22, 0, 28, 16);
      ctx.lineTo(20, 16);
      ctx.quadraticCurveTo(15, 0, 20, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 3. Chớp lửa răng cưa hoạt hình đúng ngay miệng nòng khi vừa khai hỏa!
      if (diveBlastFlashTimer > 0) {
        const bp = diveBlastFlashTimer / 14;
        const muz = getDiveCannonMuzzle(diveCannonRecoil * 0.5, 32);
        ctx.save();
        ctx.translate(muz.x, muz.y);
        ctx.rotate(diveBlastAngle);
        const fScale = 0.65 + (1 - bp) * 0.75;
        ctx.globalAlpha = Math.min(1, bp * 1.4);
        ctx.scale(fScale, fScale);
        drawGlowSprite("#f97316", 14, 0, 44, 0.65 * bp);
        // Tia lửa ngoài cam
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(0, -12); ctx.lineTo(20, -24); ctx.lineTo(16, -8); ctx.lineTo(42, 0);
        ctx.lineTo(16, 8); ctx.lineTo(20, 24); ctx.lineTo(0, 12);
        ctx.closePath();
        ctx.fill();
        // Lõi vàng trắng
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(0, -7); ctx.lineTo(12, -13); ctx.lineTo(10, -4); ctx.lineTo(28, 0);
        ctx.lineTo(10, 4); ctx.lineTo(12, 13); ctx.lineTo(0, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 4. Giá pháo & bánh xe bật nảy theo hopY
      ctx.fillStyle = T.carriage;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      roundedRect(baseX - 11, groundY - 28 + hopY, 38, 16, 5);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(baseX + 8, groundY - 12 + hopY);
      ctx.rotate(diveCannonWorldX * 0.05 + diveCannonRecoil * 0.4);
      ctx.fillStyle = T.wheel;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = T.rim;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-9, 0); ctx.lineTo(9, 0);
      ctx.moveTo(0, -9); ctx.lineTo(0, 9);
      ctx.stroke();
      ctx.fillStyle = T.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Nhắc thao tác khi aiming & đóng drawer
      if (state === "playing" && divePhase === "aiming" && !diveUpgradeModalOpen) {
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = "bold 13.5px Arial";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = ink;
        const prompt = "💥 CHẠM ĐỂ KHAI HỎA!";
        ctx.strokeText(prompt, W / 2, Math.max(150, groundY - 120));
        ctx.fillStyle = "#fde047";
        ctx.fillText(prompt, W / 2, Math.max(150, groundY - 120));
      }
      ctx.restore();
    }

    function drawDiveMilestones() {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      const pxPerM = 6.25;
      const vis = getDiveVisibleWorldBounds();
      // Cột mốc mỗi 100m hòa màu theo bản đồ
      const startM = Math.max(100, Math.ceil((diveDistance + (vis.left - bird.x) / pxPerM) / 100) * 100);
      const endM = Math.floor(diveDistance + (vis.right - bird.x) / pxPerM);
      for (let m = startM; m <= endM; m += 100) {
        const mx = bird.x + (m - diveDistance) * pxPerM;
        ctx.save();
        ctx.fillStyle = L.tunnelWallMid;
        ctx.fillRect(mx - 2, groundY - 26, 4, 26);
        ctx.fillStyle = L.tunnelWallTop;
        roundedRect(mx - 19, groundY - 41, 38, 17, 5);
        ctx.fill();
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = "#fefce8";
        ctx.font = "bold 9.5px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(m + "m", mx, groundY - 32.5);
        ctx.restore();
      }

      // Cờ Kỷ Lục vàng tung bay
      if (diveRunStartBest >= 20) {
        const fx = bird.x + (diveRunStartBest - diveDistance) * pxPerM;
        if (fx >= vis.left && fx <= vis.right) {
          const wave = Math.sin(worldTime * 0.2) * 3;
          ctx.save();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(fx, groundY);
          ctx.lineTo(fx, groundY - 56);
          ctx.stroke();

          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(fx, groundY - 56);
          ctx.quadraticCurveTo(fx + 16, groundY - 58 + wave, fx + 34, groundY - 48 + wave * 0.5);
          ctx.lineTo(fx, groundY - 36);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ink;
          ctx.font = "bold 9px Arial";
          ctx.textAlign = "center";
          ctx.fillText("BEST", fx + 15, groundY - 43);
          ctx.restore();
        }
      }
    }

    function drawDiveBounce() {
      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;
      const vis = getDiveVisibleWorldBounds();
      // 0. Cột mốc, Cờ kỷ lục & Đại bác xuất phát
      drawDiveMilestones();
      drawDiveCannon();

      // 1. Vẽ Xu vòng cung trên không (dùng drawCoin xoay 3D đồng bộ)
      for (const coin of bounceCoins) {
        if (coin.collected || coin.x < vis.left || coin.x > vis.right) continue;
        const bob = Math.sin(worldTime * 0.1 + coin.phase) * 2.5;
        drawCoin({ x: coin.x, y: coin.y + bob, radius: coin.radius, phase: coin.phase, isFire: false, isJackpot: false });
      }

      // 2. Vẽ Vòng Tăng Tốc trên không (Cổng gió năng lượng kép + mũi tên >>, bỏ chữ ⚡+VX)
      for (const ring of bounceRings) {
        if (ring.collected || ring.x < vis.left || ring.x > vis.right) continue;
        drawGlowSprite("#38bdf8", ring.x, ring.y, ring.radius * 1.9, 0.40);
        ctx.save();
        ctx.translate(ring.x, ring.y);

        // Vòng ngoài hơi dẹt tạo phối cảnh 3D hướng bay ngang
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.radius * 0.68, ring.radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.radius * 0.68, ring.radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Vòng năng lượng nét đứt xoay trong
        ctx.save();
        ctx.rotate(worldTime * 0.08 + ring.phase);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(8, ring.radius - 7), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 2 mũi tên chevron >> trượt xuyên tâm
        const slide = ((worldTime * 0.9) % 10) - 5;
        ctx.strokeStyle = "#fef9c3";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-8 + slide, -7); ctx.lineTo(-1 + slide, 0); ctx.lineTo(-8 + slide, 7);
        ctx.moveTo(0 + slide, -7);  ctx.lineTo(7 + slide, 0);  ctx.lineTo(0 + slide, 7);
        ctx.stroke();
        ctx.restore();
      }

      // 2b. Vòng bung nổ khi bay xuyên qua Vòng Tăng Tốc
      for (const rb of diveRingBursts) {
        const p = Math.max(0, Math.min(1, 1 - rb.life / Math.max(1, rb.maxLife)));
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = "#67e8f9";
        ctx.lineWidth = 4 * (1 - p) + 1;
        ctx.beginPath();
        ctx.ellipse(rb.x, rb.y, rb.r * (0.7 + p * 0.8), rb.r * (1 + p * 0.9), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Vẽ Vật Thể Mặt Đất theo từng Map & Vật phẩm có hoạt ảnh
      for (const obj of bounceObjects) {
        if (obj.broken || obj.x + obj.w < vis.left || obj.x > vis.right) continue;
        if (obj.type === "bouncer") {
          drawDiveMapBouncer(obj);
        } else if (obj.type === "rocket") {
          const rBob = Math.sin(worldTime * 0.22 + obj.x * 0.05) * 1.6;
          drawDiveRocketRig(obj.x + obj.w * 0.5, obj.y + obj.h * 0.5 + rBob, -0.35, 1.05, false, true);
        } else if (obj.type === "treasure") {
          drawDiveTreasureRig(obj.x, obj.y, obj.w, obj.h, 0);
        } else if (obj.type === "trap") {
          drawDiveMapTrap(obj);
        }
      }

      // 4. Rương vừa bung nắp văng xu
      for (const chest of diveOpenedChests) {
        const openProgress = Math.min(1, 1 - chest.timer / Math.max(1, chest.maxTimer));
        drawDiveTreasureRig(chest.x, chest.y, chest.w, chest.h, openProgress);
      }

      // 5. Vòng khói tròn hoạt hình từ miệng pháo & tên lửa
      for (const sr of diveSmokeRings) {
        const alpha = Math.max(0, sr.life / Math.max(1, sr.maxLife)) * 0.72;
        ctx.save();
        ctx.translate(sr.x, sr.y);
        ctx.rotate(sr.angle || 0);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#f1f5f9";
        ctx.lineWidth = Math.max(1.5, 6 * (sr.life / Math.max(1, sr.maxLife)));
        ctx.beginPath();
        ctx.ellipse(0, 0, sr.r * 0.42, sr.r, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Mảnh bẫy vỡ xoay tròn & đồng xu văng vòng cung từ rương
      for (const d of diveDebris) {
        const alpha = Math.max(0, Math.min(1, d.life / Math.max(1, d.maxLife * 0.45)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(d.x, d.y);
        if (d.kind === "arcCoin") {
          ctx.scale(Math.max(0.35, Math.abs(Math.cos(d.rot))), 1);
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, d.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.rotate(d.rot);
          ctx.fillStyle = d.color;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-d.size, -d.size * 0.5);
          ctx.lineTo(d.size, -d.size * 0.2);
          ctx.lineTo(d.size * 0.4, d.size * 0.8);
          ctx.lineTo(-d.size * 0.6, d.size * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function drawDiveBounceRadar() {
      if (selectedMode !== "diveBounce" || diveCamY >= -24) return;
      ctx.save();
      for (const obj of bounceObjects) {
        if (obj.broken) continue;
        const wx = obj.x + obj.w * 0.5;
        const sx = bird.x + (wx - bird.x - diveCamLeadX) * diveCamZoom;
        if (sx < -24 || sx > W + 24) continue;
        const rx = Math.max(18, Math.min(W - 18, sx));
        const col = obj.type === "rocket" ? "#f97316" : (obj.type === "treasure" ? "#fde047" : (obj.type === "trap" ? "#ef4444" : "#38bdf8"));
        const py = H - 14;
        ctx.fillStyle = col;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rx, py + 6);
        ctx.lineTo(rx - 6, py - 4);
        ctx.lineTo(rx + 6, py - 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawDiveRotateOverlay() {
      if (!needsDiveLandscapeRotate()) return;
      const rot = getDiveRotateOverlayRects();
      const { panel, lockBtn, skipBtn } = rot;

      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
      ctx.fillRect(0, 0, W, H);

      drawHudButton(16, "⌂");

      ctx.fillStyle = "#0f172a";
      roundedRect(panel.x, panel.y, panel.w, panel.h, 20);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Hoạt ảnh điện thoại xoay ngang 0 -> -90 độ
      const animT = (Math.sin(worldTime * 0.065) + 1) * 0.5;
      const phoneAng = -animT * (Math.PI / 2);
      ctx.save();
      ctx.translate(panel.x + panel.w / 2, panel.y + 62);
      // Cung mũi tên vàng dẫn xoay
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 36, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.rotate(phoneAng);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2.2;
      roundedRect(-15, -26, 30, 52, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      roundedRect(-11, -20, 22, 36, 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(0, 21, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 17px Arial";
      ctx.fillText("XOAY NGANG MÀN HÌNH", W / 2, panel.y + 114);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "12px Arial";
      ctx.fillText("Chế độ Bật Nảy mở rộng góc camera xa chuẩn", W / 2, panel.y + 136);
      ctx.fillText("Bouncemasters khi chơi ngang trên điện thoại!", W / 2, panel.y + 153);

      // Nút khóa ngang & toàn màn hình
      ctx.fillStyle = "#0284c7";
      roundedRect(lockBtn.x, lockBtn.y, lockBtn.w, lockBtn.h, 12);
      ctx.fill();
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px Arial";
      ctx.fillText("🔄 KHÓA NGANG & TOÀN MÀN HÌNH", lockBtn.x + lockBtn.w / 2, lockBtn.y + lockBtn.h / 2);

      // Nút phụ chơi dọc
      ctx.fillStyle = "rgba(51, 65, 85, 0.7)";
      roundedRect(skipBtn.x, skipBtn.y, skipBtn.w, skipBtn.h, 10);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 12px Arial";
      ctx.fillText("Tiếp tục chơi dọc", skipBtn.x + skipBtn.w / 2, skipBtn.y + skipBtn.h / 2);

      ctx.restore();
    }

    function drawDiveUpgradeControls() {
      if (selectedMode !== "diveBounce") return;
      const showBtn = (state === "playing" && divePhase === "aiming") || state === "over";
      if (!showBtn || diveUpgradeModalOpen) return;

      const btn = getDiveUpgradeToggleRect();
      const hasCoin = canAffordAnyDiveUpgrade();
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      roundedRect(btn.x, btn.y, btn.w, btn.h, 18);
      ctx.fill();
      ctx.strokeStyle = hasCoin ? "#fde047" : "#64748b";
      ctx.lineWidth = hasCoin ? 2 : 1.4;
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12.5px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚙ NÂNG CẤP", btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);

      if (hasCoin) {
        const pulseR = 4.5 + Math.sin(worldTime * 0.25) * 1.2;
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(btn.x + btn.w - 14, btn.y + 10, pulseR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawDiveUpgradeModal() {
      if (!diveUpgradeModalOpen || selectedMode !== "diveBounce") return;
      const modal = getDiveUpgradeModalRects();
      const { panel, closeBtn, rows } = modal;

      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.68)";
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#0f172a";
      roundedRect(panel.x, panel.y, panel.w, panel.h, 18);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 15px Arial";
      ctx.fillText("⚙ NÂNG CẤP ĐẠI BÁC", panel.x + 16, panel.y + 26);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 11.5px Arial";
      ctx.fillText("🪙 " + wallet + " xu", panel.x + 16, panel.y + 45);

      // Nút đóng X
      ctx.fillStyle = "#334155";
      roundedRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 8);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillText("✕", closeBtn.x + closeBtn.w / 2, closeBtn.y + closeBtn.h / 2);

      for (const row of rows) {
        const lv = diveUpgrades[row.key] || 1;
        const isMax = lv >= 5;
        const cost = isMax ? 0 : DIVE_UPGRADE_COSTS[lv - 1];
        const canBuy = !isMax && wallet >= cost;

        ctx.fillStyle = "#1e293b";
        roundedRect(row.x, row.y, row.w, row.h, 12);
        ctx.fill();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 12.5px Arial";
        ctx.fillText(row.icon + " " + row.title + " (Lv." + lv + "/5)", row.x + 10, row.y + 18);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "10.5px Arial";
        ctx.fillText(row.desc, row.x + 10, row.y + 34);

        // Thanh tiến độ 5 ô
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = b < lv ? "#38bdf8" : "#334155";
          roundedRect(row.x + 10 + b * 22, row.y + 44, 18, 5, 2.5);
          ctx.fill();
        }

        const btn = row.btn;
        ctx.fillStyle = isMax ? "#065f46" : (canBuy ? "#f59e0b" : "#334155");
        roundedRect(btn.x, btn.y, btn.w, btn.h, 9);
        ctx.fill();
        ctx.fillStyle = isMax ? "#6ee7b7" : (canBuy ? "#0f172a" : "#94a3b8");
        ctx.font = "bold 11.5px Arial";
        ctx.textAlign = "center";
        ctx.fillText(isMax ? "MAX" : (cost + " xu"), btn.x + btn.w / 2, btn.y + btn.h / 2);
      }
      ctx.restore();
    }

    function drawDiveBounceHUD() {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px Arial";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
      const distTxt = Math.floor(diveDistance) + "m";
      ctx.strokeText(distTxt, W / 2, 108);
      ctx.fillText(distTxt, W / 2, 108);

      const brokenRecord = diveRunStartBest > 0 && diveDistance > diveRunStartBest;
      const subTxt = brokenRecord
        ? "🏆 KỶ LỤC MỚI!"
        : (bestScore > 0 ? "KỶ LỤC " + bestScore + "m" : "BẬT NẢY • " + getMap().name);
      ctx.font = "bold 11.5px Arial";
      ctx.lineWidth = 3;
      ctx.strokeText(subTxt, W / 2, 126);
      ctx.fillStyle = brokenRecord ? "#fde047" : "#cbd5e1";
      ctx.fillText(subTxt, W / 2, 126);

      if (divePhase === "flying") {
        ctx.textAlign = "left";
        ctx.font = "bold 12px Arial";
        const spdTxt = "⚡ " + diveVx.toFixed(1);
        ctx.strokeText(spdTxt, 18, 84);
        ctx.fillStyle = diveVx >= 14.5 ? "#f97316" : "#38bdf8";
        ctx.fillText(spdTxt, 18, 84);

        const altM = Math.max(0, Math.round((groundY - bird.y) / 14));
        if (altM > 5) {
          ctx.textAlign = "right";
          const altTxt = "▲ " + altM + "m";
          ctx.strokeText(altTxt, W - 18, 84);
          ctx.fillStyle = "#e0f2fe";
          ctx.fillText(altTxt, W - 18, 84);
        }
      }

      if (diveRocketTimer > 0 || bounceCombo >= 1 || diveVx >= 14.5) {
        ctx.textAlign = "center";
        ctx.font = "bold 13px Arial";
        const statusTxt = diveRocketTimer > 0
          ? "🚀 SIÊU TÊN LỬA (" + Math.ceil(diveRocketTimer / 60) + "s)"
          : (diveVx >= 14.5 ? "⚡ SIÊU THANH" + (bounceCombo >= 1 ? " • COMBO x" + bounceCombo : "") : "🔥 COMBO x" + bounceCombo);
        ctx.strokeText(statusTxt, W / 2, 146);
        ctx.fillStyle = diveRocketTimer > 0 ? "#fde047" : (diveVx >= 14.5 ? "#f97316" : "#38bdf8");
        ctx.fillText(statusTxt, W / 2, 146);
      }
      ctx.restore();
    }

    function drawBossHUD() {
      if (!boss) return;

      const barW = 280;
      const barH = 14;
      const barX = Math.round(W / 2 - barW / 2);
      const barY = 74;

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 13px Arial";
      ctx.fillText(boss.name + "  •  VÒNG " + boss.round, W / 2, barY - 5);

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      roundedRect(barX - 2, barY - 2, barW + 4, barH + 4, 8);
      ctx.fill();

      const hpPct = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
      if (hpPct > 0) {
        const typeIndex = (boss.round - 1) % BOSS_TYPES.length;
        const bossColor = BOSS_TYPES[typeIndex]?.color || "#38bdf8";
        ctx.fillStyle = bossColor;
        roundedRect(barX, barY, barW * hpPct, barH, 6);
        ctx.fill();
      }

      ctx.strokeStyle = "#ffffff66";
      ctx.lineWidth = 1.5;
      roundedRect(barX, barY, barW, barH, 6);
      ctx.stroke();

      ctx.font = "bold 10px Arial";
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.fillText(Math.max(0, Math.ceil(boss.hp)) + " / " + boss.maxHp, W / 2, barY + barH / 2);

      // Thanh Nộ (Graze / Overdrive)
      const rageW = 200;
      const rageH = 6;
      const rageX = Math.round(W / 2 - rageW / 2);
      const rageY = 95;

      ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
      roundedRect(rageX - 1, rageY - 1, rageW + 2, rageH + 2, 4);
      ctx.fill();

      if (overdriveTimer > 0) {
        const odPct = Math.max(0, Math.min(1, overdriveTimer / 240));
        ctx.fillStyle = "#38bdf8";
        roundedRect(rageX, rageY, rageW * odPct, rageH, 3);
        ctx.fill();
      } else {
        const ragePct = Math.max(0, Math.min(1, bossRage / 100));
        if (ragePct > 0) {
          ctx.fillStyle = "#f59e0b";
          roundedRect(rageX, rageY, rageW * ragePct, rageH, 3);
          ctx.fill();
        }
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1;
      roundedRect(rageX, rageY, rageW, rageH, 3);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "bold 12px Arial";
      ctx.fillStyle = "#fde047";
      ctx.fillText("HẠ BOSS: " + score, 18, 84);

      ctx.textAlign = "right";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("CẤP ĐỘ: " + getLevel().name, W - 18, 84);
    }

    function updateStreetLight(dt) {
      if (selectedMap !== "metroStreet") return;
      if (!window.RogueCore.isMapMechanicActive(selectedMode) && selectedMode !== "tapGlide") return;
      streetLightTimer -= dt;
      if (streetLightTimer <= 0) {
        if (streetLightPhase === "green") {
          streetLightPhase = "yellow";
          streetLightTimer = 72;
          streetNextPhase = "red";
        } else if (streetLightPhase === "red") {
          streetLightPhase = "yellow";
          streetLightTimer = 72;
          streetNextPhase = "green";
        } else {
          streetLightPhase = streetNextPhase;
          streetLightTimer = streetNextPhase === "green" ? 420 : 330;
        }
      }
    }

    function update(dt) {
      worldTime += dt;
      updateAmbient(dt);

      if (rogueRestartLock > 0) {
        rogueRestartLock = Math.max(0, rogueRestartLock - dt);
      }

      if (state === "rogueDraft" && rogueInputLock > 0) {
        rogueInputLock = Math.max(0, rogueInputLock - dt);
      }

      if (screenShake > 0) screenShake = Math.max(0, screenShake - 0.8 * dt);
      if (portalFlash > 0) portalFlash = Math.max(0, portalFlash - 0.045 * dt);
      if (transformFlash > 0) transformFlash = Math.max(0, transformFlash - (1 / 15) * dt);
      if (postFxPulse > 0) postFxPulse = Math.max(0, postFxPulse - 0.065 * dt);
      if (flapPulse > 0) flapPulse = Math.max(0, flapPulse - 0.06 * dt);
      if (unlockBanner) {
        unlockBanner.timer -= dt;
        if (unlockBanner.timer <= 0) unlockBanner = null;
      }

      if (state === "menu" && equippedSkin === "pixelOverlord") {
        pixelEraTimer += dt;
        if (pixelEraTimer >= 180) {
          pixelEraTimer = 0;
          const nextIdx = (PIXEL_ERAS.indexOf(skinForms.pixelOverlord) + 1) % PIXEL_ERAS.length;
          skinForms.pixelOverlord = PIXEL_ERAS[nextIdx];
        }
      } else if (state === "shop") {
        const regularPages = getRegularShopPages();
        if (shopPage >= regularPages && specialSkins[shopPage - regularPages] === "pixelOverlord") {
          pixelEraTimer += dt;
          if (pixelEraTimer >= 180) {
            pixelEraTimer = 0;
            const nextIdx = (PIXEL_ERAS.indexOf(skinForms.pixelOverlord) + 1) % PIXEL_ERAS.length;
            skinForms.pixelOverlord = PIXEL_ERAS[nextIdx];
          }
        }
      }

      if (state === "ready") {
        const readyBaseY = rogueWaitingResume ? rogueResumeBaseY : Math.round(groundY * 0.48);
        bird.y = readyBaseY + Math.sin(worldTime * 0.08) * 7;
        bird.rotation = 0;
        if (!rogueWaitingResume) {
          groundOffset = (groundOffset + 1.2 * dt) % GROUND_TILE_W;
        }
        return;
      }

      if (state === "dying") {
        if (hitStopTimer > 0) {
          hitStopTimer = Math.max(0, hitStopTimer - dt);
          deathFlash = Math.max(0, deathFlash - 0.14 * dt);
          return;
        }

        deathFlash = Math.max(0, deathFlash - 0.12 * dt);

        if (deathBird) {
          if (deathBird.mode === "bounce") {
            deathBird.x += deathBird.vx * dt;
            deathBird.vy += 0.28 * dt;
            deathBird.y += deathBird.vy * dt;
            deathBird.rot += deathBird.rotSpeed * dt;
            deathBird.alpha = Math.max(0, deathBird.alpha - 0.045 * dt);
          } else if (deathBird.mode === "vaporize") {
            deathBird.x += deathBird.vx * dt;
            deathBird.alpha = Math.max(0, deathBird.alpha - 0.14 * dt);
          }
        }

        deathTimer -= dt;
        if (deathTimer <= 0) {
          deathBird = null;
          state = "over";
        }
      }

      const activeSkin = skins[equippedSkin];

      if (state === "playing") {
        effectTimer += dt;
        const interval =
          activeSkin.tier >= 8 ? 1.5 :
          activeSkin.tier >= 6 ? 1.8 :
          activeSkin.tier >= 4 ? 2.1 :
          activeSkin.tier >= 2 ? 2.6 :
          activeSkin.tier >= 1 ? 3.2 : 5.5;

        if (effectTimer >= interval) {
          effectTimer = 0;
          emitSkinTrailParticle(activeSkin);
        }

        if (equippedSkin === "pixelOverlord") {
          pixelEraTimer += dt;
          if (pixelEraTimer >= 480) {
            pixelEraTimer = 0;
            const nextIdx = (PIXEL_ERAS.indexOf(skinForms.pixelOverlord) + 1) % PIXEL_ERAS.length;
            skinForms.pixelOverlord = PIXEL_ERAS[nextIdx];
            saveSkinForms();
            screenShake = 5;
            transformFlash = 0.7;
            const eraCfg = PIXEL_ERA_CONFIG[skinForms.pixelOverlord];
            transformFlashColor = eraCfg.body1;

            particles.push({
              x: bird.x, y: bird.y, vx: 0, vy: 0,
              life: 22, maxLife: 22, color: eraCfg.body1, kind: "pixelShockwave", size: 16
            });
            const pColors = [eraCfg.body1, eraCfg.body2];
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2;
              const spd = 2.0 + Math.random() * 2.0;
              particles.push({
                x: bird.x, y: bird.y,
                vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
                life: 24 + Math.random() * 10, maxLife: 34,
                color: pColors[i % pColors.length],
                kind: "pixel", size: 4
              });
            }
            floatingTexts.push({
              x: bird.x, y: bird.y - 25,
              text: eraCfg.text,
              color: eraCfg.body1,
              life: 55, maxLife: 55, vy: -1.2
            });
          }
        }

        if (activeSkin.afterimage) {
          afterimageTimer += dt;
          if (afterimageTimer >= 4.0) {
            afterimageTimer = 0;
            let aiColor = activeSkin.afterimage;
            if (equippedSkin === "immortalPhoenix") {
              aiColor = phoenixForm === "azure" ? "#38bdf8" : "#ea580c";
            } else if (equippedSkin === "symbioteWeaver") {
              aiColor = skinForms.symbioteWeaver === "venom" ? "#581c87" : "#dc2626";
            } else if (equippedSkin === "bladeSovereign") {
              aiColor = skinForms.bladeSovereign === "abyssal" ? "#b91c1c" : "#eab308";
            } else if (equippedSkin === "pixelOverlord") {
              const curEra = skinForms.pixelOverlord || "8bit";
              aiColor = PIXEL_ERA_CONFIG[curEra]?.afterimage || "#8bac0f";
            }
            afterimages.push({
              x: bird.x,
              y: bird.y,
              rotation: bird.rotation,
              life: 16,
              maxLife: 16,
              color: aiColor,
              skinId: equippedSkin
            });
          }
        }
      }

      const speedForTrail = state === "playing" ? currentPipeSpeed() : 1.2;
      if (state === "playing") {
        birdRibbonTrail.push({ x: bird.x - 8, y: bird.y });
        if (birdRibbonTrail.length > 16) birdRibbonTrail.shift();
      } else if (birdRibbonTrail.length > 0) {
        birdRibbonTrail.shift();
      }
      for (const pt of birdRibbonTrail) {
        pt.x -= speedForTrail * 0.92 * dt;
      }
      for (const ai of afterimages) {
        ai.x -= speedForTrail * 0.8 * dt;
        ai.life -= dt;
      }
      afterimages = afterimages.filter(ai => ai.life > 0);
      if (afterimages.length > 20) {
        afterimages.splice(0, afterimages.length - 20);
      }

      for (const particle of particles) {
        if (particle.gravity) {
          particle.vy = (particle.vy || 0) + particle.gravity * dt;
        }
        if (particle.rotSpeed) {
          particle.rot = (particle.rot || 0) + particle.rotSpeed * dt;
        }

        if (particle.kind === "shockwave" || particle.kind === "timeRing" || particle.kind === "pixelShockwave") {
          particle.size += 3.5 * dt;
        } else if (particle.kind === "implosion") {
          particle.size = Math.max(2, particle.size - 2.3 * dt);
        } else if (particle.kind === "phoenixWingBurst" || particle.kind === "webBurst" || particle.kind === "symbioteLash") {
          particle.x += particle.vx * dt;
          particle.size += 0.04 * dt;
        } else if (
          particle.kind === "cyberMatrixGrid" || particle.kind === "cyberDarkRift" ||
          particle.kind === "kitsunePetalSeal" || particle.kind === "crimsonMoonSlash" ||
          particle.kind === "seraphHaloBurst" || particle.kind === "infernoCrackBurst" ||
          particle.kind === "taijiWaveBurst" || particle.kind === "voidFangTear" ||
          particle.kind === "shinobiWindVortex" || particle.kind === "shogunInkCleave" ||
          particle.kind === "horusSunGlyph" || particle.kind === "anubisSoulVortex"
        ) {
          particle.x += (particle.vx || 0) * dt;
          particle.y += (particle.vy || 0) * dt;
          particle.size += 0.045 * dt;
          particle.rot = (particle.rot || 0) + 0.08 * dt;
        } else if (particle.kind === "inkCloud" || particle.kind === "smoke") {
          particle.x += (particle.vx || 0) * dt;
          particle.y += (particle.vy || 0) * dt;
          particle.size += 0.38 * dt;
        } else if (particle.kind === "bladeCross") {
          particle.x += particle.vx * dt;
          particle.size += 0.5 * dt;
        } else {
          particle.x += particle.vx * dt;
          particle.y += particle.vy * dt;
        }
        particle.life -= dt;
      }
      particles = particles.filter(particle => particle.life > 0);
      const maxParticles = (state === "dying") ? 220 : 160;
      if (particles.length > maxParticles) {
        particles.splice(0, particles.length - maxParticles);
      }

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      const mapMech = window.RogueCore.isMapMechanicActive(selectedMode);
      if (mapMech && state === "playing" && selectedMap === "clockworkRealm") {
        rewindSampleTimer += dt;
        if (rewindSampleTimer >= 2) {
          rewindSampleTimer = 0;
          rewindHistory.push({ y: bird.y, velocity: bird.velocity, rotation: bird.rotation });
          if (rewindHistory.length > 50) rewindHistory.shift();
        }
      }

      if (state === "menu" || state === "shop") {
        bird.y = Math.round(groundY * 0.48) + Math.sin(worldTime * 0.07) * 8;
        if (state === "menu") {
          bird.x += 1.6 * dt;
          if (bird.x > W + 40) bird.x = -40;
        }
        groundOffset = (groundOffset + 1.2 * dt) % GROUND_TILE_W;
        return;
      }

      if (state !== "playing") return;
      if (needsDiveLandscapeRotate()) return;

      if (shieldInvuln > 0) shieldInvuln -= dt;
      if (magnetTimer > 0) magnetTimer -= dt;
      if (hyperTimer > 0) hyperTimer -= dt;
      if (shrinkTimer > 0) shrinkTimer -= dt;
      if (slowMoTimer > 0) slowMoTimer -= dt;
      updateStreetLight(dt);

      const speed = currentPipeSpeed();
      const physics = currentPhysics();

      if (bonusPhase === "portal") {
        updatePortalPhase(dt, physics, speed);
        return;
      }

      if (bonusPhase === "active") {
        updateActiveBonus(dt, physics, speed);
        return;
      }

      // ---- Chơi bình thường / Boss Raid / Vượt Hầm ----
      const isSlowMo = selectedMap === "clockworkRealm" && slowMoTimer > 0 && window.RogueCore.isMapMechanicActive(selectedMode);
      const isTapSlow = selectedMode === "tapGlide" && selectedMap === "clockworkRealm" && tunnelSlowTimer > 0;
      const simDt = isSlowMo ? dt * 0.55 : (isTapSlow ? dt * 0.65 : dt);
      groundOffset = (groundOffset + speed * simDt) % GROUND_TILE_W;

      // Cập nhật trạng thái nhấn giữ & vật lý bay / lướt (tapGlide)
      if (isHoldingInput) {
        holdDuration += dt;
      }
      const isGliding =
        selectedMode === "tapGlide" &&
        isHoldingInput &&
        holdDuration >= GLIDE_HOLD_FRAMES;

      if (mapMech && selectedMap === "cyberCity" && cyberWarpPipesLeft > 0) {
        // Bỏ qua trọng lực để chim bay ngang ổn định tại độ cao hiện tại
        bird.velocity = 0;
        bird.rotation = 0;
      } else if (isGliding) {
        const inActiveGust = gusts.some(g => bird.x > g.x && bird.x < g.x + g.width);
        if (!inActiveGust) {
          // 1. Hãm nhanh đà vỗ cánh đi lên để vào trạng thái lướt phẳng ngay
          if (bird.velocity < 0) {
            bird.velocity *= Math.pow(0.68, simDt);
            if (bird.velocity > -0.15) bird.velocity = 0;
          } else {
            // 2. Trọng lực siêu nhẹ & giới hạn rơi chậm giúp lướt xuyên hầm dài ổn định (Thiên Đường nhẹ hơn 15%)
            const glideGravScale = (selectedMap === "heaven" ? 0.085 : 0.10);
            bird.velocity += physics.gravity * glideGravScale * simDt;
            bird.velocity = Math.min(bird.velocity, 0.38);
          }
        }
        bird.rotation += (0.04 - bird.rotation) * Math.min(1, 0.25 * simDt); // Nội suy góc nằm ngang êm
        if (Math.random() < 0.55) {
          particles.push({
            x: bird.x - 12 - Math.random() * 8,
            y: bird.y + (Math.random() - 0.5) * 16,
            vx: -3.8 - Math.random() * 2,
            vy: (Math.random() - 0.5) * 0.4,
            life: 14 + Math.random() * 8,
            maxLife: 22,
            color: "#ffffffdd",
            kind: "windStreak",
            size: 1.5 + Math.random() * 0.8
          });
        }
      } else if (selectedMode === "diveBounce") {
        if (divePhase === "flying") {
          if (diveRocketTimer > 0) {
            bird.velocity *= Math.pow(0.88, simDt);
            bird.rotation = 0;
          } else {
            const cfg = DIVE_BOUNCE_SETTINGS[selectedLevel] || DIVE_BOUNCE_SETTINGS.normal;
            bird.velocity += cfg.gravity * simDt;
            const maxFall = diveSlamActive ? 17.5 : 11.5;
            bird.velocity = Math.min(bird.velocity, maxFall);
            bird.rotation = diveSlamActive
              ? 0.78
              : Math.min(0.85, Math.max(-0.6, bird.velocity * 0.08));
          }
        }
      } else {
        // Vật lý rơi bình thường khi không lướt
        bird.velocity += physics.gravity * simDt;
        bird.velocity = Math.min(bird.velocity, physics.maxFallSpeed);
        bird.rotation = Math.min(
          0.85,
          Math.max(-0.5, bird.velocity * 0.09)
        );
      }

      bird.y += bird.velocity * simDt;
      if (devMode && selectedMode !== "diveBounce") {
        clampBirdToPlayArea();
      }

      if (selectedMode === "bossRaid") {
        updateBossRaid(dt, physics, speed);
      } else if (selectedMode === "tapGlide") {
        updateTapGlide(dt, physics, speed);
      } else if (selectedMode === "diveBounce") {
        updateDiveBounce(dt, physics, speed);
      } else {
        // Classic & Roguelike mode: pipes, coins, updrafts, meteors, fish schools
        const effRadius = getEffectiveBirdRadius();

        if (selectedMode === "roguelike") {
          if (rogueGoldRushTimer > 0) rogueGoldRushTimer = Math.max(0, rogueGoldRushTimer - dt);
          if (rogueFreezeHazardTimer > 0) rogueFreezeHazardTimer = Math.max(0, rogueFreezeHazardTimer - dt);

          if (getRogueLv("regenShield") > 0 && !rogueHasShield) {
            rogueShieldTimer -= dt;
            if (rogueShieldTimer <= 0) {
              rogueHasShield = true;
              rogueShieldTimer = getRogueLv("regenShield") >= 2 ? 720 : 1080;
              screenShake = 4;
              particles.push({
                x: bird.x, y: bird.y, vx: 0, vy: 0,
                life: 20, maxLife: 20, color: "#38bdf8", kind: "shockwave", size: 20
              });
              floatingTexts.push({
                x: bird.x, y: bird.y - 20,
                text: "🛡 HỒI KHIÊN", color: "#38bdf8", life: 42, maxLife: 42, vy: -1
              });
              triggerMythicFortressBurst();
            }
          }

          if (getRogueLv("pipeBreaker") > 0) {
            rogueBreakerTimer -= dt;
            if (rogueBreakerTimer <= 0) {
              let targetPipe = null;
              let minDist = Infinity;
              for (const p of pipes) {
                if (!p.broken && p.x > bird.x + 20) {
                  const d = p.x - bird.x;
                  if (d < minDist) {
                    minDist = d;
                    targetPipe = p;
                  }
                }
              }
              if (targetPipe) {
                spawnPipeBreakerProjectile(targetPipe);
                rogueBreakerTimer = getRogueLv("pipeBreaker") >= 2 ? 390 : 600;
              }
            }
          }

          if (roguePhaseTimer > 0) {
            roguePhaseTimer -= dt;
            const ghostRate = getRogueLv("mythicPhantomSpeed") > 0 ? 0.75 : 0.28;
            if (Math.random() < ghostRate) {
              particles.push({
                x: bird.x - 8 + Math.random() * 16,
                y: bird.y - 8 + Math.random() * 16,
                vx: -1.4, vy: (Math.random() - 0.5) * 0.8,
                life: 14, maxLife: 14, color: getRogueLv("mythicPhantomSpeed") > 0 ? (Math.random() < 0.5 ? "#38bdf8" : "#c084fc") : "#c084fc", kind: "ghost", size: 3
              });
            }
          }

          // Luân Đao Hộ Thể gọt khe ống (tăng bán kính nếu có Bão Kiếm)
          if (getRogueLv("sawbladeOrbit") > 0) {
            const reachR = getRogueLv("mythicBladeStorm") > 0 ? 55 : 38;
            for (const p of pipes) {
              if (!p.broken && !p.shaved && p.x <= bird.x + reachR && p.x + pipeWidth >= bird.x - 15) {
                p.shaved = true;
                p.gap += 28;
                p.gapY -= 14;
                makeParticles(p.x, p.gapY, "#fb923c", "spark", 5);
                makeParticles(p.x, p.gapY + p.gap, "#ffffff", "spark", 5);
                makeParticles(p.x + pipeWidth, p.gapY, "#fb923c", "spark", 5);
                makeParticles(p.x + pipeWidth, p.gapY + p.gap, "#ffffff", "spark", 5);
                floatingTexts.push({
                  x: p.x + pipeWidth / 2,
                  y: p.gapY + p.gap / 2,
                  text: "⚙️ GỌT KHE!",
                  color: "#38bdf8",
                  life: 40,
                  maxLife: 40,
                  vy: -1.0
                });
              }
            }
          }

          // Phân Thân Vệ Sĩ & Quân Đoàn Ảnh Ảo hồi sinh & bám vị trí
          if (rogueCloneRespawnTimer > 0) {
            rogueCloneRespawnTimer -= dt;
            if (rogueCloneRespawnTimer <= 0) {
              rogueCloneAlive = true;
              floatingTexts.push({ x: bird.x, y: bird.y - 25, text: "👥 PHÂN THÂN HỒI SINH!", color: "#38bdf8", life: 45, maxLife: 45, vy: -1.0 });
            }
          }
          if (rogueClone2RespawnTimer > 0) {
            rogueClone2RespawnTimer -= dt;
            if (rogueClone2RespawnTimer <= 0) {
              rogueClone2Alive = true;
              floatingTexts.push({ x: bird.x, y: bird.y - 25, text: "👥 PHÂN THÂN 2 HỒI SINH!", color: "#38bdf8", life: 45, maxLife: 45, vy: -1.0 });
            }
          }
          if (getRogueLv("mythicShadowLegion") > 0) {
            const targetClone1Y = bird.y - 42;
            const targetClone2Y = bird.y + 42;
            rogueCloneY += (targetClone1Y - rogueCloneY) * 0.16 * dt;
            rogueClone2Y += (targetClone2Y - rogueClone2Y) * 0.16 * dt;
          } else if (getRogueLv("mirrorClone") > 0) {
            const targetCloneY = bird.y < groundY * 0.5 ? bird.y + 42 : bird.y - 42;
            rogueCloneY += (targetCloneY - rogueCloneY) * 0.14 * dt;
          }

          if (playerProjectiles.length > 0) {
            updateRogueProjectiles(dt);
            if (state !== "playing") return;
          }
        }
        spawnDistance += speed * simDt;

        // Quản lý Lướt Dữ Liệu Cyberpunk (cyberWarp) & Mất điện Cyberpunk
        if (mapMech && selectedMap === "cyberCity") {
          if (cyberWarpPipesLeft > 0) {
            cyberWarpTimer -= dt;
            if (cyberWarpTimer <= 0) {
              cyberWarpPipesLeft = 0;
              bird.velocity = -2.5;
              shieldInvuln = 36;
            }
            if (Math.floor(worldTime) % 2 === 0) {
              afterimages.push({
                x: bird.x,
                y: bird.y,
                rotation: 0,
                life: 14,
                maxLife: 14,
                color: Math.random() < 0.5 ? "#06b6d4" : "#ec4899",
                isGlitch: true,
                skinId: equippedSkin
              });
            }
          }

          blackoutCooldown -= dt;
          if (blackoutCooldown <= 0) {
            blackoutTimer = 150; // 2.5s @ 60fps
            blackoutCooldown = 840 + Math.random() * 240; // 14–18s
          }
          if (blackoutTimer > 0) {
            blackoutTimer -= dt;
          }
        }

        if (spawnDistance >= getLevel().spacing) {
          spawnDistance -= getLevel().spacing;
          addPipe();
        }

        if (mapMech && selectedMap === "hell") {
          updraftSpawnTimer -= dt;
          if (updraftSpawnTimer <= 0) {
            updraftSpawnTimer = 170 + Math.random() * 110;
            updrafts.push({ x: W + 40, width: 56 });
          }
        }

        // Trạm Không Gian: sinh Thiên Thạch có Safe-Corridor Check & tia laser cảnh báo 1.2s
        if (mapMech && selectedMap === "spaceStation") {
          meteorSpawnTimer -= dt;
          if (meteorSpawnTimer <= 0) {
            const warnTimer = 72;
            const spawnX = W + 25;
            const vx = -6.4;
            const currentSpd = currentPipeSpeed();
            const tTotal = warnTimer + (spawnX - bird.x) / Math.abs(vx);
            const flightTimeAfterWarn = tTotal - warnTimer;

            let chosenStartY = null;
            let chosenVy = 2.3 + Math.random() * 1.1;

            // Thử tối đa 5 lần chọn startY mới nằm ngoài vùng khe ống
            for (let attempt = 0; attempt < 5; attempt++) {
              const testVy = 2.3 + Math.random() * 1.1;
              const testStartY = 40 + Math.random() * 170;
              const yHit = testStartY + testVy * flightTimeAfterWarn;

              let conflict = false;
              for (const pipe of pipes) {
                if (pipe.broken) continue;
                const predPipeX = pipe.x - currentSpd * tTotal;
                if (predPipeX >= bird.x - 90 && predPipeX <= bird.x + 90) {
                  if (yHit >= pipe.gapY - 25 && yHit <= pipe.gapY + pipe.gap + 25) {
                    conflict = true;
                    break;
                  }
                }
              }

              if (!conflict) {
                chosenStartY = testStartY;
                chosenVy = testVy;
                break;
              }
            }

            if (chosenStartY === null) {
              meteorSpawnTimer = 45; // Hoãn spawn để đợi khoảng trống giữa 2 trụ
            } else {
              meteorSpawnTimer = 260 + Math.random() * 160;
              meteors.push(createMeteor(spawnX, chosenStartY, vx, chosenVy, warnTimer));
            }
          }
        }

        // Map Đáy Đại Dương: Đàn cá ngược chiều (không gây sát thương)
        if (mapMech && selectedMap === "abyssalSea") {
          fishSpawnTimer -= dt;
          if (fishSpawnTimer <= 0 && fishWarnTimer <= 0) {
            fishWarnY = 150 + Math.random() * (groundY - 300);
            fishWarnTimer = 60; // 1.0s @ 60fps
            const cfg = FISH_CONFIG[selectedLevel] || FISH_CONFIG.normal;
            fishSpawnTimer = cfg.minSpawn + Math.random() * (cfg.maxSpawn - cfg.minSpawn);
          }

          if (fishWarnTimer > 0) {
            fishWarnTimer -= dt;
            // Cứ mỗi ~4 frame, sinh 1–2 hạt bubble dọc mép trái x: 4..26, y: fishWarnY ± 90 bay nhanh về phía phải (vx: 1.5..3.0)
            if (Math.random() < 0.45) {
              const count = 1 + (Math.random() < 0.5 ? 1 : 0);
              for (let b = 0; b < count; b++) {
                ambientParticles.push({
                  x: 4 + Math.random() * 22,
                  y: Math.max(20, Math.min(groundY - 20, fishWarnY + (Math.random() - 0.5) * 180)),
                  vx: 1.5 + Math.random() * 1.5,
                  vy: (Math.random() - 0.5) * 0.8,
                  size: 2.0 + Math.random() * 2.5,
                  life: 30 + Math.random() * 20,
                  maxLife: 50,
                  kind: "bubble"
                });
              }
            }
            if (fishWarnTimer <= 0) {
              spawnFishSchool(fishWarnY);
            }
          }
        }

        // Cập nhật vị trí & ma sát đàn cá
        for (const f of fishList) {
          f.x += (f.vx + f.scatterVx) * dt;
          f.baseY += f.scatterVy * dt;
          f.baseY = Math.max(45, Math.min(groundY - 35, f.baseY));
          f.y = f.baseY + Math.sin(worldTime * f.waveFreq + f.phase) * f.waveAmp;
          const decay = Math.pow(0.90, dt);
          f.scatterVx *= decay;
          f.scatterVy *= decay;
        }
        fishList = fishList.filter(f => f.x <= W + 80);

        if (mapMech) {
          for (const u of updrafts) {
            u.x -= speed * dt;
            if (bird.x > u.x && bird.x < u.x + u.width) {
              bird.velocity -= 0.38 * dt;
            }
          }
          updrafts = updrafts.filter(u => u.x + u.width > -80);

          // Vòng gió Thiên Đường
          for (const ring of windRings) {
            ring.x -= speed * dt;
            if (!ring.used) {
              const dist = Math.hypot(bird.x - ring.x, bird.y - ring.y);
              if (dist < ring.radius + bird.radius) {
                ring.used = true;
                magnetTimer = 120;
                makeParticles(ring.x, ring.y, "#9bf6ff", "star", 16);
              }
            }
          }
          windRings = windRings.filter(r => !r.used && r.x > -80);

          // Cổng Gia Tốc Trạm Không Gian
          for (const gate of hyperGates) {
            gate.x -= speed * dt;
            gate.y = gate.baseY + Math.sin(worldTime * 0.045 + gate.phase) * 34;
            if (!gate.used) {
              const dist = Math.hypot(bird.x - gate.x, bird.y - gate.y);
              if (dist < gate.radius + bird.radius) {
                gate.used = true;
                const hSet = HYPER_SETTINGS[selectedLevel] || HYPER_SETTINGS.normal;
                hyperTimer = hSet.timer;
                makeParticles(gate.x, gate.y, "#22d3ee", "royal", 18);
              }
            }
          }
          hyperGates = hyperGates.filter(g => !g.used && g.x > -80);

          // Cập nhật Thiên Thạch Trạm Không Gian
          for (const m of meteors) {
            if (m.warnTimer > 0) {
              m.warnTimer -= dt;
            } else {
              m.x += m.vx * dt;
              m.y += m.vy * dt;
              m.rot += (m.rotSpeed || 0.04) * dt;

              // Liên tục rải hạt ember và mảnh đá nhỏ phía sau trong lúc thiên thạch bay
              if (Math.random() < 0.8) {
                const backAngle = Math.atan2(-m.vy, -m.vx);
                const spread = (Math.random() - 0.5) * 0.7;
                const spd = 1.6 + Math.random() * 2.4;
                particles.push({
                  x: m.x + Math.cos(backAngle) * (m.radius * 0.75) + (Math.random() - 0.5) * 4,
                  y: m.y + Math.sin(backAngle) * (m.radius * 0.75) + (Math.random() - 0.5) * 4,
                  vx: Math.cos(backAngle + spread) * spd,
                  vy: Math.sin(backAngle + spread) * spd,
                  life: 16 + Math.random() * 10,
                  maxLife: 26,
                  color: Math.random() < 0.6 ? "#f97316" : (Math.random() < 0.5 ? "#fde047" : "#64748b"),
                  kind: Math.random() < 0.35 ? "pixel" : "ember",
                  size: 2.0 + Math.random() * 2.2
                });
              }

              const dist = Math.hypot(bird.x - m.x, bird.y - m.y);
              if (dist < effRadius + m.radius - 2) {
                if (devMode || shieldInvuln > 0) {
                  if (devMode) {
                    m.destroyed = true;
                    screenShake = 6;
                    makeParticles(m.x, m.y, "#94a3b8", "pixel", 10);
                  }
                  continue;
                }
                if (selectedMode === "roguelike" && roguePhaseTimer > 0) {
                  continue;
                }
                if (hyperTimer > 0) {
                  m.destroyed = true;
                  wallet += 2;
                  saveCollection();
                  screenShake = 8;
                  makeParticles(m.x, m.y, "#94a3b8", "pixel", 14);
                  makeParticles(m.x, m.y, "#22d3ee", "spark", 12);
                  makeParticles(m.x, m.y, "#a5f3fc", "star", 8);
                  particles.push({
                    x: m.x, y: m.y, vx: 0, vy: 0,
                    life: 20, maxLife: 20,
                    color: "#22d3ee", kind: "shockwave", size: 16
                  });
                  continue;
                }
                if (selectedMode === "roguelike" && applyRogueSurvival("meteor", null)) {
                  m.destroyed = true;
                  continue;
                }
                endGame();
                return;
              }
            }
          }
          meteors = meteors.filter(m => !m.destroyed && m.x > -80 && m.y < groundY + 30);

          // Đại Lộ Đô Thị: Vé Metro thưởng +3 xu & bật nhanh Đèn Xanh
          for (const t of metroTickets) {
            t.x -= speed * dt;
            t.rot += 0.05 * dt;
            if (!t.collected && Math.hypot(bird.x - t.x, bird.y - t.y) < effRadius + t.radius) {
              t.collected = true;
              wallet += 3;
              saveCollection();
              streetLightPhase = "green";
              streetLightTimer = 360;
              streetNextPhase = "red";
              makeParticles(t.x, t.y, "#22c55e", "star", 12);
              floatingTexts.push({ x: t.x, y: t.y - 18, text: "🎫 +3 XU • ĐÈN XANH!", color: "#4ade80", life: 44, maxLife: 44, vy: -1.0 });
            }
          }
          metroTickets = metroTickets.filter(t => !t.collected && t.x > -60);
        }

        for (const pipe of pipes) {
          pipe.x -= speed * simDt;

          if (pipe.isMoving) {
            if (rogueFreezeHazardTimer <= 0) {
              const minGapY = 95;
              const maxGapY = groundY - pipe.gap - 65;
              const nextY =
                pipe.baseGapY +
                Math.sin(worldTime * pipe.moveSpeed + pipe.movePhase) * pipe.moveAmp;
              pipe.gapY = Math.max(minGapY, Math.min(maxGapY, nextY));
            }
          }

          if (pipe.isBreathing) {
            const amp = selectedLevel === "easy" ? 18 : (selectedLevel === "hard" ? 32 : 26);
            const offset = Math.sin(worldTime * 0.045 + pipe.breathPhase) * amp;
            pipe.gap = pipe.baseGap + offset;
            pipe.gapY = pipe.centerY - pipe.gap / 2;
            pipe.isClosingNearMin = (offset < -amp * 0.5);
          }

          const overlapsX =
            !pipe.broken &&
            bird.x + effRadius > pipe.x &&
            bird.x - effRadius < pipe.x + pipeWidth;

          // Lướt Sát (GRAZE)
          if (overlapsX && !pipe.broken && !pipe.rogueGrazed) {
            const distTop = bird.y - effRadius - pipe.gapY;
            const distBottom = (pipe.gapY + pipe.gap) - (bird.y + effRadius);
            if (distTop >= 0 && distBottom >= 0 && (distTop < 20 || distBottom < 20)) {
              pipe.rogueGrazed = true;
              if (selectedMode === "roguelike" && getRogueLv("grazeCharge") > 0) {
                wallet += 1;
                saveCollection();
                const lv = getRogueLv("grazeCharge");
                const reduce = 120 * lv;
                rogueShieldTimer = Math.max(0, rogueShieldTimer - reduce);
                rogueBreakerTimer = Math.max(0, rogueBreakerTimer - reduce);
                makeParticles(bird.x, bird.y, "#fde047", "spark", 6);
                floatingTexts.push({
                  x: bird.x,
                  y: bird.y - 20,
                  text: "✨ GRAZE!",
                  color: "#fde047",
                  life: 36,
                  maxLife: 36,
                  vy: -1.0
                });

                // Bão Kiếm Hộ Thể (Mythic Blade Storm)
                if (getRogueLv("mythicBladeStorm") > 0) {
                  rogueThrownBlades.push({ x: bird.x + 20, y: bird.y, vx: 12, radius: 10, rot: 0 });
                  floatingTexts.push({
                    x: bird.x,
                    y: bird.y - 15,
                    text: "🌀 PHÓNG ĐAO!",
                    color: "#38bdf8",
                    life: 30,
                    maxLife: 30,
                    vy: -1.0
                  });
                }
              }
            }
          }

          const hitsPipe =
            overlapsX &&
            (
              bird.y - effRadius < pipe.gapY ||
              bird.y + effRadius > pipe.gapY + pipe.gap
            );

          if (mapMech && selectedMap === "cyberCity" && cyberWarpPipesLeft > 0 && !pipe.cyberWarped && pipe.x + pipeWidth < bird.x) {
            pipe.cyberWarped = true;
            pipe.glitchTimer = 18;
            cyberWarpPipesLeft--;
            makeParticles(pipe.x + pipeWidth / 2, bird.y, Math.random() < 0.5 ? "#06b6d4" : "#ec4899", "pixel", 10);
            floatingTexts.push({
              x: bird.x,
              y: bird.y - 20,
              text: "⚡ DATA WARP!",
              color: "#06b6d4",
              life: 30,
              maxLife: 30,
              vy: -1.0
            });
            if (cyberWarpPipesLeft <= 0) {
              cyberWarpTimer = 0;
              bird.velocity = -2.5;
              shieldInvuln = 36;
            }
          }

          if (!pipe.scored && pipe.x + pipeWidth < bird.x) {
            pipe.scored = true;
            const prevScore = score;
            let ptsEarned = 1;
            if (selectedMode === "roguelike" && getRogueLv("doubleScore") > 0) {
              ptsEarned = 2;
            }
            if (mapMech && selectedMap === "spaceStation" && hyperTimer > 0) {
              ptsEarned += 1;
              floatingTexts.push({
                x: bird.x,
                y: bird.y - 24,
                text: "⚡ +" + ptsEarned + " ĐIỂM!",
                color: "#22d3ee",
                life: 32,
                maxLife: 32,
                vy: -1.0
              });
            }
            if (mapMech && selectedMap === "metroStreet" && streetLightPhase === "green") {
              ptsEarned += 1;
              floatingTexts.push({
                x: bird.x,
                y: bird.y - 24,
                text: "🟢 +" + ptsEarned + " ĐIỂM!",
                color: "#4ade80",
                life: 28,
                maxLife: 28,
                vy: -1.0
              });
            }
            score += ptsEarned;

            if (selectedMode === "roguelike") {
              if (pipe.isGold && !pipe.goldAwarded) {
                pipe.goldAwarded = true;
                wallet += 5;
                saveCollection();
                score += 2;
                floatingTexts.push({
                  x: pipe.x + pipeWidth / 2,
                  y: pipe.gapY + pipe.gap / 2 - 25,
                  text: "🏆 +5 XU!",
                  color: "#fde047",
                  life: 50,
                  maxLife: 50,
                  vy: -1.2
                });
                makeParticles(pipe.x + pipeWidth / 2, pipe.gapY + pipe.gap / 2, "#fde047", "star", 12);
              }

              if (roguePhaseTimer > 0 && getRogueLv("mythicPhantomSpeed") > 0) {
                score += 2;
                floatingTexts.push({
                  x: bird.x,
                  y: bird.y - 20,
                  text: "⚡ x3 ĐIỂM!",
                  color: "#38bdf8",
                  life: 40,
                  maxLife: 40,
                  vy: -1.0
                });
              }

              // Đế Vương Vận Mệnh (mythicMidasKing)
              if (getRogueLv("mythicMidasKing") > 0 && Math.random() < 0.30) {
                score += 3;
                makeParticles(bird.x, bird.y, "#fde047", "star", 14);
                const spawnX = pipe.x + pipeWidth / 2;
                const spawnY = pipe.gapY + pipe.gap / 2;
                for (let j = 0; j < 2; j++) {
                  coins.push({
                    x: spawnX + (j - 0.5) * 20,
                    y: spawnY,
                    radius: 13,
                    phase: Math.random() * Math.PI * 2,
                    isFire: false,
                    isJackpot: true,
                    autoPull: true
                  });
                }
                floatingTexts.push({
                  x: bird.x,
                  y: bird.y - 30,
                  text: "👑 BẠO KÍCH +3!",
                  color: "#fde047",
                  life: 48,
                  maxLife: 48,
                  vy: -1.2
                });
              }

              roguePipesCleared++;
              if (getRogueLv("phaseDash") > 0) {
                roguePhaseCount++;
                if (roguePhaseCount >= 4) {
                  roguePhaseCount = 0;
                  roguePhaseTimer = Math.min(240, roguePhaseTimer + 132);
                  roguePhaseMaxTimer = Math.max(roguePhaseMaxTimer, roguePhaseTimer);
                  floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "👻 XUYÊN KHÔNG!", color: "#c084fc", life: 45, maxLife: 45, vy: -1 });
                }
              }

              // PhaseDash Lv.2 gộp từ phaseExtend
              if (getRogueLv("phaseDash") >= 2 && roguePhaseTimer > 0) {
                roguePhaseTimer = Math.min(240, roguePhaseTimer + 36);
                roguePhaseMaxTimer = Math.max(roguePhaseMaxTimer, roguePhaseTimer);
                onRoguePipeDestroyed(pipe, true);
                floatingTexts.push({
                  x: bird.x,
                  y: bird.y - 20,
                  text: "🌌 +0.6s XUYÊN KHÔNG!",
                  color: "#c084fc",
                  life: 40,
                  maxLife: 40,
                  vy: -1.0
                });
              }

              if (getRogueLv("midasTouch") > 0) {
                rogueMidasCount++;
                if (rogueMidasCount >= 5) {
                  rogueMidasCount = 0;
                  for (const c of coins) {
                    c.isJackpot = true;
                  }
                  const forwardPipe = pipes.find(p => p.x > bird.x + 20 && !p.broken);
                  if (forwardPipe) {
                    forwardPipe.isMidasPipe = true;
                  }
                  particles.push({ x: bird.x, y: bird.y, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#fde047", kind: "shockwave", size: 36 });
                  floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "👑 MIDAS HÓA VÀNG!", color: "#fde047", life: 50, maxLife: 50, vy: -1.2 });
                }
              }

              syncHighScores(prevScore);

              if (roguePipesCleared >= getRogueFloorTarget(rogueFloor)) {
                roguePipesCleared = 0;
                rogueFloor++;
                if (getRogueLv("mythicPhoenixGod") > 0) {
                  roguePhoenixReviveFloors++;
                  if (roguePhoenixReviveFloors >= 2) {
                    roguePhoenixReviveFloors = 0;
                    if (!rogueHasRevive) {
                      rogueHasRevive = true;
                      floatingTexts.push({
                        x: bird.x,
                        y: bird.y - 25,
                        text: "🔥 NẠP TÁI SINH!",
                        color: "#f59e0b",
                        life: 50,
                        maxLife: 50,
                        vy: -1.2
                      });
                    }
                  }
                }
                openRogueDraft();
                return;
              }
            }

            if (selectedMode !== "roguelike") {
              syncHighScores(prevScore);
            }

            if (
              state === "playing" &&
              selectedMode !== "roguelike" &&
              bonusPhase === "none" &&
              score >= nextBonusScore
            ) {
              startPortal();
              return;
            }
          }

          if (hitsPipe) {
            if (mapMech && selectedMap === "cyberCity" && cyberWarpPipesLeft > 0) {
              continue;
            }
            if (devMode) {
              continue;
            }
            if (selectedMode === "roguelike") {
              if (applyRogueSurvival("pipe", pipe)) {
                if (state !== "playing") return;
                continue;
              }
              endGame();
              return;
            }
            if (shieldInvuln > 0) {
              continue;
            }
            if (heavenShield) {
              heavenShield = false;
              shieldInvuln = 45;
              pipe.broken = true;
              makeParticles(bird.x, bird.y, "#fff3b0", "royal", 24);
              continue;
            }
            if (selectedMap === "clockworkRealm" && rewindCharges > 0) {
              rewindCharges = 0;
              if (rewindHistory.length > 0) {
                const safeState = rewindHistory[0];
                bird.y = Math.max(bird.radius + 5, Math.min(groundY - bird.radius - 5, safeState.y));
                bird.velocity = safeState.velocity || 0;
                bird.rotation = safeState.rotation || 0;
              }
              pipe.broken = true;
              shieldInvuln = 48;
              screenShake = 10;
              particles.push(
                { x: bird.x, y: bird.y, vx: 0, vy: 0, life: 30, maxLife: 30, color: "#fbbf24", kind: "timeRing", size: 30 },
                { x: bird.x, y: bird.y, vx: 0, vy: 0, life: 30, maxLife: 30, color: "#38bdf8", kind: "timeRing", size: 22 }
              );
              floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "↺ REWIND!", color: "#fde047", life: 42, maxLife: 42, vy: -0.9 });
              continue;
            }
            endGame();
            return;
          }
        }

        for (const coin of coins) {
          if (coin.vx !== undefined) {
            coin.x += coin.vx * simDt;
            coin.vx *= 0.94;
          }
          if (coin.vy !== undefined) {
            coin.y += coin.vy * simDt;
            coin.vy *= 0.94;
          }
          coin.x -= speed * simDt;

          if (coin.autoPull) {
            const dx = bird.x - coin.x;
            const dy = bird.y - coin.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1) {
              const pullSpd = 7.5 * simDt;
              coin.x += (dx / dist) * pullSpd;
              coin.y += (dy / dist) * pullSpd;
            }
          } else if (magnetTimer > 0 || (selectedMode === "roguelike" && (getRogueLv("megaMagnet") || 0) > 0)) {
            const magRadius = (selectedMode === "roguelike" && (getRogueLv("megaMagnet") || 0) > 0
              ? (getRogueLv("megaMagnet") >= 2 ? 145 : 95)
              : 185);
            const magSpeed = (selectedMode === "roguelike" && (getRogueLv("megaMagnet") || 0) > 0 ? 7.5 : 6.5);
            const dx = bird.x - coin.x;
            const dy = bird.y - coin.y;
            const dist = Math.hypot(dx, dy);
            if (dist < magRadius && dist > 1) {
              coin.x += (dx / dist) * magSpeed * simDt;
              coin.y += (dy / dist) * magSpeed * simDt;
            }
          }

          const distance = Math.hypot(bird.x - coin.x, bird.y - coin.y);

          if (distance < effRadius + coin.radius) {
            collectCoin(coin);
          }
        }

        // Cập nhật Cầu Linh Hồn (ghostTrail) — Vỡ khi chạm thân trên/dưới của trụ
        if (selectedMode === "roguelike") {
          for (let i = rogueGhostOrbs.length - 1; i >= 0; i--) {
            const orb = rogueGhostOrbs[i];
            orb.life -= simDt;
            orb.x -= speed * 0.35 * simDt;
            let popped = false;
            for (const p of pipes) {
              if (p.broken) continue;
              if (orb.x >= p.x && orb.x <= p.x + pipeWidth) {
                if (orb.y < p.gapY || orb.y > p.gapY + p.gap) {
                  popped = true;
                  const addCoins = getRogueLv("ghostTrail") >= 2 ? 2 : 1;
                  wallet += addCoins;
                  saveCollection();
                  makeParticles(orb.x, orb.y, "#34d399", "spark", 6);
                  floatingTexts.push({
                    x: orb.x,
                    y: orb.y - 12,
                    text: "+" + addCoins + " XU",
                    color: "#34d399",
                    life: 40,
                    maxLife: 40,
                    vy: -0.8
                  });
                  break;
                }
              }
            }
            if (popped || orb.life <= 0 || orb.x < -40) {
              rogueGhostOrbs.splice(i, 1);
            }
          }

          // Cập nhật Lưỡi Cưa Phóng (mythicBladeStorm)
          for (let i = rogueThrownBlades.length - 1; i >= 0; i--) {
            const blade = rogueThrownBlades[i];
            blade.x += blade.vx * simDt;
            blade.rot = (blade.rot || 0) + 0.3 * simDt;
            let hitPipe = false;
            for (const pipe of pipes) {
              if (!pipe.broken && blade.x >= pipe.x && blade.x <= pipe.x + pipeWidth + 20) {
                hitPipe = true;
                onRoguePipeDestroyed(pipe, true);
                makeParticles(pipe.x + pipeWidth / 2, blade.y, "#38bdf8", "spark", 14);
                break;
              }
            }
            if (hitPipe || blade.x > W + 60) {
              rogueThrownBlades.splice(i, 1);
            }
            if (state !== "playing") return;
          }
        }

        // Cập nhật Cổng Dữ Liệu Dịch Chuyển (Cyberpunk)
        if (mapMech && selectedMap === "cyberCity") {
          for (let i = warpGates.length - 1; i >= 0; i--) {
            const gate = warpGates[i];
            gate.x -= speed * simDt;
            const dist = Math.hypot(bird.x - gate.x, bird.y - gate.y);
            if (dist < effRadius + gate.radius) {
              warpGates.splice(i, 1);
              cyberWarpPipesLeft = 3;
              cyberWarpTimer = 75; // 1.25s dự phòng
              shieldInvuln = 30; // bất tử đệm sau khi hết lướt
              screenShake = 8;
              transformFlashColor = "#06b6d4";
              transformFlash = 15;
              makeParticles(gate.x, gate.y, "#06b6d4", "pixel", 14);
              makeParticles(gate.x, gate.y, "#ec4899", "pixel", 8);
              floatingTexts.push({
                x: bird.x,
                y: bird.y - 25,
                text: "⚡ DATA WARP x3!",
                color: "#06b6d4",
                life: 45,
                maxLife: 45,
                vy: -1.2
              });
            }
          }
          warpGates = warpGates.filter(g => g.x > -80);
        }

        // Cập nhật Trái Cây Phép Thuật (Rừng Ma Thuật)
        if (mapMech && selectedMap === "mysticForest") {
          for (let i = magicFruits.length - 1; i >= 0; i--) {
            const fruit = magicFruits[i];
            fruit.x -= speed * simDt;
            const dist = Math.hypot(bird.x - fruit.x, bird.y - fruit.y);
            if (dist < effRadius + fruit.radius) {
              magicFruits.splice(i, 1);
              shrinkTimer = 240; // 4.0s @ 60fps
              makeParticles(fruit.x, fruit.y, "#10b981", "leaf", 10);
              makeParticles(fruit.x, fruit.y, "#fde047", "star", 8);
            }
          }
          magicFruits = magicFruits.filter(f => f.x > -80);
        }

        // Cập nhật Vùng Thời Gian Slow-Mo (Thời Không)
        if (mapMech && selectedMap === "clockworkRealm") {
          for (let i = timeBubbles.length - 1; i >= 0; i--) {
            const bubble = timeBubbles[i];
            bubble.x -= speed * simDt;
            const dist = Math.hypot(bird.x - bubble.x, bird.y - bubble.y);
            if (dist < effRadius + bubble.radius) {
              timeBubbles.splice(i, 1);
              slowMoTimer = 180; // 3.0s thực tế
              rewindBubbleCount++;
              if (rewindBubbleCount >= 3) {
                rewindCharges = 1;
                rewindBubbleCount = 0;
              }
              particles.push({
                x: bubble.x, y: bubble.y, vx: 0, vy: 0,
                life: 25, maxLife: 25,
                color: "#38bdf8", kind: "timeRing", size: 24
              });
              makeParticles(bubble.x, bubble.y, "#38bdf8", "spark", 10);
            }
          }
          timeBubbles = timeBubbles.filter(b => b.x > -80);
        }

        // Cập nhật Nấm Đàn Hồi (Rừng Ma Thuật)
        if (mapMech && selectedMap === "mysticForest") {
          for (let i = bounceCaps.length - 1; i >= 0; i--) {
            const cap = bounceCaps[i];
            cap.x -= speed * simDt;
            if (cap.squish > 0) cap.squish = Math.max(0, cap.squish - 0.05 * dt);
            if (!cap.bounced && bird.velocity >= 0) {
              const dist = Math.hypot(bird.x - cap.x, bird.y - cap.y);
              if (dist < effRadius + cap.radius) {
                bird.velocity = -Math.abs(physics.flapStrength) * 1.15;
                cap.bounced = true;
                cap.squish = 1.0;
                wallet += 2;
                saveCollection();
                for (let k = 0; k < 12; k++) {
                  particles.push({
                    x: cap.x + (Math.random() - 0.5) * 20,
                    y: cap.y - 5,
                    vx: (Math.random() - 0.5) * 3,
                    vy: -1.5 - Math.random() * 2.5,
                    life: 20 + Math.random() * 10,
                    maxLife: 30,
                    color: Math.random() < 0.5 ? "#8b5cf6" : "#2dd4bf",
                    kind: "spark",
                    size: 2
                  });
                }
                floatingTexts.push({ x: cap.x, y: cap.y - 20, text: "+2 XU", color: "#a7f3d0", life: 42, maxLife: 42, vy: -0.9 });
              }
            }
          }
          bounceCaps = bounceCaps.filter(c => c.x > -80);
        }

        // Cập nhật Con Lắc Hoàng Kim (Thời Không)
        if (mapMech && selectedMap === "clockworkRealm") {
          for (let i = pendulums.length - 1; i >= 0; i--) {
            const p = pendulums[i];
            p.anchorX -= speed * simDt;
            if (rogueFreezeHazardTimer <= 0) {
              p.phase += 0.045 * simDt;
            }
            const ang = Math.sin(p.phase) * 0.65;
            const bobX = p.anchorX + Math.sin(ang) * p.len;
            const bobY = p.anchorY === 0 ? p.anchorY + Math.cos(ang) * p.len : p.anchorY - Math.cos(ang) * p.len;

            if (!p.broken && Math.hypot(bird.x - bobX, bird.y - bobY) < effRadius + p.bobRadius) {
              if (devMode || shieldInvuln > 0) {
                // bỏ qua
              } else if (selectedMode === "roguelike") {
                if (roguePhaseTimer > 0) {
                  // bỏ qua
                } else if (applyRogueSurvival("pendulum", null)) {
                  p.broken = true;
                } else {
                  endGame();
                  return;
                }
              } else if (heavenShield) {
                heavenShield = false;
                shieldInvuln = 45;
                p.broken = true;
                makeParticles(bird.x, bird.y, "#fff3b0", "royal", 24);
              } else if (rewindCharges > 0) {
                rewindCharges = 0;
                if (rewindHistory.length > 0) {
                  const safeState = rewindHistory[0];
                  bird.y = Math.max(bird.radius + 5, Math.min(groundY - bird.radius - 5, safeState.y));
                  bird.velocity = safeState.velocity || 0;
                  bird.rotation = safeState.rotation || 0;
                }
                p.broken = true;
                shieldInvuln = 48;
                screenShake = 10;
                particles.push(
                  { x: bird.x, y: bird.y, vx: 0, vy: 0, life: 30, maxLife: 30, color: "#fbbf24", kind: "timeRing", size: 30 },
                  { x: bird.x, y: bird.y, vx: 0, vy: 0, life: 30, maxLife: 30, color: "#38bdf8", kind: "timeRing", size: 22 }
                );
                floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "↺ REWIND!", color: "#fde047", life: 42, maxLife: 42, vy: -0.9 });
              } else {
                endGame();
                return;
              }
            }
          }
          pendulums = pendulums.filter(p => !p.broken && p.anchorX > -150);
        }

        pipes = pipes.filter(pipe => !pipe.broken && pipe.x + pipeWidth > -80);
        coins = coins.filter(coin => !coin.collected && coin.x > -80);
      }

      const bRadius = getEffectiveBirdRadius();

      if (
        selectedMode !== "diveBounce" &&
        (bird.y - bRadius < 0 || bird.y + bRadius > groundY)
      ) {
        if (devMode) {
          clampBirdToPlayArea();
        } else if (selectedMode === "roguelike") {
          if (!applyRogueSurvival("boundary", null)) {
            endGame();
          }
        } else if (shieldInvuln > 0) {
          clampBirdToPlayArea();
          if (bird.y + bRadius > groundY) bird.velocity = -3;
        } else {
          endGame();
        }
      }
    }

    function clampBirdToPlayArea() {
      const r = getEffectiveBirdRadius();
      if (bird.y - r < 0) {
        bird.y = r;
        if (bird.velocity < 0) bird.velocity = 0;
      } else if (bird.y + r > groundY) {
        bird.y = groundY - r;
        if (bird.velocity > 0) bird.velocity = 0;
      }
    }

    function emitDeathBurst(x, y, count, cfg, cause = "impact", meta = {}) {
      const isProp = cfg.isProp || cfg.kind === "prop";
      const colors = Array.isArray(cfg.color) ? cfg.color : (cfg.colors || [cfg.color || "#ffffff"]);

      for (let i = 0; i < count; i++) {
        const c = colors[i % colors.length];
        let vx, vy, gravity, rotSpeed, rot;

        if (isProp) {
          vx = (Math.random() - 0.5) * 4.0;
          if (cause === "bossLaser") vx -= 4.8;
          else if (cause === "bossBullet") vx += (meta.vx || -4) * 0.4;
          vy = -4.5 - Math.random() * 2.0; // -4.5 .. -6.5
          gravity = cfg.gravity !== undefined ? cfg.gravity : 0.22;
          rotSpeed = (Math.random() > 0.5 ? 1 : -1) * (0.12 + Math.random() * 0.18);
          rot = Math.random() * Math.PI * 2;
        } else {
          let angle, spd;
          const baseSpd = cfg.speed || 2.4;
          if (cause === "bossBullet") {
            const bAng = Math.atan2(meta.vy || 0, meta.vx || -4);
            const isInCone = Math.random() < 0.7;
            angle = isInCone ? (bAng + (Math.random() - 0.5) * 1.3) : (Math.random() * Math.PI * 2);
            spd = (0.8 + Math.random() * baseSpd) * (isInCone ? 1.45 : 1.0);
          } else {
            angle = Math.random() * Math.PI * 2;
            spd = 0.8 + Math.random() * baseSpd;
          }

          vx = Math.cos(angle) * spd;
          vy = Math.sin(angle) * spd;

          if (cause === "bossLaser") {
            vx -= 4.8;
          }

          gravity = cfg.gravity || 0;
          rotSpeed = cfg.rotSpeed || (Math.random() - 0.5) * 0.2;
          rot = Math.random() * Math.PI * 2;
        }

        particles.push({
          x: x + (cfg.offsetX || 0),
          y: y + (cfg.offsetY || 0),
          vx,
          vy,
          gravity,
          rot,
          rotSpeed,
          life: cfg.life || (24 + Math.random() * 18),
          maxLife: cfg.maxLife || 42,
          color: c,
          subColor: cfg.subColor,
          kind: cfg.kind || "spark",
          subKind: cfg.subKind,
          text: cfg.text,
          size: cfg.size || (2.5 + Math.random() * 3.5),
          length: cfg.length
        });
      }
    }

    function spawnSkinDeathEffect(skinId, cause = "impact", meta = {}) {
      const sk = skins[skinId] || skins.classic;
      const bx = bird.x;
      const by = bird.y;

      // Boss Laser: sinh ngay 20 hạt vaporStreak bay ngang sang trái
      if (cause === "bossLaser") {
        const laserColors = [sk.body1 || "#fde047", sk.body2 || "#f59e0b", sk.particle || "#ffffff"];
        for (let i = 0; i < 20; i++) {
          particles.push({
            x: bx + (Math.random() - 0.5) * 16,
            y: by + (Math.random() - 0.5) * 20,
            vx: -8.5 - Math.random() * 6.0, // -8.5 .. -14.5
            vy: (Math.random() - 0.5) * 1.4,
            life: 18 + Math.random() * 12,
            maxLife: 30,
            color: laserColors[i % laserColors.length],
            kind: "vaporStreak",
            size: 1.5 + Math.random() * 1.2,
            length: 18 + Math.random() * 16 // 18 .. 34
          });
        }
      } else if (cause === "impact") {
        if (skinId !== "phantom") {
          particles.push({
            x: bx, y: by, vx: 0, vy: 0,
            life: 20, maxLife: 20,
            color: "#ffffff", kind: "shockwave", size: 10
          });
        }
      } else if (cause === "bossBullet") {
        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 20, maxLife: 20,
          color: meta.color || "#ef4444", kind: "shockwave", size: 10
        });
      }

      // Nhóm Cơ bản & Phổ thông
      if (skinId === "classic") {
        emitDeathBurst(bx, by, 14, { kind: "feather", colors: ["#fff36b", "#ffffff"], gravity: 0.05, size: 4 }, cause, meta);
        emitDeathBurst(bx, by, 6, { kind: "spark", color: "#fde047", size: 3.5 }, cause, meta);
      } else if (skinId === "ocean") {
        emitDeathBurst(bx, by, 16, { kind: "bubble", colors: ["#38bdf8", "#e0f2fe"], size: 3.5 }, cause, meta);
        emitDeathBurst(bx, by, 8, { kind: "spark", color: "#7dd3fc", size: 3 }, cause, meta);
      } else if (skinId === "emerald") {
        emitDeathBurst(bx, by, 10, { kind: "debris", color: "#10b981", gravity: 0.14, size: 4 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "leaf", color: "#6effb2", size: 3.5 }, cause, meta);
      } else if (skinId === "sunset") {
        emitDeathBurst(bx, by, 14, { kind: "ember", colors: ["#f97316", "#ef4444"], size: 3 }, cause, meta);
        emitDeathBurst(bx, by, 8, { kind: "feather", color: "#fde047", gravity: 0.05, size: 3.5 }, cause, meta);
      } else if (skinId === "frost") {
        emitDeathBurst(bx, by, 10, { kind: "debris", color: "#bae6fd", gravity: 0.14, size: 4 }, cause, meta);
        emitDeathBurst(bx, by, 12, { kind: "snowflake", colors: ["#ffffff", "#7dd3fc"], size: 4.5 }, cause, meta);
      } else if (skinId === "phantom") {
        const pColors = ["#a855f7", "#7df9ff"];
        for (let i = 0; i < 18; i++) {
          let vx = (Math.random() - 0.5) * 2.2;
          if (cause === "bossLaser") vx -= 4.8;
          else if (cause === "bossBullet") vx += (meta.vx || -4) * 0.45;
          const vy = -1.5 - Math.random() * 2.3; // -1.5 .. -3.8
          particles.push({
            x: bx + (Math.random() - 0.5) * 10,
            y: by + (Math.random() - 0.5) * 10,
            vx, vy,
            life: 28 + Math.random() * 16,
            maxLife: 44,
            color: pColors[i % pColors.length],
            kind: "wisp",
            size: 3 + Math.random() * 3
          });
        }
      } else if (skinId === "galaxy") {
        emitDeathBurst(bx, by, 18, { kind: "star", colors: ["#e0aaff", "#75eaff"], size: 3.5 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#a855f7", kind: "shockwave", size: 12 });
      } else if (skinId === "cyberpunk") {
        emitDeathBurst(bx, by, 18, { kind: "pixel", colors: ["#00f5d4", "#ff2a85"], size: 3.5 }, cause, meta);
        particles.push({ x: bx - 12, y: by, vx: -2.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 20, maxLife: 20, color: "#00f5d4", kind: "glitchClone" });
        particles.push({ x: bx + 12, y: by, vx: 2.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 20, maxLife: 20, color: "#ff2a85", kind: "glitchClone" });
      } else if (skinId === "magma") {
        emitDeathBurst(bx, by, 12, { kind: "debris", color: "#292524", gravity: 0.16, size: 4.5 }, cause, meta);
        emitDeathBurst(bx, by, 12, { kind: "lava", colors: ["#ff5400", "#ffb703"], size: 3.5 }, cause, meta);
      } else if (skinId === "rainbow") {
        const rainbowColors = [0, 51, 102, 153, 204, 255, 306].map(h => "hsl(" + h + ", 100%, 60%)");
        emitDeathBurst(bx, by, 21, { kind: "star", colors: rainbowColors, size: 3.5 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#ffffff", kind: "shockwave", size: 12 });
      } else if (skinId === "royal") {
        emitDeathBurst(bx, by, 14, { kind: "royal", colors: ["#ffe66d", "#ffffff"], size: 3.8 }, cause, meta);
        emitDeathBurst(bx, by, 1, { kind: "prop", subKind: "crown" }, cause, meta);
      }
      // Nhóm Thần Thoại
      else if (skinId === "shadowDragon") {
        emitDeathBurst(bx, by, 16, { kind: "wisp", colors: ["#7e22ce", "#ec4899"], size: 3.5 }, cause, meta);
        emitDeathBurst(bx, by, 6, { kind: "ember", color: "#c084fc", size: 3 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#a855f7", kind: "shockwave", size: 14 });
      } else if (skinId === "thunderGod") {
        emitDeathBurst(bx, by, 6, { kind: "bolt", colors: ["#38bdf8", "#fef08a"], size: 14 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "spark", colors: ["#38bdf8", "#fef08a"], size: 3 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#38bdf8", kind: "shockwave", size: 12 });
      } else if (skinId === "nebulaPhoenix") {
        emitDeathBurst(bx, by, 9, { kind: "royal", colors: ["#2dd4bf", "#f43f5e", "#a855f7", "#fde047"], size: 3.8 }, cause, meta);
        emitDeathBurst(bx, by, 9, { kind: "star", colors: ["#2dd4bf", "#f43f5e", "#a855f7", "#fde047"], size: 3.5 }, cause, meta);
      } else if (skinId === "bloodMoon") {
        emitDeathBurst(bx, by, 18, { kind: "leaf", colors: ["#fb7185", "#be123c"], size: 3.5 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 18, maxLife: 18, color: "#ef4444", kind: "slash", size: 28 });
      } else if (skinId === "mechaTitan") {
        emitDeathBurst(bx, by, 12, { kind: "debris", colors: ["#94a3b8", "#334155"], gravity: 0.18, size: 4.5 }, cause, meta);
        emitDeathBurst(bx, by, 5, { kind: "bolt", colors: ["#38bdf8", "#f97316"], size: 10 }, cause, meta);
        emitDeathBurst(bx, by, 5, { kind: "spark", colors: ["#38bdf8", "#f97316"], size: 3 }, cause, meta);
      }
      // Nhóm Tối Thượng
      else if (skinId === "cosmicSovereign") {
        const planetColors = ["#fde047", "#38bdf8", "#ec4899", "#a855f7"];
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI / 2) + Math.PI / 4;
          let vx = Math.cos(ang) * 2.8;
          if (cause === "bossLaser") vx -= 4.8;
          particles.push({ x: bx, y: by, vx, vy: Math.sin(ang) * 2.8, life: 30, maxLife: 30, color: planetColors[i], kind: "star", size: 5.5 });
        }
        emitDeathBurst(bx, by, 1, { kind: "prop", subKind: "crown" }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#ffe66d", kind: "shockwave", size: 14 });
      } else if (skinId === "voidSingularity") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#a855f7", kind: "implosion", size: 46 });
        emitDeathBurst(bx, by, 16, { kind: "star", colors: ["#f97316", "#a855f7"], size: 3.5 }, cause, meta);
      } else if (skinId === "celestialDragon") {
        emitDeathBurst(bx, by, 14, { kind: "royal", colors: ["#34d399", "#fde047"], size: 3.8 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#34d399", kind: "shockwave", size: 10 });
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#fde047", kind: "shockwave", size: 16 });
      } else if (skinId === "archangelSeraph") {
        emitDeathBurst(bx, by, 20, { kind: "feather", colors: ["#ffffff", "#fef08a"], gravity: 0.04, size: 4 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#fef08a", kind: "shockwave", size: 12 });
      } else if (skinId === "abyssalOverlord") {
        emitDeathBurst(bx, by, 14, { kind: "ember", colors: ["#ef4444", "#f97316"], size: 3 }, cause, meta);
        emitDeathBurst(bx, by, 8, { kind: "debris", colors: ["#1c1917", "#dc2626"], gravity: 0.14, size: 4 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#ef4444", kind: "shockwave", size: 10 });
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#f97316", kind: "shockwave", size: 16 });
      } else if (skinId === "quantumGlitch") {
        emitDeathBurst(bx, by, 18, { kind: "pixel", colors: ["#22d3ee", "#e879f9"], size: 3.5 }, cause, meta);
        particles.push({ x: bx - 14, y: by, vx: -3.0 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 22, maxLife: 22, color: "#22d3ee", kind: "glitchClone" });
        particles.push({ x: bx + 14, y: by, vx: 3.0 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 22, maxLife: 22, color: "#e879f9", kind: "glitchClone" });
      } else if (skinId === "oceanEmperor") {
        emitDeathBurst(bx, by, 16, { kind: "bubble", colors: ["#0284c7", "#38bdf8"], size: 3.5 }, cause, meta);
        emitDeathBurst(bx, by, 1, { kind: "prop", subKind: "trident" }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#0284c7", kind: "shockwave", size: 12 });
      } else if (skinId === "frostMonarch") {
        emitDeathBurst(bx, by, 14, { kind: "debris", colors: ["#f0f9ff", "#38bdf8"], gravity: 0.14, size: 4 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "snowflake", colors: ["#f0f9ff", "#38bdf8"], size: 4.5 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#bae6fd", kind: "shockwave", size: 12 });
      } else if (skinId === "cyberSamurai") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 18, maxLife: 18, color: "#dc2626", kind: "slash", size: 32 });
        emitDeathBurst(bx, by, 18, { kind: "leaf", colors: ["#f472b6", "#ffffff"], size: 3.5 }, cause, meta);
      } else if (skinId === "pharaohRa") {
        emitDeathBurst(bx, by, 10, { kind: "royal", colors: ["#fde047", "#b45309"], size: 3.8 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "spark", colors: ["#fde047", "#b45309"], size: 3 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#f59e0b", kind: "shockwave", size: 12 });
      } else if (skinId === "sylvanQueen") {
        emitDeathBurst(bx, by, 16, { kind: "star", colors: ["#6ee7b7", "#f472b6"], size: 3.5 }, cause, meta);
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI / 2);
          let vx = Math.cos(ang) * 2.5 + (cause === "bossLaser" ? -4.8 : 0);
          let vy = Math.sin(ang) * 2.5 - 1.5;
          particles.push({ x: bx, y: by, vx, vy, gravity: 0.05, life: 35, maxLife: 35, color: "#6ee7b7", kind: "prop", subKind: "butterfly" });
        }
      }
      // Nhóm Vĩnh Cửu
      else if (skinId === "chronosEternal") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#fbbf24", kind: "timeRing", size: 22 });
        emitDeathBurst(bx, by, 2, { kind: "prop", subKind: "clockHand" }, cause, meta);
        const numerals = ["XII", "III", "VI", "IX"];
        for (let i = 0; i < 4; i++) {
          const ang = i * Math.PI / 2;
          let vx = Math.cos(ang) * 2.0 + (cause === "bossLaser" ? -4.8 : 0);
          particles.push({ x: bx, y: by, vx, vy: Math.sin(ang) * 2.0, gravity: 0.08, life: 30, maxLife: 30, color: "#fbbf24", kind: "glyph", text: numerals[i], size: 14 });
        }
      } else if (skinId === "genesisPrimordial") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#e9d5ff", kind: "shockwave", size: 14 });
        emitDeathBurst(bx, by, 18, { kind: "royal", colors: ["#ef4444", "#38bdf8", "#34d399", "#f59e0b", "#a855f7", "#fef08a"], size: 4 }, cause, meta);
      } else if (skinId === "stormLeviathan") {
        emitDeathBurst(bx, by, 8, { kind: "bolt", colors: ["#2dd4bf", "#fde047"], size: 12 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "wisp", color: "#2dd4bf", size: 3.5 }, cause, meta);
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#2dd4bf", kind: "shockwave", size: 10 });
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#fde047", kind: "shockwave", size: 16 });
      } else if (skinId === "eclipseReaper") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#0f172a", kind: "implosion", size: 40 });
        emitDeathBurst(bx, by, 16, { kind: "wisp", colors: ["#0f172a", "#38bdf8"], size: 3.5 }, cause, meta);
        emitDeathBurst(bx, by, 1, { kind: "prop", subKind: "scythe" }, cause, meta);
      } else if (skinId === "astralMecha") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#38bdf8", subColor: "#ffffff", kind: "bladeCross", size: 26 });
        emitDeathBurst(bx, by, 12, { kind: "debris", colors: ["#ffffff", "#3b82f6", "#ef4444"], gravity: 0.16, size: 4.5 }, cause, meta);
        emitDeathBurst(bx, by, 10, { kind: "pixel", color: "#38bdf8", size: 3.5 }, cause, meta);
      } else if (skinId === "sacredQilin") {
        emitDeathBurst(bx, by, 16, { kind: "wisp", colors: ["#ffffff", "#fde047"], size: 3.5 }, cause, meta);
        emitDeathBurst(bx, by, 12, { kind: "royal", colors: ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#ffffff"], size: 3.8 }, cause, meta);
      } else if (skinId === "celestialMaestro") {
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#fde047", kind: "shockwave", size: 10 });
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#c084fc", kind: "shockwave", size: 16 });
        const notes = ["♪", "♫", "𝄞", "♩"];
        for (let i = 0; i < 8; i++) {
          const ang = Math.random() * Math.PI * 2;
          let vx = Math.cos(ang) * 2.2 + (cause === "bossLaser" ? -4.8 : 0);
          particles.push({ x: bx, y: by, vx, vy: Math.sin(ang) * 2.2 - 1.5, gravity: 0.06, life: 36, maxLife: 36, color: (i % 2 === 0 ? "#fde047" : "#c084fc"), kind: "glyph", text: notes[i % notes.length], size: 16 });
        }
      }
      // Nhóm Độc Tôn & Thành Tựu 2 Dạng
      else if (skinId === "immortalPhoenix") {
        const isAzure = (typeof phoenixForm !== "undefined" && phoenixForm === "azure") || (skinForms && skinForms.immortalPhoenix === "azure");
        if (isAzure) {
          particles.push({ x: bx, y: by, vx: -1.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 28, maxLife: 28, color: "#38bdf8", subColor: "#ffffff", kind: "phoenixWingBurst", size: 1.45 });
          emitDeathBurst(bx, by, 16, { kind: "snowflake", colors: ["#ffffff", "#7dd3fc"], size: 4.5 }, cause, meta);
          emitDeathBurst(bx, by, 10, { kind: "debris", color: "#bae6fd", gravity: 0.14, size: 4 }, cause, meta);
        } else {
          particles.push({ x: bx, y: by, vx: -1.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 28, maxLife: 28, color: "#f97316", subColor: "#fde047", kind: "phoenixWingBurst", size: 1.45 });
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 20, maxLife: 20, color: "#f97316", kind: "shockwave", size: 10 });
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#fde047", kind: "shockwave", size: 16 });
          emitDeathBurst(bx, by, 10, { kind: "ember", colors: ["#f97316", "#fde047"], gravity: 0.04, size: 3 }, cause, meta);
          emitDeathBurst(bx, by, 10, { kind: "feather", colors: ["#f97316", "#fde047"], gravity: 0.04, size: 3.5 }, cause, meta);
        }
      } else if (skinId === "symbioteWeaver") {
        const isVenom = skinForms && skinForms.symbioteWeaver === "venom";
        if (isVenom) {
          particles.push({ x: bx, y: by, vx: -1.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 28, maxLife: 28, color: "#7e22ce", subColor: "#0f172a", kind: "symbioteLash", size: 1.5 });
          emitDeathBurst(bx, by, 18, { kind: "wisp", colors: ["#7e22ce", "#0f172a"], gravity: 0.12, size: 3.8 }, cause, meta);
        } else {
          particles.push({ x: bx, y: by, vx: -1.5 + (cause === "bossLaser" ? -4.8 : 0), vy: 0, life: 28, maxLife: 28, color: "#ffffff", subColor: "#ef4444", kind: "webBurst", size: 1.5 });
          emitDeathBurst(bx, by, 16, { kind: "star", colors: ["#ef4444", "#ffffff", "#38bdf8"], size: 3.5 }, cause, meta);
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#ffffff", kind: "shockwave", size: 12 });
        }
      } else if (skinId === "bladeSovereign") {
        const isAbyssal = skinForms && skinForms.bladeSovereign === "abyssal";
        if (isAbyssal) {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 18, maxLife: 18, color: "#ef4444", kind: "slash", size: 28 });
          particles.push({ x: bx - 8, y: by - 8, vx: 0, vy: 0, life: 18, maxLife: 18, color: "#7e22ce", kind: "slash", size: 24 });
          particles.push({ x: bx + 8, y: by + 8, vx: 0, vy: 0, life: 18, maxLife: 18, color: "#b91c1c", kind: "slash", size: 24 });
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: "#7f1d1d", kind: "implosion", size: 40 });
          emitDeathBurst(bx, by, 14, { kind: "ember", colors: ["#b91c1c", "#ef4444"], size: 3.5 }, cause, meta);
        } else {
          particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 22, maxLife: 22, color: "#fde047", subColor: "#ffffff", kind: "bladeCross", size: 26 });
          for (let i = 0; i < 5; i++) {
            const ang = (i * Math.PI * 2 / 5) - Math.PI / 2;
            let vx = Math.cos(ang) * 3.5 + (cause === "bossLaser" ? -4.8 : 0);
            let vy = Math.sin(ang) * 3.5 - 2.0;
            particles.push({ x: bx, y: by, vx, vy, gravity: 0.18, rotSpeed: 0.2, life: 35, maxLife: 35, color: "#fde047", kind: "prop", subKind: "sword" });
          }
          emitDeathBurst(bx, by, 14, { kind: "royal", color: "#fef08a", size: 3.5 }, cause, meta);
        }
      } else if (skinId === "pixelOverlord") {
        const curEra = skinForms.pixelOverlord || "8bit";
        let pColors = ["#9bbc0f", "#306230"];
        let swColor = "#9bbc0f";
        let txt = "GAME OVER";
        let txtColor = "#9bbc0f";

        if (curEra === "16bit") {
          pColors = ["#fde047", "#dc2626"];
          swColor = "#fde047";
          txt = "GAME OVER";
          txtColor = "#fde047";
        } else if (curEra === "neon") {
          pColors = ["#00f5d4", "#ff2a85"];
          swColor = "#ff2a85";
          txt = "SYSTEM CRASH!";
          txtColor = "#00f5d4";
        } else if (curEra === "glitch") {
          pColors = ["#ff0055", "#00ffcc", "#ffffff"];
          swColor = "#00ffcc";
          txt = "SYSTEM CRASH!";
          txtColor = "#ff0055";
        }

        particles.push({
          x: bx, y: by, vx: 0, vy: 0,
          life: 24, maxLife: 24, color: swColor, kind: "pixelShockwave", size: 20
        });

        emitDeathBurst(bx, by, 24, {
          kind: "pixel",
          colors: pColors,
          gravity: 0.12,
          size: 4
        }, cause, meta);

        floatingTexts.push({
          x: bx,
          y: by - 24,
          text: txt,
          color: txtColor,
          life: 55,
          maxLife: 55,
          vy: -1.0
        });
      } else if (skinId === "cyberPrime") {
        const isNemesis = skinForms && skinForms.cyberPrime === "nemesis";
        const pCol = isNemesis ? "#a855f7" : "#38bdf8";
        const sCol = isNemesis ? "#ef4444" : "#f59e0b";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: pCol, kind: "shockwave", size: 18 });
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 32, maxLife: 32, color: sCol, kind: "shockwave", size: 32 });
        emitDeathBurst(bx, by, 18, { kind: "debris", colors: ["#cbd5e1", "#475569", sCol], gravity: 0.16, size: 4.5 }, cause, meta);
        emitDeathBurst(bx, by, 14, { kind: "bolt", color: pCol, size: 9 }, cause, meta);
      } else if (skinId === "kitsuneSpirit") {
        const isCrim = skinForms && skinForms.kitsuneSpirit === "crimson";
        const pCol = isCrim ? "#ef4444" : "#38bdf8";
        const sCol = isCrim ? "#f97316" : "#fef08a";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: pCol, kind: "shockwave", size: 22 });
        emitDeathBurst(bx, by, 16, { kind: "ember", colors: [pCol, sCol], size: 4 }, cause, meta);
      } else if (skinId === "celestialFallen") {
        const isDemon = skinForms && skinForms.celestialFallen === "demon";
        const pCol = isDemon ? "#dc2626" : "#fde047";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 26, maxLife: 26, color: pCol, kind: "shockwave", size: 24 });
        emitDeathBurst(bx, by, 16, { kind: isDemon ? "ember" : "feather", colors: [pCol, "#ffffff"], size: 4.2 }, cause, meta);
      } else if (skinId === "twinDragon") {
        const isObs = skinForms && skinForms.twinDragon === "obsidian";
        const pCol = isObs ? "#a855f7" : "#10b981";
        const sCol = isObs ? "#f43f5e" : "#fde047";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 26, maxLife: 26, color: pCol, kind: "shockwave", size: 24 });
        emitDeathBurst(bx, by, 14, { kind: "bolt", colors: [pCol, sCol], size: 8 }, cause, meta);
      } else if (skinId === "shinobiShogun") {
        const isOni = skinForms && skinForms.shinobiShogun === "oni";
        const pCol = isOni ? "#ef4444" : "#38bdf8";
        const sCol = isOni ? "#fbbf24" : "#e2e8f0";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 24, maxLife: 24, color: pCol, kind: "shockwave", size: 22 });
        emitDeathBurst(bx, by, 14, { kind: "slash", colors: [pCol, sCol], size: 7 }, cause, meta);
      } else if (skinId === "anubisHorus") {
        const isAnubis = skinForms && skinForms.anubisHorus === "anubis";
        const pCol = isAnubis ? "#8b5cf6" : "#fbbf24";
        const sCol = isAnubis ? "#2dd4bf" : "#ffffff";
        particles.push({ x: bx, y: by, vx: 0, vy: 0, life: 26, maxLife: 26, color: pCol, kind: "shockwave", size: 24 });
        emitDeathBurst(bx, by, 16, { kind: "royal", colors: [pCol, sCol], size: 4.2 }, cause, meta);
      } else {
        emitDeathBurst(bx, by, 16, { kind: "spark", colors: ["#fff36b", "#ffffff"], size: 3.5 }, cause, meta);
      }
    }

    function endGame(cause = "impact", meta = null) {
      if (devMode) return;
      if (state !== "playing") return;
      if (bonusPhase !== "none") return;

      state = "dying";
      deathCause = cause;
      deathTimer = 38;
      hitStopTimer = 4;
      deathFlash = 1.0;
      isHoldingInput = false;
      holdDuration = 0;

      screenShake = cause === "bossLaser" ? 16 : (cause === "bossBullet" ? 12 : 10);

      if (cause === "impact") {
        deathBird = {
          x: bird.x, y: bird.y,
          vx: -3.2, vy: -4.2,
          rot: bird.rotation, rotSpeed: -0.26,
          alpha: 1.0, scale: getEffectiveBirdRadius() / bird.radius,
          mode: "bounce"
        };
      } else if (cause === "bossLaser") {
        deathBird = {
          x: bird.x, y: bird.y,
          vx: -1.8, vy: 0,
          rot: bird.rotation, rotSpeed: 0,
          alpha: 1.0, scale: 1.0,
          mode: "vaporize"
        };
      } else {
        deathBird = null; // bossBullet: vỡ bung ngay lập tức
      }

      spawnSkinDeathEffect(equippedSkin, cause, meta || {});
    }

    // ================== VẼ BỐI CẢNH & OBJECT ==================

    const GROUND_TILE_W = 512;
    const MAP_GROUND_CACHE = {};

    const MAP_BACKDROP_URLS = {
      default: "./assets/maps/default.jpg",
      hell: "./assets/maps/hell.jpg",
      heaven: "./assets/maps/heaven.jpg",
      abyssalSea: "./assets/maps/abyssalSea.jpg",
      spaceStation: "./assets/maps/spaceStation.jpg",
      cyberCity: "./assets/maps/cyberCity.jpg",
      mysticForest: "./assets/maps/mysticForest.jpg",
      clockworkRealm: "./assets/maps/clockworkRealm.jpg",
      metroStreet: "./assets/maps/metroStreet.jpg"
    };
    const MAP_BACKDROP_IMAGES = {};

    function getMapBackdrop(mapId) {
      if (typeof Image !== "function") return null;
      const key = MAP_BACKDROP_URLS[mapId] ? mapId : "default";
      if (!MAP_BACKDROP_IMAGES[key]) {
        const img = new Image();
        img.decoding = "async";
        img.src = MAP_BACKDROP_URLS[key];
        MAP_BACKDROP_IMAGES[key] = img;
      }
      return MAP_BACKDROP_IMAGES[key];
    }

    function drawMapBackdropImage(mapId, scrollRate, veilColor) {
      const img = getMapBackdrop(mapId);
      if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return false;

      const drawH = Math.max(groundY + 12, H * 0.92);
      const scale = Math.max(W / img.naturalWidth, drawH / img.naturalHeight);
      const drawW = Math.ceil(img.naturalWidth * scale);
      const cycle = drawW * 2;
      const scroll = ((worldTime * scrollRate) % cycle + cycle) % cycle;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, Math.max(groundY + 2, H));
      ctx.clip();

      const startX = -scroll;
      for (let x = startX - cycle; x < W + drawW; x += drawW) {
        const tileIdx = Math.round((x - startX) / drawW);
        if (Math.abs(tileIdx) % 2 === 1) {
          ctx.save();
          ctx.translate(x + drawW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, drawW + 1, drawH);
          ctx.restore();
        } else {
          ctx.drawImage(img, x, 0, drawW + 1, drawH);
        }
      }

      if (veilColor) {
        ctx.fillStyle = veilColor;
        ctx.fillRect(0, 0, W, Math.max(groundY + 2, H));
      }
      ctx.restore();
      return true;
    }

    // ---- Hệ thống Hòa Màu Ánh Sáng & Chất Liệu Hội Họa 9 Map + Khung 9-Slice Sprite ----
    const MAP_LIGHTING = {
      default: {
        shadowInk: "#163322",
        rimLight: "rgba(254, 249, 195, 0.72)",
        ambientTint: "rgba(22, 101, 52, 0.08)",
        contactShadow: "rgba(20, 48, 30, 0.34)",
        tunnelWallTop: "#1f4d35",
        tunnelWallMid: "#2c6b48",
        tunnelWallEdge: "#183b28",
        tunnelTrim: "#86efac",
        tunnelBeacon: "#fde047",
        grainStyle: "mossStone",
        grainLight: "rgba(236, 253, 245, 0.24)",
        grainDark: "rgba(15, 41, 26, 0.26)"
      },
      hell: {
        shadowInk: "#2a090e",
        rimLight: "rgba(253, 186, 116, 0.78)",
        ambientTint: "rgba(127, 29, 29, 0.14)",
        contactShadow: "rgba(42, 9, 14, 0.48)",
        tunnelWallTop: "#2b0c12",
        tunnelWallMid: "#4a151c",
        tunnelWallEdge: "#21080c",
        tunnelTrim: "#fb923c",
        tunnelBeacon: "#fde047",
        grainStyle: "obsidianCrag",
        grainLight: "rgba(251, 146, 60, 0.24)",
        grainDark: "rgba(22, 4, 8, 0.36)"
      },
      heaven: {
        shadowInk: "#304166",
        rimLight: "rgba(254, 243, 199, 0.80)",
        ambientTint: "rgba(30, 58, 138, 0.09)",
        contactShadow: "rgba(30, 41, 82, 0.32)",
        tunnelWallTop: "#3b4d74",
        tunnelWallMid: "#5b6f96",
        tunnelWallEdge: "#2b3a5c",
        tunnelTrim: "#fcd34d",
        tunnelBeacon: "#fef3c7",
        grainStyle: "veinedMarble",
        grainLight: "rgba(255, 251, 235, 0.30)",
        grainDark: "rgba(48, 65, 102, 0.22)"
      },
      abyssalSea: {
        shadowInk: "#072538",
        rimLight: "rgba(103, 232, 249, 0.70)",
        ambientTint: "rgba(8, 145, 178, 0.12)",
        contactShadow: "rgba(7, 37, 56, 0.44)",
        tunnelWallTop: "#0a344c",
        tunnelWallMid: "#11516e",
        tunnelWallEdge: "#08293d",
        tunnelTrim: "#5eead4",
        tunnelBeacon: "#67e8f9",
        grainStyle: "weatheredWood",
        grainLight: "rgba(165, 243, 252, 0.20)",
        grainDark: "rgba(4, 26, 41, 0.34)"
      },
      spaceStation: {
        shadowInk: "#172542",
        rimLight: "rgba(125, 211, 252, 0.78)",
        ambientTint: "rgba(30, 64, 175, 0.10)",
        contactShadow: "rgba(15, 27, 56, 0.42)",
        tunnelWallTop: "#1b2b4a",
        tunnelWallMid: "#334c75",
        tunnelWallEdge: "#14223c",
        tunnelTrim: "#38bdf8",
        tunnelBeacon: "#67e8f9",
        grainStyle: "brushedAlloy",
        grainLight: "rgba(224, 242, 254, 0.26)",
        grainDark: "rgba(15, 28, 54, 0.30)"
      },
      cyberCity: {
        shadowInk: "#181136",
        rimLight: "rgba(232, 121, 249, 0.74)",
        ambientTint: "rgba(88, 28, 135, 0.12)",
        contactShadow: "rgba(20, 11, 46, 0.48)",
        tunnelWallTop: "#1a133d",
        tunnelWallMid: "#2d1f5e",
        tunnelWallEdge: "#140f30",
        tunnelTrim: "#22d3ee",
        tunnelBeacon: "#f472b6",
        grainStyle: "carbonHex",
        grainLight: "rgba(103, 232, 249, 0.22)",
        grainDark: "rgba(14, 9, 34, 0.36)"
      },
      mysticForest: {
        shadowInk: "#1a2417",
        rimLight: "rgba(110, 231, 183, 0.70)",
        ambientTint: "rgba(6, 78, 59, 0.12)",
        contactShadow: "rgba(20, 32, 18, 0.42)",
        tunnelWallTop: "#243521",
        tunnelWallMid: "#3a5234",
        tunnelWallEdge: "#1b2919",
        tunnelTrim: "#34d399",
        tunnelBeacon: "#c084fc",
        grainStyle: "gnarledBark",
        grainLight: "rgba(167, 243, 208, 0.20)",
        grainDark: "rgba(20, 28, 14, 0.34)"
      },
      clockworkRealm: {
        shadowInk: "#2e1608",
        rimLight: "rgba(253, 230, 138, 0.76)",
        ambientTint: "rgba(146, 64, 14, 0.11)",
        contactShadow: "rgba(46, 22, 8, 0.42)",
        tunnelWallTop: "#42210d",
        tunnelWallMid: "#6b3818",
        tunnelWallEdge: "#301708",
        tunnelTrim: "#f59e0b",
        tunnelBeacon: "#fde047",
        grainStyle: "rivetedBrass",
        grainLight: "rgba(254, 243, 199, 0.26)",
        grainDark: "rgba(38, 16, 4, 0.34)"
      },
      metroStreet: {
        shadowInk: "#3b2b27",
        rimLight: "rgba(254, 243, 199, 0.80)",
        ambientTint: "rgba(180, 83, 9, 0.08)",
        contactShadow: "rgba(59, 43, 39, 0.30)",
        tunnelWallTop: "#4a3c39",
        tunnelWallMid: "#6b5954",
        tunnelWallEdge: "#3a2e2b",
        tunnelTrim: "#fdba74",
        tunnelBeacon: "#fde047",
        grainStyle: "paintedSteel",
        grainLight: "rgba(255, 247, 237, 0.26)",
        grainDark: "rgba(59, 43, 39, 0.24)"
      }
    };

    function getMapLighting(mapId) {
      return MAP_LIGHTING[mapId] || MAP_LIGHTING.default;
    }

    const GRAIN_TILE_SIZE = 128;
    const MAP_GRAIN_CACHE = {};

    function bakeSurfaceGrain(gctx, mapId, size) {
      const L = getMapLighting(mapId);
      const hash = (i, k = 1) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
      gctx.clearRect(0, 0, size, size);

      if (L.grainStyle === "obsidianCrag") {
        // Mặt đá bazan nứt chéo & bụi than hồng li ti
        gctx.strokeStyle = L.grainDark;
        gctx.lineWidth = 1.6;
        for (let i = 0; i < 16; i++) {
          const x = hash(i, 1) * size;
          const y = hash(i, 2) * size;
          const len = 18 + hash(i, 3) * 34;
          const dx = (hash(i, 4) - 0.5) * 18;
          gctx.beginPath();
          gctx.moveTo(x, y);
          gctx.lineTo(x + dx, y + len);
          gctx.stroke();
        }
        for (let i = 0; i < 28; i++) {
          gctx.fillStyle = i % 4 === 0 ? L.grainLight : L.grainDark;
          gctx.beginPath();
          gctx.ellipse(hash(i, 5) * size, hash(i, 6) * size, 2 + hash(i, 7) * 5, 1 + hash(i, 8) * 2.5, hash(i, 9) * Math.PI, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (L.grainStyle === "veinedMarble") {
        // Vân đá cẩm thạch uốn lượn mềm mại
        for (let i = 0; i < 10; i++) {
          const sx = hash(i, 11) * size;
          const sy = hash(i, 12) * size;
          gctx.strokeStyle = i % 2 === 0 ? L.grainDark : L.grainLight;
          gctx.lineWidth = 1.1 + hash(i, 13) * 1.4;
          gctx.beginPath();
          gctx.moveTo(sx - 20, sy);
          gctx.bezierCurveTo(sx + 10, sy + 18, sx + 28, sy - 14, sx + 56, sy + 22);
          gctx.stroke();
        }
        for (let i = 0; i < 26; i++) {
          gctx.fillStyle = L.grainLight;
          gctx.beginPath();
          gctx.arc(hash(i, 14) * size, hash(i, 15) * size, 1 + hash(i, 16) * 2.8, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (L.grainStyle === "weatheredWood") {
        // Thớ gỗ tàu đắm uốn dọc & đốm rêu ẩm
        for (let i = 0; i < 22; i++) {
          const x = (i / 22) * size + (hash(i, 21) - 0.5) * 4;
          gctx.strokeStyle = i % 3 === 0 ? L.grainLight : L.grainDark;
          gctx.lineWidth = 1.2 + hash(i, 22) * 1.5;
          gctx.beginPath();
          gctx.moveTo(x, 0);
          gctx.bezierCurveTo(x + 4, size * 0.35, x - 4, size * 0.68, x, size);
          gctx.stroke();
        }
        for (let i = 0; i < 18; i++) {
          gctx.fillStyle = L.grainLight;
          gctx.beginPath();
          gctx.ellipse(hash(i, 23) * size, hash(i, 24) * size, 3 + hash(i, 25) * 4, 1.5, 0, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (L.grainStyle === "brushedAlloy") {
        // Sớ nhôm xước ngang & đường ghép tấm micro
        for (let i = 0; i < 42; i++) {
          const y = hash(i, 31) * size;
          const x = hash(i, 32) * size;
          const len = 14 + hash(i, 33) * 40;
          gctx.strokeStyle = i % 2 === 0 ? L.grainLight : L.grainDark;
          gctx.lineWidth = 0.9;
          gctx.beginPath();
          gctx.moveTo(x, y);
          gctx.lineTo(x + len, y);
          gctx.stroke();
        }
        gctx.strokeStyle = L.grainDark;
        gctx.lineWidth = 1;
        gctx.beginPath();
        gctx.moveTo(0, size * 0.5);
        gctx.lineTo(size, size * 0.5);
        gctx.stroke();
      } else if (L.grainStyle === "carbonHex") {
        // Lưới sợi carbon chéo & vệt phản quang mưa
        gctx.strokeStyle = L.grainDark;
        gctx.lineWidth = 1;
        for (let o = -size; o < size * 2; o += 16) {
          gctx.beginPath();
          gctx.moveTo(o, 0);
          gctx.lineTo(o + size, size);
          gctx.stroke();
          gctx.beginPath();
          gctx.moveTo(o + size, 0);
          gctx.lineTo(o, size);
          gctx.stroke();
        }
        for (let i = 0; i < 18; i++) {
          const x = hash(i, 41) * size;
          const y = hash(i, 42) * size;
          gctx.strokeStyle = L.grainLight;
          gctx.lineWidth = 1.2;
          gctx.beginPath();
          gctx.moveTo(x, y);
          gctx.lineTo(x - 6, y + 18);
          gctx.stroke();
        }
      } else if (L.grainStyle === "gnarledBark") {
        // Rãnh vỏ cổ thụ sần sùi & đốm địa y xanh
        for (let i = 0; i < 18; i++) {
          const x = (i / 18) * size;
          gctx.strokeStyle = L.grainDark;
          gctx.lineWidth = 2.0;
          gctx.beginPath();
          gctx.moveTo(x, 0);
          gctx.quadraticCurveTo(x + (hash(i, 51) - 0.5) * 14, size * 0.5, x + (hash(i, 52) - 0.5) * 8, size);
          gctx.stroke();
        }
        for (let i = 0; i < 20; i++) {
          gctx.fillStyle = L.grainLight;
          gctx.beginPath();
          gctx.ellipse(hash(i, 53) * size, hash(i, 54) * size, 3 + hash(i, 55) * 5, 2 + hash(i, 56) * 3, hash(i, 57) * Math.PI, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (L.grainStyle === "rivetedBrass") {
        // Đồng thau rèn búa loang màu cổ điển & ánh kim
        for (let i = 0; i < 34; i++) {
          gctx.fillStyle = i % 2 === 0 ? L.grainLight : L.grainDark;
          gctx.beginPath();
          gctx.arc(hash(i, 61) * size, hash(i, 62) * size, 4 + hash(i, 63) * 9, 0, Math.PI * 2);
          gctx.fill();
        }
        gctx.strokeStyle = L.grainDark;
        gctx.lineWidth = 1;
        gctx.strokeRect(1, 1, size - 2, size * 0.5 - 1);
      } else if (L.grainStyle === "paintedSteel") {
        // Sơn thép mờ Ghibli có vệt cọ nhẹ & hạt phong hóa
        for (let i = 0; i < 30; i++) {
          const x = hash(i, 71) * size;
          const y = hash(i, 72) * size;
          gctx.fillStyle = i % 2 === 0 ? L.grainLight : L.grainDark;
          gctx.beginPath();
          gctx.ellipse(x, y, 2.5 + hash(i, 73) * 7, 1 + hash(i, 74) * 2.5, (hash(i, 75) - 0.5) * 0.3, 0, Math.PI * 2);
          gctx.fill();
        }
        for (let i = 0; i < 14; i++) {
          const x = hash(i, 76) * size;
          gctx.strokeStyle = L.grainDark;
          gctx.lineWidth = 1;
          gctx.beginPath();
          gctx.moveTo(x, hash(i, 77) * size);
          gctx.lineTo(x + 2, hash(i, 77) * size + 16);
          gctx.stroke();
        }
      } else {
        // mossStone: men gốm sơn dầu pha đốm rêu mềm
        for (let i = 0; i < 34; i++) {
          gctx.fillStyle = i % 3 === 0 ? L.grainLight : L.grainDark;
          gctx.beginPath();
          gctx.ellipse(hash(i, 81) * size, hash(i, 82) * size, 2 + hash(i, 83) * 6, 1.5 + hash(i, 84) * 3.5, hash(i, 85) * Math.PI, 0, Math.PI * 2);
          gctx.fill();
        }
      }
    }

    function getSurfaceGrain(mapId) {
      const key = MAP_LIGHTING[mapId] ? mapId : "default";
      if (MAP_GRAIN_CACHE[key]) return MAP_GRAIN_CACHE[key];
      if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
      try {
        const c = document.createElement("canvas");
        if (!c || c === canvas) return null;
        c.width = GRAIN_TILE_SIZE;
        c.height = GRAIN_TILE_SIZE;
        const gctx = c.getContext && c.getContext("2d");
        if (!gctx) return null;
        bakeSurfaceGrain(gctx, key, GRAIN_TILE_SIZE);
        MAP_GRAIN_CACHE[key] = c;
        return c;
      } catch {
        return null;
      }
    }

    function applySurfaceGrain(targetCtx, mapId, x, y, w, h, alpha = 0.22, alreadyClipped = false) {
      if (w <= 0 || h <= 0) return false;
      const tile = getSurfaceGrain(mapId);
      if (!tile) return false;
      targetCtx.save();
      if (!alreadyClipped) {
        targetCtx.beginPath();
        targetCtx.rect(x, y, w, h);
        targetCtx.clip();
      }
      targetCtx.globalAlpha *= alpha;
      for (let ty = y; ty < y + h; ty += GRAIN_TILE_SIZE) {
        const sh = Math.min(GRAIN_TILE_SIZE, y + h - ty);
        for (let tx = x; tx < x + w; tx += GRAIN_TILE_SIZE) {
          const sw = Math.min(GRAIN_TILE_SIZE, x + w - tx);
          targetCtx.drawImage(tile, 0, 0, sw, sh, tx, ty, sw, sh);
        }
      }
      targetCtx.restore();
      return true;
    }

    // Khung cắm sẵn 9-Slice Sprite PNG cho Trụ Ống & Mặt Đất (khi thả ảnh vào assets/sprites/ sẽ tự động ưu tiên dùng)
    const MAP_PIPE_SPRITE_URLS = {};
    const MAP_GROUND_SPRITE_URLS = {};
    const MAP_PIPE_SPRITES = {};
    const MAP_GROUND_SPRITES = {};

    function getPipeSprite(mapId) {
      const key = MAP_LIGHTING[mapId] ? mapId : "default";
      if (MAP_PIPE_SPRITES[key]) return MAP_PIPE_SPRITES[key];
      const url = MAP_PIPE_SPRITE_URLS[key];
      if (!url || typeof Image !== "function") return null;
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      MAP_PIPE_SPRITES[key] = img;
      return img;
    }

    function getGroundSprite(mapId) {
      const key = MAP_LIGHTING[mapId] ? mapId : "default";
      if (MAP_GROUND_SPRITES[key]) return MAP_GROUND_SPRITES[key];
      const url = MAP_GROUND_SPRITE_URLS[key];
      if (!url || typeof Image !== "function") return null;
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      MAP_GROUND_SPRITES[key] = img;
      return img;
    }

    function drawPipeSprite9Slice(img, px, pw, gapY, bottomY, gY, mapId) {
      const L = getMapLighting(mapId);
      const sw = img.naturalWidth;
      const sh = img.naturalHeight;
      const capSrcH = Math.max(1, Math.round(sh * 0.28));
      const bodySrcY = capSrcH;
      const bodySrcH = Math.max(1, sh - capSrcH);
      const capOver = 7;
      const capDrawH = 26;

      // Ống dưới: đầu trụ đúng bottomY, thân kéo xuống groundY
      if (gY - bottomY > 4) {
        const bodyH = Math.max(0, gY - (bottomY + capDrawH - 2));
        if (bodyH > 0) {
          ctx.drawImage(img, 0, bodySrcY, sw, bodySrcH, px, bottomY + capDrawH - 2, pw, bodyH);
          ctx.fillStyle = L.contactShadow;
          ctx.fillRect(px, bottomY + capDrawH - 2, pw, Math.min(8, bodyH));
        }
        ctx.drawImage(img, 0, 0, sw, capSrcH, px - capOver, bottomY, pw + capOver * 2, Math.min(capDrawH, gY - bottomY));
      }

      // Ống trên: lật dọc quanh gapY để giữ chính xác hitbox khe bay
      if (gapY > 4) {
        ctx.save();
        ctx.translate(0, gapY);
        ctx.scale(1, -1);
        const bodyH = Math.max(0, gapY - (capDrawH - 2));
        if (bodyH > 0) {
          ctx.drawImage(img, 0, bodySrcY, sw, bodySrcH, px, capDrawH - 2, pw, bodyH);
          ctx.fillStyle = L.contactShadow;
          ctx.fillRect(px, capDrawH - 2, pw, Math.min(8, bodyH));
        }
        ctx.drawImage(img, 0, 0, sw, capSrcH, px - capOver, 0, pw + capOver * 2, Math.min(capDrawH, gapY));
        ctx.restore();
      }

      // Lớp nhuộm khí quyển & viền sáng hướng nguồn sáng
      ctx.save();
      ctx.fillStyle = L.ambientTint;
      if (gapY > 0) ctx.fillRect(px, 0, pw, gapY);
      if (gY - bottomY > 0) ctx.fillRect(px, bottomY, pw, gY - bottomY);
      ctx.strokeStyle = L.rimLight;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (gapY > capDrawH) {
        ctx.moveTo(px + 2, 0);
        ctx.lineTo(px + 2, gapY - capDrawH);
      }
      if (gY - bottomY > capDrawH) {
        ctx.moveTo(px + 2, bottomY + capDrawH);
        ctx.lineTo(px + 2, gY);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawBackground() {
      if (selectedMap === "hell") {
        // Fallback gradient tức thì khi ảnh đang tải
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#120307");
        sky.addColorStop(0.35, "#3b0712");
        sky.addColorStop(0.7, "#7f1d1d");
        sky.addColorStop(1, "#c2410c");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Tranh nền hội họa tầng xa (Nhật thực máu & rặng núi lửa)
        drawMapBackdropImage("hell", 0.16, "rgba(28, 6, 12, 0.18)");

        // Dải khói tro nóng mảnh uốn lượn mềm ở tầng giữa
        const ashShift = worldTime * 0.28;
        ctx.save();
        for (let i = 0; i < 2; i++) {
          const ax = (((i * 680 + 180) - ashShift) % (W + 460) + (W + 460)) % (W + 460) - 220;
          const ay = 104 + i * 74 + Math.sin(worldTime * 0.02 + i * 2) * 8;
          ctx.fillStyle = i === 0 ? "rgba(45, 10, 16, 0.26)" : "rgba(194, 65, 12, 0.14)";
          ctx.beginPath();
          ctx.moveTo(ax - 95, ay);
          ctx.bezierCurveTo(ax - 30, ay - 12, ax + 45, ay + 12, ax + 115, ay - 2);
          ctx.bezierCurveTo(ax + 40, ay + 16, ax - 35, ay + 14, ax - 95, ay);
          ctx.fill();
        }
        ctx.restore();

        // Luồng Khí Nóng (updrafts) — Cơ chế gameplay
        if (updrafts && updrafts.length > 0) {
          for (const u of updrafts) {
            if (u.x + u.width < -40 || u.x > W + 40) continue;
            ctx.save();
            const colGrad = ctx.createLinearGradient(0, groundY, 0, 110);
            colGrad.addColorStop(0, "rgba(255, 110, 30, 0.44)");
            colGrad.addColorStop(0.5, "rgba(255, 140, 50, 0.20)");
            colGrad.addColorStop(1, "rgba(255, 180, 70, 0)");
            ctx.fillStyle = colGrad;
            ctx.fillRect(u.x, 110, u.width, groundY - 110);

            ctx.strokeStyle = "rgba(255, 224, 130, 0.58)";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            for (let i = 0; i < 3; i++) {
              const trailH = 44;
              const trailProg = ((worldTime * 5.5 + i * 52) % Math.max(80, groundY - 140));
              const ty = groundY - trailProg;
              const tx = u.x + (i + 1) * (u.width / 4) + Math.sin(worldTime * 0.1 + i) * 4;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.quadraticCurveTo(tx + 4, ty - trailH * 0.5, tx - 3, ty - trailH);
              ctx.stroke();
            }

            const fissureW = Math.max(12, u.width - 12);
            const fx = u.x + (u.width - fissureW) / 2;
            drawGlowSprite("#f97316", fx + fissureW * 0.5, groundY - 2, fissureW * 0.72, 0.45);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(fx, groundY - 3, fissureW, 3);
            ctx.restore();
          }
        }

        // Tàn lửa bay mềm mại
        ctx.save();
        for (let i = 0; i < 16; i++) {
          const x = ((i * 63 + worldTime * 0.55) % W);
          const y = groundY - 18 - ((i * 41 + worldTime * 1.25) % Math.max(90, groundY - 90));
          const a = 0.25 + 0.35 * Math.sin(worldTime * 0.09 + i * 1.7);
          ctx.fillStyle = i % 2 === 0 ? "rgba(253, 224, 71, " + a.toFixed(2) + ")" : "rgba(249, 115, 22, " + a.toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(x, y, (i % 3 === 0) ? 2.4 : 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (selectedMap === "heaven") {
        // MAP 3: Thiên Đường Bình Minh — Twilight azure dịu mắt (không chói)
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#1e3a8a");
        sky.addColorStop(0.45, "#2563eb");
        sky.addColorStop(0.78, "#60a5fa");
        sky.addColorStop(1, "#f59e0b");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("heaven", 0.14, "rgba(30, 58, 138, 0.16)");

        // Màn chiều dịu phía chân trời tách rõ cột đền và chim
        const duskVeil = ctx.createLinearGradient(0, groundY * 0.48, 0, groundY);
        duskVeil.addColorStop(0, "rgba(15, 23, 42, 0)");
        duskVeil.addColorStop(1, "rgba(30, 58, 138, 0.26)");
        ctx.fillStyle = duskVeil;
        ctx.fillRect(0, groundY * 0.48, W, groundY * 0.52);

        // 2 luồng nắng ấm mềm nhẹ
        ctx.save();
        ctx.fillStyle = "rgba(253, 224, 71, 0.065)";
        for (const [bx, bw, slant] of [[W - 150, 88, -170], [W - 40, 62, -250]]) {
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + bw, 0);
          ctx.lineTo(bx + bw + slant, groundY);
          ctx.lineTo(bx + slant, groundY);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (selectedMap === "abyssalSea") {
        // Fallback gradient nước sâu
        const sea = ctx.createLinearGradient(0, 0, 0, H);
        sea.addColorStop(0, "#0284c7");
        sea.addColorStop(0.32, "#0369a1");
        sea.addColorStop(0.68, "#0c4a6e");
        sea.addColorStop(1, "#062238");
        ctx.fillStyle = sea;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("abyssalSea", 0.16, "rgba(6, 34, 56, 0.16)");

        // Dải sóng mặt nước gợn sáng
        ctx.save();
        const surfGrad = ctx.createLinearGradient(0, 0, 0, 32);
        surfGrad.addColorStop(0, "rgba(125, 211, 252, 0.34)");
        surfGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = surfGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let x = 0; x <= W; x += 16) {
          const wy = 11 + Math.sin(worldTime * 0.04 + x * 0.02) * 4 + Math.sin(worldTime * 0.025 + x * 0.05) * 2.5;
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(W, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Tia khúc xạ nước sâu lay động
        ctx.save();
        ctx.fillStyle = "rgba(186, 230, 253, 0.055)";
        const rayData = [
          { xRatio: 0.14, w: 36, slant: 36, phase: 0 },
          { xRatio: 0.48, w: 54, slant: -34, phase: 1.8 },
          { xRatio: 0.80, w: 42, slant: 24, phase: 3.4 }
        ];
        for (const r of rayData) {
          const rSway = Math.sin(worldTime * 0.024 + r.phase) * 14;
          const rx = r.xRatio * W + rSway;
          ctx.beginPath();
          ctx.moveTo(rx, 0);
          ctx.lineTo(rx + r.w, 0);
          ctx.lineTo(rx + r.w + r.slant + rSway * 0.5, groundY);
          ctx.lineTo(rx + r.slant + rSway * 0.5, groundY);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Bóng cá đuối Manta bơi uyển chuyển tầng giữa
        const mantaPeriod = W + 420;
        const mantaX = (worldTime * 0.5) % mantaPeriod - 120;
        const mantaY = 148 + Math.sin(worldTime * 0.028) * 16;
        const wingFlap = Math.sin(worldTime * 0.055) * 11;
        ctx.save();
        ctx.fillStyle = "rgba(14, 116, 144, 0.24)";
        ctx.beginPath();
        ctx.moveTo(mantaX + 34, mantaY);
        ctx.quadraticCurveTo(mantaX + 5, mantaY - 10 - wingFlap * 0.5, mantaX - 8, mantaY - 24 - wingFlap);
        ctx.quadraticCurveTo(mantaX - 18, mantaY - 8, mantaX - 28, mantaY);
        ctx.quadraticCurveTo(mantaX - 18, mantaY + 8, mantaX - 8, mantaY + 24 + wingFlap);
        ctx.quadraticCurveTo(mantaX + 5, mantaY + 10 + wingFlap * 0.5, mantaX + 34, mantaY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(14, 116, 144, 0.22)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(mantaX - 28, mantaY);
        ctx.quadraticCurveTo(mantaX - 50, mantaY + Math.sin(worldTime * 0.05) * 5, mantaX - 68, mantaY);
        ctx.stroke();
        ctx.restore();

        // Rừng rong biển hữu cơ uốn lượn tầng gần
        const kelpClusters = [
          { offset: 48, stalks: [ { dx: 0, h: 112, w: 4.5, color: "#0f766e", phase: 0 }, { dx: 14, h: 78, w: 3.2, color: "#115e59", phase: 1.1 } ] },
          { offset: 250, stalks: [ { dx: 0, h: 68, w: 3, color: "#0d4f4b", phase: 2.2 }, { dx: 12, h: 124, w: 5, color: "#0f766e", phase: 0.6 } ] },
          { offset: 440, stalks: [ { dx: 0, h: 96, w: 4, color: "#115e59", phase: 3.0 } ] }
        ];
        const kelpCycle = 640;
        const kelpScroll = worldTime * 0.72;
        for (let base = -kelpCycle; base <= W + kelpCycle; base += kelpCycle) {
          for (const cl of kelpClusters) {
            const cx = base + cl.offset - (kelpScroll % kelpCycle);
            if (cx < -60 || cx > W + 60) continue;
            for (const s of cl.stalks) {
              const sx = cx + s.dx;
              const sway = Math.sin(worldTime * 0.035 + s.phase) * 16;
              ctx.strokeStyle = s.color;
              ctx.lineWidth = s.w;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(sx, groundY);
              ctx.quadraticCurveTo(sx + sway * 0.5, groundY - s.h * 0.5, sx + sway, groundY - s.h);
              ctx.stroke();
            }
          }
        }

        // Bọt khí li ti
        ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
        for (let i = 0; i < 14; i++) {
          const bx = (i * 47 + Math.sin(worldTime * 0.03 + i) * 12) % W;
          const by = groundY - ((worldTime * 1.35 + i * 48) % Math.max(80, groundY));
          ctx.beginPath();
          ctx.arc(bx, by, (i % 3) + 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (selectedMap === "spaceStation") {
        // Fallback gradient vũ trụ
        const cosmos = ctx.createLinearGradient(0, 0, 0, H);
        cosmos.addColorStop(0, "#030712");
        cosmos.addColorStop(0.5, "#0b0f19");
        cosmos.addColorStop(1, "#111827");
        ctx.fillStyle = cosmos;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("spaceStation", 0.12, "rgba(3, 7, 18, 0.16)");

        // Ánh sao nhấp nháy tinh tế & 1 sao băng
        for (let i = 0; i < 32; i++) {
          const sx = (i * 157.3) % W;
          const sy = (i * 91.7) % Math.max(120, groundY - 80);
          const starAlpha = 0.28 + 0.48 * Math.sin(worldTime * 0.08 + i);
          ctx.fillStyle = "rgba(224, 242, 254, " + starAlpha.toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 6 === 0) ? 1.8 : 1.0, 0, Math.PI * 2);
          ctx.fill();
        }

        const meteorCycle = (worldTime * 1.8) % 340;
        if (meteorCycle < 35) {
          const mx = W * 0.18 + meteorCycle * 6;
          const my = 30 + meteorCycle * 4.2;
          ctx.strokeStyle = "rgba(255, 255, 255, " + (1 - meteorCycle / 35).toFixed(2) + ")";
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx - 36, my - 26);
          ctx.stroke();
        }
      } else if (selectedMap === "cyberCity") {
        // Fallback gradient neo-metropolis
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#090418");
        sky.addColorStop(0.5, "#1e1145");
        sky.addColorStop(1, "#3b0764");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("cyberCity", 0.18, "rgba(15, 7, 36, 0.20)");

        // Ánh sương neon dịu chân trời
        const nebLow = ctx.createLinearGradient(0, groundY - 120, 0, groundY);
        nebLow.addColorStop(0, "rgba(236, 72, 153, 0)");
        nebLow.addColorStop(1, "rgba(236, 72, 153, 0.14)");
        ctx.fillStyle = nebLow;
        ctx.fillRect(0, groundY - 120, W, 120);
      } else if (selectedMap === "mysticForest") {
        // Fallback gradient rừng cổ đại
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#062c22");
        sky.addColorStop(0.52, "#0d4a3a");
        sky.addColorStop(1, "#1e3a5f");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("mysticForest", 0.15, "rgba(4, 30, 24, 0.18)");

        // Màn sương ngọc bích tầng thấp
        const mistGrad = ctx.createLinearGradient(0, groundY - 115, 0, groundY);
        mistGrad.addColorStop(0, "rgba(16, 185, 129, 0)");
        mistGrad.addColorStop(1, "rgba(16, 185, 129, 0.18)");
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, groundY - 115, W, 115);

        // Dây leo mềm đung đưa thưa ở mép trên kèm lá non
        const vinePeriod = 1120;
        ctx.save();
        ctx.strokeStyle = "#047857";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        for (const [off, vLen] of [[150, 74], [560, 102], [940, 64]]) {
          const vx = (((off - worldTime * 0.42) % vinePeriod) + vinePeriod) % vinePeriod - 60;
          if (vx < -40 || vx > W + 40) continue;
          const sway = Math.sin(worldTime * 0.03 + off) * 10;
          ctx.beginPath();
          ctx.moveTo(vx, 0);
          ctx.quadraticCurveTo(vx + sway, vLen * 0.5, vx + sway * 0.6, vLen);
          ctx.stroke();
          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.ellipse(vx + sway * 0.6, vLen, 5, 2.5, 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (selectedMap === "clockworkRealm") {
        // Fallback gradient đồng hồ hơi nước
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#1c1208");
        sky.addColorStop(0.55, "#3d2610");
        sky.addColorStop(1, "#69401a");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("clockworkRealm", 0.14, "rgba(28, 18, 8, 0.16)");

        // Vòng thiên văn Astrolabe mờ xoay rất chậm tạo chiều sâu động
        ctx.save();
        ctx.globalAlpha = 0.09;
        ctx.translate(W * 0.5, groundY * 0.46);
        ctx.rotate((worldTime * 0.004) % (Math.PI * 2));
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([18, 14]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(W * 0.42, 220), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Làn hơi ấm nhẹ bay xiên
        ctx.save();
        ctx.fillStyle = "rgba(251, 191, 36, 0.06)";
        for (const [bx, bw] of [[W * 0.25, 76], [W * 0.76, 62]]) {
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + bw, 0);
          ctx.lineTo(bx - 120, groundY);
          ctx.lineTo(bx - 120 - bw, groundY);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (selectedMap === "metroStreet") {
        // MAP 9: Đại Lộ Mùa Thu Lá Đỏ — Nắng chiều trong trẻo
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#38bdf8");
        sky.addColorStop(0.38, "#7dd3fc");
        sky.addColorStop(0.70, "#e0f2fe");
        sky.addColorStop(1, "#fde68a");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("metroStreet", 0.16, "rgba(254, 243, 199, 0.08)");

        // Lá phong đỏ vàng rơi nghiêng theo gió thu
        ctx.save();
        for (let l = 0; l < 7; l++) {
          const lx = W - ((worldTime * (1.2 + (l % 3) * 0.4) + l * 115) % (W + 80)) + 40;
          const ly = 110 + ((l * 79) % Math.max(120, groundY - 170)) + Math.sin(worldTime * 0.06 + l) * 16;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(worldTime * 0.05 + l);
          ctx.fillStyle = l % 3 === 0 ? "#dc2626" : (l % 3 === 1 ? "#ea580c" : "#facc15");
          ctx.beginPath();
          ctx.moveTo(0, -4.5);
          ctx.quadraticCurveTo(5.5, -1, 6, 1.5);
          ctx.quadraticCurveTo(0, 3.8, -6, 1.5);
          ctx.quadraticCurveTo(-5.5, -1, 0, -4.5);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else {
        // MAP 1: Mặc Định — Thung lũng xanh & nắng chiều
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#62c8ef");
        sky.addColorStop(0.72, "#b5efff");
        sky.addColorStop(1, "#e3f8ff");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        drawMapBackdropImage("default", 0.16, "rgba(224, 242, 254, 0.06)");

        // Tia nắng chiều nhẹ góc phải
        ctx.save();
        ctx.fillStyle = "rgba(254, 249, 195, 0.07)";
        ctx.beginPath();
        ctx.moveTo(W - 140, 0);
        ctx.lineTo(W - 40, 0);
        ctx.lineTo(W - 220, groundY);
        ctx.lineTo(W - 320, groundY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Hạt môi trường từng map (bo mềm, không vẽ ô vuông thô)
      for (const p of ambientParticles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        if (p.kind === "ember") {
          ctx.fillStyle = "#ff9f1c";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "bubble") {
          ctx.strokeStyle = "#bae6fd";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "star") {
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.size * 0.65), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "neonRain") {
          ctx.strokeStyle = p.color || "#06b6d4";
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + 12);
          ctx.stroke();
        } else if (p.kind === "firefly") {
          const breathAlpha = 0.35 + 0.65 * Math.abs(Math.sin(worldTime * 0.08 + p.x));
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * breathAlpha;
          ctx.fillStyle = "#bef264";
          ctx.beginPath();
          ctx.arc(p.x, p.y + Math.sin(worldTime * 0.08 + p.x) * 3, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "goldDust") {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.size * 0.65), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(worldTime * 0.05 + p.x) * 0.6);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // ---- Vẽ Đàn Cá Ngược Chiều (Map Đáy Đại Dương) ----
    function drawFish(targetLayer) {
      if (selectedMap !== "abyssalSea" || fishList.length === 0) return;

      const cfg = FISH_CONFIG[selectedLevel] || FISH_CONFIG.normal;
      const baseAlpha = targetLayer === "bg" ? 0.42 : cfg.fgAlpha;
      const isBg = targetLayer === "bg";

      for (const f of fishList) {
        if (f.layer !== targetLayer) continue;
        if (f.x < -60 || f.x > W + 60) continue;

        ctx.save();
        ctx.globalAlpha = baseAlpha;
        ctx.translate(f.x, f.y);

        // Góc xoay nhẹ theo hướng di chuyển kết hợp sóng uốn
        const angle = Math.atan2(
          f.scatterVy + Math.cos(worldTime * f.waveFreq + f.phase) * 0.8,
          f.vx + f.scatterVx
        );
        ctx.rotate(angle);

        // Bảng màu theo colorType và layer (bg dùng tông tối / lạnh hơn để tách chiều sâu)
        let bodyColor, bellyColor, finColor, eyeWhite = "#ffffff", eyePupil = "#0f172a";

        if (f.colorType === "silver") {
          bodyColor = isBg ? "#0e7490" : "#7dd3fc";
          bellyColor = isBg ? "#38bdf8" : "#e0f2fe";
          finColor = isBg ? "#155e75" : "#0284c7";
        } else if (f.colorType === "coral") {
          bodyColor = isBg ? "#be123c" : "#fb7185";
          bellyColor = isBg ? "#f43f5e" : "#fecdd3";
          finColor = isBg ? "#881337" : "#e11d48";
        } else {
          // "glow"
          bodyColor = isBg ? "#7e22ce" : "#d8b4fe";
          bellyColor = isBg ? "#a855f7" : "#f3e8ff";
          finColor = isBg ? "#581c87" : "#9333ea";

          // Giả lập phát sáng bằng elip bán trong suốt lớn hơn 1.35x không dùng shadowBlur
          ctx.fillStyle = isBg ? "rgba(147, 51, 234, 0.18)" : "rgba(192, 132, 252, 0.25)";
          ctx.beginPath();
          ctx.ellipse(0, 0, f.size * 1.35, f.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        const tailWag = Math.sin(worldTime * 0.38 + f.tailPhase) * (f.size * 0.35);

        // 1. Vây đuôi (tam giác nối từ -size * 0.85 ra -size * 1.45, đầu đuôi lắc theo tailWag)
        ctx.fillStyle = finColor;
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.85, 0);
        ctx.lineTo(-f.size * 1.45, -f.size * 0.45 + tailWag);
        ctx.lineTo(-f.size * 1.22, tailWag * 0.3);
        ctx.lineTo(-f.size * 1.45, f.size * 0.45 + tailWag);
        ctx.closePath();
        ctx.fill();

        // 2. Vây lưng (tam giác nhỏ phía trên thân)
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.18, -f.size * 0.45);
        ctx.lineTo(-f.size * 0.42, -f.size * 0.88);
        ctx.lineTo(f.size * 0.18, -f.size * 0.45);
        ctx.closePath();
        ctx.fill();

        // 3. Vây bụng (nhỏ phía dưới)
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.10, f.size * 0.45);
        ctx.lineTo(-f.size * 0.28, f.size * 0.76);
        ctx.lineTo(f.size * 0.12, f.size * 0.45);
        ctx.closePath();
        ctx.fill();

        // 4. Thân cá (hình elip)
        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();

        // 5. Bụng cá (sáng màu)
        ctx.fillStyle = bellyColor;
        ctx.beginPath();
        ctx.ellipse(0, f.size * 0.14, f.size * 0.82, f.size * 0.32, 0, 0, Math.PI);
        ctx.fill();

        // 6. Mắt cá (chấm trắng ở size * 0.48, -size * 0.12 + con ngươi đen nhỏ bên trong)
        const eyeX = f.size * 0.48;
        const eyeY = -f.size * 0.12;
        const eyeR = Math.max(1.5, f.size * 0.16);
        ctx.fillStyle = eyeWhite;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = eyePupil;
        ctx.beginPath();
        ctx.arc(eyeX + eyeR * 0.25, eyeY, eyeR * 0.52, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawSpeedLines() {
      const isFast =
        (bonusPhase === "active" && (activeBonusType === "turbo" || activeBonusType === "jackpot")) ||
        (selectedMap === "spaceStation" && hyperTimer > 0);
      if (!isFast) return;

      ctx.save();
      ctx.strokeStyle =
        selectedMap === "spaceStation" && hyperTimer > 0
          ? "rgba(34, 211, 238, 0.4)"
          : activeBonusType === "jackpot"
          ? "rgba(255, 245, 180, 0.35)"
          : "rgba(255, 150, 180, 0.35)";
      ctx.lineWidth = 2;

      for (let i = 0; i < 10; i++) {
        const y = ((i * 67 + 25) % (groundY - 40)) + 20;
        const x = W - ((worldTime * 18 + i * 95) % (W + 140));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 75, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawWindRings() {
      const L = getMapLighting(selectedMap);
      for (const ring of windRings) {
        if (ring.used) continue;
        ctx.save();
        ctx.translate(ring.x, ring.y);
        drawGlowSprite("#72efdd", 0, 0, ring.radius * 1.6, 0.28);

        // Vòng nguyệt quế vàng - trắng viền ánh sáng dịu
        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 5.0;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, ring.radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, ring.radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, ring.radius * 0.8, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Đường gió xoắn ốc lõi giữa
        ctx.strokeStyle = "#72efdd";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        const spin = worldTime * 0.15;
        for (let t = 0; t < 2.5 * Math.PI; t += 0.2) {
          const r = 2 + t * 2.2;
          const sx = Math.cos(t + spin) * (r * 0.4);
          const sy = Math.sin(t + spin) * r;
          if (t === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        // Đôi cánh thiên thần mini 2 bên vỗ nhẹ
        const wingFlap = Math.sin(worldTime * 0.25) * 4;
        // Cánh trái
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-12, -8);
        ctx.quadraticCurveTo(-22, -14 + wingFlap, -28, -6 + wingFlap);
        ctx.quadraticCurveTo(-20, 2, -12, 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Cánh phải
        ctx.beginPath();
        ctx.moveTo(12, -8);
        ctx.quadraticCurveTo(22, -14 + wingFlap, 28, -6 + wingFlap);
        ctx.quadraticCurveTo(20, 2, 12, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }
    }

    function drawHyperGates() {
      const L = getMapLighting(selectedMap);
      for (const g of hyperGates) {
        if (g.used) continue;
        ctx.save();
        ctx.translate(g.x, g.y);
        drawGlowSprite("#38bdf8", 0, 0, g.radius * 1.45, 0.30);

        // Nền bát giác mờ
        ctx.fillStyle = L.ambientTint;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const px = Math.cos(a) * (g.radius * 0.55);
          const py = Math.sin(a) * g.radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Khung bát giác ngoài xoay thuận #22d3ee
        const rot1 = (worldTime * 0.03) % (Math.PI * 2);
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = rot1 + (i * Math.PI) / 4;
          const px = Math.cos(a) * (g.radius * 0.52);
          const py = Math.sin(a) * g.radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Khung bát giác trong xoay ngược #818cf8
        const rot2 = (-worldTime * 0.04) % (Math.PI * 2);
        ctx.strokeStyle = "#818cf8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = rot2 + (i * Math.PI) / 4;
          const px = Math.cos(a) * (g.radius * 0.38);
          const py = Math.sin(a) * (g.radius * 0.72);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Mũi tên >> trượt lặp về phía trước
        const slide = (worldTime * 0.8) % 12 - 6;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        // Mũi tên 1
        ctx.moveTo(-5 + slide, -6);
        ctx.lineTo(1 + slide, 0);
        ctx.lineTo(-5 + slide, 6);
        // Mũi tên 2
        ctx.moveTo(3 + slide, -6);
        ctx.lineTo(9 + slide, 0);
        ctx.lineTo(3 + slide, 6);
        ctx.stroke();

        // Nhãn nhỏ +2
        ctx.font = "bold 11px Arial";
        ctx.fillStyle = "#a5f3fc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+2", 0, 16);

        ctx.restore();
      }
    }

    function drawMeteors() {
      for (const m of meteors) {
        ctx.save();
        if (m.warnTimer > 0) {
          // Đường laser đỏ nét đứt tăng dần độ rõ (alpha từ 0.25 lên 0.95) và tần số nhấp nháy khi warnTimer đếm ngược về 0
          const progress = Math.max(0, Math.min(1, 1 - (m.warnTimer / 72)));
          const baseAlpha = 0.25 + 0.70 * progress;
          const blinkRate = 0.3 + 0.7 * progress;
          const flash = Math.sin(worldTime * blinkRate * 12) > 0 ? 1 : 0.45;
          const laserAlpha = Math.min(0.95, baseAlpha * flash);

          ctx.strokeStyle = `rgba(239, 68, 68, ${laserAlpha})`;
          ctx.lineWidth = 2 + progress * 1.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x + m.vx * 85, m.y + m.vy * 85);
          ctx.stroke();
          ctx.setLineDash([]);

          // Tâm ngắm nhỏ (reticle) ở mép phải nơi thiên thạch sắp lao vào
          const reticleX = W - 16;
          const reticleY = Math.max(30, Math.min(groundY - 30, m.y));
          ctx.strokeStyle = `rgba(239, 68, 68, ${laserAlpha})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(reticleX, reticleY, 8 + Math.sin(worldTime * 0.4) * 2, 0, Math.PI * 2);
          ctx.stroke();

          // Dấu thập tâm ngắm
          ctx.beginPath();
          ctx.moveTo(reticleX - 11, reticleY);
          ctx.lineTo(reticleX + 11, reticleY);
          ctx.moveTo(reticleX, reticleY - 11);
          ctx.lineTo(reticleX, reticleY + 11);
          ctx.stroke();

          // Ký hiệu cảnh báo
          ctx.fillStyle = `rgba(239, 68, 68, ${laserAlpha})`;
          ctx.font = "bold 13px Arial";
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText("⚠", reticleX - 14, reticleY);
        } else {
          const backAngle = Math.atan2(-m.vy, -m.vx);
          const forwardAngle = Math.atan2(m.vy, m.vx);

          // 1. Vẽ đuôi khí quyển 3 lớp (Re-entry Wake)
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(backAngle);

          // Lớp ngoài: đỏ sẫm khói mờ
          ctx.fillStyle = "rgba(153, 27, 27, 0.35)";
          ctx.beginPath();
          ctx.moveTo(0, -m.radius * 0.95);
          ctx.quadraticCurveTo(m.radius * 2.2, -m.radius * 0.75, m.radius * 4.8, 0);
          ctx.quadraticCurveTo(m.radius * 2.2, m.radius * 0.75, 0, m.radius * 0.95);
          ctx.closePath();
          ctx.fill();

          // Lớp giữa: cam rực
          ctx.fillStyle = "rgba(249, 115, 22, 0.65)";
          ctx.beginPath();
          ctx.moveTo(0, -m.radius * 0.7);
          ctx.quadraticCurveTo(m.radius * 1.6, -m.radius * 0.5, m.radius * 3.2, 0);
          ctx.quadraticCurveTo(m.radius * 1.6, m.radius * 0.5, 0, m.radius * 0.7);
          ctx.closePath();
          ctx.fill();

          // Lõi trong: vàng trắng
          ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
          ctx.beginPath();
          ctx.moveTo(0, -m.radius * 0.42);
          ctx.quadraticCurveTo(m.radius * 0.9, -m.radius * 0.28, m.radius * 1.8, 0);
          ctx.quadraticCurveTo(m.radius * 0.9, m.radius * 0.28, 0, m.radius * 0.42);
          ctx.closePath();
          ctx.fill();

          ctx.restore();

          // 2. Vẽ thân đá xoay đa giác 10 cạnh & gradient
          ctx.save();
          ctx.translate(m.x, m.y);

          // Gradient chuyển từ xám đá sáng ở mặt trước sang đen than ở mặt sau
          const grad = ctx.createLinearGradient(
            -Math.cos(forwardAngle) * m.radius,
            -Math.sin(forwardAngle) * m.radius,
            Math.cos(forwardAngle) * m.radius,
            Math.sin(forwardAngle) * m.radius
          );
          grad.addColorStop(0, "#0f172a");
          grad.addColorStop(0.5, "#475569");
          grad.addColorStop(1, "#94a3b8");

          // Xoay thân đá theo m.rot
          ctx.save();
          ctx.rotate(m.rot || 0);
          ctx.fillStyle = grad;
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          const verts = m.vertices;
          if (verts && verts.length > 0) {
            ctx.moveTo(verts[0].x, verts[0].y);
            for (let i = 1; i < verts.length; i++) {
              ctx.lineTo(verts[i].x, verts[i].y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Hố va chạm (craters)
          if (m.craters) {
            for (const c of m.craters) {
              ctx.fillStyle = "#1e293b";
              ctx.beginPath();
              ctx.arc(c.ox, c.oy, c.r, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = "rgba(15, 23, 42, 0.75)";
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
          ctx.restore(); // hết xoay m.rot

          // 3. Vết nứt nóng chảy ở mặt tiếp xúc & vòng cung nhiệt (bow shock)
          ctx.save();
          ctx.rotate(forwardAngle);

          // Vết nứt màu cam vàng
          if (m.cracks) {
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 1.3;
            for (const cr of m.cracks) {
              ctx.beginPath();
              const sx = Math.cos(cr.ang) * (m.radius * 0.82);
              const sy = Math.sin(cr.ang) * (m.radius * 0.82);
              ctx.moveTo(sx, sy);
              const ex = sx - Math.cos(cr.ang + cr.branchAng) * cr.len;
              const ey = sy - Math.sin(cr.ang + cr.branchAng) * cr.len;
              ctx.lineTo(ex, ey);
              ctx.stroke();
            }
          }

          // Vòng cung nhiệt (bow shock) 2 lớp không dùng shadowBlur
          ctx.strokeStyle = "rgba(249, 115, 22, 0.45)";
          ctx.lineWidth = 4.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(0, 0, m.radius + 3.5, -0.68, 0.68);
          ctx.stroke();

          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, m.radius + 3.5, -0.68, 0.68);
          ctx.stroke();

          ctx.restore();

          ctx.restore();
        }
        ctx.restore();
      }
    }

    // ---- Object Chướng Ngại Vật Hội Họa Riêng Biệt Cho 9 Map (Giữ nguyên hitbox + khung 9-slice sprite) ----
    function drawPipe(pipe) {
      if (pipe.broken) return;

      const L = getMapLighting(selectedMap);
      const ink = L.shadowInk;

      if (pipe.glitchTimer > 0) {
        pipe.glitchTimer -= 1;
        ctx.save();
        ctx.strokeStyle = Math.sin(worldTime * 0.4) > 0 ? "#06b6d4" : "#ec4899";
        ctx.lineWidth = 3.0;
        ctx.strokeRect(pipe.x - 2, 0, pipeWidth + 4, pipe.gapY);
        ctx.strokeRect(pipe.x - 2, pipe.gapY + pipe.gap, pipeWidth + 4, groundY - (pipe.gapY + pipe.gap));
        ctx.restore();
      }
      const bottomY = pipe.gapY + pipe.gap;
      const pSeed = Number(pipe.seed || 1.3);
      const px = pipe.x;
      const pw = pipeWidth;

      const drawMetroSignalBox = (topY) => {
        ctx.save();
        ctx.fillStyle = "#2b211f";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        roundedRect(px - 6, topY, pw + 12, 24, 9);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.3;
        roundedRect(px - 4, topY + 2, pw + 8, 20, 7);
        ctx.stroke();
        const cx = px + pw * 0.5;
        for (const [key, col, dx] of [["red", "#ef4444", -16], ["yellow", "#facc15", 0], ["green", "#22c55e", 16]]) {
          const on = streetLightPhase === key;
          ctx.fillStyle = on ? col : "#1a1413";
          ctx.beginPath();
          ctx.arc(cx + dx, topY + 12, 5.2, 0, Math.PI * 2);
          ctx.fill();
          if (on) drawGlowSprite(col, cx + dx, topY + 12, 13, 0.55);
        }
        ctx.restore();
      };

      const drawCapOcclusionAndRim = (shaftX, shaftW, topShaftH, botShaftY, botShaftH, capH) => {
        ctx.save();
        // Bóng hắt mềm ngay dưới gờ mũ trụ
        ctx.fillStyle = L.contactShadow;
        if (topShaftH > 10) ctx.fillRect(shaftX, pipe.gapY - capH - 9, shaftW, 9);
        if (botShaftH > 10) ctx.fillRect(shaftX, botShaftY, shaftW, 9);

        // Lớp nhuộm khí quyển hòa hợp với nền tranh
        ctx.fillStyle = L.ambientTint;
        if (topShaftH > 0) ctx.fillRect(shaftX, 0, shaftW, topShaftH);
        if (botShaftH > 0) ctx.fillRect(shaftX, botShaftY, shaftW, botShaftH);

        // Viền sáng ngược (rim-light) theo nguồn sáng bản đồ
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (topShaftH > 4) {
          ctx.moveTo(shaftX + 2.2, 2);
          ctx.lineTo(shaftX + 2.2, topShaftH - 2);
        }
        if (botShaftH > 4) {
          ctx.moveTo(shaftX + 2.2, botShaftY + 2);
          ctx.lineTo(shaftX + 2.2, groundY - 2);
        }
        ctx.stroke();
        ctx.restore();
      };

      // Nếu có sprite PNG 9-slice trong assets/sprites/ đã tải xong thì ưu tiên render sprite
      const pipeSprite = getPipeSprite(selectedMap);
      if (pipeSprite && pipeSprite.complete && pipeSprite.naturalWidth > 0 && pipeSprite.naturalHeight > 0) {
        drawPipeSprite9Slice(pipeSprite, px, pw, pipe.gapY, bottomY, groundY, selectedMap);
        if (selectedMap === "metroStreet") {
          drawMetroSignalBox(pipe.gapY - 24);
          drawMetroSignalBox(bottomY);
        }
      } else if (selectedMap === "hell") {
        // MAP 2: Trụ đá Obsidian nứt gãy hữu cơ + thớ đá + khe dung nham rực lửa
        const grad = ctx.createLinearGradient(px, 0, px + pw, 0);
        grad.addColorStop(0, "#1c070b");
        grad.addColorStop(0.28, "#571b1e");
        grad.addColorStop(0.62, "#351015");
        grad.addColorStop(1, "#180609");

        const drawCragColumn = (y0, y1, isTop) => {
          const edgeY = isTop ? y1 : y0;
          const farY = isTop ? y0 : y1;
          ctx.save();
          ctx.beginPath();
          if (isTop) {
            ctx.moveTo(px + 2, farY);
            ctx.lineTo(px + pw - 2, farY);
            ctx.lineTo(px + pw + 3, edgeY - 26);
            ctx.lineTo(px + pw - 10, edgeY - 4);
            ctx.lineTo(px + pw * 0.68, edgeY - 15);
            ctx.lineTo(px + pw * 0.5 + Math.sin(pSeed) * 4, edgeY);
            ctx.lineTo(px + pw * 0.28, edgeY - 13);
            ctx.lineTo(px + 9, edgeY - 2);
            ctx.lineTo(px - 3, edgeY - 22);
          } else {
            ctx.moveTo(px - 3, edgeY + 22);
            ctx.lineTo(px + 9, edgeY + 2);
            ctx.lineTo(px + pw * 0.28, edgeY + 13);
            ctx.lineTo(px + pw * 0.5 - Math.sin(pSeed) * 4, edgeY);
            ctx.lineTo(px + pw * 0.68, edgeY + 15);
            ctx.lineTo(px + pw - 10, edgeY + 4);
            ctx.lineTo(px + pw + 3, edgeY + 26);
            ctx.lineTo(px + pw - 2, farY);
            ctx.lineTo(px + 2, farY);
          }
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();

          // Nướng thớ đá bazan vào trong silhouette trụ đá
          ctx.save();
          ctx.clip();
          applySurfaceGrain(ctx, "hell", px - 4, Math.min(farY, edgeY), pw + 8, Math.abs(edgeY - farY), 0.34, true);
          // Diện đá vát sáng tro đỏ bên trái
          ctx.fillStyle = "rgba(185, 28, 28, 0.20)";
          ctx.fillRect(px - 2, Math.min(farY, edgeY), pw * 0.34, Math.abs(edgeY - farY));
          ctx.fillStyle = L.ambientTint;
          ctx.fillRect(px - 4, Math.min(farY, edgeY), pw + 8, Math.abs(edgeY - farY));
          ctx.restore();

          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Mép nóng chảy cam rực + lõi vàng ở mặt khe bay
          drawGlowSprite("#f97316", px + pw * 0.5, edgeY, pw * 0.72, 0.26);
          ctx.strokeStyle = "#fb923c";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          if (isTop) {
            ctx.moveTo(px - 1, edgeY - 20);
            ctx.lineTo(px + 9, edgeY - 2);
            ctx.lineTo(px + pw * 0.28, edgeY - 13);
            ctx.lineTo(px + pw * 0.5 + Math.sin(pSeed) * 4, edgeY);
            ctx.lineTo(px + pw * 0.68, edgeY - 15);
            ctx.lineTo(px + pw - 10, edgeY - 4);
            ctx.lineTo(px + pw + 1, edgeY - 24);
          } else {
            ctx.moveTo(px - 1, edgeY + 20);
            ctx.lineTo(px + 9, edgeY + 2);
            ctx.lineTo(px + pw * 0.28, edgeY + 13);
            ctx.lineTo(px + pw * 0.5 - Math.sin(pSeed) * 4, edgeY);
            ctx.lineTo(px + pw * 0.68, edgeY + 15);
            ctx.lineTo(px + pw - 10, edgeY + 4);
            ctx.lineTo(px + pw + 1, edgeY + 24);
          }
          ctx.stroke();
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Khe nứt dung nham phân nhánh dọc thân đá (2 lớp: cam + vàng)
          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(px + pw * 0.34, farY + (isTop ? 6 : -6));
          ctx.lineTo(px + pw * 0.45, (farY + edgeY) * 0.5);
          ctx.lineTo(px + pw * 0.32, edgeY + (isTop ? -14 : 14));
          ctx.moveTo(px + pw * 0.45, (farY + edgeY) * 0.5);
          ctx.lineTo(px + pw * 0.66, (farY + edgeY) * 0.5 + (isTop ? 20 : -20));
          ctx.stroke();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.restore();
        };
        if (pipe.gapY > 12) drawCragColumn(0, pipe.gapY, true);
        if (groundY - bottomY > 12) drawCragColumn(bottomY, groundY, false);
      } else if (selectedMap === "heaven") {
        // MAP 3: Cột đền cẩm thạch vân đá & Đầu cột Ionic cuộn vàng chạm khắc
        const marble = ctx.createLinearGradient(px, 0, px + pw, 0);
        marble.addColorStop(0, "#4c5c82");
        marble.addColorStop(0.24, "#f5f0e6");
        marble.addColorStop(0.56, "#d7dbe8");
        marble.addColorStop(0.86, "#6d7fa3");
        marble.addColorStop(1, "#3b4b70");

        const topH = Math.max(0, pipe.gapY - 22);
        const botY = bottomY + 22;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = marble;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (topH > 0) {
          ctx.fillRect(px + 6, 0, pw - 12, topH);
          applySurfaceGrain(ctx, "heaven", px + 6, 0, pw - 12, topH, 0.28);
          ctx.strokeRect(px + 6, 0, pw - 12, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 6, botY, pw - 12, botH);
          applySurfaceGrain(ctx, "heaven", px + 6, botY, pw - 12, botH, 0.28);
          ctx.strokeRect(px + 6, botY, pw - 12, botH);
        }

        // Rãnh sáo cổ điển mềm (bóng + viền sáng)
        for (const f of [18, 30, 42, 54]) {
          if (topH > 4) {
            ctx.strokeStyle = "rgba(48, 65, 102, 0.42)";
            ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.moveTo(px + f, 0); ctx.lineTo(px + f, topH); ctx.stroke();
            ctx.strokeStyle = "rgba(255, 251, 235, 0.55)";
            ctx.lineWidth = 1.0;
            ctx.beginPath(); ctx.moveTo(px + f + 1.8, 0); ctx.lineTo(px + f + 1.8, topH); ctx.stroke();
          }
          if (botH > 4) {
            ctx.strokeStyle = "rgba(48, 65, 102, 0.42)";
            ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.moveTo(px + f, botY); ctx.lineTo(px + f, groundY); ctx.stroke();
            ctx.strokeStyle = "rgba(255, 251, 235, 0.55)";
            ctx.lineWidth = 1.0;
            ctx.beginPath(); ctx.moveTo(px + f + 1.8, botY); ctx.lineTo(px + f + 1.8, groundY); ctx.stroke();
          }
        }
        drawCapOcclusionAndRim(px + 6, pw - 12, topH, botY, botH, 22);

        const drawCapital = (capY, isTop) => {
          ctx.save();
          const base = isTop ? capY - 22 : capY;
          const gCap = ctx.createLinearGradient(px - 6, base, px - 6, base + 22);
          gCap.addColorStop(0, "#fbbf24");
          gCap.addColorStop(0.45, "#d97706");
          gCap.addColorStop(1, "#92400e");
          ctx.fillStyle = gCap;
          ctx.strokeStyle = "#4c2c12";
          ctx.lineWidth = 2.0;
          roundedRect(px - 6, base, pw + 12, 22, 5);
          ctx.fill();
          ctx.stroke();
          // 2 đầu cuộn Ionic hai bên
          for (const sx of [px - 3, px + pw + 3]) {
            ctx.fillStyle = "#f59e0b";
            ctx.beginPath(); ctx.arc(sx, base + 11, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fef3c7";
            ctx.beginPath(); ctx.arc(sx - 1, base + 10, 3, 0, Math.PI * 2); ctx.fill();
          }
          // Gờ vàng sáng bóng & rim-light
          ctx.fillStyle = "#fef3c7";
          roundedRect(px + 6, isTop ? base + 15 : base + 3, pw - 12, 4, 2);
          ctx.fill();
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.4;
          roundedRect(px - 4, base + 2, pw + 8, 18, 4);
          ctx.stroke();
          ctx.restore();
        };
        drawCapital(pipe.gapY, true);
        drawCapital(bottomY, false);
      } else if (selectedMap === "abyssalSea") {
        // MAP 4: Cột gỗ tàu đắm cũ bọc hà, thớ gỗ ẩm & rặng san hô phát quang
        const wood = ctx.createLinearGradient(px, 0, px + pw, 0);
        wood.addColorStop(0, "#102833");
        wood.addColorStop(0.28, "#6a4a2f");
        wood.addColorStop(0.68, "#3e2b1d");
        wood.addColorStop(1, "#0e222e");

        const topH = Math.max(0, pipe.gapY - 14);
        const botY = bottomY + 18;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = wood;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (pipe.gapY > 20) {
          roundedRect(px + 6, -4, pw - 12, topH, 4);
          ctx.fill();
          ctx.save();
          ctx.clip();
          applySurfaceGrain(ctx, "abyssalSea", px + 6, 0, pw - 12, Math.max(0, pipe.gapY - 18), 0.34, true);
          ctx.restore();
          ctx.stroke();
        }
        if (groundY - bottomY > 20) {
          roundedRect(px + 6, botY, pw - 12, groundY - bottomY - 14, 4);
          ctx.fill();
          ctx.save();
          ctx.clip();
          applySurfaceGrain(ctx, "abyssalSea", px + 6, botY, pw - 12, botH, 0.34, true);
          ctx.restore();
          ctx.stroke();
        }

        // Đai sắt rỉ & đinh tán xanh rêu
        ctx.fillStyle = "#1d4554";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        if (pipe.gapY > 56) {
          ctx.fillRect(px + 4, pipe.gapY - 46, pw - 8, 7);
          ctx.strokeRect(px + 4, pipe.gapY - 46, pw - 8, 7);
        }
        if (groundY - bottomY > 56) {
          ctx.fillRect(px + 4, bottomY + 42, pw - 8, 7);
          ctx.strokeRect(px + 4, bottomY + 42, pw - 8, 7);
        }
        drawCapOcclusionAndRim(px + 6, pw - 12, Math.max(0, pipe.gapY - 18), botY, botH, 18);

        const drawBranchCoral = (yEdge, dir) => {
          ctx.save();
          ctx.lineCap = "round";
          const sway = Math.sin(worldTime * 0.04 + pSeed) * 2.5;
          for (let b = 0; b < 3; b++) {
            const bx = px + 14 + b * 22;
            const len = 19 + (b === 1 ? 6 : 0);
            ctx.lineWidth = 6.5;
            ctx.strokeStyle = b === 1 ? "#c084fc" : "#fb7185";
            ctx.beginPath();
            ctx.moveTo(bx, yEdge - dir * len);
            ctx.quadraticCurveTo(bx + sway, yEdge - dir * len * 0.45, bx + (b - 1) * 5, yEdge);
            ctx.stroke();
            ctx.lineWidth = 2.6;
            ctx.strokeStyle = b === 1 ? "#f3e8ff" : "#ffe4e6";
            ctx.beginPath();
            ctx.moveTo(bx - 1, yEdge - dir * len * 0.85);
            ctx.quadraticCurveTo(bx + sway * 0.6, yEdge - dir * len * 0.5, bx + (b - 1) * 3, yEdge - dir * 5);
            ctx.stroke();
          }
          // Đế rêu bọc gỗ phát sáng caustic
          ctx.fillStyle = "#0f766e";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.ellipse(px + pw * 0.5, yEdge - dir * 18, pw * 0.49, 7.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(px + pw * 0.5, yEdge - dir * 19, pw * 0.36, 3, 0, Math.PI, 0);
          ctx.stroke();
          ctx.restore();
        };
        drawBranchCoral(pipe.gapY, 1);
        drawBranchCoral(bottomY, -1);
      } else if (selectedMap === "spaceStation") {
        // MAP 5: Trụ hợp kim titan vát xước & đầu phóng Plasma phát hồ quang
        const alloy = ctx.createLinearGradient(px, 0, px + pw, 0);
        alloy.addColorStop(0, "#1c2d4a");
        alloy.addColorStop(0.28, "#dbeafe");
        alloy.addColorStop(0.62, "#6d84a8");
        alloy.addColorStop(1, "#182842");

        const topH = Math.max(0, pipe.gapY - 22);
        const botY = bottomY + 22;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = alloy;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (topH > 0) {
          ctx.fillRect(px + 6, 0, pw - 12, topH);
          applySurfaceGrain(ctx, "spaceStation", px + 6, 0, pw - 12, topH, 0.30);
          ctx.strokeRect(px + 6, 0, pw - 12, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 6, botY, pw - 12, botH);
          applySurfaceGrain(ctx, "spaceStation", px + 6, botY, pw - 12, botH, 0.30);
          ctx.strokeRect(px + 6, botY, pw - 12, botH);
        }

        // Khớp tản nhiệt sci-fi có đèn xanh mờ
        for (let y = 18; y < pipe.gapY - 34; y += 28) {
          ctx.fillStyle = "#182844";
          roundedRect(px + 14, y, pw - 28, 7, 3);
          ctx.fill();
          ctx.fillStyle = "rgba(56, 189, 248, 0.65)";
          ctx.fillRect(px + 18, y + 2.5, pw - 36, 2);
        }
        for (let y = bottomY + 36; y < groundY - 12; y += 28) {
          ctx.fillStyle = "#182844";
          roundedRect(px + 14, y, pw - 28, 7, 3);
          ctx.fill();
          ctx.fillStyle = "rgba(56, 189, 248, 0.65)";
          ctx.fillRect(px + 18, y + 2.5, pw - 36, 2);
        }
        drawCapOcclusionAndRim(px + 6, pw - 12, topH, botY, botH, 22);

        const drawPlasmaEmitter = (ey, isTop) => {
          const top = isTop ? ey - 22 : ey;
          ctx.save();
          drawGlowSprite("#38bdf8", px + pw * 0.5, ey, pw * 0.72, 0.28);
          const cg = ctx.createLinearGradient(px - 7, top, px + pw + 7, top + 22);
          cg.addColorStop(0, "#1e3254");
          cg.addColorStop(0.5, "#334d78");
          cg.addColorStop(1, "#172542");
          ctx.fillStyle = cg;
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(px + 2, top);
          ctx.lineTo(px + pw - 2, top);
          ctx.lineTo(px + pw + 7, top + 7);
          ctx.lineTo(px + pw + 7, top + 15);
          ctx.lineTo(px + pw - 2, top + 22);
          ctx.lineTo(px + 2, top + 22);
          ctx.lineTo(px - 7, top + 15);
          ctx.lineTo(px - 7, top + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#67e8f9";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px - 4, ey);
          ctx.quadraticCurveTo(px + pw * 0.5, ey + Math.sin(worldTime * 0.4 + pSeed) * 3.5, px + pw + 4, ey);
          ctx.stroke();
          ctx.restore();
        };
        drawPlasmaEmitter(pipe.gapY, true);
        drawPlasmaEmitter(bottomY, false);
      } else if (selectedMap === "cyberCity") {
        // MAP 6: Trụ công nghệ vát cạnh Dark-Violet Chrome & lõi Neon kép
        const chrome = ctx.createLinearGradient(px, 0, px + pw, 0);
        chrome.addColorStop(0, "#181136");
        chrome.addColorStop(0.32, "#322563");
        chrome.addColorStop(0.68, "#473580");
        chrome.addColorStop(1, "#140e2e");

        const topH = Math.max(0, pipe.gapY - 20);
        const botY = bottomY + 20;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = chrome;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (topH > 0) {
          ctx.fillRect(px + 4, 0, pw - 8, topH);
          applySurfaceGrain(ctx, "cyberCity", px + 4, 0, pw - 8, topH, 0.32);
          ctx.strokeRect(px + 4, 0, pw - 8, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 4, botY, pw - 8, botH);
          applySurfaceGrain(ctx, "cyberCity", px + 4, botY, pw - 8, botH, 0.32);
          ctx.strokeRect(px + 4, botY, pw - 8, botH);
        }

        // Kênh neon dọc hai mép
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(px + 8, 0); ctx.lineTo(px + 8, topH);
        ctx.moveTo(px + 8, botY); ctx.lineTo(px + 8, groundY);
        ctx.stroke();
        ctx.strokeStyle = "#f472b6";
        ctx.beginPath();
        ctx.moveTo(px + pw - 8, 0); ctx.lineTo(px + pw - 8, topH);
        ctx.moveTo(px + pw - 8, botY); ctx.lineTo(px + pw - 8, groundY);
        ctx.stroke();
        drawCapOcclusionAndRim(px + 4, pw - 8, topH, botY, botH, 20);

        const drawCyberCap = (cy, isTop) => {
          const top = isTop ? cy - 20 : cy;
          ctx.save();
          drawGlowSprite(isTop ? "#22d3ee" : "#ec4899", px + pw * 0.5, cy, pw * 0.72, 0.28);
          ctx.fillStyle = "#1c1340";
          ctx.strokeStyle = isTop ? "#22d3ee" : "#ec4899";
          ctx.lineWidth = 2.2;
          roundedRect(px - 6, top, pw + 12, 20, 6);
          ctx.fill();
          ctx.stroke();
          const scanY = top + 4 + ((worldTime * 1.6) % 12);
          ctx.fillStyle = isTop ? "rgba(34, 211, 238, 0.62)" : "rgba(244, 114, 182, 0.62)";
          ctx.fillRect(px + 2, scanY, pw - 4, 2);
          ctx.restore();
        };
        drawCyberCap(pipe.gapY, true);
        drawCyberCap(bottomY, false);
      } else if (selectedMap === "mysticForest") {
        // MAP 7: Thân cây cổ thụ sần sùi có rêu & Cánh hoa ăn thịt uốn cong hữu cơ
        const bark = ctx.createLinearGradient(px, 0, px + pw, 0);
        bark.addColorStop(0, "#1c2116");
        bark.addColorStop(0.34, "#613a20");
        bark.addColorStop(0.72, "#3f2412");
        bark.addColorStop(1, "#1b1d14");

        const topH = Math.max(0, pipe.gapY - 22);
        const botY = bottomY + 22;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = bark;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (topH > 0) {
          ctx.fillRect(px + 6, 0, pw - 12, topH);
          applySurfaceGrain(ctx, "mysticForest", px + 6, 0, pw - 12, topH, 0.36);
          ctx.strokeRect(px + 6, 0, pw - 12, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 6, botY, pw - 12, botH);
          applySurfaceGrain(ctx, "mysticForest", px + 6, botY, pw - 12, botH, 0.36);
          ctx.strokeRect(px + 6, botY, pw - 12, botH);
        }

        // Dây leo & lá non quấn cong tự nhiên quanh thân gỗ
        ctx.lineCap = "round";
        for (let y = 16; y < pipe.gapY - 30; y += 44) {
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(px + 6, y);
          ctx.quadraticCurveTo(px + pw * 0.5, y + 18, px + pw - 6, y + 10);
          ctx.stroke();
          ctx.fillStyle = "#6ee7b7";
          ctx.beginPath();
          ctx.ellipse(px + pw * 0.44, y + 11, 4.5, 2.2, -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let y = botY + 8; y < groundY - 20; y += 44) {
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(px + 6, y);
          ctx.quadraticCurveTo(px + pw * 0.5, y + 16, px + pw - 6, y + 8);
          ctx.stroke();
          ctx.fillStyle = "#6ee7b7";
          ctx.beginPath();
          ctx.ellipse(px + pw * 0.56, y + 10, 4.5, 2.2, 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCapOcclusionAndRim(px + 6, pw - 12, topH, botY, botH, 22);

        const isWarn = !!pipe.isClosingNearMin;
        const drawTrapBlossom = (edgeY, isTop) => {
          const dir = isTop ? 1 : -1;
          ctx.save();
          const fg = ctx.createLinearGradient(px, edgeY - dir * 28, px, edgeY);
          fg.addColorStop(0, "#be123c");
          fg.addColorStop(1, "#4c0519");
          ctx.fillStyle = fg;
          ctx.strokeStyle = isWarn ? "#f59e0b" : "#34d399";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px - 8, edgeY - dir * 10);
          ctx.quadraticCurveTo(px + pw * 0.5, edgeY - dir * 32, px + pw + 8, edgeY - dir * 10);
          ctx.quadraticCurveTo(px + pw * 0.5, edgeY + dir * 2, px - 8, edgeY - dir * 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isWarn ? "#fde047" : "#fef3c7";
          for (let f = 0; f < 4; f++) {
            const fx = px + 8 + f * 18;
            ctx.beginPath();
            ctx.moveTo(fx - 4, edgeY - dir * 8);
            ctx.quadraticCurveTo(fx, edgeY + dir * 2, fx + 4, edgeY - dir * 8);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        };
        drawTrapBlossom(pipe.gapY, true);
        drawTrapBlossom(bottomY, false);
      } else if (selectedMap === "clockworkRealm") {
        // MAP 8: Tháp ống đồng rèn búa đinh tán & Bánh răng cơ khí xoay
        const brass = ctx.createLinearGradient(px, 0, px + pw, 0);
        brass.addColorStop(0, "#3b1b06");
        brass.addColorStop(0.28, "#f59e0b");
        brass.addColorStop(0.65, "#9a4d12");
        brass.addColorStop(1, "#2e1608");

        const topH = Math.max(0, pipe.gapY - 22);
        const botY = bottomY + 22;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = brass;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        if (topH > 0) {
          ctx.fillRect(px + 5, 0, pw - 10, topH);
          applySurfaceGrain(ctx, "clockworkRealm", px + 5, 0, pw - 10, topH, 0.30);
          ctx.strokeRect(px + 5, 0, pw - 10, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 5, botY, pw - 10, botH);
          applySurfaceGrain(ctx, "clockworkRealm", px + 5, botY, pw - 10, botH, 0.30);
          ctx.strokeRect(px + 5, botY, pw - 10, botH);
        }

        // Vòng đai đồng tán đinh trên thân ống
        ctx.fillStyle = "#78350f";
        for (let y = 32; y < pipe.gapY - 38; y += 52) {
          ctx.fillRect(px + 4, y, pw - 8, 6);
          ctx.fillStyle = "#fde68a";
          ctx.beginPath(); ctx.arc(px + 10, y + 3, 1.5, 0, Math.PI * 2); ctx.arc(px + pw - 10, y + 3, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#78350f";
        }
        for (let y = botY + 28; y < groundY - 24; y += 52) {
          ctx.fillRect(px + 4, y, pw - 8, 6);
          ctx.fillStyle = "#fde68a";
          ctx.beginPath(); ctx.arc(px + 10, y + 3, 1.5, 0, Math.PI * 2); ctx.arc(px + pw - 10, y + 3, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#78350f";
        }
        drawCapOcclusionAndRim(px + 5, pw - 10, topH, botY, botH, 22);

        const drawClockCollar = (cy, isTop) => {
          const top = isTop ? cy - 22 : cy;
          ctx.save();
          const cg = ctx.createLinearGradient(px - 6, top, px - 6, top + 22);
          cg.addColorStop(0, "#b45309");
          cg.addColorStop(0.5, "#78350f");
          cg.addColorStop(1, "#451a03");
          ctx.fillStyle = cg;
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.0;
          roundedRect(px - 6, top, pw + 12, 22, 6);
          ctx.fill();
          ctx.stroke();

          ctx.translate(px + pw * 0.5, top + 11);
          ctx.rotate(worldTime * (isTop ? 0.05 : -0.05));
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "#451a03";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI * 2) / 12;
            const r = i % 2 === 0 ? 8.5 : 5.5;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };
        drawClockCollar(pipe.gapY, true);
        drawClockCollar(bottomY, false);
      } else if (selectedMap === "metroStreet") {
        // MAP 9: Trụ cầu vượt thép Nhật Bản tông ấm Ghibli, giàn chữ X đỏ thẫm & lá phong rơi
        const steel = ctx.createLinearGradient(px, 0, px + pw, 0);
        steel.addColorStop(0, "#756762");
        steel.addColorStop(0.28, "#f7f3ed");
        steel.addColorStop(0.72, "#d1c9c2");
        steel.addColorStop(1, "#574944");

        const topH = Math.max(0, pipe.gapY - 24);
        const botY = bottomY + 24;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = steel;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.0;
        if (topH > 0) {
          ctx.fillRect(px + 6, 0, pw - 12, topH);
          applySurfaceGrain(ctx, "metroStreet", px + 6, 0, pw - 12, topH, 0.28);
          ctx.strokeRect(px + 6, 0, pw - 12, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 6, botY, pw - 12, botH);
          applySurfaceGrain(ctx, "metroStreet", px + 6, botY, pw - 12, botH, 0.28);
          ctx.strokeRect(px + 6, botY, pw - 12, botH);
        }

        // Thanh giằng thép đỏ trầm chéo chữ X
        ctx.strokeStyle = "#b9382c";
        ctx.lineWidth = 2.4;
        for (let ry = 18; ry < pipe.gapY - 50; ry += 38) {
          ctx.beginPath();
          ctx.moveTo(px + 9, ry); ctx.lineTo(px + pw - 9, ry + 22);
          ctx.moveTo(px + pw - 9, ry); ctx.lineTo(px + 9, ry + 22);
          ctx.stroke();
        }
        for (let ry = bottomY + 34; ry < groundY - 24; ry += 38) {
          ctx.beginPath();
          ctx.moveTo(px + 9, ry); ctx.lineTo(px + pw - 9, ry + 22);
          ctx.moveTo(px + pw - 9, ry); ctx.lineTo(px + 9, ry + 22);
          ctx.stroke();
        }

        // Lá phong mùa thu bám nhẹ trên trụ thép
        ctx.fillStyle = "#dc2626";
        if (topH > 38) {
          ctx.beginPath(); ctx.ellipse(px + 12, topH - 12, 4, 2.2, 0.5, 0, Math.PI * 2); ctx.fill();
        }
        if (botH > 38) {
          ctx.fillStyle = "#ea580c";
          ctx.beginPath(); ctx.ellipse(px + pw - 13, botY + 14, 4, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
        }

        if (pipe.gapY > 78) {
          ctx.fillStyle = "#166534";
          ctx.strokeStyle = "#fefce8";
          ctx.lineWidth = 1.6;
          roundedRect(px + 2, pipe.gapY - 46, pw - 4, 18, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          roundedRect(px + 10, pipe.gapY - 38.5, pw - 24, 3, 1.5);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.fillRect(px + pw - 13, pipe.gapY - 41, 5, 8);
        }
        drawCapOcclusionAndRim(px + 6, pw - 12, topH, botY, botH, 24);
        drawMetroSignalBox(pipe.gapY - 24);
        drawMetroSignalBox(bottomY);
      } else {
        // MAP 1: Ống nước xanh ngọc Ghibli tráng men + vệt rêu rủ + phản quang nắng ấm
        const gradient = ctx.createLinearGradient(px, 0, px + pw, 0);
        gradient.addColorStop(0, "#1c4d2e");
        gradient.addColorStop(0.24, "#6ad886");
        gradient.addColorStop(0.55, "#2ea85a");
        gradient.addColorStop(0.84, "#1b7a42");
        gradient.addColorStop(1, "#123b24");

        const capH = 24;
        const capOver = 7;
        const topH = Math.max(0, pipe.gapY - capH);
        const botY = bottomY + capH;
        const botH = Math.max(0, groundY - botY);

        ctx.fillStyle = gradient;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.4;
        if (topH > 0) {
          ctx.fillRect(px + 4, 0, pw - 8, topH);
          applySurfaceGrain(ctx, "default", px + 4, 0, pw - 8, topH, 0.28);
          ctx.strokeRect(px + 4, 0, pw - 8, topH);
        }
        if (botH > 0) {
          ctx.fillRect(px + 4, botY, pw - 8, botH);
          applySurfaceGrain(ctx, "default", px + 4, botY, pw - 8, botH, 0.28);
          ctx.strokeRect(px + 4, botY, pw - 8, botH);
        }

        drawCapOcclusionAndRim(px + 4, pw - 8, topH, botY, botH, capH);

        // Đầu ống bo mềm có phản quang nắng & mảng rêu nhỏ
        for (const cy of [pipe.gapY - capH, bottomY]) {
          ctx.fillStyle = gradient;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.4;
          roundedRect(px - capOver, cy, pw + capOver * 2, capH, 6);
          ctx.fill();
          ctx.save();
          ctx.clip();
          applySurfaceGrain(ctx, "default", px - capOver, cy, pw + capOver * 2, capH, 0.22, true);
          ctx.restore();
          ctx.stroke();

          ctx.fillStyle = "rgba(254, 249, 195, 0.34)";
          roundedRect(px - capOver + 9, cy + 3, 12, capH - 6, 3);
          ctx.fill();

          // Đốm rêu xanh đậm mềm bám gờ phải
          ctx.fillStyle = "rgba(22, 101, 52, 0.52)";
          ctx.beginPath();
          ctx.ellipse(px + pw - 6 + Math.sin(pSeed) * 3, cy + capH - 3, 9, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(254, 249, 195, 0.22)";
        if (topH > 0) ctx.fillRect(px + 12, 0, 7, topH);
        if (botH > 0) ctx.fillRect(px + 12, botY, 7, botH);
      }

      // Trụ Bọc Thép (Roguelike Tầng 6+)
      if (pipe.isArmored) {
        const beltH = 14;
        const bw = pipeWidth + 12;
        const bx = pipe.x - 6;

        for (const ryBase of [pipe.gapY - beltH - 2, bottomY + 2]) {
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(bx, ryBase, bw, beltH);
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.8;
          ctx.strokeRect(bx, ryBase, bw, beltH);
          ctx.strokeStyle = L.rimLight;
          ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.moveTo(bx + 2, ryBase + 2); ctx.lineTo(bx + bw - 2, ryBase + 2); ctx.stroke();
          ctx.fillStyle = "#f1f5f9";
          for (let r = 0; r < 3; r++) {
            const rx = bx + bw * (0.2 + r * 0.3);
            ctx.beginPath();
            ctx.arc(rx, ryBase + beltH / 2, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Trụ Vàng (Bounty Hunter / Midas)
      if (pipe.isGold || pipe.isMidasPipe) {
        const bw = pipeWidth + 8;
        const bx = pipe.x - 4;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, pipe.gapY - 14, bw, 14);
        ctx.strokeRect(bx, bottomY, bw, 14);
        if (pipe.isMidasPipe) {
          ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
          ctx.fillRect(pipe.x, 0, pipeWidth, pipe.gapY);
          ctx.fillRect(pipe.x, bottomY, pipeWidth, groundY - bottomY);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.gapY);
          ctx.strokeRect(pipe.x, bottomY, pipeWidth, groundY - bottomY);
        }
      }
    }

    function drawSuckedObjects() {
      for (const obj of suckedObjects) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, obj.scale);
        ctx.translate(obj.x, obj.y);
        ctx.rotate(obj.rot);
        ctx.scale(obj.scale, obj.scale);

        if (obj.type === "pipe") {
          ctx.translate(-pipeWidth / 2, -groundY / 2);
          drawPipe({
            x: 0,
            gapY: obj.gapY,
            gap: obj.gap,
            seed: obj.seed,
            broken: false
          });
        } else {
          drawCoin({
            x: 0,
            y: 0,
            radius: obj.radius,
            phase: 0,
            isFire: obj.isFire,
            isBonus: false
          });
        }
        ctx.restore();
      }
    }

    function getBirdRibbonStyle() {
      const sk = skins[equippedSkin] || skins.classic;
      let primary = sk.afterimage || sk.particle || "#38bdf8";
      let secondary = sk.body2 || "#ffffff";
      let ink = "#09090b";
      let width = (sk.tier >= 7) ? 9.0 : 5.5;
      let mode = "standard";

      if (equippedSkin === "cyberPrime") {
        const isNem = skinForms.cyberPrime === "nemesis";
        primary = isNem ? "#a855f7" : "#38bdf8";
        secondary = isNem ? "#ef4444" : "#f59e0b";
        width = 12.5;
        mode = "cyber";
      } else if (equippedSkin === "kitsuneSpirit") {
        const isCrim = skinForms.kitsuneSpirit === "crimson";
        primary = isCrim ? "#ef4444" : "#38bdf8";
        secondary = isCrim ? "#f97316" : "#fef08a";
        width = 12.0;
        mode = isCrim ? "ink" : "flame";
      } else if (equippedSkin === "celestialFallen") {
        const isDem = skinForms.celestialFallen === "demon";
        primary = isDem ? "#dc2626" : "#fde047";
        secondary = isDem ? "#f97316" : "#e0f2fe";
        width = 12.0;
        mode = isDem ? "ink" : "radiant";
      } else if (equippedSkin === "twinDragon") {
        const isObs = skinForms.twinDragon === "obsidian";
        primary = isObs ? "#a855f7" : "#10b981";
        secondary = isObs ? "#f43f5e" : "#fde047";
        width = 12.5;
        mode = "helix";
      } else if (equippedSkin === "shinobiShogun") {
        const isOni = skinForms.shinobiShogun === "oni";
        primary = isOni ? "#ef4444" : "#38bdf8";
        secondary = isOni ? "#fbbf24" : "#f8fafc";
        width = 12.0;
        mode = "ink";
      } else if (equippedSkin === "anubisHorus") {
        const isAn = skinForms.anubisHorus === "anubis";
        primary = isAn ? "#8b5cf6" : "#fbbf24";
        secondary = isAn ? "#2dd4bf" : "#ffffff";
        width = 12.0;
        mode = isAn ? "soul" : "radiant";
      } else if (equippedSkin === "immortalPhoenix") {
        const isAz = phoenixForm === "azure";
        primary = isAz ? "#38bdf8" : "#f97316";
        secondary = isAz ? "#e0f2fe" : "#fde047";
        width = 12.0;
        mode = "flame";
      } else if (equippedSkin === "symbioteWeaver") {
        const isVen = skinForms.symbioteWeaver === "venom";
        primary = isVen ? "#9333ea" : "#ef4444";
        secondary = isVen ? "#0f172a" : "#ffffff";
        width = 12.0;
        mode = "ink";
      } else if (equippedSkin === "bladeSovereign") {
        const isAb = skinForms.bladeSovereign === "abyssal";
        primary = isAb ? "#dc2626" : "#eab308";
        secondary = isAb ? "#7c3aed" : "#ffffff";
        width = 12.0;
        mode = "ink";
      }
      return { primary, secondary, ink, width, mode };
    }

    function drawBirdRibbonTrail() {
      const len = birdRibbonTrail.length;
      if (len < 2) return;
      const st = getBirdRibbonStyle();
      const leftPts = [];
      const rightPts = [];

      for (let i = 0; i < len; i++) {
        const t = i / (len - 1);
        const cur = birdRibbonTrail[i];
        const next = birdRibbonTrail[Math.min(len - 1, i + 1)];
        const prev = birdRibbonTrail[Math.max(0, i - 1)];
        let dx = next.x - prev.x;
        let dy = next.y - prev.y;
        const mag = Math.hypot(dx, dy) || 1;
        const nx = -dy / mag;
        const ny = dx / mag;

        let halfW = st.width * 0.5 * t * t;
        if (st.mode === "flame" || st.mode === "soul") {
          halfW *= 0.85 + Math.sin(worldTime * 0.4 + i * 0.9) * 0.25;
        } else if (st.mode === "cyber") {
          halfW *= i % 2 === 0 ? 1.15 : 0.72;
        }
        leftPts.push({ x: cur.x + nx * halfW, y: cur.y + ny * halfW });
        rightPts.push({ x: cur.x - nx * halfW, y: cur.y - ny * halfW });
      }

      const traceRibbon = (expand = 1.0) => {
        ctx.beginPath();
        ctx.moveTo(birdRibbonTrail[0].x, birdRibbonTrail[0].y);
        for (let i = 1; i < len; i++) {
          const cx = birdRibbonTrail[i].x;
          const cy = birdRibbonTrail[i].y;
          ctx.lineTo(cx + (leftPts[i].x - cx) * expand, cy + (leftPts[i].y - cy) * expand);
        }
        for (let i = len - 1; i >= 1; i--) {
          const cx = birdRibbonTrail[i].x;
          const cy = birdRibbonTrail[i].y;
          ctx.lineTo(cx + (rightPts[i].x - cx) * expand, cy + (rightPts[i].y - cy) * expand);
        }
        ctx.closePath();
      };

      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = st.ink;
      traceRibbon(1.28);
      ctx.fill();

      const tailPt = birdRibbonTrail[0];
      const headPt = birdRibbonTrail[len - 1];
      const rGrad = ctx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
      rGrad.addColorStop(0, st.secondary);
      rGrad.addColorStop(1, st.primary);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = rGrad;
      traceRibbon(1.0);
      ctx.fill();

      ctx.strokeStyle = st.secondary;
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(1.2, st.width * 0.22);
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const pt = birdRibbonTrail[i];
        const wave = st.mode === "helix" ? Math.sin(worldTime * 0.35 + i * 0.7) * (st.width * 0.35) : 0;
        if (i === 0) ctx.moveTo(pt.x, pt.y + wave);
        else ctx.lineTo(pt.x, pt.y + wave);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawAfterimages() {
      for (const ai of afterimages) {
        const ratio = Math.max(0, ai.life / ai.maxLife);
        ctx.save();
        ctx.globalAlpha = ratio * 0.34;
        ctx.translate(ai.x, ai.y);
        ctx.rotate(ai.rotation);

        if (ai.skinId === "pixelOverlord") {
          ctx.fillStyle = ai.color;
          ctx.fillRect(-15, -12, 30, 24);
        } else if (ai.skinId === "quantumGlitch") {
          ctx.fillStyle = "#22d3ee";
          ctx.beginPath();
          ctx.ellipse(-4, -2, 16, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e879f9";
          ctx.beginPath();
          ctx.ellipse(4, 2, 16, 13, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = ai.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 17 * (0.7 + ratio * 0.3), 14 * (0.7 + ratio * 0.3), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // ---- Hàm vẽ đặc biệt cho Skin 10.000 xu: Phượng Hoàng Bất Tử (2 Dạng) ----
    function drawImmortalPhoenix(scale, rotation) {
      const isAzure = phoenixForm === "azure";
      const cPrimary = isAzure ? "#0284c7" : "#dc2626";
      const cLight = isAzure ? "#f0f9ff" : "#fde047";
      const cMid = isAzure ? "#38bdf8" : "#f97316";
      const cDark = isAzure ? "#0c4a6e" : "#7f1d1d";
      const cEye = isAzure ? "#7dd3fc" : "#fbbf24";

      // 1. 5 dải lụa thuôn nhọn có khối uốn sóng vật lý theo vận tốc
      const velWave = Math.max(-1, Math.min(1, bird.velocity * 0.12));
      for (let t = 0; t < 5; t++) {
        const offset = (t - 2) * 3.8;
        const len = t === 2 ? 52 : (t === 1 || t === 3) ? 44 : 35;
        const w1 = Math.sin(worldTime * 0.24 + t * 0.9) * 6 - velWave * 8;
        const w2 = Math.cos(worldTime * 0.24 + t * 0.9) * 8 - velWave * 12;

        const p0x = -14, p0y = offset * 0.6;
        const c1x = -14 - len * 0.4, c1y = offset + w1;
        const c2x = -14 - len * 0.75, c2y = offset + w2;
        const p3x = -14 - len, p3y = offset + w1 * 0.8;

        const baseWidth = t === 2 ? 5.2 : 4.4;
        const steps = 10;
        const upperPts = [];
        const lowerPts = [];

        for (let step = 0; step <= steps; step++) {
          const s = step / steps;
          const inv = 1 - s;
          const bx = inv * inv * inv * p0x + 3 * inv * inv * s * c1x + 3 * inv * s * s * c2x + s * s * s * p3x;
          const by = inv * inv * inv * p0y + 3 * inv * inv * s * c1y + 3 * inv * s * s * c2y + s * s * s * p3y;

          const tx = 3 * inv * inv * (c1x - p0x) + 6 * inv * s * (c2x - c1x) + 3 * s * s * (p3x - c2x);
          const ty = 3 * inv * inv * (c1y - p0y) + 6 * inv * s * (c2y - c1y) + 3 * s * s * (p3y - c2y);
          const tLen = Math.hypot(tx, ty) || 1;
          const nx = -ty / tLen;
          const ny = tx / tLen;

          const halfW = inv * (baseWidth * 0.5) + 0.3;
          upperPts.push({ x: bx + nx * halfW, y: by + ny * halfW });
          lowerPts.push({ x: bx - nx * halfW, y: by - ny * halfW });
        }

        // Tô LinearGradient dọc theo chiều dài đuôi
        const ribbonGrad = ctx.createLinearGradient(p0x, 0, p3x, 0);
        if (isAzure) {
          ribbonGrad.addColorStop(0, "#ffffff");
          ribbonGrad.addColorStop(0.28, "#e0f2fe");
          ribbonGrad.addColorStop(0.68, "#38bdf8");
          ribbonGrad.addColorStop(1, "#0369a1");
        } else {
          ribbonGrad.addColorStop(0, "#fffbeb");
          ribbonGrad.addColorStop(0.28, "#fde047");
          ribbonGrad.addColorStop(0.68, "#f97316");
          ribbonGrad.addColorStop(1, "#dc2626");
        }

        ctx.fillStyle = ribbonGrad;
        ctx.beginPath();
        ctx.moveTo(upperPts[0].x, upperPts[0].y);
        for (let k = 1; k <= steps; k++) ctx.lineTo(upperPts[k].x, upperPts[k].y);
        for (let k = steps; k >= 0; k--) ctx.lineTo(lowerPts[k].x, lowerPts[k].y);
        ctx.closePath();
        ctx.fill();

        // Mắt phượng hình giọt nước phát sáng ở đầu đuôi
        if (t >= 1 && t <= 3) {
          const ex = p3x;
          const ey = p3y;
          ctx.fillStyle = cLight;
          ctx.beginPath();
          ctx.ellipse(ex, ey, 4.6, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = cPrimary;
          ctx.beginPath();
          ctx.arc(ex, ey, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Cánh sau tạo chiều sâu
      const wingSpread = Math.sin(worldTime * 0.45) * 5 + flapPulse * 8;
      ctx.fillStyle = cDark;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.quadraticCurveTo(-16, -24 - wingSpread, -28, -12 - wingSpread * 0.5);
      ctx.quadraticCurveTo(-16, -4, -2, -2);
      ctx.fill();

      // 3. Thân giáp lông vũ chuyển sắc phân lớp nổi khối
      const bodyGrad = ctx.createLinearGradient(-16, -15, 16, 15);
      bodyGrad.addColorStop(0, cLight);
      bodyGrad.addColorStop(0.5, cMid);
      bodyGrad.addColorStop(1, cPrimary);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Các lớp vảy lông vũ xếp ngói rõ nét trên thân
      ctx.strokeStyle = isAzure ? "rgba(255,255,255,0.75)" : "rgba(254,240,138,0.75)";
      ctx.lineWidth = 1.2;
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.beginPath();
          ctx.arc(-8 + col * 6, -2 + row * 6, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }

      // 4. Đôi cánh chính 7 lông vũ xòe quạt khớp nối
      ctx.save();
      ctx.translate(-3, 2);
      ctx.rotate(-0.15 - flapPulse * 0.35 + Math.sin(worldTime * 0.45) * 0.2);
      for (let f = 0; f < 7; f++) {
        const ang = -0.55 + f * 0.22;
        const flen = 18 - Math.abs(f - 3) * 1.8;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = f % 2 === 0 ? cLight : cMid;
        ctx.strokeStyle = cPrimary;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(-flen * 0.5, 0, flen * 0.55, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 5. Mào 3 lông phượng hoàng uốn cong uy nghi
      ctx.strokeStyle = cLight;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      const crests = [
        [2, -14, -8, -28, -18, -24],
        [6, -14, -2, -26, -12, -29],
        [9, -13, 4, -22, -4, -24]
      ];
      for (const c of crests) {
        ctx.beginPath();
        ctx.moveTo(c[0], c[1]);
        ctx.quadraticCurveTo(c[2], c[3], c[4], c[5]);
        ctx.stroke();
      }

      // 6. Mỏ thanh thoát & mắt sắc bén có vệt lửa đuôi mắt
      ctx.fillStyle = cLight;
      ctx.strokeStyle = cDark;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(14, -3);
      ctx.lineTo(29, 2);
      ctx.lineTo(14, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vệt đuôi mắt sắc sảo
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(3, -8);
      ctx.lineTo(14, -11);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(9, -6, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cEye;
      ctx.beginPath();
      ctx.arc(10.5, -6, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(11.2, -6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---- Hàm vẽ đặc biệt cho Skin Thành Tựu 250 Điểm: Dệt Hồn Cộng Sinh (2 Dạng) ----
    function drawSymbioteWeaver(scale, rotation) {
      const isVenom = skinForms.symbioteWeaver === "venom";

      if (isVenom) {
        // ================= DẠNG 2: VENOM (QUÁI VẬT CỘNG SINH) =================
        const cMain = "#09090b";
        const cPurple = "#3b0764";
        const cAccent = "#9333ea";

        // 1. 4 Xúc tu cộng sinh (tentacles) uốn lượn phía sau lưng
        for (let t = 0; t < 4; t++) {
          const offY = (t - 1.5) * 7;
          const tLen = 38 + (t % 2) * 8;
          const w1 = Math.sin(worldTime * 0.22 + t * 1.4) * 8 - (bird.velocity || 0) * 0.6;
          const w2 = Math.cos(worldTime * 0.28 + t * 1.4) * 10;

          ctx.strokeStyle = cPurple;
          ctx.lineWidth = 3.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-10, offY);
          ctx.bezierCurveTo(-10 - tLen * 0.4, offY + w1, -10 - tLen * 0.75, offY + w2, -10 - tLen, offY + w1 * 0.9);
          ctx.stroke();

          // Lõi phát sáng ánh tím bên trong
          ctx.strokeStyle = cAccent;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-10, offY);
          ctx.bezierCurveTo(-10 - tLen * 0.4, offY + w1, -10 - tLen * 0.75, offY + w2, -10 - tLen, offY + w1 * 0.9);
          ctx.stroke();
        }

        // 2. Thân thể đen tuyền mun cơ bắp khối tím
        const venomGrad = ctx.createLinearGradient(-18, -16, 18, 16);
        venomGrad.addColorStop(0, "#4c1d95");
        venomGrad.addColorStop(0.35, "#1e1b4b");
        venomGrad.addColorStop(0.7, cMain);
        venomGrad.addColorStop(1, "#020617");

        ctx.fillStyle = venomGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#581c87";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // 3. Biểu tượng nhện Venom trắng sắc nhọn ngoằn ngoèo trên ngực
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        // Tâm biểu tượng
        ctx.moveTo(2, -4);
        ctx.lineTo(6, 0);
        ctx.lineTo(2, 4);
        ctx.lineTo(-2, 0);
        ctx.closePath();
        // Chân nhện vươn ra sắc bén
        ctx.moveTo(3, -2); ctx.lineTo(10, -7); ctx.lineTo(15, -6);
        ctx.moveTo(3, -1); ctx.lineTo(12, -2); ctx.lineTo(17, -1);
        ctx.moveTo(3, 1); ctx.lineTo(12, 3); ctx.lineTo(16, 5);
        ctx.moveTo(3, 2); ctx.lineTo(9, 8); ctx.lineTo(14, 9);
        // Chân sau
        ctx.moveTo(-1, -2); ctx.lineTo(-7, -8); ctx.lineTo(-12, -9);
        ctx.moveTo(-1, 2); ctx.lineTo(-7, 8); ctx.lineTo(-12, 9);
        ctx.stroke();

        // 4. Mỏ ngăm đen + hàm răng nanh trắng buốt (4 chiếc nanh sắc)
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = "#3f3f46";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(13, -5);
        ctx.lineTo(28, 2);
        ctx.lineTo(13, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Răng nanh trắng buốt
        ctx.fillStyle = "#ffffff";
        const fangs = [
          [16, -2, 18, 1, 19, -2],
          [21, -1, 23, 2, 24, -1],
          [17, 5, 19, 2, 20, 5],
          [22, 4, 24, 2, 25, 4]
        ];
        for (const f of fangs) {
          ctx.beginPath();
          ctx.moveTo(f[0], f[1]);
          ctx.lineTo(f[2], f[3]);
          ctx.lineTo(f[4], f[5]);
          ctx.closePath();
          ctx.fill();
        }

        // 5. Mắt Venom xếch dài, góc cạnh hung hãn đặc trưng
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#3b0764";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(5, -9);
        ctx.quadraticCurveTo(14, -14, 18, -4);
        ctx.quadraticCurveTo(12, -4, 7, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Vết tím phát quang mờ nhẹ ở đuôi mắt
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(14, -7, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

      } else {
        // ================= DẠNG 1: SPIDER (CHIẾN Y TƠ NHỆN) =================
        // 1. Cánh màng tơ nhện trong mờ độc đáo (Web-wings)
        const flapAng = Math.sin(worldTime * 0.42) * 5 + flapPulse * 6;
        ctx.save();
        ctx.translate(-4, 2);
        ctx.rotate(-0.1 - flapPulse * 0.3 + Math.sin(worldTime * 0.42) * 0.18);

        // Màng tơ trong suốt
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(-14, -22 - flapAng, -28, -12 - flapAng * 0.5);
        ctx.quadraticCurveTo(-26, 4, -4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Nan tơ nhện trên cánh
        ctx.beginPath();
        ctx.moveTo(0, -2); ctx.lineTo(-24, -10 - flapAng * 0.4);
        ctx.moveTo(0, 0); ctx.lineTo(-26, -2);
        ctx.moveTo(0, 2); ctx.lineTo(-20, 5);
        ctx.stroke();

        // Cung tơ nối
        ctx.beginPath();
        ctx.arc(-14, -5, 8, -0.6, 1.2);
        ctx.stroke();
        ctx.restore();

        // 2. Thân chim phân chia 2 nửa Đỏ / Xanh lam (Spider-Man Suit)
        ctx.fillStyle = "#1d4ed8";
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.ellipse(4, 0, 14, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#991b1b";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 3. Họa tiết lưới tơ nhện sắc nét trên ngực đỏ
        ctx.strokeStyle = "rgba(15, 23, 42, 0.75)";
        ctx.lineWidth = 1.1;
        for (let a = -0.7; a <= 0.7; a += 0.35) {
          ctx.beginPath();
          ctx.moveTo(4, 0);
          ctx.lineTo(4 + Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.ellipse(4, 0, 7, 7, 0, -0.9, 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(4, 0, 12, 12, 0, -0.85, 0.85);
        ctx.stroke();

        // 4. Biểu tượng nhện đen cách điệu trên ngực
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.ellipse(2, 0, 2.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#09090b";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(2, -2); ctx.lineTo(7, -5); ctx.lineTo(9, -4);
        ctx.moveTo(2, -1); ctx.lineTo(8, -2); ctx.lineTo(10, -1);
        ctx.moveTo(2, 1); ctx.lineTo(8, 2); ctx.lineTo(10, 1);
        ctx.moveTo(2, 2); ctx.lineTo(7, 5); ctx.lineTo(9, 4);
        ctx.moveTo(1, -2); ctx.lineTo(-3, -5); ctx.lineTo(-5, -4);
        ctx.moveTo(1, 2); ctx.lineTo(-3, 5); ctx.lineTo(-5, 4);
        ctx.stroke();

        // 5. Mỏ sắc nét thanh thoát
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(14, -3);
        ctx.lineTo(26, 2);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 6. Mắt giọt nước Spider-Man trứ danh (Viền đen dày, tròng trắng tinh khôi)
        ctx.save();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = "#09090b";
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(6, -8);
        ctx.quadraticCurveTo(15, -12, 17, -4);
        ctx.quadraticCurveTo(12, -2, 6, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.restore();
      }
    }

    // ---- Hàm vẽ đặc biệt cho Skin Thành Tựu 500 Điểm: Vạn Kiếm Tối Cao (2 Dạng) ----
    function drawBladeSovereign(scale, rotation) {
      const isAbyssal = skinForms.bladeSovereign === "abyssal";

      if (isAbyssal) {
        // ================= DẠNG 2: ABYSSAL BLADE (MA KIẾM VỰC THẲM) =================
        const cPlate = "#09090b";
        const cEdge = "#991b1b";
        const cRune = "#ef4444";

        // 1. 2 Hộ thể kiếm ma quái bay lơ lửng xoay quanh
        const orb = worldTime * 0.065;
        const s1x = Math.cos(orb) * 26 - 4;
        const s1y = Math.sin(orb) * 16;
        const s2x = Math.cos(orb + Math.PI) * 26 - 4;
        const s2y = Math.sin(orb + Math.PI) * 16;

        for (const pt of [{ x: s1x, y: s1y, a: orb }, { x: s2x, y: s2y, a: orb + Math.PI }]) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.a + Math.PI * 0.5);
          ctx.fillStyle = cPlate;
          ctx.strokeStyle = cRune;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(3, 3);
          ctx.lineTo(0, 10);
          ctx.lineTo(-3, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = cEdge;
          ctx.fillRect(-2, 10, 4, 3);
          ctx.restore();
        }

        // 2. 5 Cánh Ma Kiếm răng cưa đen viền đỏ xòe quạt phía sau
        const flapSwing = Math.sin(worldTime * 0.45) * 4 + flapPulse * 6;
        ctx.save();
        ctx.translate(-6, 2);
        for (let i = 0; i < 5; i++) {
          const ang = -0.7 + i * 0.35 + (flapSwing * 0.03);
          const swordLen = 34 - Math.abs(i - 2) * 4;
          ctx.save();
          ctx.rotate(ang);

          ctx.fillStyle = cPlate;
          ctx.strokeStyle = i % 2 === 0 ? cRune : cEdge;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-swordLen * 0.4, -4);
          ctx.lineTo(-swordLen * 0.7, -2);
          ctx.lineTo(-swordLen, 0);
          ctx.lineTo(-swordLen * 0.7, 2);
          ctx.lineTo(-swordLen * 0.4, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = cRune;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-swordLen * 0.75, 0);
          ctx.stroke();

          ctx.restore();
        }
        ctx.restore();

        // 3. Giáp thân hắc diện thạch obsidian góc cạnh
        const armorGrad = ctx.createLinearGradient(-18, -15, 18, 15);
        armorGrad.addColorStop(0, "#27272a");
        armorGrad.addColorStop(0.5, cPlate);
        armorGrad.addColorStop(1, "#18181b");

        ctx.fillStyle = armorGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = cEdge;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.strokeStyle = cRune;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-8, -4); ctx.lineTo(-2, 2); ctx.lineTo(4, -1); ctx.lineTo(8, 6);
        ctx.stroke();

        // 4. Mỏ dao găm obsidian sắc bén nẹp viền máu
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = cRune;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, -3);
        ctx.lineTo(28, 2);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 5. Khe ngắm Visor ma quái đỏ rực
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(6, -6);
        ctx.lineTo(16, -6);
        ctx.lineTo(15, -3);
        ctx.lineTo(7, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(12, -4.5, 1.2, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // ================= DẠNG 1: DIVINE BLADE (THÁNH KIẾM HOÀNG KIM) =================
        const cPlate = "#f8fafc";
        const cTrim = "#eab308";
        const cGold = "#fde047";

        // 1. 2 Hộ thể kiếm hoàng kim bay lơ lửng xoay quanh
        const orb = worldTime * 0.06;
        const s1x = Math.cos(orb) * 26 - 4;
        const s1y = Math.sin(orb) * 16;
        const s2x = Math.cos(orb + Math.PI) * 26 - 4;
        const s2y = Math.sin(orb + Math.PI) * 16;

        for (const pt of [{ x: s1x, y: s1y, a: orb }, { x: s2x, y: s2y, a: orb + Math.PI }]) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.a + Math.PI * 0.5);
          ctx.fillStyle = cPlate;
          ctx.strokeStyle = cTrim;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(3, 2);
          ctx.lineTo(0, 9);
          ctx.lineTo(-3, 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = cTrim;
          ctx.fillRect(-2, 9, 4, 3);
          ctx.restore();
        }

        // 2. 5 Cánh Thánh Kiếm hoàng kim xòe quạt phía sau
        const flapSwing = Math.sin(worldTime * 0.45) * 4 + flapPulse * 6;
        ctx.save();
        ctx.translate(-6, 2);
        for (let i = 0; i < 5; i++) {
          const ang = -0.7 + i * 0.35 + (flapSwing * 0.03);
          const swordLen = 34 - Math.abs(i - 2) * 4;
          ctx.save();
          ctx.rotate(ang);

          ctx.fillStyle = cPlate;
          ctx.strokeStyle = cTrim;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-swordLen * 0.3, -3);
          ctx.lineTo(-swordLen, 0);
          ctx.lineTo(-swordLen * 0.3, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = cGold;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-swordLen * 0.75, 0);
          ctx.stroke();

          ctx.restore();
        }
        ctx.restore();

        // 3. Giáp hiệp sĩ bạch kim nẹp viền vàng vương giả
        const knightGrad = ctx.createLinearGradient(-18, -15, 18, 15);
        knightGrad.addColorStop(0, "#ffffff");
        knightGrad.addColorStop(0.5, "#e2e8f0");
        knightGrad.addColorStop(1, "#cbd5e1");

        ctx.fillStyle = knightGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = cTrim;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.strokeStyle = cGold;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, -0.6, 0.6);
        ctx.stroke();

        // 4. Mỏ kiếm thương vàng kim (lance beak)
        ctx.fillStyle = cGold;
        ctx.strokeStyle = cTrim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, -3);
        ctx.lineTo(28, 2);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 5. Visor hiệp sĩ lam ngọc phát sáng uy nghiêm
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(7, -6);
        ctx.lineTo(16, -6);
        ctx.lineTo(15, -3);
        ctx.lineTo(8, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(12, -4.5, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

        function drawPixelOverlord(scale = 1, rotation = 0) {
      const u = 3;
      const px = (gx, gy, gw, gh, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(gx * u, gy * u, gw * u, gh * u);
      };
      const curEra = skinForms.pixelOverlord || "8bit";
      const stepWing = Math.floor(worldTime * 0.18) % 2;

      if (curEra === "8bit") {
        // GameBoy 4-color palette: #0f380f, #306230, #8bac0f, #9bbc0f
        // Viền đen/thân bo bậc 4 góc (10x8)
        px(-4, -4, 8, 1, "#0f380f");
        px(-4, 3, 8, 1, "#0f380f");
        px(-5, -3, 1, 6, "#0f380f");
        px(4, -3, 1, 6, "#0f380f");
        px(-4, -3, 8, 6, "#9bbc0f");

        // Bụng & bóng
        px(-3, 0, 6, 3, "#8bac0f");
        px(-2, 1, 5, 2, "#306230");

        // Mắt 1 ô vuông
        px(2, -2, 1, 1, "#0f380f");

        // Mỏ vuông 3x2 ô
        px(4, -1, 3, 2, "#0f380f");
        px(5, 0, 2, 1, "#8bac0f");

        // Cánh 4x2 ô nhấp lên xuống theo stepWing
        const wy = stepWing === 0 ? 0 : -2;
        px(-4, wy, 4, 2, "#8bac0f");
        px(-3, wy + 1, 3, 1, "#306230");
        px(-4, wy, 4, 1, "#0f380f");
      } else if (curEra === "16bit") {
        // Arcade 16-Bit: Thân vàng rực #fde047 viền đen #18181b, bụng cam #f97316
        px(-4, -4, 8, 1, "#18181b");
        px(-4, 3, 8, 1, "#18181b");
        px(-5, -3, 1, 6, "#18181b");
        px(4, -3, 1, 6, "#18181b");

        px(-4, -3, 8, 6, "#fde047");
        px(-3, 0, 6, 3, "#f97316");

        // Mắt 2 ô trắng-đen
        px(1, -2, 1, 1, "#ffffff");
        px(2, -2, 1, 1, "#18181b");

        // Mỏ đỏ-cam
        px(4, -1, 3, 2, "#dc2626");
        px(4, 0, 3, 1, "#f97316");
        px(4, -1, 1, 2, "#18181b");

        // Băng đô đỏ ngang trán + đuôi vẫy
        px(-4, -3, 8, 2, "#dc2626");
        px(1, -3, 2, 1, "#fef08a");
        const rOff = stepWing === 0 ? 0 : 1;
        px(-7 - rOff, -3 + rOff, 3, 1, "#dc2626");
        px(-9 - rOff, -2 + rOff, 3, 1, "#991b1b");

        // Cánh xếp 2 bậc vàng-cam-đỏ
        const wy = stepWing === 0 ? 0 : -2;
        px(-4, wy, 4, 2, "#fde047");
        px(-3, wy + 1, 3, 1, "#f97316");
        px(-2, wy + 1, 2, 1, "#dc2626");
        px(-4, wy, 4, 1, "#18181b");
      } else if (curEra === "neon") {
        // Neon Synthwave: Thân tím đêm #1e1b4b, viền hồng #ff2a85 & cyan #00f5d4
        px(-5, -4, 10, 8, "#ff2a85");
        px(-4, -3, 8, 6, "#1e1b4b");
        px(-3, 0, 6, 3, "#312e81");

        // Kính râm pixel màu đen có vạch phản chiếu Cyan chạy chéo
        px(0, -2, 5, 2, "#09090b");
        px(2, -2, 1, 1, "#00f5d4");
        px(1, -1, 1, 1, "#00f5d4");
        px(4, -2, 1, 1, "#00f5d4");

        // Mỏ neon
        px(4, 0, 3, 1, "#ff2a85");
        px(4, 1, 2, 1, "#00f5d4");

        // Cánh lưới năng lượng hồng-cyan
        const wy = stepWing === 0 ? 0 : -2;
        px(-4, wy, 4, 2, "#ff2a85");
        px(-3, wy + 1, 3, 1, "#00f5d4");

        // Đuôi Equalizer: 3 cột sóng âm pixel phía sau
        const cols = [-9, -7, -5];
        const barColors = ["#7e22ce", "#ff2a85", "#00f5d4"];
        for (let c = 0; c < 3; c++) {
          const h = 1 + Math.floor(Math.abs(Math.sin(worldTime * 0.25 + c * 1.2)) * 4);
          for (let yb = 0; yb < h; yb++) {
            px(cols[c], 2 - yb, 1, 1, barColors[(c + yb) % 3]);
          }
        }
      } else if (curEra === "glitch") {
        // Siêu Thực Thể Glitch: tách kênh RGB + 4 khối Voxel bay xoay
        const rgbOff = 1 + Math.floor(Math.random() * 2);

        // Kênh đỏ
        ctx.globalAlpha = 0.55;
        px(-4 - rgbOff, -3, 8, 6, "#ff0055");
        px(4 - rgbOff, -1, 3, 2, "#ff0055");

        // Kênh cyan
        px(-4 + rgbOff, -3, 8, 6, "#00ffcc");
        px(4 + rgbOff, -1, 3, 2, "#00ffcc");

        // Thân chính
        ctx.globalAlpha = 1.0;
        px(-4, -4, 8, 1, "#09090b");
        px(-4, 3, 8, 1, "#09090b");
        px(-5, -3, 1, 6, "#09090b");
        px(4, -3, 1, 6, "#09090b");
        px(-4, -3, 8, 6, "#ffffff");
        px(-3, 0, 6, 3, "#09090b");

        // Mắt glitch
        px(1, -2, 1, 1, "#ff0055");
        px(2, -2, 1, 1, "#00ffcc");

        // Mỏ
        px(4, -1, 3, 2, "#ff0055");
        px(4, 0, 3, 1, "#00ffcc");

        // Cánh
        const wy = stepWing === 0 ? 0 : -2;
        px(-4, wy, 4, 2, "#09090b");
        px(-3, wy + 1, 3, 1, "#00ffcc");

        // 4 khối vuông Voxel bay quanh thân
        const voxelColors = ["#ff0055", "#00ffcc", "#ffffff", "#fde047"];
        const baseAng = Math.floor(worldTime * 0.08 * 4) * (Math.PI / 2);
        for (let k = 0; k < 4; k++) {
          const ang = baseAng + k * (Math.PI / 2);
          const gx = Math.round(Math.cos(ang) * 7);
          const gy = Math.round(Math.sin(ang) * 5);
          px(gx, gy, 2, 2, voxelColors[k]);
        }
      }
    }

    function drawCyberPrime(scale, rotation) {
      const isNemesis = skinForms.cyberPrime === "nemesis";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 4.5 : 0;
      const armorMain = isNemesis ? "#0f172a" : "#dc2626";
      const armorHi = isNemesis ? "#312e81" : "#f87171";
      const armorSub = isNemesis ? "#581c87" : "#1d4ed8";
      const metalLight = isNemesis ? "#64748b" : "#e2e8f0";
      const metalDark = isNemesis ? "#1e293b" : "#64748b";
      const energyCol = isNemesis ? "#a855f7" : "#38bdf8";
      const visorCol = isNemesis ? "#ef4444" : "#38bdf8";
      const flamePulse = 0.75 + Math.sin(worldTime * 0.55) * 0.25 + flapPulse * 0.45;
      const wingFlap = Math.sin(worldTime * 0.4) * 3.8 - flapPulse * 5;

      // 1. Bộ cánh Jetwing / Seeker Wing phía sau (giáp tầng + khe Energon sáng)
      ctx.save();
      ctx.translate(-6 - shift * 0.7, -2 - shift * 0.4);
      ctx.fillStyle = isNemesis ? "#1e1b4b" : "#cbd5e1";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (isNemesis) {
        // Cánh Seeker Decepticon sắc nhọn ngược
        ctx.moveTo(2, -4);
        ctx.lineTo(-26, -24 + wingFlap * 0.6);
        ctx.lineTo(-16, -6 + wingFlap * 0.4);
        ctx.lineTo(-28, 2 + wingFlap * 0.5);
        ctx.lineTo(-4, 7);
      } else {
        // Đôi cánh Jetwing Optimus góc cạnh công nghệ cao
        ctx.moveTo(2, -4);
        ctx.lineTo(-24, -22 + wingFlap * 0.6);
        ctx.lineTo(-30, -14 + wingFlap * 0.5);
        ctx.lineTo(-18, -3 + wingFlap * 0.4);
        ctx.lineTo(-26, 4 + wingFlap * 0.4);
        ctx.lineTo(-4, 7);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mạch Energon chạy dọc mép cánh Jetwing
      ctx.strokeStyle = energyCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-2, -3);
      ctx.lineTo(-22, -17 + wingFlap * 0.55);
      ctx.stroke();
      ctx.restore();

      // 2. Cặp ống xả crôm + Luồng đẩy plasma phản lực
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const py of [-7, 4]) {
        const fLen = (10 + Math.random() * 5) * flamePulse;
        const pGrad = ctx.createLinearGradient(-18 - fLen, py, -16, py);
        pGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        pGrad.addColorStop(0.55, isNemesis ? "#a855f7" : "#38bdf8");
        pGrad.addColorStop(1, "#ffffff");
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(-16, py - 2.6);
        ctx.lineTo(-18 - fLen, py);
        ctx.lineTo(-16, py + 2.6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = metalLight;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      for (const py of [-9.5, 1.5]) {
        ctx.fillRect(-19, py, 6, 5);
        ctx.strokeRect(-19, py, 6, 5);
      }

      // 3. Khung thân giáp cơ khí chia tầng (Chest Armor + Matrix Core + Grille)
      const chestGrad = ctx.createLinearGradient(0, -14, 0, 14);
      chestGrad.addColorStop(0, armorHi);
      chestGrad.addColorStop(0.45, armorMain);
      chestGrad.addColorStop(1, armorSub);

      ctx.fillStyle = chestGrad;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-15, -4);
      ctx.lineTo(-8, -14);
      ctx.lineTo(12, -13);
      ctx.lineTo(18, -2);
      ctx.lineTo(14, 13);
      ctx.lineTo(-10, 13);
      ctx.lineTo(-16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Kính buồng lái ngực / Vết nứt Dark Energon & Lõi Matrix
      if (isNemesis) {
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.lineTo(4, 0);
        ctx.lineTo(-1, 6);
        ctx.moveTo(4, 0);
        ctx.lineTo(12, 2);
        ctx.stroke();
        drawGlowSprite("#a855f7", 4, 0, 10, 0.55);
      } else {
        // Kính chắn gió đầu xe tải đặc trưng của Optimus
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.2;
        ctx.fillRect(1, -6, 11, 7);
        ctx.strokeRect(1, -6, 11, 7);
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(2.5, -4.5, 4, 2);
        // Lưới tản nhiệt crôm 3 thanh dưới bụng
        ctx.fillStyle = metalLight;
        ctx.fillRect(-3, 5, 13, 6);
        ctx.fillStyle = metalDark;
        ctx.fillRect(-2, 6.5, 11, 1.2);
        ctx.fillRect(-2, 9, 11, 1.2);
      }

      // Khớp vai cơ khí nổi khối (tách nhẹ khi biến hình)
      ctx.save();
      ctx.translate(-3, -7 - shift * 0.6);
      ctx.fillStyle = armorMain;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(-4, -5);
      ctx.lineTo(6, -5);
      ctx.lineTo(7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = energyCol;
      ctx.fillRect(-2, -3, 6, 2);
      ctx.restore();

      // 4. Đầu mũ giáp Cybertron + Cặp ăng-ten cao + Mặt nạ chiến đấu
      ctx.save();
      ctx.translate(shift * 0.4, -shift * 0.5);
      // Ăng-ten vươn thẳng mang tính biểu tượng
      ctx.fillStyle = isNemesis ? "#6b21a8" : "#1e40af";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (isNemesis) {
        // Sừng vương miện Decepticon
        ctx.moveTo(4, -12);
        ctx.lineTo(-1, -24);
        ctx.lineTo(7, -16);
        ctx.lineTo(13, -22);
        ctx.lineTo(14, -11);
      } else {
        // Mũ giáp Optimus có mào trung tâm & tai ăng-ten
        ctx.moveTo(3, -12);
        ctx.lineTo(1, -24);
        ctx.lineTo(6, -15);
        ctx.lineTo(11, -18);
        ctx.lineTo(14, -11);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mặt nạ thép & Mắt visor phát sáng
      ctx.fillStyle = metalDark;
      ctx.fillRect(6, -11, 11, 10);
      ctx.strokeRect(6, -11, 11, 10);
      ctx.fillStyle = visorCol;
      ctx.fillRect(9, -9, 7, 3.2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(11, -8.2, 3.5, 1.3);
      drawGlowSprite(visorCol, 12, -7.5, 9, 0.45);

      // Tấm che miệng battle mask bạc vát góc
      ctx.fillStyle = metalLight;
      ctx.beginPath();
      ctx.moveTo(7, -4);
      ctx.lineTo(19, -2);
      ctx.lineTo(17, 4);
      ctx.lineTo(7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5. Vũ khí gắn tay (Nemesis: Đại bác Fusion nòng to / Prime: Lưỡi kiếm nhiệt Energon khi vỗ cánh)
      if (isNemesis) {
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-4, -1 + wingFlap * 0.25, 22, 6.5);
        ctx.strokeRect(-4, -1 + wingFlap * 0.25, 22, 6.5);
        ctx.fillStyle = "#a855f7";
        ctx.fillRect(15, 0.5 + wingFlap * 0.25, 5, 3.5);
        drawGlowSprite("#a855f7", 18, 2 + wingFlap * 0.25, 9, 0.48);
      } else {
        // Lưỡi Energon Sword cam rực dưới cánh tay (sáng rõ hơn khi vỗ cánh)
        const bladeAlpha = 0.72 + flapPulse * 0.28;
        ctx.save();
        ctx.globalAlpha = bladeAlpha;
        ctx.fillStyle = "#f97316";
        ctx.beginPath();
        ctx.moveTo(0, 2 + wingFlap * 0.25);
        ctx.lineTo(22, 4 + wingFlap * 0.25);
        ctx.lineTo(12, 8 + wingFlap * 0.25);
        ctx.lineTo(-2, 6 + wingFlap * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(3, 3.8 + wingFlap * 0.25, 13, 1.8);
        ctx.restore();
      }
    }

    function drawKitsuneSpirit(scale, rotation) {
      const isCrim = skinForms.kitsuneSpirit === "crimson";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 3.5 : 0;
      const tailCount = isCrim ? 9 : 7;
      const flame1 = isCrim ? "#ef4444" : "#38bdf8";
      const flame2 = isCrim ? "#f97316" : "#fef08a";
      const coatHi = isCrim ? "#3f1d28" : "#ffffff";
      const coatMid = isCrim ? "#181016" : "#e2e8f0";
      const coatLow = isCrim ? "#090508" : "#94a3b8";
      const inkCol = isCrim ? "#450a0a" : "#0c4a6e";

      // 2. Các dải đuôi Hồ Ly đa đốt Bezier (7 Bạch Hồ / 9 Xích Hồ) uốn sóng theo gió
      for (let t = 0; t < tailCount; t++) {
        const norm = (t - (tailCount - 1) / 2) / ((tailCount - 1) / 2);
        const phase = worldTime * 0.16 + t * 0.72;
        const wave1 = Math.sin(phase) * 4.5 + norm * 3;
        const wave2 = Math.cos(phase * 0.9) * 5.5;
        const baseY = norm * 9;
        const tipX = -32 - Math.abs(norm) * 6 + flapPulse * 3;
        const tipY = norm * 23 + wave2;

        const tailGrad = ctx.createLinearGradient(-10, baseY, tipX, tipY);
        tailGrad.addColorStop(0, coatMid);
        tailGrad.addColorStop(0.62, isCrim ? "#991b1b" : "#bae6fd");
        tailGrad.addColorStop(1, t % 2 === 0 ? flame1 : flame2);

        ctx.save();
        ctx.fillStyle = tailGrad;
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-9, baseY - 2.2);
        ctx.bezierCurveTo(-19, baseY - 5 + wave1, tipX + 6, tipY - 5.5, tipX, tipY);
        ctx.bezierCurveTo(tipX + 6, tipY + 5.5, -19, baseY + 5 + wave1, -9, baseY + 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chóp đuôi phát quang
        ctx.fillStyle = t % 2 === 0 ? "#ffffff" : flame2;
        ctx.beginPath();
        ctx.arc(tipX + 1.5, tipY, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Dải lụa bùa chú bay phía sau vai
      const ribbonSway = Math.sin(worldTime * 0.2) * 4;
      ctx.fillStyle = isCrim ? "#dc2626" : "#0284c7";
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-6, -7);
      ctx.quadraticCurveTo(-18, -14 + ribbonSway, -27, -11 - ribbonSway * 0.6);
      ctx.lineTo(-24, -6 - ribbonSway * 0.6);
      ctx.quadraticCurveTo(-16, -9 + ribbonSway, -4, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4. Thân Hồ Ly điêu khắc thon mượt + Cổ áo Kimono / Giáp lụa đa lớp
      const bodyGrad = ctx.createLinearGradient(-10, -14, 14, 14);
      bodyGrad.addColorStop(0, coatHi);
      bodyGrad.addColorStop(0.55, coatMid);
      bodyGrad.addColorStop(1, coatLow);

      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-16, 1);
      ctx.bezierCurveTo(-14, -13, 4, -15, 16, -6);
      ctx.quadraticCurveTo(22, -1, 18, 5);
      ctx.bezierCurveTo(10, 14, -10, 14, -16, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cổ áo Kimono viền vàng / bùa đỏ trước ngực
      ctx.fillStyle = isCrim ? "#b91c1c" : "#0284c7";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(13, 3);
      ctx.lineTo(5, 11);
      ctx.lineTo(-4, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Viền sáng lưng (Rim light)
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.quadraticCurveTo(2, -13, 13, -7);
      ctx.stroke();

      // 5. Đôi tai Cáo 2 lớp nhọn + khuyên tai vàng
      ctx.save();
      ctx.translate(shift * 0.3, -shift * 0.4);
      for (const [ex, ew, eh] of [[-1, 5.2, 16], [7, 4.6, 14]]) {
        ctx.fillStyle = coatHi;
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex - ew, -9);
        ctx.quadraticCurveTo(ex - 1, -11 - eh * 0.65, ex + 1, -11 - eh);
        ctx.quadraticCurveTo(ex + ew, -11 - eh * 0.4, ex + ew, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = flame1;
        ctx.beginPath();
        ctx.moveTo(ex - ew * 0.48, -10);
        ctx.lineTo(ex + 0.5, -10 - eh * 0.7);
        ctx.lineTo(ex + ew * 0.48, -10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-5, -12, 2.3, 0, Math.PI * 2);
      ctx.stroke();

      // 6. Mặt nạ Kitsune sơn mài (Dạng Crimson) hoặc Ấn Ký Tiên Hồ (Dạng Celestial) + Mắt sắc
      if (isCrim) {
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#991b1b";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(3, -12);
        ctx.lineTo(17, -6);
        ctx.lineTo(15, 3);
        ctx.lineTo(4, -1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Vệt sơn đỏ đặc trưng của mặt nạ Kitsune
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(6, -10);
        ctx.lineTo(11, -7);
        ctx.moveTo(7, -2);
        ctx.lineTo(12, 1);
        ctx.stroke();
      } else {
        // Ấn ký hoa lửa 3 cánh trên trán
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(9, -12);
        ctx.lineTo(11, -9);
        ctx.lineTo(9, -7);
        ctx.lineTo(7, -9);
        ctx.closePath();
        ctx.fill();
      }

      // Mắt cáo sắc bén phát sáng + Mõm thon
      ctx.fillStyle = flame1;
      ctx.beginPath();
      ctx.ellipse(10.5, -4, 3.6, 1.7, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(11.4, -4.3, 1.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = coatHi;
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(15, -2);
      ctx.lineTo(24, 2.5);
      ctx.lineTo(15, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flame2;
      ctx.beginPath();
      ctx.arc(23.5, 2.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7. 3 Ngọc Hồ Hỏa / Bùa Chú quay quanh thân theo quỹ đạo 3D
      for (let orb = 0; orb < 3; orb++) {
        const ang = worldTime * 0.09 + (orb * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * 20;
        const oy = Math.sin(ang) * 8 + 2;
        const oScale = 0.72 + Math.sin(ang) * 0.28;
        drawGlowSprite(orb % 2 === 0 ? flame1 : flame2, ox, oy, 9 * oScale, 0.5);
        ctx.fillStyle = orb % 2 === 0 ? "#ffffff" : flame2;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.8 * oScale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawCelestialFallen(scale, rotation) {
      const isDemon = skinForms.celestialFallen === "demon";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 3.8 : 0;
      const wingFlap = Math.sin(worldTime * 0.36) * 5.2 - flapPulse * 6.5;
      const cRim = isDemon ? "#f97316" : "#fde047";
      const inkCol = isDemon ? "#1c0505" : "#78350f";

      // 2. Đuôi Quỷ Mũi Tên (Demon) / Dải Lụa Thiên Thanh (Angel)
      const tailWave = Math.sin(worldTime * 0.22) * 5;
      if (isDemon) {
        ctx.strokeStyle = "#450a0a";
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-12, 4);
        ctx.bezierCurveTo(-20, 12 + tailWave, -28, -2 - tailWave, -33, 5 + tailWave * 0.6);
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-31, 1 + tailWave * 0.6);
        ctx.lineTo(-40, 5 + tailWave * 0.6);
        ctx.lineTo(-31, 9 + tailWave * 0.6);
        ctx.lineTo(-34, 5 + tailWave * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(56, 189, 248, 0.78)";
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-10, 3);
        ctx.quadraticCurveTo(-22, 11 + tailWave, -34, 3 - tailWave * 0.5);
        ctx.lineTo(-32, 8 - tailWave * 0.5);
        ctx.quadraticCurveTo(-20, 15 + tailWave, -10, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 3. Đôi Cánh 2 Tầng Có Khớp Xương / 5 Lớp Lông Vũ
      ctx.save();
      ctx.translate(-5 - shift * 0.5, -2);
      if (isDemon) {
        // Màng cánh dơi rách lộ khớp xương và mạch dung nham
        const wingGrad = ctx.createLinearGradient(-4, -18, -32, 10);
        wingGrad.addColorStop(0, "#7f1d1d");
        wingGrad.addColorStop(0.65, "#450a0a");
        wingGrad.addColorStop(1, "#09090b");
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(2, -3);
        ctx.quadraticCurveTo(-15, -24 + wingFlap, -33, -18 + wingFlap * 1.1);
        ctx.lineTo(-22, -6 + wingFlap * 0.7);
        ctx.lineTo(-30, 3 + wingFlap * 0.6);
        ctx.lineTo(-17, 5 + wingFlap * 0.4);
        ctx.lineTo(-23, 12 + wingFlap * 0.3);
        ctx.quadraticCurveTo(-9, 10, 0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Khớp xương & mạch lửa trên cánh
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 1.6;
        for (const [tx, ty] of [[-31, -17 + wingFlap * 1.1], [-28, 3 + wingFlap * 0.6], [-21, 11 + wingFlap * 0.3]]) {
          ctx.beginPath();
          ctx.moveTo(0, -1);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      } else {
        // 5 tầng lông cánh Thiên Thần trắng muốt viền vàng
        for (let f = 0; f < 5; f++) {
          const ang = -0.82 + f * 0.32 + wingFlap * 0.04;
          const len = 29 - f * 2.5;
          ctx.save();
          ctx.rotate(ang);
          const fGrad = ctx.createLinearGradient(0, 0, -len, 0);
          fGrad.addColorStop(0, "#ffffff");
          fGrad.addColorStop(0.75, "#fef9c3");
          fGrad.addColorStop(1, "#fde047");
          ctx.fillStyle = fGrad;
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(0, -2.5);
          ctx.quadraticCurveTo(-len * 0.55, -5.5, -len, 0);
          ctx.quadraticCurveTo(-len * 0.55, 4.5, 0, 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();

      // 4. Giáp Ngực Điêu Khắc (Thánh Giáp Trắng-Vàng / Hắc Giáp Dung Nham)
      const bodyGrad = ctx.createLinearGradient(-12, -14, 14, 14);
      if (isDemon) {
        bodyGrad.addColorStop(0, "#7f1d1d");
        bodyGrad.addColorStop(0.5, "#1f0909");
        bodyGrad.addColorStop(1, "#09090b");
      } else {
        bodyGrad.addColorStop(0, "#ffffff");
        bodyGrad.addColorStop(0.6, "#fef3c7");
        bodyGrad.addColorStop(1, "#d97706");
      }
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.bezierCurveTo(-12, -14, 5, -15, 16, -6);
      ctx.lineTo(19, 2);
      ctx.bezierCurveTo(13, 14, -9, 14, -15, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lõi ngực Thánh Quang / Lõi Dung Nham
      ctx.fillStyle = isDemon ? "#f97316" : "#38bdf8";
      ctx.strokeStyle = cRim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(5, -5);
      ctx.lineTo(10, 0);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 5. Vòng Thánh Halo 2 Lớp (Angel) / Cặp Sừng Cong 2 Đốt & Vương Miện Lửa (Demon)
      ctx.save();
      ctx.translate(shift * 0.3, -shift * 0.4);
      if (isDemon) {
        for (const [sx, scaleX] of [[-1, 0.9], [7, 1.1]]) {
          const hornGrad = ctx.createLinearGradient(sx, -11, sx - 4, -27);
          hornGrad.addColorStop(0, "#f97316");
          hornGrad.addColorStop(0.45, "#7f1d1d");
          hornGrad.addColorStop(1, "#09090b");
          ctx.fillStyle = hornGrad;
          ctx.strokeStyle = "#f97316";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sx - 3, -10);
          ctx.bezierCurveTo(sx - 9 * scaleX, -18, sx - 6 * scaleX, -27, sx + 3 * scaleX, -28);
          ctx.quadraticCurveTo(sx + 1, -21, sx + 3, -10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(2, -20, 12, 3.8, -0.08, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(2, -20, 8.5, 2.2, -0.08, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Mắt & Mỏ Chim Thần
      ctx.fillStyle = isDemon ? "#facc15" : "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(9.5, -4, 3.2, 2.0, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(10.5, -4.4, 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isDemon ? "#f97316" : "#fbbf24";
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(15, -2);
      ctx.lineTo(24, 2);
      ctx.lineTo(15, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 6. Vũ khí Thánh Thương lơ lửng bên hông (Angel)
      if (!isDemon) {
        const hoverY = Math.sin(worldTime * 0.14) * 2.5;
        ctx.save();
        ctx.translate(2, 10 + hoverY);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(16, 0);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(13, -3.5);
        ctx.lineTo(13, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function drawTwinDragon(scale, rotation) {
      const isObs = skinForms.twinDragon === "obsidian";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 3.8 : 0;
      const sway = Math.sin(worldTime * 0.2) * 5.2;
      const cCore = isObs ? "#18181b" : "#10b981";
      const cRim = isObs ? "#a855f7" : "#fde047";
      const cGlow = isObs ? "#f43f5e" : "#34d399";
      const inkCol = isObs ? "#09090b" : "#064e3b";

      // 1. Đuôi Rồng Uốn 4 Đốt Có Vây Lưng Vàng Kim / Gai Pha Lê Tím
      const tMidX = -22, tMidY = -4 + sway * 0.6;
      const tTipX = -38, tTipY = 2 - sway;
      const tailGrad = ctx.createLinearGradient(-10, 0, tTipX, tTipY);
      tailGrad.addColorStop(0, cCore);
      tailGrad.addColorStop(0.65, isObs ? "#4c1d95" : "#047857");
      tailGrad.addColorStop(1, cGlow);

      ctx.save();
      ctx.fillStyle = tailGrad;
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.quadraticCurveTo(tMidX, tMidY - 5, tTipX, tTipY);
      ctx.quadraticCurveTo(tMidX, tMidY + 5, -10, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vây lưng / Gai pha lê dọc đuôi
      ctx.fillStyle = cRim;
      for (let s = 0; s < 4; s++) {
        const sx = -14 - s * 5.5;
        const sy = -3 + sway * (s * 0.14);
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy);
        ctx.lineTo(sx - 4, sy - 6.5);
        ctx.lineTo(sx + 2, sy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Cánh Mây Lục Bảo (Jade) / Cánh Rồng Màng Đen Viền Neon (Obsidian)
      const wingFlap = Math.sin(worldTime * 0.34) * 4.5 - flapPulse * 5.5;
      ctx.save();
      ctx.translate(-4 - shift * 0.5, -3);
      if (isObs) {
        ctx.fillStyle = "#1e1b4b";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-26, -22 + wingFlap);
        ctx.lineTo(-17, -7 + wingFlap * 0.5);
        ctx.lineTo(-27, 2 + wingFlap * 0.4);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Đám mây ngọc xoắn + vây rồng
        ctx.fillStyle = "#6ee7b7";
        ctx.strokeStyle = "#047857";
        ctx.lineWidth = 1.4;
        for (const [cx, cy, cr] of [[-12, -8 + wingFlap * 0.4, 7], [-20, -11 + wingFlap * 0.6, 5.5], [-18, -2 + wingFlap * 0.3, 6]]) {
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();

      // 3. Thân Rồng Bọc Vảy Xếp Tầng + Mạch Nứt Năng Lượng
      const bodyGrad = ctx.createLinearGradient(-12, -14, 15, 14);
      bodyGrad.addColorStop(0, isObs ? "#27272a" : "#34d399");
      bodyGrad.addColorStop(0.55, cCore);
      bodyGrad.addColorStop(1, isObs ? "#09090b" : "#065f46");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = cRim;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.bezierCurveTo(-13, -14, 6, -15, 18, -5);
      ctx.lineTo(22, 1);
      ctx.bezierCurveTo(13, 14, -10, 14, -16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Họa tiết vảy rồng / Vết nứt Void bên sườn
      ctx.strokeStyle = isObs ? "#f43f5e" : "rgba(253, 224, 71, 0.72)";
      ctx.lineWidth = 1.4;
      if (isObs) {
        ctx.beginPath();
        ctx.moveTo(-6, -6);
        ctx.lineTo(2, 0);
        ctx.lineTo(-4, 7);
        ctx.moveTo(2, 0);
        ctx.lineTo(10, 2);
        ctx.stroke();
      } else {
        for (const [sx, sy] of [[-6, -3], [0, 1], [6, -2], [-2, 6]]) {
          ctx.beginPath();
          ctx.arc(sx, sy, 4, -Math.PI * 0.4, Math.PI * 0.4);
          ctx.stroke();
        }
      }

      // 4. Sừng Rồng Phân Nhánh (Antlers) + Bờm + Râu Rồng Bay
      ctx.save();
      ctx.translate(shift * 0.3, -shift * 0.4);
      ctx.strokeStyle = cRim;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(2, -11);
      ctx.quadraticCurveTo(-5, -21, -11, -26);
      ctx.moveTo(-3, -19);
      ctx.lineTo(2, -25);
      ctx.moveTo(8, -10);
      ctx.quadraticCurveTo(9, -19, 14, -23);
      ctx.stroke();

      // Cặp râu rồng uốn lượn phía trước
      ctx.strokeStyle = cGlow;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(15, 3);
      ctx.quadraticCurveTo(23, 8 + sway * 0.4, 28, 3 - sway * 0.3);
      ctx.moveTo(13, 6);
      ctx.quadraticCurveTo(20, 13 + sway * 0.3, 25, 10);
      ctx.stroke();

      // Mắt Rồng rực sáng
      ctx.fillStyle = cRim;
      ctx.beginPath();
      ctx.ellipse(10.5, -4, 3.6, 1.8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(11.3, -4.2, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. Long Châu Thái Cực / Hắc Châu quay trước ngực
      const pearlAng = worldTime * 0.1;
      const px = 16 + Math.cos(pearlAng) * 4;
      const py = 9 + Math.sin(pearlAng) * 3;
      drawGlowSprite(cGlow, px, py, 11, 0.55);
      ctx.fillStyle = cGlow;
      ctx.strokeStyle = cRim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    function drawShinobiShogun(scale, rotation) {
      const isOni = skinForms.shinobiShogun === "oni";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 3.8 : 0;
      const sway = Math.sin(worldTime * 0.24) * 5.2;
      const accent = isOni ? "#fbbf24" : "#38bdf8";
      const mainHi = isOni ? "#b91c1c" : "#334155";
      const mainLow = isOni ? "#450a0a" : "#0f172a";
      const inkCol = "#09090b";

      // 1. Song Kiếm Katana Đỏ Rực (Oni) / Khăn Choàng Đôi Phấp Phới (Shinobi)
      if (isOni) {
        ctx.save();
        for (const ang of [-0.62, 0.62]) {
          ctx.save();
          ctx.translate(-3, 0);
          ctx.rotate(ang);
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 1.4;
          ctx.fillRect(-20, -2, 34, 3.6);
          ctx.strokeRect(-20, -2, 34, 3.6);
          ctx.fillStyle = "#fbbf24";
          ctx.fillRect(-10, -4.5, 3, 8.5);
          ctx.restore();
        }
        ctx.restore();
      } else {
        for (const [sy, phase] of [[-1, 0], [5, 1.3]]) {
          const w1 = Math.sin(worldTime * 0.25 + phase) * 5;
          const sGrad = ctx.createLinearGradient(-10, sy, -38, sy + w1);
          sGrad.addColorStop(0, "#0284c7");
          sGrad.addColorStop(1, "#bae6fd");
          ctx.fillStyle = sGrad;
          ctx.strokeStyle = "#082f49";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-10, sy - 2.2);
          ctx.quadraticCurveTo(-24, sy - 6 + w1, -38, sy + w1 * 1.2);
          ctx.lineTo(-34, sy + 4 + w1 * 1.2);
          ctx.quadraticCurveTo(-22, sy + 1 + w1, -10, sy + 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 2. Thân Áo Giáp Nhẫn Giả / Giáp Vai O-yoroi Samurai nhiều lớp
      const chestGrad = ctx.createLinearGradient(-10, -14, 14, 14);
      chestGrad.addColorStop(0, mainHi);
      chestGrad.addColorStop(1, mainLow);
      ctx.fillStyle = chestGrad;
      ctx.strokeStyle = isOni ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-15, -3);
      ctx.lineTo(-6, -13);
      ctx.lineTo(13, -11);
      ctx.lineTo(18, 0);
      ctx.lineTo(13, 12);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mảnh giáp xếp tầng (O-yoroi / Dây đeo Kunai)
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      for (const gy of [-2, 4, 9]) {
        ctx.beginPath();
        ctx.moveTo(-8, gy);
        ctx.lineTo(8, gy);
        ctx.stroke();
      }

      // 3. Băng Trán Thép (Shinobi) / Mũ Giáp Kabuto + Trăng Khuyết Maedate (Oni)
      ctx.save();
      ctx.translate(shift * 0.3, -shift * 0.4);
      if (isOni) {
        // Mũ Kabuto xếp tầng che gáy
        ctx.fillStyle = "#18181b";
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(3, -9, 11.5, Math.PI, Math.PI * 1.98);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sừng trăng khuyết vàng Maedate uy nghi
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(6, -12);
        ctx.quadraticCurveTo(-5, -24, -10, -22);
        ctx.quadraticCurveTo(1, -26, 7, -18);
        ctx.quadraticCurveTo(13, -26, 21, -21);
        ctx.quadraticCurveTo(15, -23, 6, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mặt nạ Hannya/Oni trắng có răng nanh nhọn
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(6, -1);
        ctx.lineTo(19, 1);
        ctx.lineTo(16, 9);
        ctx.lineTo(7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Răng nanh Oni
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(12, 3);
        ctx.lineTo(13.5, -1);
        ctx.lineTo(15, 3);
        ctx.fill();
      } else {
        // Băng trán thép khắc ấn ký xanh
        ctx.fillStyle = "#cbd5e1";
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 1.4;
        ctx.fillRect(-4, -14, 19, 5.5);
        ctx.strokeRect(-4, -14, 19, 5.5);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(3, -12.5, 6, 2.5);
        // Khẩu trang ninja
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(6, -0.5, 11, 7.5);
      }

      // Mắt Chakra / Quỷ Mắt
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(10.5, -4.5, 3.6, 1.7, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(11.3, -4.7, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Phi tiêu Shuriken 4 cánh xoay tít bên hông (Dạng Shinobi)
      if (!isOni) {
        ctx.save();
        ctx.translate(-3, 5);
        ctx.rotate(worldTime * 0.28);
        ctx.fillStyle = "#e0f2fe";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.2;
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -1.5);
          ctx.lineTo(9.5, -2.5);
          ctx.lineTo(7.5, 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function drawAnubisHorus(scale, rotation) {
      const isAnubis = skinForms.anubisHorus === "anubis";
      const shift = transformFlash > 0 ? Math.sin(transformFlash * Math.PI) * 3.8 : 0;
      const wingFlap = Math.sin(worldTime * 0.34) * 4.8 - flapPulse * 5.8;
      const sway = Math.sin(worldTime * 0.18) * 4.5;
      const cGlow = isAnubis ? "#8b5cf6" : "#fbbf24";
      const cTrim = isAnubis ? "#2dd4bf" : "#1d4ed8";
      const inkCol = "#09090b";

      // 2. Dải Băng Xác Ướp Linh Hồn (Anubis) / Đôi Cánh Chim Ưng Vàng-Xanh Lapis (Horus)
      if (isAnubis) {
        for (const [by, phase] of [[-2, 0], [5, 1.2]]) {
          const w = Math.sin(worldTime * 0.2 + phase) * 4.5;
          ctx.fillStyle = "rgba(45, 212, 191, 0.72)";
          ctx.strokeStyle = "#8b5cf6";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-11, by - 2);
          ctx.quadraticCurveTo(-24, by - 5 + w, -35, by + w);
          ctx.lineTo(-32, by + 3.5 + w);
          ctx.quadraticCurveTo(-22, by + 1 + w, -11, by + 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // Cánh 4 tầng lông vàng & xanh hoàng gia Lapis Lazuli
        ctx.save();
        ctx.translate(-5 - shift * 0.4, -2);
        for (let f = 0; f < 4; f++) {
          const ang = -0.78 + f * 0.34 + wingFlap * 0.04;
          const len = 28 - f * 2.5;
          ctx.save();
          ctx.rotate(ang);
          ctx.fillStyle = f % 2 === 0 ? "#fbbf24" : "#1d4ed8";
          ctx.strokeStyle = "#0c4a6e";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -2.5);
          ctx.lineTo(-len * 0.85, -3.5);
          ctx.lineTo(-len, 0);
          ctx.lineTo(-len * 0.85, 3.5);
          ctx.lineTo(0, 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      // 3. Thân Giáp Pharaoh Đa Khối + Vòng Cổ Usekh Khảm Ngọc
      const torsoGrad = ctx.createLinearGradient(-12, -14, 15, 14);
      if (isAnubis) {
        torsoGrad.addColorStop(0, "#1e293b");
        torsoGrad.addColorStop(0.55, "#0f172a");
        torsoGrad.addColorStop(1, "#020617");
      } else {
        torsoGrad.addColorStop(0, "#fef08a");
        torsoGrad.addColorStop(0.55, "#f59e0b");
        torsoGrad.addColorStop(1, "#b45309");
      }
      ctx.fillStyle = torsoGrad;
      ctx.strokeStyle = isAnubis ? "#2dd4bf" : "#1e3a8a";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.bezierCurveTo(-12, -14, 6, -15, 17, -6);
      ctx.lineTo(20, 2);
      ctx.bezierCurveTo(13, 14, -9, 14, -15, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vòng cổ Usekh nhiều vòng màu xanh ngọc - vàng
      for (const [rad, col] of [[12, "#2dd4bf"], [9, "#fbbf24"], [6, cTrim]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(3, 1, rad, -0.35, Math.PI * 0.62);
        ctx.stroke();
      }

      // 4. Đôi Tai Chó Rừng Anubis Chạm Vàng / Đĩa Mặt Trời Horus + Rắn Uraeus
      ctx.save();
      ctx.translate(shift * 0.3, -shift * 0.4);
      if (isAnubis) {
        for (const [ex, ew] of [[-2, 3.6], [6, 3.4]]) {
          ctx.fillStyle = "#09090b";
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ex - ew, -10);
          ctx.lineTo(ex - 0.5, -29);
          ctx.lineTo(ex + ew, -10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "#8b5cf6";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ex, -13);
          ctx.lineTo(ex, -23);
          ctx.stroke();
        }
      } else {
        // Sừng bò ôm Đĩa Mặt Trời rực sáng + Rắn Uraeus
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(4, -20, 9, Math.PI * 0.15, Math.PI * 0.85, false);
        ctx.stroke();
        drawGlowSprite("#fde047", 4, -21, 14, 0.55);
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(4, -21, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Mắt Thần Ai Cập + Mỏ Chim Ưng / Mõm Chó Rừng
      ctx.fillStyle = isAnubis ? "#2dd4bf" : "#ffffff";
      ctx.beginPath();
      ctx.ellipse(9.5, -4, 3.6, 1.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(13, -3.5);
      ctx.lineTo(16, -5);
      ctx.stroke();

      ctx.fillStyle = isAnubis ? "#1e293b" : "#f59e0b";
      ctx.strokeStyle = isAnubis ? "#8b5cf6" : "#78350f";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(15, -2);
      ctx.lineTo(25, 2.5);
      ctx.lineTo(15, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5. Quyền Trượng Ankh Linh Hồn bay bên cạnh (Dạng Anubis)
      if (isAnubis) {
        const hoverY = Math.sin(worldTime * 0.14) * 2.5;
        ctx.save();
        ctx.translate(-3, 9 + hoverY);
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -5, 3.4, 0, Math.PI * 2);
        ctx.moveTo(-4.5, 0);
        ctx.lineTo(4.5, 0);
        ctx.moveTo(0, -1.5);
        ctx.lineTo(0, 7.5);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawBirdAt(x, y, scale = 1, rotation = 0, skinId = equippedSkin) {
      const skin = skins[skinId];

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.scale(scale, scale);

      // Skin đặc biệt 2 dạng có hàm dựng hình nghệ thuật riêng
      if (skinId === "immortalPhoenix") {
        drawImmortalPhoenix(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "symbioteWeaver") {
        drawSymbioteWeaver(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "bladeSovereign") {
        drawBladeSovereign(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "pixelOverlord") {
        drawPixelOverlord(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "cyberPrime") {
        drawCyberPrime(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "kitsuneSpirit") {
        drawKitsuneSpirit(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "celestialFallen") {
        drawCelestialFallen(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "twinDragon") {
        drawTwinDragon(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "shinobiShogun") {
        drawShinobiShogun(scale, rotation);
        ctx.restore();
        return;
      }
      if (skinId === "anubisHorus") {
        drawAnubisHorus(scale, rotation);
        ctx.restore();
        return;
      }

      if (skinId === "phantom") {
        ctx.globalAlpha = 0.84 + Math.sin(worldTime * 0.12) * 0.08;
      }

      // ================== 1. PHỤ KIỆN PHÍA SAU LƯNG (KHÔNG CHE MẶT CHIM) ==================
      if (skinId === "royal") {
        ctx.save();
        ctx.rotate(worldTime * 0.03);
        ctx.strokeStyle = "rgba(255, 232, 102, 0.55)";
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
          ctx.lineTo(Math.cos(a) * 27, Math.sin(a) * 27);
          ctx.stroke();
        }
        ctx.restore();
      } else if (skinId === "thunderGod") {
        // Vòng Lôi Công đặt gọn sau lưng
        ctx.save();
        ctx.translate(-6, 0);
        ctx.rotate(worldTime * 0.055);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 24, Math.sin(a) * 24, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (skinId === "archangelSeraph") {
        // 6 cánh thiên thần rõ từng lớp lông (đã bỏ cột sáng làm mờ)
        const flapA = Math.sin(worldTime * 0.4) * 4;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 1.2;
        for (let pair = 0; pair < 3; pair++) {
          const offsetY = (pair - 1) * 7;
          const span = 32 - pair * 3;
          ctx.beginPath();
          ctx.moveTo(-4, offsetY);
          ctx.quadraticCurveTo(-span * 0.7, offsetY - 15 + flapA, -span, offsetY - 3 + flapA);
          ctx.quadraticCurveTo(-span * 0.5, offsetY + 5, -4, offsetY + 3);
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "abyssalOverlord") {
        // 4 cánh ác ma rực lửa phía sau
        const flapD = Math.sin(worldTime * 0.45) * 4;
        ctx.fillStyle = "#ea580c";
        ctx.strokeStyle = "#450a0a";
        ctx.lineWidth = 1.2;
        for (let k = 0; k < 2; k++) {
          const oy = k === 0 ? -5 : 5;
          ctx.beginPath();
          ctx.moveTo(-4, oy);
          ctx.lineTo(-29, oy - 15 + flapD);
          ctx.lineTo(-22, oy - 2 + flapD);
          ctx.lineTo(-32, oy + 6 + flapD);
          ctx.lineTo(-6, oy + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "chronosEternal") {
        // Bánh răng thiên văn mảnh xoay sau gáy (không đè lên mặt chim)
        ctx.save();
        ctx.translate(-8, -4);
        ctx.rotate(worldTime * 0.03);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
          ctx.lineTo(Math.cos(a) * 25, Math.sin(a) * 25);
          ctx.stroke();
        }
        ctx.restore();
      } else if (skinId === "oceanEmperor") {
        // 2 dải sóng nước xanh lam cuộn tròn phía sau lưng
        const waveF = Math.sin(worldTime * 0.18) * 3;
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-12, -4);
        ctx.bezierCurveTo(-26, -18 + waveF, -38, -6, -42, -14 + waveF);
        ctx.stroke();

        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-12, 4);
        ctx.bezierCurveTo(-24, 16 - waveF, -36, 8, -44, 18 - waveF);
        ctx.stroke();
        ctx.restore();
      } else if (skinId === "frostMonarch") {
        // Áo choàng băng mỏng màu rgba(186, 230, 253, 0.45) + 2 tinh thể băng lục giác xoay ngược chiều
        const capeW = Math.sin(worldTime * 0.18) * 3;
        ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.quadraticCurveTo(-24, -14 + capeW, -34, -4 + capeW);
        ctx.lineTo(-30, 8 + capeW);
        ctx.quadraticCurveTo(-20, 10 + capeW, -10, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        for (let i = 0; i < 2; i++) {
          ctx.save();
          const dir = i === 0 ? 1 : -1;
          const cy = i === 0 ? -12 : 12;
          ctx.translate(-24, cy);
          ctx.rotate(worldTime * 0.05 * dir);
          ctx.fillStyle = "#f0f9ff";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let p = 0; p < 6; p++) {
            const a = (p / 6) * Math.PI * 2;
            const r = 4.5;
            if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (skinId === "cyberSamurai") {
        // Dải khăn choàng đỏ rực uốn sóng sin mềm mại
        const scarfW = Math.sin(worldTime * 0.22) * 5;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.bezierCurveTo(-22, -16 + scarfW, -32, 2 + scarfW, -44, -10 + scarfW);
        ctx.stroke();
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-10, -2);
        ctx.bezierCurveTo(-22, -14 + scarfW, -32, 4 + scarfW, -44, -8 + scarfW);
        ctx.stroke();
      } else if (skinId === "sylvanQueen") {
        // Đôi cánh bướm ngọc lục bảo bán trong suốt
        const bFlap = Math.sin(worldTime * 0.35) * 4;
        ctx.save();
        ctx.fillStyle = "rgba(110, 231, 183, 0.72)";
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 1.3;
        // Cánh trên
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.bezierCurveTo(-14, -28 + bFlap, -36, -24 + bFlap, -32, -8 + bFlap);
        ctx.bezierCurveTo(-26, 0, -12, 0, -2, -2);
        ctx.fill();
        ctx.stroke();
        // Cánh dưới nhỏ
        ctx.fillStyle = "rgba(167, 243, 208, 0.68)";
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.bezierCurveTo(-16, 14 - bFlap, -28, 16 - bFlap, -24, 4 - bFlap);
        ctx.bezierCurveTo(-18, 0, -10, 0, -4, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (skinId === "stormLeviathan") {
        // 2 quả cầu bão tố quay quanh thân sau
        for (let i = 0; i < 2; i++) {
          ctx.save();
          const orbA = worldTime * 0.08 + (i * Math.PI);
          const ox = -18 + Math.cos(orbA) * 12;
          const oy = Math.sin(orbA) * 14;
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
          ctx.fill();
          // Tia sét mini quanh cầu
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ox - 2, oy - 2);
          ctx.lineTo(ox, oy + 2);
          ctx.lineTo(ox + 2, oy - 1);
          ctx.stroke();
          ctx.restore();
        }
      } else if (skinId === "eclipseReaper") {
        // Áo choàng rách hắc ám kéo dài phía sau
        const cw = Math.sin(worldTime * 0.18) * 4;
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.bezierCurveTo(-20, -16 + cw, -36, -8 + cw, -44, -18 + cw);
        ctx.lineTo(-38, 2 + cw);
        ctx.bezierCurveTo(-28, 12 + cw, -18, 6, -8, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lưỡi Hái Linh Hồn lơ lửng nghiêng sau lưng
        ctx.save();
        ctx.translate(-14, -6);
        ctx.rotate(-0.4 + Math.sin(worldTime * 0.1) * 0.08);
        ctx.strokeStyle = "#18181b";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-10, 22);
        ctx.lineTo(8, -18);
        ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, -18);
        ctx.bezierCurveTo(24, -22, 28, -6, 20, 2);
        ctx.quadraticCurveTo(20, -10, 8, -18);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (skinId === "astralMecha") {
        // 4 cánh phản lực chữ V xòe sau lưng
        const boostFlame = 8 + Math.sin(worldTime * 0.4) * 4 + (flapPulse > 0 ? 12 : 0);
        const wingAngles = [-0.55, -0.22, 0.22, 0.55];
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(-10, 0);
          ctx.rotate(wingAngles[i]);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#1d4ed8";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.lineTo(-20, -5);
          ctx.lineTo(-16, 0);
          ctx.lineTo(-20, 5);
          ctx.lineTo(0, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Lửa đẩy xanh lam
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.moveTo(-16, -2);
          ctx.lineTo(-16 - boostFlame, 0);
          ctx.lineTo(-16, 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (skinId === "genesisPrimordial") {
        // Song cánh Thiên Thần (trên) & Ác Ma (dưới) sắc nét sau lưng
        const wf = Math.sin(worldTime * 0.4) * 4;
        // Cánh Thiên Thần trắng viền vàng
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.quadraticCurveTo(-24, -24 + wf, -34, -8 + wf);
        ctx.quadraticCurveTo(-20, 0, -4, 0);
        ctx.fill();
        ctx.stroke();

        // Cánh Ác Ma đen viền tím
        ctx.fillStyle = "#1e1b4b";
        ctx.strokeStyle = "#c084fc";
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.lineTo(-28, 16 - wf);
        ctx.lineTo(-20, 7 - wf);
        ctx.lineTo(-32, 3 - wf);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (skinId === "rainbow") {
        const wingFlap = Math.sin(worldTime * 0.45) * 4;
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.quadraticCurveTo(-24, -22 + wingFlap, -30, -6 + wingFlap);
        ctx.quadraticCurveTo(-18, 2, -4, 0);
        ctx.fill();
      }

      // ================== 2. GRADIENT THÂN CHIM ==================
      const bodyGradient = ctx.createLinearGradient(-15, -15, 15, 15);
      if (skinId === "rainbow" || skinId === "cosmicSovereign") {
        const h1 = (worldTime * 4) % 360;
        const h2 = (h1 + 120) % 360;
        const h3 = (h1 + 240) % 360;
        bodyGradient.addColorStop(0, `hsl(${h1}, 95%, ${skinId === "cosmicSovereign" ? 78 : 65}%)`);
        bodyGradient.addColorStop(0.5, `hsl(${h2}, 95%, 62%)`);
        bodyGradient.addColorStop(1, `hsl(${h3}, 95%, 55%)`);
      } else {
        bodyGradient.addColorStop(0, skin.body1);
        bodyGradient.addColorStop(1, skin.body2);
      }

      // ================== 3. ĐUÔI ĐẶC BIỆT ==================
      if (skinId === "sunset") {
        ctx.fillStyle = "#ff4522";
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(-30, -8);
        ctx.lineTo(-24, 0);
        ctx.lineTo(-34, 4);
        ctx.lineTo(-24, 7);
        ctx.lineTo(-29, 13);
        ctx.lineTo(-14, 8);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "ocean") {
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(-26, -8);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-26, 8);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "phantom") {
        const wave = Math.sin(worldTime * 0.25) * 3;
        ctx.fillStyle = "#7c4dff";
        ctx.beginPath();
        ctx.moveTo(-14, -4);
        ctx.quadraticCurveTo(-26, -6 + wave, -30, 2 - wave);
        ctx.quadraticCurveTo(-22, 8 + wave, -13, 7);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "nebulaPhoenix") {
        const ribbonColors = ["#2dd4bf", "#f43f5e", "#fde047"];
        for (let r = 0; r < 3; r++) {
          const w = Math.sin(worldTime * 0.24 + r * 1.4) * 6;
          ctx.strokeStyle = ribbonColors[r];
          ctx.lineWidth = 3.2 - r * 0.5;
          ctx.beginPath();
          ctx.moveTo(-15, (r - 1) * 4);
          ctx.quadraticCurveTo(-28, (r - 1) * 6 + w, -42, (r - 1) * 3 - w);
          ctx.stroke();
        }
      } else if (skinId === "mechaTitan") {
        ctx.fillStyle = "#334155";
        ctx.fillRect(-24, -8, 10, 6);
        ctx.fillRect(-24, 2, 10, 6);
        ctx.fillStyle = "#38bdf8";
        const flameLen = 10 + Math.random() * 7 + flapPulse * 8;
        ctx.beginPath();
        ctx.moveTo(-24, -7);
        ctx.lineTo(-24 - flameLen, -5);
        ctx.lineTo(-24, -3);
        ctx.moveTo(-24, 3);
        ctx.lineTo(-24 - flameLen, 5);
        ctx.lineTo(-24, 7);
        ctx.fill();
      } else if (skinId === "celestialDragon") {
        const s1 = Math.sin(worldTime * 0.25) * 4;
        const s2 = Math.sin(worldTime * 0.25 - 1.2) * 6;
        ctx.fillStyle = "#f1f5f9";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-22, s1, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-33, s2, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#6ee7b7";
        ctx.strokeStyle = "#059669";
        ctx.beginPath();
        ctx.arc(33, Math.sin(worldTime * 0.2) * 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "chronosEternal") {
        // Đuôi công hoàng kim 3 lông dài gắn đồng hồ cát mini
        for (let i = -1; i <= 1; i++) {
          const w = Math.sin(worldTime * 0.22 + i) * 5;
          const ex = -38 - (i === 0 ? 8 : 0);
          const ey = i * 8 + w;
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-14, i * 3);
          ctx.quadraticCurveTo(-26, i * 6 + w, ex, ey);
          ctx.stroke();

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skinId === "oceanEmperor") {
        // Đuôi cá thần rẽ quạt 2 cánh màu ngọc lam có gân trắng
        const finWave = Math.sin(worldTime * 0.22) * 4;
        ctx.fillStyle = "#0284c7";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        // Cánh trên đuôi cá
        ctx.beginPath();
        ctx.moveTo(-14, -2);
        ctx.quadraticCurveTo(-26, -14 + finWave, -38, -10 + finWave);
        ctx.quadraticCurveTo(-26, -2, -14, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cánh dưới đuôi cá
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.quadraticCurveTo(-26, 14 - finWave, -38, 10 - finWave);
        ctx.quadraticCurveTo(-26, 2, -14, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "pharaohRa") {
        // 3 tia sáng mặt trời thuôn nhọn phía sau
        const sunRayColors = ["#fde047", "#f59e0b", "#fbbf24"];
        for (let r = 0; r < 3; r++) {
          const rayW = Math.sin(worldTime * 0.2 + r * 1.2) * 3;
          ctx.fillStyle = sunRayColors[r];
          ctx.strokeStyle = "#78350f";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-14, (r - 1) * 4);
          ctx.lineTo(-34, (r - 1) * 7 + rayW);
          ctx.lineTo(-16, (r - 1) * 4 + 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "sylvanQueen") {
        // 2 dải dây leo xanh mảnh có đốm phấn tiên sáng
        for (let v = 0; v < 2; v++) {
          const vWave = Math.sin(worldTime * 0.2 + v * 1.5) * 4;
          const vy = (v === 0 ? -2 : 3);
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-14, vy);
          ctx.bezierCurveTo(-24, vy - 10 + vWave, -34, vy + 8 + vWave, -44, vy - 2 + vWave);
          ctx.stroke();
          // Đốm phấn tiên sáng
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(-44, vy - 2 + vWave, 2, 0, Math.PI * 2);
          ctx.arc(-29, vy + 2 + vWave, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skinId === "stormLeviathan") {
        // Đuôi rồng có 3 gai vây sáng
        const rw = Math.sin(worldTime * 0.2) * 5;
        ctx.strokeStyle = "#0d9488";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.bezierCurveTo(-26, -10 + rw, -36, 12 + rw, -48, -4 + rw);
        ctx.stroke();
        // 3 gai vây sáng dọc đuôi
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(-28, -2 + rw); ctx.lineTo(-32, -8 + rw); ctx.lineTo(-29, 2 + rw);
        ctx.moveTo(-38, 4 + rw); ctx.lineTo(-43, -2 + rw); ctx.lineTo(-39, 8 + rw);
        ctx.moveTo(-48, -4 + rw); ctx.lineTo(-54, -10 + rw); ctx.lineTo(-52, -2 + rw); ctx.lineTo(-55, 4 + rw);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "sacredQilin") {
        // Đuôi Kỳ Lân uốn sóng có chùm lửa ngũ sắc + 2 cụm mây lành nâng phía dưới
        const qw = Math.sin(worldTime * 0.2) * 5;
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.bezierCurveTo(-26, -8 + qw, -36, 10 + qw, -46, 0 + qw);
        ctx.stroke();
        // Chùm lửa ngũ sắc ở đuôi
        const qColors = ["#fde047", "#38bdf8", "#f472b6", "#10b981"];
        for (let f = 0; f < 4; f++) {
          ctx.fillStyle = qColors[f];
          ctx.beginPath();
          ctx.moveTo(-46, 0 + qw);
          ctx.lineTo(-54 - f * 2, -6 + f * 4 + qw);
          ctx.lineTo(-48, 2 + qw);
          ctx.closePath();
          ctx.fill();
        }
        // 2 cụm mây lành nâng phía dưới
        const mw = Math.sin(worldTime * 0.15) * 3;
        for (let i = 0; i < 2; i++) {
          const mx = -18 - i * 14;
          const my = 8 + i * 4 + (i === 0 ? mw : -mw);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(mx, my, 5, 0, Math.PI * 2);
          ctx.arc(mx + 4, my - 2, 4, 0, Math.PI * 2);
          ctx.arc(mx + 7, my + 1, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "celestialMaestro") {
        // 3 dòng khuông nhạc vàng uốn sóng sin kèm 2 nốt nhạc vẽ bằng hình khối
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        for (let line = -1; line <= 1; line++) {
          const lY = line * 4;
          ctx.beginPath();
          ctx.moveTo(-14, lY);
          for (let x = -14; x >= -46; x -= 4) {
            const y = lY + Math.sin(worldTime * 0.18 + (x * 0.15)) * 4;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // 2 nốt nhạc hình khối (đầu elip nghiêng + cán thẳng + đuôi móc)
        for (let n = 0; n < 2; n++) {
          const nx = -32 - n * 10;
          const ny = (n === 0 ? -8 : 6) + Math.sin(worldTime * 0.2 + n) * 3;
          ctx.save();
          ctx.translate(nx, ny);
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.ellipse(0, 0, 3, 2.2, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(2.2, -1);
          ctx.lineTo(2.2, -9);
          ctx.lineTo(5, -6);
          ctx.stroke();
          ctx.restore();
        }
      } else if (skinId === "genesisPrimordial") {
        // 3 nhánh đuôi lụa bạch kim & tím than
        const cols = ["#ffffff", "#c084fc", "#fde047"];
        for (let i = 0; i < 3; i++) {
          const w = Math.sin(worldTime * 0.22 + i * 1.3) * 6;
          ctx.strokeStyle = cols[i];
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(-14, (i - 1) * 4);
          ctx.quadraticCurveTo(-28, (i - 1) * 6 + w, -44, (i - 1) * 4 - w);
          ctx.stroke();
        }
      }

      // ================== 4. THÂN CHÍNH SẮC NÉT ==================
      ctx.fillStyle = bodyGradient;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle =
        skinId === "cyberpunk" || skinId === "quantumGlitch" ? "#22d3ee" :
        skinId === "magma" || skinId === "abyssalOverlord" ? "#ef4444" :
        skinId === "frost" ? "#7cc6fe" :
        skinId === "shadowDragon" ? "#c084fc" :
        skinId === "voidSingularity" ? "#f97316" :
        skinId === "chronosEternal" ? "#92400e" :
        skinId === "genesisPrimordial" ? "#fde047" : "#694b35";
      ctx.lineWidth = skin.tier >= 6 ? 2 : 1.5;
      ctx.stroke();

      // ---- Chi tiết giáp & họa tiết trên thân ----
      if (skinId === "ocean") {
        ctx.fillStyle = "#e0ffff";
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-10 - i * 4, -5 + i * 5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skinId === "emerald") {
        ctx.fillStyle = "#b9ffdf";
        ctx.beginPath();
        ctx.moveTo(2, -2);
        ctx.lineTo(6, 3);
        ctx.lineTo(2, 8);
        ctx.lineTo(-2, 3);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "galaxy" || skinId === "voidSingularity") {
        ctx.strokeStyle = skinId === "voidSingularity" ? "#f97316" : "rgba(180, 235, 255, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 25, 5.5, -0.25, 0.12, Math.PI - 0.12);
        ctx.stroke();
      } else if (skinId === "magma" || skinId === "abyssalOverlord") {
        ctx.strokeStyle = "#ff7b00";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-12, -4);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-9, 7);
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 4);
        ctx.stroke();
      } else if (skinId === "cyberpunk") {
        ctx.strokeStyle = "#ff2a85";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-13, -3);
        ctx.lineTo(-5, -3);
        ctx.lineTo(-2, 4);
        ctx.stroke();
      } else if (skinId === "chronosEternal") {
        // Giáp ngực chạm khắc mặt đồng hồ tinh xảo ở bụng
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(2, 4, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(2, 4);
        ctx.lineTo(2 + Math.cos(worldTime * 0.08) * 4.5, 4 + Math.sin(worldTime * 0.08) * 4.5);
        ctx.moveTo(2, 4);
        ctx.lineTo(2 + Math.cos(worldTime * 0.02) * 3, 4 + Math.sin(worldTime * 0.02) * 3);
        ctx.stroke();
      } else if (skinId === "oceanEmperor") {
        // Giáp ngực vảy sóng bạc-lam
        ctx.fillStyle = "#e0f2fe";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-2 + i * 4, -1 + i * 3, 2.5, 0, Math.PI);
          ctx.stroke();
        }
      } else if (skinId === "pharaohRa") {
        // Biểu tượng Mắt Horus vàng sáng
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(1, 2, 4.5, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-3, 2);
        ctx.lineTo(5, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(1, 2, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "#fde047";
        ctx.fill();
      } else if (skinId === "astralMecha") {
        // Giáp ngực hình khiên đa giác đỏ-vàng (bỏ hình vuông rect)
        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(1, 0);
        ctx.lineTo(6, 2);
        ctx.lineTo(4, 8);
        ctx.lineTo(1, 10);
        ctx.lineTo(-2, 8);
        ctx.lineTo(-4, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lõi năng lượng trung tâm
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(1, 5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "sacredQilin") {
        // Vảy ngọc bích viền vàng kim
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-3 + i * 4, 1 + i * 2, 3, 0, Math.PI);
          ctx.stroke();
        }
      } else if (skinId === "celestialMaestro") {
        // Áo đuôi tôm xanh đêm điểm sao trắng
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-1, 0, 1.2, 0, Math.PI * 2);
        ctx.arc(3, 4, 1.0, 0, Math.PI * 2);
        ctx.arc(-4, 5, 1.0, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "genesisPrimordial") {
        // Đường cong Âm Dương rõ nét + viên Ngọc Khởi Nguyên ở ngực
        ctx.fillStyle = "#311042";
        ctx.beginPath();
        ctx.arc(0, 0, 14.5, Math.PI * 0.5, Math.PI * 1.5);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(2, -1);
        ctx.lineTo(6, 4);
        ctx.lineTo(2, 9);
        ctx.lineTo(-2, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // ================== 5. CÁNH CHÍNH ==================
      const wingY = Math.sin(worldTime * 0.55) * 3;
      ctx.fillStyle = skin.wing;
      if (skinId === "shadowDragon" || skinId === "abyssalOverlord") {
        ctx.beginPath();
        ctx.moveTo(-2, 2);
        ctx.lineTo(-19, -7 + wingY);
        ctx.lineTo(-14, 5 + wingY);
        ctx.lineTo(-21, 11 + wingY);
        ctx.lineTo(-3, 9);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "quantumGlitch") {
        // Cánh kỹ thuật số tách rời từng thanh năng lượng
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(-17, 1 + wingY, 13, 3);
        ctx.fillStyle = "#e879f9";
        ctx.fillRect(-20, 6 + wingY, 15, 3);
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(-15, 11 + wingY, 10, 2.5);
      } else if (skinId === "oceanEmperor") {
        // Cánh vây sóng thủy tinh 3 lớp màu xanh lam-trắng uốn lượn theo wingY
        const waveColors = ["#e0f2fe", "#38bdf8", "#0284c7"];
        for (let layer = 0; layer < 3; layer++) {
          ctx.fillStyle = waveColors[layer];
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-2, 2 + layer * 3);
          ctx.quadraticCurveTo(-14 + layer * 2, -6 + layer * 4 + wingY, -24 + layer * 3, -1 + layer * 5 + wingY);
          ctx.quadraticCurveTo(-16 + layer * 2, 7 + layer * 3 + wingY, -4, 8 + layer * 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "frostMonarch") {
        // 4 mảnh cánh pha lê nhọn xếp quạt sắc cạnh (xanh băng & trắng) tách nhẹ khi vỗ cánh
        const bladeAngles = [-0.4, -0.15, 0.12, 0.38];
        for (let b = 0; b < 4; b++) {
          ctx.save();
          ctx.translate(-4, 4 + wingY * 0.8);
          ctx.rotate(bladeAngles[b] + wingY * 0.04);
          ctx.fillStyle = b % 2 === 0 ? "#f0f9ff" : "#bae6fd";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-20 + b * 2, -3);
          ctx.lineTo(-24 + b * 2, 0);
          ctx.lineTo(-18 + b * 2, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (skinId === "cyberSamurai") {
        // Cánh giáp mảnh Samurai (3 lá giáp đen viền vàng-đỏ xếp tầng như cánh cơ khí)
        for (let t = 0; t < 3; t++) {
          ctx.fillStyle = "#18181b";
          ctx.strokeStyle = t === 1 ? "#ef4444" : "#fbbf24";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-2, 1 + t * 3);
          ctx.lineTo(-20 + t * 2, -4 + t * 4 + wingY);
          ctx.lineTo(-24 + t * 2, 1 + t * 4 + wingY);
          ctx.lineTo(-14 + t * 2, 6 + t * 3 + wingY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "pharaohRa") {
        // Đôi cánh chim ưng 5 lông vàng-lam xòe quạt sang trọng
        for (let f = 0; f < 5; f++) {
          ctx.fillStyle = f % 2 === 0 ? "#fde047" : "#1e3a8a";
          ctx.strokeStyle = "#b45309";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-2, 0 + f * 2.2);
          ctx.lineTo(-18 + f * 2, -6 + f * 4 + wingY);
          ctx.lineTo(-24 + f * 2, -2 + f * 4 + wingY);
          ctx.lineTo(-12 + f * 2, 6 + f * 2.5 + wingY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (skinId === "sylvanQueen") {
        // Đôi cánh bướm 2 tầng đối xứng bán trong suốt có viền vàng-hồng và đốm sáng
        const bFlap = Math.sin(worldTime * 0.45) * 4;
        ctx.save();
        ctx.fillStyle = "rgba(110, 231, 183, 0.75)";
        ctx.strokeStyle = "#f472b6";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-2, -2);
        ctx.bezierCurveTo(-14, -28 + bFlap, -36, -24 + bFlap, -32, -8 + bFlap);
        ctx.bezierCurveTo(-26, 0, -12, 0, -2, -2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Đốm sáng hình giọt nước trong cánh
        ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
        ctx.beginPath();
        ctx.ellipse(-20, -14 + bFlap, 5, 2.8, -0.4, 0, Math.PI * 2);
        ctx.fill();

        // Cánh dưới nhỏ
        ctx.fillStyle = "rgba(167, 243, 208, 0.70)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.bezierCurveTo(-16, 16 - bFlap, -28, 18 - bFlap, -24, 6 - bFlap);
        ctx.bezierCurveTo(-18, 0, -10, 0, -4, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
        ctx.beginPath();
        ctx.arc(-16, 8 - bFlap, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (skinId === "stormLeviathan") {
        // Cánh rồng màng bão tố (khung xương trắng-vàng, màng cánh xanh ngọc có đường sét)
        ctx.save();
        ctx.fillStyle = "#0d9488";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-2, 2);
        ctx.lineTo(-24, -10 + wingY);
        ctx.lineTo(-16, 2 + wingY);
        ctx.lineTo(-28, 4 + wingY);
        ctx.lineTo(-18, 12 + wingY);
        ctx.lineTo(-5, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-2, 2);
        ctx.lineTo(-24, -10 + wingY);
        ctx.stroke();

        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-2, 2);
        ctx.lineTo(-12, -2 + wingY);
        ctx.lineTo(-8, 3 + wingY);
        ctx.lineTo(-28, 4 + wingY);
        ctx.stroke();
        ctx.restore();
      } else if (skinId === "eclipseReaper") {
        // Cánh bóng tối xé rách 4 mũi nhọn đen tuyền viền xanh băng
        ctx.fillStyle = "#020617";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(-24, -8 + wingY);
        ctx.lineTo(-16, 0 + wingY);
        ctx.lineTo(-28, 4 + wingY);
        ctx.lineTo(-17, 8 + wingY);
        ctx.lineTo(-25, 14 + wingY);
        ctx.lineTo(-14, 13 + wingY);
        ctx.lineTo(-20, 19 + wingY);
        ctx.lineTo(-4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "astralMecha") {
        // 4 cánh phản lực chữ V trắng-xanh-vàng sắc nét phun luồng lửa plasma dài hơn khi vỗ cánh
        const boostFlame = 10 + Math.sin(worldTime * 0.4) * 4 + (flapPulse > 0 ? 14 : 0);
        const wingAngles = [-0.55, -0.22, 0.22, 0.55];
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(-4, 2 + wingY * 0.5);
          ctx.rotate(wingAngles[i]);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#1d4ed8";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.lineTo(-22, -6);
          ctx.lineTo(-17, 0);
          ctx.lineTo(-22, 6);
          ctx.lineTo(0, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.moveTo(-10, -2); ctx.lineTo(-16, -3); ctx.lineTo(-10, 0); ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.moveTo(-17, -2);
          ctx.lineTo(-17 - boostFlame, 0);
          ctx.lineTo(-17, 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (skinId === "sacredQilin") {
        // Cánh mây hoàng kim (hình mây xoắn ốc vàng-ngọc bích sắc nét)
        ctx.save();
        ctx.translate(-2, 2 + wingY);
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(-8, 0, 7, 0, Math.PI * 2);
        ctx.arc(-14, -3, 6, 0, Math.PI * 2);
        ctx.arc(-18, 4, 5, 0, Math.PI * 2);
        ctx.arc(-6, 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(-10, 1, 3.5, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
      } else if (skinId === "celestialMaestro") {
        // Cánh phím đàn & ánh sáng (3 tầng lông cánh xen kẽ trắng-đen-vàng kim lấp lánh)
        for (let tier = 0; tier < 3; tier++) {
          ctx.fillStyle = tier % 2 === 0 ? "#ffffff" : "#0f172a";
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-2, 1 + tier * 3);
          ctx.lineTo(-20 + tier * 2, -3 + tier * 4 + wingY);
          ctx.lineTo(-14 + tier * 2, 5 + tier * 3 + wingY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.ellipse(-10 + tier * 2, 0 + tier * 3 + wingY, 3, 1.5, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skinId === "chronosEternal") {
        // Cánh cơ khí hoàng kim 3 tầng lông kim loại
        for (let tier = 0; tier < 3; tier++) {
          ctx.fillStyle = tier === 1 ? "#38bdf8" : "#fbbf24";
          ctx.strokeStyle = "#78350f";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-1, 2 + tier * 2);
          ctx.lineTo(-20 + tier * 2, -1 + tier * 4 + wingY);
          ctx.lineTo(-14 + tier * 2, 6 + tier * 3 + wingY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.ellipse(-5, 5 + wingY, 10, 6, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = skinId === "cyberpunk" ? "#00f5d4" : "#694b35";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // ================== 6. MỎ CHIM ==================
      ctx.fillStyle = skin.beak;
      ctx.beginPath();
      ctx.moveTo(13, -2);
      ctx.lineTo(27, 3);
      ctx.lineTo(13, 7);
      ctx.closePath();
      ctx.fill();

      // ================== 7. MẮT & MŨ GIÁP ==================
      if (skinId === "cyberpunk" || skinId === "mechaTitan" || skinId === "quantumGlitch") {
        const visorColor =
          skinId === "mechaTitan" ? "#ef4444" :
          skinId === "quantumGlitch" ? "#e879f9" : "#00f5d4";
        ctx.fillStyle = visorColor;
        ctx.beginPath();
        ctx.roundRect(2, -11, 14, 7, 3);
        ctx.fill();

        if (skinId === "mechaTitan") {
          ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(16, -8);
          ctx.lineTo(44, -8 + Math.sin(worldTime * 0.25) * 12);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle =
          skinId === "magma" || skinId === "abyssalOverlord" ? "#ffbe0b" :
          skinId === "thunderGod" || skinId === "chronosEternal" ? "#38bdf8" :
          skinId === "shadowDragon" || skinId === "bloodMoon" ? "#f43f5e" : "#fff";
        ctx.beginPath();
        ctx.arc(8, -7, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle =
          skinId === "phantom" ? "#7df9ff" :
          skinId === "genesisPrimordial" ? "#a855f7" : "#20242b";
        ctx.beginPath();
        ctx.arc(10, -7, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (skinId === "abyssalOverlord") {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(1, -11, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (skinId === "cyberSamurai") {
          // Mặt nạ cằm Oni đen viền đỏ + Kính mắt Visor đỏ rực
          ctx.fillStyle = "#18181b";
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(4, -3);
          ctx.lineTo(12, -2);
          ctx.lineTo(10, 4);
          ctx.lineTo(3, 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.moveTo(5, -9);
          ctx.lineTo(14, -7);
          ctx.lineTo(13, -4);
          ctx.lineTo(5, -6);
          ctx.closePath();
          ctx.fill();
        } else if (skinId === "eclipseReaper") {
          // Đôi mắt lam lạnh hình lưỡi liềm sắc bén
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.moveTo(6, -6);
          ctx.quadraticCurveTo(10, -9, 13, -7);
          ctx.quadraticCurveTo(9, -6, 6, -6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(10, -7, 1, 0, Math.PI * 2);
          ctx.fill();
        } else if (skinId === "astralMecha") {
          // Khe mắt xanh ngọc góc cạnh có tia quét (không dùng rect)
          ctx.fillStyle = "#22d3ee";
          ctx.beginPath();
          ctx.moveTo(6, -9);
          ctx.lineTo(14, -8);
          ctx.lineTo(13, -5);
          ctx.lineTo(6, -6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(34, 211, 238, 0.7)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(14, -6.5);
          ctx.lineTo(26, -6.5);
          ctx.stroke();
        }
      }

      // ================== 8. PHỤ KIỆN ĐẦU SẮC NÉT ==================
      if (skinId === "royal" || skinId === "cosmicSovereign") {
        ctx.fillStyle = skinId === "cosmicSovereign" ? "#ffffff" : "#fff4a6";
        ctx.strokeStyle = skinId === "cosmicSovereign" ? "#ffd166" : "#b67510";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, -13);
        ctx.lineTo(-8, -25);
        ctx.lineTo(-1, -17);
        ctx.lineTo(4, -28);
        ctx.lineTo(8, -16);
        ctx.lineTo(14, -23);
        ctx.lineTo(12, -11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = skinId === "cosmicSovereign" ? "#00f5d4" : "#ff3b5c";
        ctx.beginPath();
        ctx.arc(3, -18, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "chronosEternal") {
        // Mũ trụ Thần Thời Gian có cánh nhỏ bên thái dương
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(1, -11, 12, Math.PI * 1.05, Math.PI * 1.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cánh mũ
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-2, -14);
        ctx.lineTo(-14, -24);
        ctx.lineTo(-9, -15);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "oceanEmperor") {
        // Vương miện đinh ba vàng 3 chóp cong sắc nét (dùng quadraticCurveTo, không dùng rect) đính viên ngọc xanh lam ở tâm
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1.2;
        // Đế vương miện cong cong ôm trán
        ctx.beginPath();
        ctx.moveTo(1, -12);
        ctx.quadraticCurveTo(8, -15, 15, -12);
        ctx.lineTo(14, -14);
        ctx.quadraticCurveTo(8, -17, 2, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 3 chóp đinh ba cong sắc nét
        // Chóp giữa cao nhất
        ctx.beginPath();
        ctx.moveTo(6, -14);
        ctx.quadraticCurveTo(7, -22, 8, -26);
        ctx.quadraticCurveTo(9, -22, 10, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Chóp trái cong ra ngoài
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.quadraticCurveTo(1, -19, -2, -22);
        ctx.quadraticCurveTo(3, -18, 5, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Chóp phải cong ra ngoài
        ctx.beginPath();
        ctx.moveTo(11, -14);
        ctx.quadraticCurveTo(13, -18, 18, -22);
        ctx.quadraticCurveTo(15, -19, 14, -13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Viên ngọc xanh lam ở tâm
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(8, -15, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "frostMonarch") {
        // Vương miện pha lê 5 chóp nhọn có viền #0284c7 và tâm kim cương sáng
        ctx.fillStyle = "#f0f9ff";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(1, -12);
        ctx.lineTo(2, -19);
        ctx.lineTo(5, -14);
        ctx.lineTo(8, -25);
        ctx.lineTo(11, -14);
        ctx.lineTo(14, -19);
        ctx.lineTo(15, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Tâm kim cương sáng ở chóp giữa
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(8, -18);
        ctx.lineTo(10, -15);
        ctx.lineTo(8, -12);
        ctx.lineTo(6, -15);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(8, -15, 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "cyberSamurai") {
        // Mũ giáp Kabuto đen-đỏ có tấm che gáy xếp tầng (Shikoro) ở sau gáy và sừng trăng khuyết vàng (Maedate) cân đối sắc nét
        for (let s = 0; s < 3; s++) {
          ctx.fillStyle = "#18181b";
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-6 + s * 2, -8 + s * 4);
          ctx.lineTo(-12 + s * 2, -4 + s * 4);
          ctx.lineTo(-10 + s * 2, 0 + s * 4);
          ctx.lineTo(-4 + s * 2, -4 + s * 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#09090b";
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(4, -10, 11, Math.PI * 1.0, Math.PI * 1.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(4, -11);
        ctx.quadraticCurveTo(-4, -22, -10, -20);
        ctx.quadraticCurveTo(0, -25, 6, -21);
        ctx.quadraticCurveTo(12, -25, 18, -20);
        ctx.quadraticCurveTo(12, -22, 4, -11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "pharaohRa") {
        // Mũ Nemes ôm chuẩn vòng đầu (sọc xen kẽ vàng #fde047 và xanh lam hoàng gia #1e3a8a) có biểu tượng rắn hổ mang vàng nhỏ trên trán
        ctx.save();
        for (let s = 0; s < 4; s++) {
          ctx.fillStyle = s % 2 === 0 ? "#fde047" : "#1e3a8a";
          ctx.beginPath();
          ctx.moveTo(6 - s * 4, -14);
          ctx.lineTo(-12 - s * 2, -6 + s * 3);
          ctx.lineTo(-10 - s * 2, -2 + s * 3);
          ctx.lineTo(4 - s * 4, -10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#1e3a8a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(6, -11, 9, Math.PI * 0.95, Math.PI * 1.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Biểu tượng Rắn hổ mang vàng nhỏ (Uraeus) trên trán
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(11, -15);
        ctx.quadraticCurveTo(14, -20, 11, -23);
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(11, -23, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (skinId === "sylvanQueen") {
        // Vòng hoa tinh linh gồm 3 bông hoa 4 cánh nhỏ (màu hồng/vàng/trắng + 2 lá xanh, không vẽ chấm tròn)
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.ellipse(0, -13, 4, 1.8, -0.4, 0, Math.PI * 2);
        ctx.ellipse(16, -13, 4, 1.8, 0.4, 0, Math.PI * 2);
        ctx.fill();

        const fColors = ["#f472b6", "#fde047", "#ffffff"];
        for (let f = 0; f < 3; f++) {
          const fx = 3 + f * 5;
          const fy = -15;
          ctx.fillStyle = fColors[f];
          for (let p = 0; p < 4; p++) {
            const pa = (p * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(pa) * 2.2, fy + Math.sin(pa) * 2.2, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "#ea580c";
          ctx.beginPath();
          ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skinId === "stormLeviathan") {
        // Cặp sừng rồng phân nhánh sắc cạnh (xanh ngọc-vàng) + chỏm vây lôi điện dọc gáy
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(4, -12);
        ctx.quadraticCurveTo(2, -22, -8, -22);
        ctx.moveTo(0, -18);
        ctx.lineTo(-6, -26);
        ctx.stroke();

        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(6, -12);
        ctx.quadraticCurveTo(8, -20, 0, -22);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        for (let v = 0; v < 3; v++) {
          ctx.beginPath();
          ctx.moveTo(-2 - v * 4, -11 + v * 3);
          ctx.lineTo(-5 - v * 4, -18 + v * 3);
          ctx.lineTo(0 - v * 4, -14 + v * 3);
          ctx.closePath();
          ctx.fill();
        }
      } else if (skinId === "eclipseReaper") {
        // Mũ trùm hắc ám sâu (#020617 viền #38bdf8) che nửa trên mặt tạo bóng tối
        ctx.fillStyle = "#020617";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.quadraticCurveTo(4, -18, 15, -12);
        ctx.quadraticCurveTo(10, -6, 4, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "astralMecha") {
        // Mũ giáp Gundam góc cạnh (trắng-xanh lam) có sừng V-Fin vàng sắc nét
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#1d4ed8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(8, -16);
        ctx.lineTo(14, -12);
        ctx.lineTo(12, -4);
        ctx.lineTo(0, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(5, -12);
        ctx.lineTo(-3, -26);
        ctx.lineTo(1, -22);
        ctx.lineTo(5, -15);
        ctx.lineTo(9, -22);
        ctx.lineTo(13, -26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "sacredQilin") {
        // Sừng Kỳ Lân pha lê uốn cong nhẹ có vòng ánh sáng quanh gốc sừng + bờm lửa ngũ sắc 4 lớp uốn lượn mềm mại dọc gáy
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(6, -12);
        ctx.quadraticCurveTo(12, -22, 18, -25);
        ctx.quadraticCurveTo(10, -20, 9, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(7, -13, 3.5, 1.5, 0.4, 0, Math.PI * 2);
        ctx.stroke();

        const maneColors = ["#fde047", "#38bdf8", "#f472b6", "#10b981"];
        for (let m = 0; m < 4; m++) {
          const mw = Math.sin(worldTime * 0.2 + m) * 3;
          ctx.fillStyle = maneColors[m];
          ctx.beginPath();
          ctx.moveTo(-1 - m * 3, -13 + m * 3);
          ctx.quadraticCurveTo(-8 - m * 3, -20 + m * 3 + mw, -16 - m * 3, -12 + m * 3 + mw);
          ctx.quadraticCurveTo(-8 - m * 3, -10 + m * 3, -1 - m * 3, -13 + m * 3);
          ctx.closePath();
          ctx.fill();
        }
      } else if (skinId === "celestialMaestro") {
        // Mũ chóp Nhạc Trưởng màu xanh đêm viền dải ruy-băng vàng có ngôi sao nhỏ ở vành mũ (xóa bỏ ký tự text 𝄞 trên đầu)
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(7, -13, 9, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.moveTo(1, -13);
        ctx.lineTo(2, -26);
        ctx.lineTo(12, -26);
        ctx.lineTo(13, -13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(1.5, -16);
        ctx.lineTo(12.5, -16);
        ctx.lineTo(12.7, -13.5);
        ctx.lineTo(1.3, -13.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(7, -14.8, 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "genesisPrimordial") {
        // Cặp sừng Rồng-Phượng đối xứng (Trắng vàng & Tím đen)
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.lineTo(10, -27);
        ctx.lineTo(7, -13);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.moveTo(-4, -13);
        ctx.lineTo(-13, -27);
        ctx.lineTo(0, -14);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "frost") {
        ctx.fillStyle = "#d9f4ff";
        ctx.strokeStyle = "#4da8da";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-7, -13);
        ctx.lineTo(-4, -23);
        ctx.lineTo(1, -15);
        ctx.lineTo(5, -24);
        ctx.lineTo(9, -13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (skinId === "rainbow") {
        ctx.strokeStyle = "#ffe66d";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(2, -21, 9, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (skinId === "archangelSeraph") {
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(2, -22, 11, 3.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (skinId === "emerald") {
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.ellipse(-1, -17, 6, 3, -0.5, 0, Math.PI * 2);
        ctx.ellipse(5, -17, 6, 3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (skinId === "shadowDragon" || skinId === "abyssalOverlord") {
        ctx.fillStyle = skinId === "abyssalOverlord" ? "#f97316" : "#e0aaff";
        ctx.beginPath();
        ctx.moveTo(-5, -13);
        ctx.lineTo(-14, -26);
        ctx.lineTo(-1, -15);
        ctx.moveTo(2, -13);
        ctx.lineTo(-4, -27);
        ctx.lineTo(6, -14);
        ctx.closePath();
        ctx.fill();
      } else if (skinId === "celestialDragon") {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-4, -13);
        ctx.lineTo(-12, -26);
        ctx.moveTo(-9, -21);
        ctx.lineTo(-4, -24);
        ctx.stroke();
      } else if (skinId === "bloodMoon") {
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(2, -23, 6.5, 0.2 * Math.PI, 1.8 * Math.PI);
        ctx.arc(5, -23, 5.2, 1.7 * Math.PI, 0.3 * Math.PI, true);
        ctx.fill();
      }

      // 4 hành tinh quay vòng rộng quanh Chúa Tể Vũ Trụ (không che mặt)
      if (skinId === "cosmicSovereign") {
        const gemColors = ["#ff4d6d", "#00f5d4", "#ffe66d", "#c084fc"];
        for (let i = 0; i < 4; i++) {
          const a = worldTime * 0.085 + (i * Math.PI * 2) / 4;
          const gx = Math.cos(a) * 30;
          const gy = Math.sin(a) * 11;
          ctx.fillStyle = gemColors[i];
          ctx.beginPath();
          ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    function drawSkinBackMotif(skinId = equippedSkin, bScale = 1) {
      if (!skins[skinId]?.dualForm) return;
      ctx.save();
      ctx.translate(bird.x - 4, bird.y);
      ctx.scale(bScale, bScale);
      const ink = "#09090b";

      if (skinId === "cyberPrime") {
        const isNem = skinForms.cyberPrime === "nemesis";
        const c1 = isNem ? "#a855f7" : "#38bdf8";
        const c2 = isNem ? "#ef4444" : "#f59e0b";
        ctx.rotate(worldTime * (isNem ? -0.04 : 0.035));
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const r = isNem && i % 2 === 1 ? 20 : 27;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        // Chevrons kỹ thuật hai bên
        ctx.strokeStyle = c2;
        ctx.lineWidth = 1.8;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 22, -8);
          ctx.lineTo(side * 29, 0);
          ctx.lineTo(side * 22, 8);
          ctx.stroke();
        }
      } else if (skinId === "kitsuneSpirit") {
        const isCrim = skinForms.kitsuneSpirit === "crimson";
        const c1 = isCrim ? "#ef4444" : "#38bdf8";
        const c2 = isCrim ? "#7f1d1d" : "#fef08a";
        ctx.rotate(worldTime * (isCrim ? -0.045 : 0.04));
        if (isCrim) {
          // Vành Trăng Khuyết Huyết Nguyệt mực đen-đỏ
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(0, 0, 27, -1.1, 1.1);
          ctx.quadraticCurveTo(8, 0, 12, -23);
          ctx.fill();
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 25, -1.05, 1.05);
          ctx.stroke();
        } else {
          // 4 Lá Bùa Ofuda lam-vàng xoay quanh
          for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 2);
            ctx.fillStyle = c2;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.4;
            ctx.fillRect(21, -4, 7, 8);
            ctx.strokeRect(21, -4, 7, 8);
            ctx.fillStyle = c1;
            ctx.fillRect(23, -2, 3, 4);
            ctx.restore();
          }
        }
      } else if (skinId === "celestialFallen") {
        const isDemon = skinForms.celestialFallen === "demon";
        const c1 = isDemon ? "#dc2626" : "#fde047";
        const c2 = isDemon ? "#f97316" : "#38bdf8";
        ctx.rotate(worldTime * (isDemon ? -0.04 : 0.03));
        const pts = isDemon ? 6 : 8;
        for (let i = 0; i < pts; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / pts);
          const len = i % 2 === 0 ? 30 : 23;
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.moveTo(15, -2.6);
          ctx.lineTo(len + 2, 0);
          ctx.lineTo(15, 2.6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = i % 2 === 0 ? c1 : c2;
          ctx.beginPath();
          ctx.moveTo(16, -1.4);
          ctx.lineTo(len, 0);
          ctx.lineTo(16, 1.4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (skinId === "twinDragon") {
        const isObs = skinForms.twinDragon === "obsidian";
        const c1 = isObs ? "#a855f7" : "#10b981";
        const c2 = isObs ? "#f43f5e" : "#fde047";
        ctx.rotate(worldTime * (isObs ? -0.05 : 0.045));
        ctx.lineCap = "round";
        for (const [sa, col] of [[0, c1], [Math.PI, c2]]) {
          ctx.strokeStyle = ink;
          ctx.lineWidth = 5.4;
          ctx.beginPath();
          ctx.arc(0, 0, 26, sa, sa + Math.PI * 0.72);
          ctx.stroke();
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
      } else if (skinId === "shinobiShogun") {
        const isOni = skinForms.shinobiShogun === "oni";
        const c1 = isOni ? "#ef4444" : "#38bdf8";
        const c2 = isOni ? "#fbbf24" : "#cbd5e1";
        ctx.rotate(worldTime * (isOni ? 0.03 : 0.07));
        if (isOni) {
          // Vòng cọ mực Nhật Bản Ensō hở nét (không phải vòng trắng kín)
          ctx.lineCap = "round";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          ctx.arc(0, 0, 27, 0.35, Math.PI * 1.82);
          ctx.stroke();
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2.8;
          ctx.stroke();
          ctx.strokeStyle = c2;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0.5, Math.PI * 1.3);
          ctx.stroke();
        } else {
          // 3 vệt gió phi tiêu xoay xanh-bạc
          ctx.lineCap = "round";
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 3);
            ctx.strokeStyle = ink;
            ctx.lineWidth = 4.4;
            ctx.beginPath();
            ctx.arc(0, 0, 25, 0, 1.15);
            ctx.stroke();
            ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (skinId === "anubisHorus") {
        const isAnubis = skinForms.anubisHorus === "anubis";
        const c1 = isAnubis ? "#8b5cf6" : "#fbbf24";
        const c2 = isAnubis ? "#2dd4bf" : "#1d4ed8";
        ctx.rotate(worldTime * (isAnubis ? -0.035 : 0.035));
        // Tam giác Kim Tự Tháp cổ tự Ai Cập viền mực + màu thần thoại
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + (isAnubis ? Math.PI : 0);
          if (i === 0) ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
          else ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.strokeStyle = c2;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBird() {
      if (selectedMode === "diveBounce" && (state === "ready" || state === "playing") && (divePhase === "aiming" || divePhase === "charging")) {
        return;
      }
      drawBirdRibbonTrail();
      drawAfterimages();
      drawSkinBackMotif(equippedSkin, getEffectiveBirdRadius() / bird.radius);

      const mapMech = window.RogueCore.isMapMechanicActive(selectedMode);

      if (state === "playing" && ((mapMech && heavenShield) || (selectedMode === "tapGlide" && tunnelShield))) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 245, 157, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && bossShield) {
        ctx.save();
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.radius + 10 + Math.sin(worldTime * 0.1) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && selectedMode === "bossRaid" && overdriveTimer > 0) {
        ctx.save();
        ctx.translate(bird.x, bird.y);
        ctx.rotate(worldTime * 0.15);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, bird.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, bird.radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && mapMech && selectedMap === "clockworkRealm" && rewindCharges > 0) {
        const clkX = bird.x - 16;
        const clkY = bird.y - 18 + Math.sin(worldTime * 0.1) * 3;
        ctx.save();
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(clkX, clkY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Hands
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX, clkY - 4);
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + 3, clkY);
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && mapMech && selectedMap === "spaceStation" && hyperTimer > 0) {
        ctx.save();
        ctx.translate(bird.x, bird.y);

        // Vòng trường năng lượng lượng tử bao quanh chim
        ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, bird.radius + 12, 0, Math.PI * 2);
        ctx.stroke();

        // Mũi năng lượng Cyan (energy nose-cone) 2 lớp phát quang không dùng shadowBlur
        ctx.save();
        ctx.rotate(bird.rotation);
        const pulse = Math.sin(worldTime * 0.35) * 2;
        ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(10 + pulse, 0, bird.radius + 8, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();

        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(10 + pulse, 0, bird.radius + 8, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();

        // Lớp nón phụ phía trước
        ctx.strokeStyle = "#a5f3fc";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(16 + pulse, 0, bird.radius + 4, -Math.PI * 0.3, Math.PI * 0.3);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }

      const hasBonusMagnet =
        bonusPhase === "active" &&
        (activeBonusType === "magnet" || activeBonusType === "jackpot");

      if (state === "playing" && ((mapMech && magnetTimer > 0) || hasBonusMagnet)) {
        ctx.save();
        ctx.strokeStyle =
          activeBonusType === "jackpot" && bonusPhase === "active"
            ? "rgba(255, 230, 109, 0.85)"
            : "rgba(56, 189, 248, 0.8)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(
          bird.x,
          bird.y,
          bird.radius + 16 + Math.sin(worldTime * 0.3) * 4,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && selectedMode === "tapGlide" && isHoldingInput && holdDuration >= GLIDE_HOLD_FRAMES) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        const tOffset = (worldTime * 4) % 12;
        ctx.beginPath();
        ctx.moveTo(bird.x - 18 - tOffset, bird.y - 10);
        ctx.lineTo(bird.x - 4 - tOffset, bird.y - 10);
        ctx.moveTo(bird.x - 22 - tOffset, bird.y + 8);
        ctx.lineTo(bird.x - 6 - tOffset, bird.y + 8);
        ctx.stroke();
        ctx.restore();
      }

      if (state === "playing" && selectedMode === "diveBounce") {
        if (diveSlamActive) {
          drawGlowSprite("#38bdf8", bird.x, bird.y, bird.radius + 18, 0.42);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(bird.x - 8, bird.y - 30);
          ctx.lineTo(bird.x - 4, bird.y - 8);
          ctx.moveTo(bird.x + 8, bird.y - 30);
          ctx.lineTo(bird.x + 4, bird.y - 8);
          ctx.stroke();
          ctx.restore();
        }
        if (diveRocketTimer > 0) {
          drawDiveRocketRig(bird.x - 14, bird.y + 4, bird.rotation * 0.35, 0.92, true, false);
          // Vòng nón nén gió phía mũi tên lửa
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(bird.x + 12, bird.y, bird.radius + 9, -Math.PI * 0.38, Math.PI * 0.38);
          ctx.stroke();
          ctx.restore();
        } else if (diveVx >= 14.5) {
          drawGlowSprite("#38bdf8", bird.x - 10, bird.y, bird.radius + 16, 0.34);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(bird.x + 2, bird.y, bird.radius + 10, -Math.PI * 0.42, Math.PI * 0.42);
          ctx.stroke();
          ctx.restore();
        }
      }

      const isShrunk = (state === "playing" && mapMech && shrinkTimer > 0);
      const bScale = getEffectiveBirdRadius() / bird.radius;
      if (isShrunk) {
        ctx.save();
        ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, 11 + 6 + Math.sin(worldTime * 0.2) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (state === "playing" && selectedMode === "roguelike" && rogueHasShield) {
        const shieldR = bird.radius * bScale + 10 + Math.sin(worldTime * 0.1) * 1.5;
        drawGlowSprite("#38bdf8", bird.x - 2, bird.y, shieldR + 10, 0.24);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        const rotA = worldTime * 0.04;
        // Hai cung năng lượng xoay ngược chiều, chừa khe trước mũi để giữ tầm nhìn rõ
        ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, shieldR, 0.35 + rotA, Math.PI * 1.65 + rotA);
        ctx.stroke();

        ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, shieldR - 3, Math.PI * 0.4 - rotA, Math.PI * 1.6 - rotA);
        ctx.stroke();
        ctx.restore();
      }
      if (state === "playing" && selectedMode === "roguelike" && roguePhaseTimer > 0) {
        drawGlowSprite("#a855f7", bird.x - 6, bird.y, bird.radius * bScale + 14, 0.28);
        for (let g = 3; g >= 1; g--) {
          ctx.save();
          ctx.globalAlpha = 0.16 - g * 0.035;
          drawBirdAt(bird.x - g * 10, bird.y, bScale * 0.94, bird.rotation, equippedSkin);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = 0.48;
      }
      if (state === "playing" && selectedMode === "diveBounce" && divePhase === "flying" && diveLaunchAnimTimer > 0) {
        const t = Math.max(0, Math.min(1, diveLaunchAnimTimer / 28));
        const velAng = Math.atan2(bird.velocity, Math.max(4, diveVx));
        ctx.save();
        ctx.translate(bird.x, bird.y);
        ctx.rotate(velAng);
        ctx.scale(1 + t * 0.34, 1 - t * 0.22);
        ctx.rotate(-velAng);
        drawBirdAt(0, 0, bScale, bird.rotation + t * Math.PI * 3.5, equippedSkin);
        ctx.restore();
      } else {
        drawBirdAt(bird.x, bird.y, bScale, bird.rotation, equippedSkin);
      }
      if (state === "playing" && selectedMode === "roguelike" && roguePhaseTimer > 0) {
        ctx.restore();

        // Chỉ báo Xuyên Không gọn trên đầu chim
        const isExpiring = roguePhaseTimer < 36;
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 10.5px Arial";
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#0f172a";
        const textY = bird.y - bird.radius - 20;
        const textStr = "👻 " + (roguePhaseTimer / 60).toFixed(1) + "s";
        ctx.strokeText(textStr, bird.x, textY);
        ctx.fillStyle = isExpiring ? "#fb7185" : "#e9d5ff";
        ctx.fillText(textStr, bird.x, textY);

        const barW = 36;
        const barH = 4;
        const barX = bird.x - barW / 2;
        const barY = bird.y - bird.radius - 12;
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        roundedRect(barX, barY, barW, barH, 2);
        ctx.fill();

        const fillW = Math.max(0, Math.min(barW, barW * (roguePhaseTimer / Math.max(1, roguePhaseMaxTimer))));
        if (fillW > 0) {
          ctx.fillStyle = isExpiring
            ? (Math.floor(worldTime * 0.5) % 2 === 0 ? "#f43f5e" : "#ffffff")
            : "#c084fc";
          roundedRect(barX, barY, fillW, barH, 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Luân Đao Hộ Thể năng lượng + vệt quỹ đạo sáng (không che tầm nhìn)
      if (state === "playing" && selectedMode === "roguelike" && getRogueLv("sawbladeOrbit") > 0) {
        const bladeCount = getRogueLv("sawbladeOrbit") >= 2 ? 2 : 1;
        const orbitRadius = getRogueLv("mythicBladeStorm") > 0 ? 51 : 34;
        for (let b = 0; b < bladeCount; b++) {
          const angle = worldTime * 0.1 + b * Math.PI;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.lineCap = "round";
          for (let seg = 0; seg < 6; seg++) {
            const a1 = angle - (seg + 1) * 0.14;
            const a2 = angle - seg * 0.14;
            const fade = (1 - seg / 6) * 0.36;
            ctx.strokeStyle = "rgba(56, 189, 248, " + fade.toFixed(3) + ")";
            ctx.lineWidth = (1 - seg / 6) * 4.5 + 1;
            ctx.beginPath();
            ctx.arc(bird.x, bird.y, orbitRadius, a1, a2);
            ctx.stroke();
          }
          ctx.restore();

          const bx = bird.x + Math.cos(angle) * orbitRadius;
          const by = bird.y + Math.sin(angle) * orbitRadius;
          drawEnergyShuriken(bx, by, 9, worldTime * 0.25, "#38bdf8");
        }
      }

      // Dải vệt số hóa Cyan - Magenta kéo sau lưng chim khi Data Warp
      if (mapMech && selectedMap === "cyberCity" && cyberWarpPipesLeft > 0) {
        ctx.save();
        const streakW = 65;
        const sGrad = ctx.createLinearGradient(bird.x - streakW, bird.y, bird.x, bird.y);
        sGrad.addColorStop(0, "rgba(6, 182, 212, 0)");
        sGrad.addColorStop(0.5, "rgba(6, 182, 212, 0.45)");
        sGrad.addColorStop(1, "rgba(236, 72, 153, 0.85)");
        ctx.fillStyle = sGrad;
        ctx.fillRect(bird.x - streakW, bird.y - 9, streakW, 18);

        // Các vạch pixel số hóa chạy lướt
        for (let i = 0; i < 4; i++) {
          const px = bird.x - 10 - ((worldTime * 8 + i * 16) % streakW);
          const py = bird.y - 7 + (i * 4);
          ctx.fillStyle = i % 2 === 0 ? "#06b6d4" : "#ec4899";
          ctx.fillRect(px, py, 6, 2.5);
        }
        ctx.restore();
      }

      // Hào quang Cơn Lốc Hoàng Kim (mythicGoldstorm) — vệt tốc độ kéo về sau, mở rộng tầm nhìn phía trước
      if (state === "playing" && selectedMode === "roguelike" && rogueGoldRushTimer > 0) {
        drawGlowSprite("#fde047", bird.x - 8, bird.y, bird.radius * bScale + 18, 0.34);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (let r = -1; r <= 1; r++) {
          const ry = bird.y + r * 8 + Math.sin(worldTime * 0.3 + r) * 2.5;
          const rLen = 44 - Math.abs(r) * 10;
          const rGrad = ctx.createLinearGradient(bird.x - rLen, ry, bird.x - 4, ry);
          rGrad.addColorStop(0, "rgba(253, 224, 71, 0)");
          rGrad.addColorStop(1, r === 0 ? "rgba(255, 255, 255, 0.65)" : "rgba(253, 224, 71, 0.48)");
          ctx.strokeStyle = rGrad;
          ctx.lineWidth = r === 0 ? 3.2 : 2.0;
          ctx.beginPath();
          ctx.moveTo(bird.x - rLen, ry);
          ctx.lineTo(bird.x - 4, ry);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(253, 224, 71, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bird.x + 2, bird.y, bird.radius * bScale + 10, -0.7, 0.7);
        ctx.stroke();
        ctx.restore();
      }

      // (Đã thay vòng trắng đại trà bằng drawSkinBackMotif theo từng skin)

      // Phân Thân Vệ Sĩ & Quân Đoàn Ảnh Ảo (mirrorClone / mythicShadowLegion)
      if (state === "playing" && selectedMode === "roguelike") {
        if (getRogueLv("mythicShadowLegion") > 0) {
          if (rogueCloneAlive) {
            drawGlowSprite("#38bdf8", bird.x - 14, rogueCloneY, 18, 0.2);
            ctx.save();
            ctx.globalAlpha = 0.38;
            drawBirdAt(bird.x - 14, rogueCloneY, bScale * 0.85, bird.rotation, equippedSkin);
            ctx.restore();
          }
          if (rogueClone2Alive) {
            drawGlowSprite("#a855f7", bird.x - 14, rogueClone2Y, 18, 0.2);
            ctx.save();
            ctx.globalAlpha = 0.38;
            drawBirdAt(bird.x - 14, rogueClone2Y, bScale * 0.85, bird.rotation, equippedSkin);
            ctx.restore();
          }
        } else if (getRogueLv("mirrorClone") > 0 && rogueCloneAlive) {
          drawGlowSprite("#38bdf8", bird.x - 14, rogueCloneY, 18, 0.2);
          ctx.save();
          ctx.globalAlpha = 0.38;
          drawBirdAt(bird.x - 14, rogueCloneY, bScale * 0.85, bird.rotation, equippedSkin);
          ctx.restore();
        }
      }
    }

    function drawCoin(coin) {
      const L = getMapLighting(selectedMap);
      const spin = Math.abs(Math.cos(worldTime * 0.08 + coin.phase)) * 0.45 + 0.55;
      const sp = (coin.spawnProgress !== undefined) ? coin.spawnProgress : 1;

      ctx.save();
      if (sp < 1) {
        ctx.globalAlpha *= Math.max(0, Math.min(1, sp));
        ctx.translate(coin.x, coin.y);
        ctx.scale(spin * Math.max(0.01, sp), Math.max(0.01, sp));
      } else {
        ctx.translate(coin.x, coin.y);
        ctx.scale(spin, 1);
      }

      drawGlowSprite(
        coin.isJackpot ? "#fde047" : coin.isFire ? "#fb923c" : "#facc15",
        0, 0, coin.radius * 1.9, coin.isJackpot ? 0.42 : 0.30
      );

      const gradient = ctx.createRadialGradient(-4, -5, 2, 0, 0, 17);
      if (coin.isJackpot) {
        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.45, "#ffe66d");
        gradient.addColorStop(1, "#f59e0b");
      } else if (coin.isFire) {
        gradient.addColorStop(0, "#fff3b0");
        gradient.addColorStop(0.5, "#ff7b00");
        gradient.addColorStop(1, "#c1121f");
      } else {
        gradient.addColorStop(0, "#fff9ad");
        gradient.addColorStop(0.55, "#ffd43b");
        gradient.addColorStop(1, "#df8d12");
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
      ctx.fill();

      // Viền hòa màu khí quyển mềm + điểm sáng trăng khuyết
      ctx.strokeStyle = L.shadowInk;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.strokeStyle =
        coin.isJackpot ? "#fffbeb" :
        coin.isFire ? "#ffccd5" : L.rimLight;
      ctx.lineWidth = coin.isJackpot ? 2.2 : 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, coin.radius - 2.2), -Math.PI * 0.9, Math.PI * 0.1);
      ctx.stroke();

      ctx.fillStyle =
        coin.isJackpot ? "#92400e" :
        coin.isFire ? "#ffffff" : "#9b5d08";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(coin.isJackpot ? "x3" : coin.isFire ? "x2" : "★", 0, 1);

      ctx.restore();
    }

    function drawParticles() {
      for (const particle of particles) {
        const alpha = Math.max(0, particle.life / particle.maxLife);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = 2;

        if (particle.kind === "phoenixWingBurst") {
          // Đôi cánh Phượng Hoàng 2 lớp có tô màu chuyển sắc bán trong suốt, xòe rộng về phía sau
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size, particle.size);

          const mainC = particle.color || "#f97316";
          const subC = particle.subColor || "#fde047";
          const baseAlpha = alpha * 0.7;

          // Lớp 1: Cánh ngoài lớn dang rộng về phía sau (x < 0)
          const gradOuter = ctx.createLinearGradient(0, 0, -58, 0);
          gradOuter.addColorStop(0, mainC);
          gradOuter.addColorStop(0.55, subC);
          gradOuter.addColorStop(1, mainC);

          ctx.globalAlpha = baseAlpha;
          ctx.fillStyle = gradOuter;
          ctx.strokeStyle = mainC;
          ctx.lineWidth = 2.0;

          // Cánh trên lớn
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.quadraticCurveTo(-22, -38, -58, -22);
          ctx.quadraticCurveTo(-32, -4, 0, -2);
          ctx.fill();
          ctx.stroke();

          // Cánh dưới lớn
          ctx.beginPath();
          ctx.moveTo(0, 2);
          ctx.quadraticCurveTo(-22, 38, -58, 22);
          ctx.quadraticCurveTo(-32, 4, 0, 2);
          ctx.fill();
          ctx.stroke();

          // Lớp 2: Lớp lông cánh bên trong nhỏ hơn, sáng hơn, tạo hiệu ứng chiều sâu nổi khối
          const gradInner = ctx.createLinearGradient(0, 0, -42, 0);
          gradInner.addColorStop(0, "#ffffff");
          gradInner.addColorStop(0.5, subC);
          gradInner.addColorStop(1, mainC);

          ctx.globalAlpha = baseAlpha * 0.85;
          ctx.fillStyle = gradInner;
          ctx.strokeStyle = subC;
          ctx.lineWidth = 1.4;

          // Cánh trong trên
          ctx.beginPath();
          ctx.moveTo(-2, -2);
          ctx.quadraticCurveTo(-16, -26, -42, -14);
          ctx.quadraticCurveTo(-22, -2, -2, -2);
          ctx.fill();
          ctx.stroke();

          // Cánh trong dưới
          ctx.beginPath();
          ctx.moveTo(-2, 2);
          ctx.quadraticCurveTo(-16, 26, -42, 14);
          ctx.quadraticCurveTo(-22, 2, -2, 2);
          ctx.fill();
          ctx.stroke();
        } else if (particle.kind === "webBurst") {
          // Bùng nổ mạng tơ nhện bạc tỏa về phía sau
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size, particle.size);
          ctx.globalAlpha = alpha * 0.85;
          ctx.strokeStyle = particle.color || "#ffffff";
          ctx.lineWidth = 1.6;

          const angles = [Math.PI - 0.7, Math.PI - 0.35, Math.PI, Math.PI + 0.35, Math.PI + 0.7];
          for (const a of angles) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(0, 0, 18, Math.PI - 0.7, Math.PI + 0.7);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 32, Math.PI - 0.7, Math.PI + 0.7);
          ctx.stroke();
        } else if (particle.kind === "symbioteLash") {
          // Roi xúc tu cộng sinh đen/tím quất mạnh về phía sau
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size, particle.size);
          ctx.globalAlpha = alpha * 0.88;
          ctx.lineCap = "round";

          for (let l = 0; l < 3; l++) {
            const lOff = (l - 1) * 8;
            const wSpd = Math.sin(particle.life * 0.4 + l) * 10;
            ctx.strokeStyle = particle.color || "#7e22ce";
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(0, lOff);
            ctx.quadraticCurveTo(-20, lOff + wSpd, -45, lOff - wSpd * 0.8);
            ctx.stroke();

            ctx.strokeStyle = particle.subColor || "#0f172a";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, lOff);
            ctx.quadraticCurveTo(-20, lOff + wSpd, -45, lOff - wSpd * 0.8);
            ctx.stroke();
          }
        } else if (particle.kind === "bladeCross") {
          // Vệt chém chữ X thánh kiếm hoàng kim phóng tới trước
          ctx.translate(particle.x, particle.y);
          ctx.globalAlpha = alpha * 0.92;
          const bSz = particle.size || 20;

          ctx.lineWidth = 3.6;
          ctx.strokeStyle = particle.color || "#eab308";
          ctx.beginPath();
          ctx.moveTo(-bSz * 0.8, -bSz); ctx.lineTo(bSz * 0.8, bSz);
          ctx.moveTo(-bSz * 0.8, bSz);  ctx.lineTo(bSz * 0.8, -bSz);
          ctx.stroke();

          ctx.lineWidth = 1.5;
          ctx.strokeStyle = particle.subColor || "#ffffff";
          ctx.beginPath();
          ctx.moveTo(-bSz * 0.75, -bSz * 0.95); ctx.lineTo(bSz * 0.75, bSz * 0.95);
          ctx.moveTo(-bSz * 0.75, bSz * 0.95);  ctx.lineTo(bSz * 0.75, -bSz * 0.95);
          ctx.stroke();
        } else if (particle.kind === "cyberMatrixGrid" || particle.kind === "cyberDarkRift") {
          const isDark = particle.kind === "cyberDarkRift";
          const c1 = particle.color || (isDark ? "#a855f7" : "#38bdf8");
          const c2 = particle.subColor || (isDark ? "#ef4444" : "#f59e0b");
          const sc = particle.size || 1;
          ctx.translate(particle.x, particle.y);
          ctx.scale(sc, sc);
          ctx.rotate((particle.rot || 0) * (isDark ? -1.1 : 0.8));
          drawGlowSprite(c1, 0, 0, 38, alpha * 0.45);
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 4.6;
          ctx.beginPath();
          for (let h = 0; h < 6; h++) {
            const a = (h * Math.PI) / 3;
            const rad = isDark && h % 2 === 1 ? 18 : 30;
            if (h === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.strokeStyle = c2;
          ctx.lineWidth = 1.6;
          for (let s = 0; s < 4; s++) {
            const a = (s * Math.PI) / 2 + 0.35;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
            ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
            ctx.stroke();
          }
        } else if (particle.kind === "kitsunePetalSeal" || particle.kind === "crimsonMoonSlash") {
          const isCrim = particle.kind === "crimsonMoonSlash";
          const c1 = particle.color || (isCrim ? "#ef4444" : "#38bdf8");
          const c2 = particle.subColor || (isCrim ? "#f97316" : "#fef08a");
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size || 1, particle.size || 1);
          ctx.rotate((particle.rot || 0) * (isCrim ? -1 : 1));
          drawGlowSprite(c1, 0, 0, 36, alpha * 0.46);
          if (isCrim) {
            ctx.fillStyle = "#09090b";
            ctx.beginPath();
            ctx.moveTo(22, -26);
            ctx.quadraticCurveTo(-24, 0, 22, 26);
            ctx.quadraticCurveTo(-6, 0, 22, -26);
            ctx.fill();
            ctx.fillStyle = c1;
            ctx.beginPath();
            ctx.moveTo(19, -23);
            ctx.quadraticCurveTo(-18, 0, 19, 23);
            ctx.quadraticCurveTo(-4, 0, 19, -23);
            ctx.fill();
          } else {
            for (let t = 0; t < 4; t++) {
              ctx.save();
              ctx.rotate((t * Math.PI) / 2);
              ctx.fillStyle = "#fefce8";
              ctx.strokeStyle = "#0c4a6e";
              ctx.lineWidth = 1.4;
              ctx.fillRect(14, -5, 11, 10);
              ctx.strokeRect(14, -5, 11, 10);
              ctx.fillStyle = c1;
              ctx.fillRect(17, -2.5, 5, 5);
              ctx.restore();
            }
          }
        } else if (particle.kind === "seraphHaloBurst" || particle.kind === "infernoCrackBurst") {
          const isInf = particle.kind === "infernoCrackBurst";
          const c1 = particle.color || (isInf ? "#dc2626" : "#fde047");
          const c2 = particle.subColor || "#ffffff";
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size || 1, particle.size || 1);
          drawGlowSprite(c1, 0, 0, 38, alpha * 0.48);
          for (let i = 0; i < (isInf ? 3 : 4); i++) {
            const ang = isInf ? -0.45 + i * 0.45 : (i * Math.PI) / 2;
            ctx.save();
            ctx.rotate(ang);
            ctx.fillStyle = "#09090b";
            ctx.beginPath();
            ctx.moveTo(-28, 0);
            ctx.quadraticCurveTo(0, -6.5, 28, 0);
            ctx.quadraticCurveTo(0, 6.5, -28, 0);
            ctx.fill();
            ctx.fillStyle = i % 2 === 0 ? c1 : c2;
            ctx.beginPath();
            ctx.moveTo(-24, 0);
            ctx.quadraticCurveTo(0, -4, 24, 0);
            ctx.quadraticCurveTo(0, 4, -24, 0);
            ctx.fill();
            ctx.restore();
          }
        } else if (particle.kind === "taijiWaveBurst" || particle.kind === "voidFangTear") {
          const isVoid = particle.kind === "voidFangTear";
          const c1 = particle.color || (isVoid ? "#a855f7" : "#10b981");
          const c2 = particle.subColor || (isVoid ? "#f43f5e" : "#fde047");
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size || 1, particle.size || 1);
          ctx.rotate(particle.rot || 0);
          drawGlowSprite(c1, 0, 0, 36, alpha * 0.46);
          ctx.lineCap = "round";
          for (const [startA, col] of [[0, c1], [Math.PI, c2]]) {
            ctx.strokeStyle = "#09090b";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(0, 0, 23, startA, startA + Math.PI * 0.78);
            ctx.stroke();
            ctx.strokeStyle = col;
            ctx.lineWidth = 3.2;
            ctx.stroke();
          }
        } else if (particle.kind === "shinobiWindVortex" || particle.kind === "shogunInkCleave") {
          const isInk = particle.kind === "shogunInkCleave";
          const c1 = particle.color || (isInk ? "#ef4444" : "#38bdf8");
          const c2 = particle.subColor || (isInk ? "#fbbf24" : "#e2e8f0");
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size || 1, particle.size || 1);
          ctx.rotate((particle.rot || 0) * (isInk ? 0.5 : 1.4));
          drawGlowSprite(c1, 0, 0, 36, alpha * 0.46);
          if (isInk) {
            ctx.fillStyle = "#09090b";
            ctx.beginPath();
            ctx.moveTo(-26, -18);
            ctx.quadraticCurveTo(6, -6, 30, 22);
            ctx.quadraticCurveTo(0, 8, -26, -18);
            ctx.fill();
            ctx.strokeStyle = c1;
            ctx.lineWidth = 3.4;
            ctx.beginPath();
            ctx.moveTo(-22, -15);
            ctx.quadraticCurveTo(5, -4, 26, 19);
            ctx.stroke();
            ctx.strokeStyle = c2;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          } else {
            for (let w = 0; w < 3; w++) {
              ctx.save();
              ctx.rotate((w * Math.PI * 2) / 3);
              ctx.strokeStyle = "#09090b";
              ctx.lineWidth = 4.2;
              ctx.beginPath();
              ctx.arc(0, 0, 22, 0, 1.3);
              ctx.stroke();
              ctx.strokeStyle = w % 2 === 0 ? c1 : c2;
              ctx.lineWidth = 2.0;
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (particle.kind === "horusSunGlyph" || particle.kind === "anubisSoulVortex") {
          const isAn = particle.kind === "anubisSoulVortex";
          const c1 = particle.color || (isAn ? "#8b5cf6" : "#fbbf24");
          const c2 = particle.subColor || (isAn ? "#2dd4bf" : "#ffffff");
          ctx.translate(particle.x, particle.y);
          ctx.scale(particle.size || 1, particle.size || 1);
          ctx.rotate((particle.rot || 0) * 0.7);
          drawGlowSprite(c1, 0, 0, 36, alpha * 0.46);
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(0, -24);
          ctx.lineTo(22, 16);
          ctx.lineTo(-22, 16);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = c1;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.fillStyle = c2;
          ctx.beginPath();
          ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle.kind === "inkCloud" || particle.kind === "smoke") {
          drawSmokeSprite(particle.color || "#334155", particle.x, particle.y, Math.max(8, particle.size || 16), alpha * 0.72);
        } else if (particle.kind === "ember") {
          const vx = particle.vx || -2;
          const vy = particle.vy || 0;
          const ang = Math.atan2(vy, vx);
          const sz = Math.max(2.5, particle.size || 3.5);
          const stretch = Math.min(2.8, 1.35 + Math.hypot(vx, vy) * 0.25);
          ctx.translate(particle.x, particle.y);
          ctx.rotate(ang);
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(sz * stretch, 0);
          ctx.quadraticCurveTo(0, -sz * 0.95, -sz * 1.4, 0);
          ctx.quadraticCurveTo(0, sz * 0.95, sz * stretch, 0);
          ctx.fill();
          ctx.fillStyle = particle.color || "#f97316";
          ctx.beginPath();
          ctx.moveTo(sz * stretch * 0.85, 0);
          ctx.quadraticCurveTo(0, -sz * 0.65, -sz * 1.1, 0);
          ctx.quadraticCurveTo(0, sz * 0.65, sz * stretch * 0.85, 0);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(sz * 0.2, 0, sz * 0.26, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle.kind === "pixelShockwave") {
          ctx.lineWidth = particle.lineWidth || 2.5;
          ctx.strokeRect(particle.x - particle.size, particle.y - particle.size, particle.size * 2, particle.size * 2);
        } else if (particle.kind === "shockwave" || particle.kind === "implosion") {
          ctx.translate(particle.x, particle.y);
          ctx.rotate((particle.seed || 0) * 1.1 + alpha * 1.5);
          const r = Math.max(4, particle.size);
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 5.0;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 1.65);
          ctx.stroke();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = alpha * 0.72;
          ctx.strokeStyle = particle.color || "#38bdf8";
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 1.65);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.globalAlpha = alpha * 0.55;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(2, r * 0.86), 0.25, Math.PI * 1.45);
          ctx.stroke();
        } else if (particle.kind === "timeRing") {
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (particle.kind === "slash") {
          const r = Math.max(8, particle.size || 18);
          const sx = particle.x - 10;
          const sy = particle.y;
          ctx.lineCap = "round";
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          ctx.arc(sx, sy, r, -0.88, 0.88);
          ctx.stroke();
          ctx.strokeStyle = particle.color || "#ef4444";
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.arc(sx, sy, r, -0.84, 0.84);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, r, -0.6, 0.6);
          ctx.stroke();
        } else if (particle.kind === "debris") {
          ctx.translate(particle.x, particle.y);
          ctx.rotate(particle.rot || 0);
          const s = particle.size || 4;
          ctx.beginPath();
          ctx.moveTo(-s, -s * 0.6);
          ctx.lineTo(s * 0.8, -s);
          ctx.lineTo(s, s * 0.7);
          ctx.lineTo(-s * 0.5, s);
          ctx.closePath();
          ctx.fill();
        } else if (particle.kind === "vaporStreak") {
          ctx.strokeStyle = particle.color;
          ctx.lineWidth = particle.size || 1.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          const len = particle.length || 24;
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(particle.x + len, particle.y);
          ctx.stroke();
        } else if (particle.kind === "glitchClone") {
          ctx.fillStyle = particle.color;
          ctx.globalAlpha = alpha * 0.55;
          const jx = (Math.random() - 0.5) * 4;
          const jy = (Math.random() - 0.5) * 4;
          ctx.beginPath();
          ctx.ellipse(particle.x + jx, particle.y + jy, 18, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(particle.x - 18 + jx, particle.y + jy - 2, 36, 1.5);
        } else if (particle.kind === "prop") {
          ctx.translate(particle.x, particle.y);
          ctx.rotate(particle.rot || 0);
          if (particle.subKind === "crown") {
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.moveTo(-9, 5); ctx.lineTo(9, 5); ctx.lineTo(8, -4);
            ctx.lineTo(4, -1); ctx.lineTo(0, -6); ctx.lineTo(-4, -1);
            ctx.lineTo(-8, -4); ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(-2, 0, 4, 3);
          } else if (particle.subKind === "scythe") {
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(6, -8); ctx.stroke();
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.moveTo(6, -8);
            ctx.bezierCurveTo(14, -12, 14, -2, 4, -1);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1; ctx.stroke();
          } else if (particle.subKind === "sword") {
            ctx.fillStyle = "#f8fafc";
            ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(2.5, 4); ctx.lineTo(-2.5, 4); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#fbbf24";
            ctx.fillRect(-6, 4, 12, 2.5);
            ctx.fillRect(-1.5, 6.5, 3, 5);
          } else if (particle.subKind === "clockHand") {
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2, -12); ctx.lineTo(0, -15); ctx.lineTo(-2, -12); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
          } else if (particle.subKind === "trident") {
            ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -10); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-6, -11); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(6, -11); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.stroke();
          } else if (particle.subKind === "butterfly") {
            ctx.fillStyle = particle.color || "#6ee7b7";
            const flap = Math.sin((particle.life || 0) * 0.4);
            ctx.beginPath();
            ctx.ellipse(-4 * flap, -2, Math.abs(5 * flap), 4, -0.3, 0, Math.PI * 2);
            ctx.ellipse(4 * flap, -2, Math.abs(5 * flap), 4, 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#065f46"; ctx.fillRect(-0.8, -4, 1.6, 8);
          }
        } else if (particle.kind === "glyph") {
          ctx.font = "bold " + particle.size + "px serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(particle.text || "XII", particle.x, particle.y);
        } else if (particle.kind === "bubble") {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size + 1, 0, Math.PI * 2);
          ctx.stroke();
        } else if (particle.kind === "pixel") {
          ctx.fillRect(
            particle.x - particle.size / 2,
            particle.y - particle.size / 2,
            particle.size,
            particle.size
          );
        } else if (particle.kind === "bolt") {
          const s = particle.size || 9;
          const seed = particle.seed || 1;
          const j1 = Math.sin(seed * 3.1) * s * 0.55;
          const j2 = Math.cos(seed * 5.7) * s * 0.5;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          const traceBolt = () => {
            ctx.beginPath();
            ctx.moveTo(particle.x + s, particle.y - s);
            ctx.lineTo(particle.x + s * 0.2 + j1, particle.y - s * 0.2);
            ctx.lineTo(particle.x - s * 0.15 + j2, particle.y + s * 0.25);
            ctx.lineTo(particle.x - s, particle.y + s);
            ctx.moveTo(particle.x + s * 0.2 + j1, particle.y - s * 0.2);
            ctx.lineTo(particle.x + s * 0.75, particle.y + s * 0.25);
          };
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 4.0;
          traceBolt();
          ctx.stroke();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = particle.color || "#38bdf8";
          ctx.lineWidth = 2.4;
          traceBolt();
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.0;
          traceBolt();
          ctx.stroke();
        } else if (particle.kind === "leaf" || particle.kind === "feather") {
          const sz = particle.size || 4;
          ctx.translate(particle.x, particle.y);
          ctx.rotate(worldTime * 0.08 + particle.life * 0.09);
          ctx.fillStyle = particle.color || "#ffffff";
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-sz * 1.6, 0);
          ctx.quadraticCurveTo(0, -sz * 0.95, sz * 1.6, 0);
          ctx.quadraticCurveTo(sz * 0.4, sz * 0.25, sz * 0.9, sz * 0.55);
          ctx.quadraticCurveTo(-sz * 0.2, sz * 0.85, -sz * 1.6, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (particle.kind === "snowflake") {
          ctx.translate(particle.x, particle.y);
          ctx.rotate(worldTime * 0.04);
          ctx.lineWidth = 1.6;
          for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(-particle.size, 0);
            ctx.lineTo(particle.size, 0);
            ctx.stroke();
          }
        } else if (particle.kind === "windStreak") {
          ctx.strokeStyle = particle.color || "#ffffff";
          ctx.lineWidth = particle.size || 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(particle.x - 14, particle.y);
          ctx.stroke();
        } else if (particle.kind === "wisp") {
          drawGlowSprite(particle.color || "#38bdf8", particle.x, particle.y, Math.max(8, particle.size * 2.4), alpha * 0.62);
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, Math.max(1.5, particle.size * 0.55), 0, Math.PI * 2);
          ctx.fill();
        } else if (
          particle.kind === "star" ||
          particle.kind === "spark" ||
          particle.kind === "royal"
        ) {
          const vx = particle.vx || 0;
          const vy = particle.vy || 0;
          const spd = Math.hypot(vx, vy);
          const sz = particle.size || 3.5;
          drawGlowSprite(particle.color || "#fde047", particle.x, particle.y, Math.max(8, sz * 2.6), alpha * 0.42);
          ctx.translate(particle.x, particle.y);
          ctx.rotate(spd > 0.6 ? Math.atan2(vy, vx) : worldTime * 0.05);
          const stretch = spd > 0.6 ? Math.min(2.4, 1.15 + spd * 0.22) : 1.45;
          const traceDiamond = (sScale) => {
            ctx.beginPath();
            ctx.moveTo(sz * stretch * sScale, 0);
            ctx.lineTo(0, sz * 0.48 * sScale);
            ctx.lineTo(-sz * 1.45 * sScale, 0);
            ctx.lineTo(0, -sz * 0.48 * sScale);
            ctx.closePath();
          };
          ctx.fillStyle = "#09090b";
          traceDiamond(1.3);
          ctx.fill();
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = particle.color || "#fde047";
          traceDiamond(1.0);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          traceDiamond(0.55);
          ctx.fill();
        } else {
          const sz = particle.size || 3;
          ctx.translate(particle.x, particle.y);
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(sz * 1.35, 0); ctx.lineTo(0, sz * 1.35);
          ctx.lineTo(-sz * 1.35, 0); ctx.lineTo(0, -sz * 1.35);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = particle.color || "#ffffff";
          ctx.beginPath();
          ctx.moveTo(sz, 0); ctx.lineTo(0, sz);
          ctx.lineTo(-sz, 0); ctx.lineTo(0, -sz);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }
    }

    function renderGroundTile(gctx, mapId, tileW, tileH) {
      const L = getMapLighting(mapId);
      const hash = (i, k = 1) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

      if (mapId === "hell") {
        // Đá bazan núi lửa hữu cơ + lớp tro đỏ + khe magma nóng chảy
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#7c2d12");
        bg.addColorStop(0.28, "#331015");
        bg.addColorStop(1, "#18060a");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);

        gctx.strokeStyle = "#f97316";
        gctx.lineWidth = 3.2;
        gctx.beginPath();
        for (let x = 0; x <= tileW; x += 16) {
          const y = 5 + Math.sin((x / tileW) * Math.PI * 6) * 2.5 + Math.cos((x / tileW) * Math.PI * 10) * 1.4;
          if (x === 0) gctx.moveTo(x, y);
          else gctx.lineTo(x, y);
        }
        gctx.stroke();
        gctx.strokeStyle = "#fde047";
        gctx.lineWidth = 1.1;
        gctx.stroke();

        for (let i = 0; i < 14; i++) {
          const rx = hash(i, 1) * (tileW - 44);
          const rw = 26 + hash(i, 2) * 38;
          const ry = 18 + hash(i, 3) * 34;
          gctx.fillStyle = i % 3 === 0 ? "#431419" : "#22080d";
          gctx.beginPath();
          gctx.ellipse(rx + rw * 0.5, ry, rw * 0.5, 6 + hash(i, 4) * 5, (hash(i, 5) - 0.5) * 0.2, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (mapId === "heaven") {
        // Biển mây hoàng hôn dịu & gờ đá cẩm thạch dát vàng
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#4c5c82");
        bg.addColorStop(0.42, "#304166");
        bg.addColorStop(1, "#1e2a4a");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#d97706";
        gctx.fillRect(0, 0, tileW, 5);
        gctx.fillStyle = "#fde68a";
        gctx.fillRect(0, 0, tileW, 2);
        gctx.fillStyle = "rgba(226, 232, 240, 0.26)";
        gctx.beginPath();
        gctx.moveTo(0, tileH);
        for (let x = 0; x <= tileW; x += 16) {
          const cy = 18 + Math.sin((x / tileW) * Math.PI * 8) * 6 + Math.cos((x / tileW) * Math.PI * 14) * 3.5;
          gctx.lineTo(x, cy);
        }
        gctx.lineTo(tileW, tileH);
        gctx.closePath();
        gctx.fill();
      } else if (mapId === "abyssalSea") {
        // Đáy cát đại dương gợn sóng + sỏi đá & ánh caustic xanh
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#0c4a6e");
        bg.addColorStop(0.45, "#072f49");
        bg.addColorStop(1, "#051f30");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#b5853b";
        gctx.beginPath();
        gctx.moveTo(0, 24);
        for (let x = 0; x <= tileW; x += 16) {
          const sy = 4 + Math.sin((x / tileW) * Math.PI * 6) * 2.5;
          gctx.lineTo(x, sy);
        }
        gctx.lineTo(tileW, 24);
        gctx.closePath();
        gctx.fill();
        for (let i = 0; i < 16; i++) {
          const sx = hash(i, 7) * (tileW - 24);
          const sy = 14 + hash(i, 8) * 32;
          gctx.fillStyle = i % 3 === 0 ? "rgba(103, 232, 249, 0.28)" : "#0b3d5c";
          gctx.beginPath();
          gctx.ellipse(sx, sy, 8 + hash(i, 9) * 14, 3 + hash(i, 10) * 3, 0, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (mapId === "spaceStation") {
        // Sàn tàu hợp kim titan vát tấm & dải đèn dẫn hướng xanh
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#233659");
        bg.addColorStop(1, "#121f38");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#38bdf8";
        gctx.fillRect(0, 0, tileW, 3);
        gctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
        gctx.lineWidth = 1.6;
        let px = 0;
        for (let i = 0; px < tileW; i++) {
          const pw = 68 + Math.round(hash(i, 11) * 52);
          gctx.fillStyle = i % 2 === 0 ? "#243759" : "#182845";
          gctx.fillRect(px + 2, 12, pw - 4, 24);
          gctx.strokeRect(px + 2, 12, pw - 4, 24);
          px += pw;
        }
      } else if (mapId === "cyberCity") {
        // Mặt đường nhựa ướt tím-đêm phản chiếu vũng neon
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#23194a");
        bg.addColorStop(1, "#140f30");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#ec4899";
        gctx.fillRect(0, 0, tileW, 3);
        gctx.fillStyle = "#22d3ee";
        gctx.fillRect(0, 3, tileW, 2);
        for (let i = 0; i < 12; i++) {
          const sx = hash(i, 15) * (tileW - 50);
          const sw = 28 + hash(i, 16) * 54;
          const sy = 14 + hash(i, 17) * 32;
          gctx.fillStyle = i % 2 === 0 ? "rgba(34, 211, 238, 0.24)" : "rgba(244, 114, 182, 0.22)";
          gctx.beginPath();
          gctx.ellipse(sx + sw * 0.5, sy, sw * 0.5, 2.5 + hash(i, 18) * 2, 0, 0, Math.PI * 2);
          gctx.fill();
        }
      } else if (mapId === "mysticForest") {
        // Thảm đất rừng rêu phong ẩm mượt & đốm nấm phát sáng
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#2d2418");
        bg.addColorStop(1, "#1a1f16");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#10b981";
        gctx.beginPath();
        gctx.moveTo(0, 14);
        for (let x = 0; x <= tileW; x += 12) {
          const gy = 8 + Math.sin((x / tileW) * Math.PI * 10) * 3 + Math.cos((x / tileW) * Math.PI * 16) * 2;
          gctx.lineTo(x, gy);
        }
        gctx.lineTo(tileW, 0);
        gctx.lineTo(0, 0);
        gctx.closePath();
        gctx.fill();
        for (let i = 0; i < 10; i++) {
          const mx = 16 + hash(i, 21) * (tileW - 32);
          const my = 20 + hash(i, 22) * 24;
          gctx.fillStyle = i % 2 === 0 ? "#c084fc" : "#5eead4";
          gctx.beginPath();
          gctx.ellipse(mx, my, 4.5 + hash(i, 23) * 4, 2.6, 0, Math.PI, 0);
          gctx.fill();
        }
      } else if (mapId === "clockworkRealm") {
        // Mặt sàn đồng cổ rèn búa & ốc vít
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#4f2a10");
        bg.addColorStop(1, "#2a1507");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#d97706";
        gctx.fillRect(0, 0, tileW, 5);
        gctx.strokeStyle = "rgba(253, 224, 71, 0.36)";
        gctx.lineWidth = 1.6;
        let bx = 0;
        for (let i = 0; bx < tileW; i++) {
          const bw = 60 + Math.round(hash(i, 25) * 44);
          gctx.fillStyle = "#4f2b12";
          gctx.fillRect(bx + 3, 12, bw - 6, 22);
          gctx.strokeRect(bx + 3, 12, bw - 6, 22);
          gctx.fillStyle = "#fbbf24";
          gctx.beginPath();
          gctx.arc(bx + 9, 23, 2, 0, Math.PI * 2);
          gctx.arc(bx + bw - 9, 23, 2, 0, Math.PI * 2);
          gctx.fill();
          bx += bw;
        }
      } else if (mapId === "metroStreet") {
        // Mặt nhựa đường thu ban ngày ấm áp + bó vỉa đá & lá phong rụng
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#5c504b");
        bg.addColorStop(1, "#3b302c");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#e7e0d8";
        gctx.fillRect(0, 0, tileW, 6);
        gctx.fillStyle = "#a89c94";
        gctx.fillRect(0, 6, tileW, 2);
        gctx.fillStyle = "#faf6f0";
        for (let x = 24; x < tileW; x += 128) {
          gctx.fillRect(x, 26, 52, 5);
        }
        for (let i = 0; i < 16; i++) {
          const lx = hash(i, 29) * (tileW - 12);
          const ly = 11 + hash(i, 30) * 32;
          gctx.fillStyle = i % 3 === 0 ? "#dc2626" : (i % 3 === 1 ? "#ea580c" : "#facc15");
          gctx.beginPath();
          gctx.ellipse(lx, ly, 4.5, 2.2, hash(i, 31) * Math.PI, 0, Math.PI * 2);
          gctx.fill();
        }
      } else {
        // Đất cỏ thung lũng hữu cơ tông ấm Ghibli
        const bg = gctx.createLinearGradient(0, 0, 0, tileH);
        bg.addColorStop(0, "#d49b46");
        bg.addColorStop(1, "#8c5c20");
        gctx.fillStyle = bg;
        gctx.fillRect(0, 0, tileW, tileH);
        gctx.fillStyle = "#5cc450";
        gctx.beginPath();
        gctx.moveTo(0, 16);
        for (let x = 0; x <= tileW; x += 12) {
          const gy = 13 + Math.sin((x / tileW) * Math.PI * 10) * 3 + Math.cos((x / tileW) * Math.PI * 18) * 1.8;
          gctx.lineTo(x, gy);
        }
        gctx.lineTo(tileW, 0);
        gctx.lineTo(0, 0);
        gctx.closePath();
        gctx.fill();
        gctx.fillStyle = "#2f8f3e";
        gctx.fillRect(0, 11, tileW, 4);
        for (let i = 0; i < 14; i++) {
          const sx = hash(i, 33) * (tileW - 32);
          const sy = 24 + hash(i, 34) * 30;
          gctx.fillStyle = i % 2 === 0 ? "#a16e28" : "#e0b363";
          gctx.beginPath();
          gctx.ellipse(sx, sy, 8 + hash(i, 35) * 10, 4 + hash(i, 36) * 2.5, (hash(i, 37) - 0.5) * 0.2, 0, Math.PI * 2);
          gctx.fill();
        }
      }

      // Nướng hạt chất liệu hội họa đồng bộ với Trụ Ống
      applySurfaceGrain(gctx, mapId, 0, 0, tileW, tileH, 0.24);

      // Viền sáng tiếp giáp nền trời + bóng chiều sâu đáy mặt sàn
      gctx.fillStyle = L.rimLight;
      gctx.fillRect(0, 0, tileW, 2);
      gctx.fillStyle = L.contactShadow;
      gctx.fillRect(0, tileH - 10, tileW, 10);
    }

    function getGroundTile(mapId) {
      if (MAP_GROUND_CACHE[mapId]) return MAP_GROUND_CACHE[mapId];
      if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
      try {
        const c = document.createElement("canvas");
        if (!c || c === canvas) return null;
        c.width = GROUND_TILE_W;
        c.height = groundHeight;
        const gctx = c.getContext && c.getContext("2d");
        if (!gctx) return null;
        renderGroundTile(gctx, mapId, GROUND_TILE_W, groundHeight);
        MAP_GROUND_CACHE[mapId] = c;
        return c;
      } catch {
        return null;
      }
    }

    function drawGround() {
      const groundSprite = getGroundSprite(selectedMap);
      const scroll = ((groundOffset % GROUND_TILE_W) + GROUND_TILE_W) % GROUND_TILE_W;
      if (groundSprite && groundSprite.complete && groundSprite.naturalWidth > 0 && groundSprite.naturalHeight > 0) {
        const drawW = Math.max(GROUND_TILE_W, Math.round((groundSprite.naturalWidth / groundSprite.naturalHeight) * groundHeight));
        const gCycle = drawW * 2;
        const gScroll = ((groundOffset % gCycle) + gCycle) % gCycle;
        const startX = -gScroll;
        for (let x = startX - gCycle; x < W + drawW; x += drawW) {
          const tileIdx = Math.round((x - startX) / drawW);
          if (Math.abs(tileIdx) % 2 === 1) {
            ctx.save();
            ctx.translate(x + drawW, groundY);
            ctx.scale(-1, 1);
            ctx.drawImage(groundSprite, 0, 0, drawW + 1, groundHeight);
            ctx.restore();
          } else {
            ctx.drawImage(groundSprite, x, groundY, drawW + 1, groundHeight);
          }
        }
      } else {
        const tile = getGroundTile(selectedMap);
        if (tile) {
          for (let x = -scroll; x < W; x += GROUND_TILE_W) {
            ctx.drawImage(tile, x, groundY);
          }
        } else {
          ctx.save();
          ctx.translate(-scroll, groundY);
          for (let x = 0; x < W + GROUND_TILE_W; x += GROUND_TILE_W) {
            ctx.save();
            ctx.translate(x, 0);
            renderGroundTile(ctx, selectedMap, GROUND_TILE_W, groundHeight);
            ctx.restore();
          }
          ctx.restore();
        }
      }
      // Điểm nhấn sống động mỏng trên bề mặt
      if (selectedMap === "hell") {
        const pulse = 0.2 + 0.2 * Math.sin(worldTime * 0.14);
        ctx.fillStyle = "rgba(253, 224, 71, " + pulse.toFixed(2) + ")";
        ctx.fillRect(0, groundY, W, 3);
      } else if (selectedMap === "cyberCity") {
        const pulse = 0.22 + 0.18 * Math.sin(worldTime * 0.12);
        ctx.fillStyle = "rgba(34, 211, 238, " + pulse.toFixed(2) + ")";
        ctx.fillRect(0, groundY, W, 3);
      } else if (selectedMap === "abyssalSea") {
        const pulse = 0.16 + 0.14 * Math.sin(worldTime * 0.10);
        ctx.fillStyle = "rgba(103, 232, 249, " + pulse.toFixed(2) + ")";
        ctx.fillRect(0, groundY, W, 3);
      }
    }

    function roundedRect(x, y, width, height, radius) {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
    }

    function drawWallet(x, y) {
      ctx.save();

      ctx.fillStyle = "#18374d";
      roundedRect(x, y, 112, 36, 13);
      ctx.fill();

      ctx.fillStyle = "#ffd43b";
      ctx.beginPath();
      ctx.arc(x + 20, y + 18, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#8a5609";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("★", x + 20, y + 18);

      ctx.fillStyle = "#fff";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(String(wallet), x + 38, y + 19);

      ctx.restore();
    }

    function drawHudButton(x, icon) {
      ctx.save();

      ctx.fillStyle = "#17374ddd";
      roundedRect(x, 14, 56, 48, 14);
      ctx.fill();

      ctx.strokeStyle = "#ffffff99";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 27px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, x + 28, 38);

      ctx.restore();
    }

    
    // ---- Roguelike Helper Functions & UI ----
    function triggerPhoenixReviveFX() {
      screenShake = 12;
      shieldInvuln = 90;
      particles.push({
        x: bird.x, y: bird.y, vx: 0, vy: 0,
        life: 30, maxLife: 30, color: "#f97316", kind: "shockwave", size: 36
      });
      particles.push({
        x: bird.x, y: bird.y, vx: 0, vy: 0,
        life: 36, maxLife: 36, color: "#fde047", kind: "shockwave", size: 50
      });
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const spd = 3.0 + Math.random() * 2.5;
        particles.push({
          x: bird.x, y: bird.y,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
          life: 28 + Math.random() * 14, maxLife: 42,
          color: i % 2 === 0 ? "#f97316" : "#fde047",
          kind: "feather", size: 6.0
        });
      }
      floatingTexts.push({
        x: bird.x, y: bird.y - 25,
        text: "🔥 TÁI SINH!", color: "#fde047",
        life: 50, maxLife: 50, vy: -1.2
      });
    }

    function onRoguePipeDestroyed(pipe, forceArmored) {
      if (!pipe || pipe.broken) return false;
      if (pipe.isArmored && !forceArmored) {
        makeParticles(pipe.x + pipeWidth / 2, pipe.gapY + pipe.gap / 2, "#94a3b8", "spark", 14);
        floatingTexts.push({
          x: pipe.x + pipeWidth / 2,
          y: pipe.gapY + pipe.gap / 2,
          text: "🛡 BỌC THÉP!",
          color: "#94a3b8",
          life: 40,
          maxLife: 40,
          vy: -1.0
        });
        return false;
      }

      pipe.broken = true;

      // Thưởng Trụ Vàng
      if (pipe.isGold && !pipe.goldAwarded) {
        pipe.goldAwarded = true;
        wallet += 5;
        saveCollection();
        score += 2;
        floatingTexts.push({
          x: pipe.x + pipeWidth / 2,
          y: pipe.gapY + pipe.gap / 2 - 25,
          text: "🏆 +5 XU!",
          color: "#fde047",
          life: 50,
          maxLife: 50,
          vy: -1.2
        });
        makeParticles(pipe.x + pipeWidth / 2, pipe.gapY + pipe.gap / 2, "#fde047", "star", 12);
      }

      if (!pipe.scored) {
        pipe.scored = true;
        const prevScore = score;
        let pts = getRogueLv("doubleScore") > 0 ? 2 : 1;
        if (window.RogueCore.isMapMechanicActive(selectedMode) && selectedMap === "spaceStation" && hyperTimer > 0) {
          pts += 1;
        }
        if (roguePhaseTimer > 0 && getRogueLv("mythicPhantomSpeed") > 0) {
          pts += 2;
          floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "⚡ x3 ĐIỂM!", color: "#38bdf8", life: 40, maxLife: 40, vy: -1.0 });
        }

        // Đế Vương Vận Mệnh (mythicMidasKing)
        if (getRogueLv("mythicMidasKing") > 0 && Math.random() < 0.30) {
          pts += 3;
          makeParticles(bird.x, bird.y, "#fde047", "star", 14);
          const spawnX = pipe.x + pipeWidth / 2;
          const spawnY = pipe.gapY + pipe.gap / 2;
          for (let j = 0; j < 2; j++) {
            coins.push({
              x: spawnX + (j - 0.5) * 20,
              y: spawnY,
              radius: 13,
              phase: Math.random() * Math.PI * 2,
              isFire: false,
              isJackpot: true,
              autoPull: true
            });
          }
          floatingTexts.push({
            x: bird.x,
            y: bird.y - 30,
            text: "👑 BẠO KÍCH +3!",
            color: "#fde047",
            life: 48,
            maxLife: 48,
            vy: -1.2
          });
        }

        score += pts;
        roguePipesCleared++;

        if (getRogueLv("phaseDash") > 0) {
          roguePhaseCount++;
          if (roguePhaseCount >= 4) {
            roguePhaseCount = 0;
            roguePhaseTimer = Math.min(240, roguePhaseTimer + 132);
            roguePhaseMaxTimer = Math.max(roguePhaseMaxTimer, roguePhaseTimer);
            floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "👻 XUYÊN KHÔNG!", color: "#c084fc", life: 45, maxLife: 45, vy: -1 });
          }
        }

        if (getRogueLv("phaseDash") >= 2 && roguePhaseTimer > 0) {
          roguePhaseTimer = Math.min(240, roguePhaseTimer + 36);
          roguePhaseMaxTimer = Math.max(roguePhaseMaxTimer, roguePhaseTimer);
          floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "🌌 +0.6s XUYÊN KHÔNG!", color: "#c084fc", life: 40, maxLife: 40, vy: -1.0 });
        }

        if (getRogueLv("midasTouch") > 0) {
          rogueMidasCount++;
          if (rogueMidasCount >= 5) {
            rogueMidasCount = 0;
            for (const c of coins) {
              c.isJackpot = true;
            }
            const forwardPipe = pipes.find(p => p.x > bird.x + 20 && !p.broken);
            if (forwardPipe) {
              forwardPipe.isMidasPipe = true;
            }
            particles.push({ x: bird.x, y: bird.y, vx: 0, vy: 0, life: 25, maxLife: 25, color: "#fde047", kind: "shockwave", size: 36 });
            floatingTexts.push({ x: bird.x, y: bird.y - 20, text: "👑 MIDAS HÓA VÀNG!", color: "#fde047", life: 50, maxLife: 50, vy: -1.2 });
          }
        }

        syncHighScores(prevScore);

        if (roguePipesCleared >= getRogueFloorTarget(rogueFloor)) {
          roguePipesCleared = 0;
          rogueFloor++;
          if (getRogueLv("mythicPhoenixGod") > 0) {
            roguePhoenixReviveFloors++;
            if (roguePhoenixReviveFloors >= 2) {
              roguePhoenixReviveFloors = 0;
              if (!rogueHasRevive) {
                rogueHasRevive = true;
                floatingTexts.push({
                  x: bird.x,
                  y: bird.y - 25,
                  text: "🔥 NẠP TÁI SINH!",
                  color: "#f59e0b",
                  life: 50,
                  maxLife: 50,
                  vy: -1.2
                });
              }
            }
          }
          openRogueDraft();
        }
      }

      return true;
    }

    function triggerMythicFortressBurst() {
      if (getRogueLv("mythicFortress") <= 0) return;
      const offsets = [0, -26, 26];
      for (const dy of offsets) {
        const oldLen = playerProjectiles.length;
        spawnPlayerAttack(false);
        if (playerProjectiles.length > oldLen) {
          const p = playerProjectiles[playerProjectiles.length - 1];
          p.isPipeBreaker = true;
          p.canBreakArmor = true;
          p.pierceLeft = 2;
          p.y = bird.y + dy;
          p.vx = 15;
          p.size = (p.size || 1) * 1.3;
          p.radius = (p.radius || 12) * 1.3;
          p.color1 = "#f59e0b";
          p.color2 = "#ef4444";
        }
      }
      floatingTexts.push({
        x: bird.x,
        y: bird.y - 25,
        text: "🏰 PHÁO ĐÀI!",
        color: "#f59e0b",
        life: 45,
        maxLife: 45,
        vy: -1.2
      });
    }

    function spawnPipeBreakerProjectile(targetPipe) {
      const oldLen = playerProjectiles.length;
      spawnPlayerAttack(false);
      if (playerProjectiles.length > oldLen) {
        const p = playerProjectiles[playerProjectiles.length - 1];
        p.isPipeBreaker = true;
        p.vx = 14;
        p.targetPipe = targetPipe;
        if (getRogueLv("pipeBreaker") >= 2) {
          p.pierceLeft = 2;
          p.canBreakArmor = true;
          p.size = (p.size || 1) * 1.35;
          p.radius = (p.radius || 12) * 1.35;
        }
        if (targetPipe) {
          const centerY = targetPipe.gapY + targetPipe.gap / 2;
          const dx = (targetPipe.x + pipeWidth / 2) - p.x;
          const dy = centerY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1) {
            p.vy = (dy / dist) * 14 * 0.45;
          }
        }
      }

      // Phân Thân Ảnh Ảo bắn thêm đạn phụ
      if (getRogueLv("mirrorClone") > 0 && rogueCloneAlive) {
        const cloneOldLen = playerProjectiles.length;
        spawnPlayerAttack(false);
        if (playerProjectiles.length > cloneOldLen) {
          const cp = playerProjectiles[playerProjectiles.length - 1];
          cp.isPipeBreaker = true;
          cp.x = bird.x - 14;
          cp.y = rogueCloneY;
          cp.vx = 14;
          cp.targetPipe = targetPipe;
          if (getRogueLv("pipeBreaker") >= 2) {
            cp.pierceLeft = 2;
            cp.canBreakArmor = true;
            cp.size = (cp.size || 1) * 1.35;
            cp.radius = (cp.radius || 12) * 1.35;
          }
          if (targetPipe) {
            const centerY = targetPipe.gapY + targetPipe.gap / 2;
            const dx = (targetPipe.x + pipeWidth / 2) - cp.x;
            const dy = centerY - cp.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1) {
              cp.vy = (dy / dist) * 14 * 0.45;
            }
          }
        }
      }


    }

    function updateRogueProjectiles(dt) {
      for (let i = playerProjectiles.length - 1; i >= 0; i--) {
        const proj = playerProjectiles[i];
        proj.age = (proj.age || 0) + dt;
        if (!proj.trail) proj.trail = [];
        proj.trail.push({ x: proj.x, y: proj.y });
        if (proj.trail.length > 8) proj.trail.shift();

        if (Math.random() < 0.42) {
          particles.push({
            x: proj.x - Math.random() * 8,
            y: proj.y + (Math.random() - 0.5) * 8,
            vx: -1.2 - Math.random() * 1.8,
            vy: (Math.random() - 0.5) * 1.0,
            life: 12 + Math.random() * 8,
            maxLife: 20,
            color: Math.random() < 0.6 ? (proj.color1 || "#ffd700") : (proj.color2 || "#ffffff"),
            kind: "spark",
            size: 1.8
          });
        }

        proj.x += proj.vx * dt;
        if (proj.vy) proj.y += proj.vy * dt;

        if (proj.isPipeBreaker) {
          let hitPipe = null;
          for (const pipe of pipes) {
            if (!pipe.broken && proj.x >= pipe.x && proj.x <= pipe.x + pipeWidth + 20) {
              hitPipe = pipe;
              break;
            }
          }
          if (hitPipe) {
            const forceArmored = !!proj.canBreakArmor;
            const destroyed = onRoguePipeDestroyed(hitPipe, forceArmored);
            const centerY = hitPipe.gapY + hitPipe.gap / 2;
            if (destroyed) {
              makeParticles(hitPipe.x + pipeWidth / 2, centerY, proj.color1 || skins[equippedSkin].particle, "spark", 18);
              particles.push({
                x: hitPipe.x + pipeWidth / 2, y: centerY, vx: 0, vy: 0,
                life: 22, maxLife: 22, color: proj.color1 || "#38bdf8", kind: "shockwave", size: 28
              });
              floatingTexts.push({
                x: hitPipe.x + pipeWidth / 2, y: centerY - 18,
                text: "+1 TRỤ VỠ", color: "#fde047", life: 36, maxLife: 36, vy: -1.0
              });
              if (proj.pierceLeft !== undefined) {
                proj.pierceLeft--;
                if (proj.pierceLeft <= 0) {
                  playerProjectiles.splice(i, 1);
                }
              } else {
                playerProjectiles.splice(i, 1);
              }
              if (state !== "playing") return;
            } else {
              playerProjectiles.splice(i, 1);
            }
          } else if (proj.x > W + 60) {
            playerProjectiles.splice(i, 1);
          }
        } else if (proj.x > W + 60) {
          playerProjectiles.splice(i, 1);
        }
      }
    }

    function openRogueDraft(isReroll = false) {
      state = "rogueDraft";
      rogueInputLock = isReroll ? 18 : 45;
      rogueHoverCardIndex = -1;
      roguePreviewMythicId = null;
      rogueDraftInfoBounds = [];
      canvas.style.cursor = "default";
      if (!isReroll) {
        rogueRerollLeft = 1;
      }
      const prevIds = isReroll ? rogueDraftCards.map(c => c.id) : [];
      rogueDraftCards = window.RogueCore.rollDraftCards(rogueStacks, rogueMergedStacks, rogueFloor, prevIds, Math.random);
    }

    function pickRogueCard(index) {
      if (index < 0 || index >= rogueDraftCards.length) return;
      const card = rogueDraftCards[index];

      const rState = {
        stacks: rogueStacks,
        mergedStacks: rogueMergedStacks,
        hasRevive: rogueHasRevive,
        hasShield: rogueHasShield,
        shieldTimer: rogueShieldTimer,
        breakerTimer: rogueBreakerTimer,
        cloneAlive: rogueCloneAlive,
        clone2Alive: rogueClone2Alive,
        cloneRespawnTimer: rogueCloneRespawnTimer,
        clone2RespawnTimer: rogueClone2RespawnTimer
      };
      const res = window.RogueCore.applyCardPick(rState, card);
      rogueHasRevive = rState.hasRevive;
      rogueHasShield = rState.hasShield;
      rogueShieldTimer = rState.shieldTimer;
      rogueBreakerTimer = rState.breakerTimer;
      rogueCloneAlive = rState.cloneAlive;
      rogueClone2Alive = rState.clone2Alive;
      rogueCloneRespawnTimer = rState.cloneRespawnTimer;
      rogueClone2RespawnTimer = rState.clone2RespawnTimer;

      if (res.bonusAwarded) {
        wallet += 25;
        saveCollection();
        floatingTexts.push({
          x: bird.x,
          y: bird.y - 25,
          text: "💎 +25 XU & HỒI KHIÊN!",
          color: "#38bdf8",
          life: 55,
          maxLife: 55,
          vy: -1.0
        });
      } else {
        floatingTexts.push({
          x: bird.x,
          y: bird.y - 25,
          text: card.icon + " " + card.name + " Lv." + (rogueStacks[card.id] || getRogueLv(card.id)) + "!",
          color: card.tier === "legendary" ? "#f59e0b" : (card.tier === "rare" ? "#c084fc" : "#38bdf8"),
          life: 55,
          maxLife: 55,
          vy: -1.0
        });

        if (res.fusedMythic) {
          const m = res.fusedMythic;
          screenShake = 10;
          transformFlash = 1.0;
          transformFlashColor = "#f59e0b";
          particles.push({
            x: bird.x, y: bird.y, vx: 0, vy: 0,
            life: 30, maxLife: 30, color: "#f59e0b", kind: "shockwave", size: 40
          });
          makeParticles(bird.x, bird.y, "#fde047", "star", 16);
          floatingTexts.push({
            x: bird.x,
            y: bird.y - 30,
            text: "★ DUNG HỢP: " + m.name.toUpperCase() + " ★",
            color: "#f59e0b",
            life: 70,
            maxLife: 70,
            vy: -1.2
          });
        }
      }

      state = "ready";
      rogueWaitingResume = true;
      bird.velocity = 0;
      bird.rotation = 0;
      rogueResumeBaseY = Math.max(120, Math.min(groundY - 120, bird.y));
      bird.y = rogueResumeBaseY;
      shieldInvuln = 55;
      rogueRestartLock = 30;
      rogueHoverCardIndex = -1;
      roguePreviewMythicId = null;
      rogueDraftInfoBounds = [];
      canvas.style.cursor = "default";
      pipes = pipes.filter(p => !(p.x < bird.x + 110 && p.x + pipeWidth > bird.x - 20));
      rogueDraftCards = [];
    }

    function getRogueRerollButtonBounds() {
      const isPC = W >= 720;
      const w = 190, h = 40;
      const x = Math.round((W - w) / 2);
      const y = isPC ? 515 : 578;
      return { x, y, w, h };
    }

    function getRogueDraftCardBounds() {
      const isPC = W >= 720;
      const cards = rogueDraftCards;
      const bounds = [];
      if (isPC) {
        const cardW = 210, cardH = 290, gap = 18;
        const totalW = cards.length * cardW + (cards.length - 1) * gap;
        const startX = Math.round(W / 2 - totalW / 2);
        const y = 195;
        for (let i = 0; i < cards.length; i++) {
          bounds.push({
            x: startX + i * (cardW + gap),
            y: y,
            w: cardW,
            h: cardH,
            index: i
          });
        }
      } else {
        const hasFusionCard = cards.some(c => c && canFuseImmediately(c.id));
        const cardW = hasFusionCard ? Math.min(328, W - 76) : Math.min(368, W - 32);
        const cardH = hasFusionCard ? 128 : 122;
        const gap = hasFusionCard ? 10 : 14;
        const startX = hasFusionCard
          ? Math.round((W - (cardW + 44)) / 2)
          : Math.round((W - cardW) / 2);
        const startY = hasFusionCard ? 156 : 160;
        for (let i = 0; i < cards.length; i++) {
          bounds.push({
            x: startX,
            y: startY + i * (cardH + gap),
            w: cardW,
            h: cardH,
            index: i
          });
        }
      }
      return bounds;
    }

    function drawRogueFusionTooltip(cardBox, mythic) {
      if (!cardBox || !mythic) return;
      const tipW = Math.min(340, W - 24);
      const reqA = (ROGUE_CARDS[mythic.requires[0]] || {}).name || mythic.requires[0];
      const reqB = (ROGUE_CARDS[mythic.requires[1]] || {}).name || mythic.requires[1];
      const formulaLines = wrapTextLines("🔗 Ghép từ: " + reqA + " + " + reqB + " (-1 Ô)", tipW - 28, "bold 11px Arial");
      const descLines = wrapTextLines(mythic.desc, tipW - 28, "12.5px Arial");
      const dividerYOffset = 36 + formulaLines.length * 15 + 4;
      const tipH = dividerYOffset + 10 + descLines.length * 18 + 8;
      let tipX = Math.round(cardBox.x + cardBox.w / 2 - tipW / 2);
      tipX = Math.max(12, Math.min(W - tipW - 12, tipX));
      let tipY = cardBox.y - tipH - 12;
      if (tipY < 12) {
        tipY = Math.min(H - tipH - 12, 565);
      }

      ctx.save();
      const grad = ctx.createLinearGradient(tipX, tipY, tipX + tipW, tipY + tipH);
      grad.addColorStop(0, "rgba(69, 10, 10, 0.97)");
      grad.addColorStop(1, "rgba(30, 27, 75, 0.97)");
      ctx.fillStyle = grad;
      roundedRect(tipX, tipY, tipW, tipH, 12);
      ctx.fill();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.2;
      roundedRect(tipX, tipY, tipW, tipH, 12);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 13.5px Arial";
      ctx.fillText("★ " + mythic.icon + " " + mythic.name + " (MYTHIC)", tipX + 14, tipY + 12, tipW - 28);

      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 11px Arial";
      for (let i = 0; i < formulaLines.length; i++) {
        ctx.fillText(formulaLines[i], tipX + 14, tipY + 33 + i * 15);
      }

      ctx.strokeStyle = "rgba(253, 224, 71, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tipX + 14, tipY + dividerYOffset);
      ctx.lineTo(tipX + tipW - 14, tipY + dividerYOffset);
      ctx.stroke();

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "12.5px Arial";
      for (let i = 0; i < descLines.length; i++) {
        ctx.fillText(descLines[i], tipX + 14, tipY + dividerYOffset + 8 + i * 18);
      }
      ctx.restore();
    }

    function drawRogueFusionModal(mythic) {
      if (!mythic) return;
      const modalW = Math.min(344, W - 32);
      const descLines = wrapTextLines(mythic.desc, modalW - 36, "13px Arial");
      const modalH = 152 + descLines.length * 19;
      const modalX = Math.round((W - modalW) / 2);
      const modalY = Math.round((H - modalH) / 2);

      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
      ctx.fillRect(0, 0, W, H);

      const grad = ctx.createLinearGradient(modalX, modalY, modalX + modalW, modalY + modalH);
      grad.addColorStop(0, "#450a0a");
      grad.addColorStop(1, "#2e1065");
      ctx.fillStyle = grad;
      roundedRect(modalX, modalY, modalW, modalH, 16);
      ctx.fill();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.8;
      roundedRect(modalX, modalY, modalW, modalH, 16);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "34px Arial";
      ctx.fillText(mythic.icon, W / 2, modalY + 34);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16.5px Arial";
      ctx.fillText(mythic.name, W / 2, modalY + 66);

      ctx.fillStyle = "#fde047";
      ctx.font = "bold 11px Arial";
      ctx.fillText("★ COMBO THẦN THOẠI ★", W / 2, modalY + 86);

      const reqA = (ROGUE_CARDS[mythic.requires[0]] || {}).name || mythic.requires[0];
      const reqB = (ROGUE_CARDS[mythic.requires[1]] || {}).name || mythic.requires[1];
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 11px Arial";
      ctx.fillText("🔗 " + reqA + " + " + reqB + " (-1 Ô)", W / 2, modalY + 104, modalW - 28);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "13px Arial";
      ctx.textBaseline = "top";
      for (let i = 0; i < descLines.length; i++) {
        ctx.fillText(descLines[i], W / 2, modalY + 122 + i * 19);
      }

      ctx.fillStyle = "#94a3b8";
      ctx.font = "italic 11px Arial";
      ctx.fillText("Chạm bất kỳ đâu để đóng", W / 2, modalY + modalH - 22);
      ctx.restore();
    }

    function drawRogueDraft() {
      // Dark overlay
      ctx.fillStyle = "rgba(10, 18, 30, 0.78)";
      ctx.fillRect(0, 0, W, H);
      rogueDraftInfoBounds = [];

      const isPC = W >= 720;

      // Title
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 20px Arial";
      ctx.fillText("★ LÊN TẦNG " + rogueFloor + " — CHỌN 1 NÂNG CẤP ★", W / 2, isPC ? 140 : 115);

      // Slot counter
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px Arial";
      ctx.fillText("Ô THẺ: " + getUsedRogueSlots() + "/" + MAX_ROGUE_SLOTS, W / 2, isPC ? 164 : 138);

      // Thanh tiến độ khóa thao tác 0.75s chống bấm nhầm
      if (rogueInputLock > 0) {
        const barW = 180;
        const barH = 4;
        const barX = Math.round(W / 2 - barW / 2);
        const barY = isPC ? 172 : 144;
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        roundedRect(barX, barY, barW, barH, 2);
        ctx.fill();

        const curW = Math.max(0, Math.min(barW, barW * (rogueInputLock / 45)));
        ctx.fillStyle = "#fde047";
        roundedRect(barX, barY, curW, barH, 2);
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.font = "italic 11px Arial";
        ctx.fillText("⏳ Đang mở khóa chọn thẻ...", W / 2, barY + 16);
      }

      const bounds = getRogueDraftCardBounds();

      if (rogueInputLock > 0) {
        ctx.globalAlpha = 0.55;
      }

      for (let i = 0; i < bounds.length; i++) {
        const b = bounds[i];
        const card = rogueDraftCards[i];
        if (!card) continue;

        const fuseMythic = canFuseImmediately(card.id);
        const isMythic = card.tier === "mythic";
        const tierColor = isMythic ? "#fde047" : (card.tier === "legendary" ? "#f59e0b" : (card.tier === "rare" ? "#a855f7" : "#38bdf8"));
        const tierName = isMythic ? "COMBO THỨC TỈNH" : (card.tier === "legendary" ? "HUYỀN THOẠI" : (card.tier === "rare" ? "HIẾM" : "THƯỜNG"));
        const curLv = rogueStacks[card.id] || 0;
        const nextLvText = isMythic ? "MYTHIC" : (curLv === 0 ? "MỚI" : ("Lv." + curLv + " → Lv." + (curLv + 1)));

        // Card background
        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        roundedRect(b.x, b.y, b.w, b.h, isPC ? 14 : 12);
        ctx.fill();

        if (fuseMythic) {
          // Viền đôi vàng - đỏ nổi bật báo hiệu dung hợp ngay
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3.0;
          roundedRect(b.x, b.y, b.w, b.h, isPC ? 14 : 12);
          ctx.stroke();

          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 1.5;
          roundedRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6, isPC ? 11 : 9);
          ctx.stroke();

          if (isPC && rogueHoverCardIndex === i && rogueInputLock <= 0) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.0;
            roundedRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4, 16);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = tierColor;
          ctx.lineWidth = 2.5;
          roundedRect(b.x, b.y, b.w, b.h, isPC ? 14 : 12);
          ctx.stroke();
        }

        if (isPC) {
          // Top badge
          ctx.fillStyle = tierColor;
          const badgeW = 82;
          roundedRect(b.x + 14, b.y + 14, badgeW, 22, 6);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 10.5px Arial";
          ctx.textAlign = "center";
          ctx.fillText(tierName, b.x + 14 + badgeW / 2, b.y + 29);

          // Level badge
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 11px Arial";
          ctx.textAlign = "right";
          ctx.fillText(nextLvText, b.x + b.w - 14, b.y + 29);

          // Emoji icon
          ctx.textAlign = "center";
          ctx.font = "46px Arial";
          ctx.fillText(card.icon, b.x + b.w / 2, b.y + 95);

          // Card name
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 14.5px Arial";
          ctx.fillText(card.name, b.x + b.w / 2, b.y + 140);

          // Description
          ctx.fillStyle = "#bae6fd";
          ctx.font = "12px Arial";
          const descLines = wrapTextLines(card.desc, b.w - 24, "12px Arial");
          for (let l = 0; l < descLines.length; l++) {
            ctx.fillText(descLines[l], b.x + b.w / 2, b.y + 172 + l * 18);
          }

          // Combo / Fusion hint
          if (fuseMythic) {
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 11px Arial";
            ctx.fillText("⚡ DUNG HỢP NGAY: " + fuseMythic.name + " (-1 Ô)", b.x + b.w / 2, b.y + b.h - 38, b.w - 16);
          } else if (card.synergyPartnerName) {
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 11px Arial";
            ctx.fillText("🔗 Ghép Combo với " + card.synergyPartnerName, b.x + b.w / 2, b.y + b.h - 38);
          }

          // Keyboard hint
          ctx.fillStyle = tierColor;
          ctx.font = "bold 12px Arial";
          ctx.fillText("Nhấn [" + (i + 1) + "]", b.x + b.w / 2, b.y + b.h - 18);
        } else {
          // Mobile layout
          ctx.textAlign = "center";
          ctx.font = "40px Arial";
          ctx.fillText(card.icon, b.x + 44, b.y + 74);

          // Top badges
          ctx.fillStyle = tierColor;
          const mBadgeW = 78;
          roundedRect(b.x + 88, b.y + 12, mBadgeW, 20, 5);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 10px Arial";
          ctx.textAlign = "center";
          ctx.fillText(tierName, b.x + 88 + mBadgeW / 2, b.y + 26);

          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 11px Arial";
          ctx.textAlign = "right";
          ctx.fillText(nextLvText, b.x + b.w - 14, b.y + 26);

          // Card name
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 14px Arial";
          ctx.textAlign = "left";
          ctx.fillText(card.name, b.x + 88, b.y + 54);

          // Description
          ctx.fillStyle = "#bae6fd";
          const mDescFont = b.h >= 126 ? "11px Arial" : "11.5px Arial";
          ctx.font = mDescFont;
          const descLines = wrapTextLines(card.desc, b.w - 100, mDescFont);
          for (let l = 0; l < descLines.length; l++) {
            ctx.fillText(descLines[l], b.x + 88, b.y + 70 + l * 15);
          }

          // Combo / Fusion hint
          if (fuseMythic) {
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 10px Arial";
            ctx.textAlign = "left";
            ctx.fillText("⚡ DUNG HỢP NGAY: " + fuseMythic.name + " (-1 Ô)", b.x + 88, b.y + b.h - 9, b.w - 98);

            const infoX = b.x + b.w + 6;
            const infoY = b.y + Math.round((b.h - 38) / 2);
            const infoW = 38;
            const infoH = 38;
            rogueDraftInfoBounds.push({ x: infoX, y: infoY, w: infoW, h: infoH, mythicId: fuseMythic.id });

            ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
            roundedRect(infoX, infoY, infoW, infoH, 10);
            ctx.fill();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2.0;
            roundedRect(infoX, infoY, infoW, infoH, 10);
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 15px Arial";
            ctx.fillText("ℹ", infoX + infoW / 2, infoY + 13);
            ctx.fillStyle = "#fef08a";
            ctx.font = "bold 8.5px Arial";
            ctx.fillText("XEM", infoX + infoW / 2, infoY + 29);
            ctx.textBaseline = "alphabetic";
          } else if (card.synergyPartnerName) {
            ctx.fillStyle = "#fde047";
            ctx.font = "bold 10px Arial";
            ctx.textAlign = "left";
            ctx.fillText("🔗 Ghép Combo với " + card.synergyPartnerName, b.x + 88, b.y + b.h - 10);
          }
        }
      }

      ctx.globalAlpha = 1.0;

      // Nút Reroll
      const rBtn = getRogueRerollButtonBounds();
      if (rogueRerollLeft > 0) {
        ctx.fillStyle = "#0284c7";
        roundedRect(rBtn.x, rBtn.y, rBtn.w, rBtn.h, 10);
        ctx.fill();
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2.0;
        roundedRect(rBtn.x, rBtn.y, rBtn.w, rBtn.h, 10);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⟳ ĐỔI 3 THẺ (R)", rBtn.x + rBtn.w / 2, rBtn.y + rBtn.h / 2);
      }

      if (isPC && rogueHoverCardIndex >= 0 && rogueDraftCards[rogueHoverCardIndex]) {
        const hoveredMythic = canFuseImmediately(rogueDraftCards[rogueHoverCardIndex].id);
        if (hoveredMythic) {
          drawRogueFusionTooltip(bounds[rogueHoverCardIndex], hoveredMythic);
        }
      }

      if (roguePreviewMythicId && ROGUE_MYTHIC_CARDS[roguePreviewMythicId]) {
        drawRogueFusionModal(ROGUE_MYTHIC_CARDS[roguePreviewMythicId]);
      }
    }

    function drawHUD() {
      drawHudButton(16, "⌂");
      if (state === "playing") {
        // Nút Tạm Dừng ⏸ bên trái nút Restart ↻
        ctx.save();
        ctx.fillStyle = "#17374ddd";
        roundedRect(W - 134, 14, 50, 48, 14);
        ctx.fill();
        ctx.strokeStyle = "#ffffff99";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⏸", W - 134 + 25, 38);
        ctx.restore();
      }
      drawHudButton(W - 72, "↻");
      drawWallet(Math.round(W / 2 - 56), 19);

      // Nút Developer diệt Boss tức thì trên Mobile
      if (devMode && state === "playing" && selectedMode === "bossRaid" && boss && !boss.defeated) {
        ctx.save();
        ctx.fillStyle = "#7f1d1d";
        roundedRect(16, groundY - 56, 112, 38, 10);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("💀 KILL BOSS", 16 + 56, groundY - 56 + 19);
        ctx.restore();
      }

      if (selectedMode === "bossRaid") {
        drawBossHUD();
      } else if (selectedMode === "diveBounce") {
        drawDiveBounceHUD();
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#fff";
        ctx.font = "bold 38px Arial";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#65432188";
        ctx.strokeText(String(score), W / 2, 112);
        ctx.fillText(String(score), W / 2, 112);

        const darkBg = selectedMap === "hell" || selectedMap === "heaven" || selectedMap === "spaceStation" || selectedMap === "abyssalSea" || selectedMap === "cyberCity" || selectedMap === "mysticForest" || selectedMap === "clockworkRealm";
        ctx.font = "bold 12px Arial";
        ctx.fillStyle = darkBg ? "#e2e8f0" : "#14354a";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";

        // Chỉ vẽ modeLabel khi KHÔNG PHẢI roguelike để tránh đè chữ lên HUD Tầng
        if (selectedMode !== "roguelike") {
          const modeLabel = selectedMode === "tapGlide"
            ? "VƯỢT HẦM • " + getMap().name + " (" + getLevel().name + ")"
            : selectedMode === "diveBounce"
            ? "BẬT NẢY • " + getMap().name + " (" + getLevel().name + ")"
            : getMap().name + " • " + getLevel().name;
          ctx.fillText(modeLabel, 18, 84);
          if (selectedMode === "tapGlide") {
            ctx.fillStyle = darkBg ? "#22d3ee" : "#0369a1";
            ctx.font = "bold 11.5px Arial";
            ctx.fillText("HẦM " + tunnelsCleared, 18, 102);
            if (tunnelBoostTimer > 0 || tunnelSlowTimer > 0 || tunnelGlitchTimer > 0 || tunnelShield) {
              ctx.textAlign = "center";
              ctx.font = "bold 12.5px Arial";
              ctx.fillStyle = tunnelBoostTimer > 0 ? "#fde047" : (tunnelSlowTimer > 0 ? "#38bdf8" : (tunnelGlitchTimer > 0 ? "#06b6d4" : "#fff3b0"));
              const statusTxt = tunnelBoostTimer > 0 ? "🚀 SIÊU TỐC HẦM" : (tunnelSlowTimer > 0 ? "⏳ SLOW-MO" : (tunnelGlitchTimer > 0 ? "⚡ GLITCH NEON x2 XU" : "🛡 KHIÊN HẦM"));
              ctx.fillText(statusTxt, W / 2, 134);
              ctx.textAlign = "left";
            }
            ctx.fillStyle = darkBg ? "#e2e8f0" : "#14354a";
            ctx.font = "bold 12px Arial";
          } else if (selectedMode === "diveBounce") {
            ctx.fillStyle = darkBg ? "#38bdf8" : "#0369a1";
            ctx.font = "bold 11.5px Arial";
            const altM = Math.max(0, Math.round((groundY - bird.y) / 14));
            ctx.fillText("CỰ LY " + Math.floor(diveDistance) + "m" + (altM > 5 ? "  •  ▲ " + altM + "m" : ""), 18, 102);
            if (diveRocketTimer > 0 || bounceCombo >= 1 || diveVx >= 14.5) {
              ctx.textAlign = "center";
              ctx.font = "bold 13px Arial";
              ctx.fillStyle = diveRocketTimer > 0 ? "#fde047" : (diveVx >= 14.5 ? "#f97316" : "#38bdf8");
              const statusTxt = diveRocketTimer > 0
                ? "🚀 SIÊU TÊN LỬA (" + Math.ceil(diveRocketTimer / 60) + "s)"
                : (diveVx >= 14.5 ? "⚡ SIÊU THANH" + (bounceCombo >= 1 ? " • COMBO x" + bounceCombo : "") : "🔥 COMBO x" + bounceCombo);
              ctx.fillText(statusTxt, W / 2, 134);
              ctx.textAlign = "left";
            }
            ctx.fillStyle = darkBg ? "#e2e8f0" : "#14354a";
            ctx.font = "bold 12px Arial";
          }
        }

        ctx.textAlign = "right";
        ctx.fillText(
          "TỐC ĐỘ " + currentPipeSpeed().toFixed(1),
          W - 18,
          84
        );

        const mapMech = window.RogueCore.isMapMechanicActive(selectedMode);
        if (mapMech && selectedMap === "spaceStation" && hyperTimer > 0) {
          ctx.textAlign = "center";
          ctx.fillStyle = "#22d3ee";
          ctx.font = "bold 13px Arial";
          ctx.fillText("⚡ LƯỚT LƯỢNG TỬ (+2 ĐIỂM)", W / 2, 134);
        }
        if (mapMech && selectedMap === "mysticForest" && shrinkTimer > 0) {
          ctx.textAlign = "center";
          ctx.fillStyle = "#10b981";
          ctx.font = "bold 13px Arial";
          ctx.fillText("🍄 THU NHỎ", W / 2, 134);
        }
        if (mapMech && selectedMap === "clockworkRealm" && slowMoTimer > 0) {
          ctx.textAlign = "center";
          ctx.fillStyle = "#38bdf8";
          ctx.font = "bold 13px Arial";
          ctx.fillText("⏳ SLOW-MO", W / 2, 134);
        }
        if ((mapMech || selectedMode === "tapGlide") && selectedMap === "metroStreet") {
          drawStreetLightWidget();
        }

        if (selectedMode === "roguelike") {
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          const floorTarget = getRogueFloorTarget(rogueFloor);

          // Hàng 1 (y = 78): TẦNG X • Y/Z
          ctx.font = "bold 12px Arial";
          ctx.fillStyle = darkBg ? "#e2e8f0" : "#14354a";
          ctx.fillText("TẦNG " + rogueFloor + " • " + roguePipesCleared + "/" + floorTarget, 18, 78);

          // Thanh tiến độ tầng (y = 85, 96x5px)
          ctx.fillStyle = darkBg ? "#3b0764" : "rgba(15, 23, 42, 0.25)";
          roundedRect(18, 85, 96, 5, 2.5);
          ctx.fill();
          const fillW = Math.min(96, Math.max(0, (roguePipesCleared / floorTarget) * 96));
          if (fillW > 0) {
            ctx.fillStyle = "#a855f7";
            roundedRect(18, 85, fillW, 5, 2.5);
            ctx.fill();
          }
          ctx.strokeStyle = darkBg ? "#c084fc" : "#7e22ce";
          ctx.lineWidth = 0.8;
          roundedRect(18, 85, 96, 5, 2.5);
          ctx.stroke();

          // Hàng 2 (y = 104): Ô THẺ: N/6
          ctx.fillStyle = darkBg ? "#fde047" : "#b45309";
          ctx.font = "bold 11px Arial";
          ctx.fillText("Ô THẺ: " + getUsedRogueSlots() + "/" + MAX_ROGUE_SLOTS, 18, 104);

          // Hàng 3 (y = 114): Hàng Icon mini (22x22px, cách nhau 5px, chỉ để xem nhanh)
          const activeKeys = Object.keys(rogueStacks).filter(k => rogueStacks[k] > 0);
          if (activeKeys.length > 0) {
            ctx.save();
            const iconSize = 22;
            const iconGap = 5;
            let ix = 18;
            const iy = 114;
            for (const cid of activeKeys) {
              const card = ROGUE_CARDS[cid] || ROGUE_MYTHIC_CARDS[cid];
              if (!card) continue;

              // Nền ô icon
              ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
              roundedRect(ix, iy, iconSize, iconSize, 5);
              ctx.fill();

              // Viền theo phẩm cấp
              const tierColor = card.tier === "mythic" ? "#fde047" : (card.tier === "legendary" ? "#f59e0b" : (card.tier === "rare" ? "#a855f7" : "#38bdf8"));
              ctx.strokeStyle = tierColor;
              ctx.lineWidth = card.tier === "mythic" ? 1.8 : 1.2;
              roundedRect(ix, iy, iconSize, iconSize, 5);
              ctx.stroke();

              // Icon ở giữa
              ctx.font = "12px Arial";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillStyle = "#ffffff";
              ctx.fillText(card.icon, ix + iconSize / 2, iy + iconSize / 2);

              // Cấp độ nhỏ góc dưới phải
              if (rogueStacks[cid] > 1) {
                ctx.font = "bold 8px Arial";
                ctx.textAlign = "right";
                ctx.textBaseline = "bottom";
                ctx.fillStyle = "#fde047";
                ctx.fillText("x" + rogueStacks[cid], ix + iconSize - 2, iy + iconSize - 1);
              }

              ix += iconSize + iconGap;
              if (ix + iconSize > W - 18) break;
            }
            ctx.restore();
          }
        }
      }
    }

    function drawPortalWall() {
      const elapsed = PORTAL_DURATION - portalTimer;
      const portalX = getPortalX();

      ctx.save();

      if (elapsed <= RIFT_SUCTION_TIME) {
        const openRatio = Math.min(1, elapsed / RIFT_SUCTION_TIME);
        const baseWidth = 6 + openRatio * 14;

        ctx.beginPath();
        ctx.moveTo(portalX, 0);
        for (let y = 30; y <= groundY; y += 35) {
          const jitter = Math.sin(y * 0.1 + worldTime * 0.8) * 14;
          ctx.lineTo(portalX + jitter, y);
        }

        // Nét viền ngoài mờ rộng hơn thay cho shadowBlur
        ctx.save();
        ctx.strokeStyle = isJackpotPortal ? "#ffd43b" : "#a855f7";
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = baseWidth + 10;
        ctx.stroke();
        ctx.restore();

        // Nét chính
        ctx.strokeStyle = isJackpotPortal ? "#ffe66d" : "#c084fc";
        ctx.lineWidth = baseWidth;
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        return;
      }

      const halfW = isJackpotPortal ? 48 : 42;

      if (isJackpotPortal) {
        const grad = ctx.createLinearGradient(portalX - halfW, 0, portalX + halfW, 0);
        grad.addColorStop(0, "rgba(255, 200, 40, 0)");
        grad.addColorStop(0.25, "rgba(255, 215, 70, 0.8)");
        grad.addColorStop(0.5, "rgba(255, 255, 235, 0.98)");
        grad.addColorStop(0.75, "rgba(255, 215, 70, 0.8)");
        grad.addColorStop(1, "rgba(255, 200, 40, 0)");

        ctx.fillStyle = grad;
        ctx.fillRect(portalX - halfW, 0, halfW * 2, groundY);

        ctx.fillStyle = "rgba(30, 18, 0, 0.82)";
        roundedRect(portalX - 58, groundY / 2 - 32, 116, 64, 12);
        ctx.fill();
        ctx.strokeStyle = "#ffe66d";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffe66d";
        ctx.font = "bold 14px Arial";
        ctx.fillText("★ MỐC " + jackpotMilestone + " ★", portalX, groundY / 2 - 11);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px Arial";
        ctx.fillText("JACKPOT x3", portalX, groundY / 2 + 12);
      } else {
        const tierH = groundY / 3;
        const hoveredTier = Math.max(0, Math.min(2, Math.floor(bird.y / tierH)));

        for (let i = 0; i < 3; i++) {
          const key = portalTiers[i];
          const info = portalTierInfo[key];
          const ty = i * tierH;
          const isAligned = i === hoveredTier;

          const grad = ctx.createLinearGradient(portalX - halfW, 0, portalX + halfW, 0);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.25, info.glow);
          grad.addColorStop(0.5, isAligned ? "#ffffff" : info.color);
          grad.addColorStop(0.75, info.glow);
          grad.addColorStop(1, "rgba(0,0,0,0)");

          ctx.fillStyle = grad;
          ctx.fillRect(portalX - halfW, ty + 2, halfW * 2, tierH - 4);

          ctx.fillStyle = isAligned ? "rgba(15, 23, 42, 0.92)" : "rgba(15, 23, 42, 0.72)";
          roundedRect(portalX - 44, ty + tierH / 2 - 22, 88, 44, 9);
          ctx.fill();

          ctx.strokeStyle = isAligned ? "#ffffff" : info.color;
          ctx.lineWidth = isAligned ? 2.5 : 1.5;
          ctx.stroke();

          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = info.color;
          ctx.font = "bold 11px Arial";
          ctx.fillText(info.label, portalX, ty + tierH / 2 - 7);

          ctx.fillStyle = "#ffffff";
          ctx.font = "10px Arial";
          ctx.fillText(info.sub, portalX, ty + tierH / 2 + 9);
        }
      }

      ctx.restore();
    }

    function drawBonusTint() {
      const bonusElapsed = bonusMaxDuration - bonusTimer;
      const t = Math.min(1, Math.max(0, bonusElapsed) / 36);
      const alpha = 0.55 * (1 - t) + 0.08 * t;
      const info = portalTierInfo[activeBonusType];
      ctx.fillStyle = info.tint + alpha + ")";
      ctx.fillRect(0, 0, W, H);
    }

    function drawStreetLightWidget() {
      const w = 166;
      const h = 34;
      const x = Math.round(W / 2 - w / 2);
      const y = 122;

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      roundedRect(x, y, w, h, 10);
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const lamps = [
        { key: "red", color: "#ef4444", dx: 18 },
        { key: "yellow", color: "#facc15", dx: 36 },
        { key: "green", color: "#22c55e", dx: 54 }
      ];
      const ly = y + 14;
      for (const lamp of lamps) {
        const isOn = streetLightPhase === lamp.key;
        const pulse = (lamp.key === "yellow" && isOn) ? (0.45 + 0.55 * Math.abs(Math.sin(worldTime * 0.28))) : 1;
        ctx.fillStyle = isOn ? lamp.color : "#1e293b";
        ctx.globalAlpha = isOn ? pulse : 0.85;
        ctx.beginPath();
        ctx.arc(x + lamp.dx, ly, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
        if (isOn) {
          drawGlowSprite(lamp.color, x + lamp.dx, ly, 13, 0.52 * pulse);
        }
      }

      const label = streetLightPhase === "green"
        ? (selectedMode === "tapGlide" ? "x2 XU" : "+2 ĐIỂM")
        : (streetLightPhase === "yellow" ? "ĐỔI ĐÈN" : "CHẬM NHỊP");
      ctx.fillStyle = streetLightPhase === "green" ? "#4ade80" : (streetLightPhase === "yellow" ? "#facc15" : "#fca5a5");
      ctx.font = "bold 11.5px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + 114, ly + 1);

      const maxDur = streetLightPhase === "green" ? 420 : (streetLightPhase === "yellow" ? 72 : 330);
      const progress = Math.max(0, Math.min(1, streetLightTimer / maxDur));
      const barW = w - 16;
      const barX = x + 8;
      const barY = y + h - 7;
      ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
      roundedRect(barX, barY, barW, 3, 1.5);
      ctx.fill();
      ctx.fillStyle = streetLightPhase === "green" ? "#22c55e" : (streetLightPhase === "yellow" ? "#facc15" : "#ef4444");
      roundedRect(barX, barY, barW * progress, 3, 1.5);
      ctx.fill();

      ctx.restore();
    }

    function drawBonusUI() {
      const bonusElapsed = bonusMaxDuration - bonusTimer;
      const fadeIn = Math.min(1, Math.max(0, (bonusElapsed - 10) / 16));
      if (fadeIn <= 0) return;

      const info = portalTierInfo[activeBonusType];
      const pillW = 224;
      const pillH = 46;
      const pillX = Math.round(W / 2 - pillW / 2);
      const pillY = 122;

      ctx.save();
      ctx.globalAlpha = fadeIn;

      ctx.fillStyle = "rgba(15, 20, 32, 0.86)";
      roundedRect(pillX, pillY, pillW, pillH, 12);
      ctx.fill();

      ctx.strokeStyle = info.color;
      ctx.lineWidth = 2;
      roundedRect(pillX, pillY, pillW, pillH, 12);
      ctx.stroke();

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = info.color;
      ctx.font = "bold 12px Arial";
      ctx.fillText(info.title, pillX + 12, pillY + 17);

      const seconds = Math.ceil(Math.max(0, bonusTimer) / 60);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Arial";
      ctx.fillText(seconds + "s", pillX + pillW - 56, pillY + 17);

      ctx.textAlign = "right";
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 12.5px Arial";
      ctx.fillText("+" + bonusCoinsEarned + "★", pillX + pillW - 10, pillY + 17);

      const barW = pillW - 20;
      const barH = 4;
      const barX = pillX + 10;
      const barY = pillY + pillH - 10;
      const progress = Math.max(0, bonusTimer / bonusMaxDuration);

      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      roundedRect(barX, barY, barW, barH, 2);
      ctx.fill();

      ctx.fillStyle = info.color;
      roundedRect(barX, barY, barW * progress, barH, 2);
      ctx.fill();

      ctx.restore();
    }

    function drawMenu() {
      const panelX = Math.round(W / 2 - 210);

      ctx.fillStyle = "#10243be8";
      roundedRect(panelX + 24, 76, 372, 548, 22);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#fff";
      ctx.font = "bold 30px Arial";
      ctx.fillText("FLAPPY BIRD", W / 2, 114);

      drawWallet(panelX + 154, 124);

      // ---- Chọn Chế độ chơi (5 Mode) ----
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = "13px Arial";
      ctx.fillStyle = "#e8f7ff";
      ctx.fillText("Chế độ chơi", W / 2, 178);

      const modeButtons = getModeButtonRects(panelX);

      for (const btn of modeButtons) {
        const isSel = selectedMode === btn.key;
        ctx.fillStyle = isSel ? "#38bdf8" : "#24435c";
        roundedRect(btn.x, btn.y, btn.w, btn.h, 8);
        ctx.fill();

        ctx.strokeStyle = isSel ? "#e0f2fe" : "#567994";
        ctx.lineWidth = isSel ? 2 : 1;
        ctx.stroke();

        ctx.fillStyle = isSel ? "#082f49" : "#fff";
        ctx.font = "bold 10px Arial";
        ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + 18);

        ctx.font = "9px Arial";
        ctx.fillStyle = isSel ? "#0c4a6e" : "#bae6fd";
        ctx.fillText(btn.sub, btn.x + btn.w / 2, btn.y + 36);
      }

      // ---- Chọn Bản đồ (5 Map với nút ◀ ▶) ----
      ctx.textBaseline = "alphabetic";
      ctx.font = "13px Arial";
      ctx.fillStyle = "#e8f7ff";
      const mapIdx = mapOrder.indexOf(selectedMap) + 1;
      ctx.fillText("Bản đồ bối cảnh (" + mapIdx + "/" + mapOrder.length + ")", W / 2, 252);

      // Nút trái / phải
      ctx.fillStyle = "#2b4c63";
      roundedRect(panelX + 40, 260, 48, 44, 10);
      ctx.fill();
      roundedRect(panelX + 332, 260, 48, 44, 10);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 17px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText("◀", panelX + 64, 282);
      ctx.fillText("▶", panelX + 356, 282);

      // Thẻ Map đang chọn
      const curMap = getMap();
      ctx.fillStyle = curMap.accent;
      roundedRect(panelX + 94, 260, 232, 44, 10);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const darkText = selectedMap !== "hell" && selectedMap !== "heaven" && selectedMap !== "spaceStation" && selectedMap !== "cyberCity" && selectedMap !== "mysticForest" && selectedMap !== "metroStreet";
      ctx.fillStyle = darkText ? "#0f172a" : "#ffffff";
      ctx.font = "bold 14px Arial";
      ctx.fillText(curMap.name, W / 2, 276);
      ctx.font = "10px Arial";
      ctx.fillText(curMap.short, W / 2, 293);

      // ---- Chọn Cấp độ ----
      ctx.textBaseline = "alphabetic";
      ctx.font = "13px Arial";
      ctx.fillStyle = "#e8f7ff";
      ctx.fillText("Cấp độ", W / 2, 324);

      const levelButtons = [
        { key: "easy", x: panelX + 40, label: "DỄ", sub: selectedMode === "bossRaid" ? "Boss chậm" : (selectedMode === "tapGlide" ? "Hầm rộng" : (selectedMode === "diveBounce" ? "Đệm nhiều" : "Khe rộng")) },
        { key: "normal", x: panelX + 157, label: "VỪA", sub: "Cân bằng" },
        { key: "hard", x: panelX + 274, label: "KHÓ", sub: selectedMode === "bossRaid" ? "Boss nhanh" : (selectedMode === "tapGlide" ? "Hầm hẹp" : (selectedMode === "diveBounce" ? "Nhiều bẫy" : "Thử thách")) }
      ];

      for (const button of levelButtons) {
        const selected = selectedLevel === button.key;
        ctx.fillStyle = selected ? "#ffd95c" : "#31536b";
        roundedRect(button.x, 332, 106, 44, 10);
        ctx.fill();

        ctx.strokeStyle = selected ? "#fff4b0" : "#7594a7";
        ctx.lineWidth = selected ? 2 : 1;
        ctx.stroke();

        ctx.fillStyle = selected ? "#26394a" : "#fff";
        ctx.font = "bold 14px Arial";
        ctx.fillText(button.label, button.x + 53, 351);

        ctx.font = "10px Arial";
        ctx.fillText(button.sub, button.x + 53, 367);
      }

      ctx.fillStyle = "#f39b35";
      roundedRect(panelX + 100, 394, 220, 46, 12);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 19px Arial";
      ctx.fillText("BẮT ĐẦU", W / 2, 423);

      ctx.fillStyle = "#47718a";
      roundedRect(panelX + 100, 448, 220, 42, 12);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 16px Arial";
      ctx.fillText("CỬA HÀNG SKIN (" + skinOrder.length + ")", W / 2, 474);

      drawBirdAt(panelX + 210, 524, 0.82, 0, equippedSkin);

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#ffe58a";
      ctx.font = "13px Arial";
      const modeRecordName = selectedMode === "bossRaid" ? "Boss hạ" : (selectedMode === "tapGlide" ? "Điểm cao" : (selectedMode === "roguelike" || selectedMode === "diveBounce" ? "Điểm cao" : "Kỷ lục"));
      ctx.fillText(
        "Skin: " + skins[equippedSkin].name + "  •  " + modeRecordName + ": " + bestScore,
        W / 2,
        566
      );

      ctx.fillStyle = "#bae6fd";
      ctx.font = "11px Arial";
      const footerHint =
        skins[equippedSkin]?.dualForm
          ? "Nhấn E hoặc chạm 2 ngón để biến hình!"
          : (selectedMode === "bossRaid" ? "Né đòn và ăn Ngọc Xung Kích để diệt Boss!" : (selectedMode === "tapGlide" ? TAP_GLIDE_MAP_TWISTS[selectedMap] : (selectedMode === "diveBounce" ? "1 chạm bổ nhào trúng tâm đệm để Super Bounce & phá kho báu!" : curMap.hint)));
      ctx.fillText(footerHint, W / 2, 588);
    }

    function drawShowcaseCard(id, isPC) {
      const skin = skins[id];
      const isOwned = ownedSkins.has(id);
      const isEquipped = equippedSkin === id;

      let formSub = "";
      let tagTitle = "";
      let subDesc1 = "";
      let subDesc2 = "Nhấn phím E hoặc chạm 2 ngón để biến hình";
      let bgC1 = "#082f49", bgC2 = "#1e1b4b";
      let borderC = "#38bdf8";
      let btn1C = "#0284c7";

      if (id === "immortalPhoenix") {
        const isAzure = (skinForms.immortalPhoenix === "azure");
        tagTitle = "★ SKIN ĐỘC TÔN HUYỀN THOẠI ★";
        formSub = isAzure ? "Dạng 2: Lam Hỏa Băng Phượng" : "Dạng 1: Chu Tước Dương Viêm";
        subDesc1 = "Cánh 7 lông vũ • Đuôi 5 dải sóng vật lý";
        bgC1 = isAzure ? "#082f49" : "#450a0a";
        bgC2 = isAzure ? "#1e1b4b" : "#431407";
        borderC = isAzure ? "#38bdf8" : "#fbbf24";
        btn1C = isAzure ? "#0284c7" : "#ea580c";
      } else if (id === "symbioteWeaver") {
        const isVenom = (skinForms.symbioteWeaver === "venom");
        tagTitle = "★ THÀNH TỰU ĐỈNH CAO: 250 ĐIỂM ★";
        formSub = isVenom ? "Dạng 2: Quái Vật Cộng Sinh (Venom)" : "Dạng 1: Chiến Y Tơ Nhện (Spider)";
        subDesc1 = isVenom ? "4 Xúc tu uốn lượn • Nanh buốt • Symbiote Lash" : "Cánh tơ trong mờ • Mắt giọt lệ • Web Burst";
        bgC1 = isVenom ? "#2e1065" : "#450a0a";
        bgC2 = isVenom ? "#0f051d" : "#1e1b4b";
        borderC = isVenom ? "#9333ea" : "#ef4444";
        btn1C = isVenom ? "#7e22ce" : "#dc2626";
      } else if (id === "bladeSovereign") {
        const isAbyssal = (skinForms.bladeSovereign === "abyssal");
        tagTitle = "★ HUYỀN THOẠI VÔ ĐỊCH: 500 ĐIỂM ★";
        formSub = isAbyssal ? "Dạng 2: Hắc Kiếm Vực Thẳm (Abyssal)" : "Dạng 1: Thánh Kiếm Hiệp Sĩ (Divine)";
        subDesc1 = isAbyssal ? "5 Ma kiếm răng cưa • 2 Hộ thể kiếm • Trảm Hư Không" : "5 Thánh kiếm hoàng kim • 2 Hộ thể kiếm • Blade Cross";
        bgC1 = isAbyssal ? "#450a0a" : "#422006";
        bgC2 = isAbyssal ? "#18181b" : "#1e293b";
        borderC = isAbyssal ? "#dc2626" : "#eab308";
        btn1C = isAbyssal ? "#b91c1c" : "#ca8a04";
      } else if (id === "pixelOverlord") {
        const curEra = skinForms.pixelOverlord || "8bit";
        const eraCfg = PIXEL_ERA_CONFIG[curEra] || PIXEL_ERA_CONFIG["8bit"];
        tagTitle = "★ SKIN ĐỘC TÔN TIẾN HÓA ★";
        formSub = eraCfg.name;
        subDesc1 = "Tự động tiến hóa 4 Kỷ Nguyên • Pixel Art thuần túy";
        if (curEra === "8bit") {
          bgC1 = "#0f380f"; bgC2 = "#306230";
          borderC = "#8bac0f"; btn1C = "#306230";
        } else if (curEra === "16bit") {
          bgC1 = "#7f1d1d"; bgC2 = "#78350f";
          borderC = "#fde047"; btn1C = "#b45309";
        } else if (curEra === "neon") {
          bgC1 = "#2e1065"; bgC2 = "#831843";
          borderC = "#ff2a85"; btn1C = "#d946ef";
        } else if (curEra === "glitch") {
          bgC1 = "#09090b"; bgC2 = "#18181b";
          borderC = "#00ffcc"; btn1C = "#06b6d4";
        }
      } else if (id === "cyberPrime") {
        const isNemesis = (skinForms.cyberPrime === "nemesis");
        tagTitle = "★ CHIẾN BINH CYBERTRON ★";
        formSub = isNemesis ? "Dạng 2: Hắc Đế Energon (Nemesis)" : "Dạng 1: Thủ Lĩnh Ánh Sáng (Prime)";
        subDesc1 = isNemesis ? "Kiếm Dark Star Saber • Đại Bác Fusion" : "Rìu Energon • Pháo Đôi Ion Matrix";
        bgC1 = isNemesis ? "#1e1b4b" : "#7f1d1d";
        bgC2 = isNemesis ? "#3b0764" : "#1e3a8a";
        borderC = isNemesis ? "#a855f7" : "#38bdf8";
        btn1C = isNemesis ? "#7e22ce" : "#0284c7";
      } else if (id === "kitsuneSpirit") {
        const isCrim = (skinForms.kitsuneSpirit === "crimson");
        tagTitle = "★ LINH HỒ HUYỀN THOẠI 2 DẠNG ★";
        formSub = isCrim ? "Dạng 2: Xích Hồ Huyết Nguyệt" : "Dạng 1: Bạch Hồ Tiên Cảnh";
        subDesc1 = isCrim ? "7 Đuôi Hỏa Hồ • Cầu Hồ Hỏa Huyết Nguyệt" : "5 Đuôi Băng Lam • Liên Hoa Hồ Hỏa";
        bgC1 = isCrim ? "#450a0a" : "#082f49";
        bgC2 = isCrim ? "#7c2d12" : "#0f766e";
        borderC = isCrim ? "#ef4444" : "#38bdf8";
        btn1C = isCrim ? "#dc2626" : "#0284c7";
      } else if (id === "celestialFallen") {
        const isDemon = (skinForms.celestialFallen === "demon");
        tagTitle = "★ THIÊN GIỚI & ĐỊA NGỤC ★";
        formSub = isDemon ? "Dạng 2: Ma Vương Địa Ngục" : "Dạng 1: Thánh Nữ Ánh Sáng";
        subDesc1 = isDemon ? "Sừng Ma Vương • Trảm Lửa Địa Ngục" : "Vòng Thánh Halo • Thương Thánh Thiên Giới";
        bgC1 = isDemon ? "#450a0a" : "#422006";
        bgC2 = isDemon ? "#18181b" : "#1e3a8a";
        borderC = isDemon ? "#dc2626" : "#fde047";
        btn1C = isDemon ? "#b91c1c" : "#ca8a04";
      } else if (id === "twinDragon") {
        const isObs = (skinForms.twinDragon === "obsidian");
        tagTitle = "★ SONG LONG THÁI CỰC ★";
        formSub = isObs ? "Dạng 2: Hắc Long Hủy Diệt" : "Dạng 1: Thanh Long Ngọc Đế";
        subDesc1 = isObs ? "Vảy Hắc Ám • Nanh Rồng Hư Không" : "Sừng Ngọc Lục Bảo • Long Châu Thái Cực";
        bgC1 = isObs ? "#2e1065" : "#064e3b";
        bgC2 = isObs ? "#09090b" : "#115e59";
        borderC = isObs ? "#a855f7" : "#10b981";
        btn1C = isObs ? "#7e22ce" : "#059669";
      } else if (id === "shinobiShogun") {
        const isOni = (skinForms.shinobiShogun === "oni");
        tagTitle = "★ ẢNH NHẪN & QUỶ VÕ ★";
        formSub = isOni ? "Dạng 2: Xích Quỷ Tướng Quân" : "Dạng 1: Bạch Nhẫn Sư";
        subDesc1 = isOni ? "Mũ Kabuto & Song Kiếm • Chém Chữ Thập" : "Khăn Bay Chakra • Phi Tiêu Rasenshuriken";
        bgC1 = isOni ? "#7f1d1d" : "#0f172a";
        bgC2 = isOni ? "#450a0a" : "#082f49";
        borderC = isOni ? "#ef4444" : "#38bdf8";
        btn1C = isOni ? "#dc2626" : "#0284c7";
      } else if (id === "anubisHorus") {
        const isAnubis = (skinForms.anubisHorus === "anubis");
        tagTitle = "★ THẦN QUYỀN AI CẬP ★";
        formSub = isAnubis ? "Dạng 2: Thần Chết Anubis" : "Dạng 1: Thần Mặt Trời Horus";
        subDesc1 = isAnubis ? "Tai Thần Chết • Phán Quyết Âm Ty" : "Đĩa Thái Dương • Mắt Thần Horus";
        bgC1 = isAnubis ? "#2e1065" : "#78350f";
        bgC2 = isAnubis ? "#0f172a" : "#1e3a8a";
        borderC = isAnubis ? "#8b5cf6" : "#fbbf24";
        btn1C = isAnubis ? "#7c3aed" : "#d97706";
      }

      const cardW = isPC ? 500 : 352;
      const cardX = Math.round((W - cardW) / 2);
      const cardY = 162;
      const cardH = 368;

      const bg = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      bg.addColorStop(0, bgC1);
      bg.addColorStop(1, bgC2);

      ctx.fillStyle = bg;
      roundedRect(cardX, cardY, cardW, cardH, 20);
      ctx.fill();

      ctx.strokeStyle = borderC;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = borderC;
      ctx.font = "bold 13px Arial";
      ctx.fillText(tagTitle, W / 2, 192);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Arial";
      ctx.fillText(skin.name, W / 2, 220);

      // Xem trước Skin cỡ lớn
      drawBirdAt(W / 2 + 12, 285, 1.45, 0, id);

      ctx.fillStyle = "#ffe58a";
      ctx.font = "bold 14px Arial";
      ctx.fillText(formSub, W / 2, 355);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "12px Arial";
      ctx.fillText(subDesc1, W / 2, 378);
      ctx.fillText(subDesc2, W / 2, 397);

      // Nút đổi dạng xem trước
      const btnW = isPC ? 320 : 272;
      const btnX = Math.round((W - btnW) / 2);
      ctx.fillStyle = btn1C;
      roundedRect(btnX, 414, btnW, 40, 11);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText(id === "pixelOverlord" ? "⟳ ĐỔI KỶ NGUYÊN (E)" : "⟳ ĐỔI DẠNG XEM TRƯỚC (E)", W / 2, 434);

      // Nút Mua / Chọn
      ctx.fillStyle = isEquipped ? "#16a34a" : (isOwned ? "#334155" : "#1e293b");
      roundedRect(btnX, 466, btnW, 46, 12);
      ctx.fill();
      ctx.strokeStyle = isEquipped ? "#86efac" : (skin.unlockScore ? (isOwned ? "#38bdf8" : "#94a3b8") : "#fde047");
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = isPC ? "bold 15px Arial" : "bold 12px Arial";
      if (isEquipped) {
        ctx.fillStyle = "#dcfce7";
        ctx.fillText("ĐANG SỬ DỤNG", W / 2, 489);
      } else if (isOwned) {
        ctx.fillStyle = "#ffffff";
        ctx.fillText("CHỌN SKIN", W / 2, 489);
      } else if (skin.unlockScore) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText("🔒 ĐẠT " + skin.unlockScore + " ĐIỂM (Kỷ lục: " + allTimeBest + "/" + skin.unlockScore + ")", W / 2, 489);
      } else {
        ctx.fillStyle = wallet >= skin.price ? "#fde047" : "#cbd5e1";
        ctx.fillText("★ " + skin.price.toLocaleString("vi-VN") + " xu  •  MỞ KHÓA", W / 2, 489);
      }
    }

    function drawPhoenixShowcaseCard(isPC) {
      drawShowcaseCard("immortalPhoenix", isPC);
    }

    function drawShopCard(id, x, y, w, h, isPC) {
      const skin = skins[id];
      const isOwned = ownedSkins.has(id);
      const isEquipped = equippedSkin === id;
      const cardW = w || 181;
      const cardH = h || 122;

      ctx.fillStyle = isEquipped ? "#244e63" : "#17364d";
      roundedRect(x, y, cardW, cardH, 14);
      ctx.fill();

      ctx.strokeStyle =
        isEquipped ? "#ffd95c" :
        skin.price >= 2000 ? "#fbbf24" :
        skin.price >= 1000 ? "#00f5d4" :
        skin.price >= 500 ? "#c77dff" : "#ffffff55";
      ctx.lineWidth = isEquipped || skin.price >= 500 ? 2.5 : 1.5;
      ctx.stroke();

      if (isPC) {
        // Bố cục dọc cho PC (cardW = 175, cardH = 160)
        drawBirdAt(x + cardW / 2, y + 36, 0.72, 0, id);

        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle =
          skin.price >= 2000 ? "#fde047" :
          skin.price >= 1000 ? "#72efdd" :
          skin.price >= 500 ? "#e0aaff" : "#fff";
        ctx.font = "bold 13px Arial";
        ctx.fillText(skin.name, x + cardW / 2, y + 74);

        ctx.fillStyle = "#c5dce9";
        ctx.font = "10px Arial";
        ctx.fillText(skin.desc, x + cardW / 2, y + 92);

        const btnW = cardW - 20;
        const btnH = 32;
        const btnX = x + 10;
        const btnY = y + 114;

        ctx.fillStyle = isEquipped ? "#498553" : "#31536b";
        roundedRect(btnX, btnY, btnW, btnH, 9);
        ctx.fill();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 12px Arial";

        if (isEquipped) {
          ctx.fillStyle = "#d9ffd7";
          ctx.fillText("ĐANG DÙNG", x + cardW / 2, btnY + btnH / 2);
        } else if (isOwned) {
          ctx.fillStyle = "#fff";
          ctx.fillText("CHỌN SKIN", x + cardW / 2, btnY + btnH / 2);
        } else if (skin.unlockScore) {
          ctx.fillStyle = "#ffffffaa";
          ctx.fillText("🔒 " + skin.unlockScore + "đ (" + allTimeBest + "/" + skin.unlockScore + ")", x + cardW / 2, btnY + btnH / 2);
        } else {
          ctx.fillStyle = wallet >= skin.price ? "#ffe58a" : "#ffffffaa";
          ctx.fillText("★ " + skin.price + " xu", x + cardW / 2, btnY + btnH / 2);
        }
      } else {
        // Bố cục ngang cho Mobile (cardW = 181, cardH = 122)
        drawBirdAt(x + 34, y + 40, 0.68, 0, id);

        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle =
          skin.price >= 2000 ? "#fde047" :
          skin.price >= 1000 ? "#72efdd" :
          skin.price >= 500 ? "#e0aaff" : "#fff";
        ctx.font = "bold 12px Arial";
        ctx.fillText(skin.name, x + 64, y + 32);

        ctx.fillStyle = "#c5dce9";
        ctx.font = "10px Arial";
        ctx.fillText(skin.desc, x + 64, y + 50);

        ctx.fillStyle = isEquipped ? "#498553" : "#31536b";
        roundedRect(x + 8, y + 85, 165, 28, 9);
        ctx.fill();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 12px Arial";

        if (isEquipped) {
          ctx.fillStyle = "#d9ffd7";
          ctx.fillText("ĐANG DÙNG", x + 90, y + 99);
        } else if (isOwned) {
          ctx.fillStyle = "#fff";
          ctx.fillText("CHỌN SKIN", x + 90, y + 99);
        } else if (skin.unlockScore) {
          ctx.fillStyle = "#ffffffaa";
          ctx.fillText("🔒 " + skin.unlockScore + "đ (" + allTimeBest + "/" + skin.unlockScore + ")", x + 90, y + 99);
        } else {
          ctx.fillStyle = wallet >= skin.price ? "#ffe58a" : "#ffffffaa";
          ctx.fillText("★ " + skin.price + " xu  •  MUA", x + 90, y + 99);
        }
      }
    }

    function drawShop() {
      const isPC = W >= 820;
      const perPage = getSkinsPerPage();
      const totalPages = getTotalShopPages();
      const regularPages = getRegularShopPages();
      const shopPanelW = isPC ? 780 : W - 32;
      const shopPanelX = isPC ? Math.round((W - 780) / 2) : 16;

      ctx.fillStyle = "#10243bf0";
      roundedRect(shopPanelX, 46, shopPanelW, 622, 22);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#fff";
      ctx.font = "bold 28px Arial";
      ctx.fillText("CỬA HÀNG SKIN", W / 2, 88);

      drawWallet(Math.round(W / 2 - 56), 98);

      if (shopPage >= regularPages) {
        const showcaseSkinId = specialSkins[shopPage - regularPages];
        drawShowcaseCard(showcaseSkinId, isPC);
      } else {
        const startIndex = shopPage * perPage;
        const pageSkins = regularSkins.slice(startIndex, startIndex + perPage);
        if (isPC) {
          const cardW = 175;
          const cardH = 160;
          const colGap = 13;
          const rowGap = 18;
          const startX = shopPanelX + 20;
          const startY = 152;
          for (let i = 0; i < pageSkins.length; i++) {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const x = startX + col * (cardW + colGap);
            const y = startY + row * (cardH + rowGap);
            drawShopCard(pageSkins[i], x, y, cardW, cardH, true);
          }
        } else {
          const xs = [22, 217];
          const ys = [152, 286, 420];
          for (let i = 0; i < pageSkins.length; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            drawShopCard(pageSkins[i], xs[col], ys[row], 181, 122, false);
          }
        }
      }

      const prevX = isPC ? shopPanelX + 28 : 32;
      const nextX = isPC ? shopPanelX + shopPanelW - 100 : W - 104;

      ctx.fillStyle = "#2b4c63";
      roundedRect(prevX, 552, 72, 42, 11);
      ctx.fill();

      ctx.fillStyle = "#2b4c63";
      roundedRect(nextX, 552, 72, 42, 11);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("◀", prevX + 36, 573);
      ctx.fillText("▶", nextX + 36, 573);

      ctx.fillStyle = "#ffe58a";
      ctx.font = "bold 14px Arial";
      ctx.fillText(
        "Trang " + (shopPage + 1) + " / " + totalPages,
        W / 2,
        573
      );

      const backX = Math.round(W / 2 - 110);
      ctx.fillStyle = "#47718a";
      roundedRect(backX, 606, 220, 48, 14);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px Arial";
      ctx.fillText("QUAY LẠI", W / 2, 630);
    }

    function drawGameOver() {
      const panelX = Math.round(W / 2 - 210);
      const panelY = getGameOverPanelY();

      ctx.fillStyle = "#10243beF";
      roundedRect(panelX + 28, panelY, 364, 260, 22);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#fff";
      ctx.font = "bold 34px Arial";
      ctx.fillText("GAME OVER", W / 2, panelY + 50);

      ctx.font = "19px Arial";
      ctx.fillStyle = "#e8f7ff";
      ctx.fillText(selectedMode === "diveBounce" ? ("Quãng đường: " + score + "m  •  Kỷ lục: " + bestScore + "m") : ("Điểm: " + score + "  •  Kỷ lục: " + bestScore), W / 2, panelY + 90);

      ctx.fillStyle = "#ffe58a";
      ctx.font = "15px Arial";
      const modeOverSub =
        selectedMode === "bossRaid" ? "Săn Boss  •  " + getLevel().name :
        (selectedMode === "tapGlide" ? "Vượt Hầm  •  " + getLevel().name :
        (selectedMode === "diveBounce" ? "Bật Nảy  •  " + getLevel().name :
        (selectedMode === "roguelike" ? "Roguelike • " + getLevel().name :
        getMap().name + "  •  " + getLevel().name)));
      ctx.fillText(modeOverSub, W / 2, panelY + 122);

      drawWallet(panelX + 154, panelY + 135);

      ctx.fillStyle = "#f39b35";
      roundedRect(panelX + 52, panelY + 175, 145, 52, 12);
      ctx.fill();

      ctx.fillStyle = "#47718a";
      roundedRect(panelX + 218, panelY + 175, 150, 52, 12);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px Arial";
      ctx.fillText("CHƠI LẠI", panelX + 52 + 145 / 2, panelY + 175 + 52 / 2);
      ctx.fillText("MÀN HÌNH CHÍNH", panelX + 218 + 150 / 2, panelY + 175 + 52 / 2);
    }


    function drawWarpGates() {
      if (selectedMap !== "cyberCity") return;
      const L = getMapLighting(selectedMap);
      for (const g of warpGates) {
        if (g.x < -60 || g.x > W + 60) continue;
        ctx.save();
        ctx.translate(g.x, g.y);
        drawGlowSprite("#ec4899", 0, 0, g.radius * 1.45, 0.28);
        const rot = (worldTime * 0.04) % (Math.PI * 2);

        // Lớp Hologram 1 lệch 2px Magenta #ec4899
        ctx.save();
        ctx.translate(-2, -1);
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = rot + (i * Math.PI) / 3;
          const hx = Math.cos(a) * g.radius;
          const hy = Math.sin(a) * g.radius;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Lớp Hologram 2 lệch 2px Cyan #06b6d4
        ctx.save();
        ctx.translate(2, 1);
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = rot + (i * Math.PI) / 3;
          const hx = Math.cos(a) * g.radius;
          const hy = Math.sin(a) * g.radius;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(6, 182, 212, 0.20)";
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 3 vạch dữ liệu ngang nhấp nháy
        for (let k = -1; k <= 1; k++) {
          const barAlpha = 0.4 + 0.5 * Math.abs(Math.sin(worldTime * 0.2 + k * 1.5));
          ctx.strokeStyle = `rgba(255, 255, 255, ${barAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-12, k * 7);
          ctx.lineTo(12, k * 7);
          ctx.stroke();
        }

        // Chữ sắc nét ⚡+3
        ctx.font = "bold 13px Arial";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚡+3", 0, 0);

        ctx.restore();
      }
    }

    function drawMagicFruits() {
      if (selectedMap !== "mysticForest") return;
      const L = getMapLighting(selectedMap);
      for (const f of magicFruits) {
        if (f.x < -60 || f.x > W + 60) continue;
        ctx.save();
        const bob = Math.sin(worldTime * 0.08 + (f.bob || 0)) * 5;
        ctx.translate(f.x, f.y + bob);
        drawGlowSprite("#c084fc", 0, 2, f.radius * 1.75, 0.32);

        // 3 hạt phấn tiên nhỏ quay tròn
        for (let i = 0; i < 3; i++) {
          const fairyAng = worldTime * 0.12 + (i * Math.PI * 2) / 3;
          const fx = Math.cos(fairyAng) * (f.radius + 6);
          const fy = Math.sin(fairyAng) * (f.radius + 6);
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(fx, fy, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hào quang tím hồng mờ
        ctx.fillStyle = "rgba(192, 132, 252, 0.25)";
        ctx.beginPath();
        ctx.arc(0, 2, f.radius + 4, 0, Math.PI * 2);
        ctx.fill();

        // Quả mọng pha lê hình giọt/trái tim (#c084fc -> #db2777)
        const g = ctx.createLinearGradient(0, -f.radius, 0, f.radius + 4);
        g.addColorStop(0, "#c084fc");
        g.addColorStop(1, "#db2777");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, f.radius + 4);
        ctx.bezierCurveTo(-f.radius - 2, 0, -f.radius, -f.radius + 2, 0, -f.radius + 4);
        ctx.bezierCurveTo(f.radius, -f.radius + 2, f.radius + 2, 0, 0, f.radius + 4);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // 2 chấm sáng trắng specular
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-4, -2, 2.2, 0, Math.PI * 2);
        ctx.arc(-2, 3, 1.4, 0, Math.PI * 2);
        ctx.fill();

        // Cuống nâu
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, -f.radius + 4);
        ctx.quadraticCurveTo(2, -f.radius - 4, 0, -f.radius - 6);
        ctx.stroke();

        // 2 chiếc lá xanh phát sáng (#34d399)
        ctx.fillStyle = "#34d399";
        // Lá trái
        ctx.beginPath();
        ctx.moveTo(0, -f.radius - 2);
        ctx.quadraticCurveTo(-6, -f.radius - 6, -8, -f.radius - 3);
        ctx.quadraticCurveTo(-4, -f.radius, 0, -f.radius - 2);
        ctx.fill();
        // Lá phải
        ctx.beginPath();
        ctx.moveTo(0, -f.radius - 2);
        ctx.quadraticCurveTo(6, -f.radius - 6, 8, -f.radius - 3);
        ctx.quadraticCurveTo(4, -f.radius, 0, -f.radius - 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawTimeBubbles() {
      if (selectedMap !== "clockworkRealm") return;
      const L = getMapLighting(selectedMap);
      for (const b of timeBubbles) {
        if (b.x < -80 || b.x > W + 80) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        drawGlowSprite("#38bdf8", 0, 0, b.radius * 1.35, 0.24);

        // Quả cầu xanh lam bán trong suốt
        ctx.fillStyle = "rgba(56, 189, 248, 0.20)";
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, b.radius - 3), -Math.PI * 0.85, -Math.PI * 0.2);
        ctx.stroke();

        // Viền nét đứt xoay chậm
        ctx.save();
        ctx.rotate((worldTime * 0.03) % (Math.PI * 2));
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Đồng hồ cát Hoàng Kim ở tâm: 2 tam giác đối đỉnh
        const hgH = 14;
        const hgW = 10;
        // Tam giác trên
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-hgW, -hgH);
        ctx.lineTo(hgW, -hgH);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fillStyle = "rgba(251, 191, 36, 0.15)";
        ctx.fill();
        ctx.stroke();

        // Cát trong tam giác trên
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(-hgW * 0.6, -hgH + 3);
        ctx.lineTo(hgW * 0.6, -hgH + 3);
        ctx.lineTo(0, -1);
        ctx.closePath();
        ctx.fill();

        // Tam giác dưới
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(hgW, hgH);
        ctx.lineTo(-hgW, hgH);
        ctx.closePath();
        ctx.fillStyle = "rgba(251, 191, 36, 0.15)";
        ctx.fill();
        ctx.stroke();

        // Cát đọng ở đáy tam giác dưới
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(-hgW * 0.75, hgH - 2);
        ctx.lineTo(hgW * 0.75, hgH - 2);
        ctx.lineTo(hgW * 0.35, hgH - 6);
        ctx.lineTo(-hgW * 0.35, hgH - 6);
        ctx.closePath();
        ctx.fill();

        // Dòng cát chảy ở cổ eo
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.lineTo(0, 5);
        ctx.stroke();

        ctx.restore();
      }
    }

    function drawBlackoutOverlay() {
      if (blackoutTimer <= 0) return;
      ctx.save();
      // 1. Lớp tối phủ
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fillRect(0, 0, W, groundY);

      // 2. Viền Neon sáng rực ở khe ống
      for (const pipe of pipes) {
        if (pipe.broken || pipe.x < -pipeWidth || pipe.x > W) continue;
        const bottomY = pipe.gapY + pipe.gap;

        // Mép trên
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pipe.x - 4, pipe.gapY);
        ctx.lineTo(pipe.x + pipeWidth + 4, pipe.gapY);
        ctx.stroke();

        // Mép dưới
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pipe.x - 4, bottomY);
        ctx.lineTo(pipe.x + pipeWidth + 4, bottomY);
        ctx.stroke();
      }

      // 3. Vòng viền Cyan quanh chim
      const effR = (shrinkTimer > 0) ? 11 : bird.radius;
      ctx.strokeStyle = "#06b6d4";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, effR + 6, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Thanh nhiễu glitch ngang chớp ngẫu nhiên
      const seed = Math.sin(worldTime * 0.9);
      if (Math.abs(seed) > 0.25) {
        const barY1 = (Math.abs(Math.sin(worldTime * 1.3)) * (groundY - 60)) + 30;
        const barY2 = (Math.abs(Math.cos(worldTime * 1.7)) * (groundY - 60)) + 30;
        ctx.fillStyle = "rgba(6, 182, 212, 0.45)";
        ctx.fillRect(0, barY1, W, 2.5);
        ctx.fillStyle = "rgba(236, 72, 153, 0.45)";
        ctx.fillRect(0, barY2, W, 1.8);
      }
      ctx.restore();
    }

    function drawSlowMoVignette() {
      if (slowMoTimer <= 0) return;
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, groundY - 6);
      ctx.restore();
    }

    function drawFloatingTexts() {
      if (floatingTexts.length === 0) return;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 12.5px 'Segoe UI', Arial, sans-serif";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
      for (const ft of floatingTexts) {
        const alpha = Math.max(0, Math.min(0.92, ft.life / ft.maxLife));
        ctx.globalAlpha = alpha;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.restore();
    }

    function drawShieldOrbs() {
      const L = getMapLighting(selectedMap);
      for (const orb of shieldOrbs) {
        ctx.save();
        ctx.translate(orb.x, orb.y);
        drawGlowSprite("#10b981", 0, 0, orb.radius * 1.75, 0.34);

        // Thân ngọc tròn
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(0, 0, orb.radius, 0, Math.PI * 2);
        ctx.fill();

        // Viền hòa màu + catchlight
        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, orb.radius - 2.2), -Math.PI * 0.85, -Math.PI * 0.1);
        ctx.stroke();

        // Biểu tượng khiên trắng bên trong
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(6, -4);
        ctx.lineTo(5, 3);
        ctx.lineTo(0, 7);
        ctx.lineTo(-5, 3);
        ctx.lineTo(-6, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function drawBounceCaps() {
      if (selectedMap !== "mysticForest") return;
      const L = getMapLighting(selectedMap);
      for (const cap of bounceCaps) {
        ctx.save();
        ctx.translate(cap.x, cap.y);
        const sq = cap.squish || 0;
        ctx.fillStyle = L.contactShadow;
        ctx.beginPath();
        ctx.ellipse(0, 16, cap.radius * 0.72, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.scale(1 + sq * 0.3, 1 - sq * 0.4);
        drawGlowSprite("#2dd4bf", 0, -cap.radius * 0.45, cap.radius * 1.4, 0.28);

        // Thân nấm kem ngắn
        ctx.fillStyle = "#fef3c7";
        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-7, 0, 14, 16, 4);
        else ctx.rect(-7, 0, 14, 16);
        ctx.fill();
        ctx.stroke();

        // Mũ nấm vòm tím-xanh ngọc
        const grad = ctx.createLinearGradient(-cap.radius, -cap.radius, cap.radius, 0);
        grad.addColorStop(0, "#8b5cf6");
        grad.addColorStop(1, "#2dd4bf");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, cap.radius, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // 3 chấm sáng tròn phía trên
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -14, 3.5, 0, Math.PI * 2);
        ctx.arc(-12, -7, 2.5, 0, Math.PI * 2);
        ctx.arc(12, -7, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawMetroTickets() {
      const L = getMapLighting(selectedMap);
      for (const t of metroTickets) {
        drawGlowSprite("#4ade80", t.x, t.y, t.radius * 1.9, 0.36);
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(Math.sin(t.rot) * 0.16);
        ctx.fillStyle = "#16a34a";
        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 2.0;
        roundedRect(-14, -10, 28, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        roundedRect(-12, -8, 24, 16, 4);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+3★", 0, 1);
        ctx.restore();
      }
    }

    function drawPendulums() {
      if (selectedMap !== "clockworkRealm") return;
      const L = getMapLighting(selectedMap);
      for (const p of pendulums) {
        if (p.broken) continue;
        const ang = Math.sin(p.phase) * 0.65;
        const bobX = p.anchorX + Math.sin(ang) * p.len;
        const bobY = p.anchorY === 0 ? p.anchorY + Math.cos(ang) * p.len : p.anchorY - Math.cos(ang) * p.len;

        ctx.save();
        // Dây treo đồng
        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(p.anchorX, p.anchorY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Quả lắc tròn viền vàng đồng & catchlight
        ctx.translate(bobX, bobY);
        drawGlowSprite("#f59e0b", 0, 0, p.bobRadius * 1.7, 0.32);

        const bg = ctx.createRadialGradient(-4, -4, 2, 0, 0, p.bobRadius);
        bg.addColorStop(0, "#fde047");
        bg.addColorStop(0.55, "#d97706");
        bg.addColorStop(1, "#78350f");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, p.bobRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = L.shadowInk;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.strokeStyle = L.rimLight;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, p.bobRadius - 2.2), -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();

        // Ngôi sao 4 cánh ở tâm
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(2, -2);
        ctx.lineTo(7, 0);
        ctx.lineTo(2, 2);
        ctx.lineTo(0, 7);
        ctx.lineTo(-2, 2);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-2, -2);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }


    function getBriefingData() {
      if (selectedMode === "roguelike") {
        return {
          title: "CHẾ ĐỘ ROGUELIKE",
          accent: "#a855f7",
          bullets: [
            "• Chọn 1 trong 3 Thẻ từ bộ 16 Thẻ tinh gọn (tối đa 6 ô).",
            "• Ghép 2 Thẻ cùng cặp để Tự Động Dung Hợp thành 1 trong 8 Thẻ Thần Thoại.",
            "• Bản đồ chỉ thay đổi giao diện (không có bẫy map) • Nhấn ⏸ để xem Thẻ."
          ]
        };
      }

      if (selectedMode === "bossRaid") {
        return {
          title: "CHẾ ĐỘ SĂN BOSS",
          accent: "#ef4444",
          bullets: [
            "• Tự động bắn đạn mang hiệu ứng riêng của Skin.",
            "• Ngọc Xung Kích tung Tuyệt Chiêu, STUN Boss khi gồng.",
            "• Lướt sát đạn (GRAZE) bắn x2, ăn Ngọc Khiên hộ mệnh."
          ]
        };
      }

      if (selectedMode === "tapGlide") {
        return {
          title: "CHẾ ĐỘ VƯỢT HẦM • " + getMap().name.toUpperCase(),
          accent: "#22d3ee",
          bullets: [
            "👆 Nhấn nhanh chỉnh độ cao; nhấn GIỮ (>0.1s) để lướt phẳng cực êm.",
            "✨ Bản đồ này: " + (TAP_GLIDE_MAP_TWISTS[selectedMap] || TAP_GLIDE_MAP_TWISTS.default),
            "⚡ Ăn hết Vòng trong 1 hầm thưởng Hoàn Hảo (+3Đ, +2/+3 xu)."
          ]
        };
      }

      if (selectedMode === "diveBounce") {
        return {
          title: "BẬT NẢY • BOUNCEMASTERS (1 CHẠM)",
          accent: "#38bdf8",
          bullets: [
            "💥 Canh nòng Đại Bác quét vào cung vàng & CHẠM để khai hỏa thật xa!",
            "👇 Khi bay, CHẠM để Bổ Nhào cắm xuống Bạt Nhảy riêng của từng Map tăng tốc & Combo.",
            "🚀 Cưỡi Tên Lửa Siêu Thanh húc vỡ Vật Cản (+15m), mở Rương Rớt Xu & bấm ⚙ Nâng Cấp."
          ]
        };
      }

      const mapBriefings = {
        default: {
          title: "MẶC ĐỊNH",
          accent: "#4ade80",
          bullets: [
            "• Ống nước xanh chuẩn gốc, nhịp bay cân bằng.",
            "• Ăn xu vàng trên đường bay để mở khóa " + skinOrder.length + " Skin.",
            "• Chạm mốc 20, 40... điểm mở Cổng Thưởng 3 tầng (mốc 100 mở Jackpot x3)."
          ]
        },
        hell: {
          title: "ĐỊA NGỤC",
          accent: "#f97316",
          bullets: [
            "• Nhũ đá dung nham di chuyển lên xuống liên tục.",
            "• Luồng khí nóng dưới đất đẩy chim bay vọt lên.",
            "• Xu Lửa có giá trị x2 ví xu."
          ]
        },
        heaven: {
          title: "THIÊN ĐƯỜNG",
          accent: "#38bdf8",
          bullets: [
            "• Trọng lực nhẹ hơn, đường bay bồng bềnh êm ái.",
            "• Khởi đầu có sẵn 1 Khiên Miễn Tử tự phá trụ khi va chạm.",
            "• Bay qua Vòng Gió Thiên Thần kích hoạt Nam Châm hút xu."
          ]
        },
        abyssalSea: {
          title: "ĐÁY ĐẠI DƯƠNG",
          accent: "#06b6d4",
          bullets: [
            "• Lực nổi dưới nước giúp chim rơi chậm, hải lưu đổi tốc độ theo nhịp.",
            "• Đàn cá ngược chiều gây nhiễu tầm nhìn (không gây sát thương).",
            "• Vỗ cánh để làm đàn cá giật mình dạt ra khỏi tầm mắt."
          ]
        },
        spaceStation: {
          title: "TRẠM KHÔNG GIAN",
          accent: "#a855f7",
          bullets: [
            "• Cổng Gia Tốc bật Lướt Lượng Tử (+2đ/trụ, phá thiên thạch).",
            "• Giữ nguyên lực bay chuẩn, chỉ tăng nhẹ tốc độ.",
            "• Né Thiên Thạch theo tia laser đỏ cảnh báo 1.2s."
          ]
        },
        cyberCity: {
          title: "CYBERPUNK",
          accent: "#ec4899",
          bullets: [
            "• Cổng Dữ Liệu kích hoạt Lướt Xuyên 3 Trụ (+3đ).",
            "• Nhiễu Mất Điện 2.5s chỉ giữ lại viền Neon miệng trụ.",
            "• Bám theo vạch sáng Cyan/Hồng để bay an toàn."
          ]
        },
        mysticForest: {
          title: "RỪNG MA THUẬT",
          accent: "#10b981",
          bullets: [
            "• Hoa Ăn Thịt co bóp khe bay (viền cam báo hiệu sắp khép nhỏ).",
            "• Ăn Quả Mọng Pha Lê thu nhỏ chim 30% trong 4 giây.",
            "• Rơi thấp chạm Nấm Đàn Hồi sẽ bật vọt lên an toàn & thưởng +2 xu."
          ]
        },
        clockworkRealm: {
          title: "VƯƠNG QUỐC THỜI KHÔNG",
          accent: "#eab308",
          bullets: [
            "• Bay vào Vùng Đồng Hồ Cát bật Slow-Mo làm chậm thời gian 45%.",
            "• Né Con Lắc Hoàng Kim đung đưa giữa các trụ đồng hồ.",
            "• Ăn 3 Vùng Thời Gian (hoặc mỗi 15đ) tích 1 Ấn Tua Ngược cứu mạng."
          ]
        },
        metroStreet: {
          title: "ĐẠI LỘ MÙA THU",
          accent: "#ea580c",
          bullets: [
            "• Đèn Giao Thông luân phiên Xanh – Vàng – Đỏ trên trụ cầu & widget HUD.",
            "• Đèn Xanh: bay nhanh +18% & vượt trụ thưởng +2 điểm (x2 xu ở Vượt Hầm).",
            "• Đèn Đỏ chậm nhịp -18%; ăn Vé Metro nhận +3 xu & bật nhanh Đèn Xanh."
          ]
        }
      };

      return mapBriefings[selectedMap] || mapBriefings.default;
    }

    function wrapTextLines(text, maxWidth, font) {
      ctx.save();
      if (font) ctx.font = font;
      const words = text.split(" ");
      const lines = [];
      let currentLine = words[0] || "";

      for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + " " + word).width;
        if (width <= maxWidth) {
          currentLine += " " + word;
        } else {
          lines.push(currentLine);
          currentLine = word;
        }
      }
      if (currentLine) {
        lines.push(currentLine);
      }
      ctx.restore();
      return lines;
    }

    function drawReadyOverlay() {
      if (rogueWaitingResume) {
        drawHUD();
        const isPC = W >= 620;
        const pillW = Math.min(isPC ? 360 : 316, W - 28);
        const pillH = 62;
        const pillX = Math.round((W - pillW) / 2);
        const pillY = Math.min(groundY - 76, H - 140);
        const pulse = 0.72 + Math.sin(worldTime * 0.14) * 0.28;

        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        roundedRect(pillX, pillY, pillW, pillH, 16);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 14px Arial";
        ctx.fillText("TẦNG " + rogueFloor + " SẴN SÀNG", W / 2, pillY + 21);

        ctx.globalAlpha = pulse;
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 13px Arial";
        ctx.fillText(isPC ? "Chạm / Space để bay tiếp" : "Chạm màn hình để bay tiếp", W / 2, pillY + 43);
        ctx.restore();
        return;
      }

      drawHudButton(16, "⌂");

      const data = getBriefingData();
      const isPC = W >= 620;
      const cardW = isPC ? 480 : Math.min(376, W - 28);
      const cardX = Math.round((W - cardW) / 2);
      const isDual = !!skins[equippedSkin]?.dualForm;
      const cardH = isDual ? 340 : 310;
      const cardY = H < 640 ? Math.max(64, Math.round((H - cardH - 58) / 2)) : (isPC ? 120 : 105);

      ctx.save();

      // Card Background & Border (crisp vector)
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      roundedRect(cardX, cardY, cardW, cardH, 18);
      ctx.fill();

      ctx.strokeStyle = data.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // 1. Nhãn nhỏ phía trên
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CHUẨN BỊ CẤT CÁNH  •  CẤP ĐỘ: " + getLevel().name.toUpperCase(), cardX + cardW / 2, cardY + 28);

      // 2. Tiêu đề lớn
      ctx.fillStyle = data.accent;
      ctx.font = "bold 22px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(data.title, cardX + cardW / 2, cardY + 54);

      // 3. Đường kẻ ngang phân tách
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 22, cardY + 74);
      ctx.lineTo(cardX + cardW - 22, cardY + 74);
      ctx.stroke();

      // 4. 3 dòng cơ chế tự động xuống dòng
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = "13px Arial";
      ctx.fillStyle = "#f1f5f9";
      let curY = cardY + 90;
      const maxTextW = cardW - 44;

      for (const bullet of data.bullets) {
        const lines = wrapTextLines(bullet, maxTextW, "13px Arial");
        for (const line of lines) {
          ctx.fillText(line, cardX + 22, curY);
          curY += 19;
        }
        curY += 7;
      }

      // 5. Khung pill vàng nếu skin có dualForm
      if (isDual) {
        const pillY = cardY + cardH - 38;
        const pillW = cardW - 44;
        const pillX = cardX + 22;
        ctx.fillStyle = "rgba(253, 224, 71, 0.12)";
        roundedRect(pillX, pillY, pillW, 26, 13);
        ctx.fill();

        ctx.strokeStyle = "rgba(253, 224, 71, 0.4)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#fde047";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✨ Skin 2 Dạng: Nhấn E hoặc chạm 2 ngón để biến hình!", cardX + cardW / 2, pillY + 13);
      }

      // 6. Dòng nhắc hành động nhấp nháy
      const promptAlpha = 0.775 + Math.sin(worldTime * 0.12) * 0.225;
      ctx.save();
      ctx.globalAlpha = Math.max(0.55, Math.min(1.0, promptAlpha));
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("NHẤN SPACE HOẶC CHẠM MÀN HÌNH ĐỂ BẮT ĐẦU", W / 2, cardY + cardH + 28);
      ctx.restore();

      // 7. Dòng phụ nhỏ
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Nhấn ESC hoặc ⌂ để quay lại Menu", W / 2, cardY + cardH + 50);
      ctx.restore();

      ctx.restore();
    }

    function draw() {
      ctx.setTransform(canvasRenderScale, 0, 0, canvasRenderScale, 0, 0);

      ctx.save();
      if (screenShake > 0.2) {
        const sx = (Math.random() - 0.5) * screenShake;
        const sy = (Math.random() - 0.5) * screenShake;
        ctx.translate(sx, sy);
      }

      const mapMech = window.RogueCore.isMapMechanicActive(selectedMode);

      drawBackground();
      if (mapMech) drawFish("bg");
      drawSpeedLines();

      if (selectedMode === "diveBounce" && diveCamY < -20) {
        ctx.save();
        const skyFade = Math.min(0.45, Math.abs(diveCamY) / 900);
        ctx.fillStyle = "rgba(15, 23, 42, " + skyFade.toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        for (let i = 0; i < 4; i++) {
          const cx = ((W + 120) - ((worldTime * (1.2 + i * 0.35) + i * 110) % (W + 140)));
          const cy = ((75 + i * 110 - diveCamY * 0.35) % (H + 60)) - 30;
          roundedRect(cx - 28, cy, 56, 16, 8);
          ctx.fill();
        }
        ctx.restore();
      }

      if (selectedMode === "diveBounce") {
        ctx.save();
        ctx.translate(bird.x, H);
        ctx.scale(diveCamZoom, diveCamZoom);
        ctx.translate(-bird.x - diveCamLeadX, -H - diveCamY);
      }

      if (selectedMode === "bossRaid") {
        drawBoss();
        drawBossProjectiles();
        drawPlayerProjectiles();
        drawShockGems();
        drawShieldOrbs();
      } else if (selectedMode === "tapGlide") {
        if (selectedMap === "cyberCity" && tunnelGlitchTimer > 0) {
          ctx.fillStyle = "rgba(5, 8, 22, 0.58)";
          ctx.fillRect(0, 0, W, groundY);
        }
        drawGusts();
        drawTunnels();
      } else if (selectedMode === "diveBounce") {
        drawDiveBounce();
      } else {
        for (const pipe of pipes) {
          drawPipe(pipe);
        }

        if (mapMech) {
          drawWindRings();
          drawHyperGates();
          drawMeteors();
          drawWarpGates();
          drawMagicFruits();
          drawTimeBubbles();
          drawBounceCaps();
          drawPendulums();
          if (selectedMap === "metroStreet") drawMetroTickets();
        }

        if (selectedMode === "roguelike") {
          // Vẽ Cầu Linh Hồn (ghostTrail) với glow mềm và vệt đuôi ngắn
          for (const orb of rogueGhostOrbs) {
            const alpha = Math.max(0, Math.min(1, orb.life / orb.maxLife));
            drawGlowSprite("#67e8f9", orb.x, orb.y, orb.radius * 2.1, alpha * 0.48);
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.lineCap = "round";
            ctx.strokeStyle = "rgba(165, 243, 252, " + (alpha * 0.45).toFixed(3) + ")";
            ctx.lineWidth = Math.max(1.5, orb.radius * 0.55);
            ctx.beginPath();
            ctx.moveTo(orb.x, orb.y);
            ctx.lineTo(orb.x - 10, orb.y);
            ctx.stroke();

            ctx.fillStyle = "rgba(255, 255, 255, " + (alpha * 0.85).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, Math.max(2, orb.radius * 0.42), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Vẽ Lưỡi Đao Phóng (mythicBladeStorm) + vệt xé gió
          for (const blade of rogueThrownBlades) {
            const bR = blade.radius || 10;
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.lineCap = "round";
            const tGrad = ctx.createLinearGradient(blade.x - 28, blade.y, blade.x, blade.y);
            tGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
            tGrad.addColorStop(1, "rgba(224, 242, 254, 0.72)");
            ctx.strokeStyle = tGrad;
            ctx.lineWidth = bR * 0.55;
            ctx.beginPath();
            ctx.moveTo(blade.x - 28, blade.y);
            ctx.lineTo(blade.x, blade.y);
            ctx.stroke();
            ctx.restore();

            drawEnergyShuriken(blade.x, blade.y, bR, blade.rot || 0, "#38bdf8");
          }
        }

        if (selectedMode === "roguelike" && playerProjectiles.length > 0) {
          drawPlayerProjectiles();
        }

        for (const coin of coins) {
          drawCoin(coin);
        }
      }

      drawSuckedObjects();
      drawParticles();
      if (selectedMode === "diveBounce" && diveCamZoom < 0.995) {
        const visGround = getDiveVisibleWorldBounds();
        const kStart = Math.floor(visGround.left / W);
        const kEnd = Math.floor(visGround.right / W);
        for (let k = kStart; k <= kEnd; k++) {
          ctx.save();
          ctx.translate(k * W, 0);
          drawGround();
          ctx.restore();
        }
      } else {
        drawGround();
      }

      if (mapMech && selectedMap === "cyberCity" && blackoutTimer > 0) {
        drawBlackoutOverlay();
      }
      if (mapMech && selectedMap === "clockworkRealm" && slowMoTimer > 0) {
        drawSlowMoVignette();
      }

      if (bonusPhase === "portal") {
        drawPortalWall();
      }

      if (state !== "dying" && state !== "over") {
        drawBird();
      } else if (state === "dying" && deathBird && deathBird.alpha > 0) {
        ctx.save();
        ctx.globalAlpha = deathBird.alpha;
        drawBirdAt(deathBird.x, deathBird.y, deathBird.scale, deathBird.rot, equippedSkin);
        if (deathBird.mode === "vaporize") {
          ctx.fillStyle = (Math.floor(Date.now() / 50) % 2 === 0) ? "rgba(255, 255, 255, 0.45)" : "rgba(239, 68, 68, 0.45)";
          ctx.beginPath();
          ctx.ellipse(deathBird.x, deathBird.y, 22 * deathBird.scale, 16 * deathBird.scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (mapMech) drawFish("fg");
      drawFloatingTexts();

      if (selectedMode === "diveBounce") {
        ctx.restore();
        drawDiveBounceRadar();
      }

      if (bonusPhase === "active") {
        drawBonusTint();
      }

      if (portalFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${portalFlash * 0.72})`;
        ctx.fillRect(0, 0, W, H);
      }

      if (transformFlash > 0 || postFxPulse > 0) {
        drawPostFxPulse();
      }

      if (deathFlash > 0.01) {
        ctx.fillStyle = "rgba(255, 255, 255, " + (deathFlash * 0.28) + ")";
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();

      if (state === "menu") {
        drawMenu();
      } else if (state === "shop") {
        drawShop();
      } else if (state === "ready") {
        drawReadyOverlay();
      } else if (state === "rogueDraft") {
        drawRogueDraft();
      } else if (state === "playing" || state === "dying") {
        drawHUD();
        if (selectedMode === "diveBounce") {
          drawDiveUpgradeControls();
          drawDiveUpgradeModal();
        }
        if (bonusPhase === "active") {
          drawBonusUI();
        }
      } else if (state === "over") {
        drawHUD();
        drawGameOver();
        if (selectedMode === "diveBounce") {
          drawDiveUpgradeControls();
          drawDiveUpgradeModal();
        }
      }

      if (unlockBanner) {
        drawUnlockBanner();
      }

      if (needsDiveLandscapeRotate()) {
        drawDiveRotateOverlay();
      }
    }

    function drawUnlockBanner() {
      if (!unlockBanner) return;

      const timer = unlockBanner.timer;
      const slide = Math.min(1, (210 - timer) / 20);
      const alpha = Math.min(1, timer / 30);
      const targetY = 64;
      const startY = -50;
      const curY = startY + (targetY - startY) * Math.sin(slide * Math.PI * 0.5);

      const banW = 320;
      const banH = 46;
      const banX = Math.round((W - banW) / 2);

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      roundedRect(banX, curY, banW, banH, 12);
      ctx.fill();

      ctx.strokeStyle = unlockBanner.color || "#fde047";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      ctx.fillStyle = unlockBanner.color || "#fde047";
      ctx.font = "bold 13px Arial";
      ctx.fillText(unlockBanner.title, W / 2, curY + 19);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "11px Arial";
      ctx.fillText(unlockBanner.sub, W / 2, curY + 36);

      ctx.restore();
    }

    function drawPauseOverlay() {
      ctx.save();
      ctx.fillStyle = "rgba(10, 18, 30, 0.76)";
      ctx.fillRect(0, 0, W, H);

      const isRogue = (selectedMode === "roguelike");
      const boxW = Math.min(isRogue ? 430 : 380, W - 28);
      const boxH = isRogue ? 330 : 160;
      const boxX = Math.round((W - boxW) / 2);
      const boxY = isRogue ? 175 : 245;

      // Khung Pause chính
      ctx.fillStyle = "#10243be8";
      roundedRect(boxX, boxY, boxW, boxH, 18);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Tiêu đề
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 23px Arial";
      ctx.fillText("⏸ TẠM DỪNG", W / 2, boxY + 26);

      if (isRogue) {
        // Hàng icon các ô thẻ đang sở hữu (mỗi ô 46x46px)
        roguePauseCardBounds = [];
        const activeKeys = Object.keys(rogueStacks).filter(k => rogueStacks[k] > 0);

        if (activeKeys.length === 0) {
          ctx.fillStyle = "#94a3b8";
          ctx.font = "italic 13px Arial";
          ctx.fillText("Chưa sở hữu thẻ nâng cấp nào", W / 2, boxY + 70);
        } else {
          const slotSize = 46;
          const slotGap = 8;
          const totalSlotsW = activeKeys.length * slotSize + (activeKeys.length - 1) * slotGap;
          let curX = Math.round((W - totalSlotsW) / 2);
          const curY = boxY + 48;

          for (const cid of activeKeys) {
            const card = ROGUE_CARDS[cid] || ROGUE_MYTHIC_CARDS[cid];
            if (!card) continue;
            roguePauseCardBounds.push({ id: cid, x: curX, y: curY, w: slotSize, h: slotSize });

            const isSelected = (inspectedRogueCardId === cid);
            const isMythic = card.tier === "mythic";
            const tierColor = isMythic ? "#fde047" : (card.tier === "legendary" ? "#f59e0b" : (card.tier === "rare" ? "#a855f7" : "#38bdf8"));

            // Nền ô thẻ
            ctx.fillStyle = isSelected ? "rgba(30, 58, 138, 0.95)" : "rgba(15, 23, 42, 0.9)";
            roundedRect(curX, curY, slotSize, slotSize, 8);
            ctx.fill();

            // Viền ô thẻ
            ctx.strokeStyle = isSelected ? "#fde047" : tierColor;
            ctx.lineWidth = isSelected ? 2.5 : 1.5;
            roundedRect(curX, curY, slotSize, slotSize, 8);
            ctx.stroke();

            // Icon
            ctx.font = "22px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(card.icon || "🎴", curX + slotSize / 2, curY + slotSize / 2 - 2);

            // Cấp xN
            const curLv = rogueStacks[cid] || 1;
            ctx.fillStyle = isSelected ? "#ffffff" : "#fde047";
            ctx.font = "bold 10.5px Arial";
            ctx.textAlign = "right";
            ctx.textBaseline = "bottom";
            ctx.fillText("x" + curLv, curX + slotSize - 4, curY + slotSize - 3);

            curX += slotSize + slotGap;
          }

          // Khung mô tả chi tiết ở nửa dưới bảng Pause
          const descY = boxY + 104;
          const descW = boxW - 24;
          const descX = boxX + 12;
          const descH = 158;

          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          roundedRect(descX, descY, descW, descH, 12);
          ctx.fill();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          const targetCard = (inspectedRogueCardId && (ROGUE_CARDS[inspectedRogueCardId] || ROGUE_MYTHIC_CARDS[inspectedRogueCardId]))
            || (activeKeys.length > 0 ? (ROGUE_CARDS[activeKeys[0]] || ROGUE_MYTHIC_CARDS[activeKeys[0]]) : null);

          if (targetCard) {
            const isMythic = targetCard.tier === "mythic";
            const tierColor = isMythic ? "#fde047" : (targetCard.tier === "legendary" ? "#f59e0b" : (targetCard.tier === "rare" ? "#a855f7" : "#38bdf8"));
            const tierName = isMythic ? "COMBO THỨC TỈNH" : (targetCard.tier === "legendary" ? "HUYỀN THOẠI" : (targetCard.tier === "rare" ? "HIẾM" : "THƯỜNG"));
            const curLv = rogueStacks[targetCard.id] || 1;
            const maxLvStr = targetCard.maxStack ? "/Lv." + targetCard.maxStack : "";

            // Tên thẻ + Tier (xuống dòng trên màn hình hẹp kể cả mobile W=420 để tránh chồng chữ)
            const isCompactHeader = descW < 380;
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillStyle = tierColor;
            ctx.font = "bold 13.5px Arial";
            ctx.fillText(targetCard.icon + " " + targetCard.name, descX + 10, descY + 10);

            ctx.fillStyle = "#fde047";
            ctx.font = "bold 10.5px Arial";
            if (isCompactHeader) {
              ctx.textAlign = "left";
              ctx.fillText("[" + tierName + "]  Lv." + curLv + maxLvStr, descX + 10, descY + 29);
            } else {
              ctx.textAlign = "right";
              ctx.fillText("[" + tierName + "]  Lv." + curLv + maxLvStr, descX + descW - 10, descY + 11);
            }

            // Mô tả chi tiết tự xuống dòng
            ctx.textAlign = "left";
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "12px Arial";
            const maxTextW = descW - 20;
            const words = targetCard.desc.split(" ");
            let line = "";
            let textY = descY + (isCompactHeader ? 48 : 34);
            for (let n = 0; n < words.length; n++) {
              const testLine = line + words[n] + " ";
              const metrics = ctx.measureText(testLine);
              if (metrics.width > maxTextW && n > 0) {
                ctx.fillText(line, descX + 10, textY);
                line = words[n] + " ";
                textY += 18;
              } else {
                line = testLine;
              }
            }
            ctx.fillText(line, descX + 10, textY);

            // Nếu là Mythic, hiển thị công thức combo ghép
            if (isMythic && targetCard.requires) {
              const r1 = ROGUE_CARDS[targetCard.requires[0]]?.name || targetCard.requires[0];
              const r2 = ROGUE_CARDS[targetCard.requires[1]]?.name || targetCard.requires[1];
              ctx.fillStyle = "#fde047";
              ctx.font = "italic 11px Arial";
              ctx.fillText("Ghép bởi: " + r1 + " + " + r2, descX + 10, descY + descH - 18);
            }
          } else {
            ctx.fillStyle = "#94a3b8";
            ctx.font = "italic 12px Arial";
            ctx.textAlign = "center";
            ctx.fillText("Chạm vào ô thẻ phía trên để xem mô tả chi tiết", W / 2, descY + descH / 2);
          }
        }

        // Nút ▶ TIẾP TỤC ở đáy bảng Pause
        const resumeBtnW = 160;
        const resumeBtnH = 38;
        const resumeBtnX = Math.round((W - resumeBtnW) / 2);
        const resumeBtnY = boxY + boxH - 48;
        pauseResumeBtnBounds = { x: resumeBtnX, y: resumeBtnY, w: resumeBtnW, h: resumeBtnH };

        ctx.fillStyle = "#0284c7";
        roundedRect(resumeBtnX, resumeBtnY, resumeBtnW, resumeBtnH, 12);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px Arial";
        ctx.fillText("▶ TIẾP TỤC", W / 2, resumeBtnY + resumeBtnH / 2);

      } else {
        // Bảng Pause thường
        ctx.fillStyle = "#bae6fd";
        ctx.font = "bold 14px Arial";
        ctx.fillText("Nhấn P, Space hoặc bấm nút bên dưới", W / 2, boxY + 68);

        const resumeBtnW = 160;
        const resumeBtnH = 38;
        const resumeBtnX = Math.round((W - resumeBtnW) / 2);
        const resumeBtnY = boxY + 102;
        pauseResumeBtnBounds = { x: resumeBtnX, y: resumeBtnY, w: resumeBtnW, h: resumeBtnH };

        ctx.fillStyle = "#0284c7";
        roundedRect(resumeBtnX, resumeBtnY, resumeBtnW, resumeBtnH, 12);
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px Arial";
        ctx.fillText("▶ TIẾP TỤC", W / 2, resumeBtnY + resumeBtnH / 2);
      }

      ctx.restore();
    }

    function drawExitConfirmOverlay() {
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fillRect(0, 0, W, H);

      const cardW = Math.min(340, W - 36);
      const cardH = 176;
      const cardX = Math.round((W - cardW) / 2);
      const cardY = Math.round((H - cardH) / 2);
      exitConfirmCardBounds = { x: cardX, y: cardY, w: cardW, h: cardH };

      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      roundedRect(cardX, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Arial";
      ctx.fillText("Thoát trò chơi?", W / 2, cardY + 42);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "13.5px Arial";
      ctx.fillText("Bạn có muốn thoát game không?", W / 2, cardY + 76);

      const gap = 12;
      const btnW = Math.floor((cardW - 36 - gap) / 2);
      const btnH = 44;
      const btnY = cardY + cardH - 60;
      const stayX = cardX + 18;
      const quitX = stayX + btnW + gap;

      exitConfirmStayBounds = { x: stayX, y: btnY, w: btnW, h: btnH };
      exitConfirmQuitBounds = { x: quitX, y: btnY, w: btnW, h: btnH };

      ctx.fillStyle = "#0ea5e9";
      roundedRect(stayX, btnY, btnW, btnH, 11);
      ctx.fill();
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14.5px Arial";
      ctx.fillText("Ở LẠI", stayX + btnW / 2, btnY + btnH / 2);

      ctx.fillStyle = "#ef4444";
      roundedRect(quitX, btnY, btnW, btnH, 11);
      ctx.fill();
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.fillText("THOÁT", quitX + btnW / 2, btnY + btnH / 2);

      ctx.restore();
    }

    function gameLoop(now) {
      if (!lastTime) lastTime = now;

      const dt = Math.min((now - lastTime) / (1000 / 60), 2);
      lastTime = now;

      if (!isPaused) {
        update(dt);
      }
      draw();

      if (isPaused) {
        drawPauseOverlay();
      }
      if (showExitConfirm) {
        drawExitConfirmOverlay();
      }

      requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame(gameLoop);
