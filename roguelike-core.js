(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.RogueCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_ROGUE_SLOTS = 6;

  const ROGUE_CARDS = {
    // 6 Common
    tinyBird: {
      id: "tinyBird",
      name: "Thu Nhỏ Thân Hình",
      tier: "common",
      maxStack: 3,
      icon: "🐣",
      desc: "Thu nhỏ thân hình & hitbox -10% mỗi cấp (tối đa -30%)."
    },
    megaMagnet: {
      id: "megaMagnet",
      name: "Nam Châm Hút Xu",
      tier: "common",
      maxStack: 2,
      icon: "🧲",
      desc: "Tự động hút xu bán kính 95px (cấp 2: 145px) quanh thân chim."
    },
    featherGravity: {
      id: "featherGravity",
      name: "Lông Vũ Nhẹ Nhàng",
      tier: "common",
      maxStack: 2,
      icon: "🪶",
      desc: "Giảm trọng lực & tốc độ rơi tối đa -12% mỗi cấp."
    },
    grazeCharge: {
      id: "grazeCharge",
      name: "Lướt Sát Tích Năng",
      tier: "common",
      maxStack: 2,
      icon: "✨",
      desc: "Bay sát mép ống nhận +1 xu, giảm hồi chiêu 2s/cấp và phóng tia lửa."
    },
    ghostTrail: {
      id: "ghostTrail",
      name: "Vệt Hồn Tích Xu",
      tier: "common",
      maxStack: 2,
      icon: "👻",
      desc: "Mỗi lần đập cánh thả cầu linh hồn tích tụ xu. Cầu chạm thân trụ sẽ vỡ và cộng +1 xu (cấp 2: +2 xu)."
    },
    luckyDice: {
      id: "luckyDice",
      name: "Xúc Xắc May Mắn",
      tier: "common",
      maxStack: 2,
      icon: "🎲",
      desc: "+10% tỷ lệ bốc thẻ Hiếm/Huyền Thoại mỗi cấp và 25% cơ hội biến xu thành Xu Vàng x3."
    },

    // 5 Rare
    regenShield: {
      id: "regenShield",
      name: "Khiên Tái Tạo",
      tier: "rare",
      maxStack: 2,
      icon: "🛡️",
      desc: "Mỗi 18s (cấp 2: 12s) tự hồi 1 khiên. Cấp 2: khi khiên vỡ miễn thương 1.2s và nổ sóng phá 1 trụ trước."
    },
    pipeBreaker: {
      id: "pipeBreaker",
      name: "Pháo Phá Trụ",
      tier: "rare",
      maxStack: 2,
      icon: "💥",
      desc: "Mỗi 10s (cấp 2: 6.5s) tự bắn phá 1 trụ. Cấp 2: đạn to hơn 35%, xuyên 2 trụ và phá Trụ Bọc Thép."
    },
    chronoSlow: {
      id: "chronoSlow",
      name: "Nhịp Chậm Thời Gian",
      tier: "rare",
      maxStack: 2,
      icon: "⏳",
      desc: "Giảm tốc độ trôi ống -12% mỗi cấp."
    },
    riskReward: {
      id: "riskReward",
      name: "Mạo Hiểm Sinh Lời",
      tier: "rare",
      maxStack: 1,
      icon: "🎲",
      desc: "Khe ống hẹp đi -14px nhưng nhân đôi (x2) toàn bộ xu nhặt được."
    },
    sawbladeOrbit: {
      id: "sawbladeOrbit",
      name: "Luân Đao Hộ Thể",
      tier: "rare",
      maxStack: 2,
      icon: "⚙️",
      desc: "1-2 lưỡi cưa xoay quanh chim, tự động gọt rộng khe ống khi áp sát."
    },

    // 5 Legendary
    phaseDash: {
      id: "phaseDash",
      name: "Xuyên Không Hư Vô",
      tier: "legendary",
      maxStack: 2,
      icon: "👻",
      desc: "Mỗi 4 trụ vượt qua kích hoạt 2.2s tàng hình. Cấp 2: mỗi trụ bay qua cộng +0.6s và làm nổ tung trụ."
    },
    phoenixRevive: {
      id: "phoenixRevive",
      name: "Hồi Sinh Phượng Hoàng",
      tier: "legendary",
      maxStack: 1,
      icon: "🔥",
      desc: "Cứu mạng 1 lần khi chạm ống/đất: xóa sạch ống, bất tử 1.5s."
    },
    doubleScore: {
      id: "doubleScore",
      name: "Điểm Số Siêu Cấp",
      tier: "legendary",
      maxStack: 1,
      icon: "⭐",
      desc: "Mỗi trụ vượt qua cộng +2 điểm (thay vì +1)."
    },
    midasTouch: {
      id: "midasTouch",
      name: "Bàn Tay Midas",
      tier: "legendary",
      maxStack: 1,
      icon: "👑",
      desc: "Mỗi 5 trụ, biến toàn bộ xu thành Xu Vàng Jackpot x3 và hóa vàng 1 trụ phía trước. Húc vỡ trụ vàng bung 8 xu!"
    },
    mirrorClone: {
      id: "mirrorClone",
      name: "Phân Thân Vệ Sĩ",
      tier: "legendary",
      maxStack: 1,
      icon: "👥",
      desc: "Tạo 1 phân thân bay song song. Phân thân sẽ hi sinh đỡ 1 đòn chí mạng cho bạn và tự hồi sinh sau 14s."
    }
  };

  const ROGUE_MYTHIC_CARDS = {
    mythicFortress: {
      id: "mythicFortress",
      name: "Pháo Đài Bất Diệt",
      tier: "mythic",
      maxStack: 1,
      icon: "🏰",
      requires: ["regenShield", "pipeBreaker"],
      desc: "Khiên hồi hoặc vỡ xả chùm 3 đạn xuyên phá quét sạch trụ trước mặt."
    },
    mythicPhantomSpeed: {
      id: "mythicPhantomSpeed",
      name: "Ảnh Thần Tốc Độ",
      tier: "mythic",
      maxStack: 1,
      icon: "⚡",
      requires: ["phaseDash", "tinyBird"],
      desc: "Lúc Xuyên Không tăng 1.45x tốc độ, sinh dư ảnh dày đặc và nhận x3 điểm/trụ."
    },
    mythicBladeStorm: {
      id: "mythicBladeStorm",
      name: "Bão Kiếm Hộ Thể",
      tier: "mythic",
      maxStack: 1,
      icon: "🌀",
      requires: ["sawbladeOrbit", "grazeCharge"],
      desc: "Tăng 50% bán kính Luân Đao; mỗi cú GRAZE phóng 1 phi đao phá trụ bọc thép."
    },
    mythicGoldstorm: {
      id: "mythicGoldstorm",
      name: "Cơn Lốc Hoàng Kim",
      tier: "mythic",
      maxStack: 1,
      icon: "🌪️",
      requires: ["megaMagnet", "riskReward"],
      desc: "Nhặt 12 xu kích hoạt 2.5s Lướt Siêu Tốc (1.35x), húc vỡ mọi trụ & x2 xu."
    },
    mythicMidasKing: {
      id: "mythicMidasKing",
      name: "Đế Vương Vận Mệnh",
      tier: "mythic",
      maxStack: 1,
      icon: "👑",
      requires: ["midasTouch", "luckyDice"],
      desc: "50% sinh Trụ Vàng (húc vỡ bung 8 xu x3) + 30% vượt trụ nổ Bạo Kích +3 điểm."
    },
    mythicTimeLord: {
      id: "mythicTimeLord",
      name: "Chúa Tể Thời Không",
      tier: "mythic",
      maxStack: 1,
      icon: "🕰️",
      requires: ["chronoSlow", "featherGravity"],
      desc: "Giảm thêm 10% tốc độ nền; nhặt xu đóng băng ống di chuyển trong 1.5s."
    },
    mythicShadowLegion: {
      id: "mythicShadowLegion",
      name: "Quân Đoàn Ảnh Ảo",
      tier: "mythic",
      maxStack: 1,
      icon: "👥",
      requires: ["mirrorClone", "ghostTrail"],
      desc: "2 Phân Thân đối xứng (2 tầng thế mạng độc lập, hồi 14s) và cả 2 thả cầu linh hồn khi vỗ cánh."
    },
    mythicPhoenixGod: {
      id: "mythicPhoenixGod",
      name: "Phượng Hoàng Tái Thế",
      tier: "mythic",
      maxStack: 1,
      icon: "🔥",
      requires: ["phoenixRevive", "doubleScore"],
      desc: "Tự nạp lại 1 lượt Hồi Sinh sau mỗi 2 Tầng; mỗi lần tái sinh thưởng +15 xu."
    }
  };

  const ROGUE_COMBO_HINTS = Object.values(ROGUE_MYTHIC_CARDS).map(function (m) {
    return [m.requires[0], m.requires[1]];
  });

  const ROGUE_BONUS_CARD = {
    id: "_bonusCoins",
    name: "Rương Thưởng Tầng",
    tier: "common",
    icon: "💎",
    desc: "Nhận ngay +25 xu vào ví và hồi đầy Khiên.",
    maxStack: 999
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function getCardLevel(stacks, mergedStacks, cardId) {
    var s = stacks && stacks[cardId] ? stacks[cardId] : 0;
    var m = mergedStacks && mergedStacks[cardId] ? mergedStacks[cardId] : 0;
    return Math.max(s, m);
  }

  function getUsedSlots(stacks) {
    if (!stacks) return 0;
    return Object.keys(stacks).filter(function (k) {
      return stacks[k] > 0 && k !== "_bonusCoins";
    }).length;
  }

  function getFloorTarget(floor) {
    if (floor <= 2) return 10;
    if (floor <= 4) return 14;
    if (floor <= 6) return 18;
    return 22;
  }

  function canFuseImmediately(stacks, cardId) {
    if (!stacks) return null;
    var mythics = Object.values(ROGUE_MYTHIC_CARDS);
    for (var i = 0; i < mythics.length; i++) {
      var m = mythics[i];
      if (m.requires[0] === cardId && (stacks[m.requires[1]] || 0) > 0) return m;
      if (m.requires[1] === cardId && (stacks[m.requires[0]] || 0) > 0) return m;
    }
    return null;
  }

  function isMapMechanicActive(selectedMode) {
    return selectedMode === "classic";
  }

  function computeSpeedMult(stacks, mergedStacks, opts) {
    var options = opts || {};
    var slowLv = getCardLevel(stacks, mergedStacks, "chronoSlow");
    var mult = 1 - 0.12 * slowLv;
    if (getCardLevel(stacks, mergedStacks, "mythicTimeLord") > 0) {
      mult *= 0.90;
    }
    mult = Math.max(0.70, mult);
    if (options.goldRushActive) {
      mult *= 1.35;
    }
    if (options.phaseActive && getCardLevel(stacks, mergedStacks, "mythicPhantomSpeed") > 0) {
      mult *= 1.45;
    }
    return Number(clamp(mult, 0.70, 1.55).toFixed(4));
  }

  function computeGravityMult(stacks, mergedStacks) {
    var featherLv = getCardLevel(stacks, mergedStacks, "featherGravity");
    var mult = 1 - 0.12 * featherLv;
    return Number(clamp(mult, 0.76, 1.00).toFixed(4));
  }

  function computeRadiusMult(stacks, mergedStacks) {
    var tinyLv = getCardLevel(stacks, mergedStacks, "tinyBird");
    var mult = 1 - 0.10 * tinyLv;
    return Number(clamp(mult, 0.70, 1.00).toFixed(4));
  }

  function rollDraftCards(stacks, mergedStacks, floor, prevIds, rng) {
    var rand = typeof rng === "function" ? rng : Math.random;
    var usedSlots = getUsedSlots(stacks);
    var merged = mergedStacks || {};
    var allBase = Object.values(ROGUE_CARDS);

    var available = allBase.filter(function (c) {
      var cur = (stacks && stacks[c.id]) || 0;
      if (cur >= c.maxStack) return false;
      if ((merged[c.id] || 0) > 0) return false;
      if (usedSlots >= MAX_ROGUE_SLOTS && cur === 0) {
        if (!canFuseImmediately(stacks, c.id)) return false;
      }
      return true;
    });

    if (Array.isArray(prevIds) && prevIds.length > 0 && available.length > 3) {
      var prevSet = {};
      for (var p = 0; p < prevIds.length; p++) prevSet[prevIds[p]] = true;
      var nonPrev = available.filter(function (c) { return !prevSet[c.id]; });
      if (nonPrev.length >= 3) {
        available = nonPrev;
      }
    }

    var wCommon = 0.72, wRare = 0.25, wLegendary = 0.03;
    if (floor >= 5) {
      wCommon = 0.42; wRare = 0.44; wLegendary = 0.14;
    } else if (floor >= 3) {
      wCommon = 0.56; wRare = 0.36; wLegendary = 0.08;
    }

    var diceStacks = getCardLevel(stacks, mergedStacks, "luckyDice");
    if (diceStacks > 0) {
      var boost = 1 + 0.10 * diceStacks;
      wRare *= boost;
      wLegendary *= boost;
      var totalW = wCommon + wRare + wLegendary;
      wCommon /= totalW;
      wRare /= totalW;
      wLegendary /= totalW;
    }

    var pool = available.slice();
    var picked = [];

    while (picked.length < 3 && pool.length > 0) {
      var weights = pool.map(function (c) {
        var baseW = c.tier === "legendary" ? wLegendary : (c.tier === "rare" ? wRare : wCommon);
        var partnerName = null;
        for (var i = 0; i < ROGUE_COMBO_HINTS.length; i++) {
          var pair = ROGUE_COMBO_HINTS[i];
          if (c.id === pair[0] && ((stacks && stacks[pair[1]]) || 0) > 0) {
            partnerName = (ROGUE_CARDS[pair[1]] || {}).name || pair[1];
          } else if (c.id === pair[1] && ((stacks && stacks[pair[0]]) || 0) > 0) {
            partnerName = (ROGUE_CARDS[pair[0]] || {}).name || pair[0];
          }
        }
        if (partnerName) {
          baseW *= 1.12;
        }
        return { card: c, weight: baseW, partnerName: partnerName };
      });

      var sumW = weights.reduce(function (acc, item) { return acc + item.weight; }, 0);
      var rVal = rand() * sumW;
      var selected = weights[0];
      for (var j = 0; j < weights.length; j++) {
        if (rVal <= weights[j].weight) {
          selected = weights[j];
          break;
        }
        rVal -= weights[j].weight;
      }

      var chosen = Object.assign({}, selected.card);
      if (selected.partnerName) {
        chosen.synergyPartnerName = selected.partnerName;
      }
      picked.push(chosen);

      var idx = pool.findIndex(function (c) { return c.id === chosen.id; });
      if (idx !== -1) pool.splice(idx, 1);

      if (chosen.tier === "legendary") {
        var nonLeg = pool.filter(function (c) { return c.tier !== "legendary"; });
        if (nonLeg.length > 0) {
          pool = nonLeg;
        }
      }
    }

    while (picked.length < 3) {
      picked.push(Object.assign({}, ROGUE_BONUS_CARD));
    }

    return picked;
  }

  function applyCardPick(state, card) {
    if (!card || card.id === "_bonusCoins") {
      state.hasShield = true;
      return { fusedMythic: null, bonusAwarded: true };
    }

    if (!state.stacks) state.stacks = {};
    if (!state.mergedStacks) state.mergedStacks = {};

    state.stacks[card.id] = (state.stacks[card.id] || 0) + 1;

    if (card.id === "phoenixRevive") {
      state.hasRevive = true;
    }
    if (card.id === "regenShield" && state.stacks.regenShield === 1) {
      state.hasShield = true;
      state.shieldTimer = 1080;
    }
    if (card.id === "pipeBreaker" && state.stacks.pipeBreaker === 1) {
      state.breakerTimer = 600;
    }
    if (card.id === "mirrorClone") {
      state.cloneAlive = true;
      state.cloneRespawnTimer = 0;
    }

    var fusedMythic = null;
    var mythics = Object.values(ROGUE_MYTHIC_CARDS);
    for (var i = 0; i < mythics.length; i++) {
      var m = mythics[i];
      var reqA = m.requires[0];
      var reqB = m.requires[1];
      if ((state.stacks[reqA] || 0) > 0 && (state.stacks[reqB] || 0) > 0) {
        state.mergedStacks[reqA] = Math.max(state.mergedStacks[reqA] || 0, state.stacks[reqA] || 1);
        state.mergedStacks[reqB] = Math.max(state.mergedStacks[reqB] || 0, state.stacks[reqB] || 1);
        delete state.stacks[reqA];
        delete state.stacks[reqB];
        state.stacks[m.id] = 1;
        fusedMythic = m;

        if (m.id === "mythicShadowLegion") {
          state.cloneAlive = true;
          state.clone2Alive = true;
          state.cloneRespawnTimer = 0;
          state.clone2RespawnTimer = 0;
        }
        break;
      }
    }

    return { fusedMythic: fusedMythic, bonusAwarded: false };
  }

  function resolveLethalHit(hitType, state, pipe) {
    var result = {
      outcome: "die",
      invulnFrames: 0,
      shieldNova: false,
      fortressBurst: false,
      phoenixCoins: 0,
      midasBurst: false
    };

    if (!state) return result;

    if ((state.shieldInvuln || 0) > 0 || (state.phaseTimer || 0) > 0) {
      result.outcome = "ignore";
      return result;
    }

    var stacks = state.stacks || {};
    var merged = state.mergedStacks || {};

    if (hitType === "pipe") {
      var isMidas = pipe && (pipe.isMidasPipe || (pipe.isGold && getCardLevel(stacks, merged, "mythicMidasKing") > 0));
      if ((state.goldRushTimer || 0) > 0 || isMidas) {
        result.outcome = "destroyPipe";
        result.midasBurst = !!isMidas;
        return result;
      }
    }

    if (state.hasShield) {
      var regenLv = getCardLevel(stacks, merged, "regenShield");
      state.hasShield = false;
      result.outcome = "shield";
      result.invulnFrames = regenLv >= 2 ? 72 : 45;
      result.shieldNova = regenLv >= 2;
      result.fortressBurst = getCardLevel(stacks, merged, "mythicFortress") > 0;
      return result;
    }

    var hasClone = getCardLevel(stacks, merged, "mirrorClone") > 0 || getCardLevel(stacks, merged, "mythicShadowLegion") > 0;
    if (hasClone) {
      if (state.cloneAlive) {
        state.cloneAlive = false;
        state.cloneRespawnTimer = 840;
        result.outcome = "clone1";
        result.invulnFrames = 48;
        return result;
      }
      if (getCardLevel(stacks, merged, "mythicShadowLegion") > 0 && state.clone2Alive) {
        state.clone2Alive = false;
        state.clone2RespawnTimer = 840;
        result.outcome = "clone2";
        result.invulnFrames = 48;
        return result;
      }
    }

    if (state.hasRevive) {
      state.hasRevive = false;
      result.outcome = "revive";
      result.invulnFrames = 90;
      result.phoenixCoins = getCardLevel(stacks, merged, "mythicPhoenixGod") > 0 ? 15 : 0;
      return result;
    }

    return result;
  }

  return {
    MAX_ROGUE_SLOTS: MAX_ROGUE_SLOTS,
    ROGUE_CARDS: ROGUE_CARDS,
    ROGUE_MYTHIC_CARDS: ROGUE_MYTHIC_CARDS,
    ROGUE_BONUS_CARD: ROGUE_BONUS_CARD,
    ROGUE_COMBO_HINTS: ROGUE_COMBO_HINTS,
    getCardLevel: getCardLevel,
    getUsedSlots: getUsedSlots,
    getFloorTarget: getFloorTarget,
    canFuseImmediately: canFuseImmediately,
    isMapMechanicActive: isMapMechanicActive,
    computeSpeedMult: computeSpeedMult,
    computeGravityMult: computeGravityMult,
    computeRadiusMult: computeRadiusMult,
    rollDraftCards: rollDraftCards,
    applyCardPick: applyCardPick,
    resolveLethalHit: resolveLethalHit
  };
});
