const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

test("test_styles_disables_selection_and_touch_callout", () => {
  const css = fs.readFileSync(path.join(ROOT_DIR, "styles.css"), "utf8");
  assert.ok(css.includes("user-select: none;"), "styles.css must disable user-select");
  assert.ok(css.includes("-webkit-user-select: none;"), "styles.css must disable -webkit-user-select");
  assert.ok(css.includes("-webkit-touch-callout: none;"), "styles.css must disable iOS/Android touch callout");
});

test("test_pc_right_click_and_mobile_back_navigation_runtime", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  assert.ok(gameJs.includes('addEventListener("contextmenu"'), "game.js must handle contextmenu");
  assert.ok(gameJs.includes('event.pointerType === "mouse" && event.button !== 0'), "handlePointer must ignore non-left mouse clicks");
  assert.ok(gameJs.includes('addEventListener("popstate"'), "game.js must handle mobile back via popstate");
  assert.ok(gameJs.includes("history.pushState"), "game.js must arm browser history back trap");

  const noop = () => {};
  const windowListeners = {};
  const docListeners = {};
  const canvasListeners = {};
  const historyCalls = [];

  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 700 };
      return noop;
    },
    set() { return true; }
  });

  const canvas = {
    width: 420, height: 700, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 420, height: 700 }),
    addEventListener: (ev, fn) => { canvasListeners[ev] = fn; }
  };

  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 3,
    navigator: { userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)", maxTouchPoints: 5 },
    location: { protocol: "https:", hostname: "localhost" },
    history: {
      replaceState: (s) => historyCalls.push(["replace", s]),
      pushState: (s) => historyCalls.push(["push", s]),
      go: (n) => historyCalls.push(["go", n])
    },
    addEventListener: (ev, fn) => { windowListeners[ev] = fn; },
    document: {
      getElementById: () => canvas,
      querySelector: () => null,
      addEventListener: (ev, fn) => { docListeners[ev] = fn; },
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: { style: {} }
    },
    AudioContext: function() {
      return {
        state: "suspended",
        resume: () => Promise.resolve(),
        createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        destination: {}
      };
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const rogueCoreCode = fs.readFileSync(path.join(ROOT_DIR, "roguelike-core.js"), "utf8");
  const patchedGame = gameJs.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__navTest = {
      handleBackAction,
      drawExitConfirmOverlay,
      getState: () => ({ state, isPaused, showExitConfirm, roguePreviewMythicId, velocity: bird.velocity }),
      setState: (patch) => {
        if ("state" in patch) state = patch.state;
        if ("isPaused" in patch) isPaused = patch.isPaused;
        if ("showExitConfirm" in patch) showExitConfirm = patch.showExitConfirm;
        if ("roguePreviewMythicId" in patch) roguePreviewMythicId = patch.roguePreviewMythicId;
      }
    };\n`
  );

  vm.runInContext(rogueCoreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patchedGame, sandbox, { filename: "game.js" });

  // 1. PC right-click contextmenu is suppressed & does not trigger flap/click
  assert.ok(typeof docListeners.contextmenu === "function", "contextmenu listener must be registered");
  let contextPrevented = false;
  docListeners.contextmenu({ preventDefault: () => { contextPrevented = true; } });
  assert.equal(contextPrevented, true, "Right-click contextmenu must call preventDefault()");

  sandbox.__navTest.setState({ state: "playing" });
  const beforeVel = sandbox.__navTest.getState().velocity;
  canvasListeners.pointerdown({
    pointerId: 1,
    pointerType: "mouse",
    button: 2,
    clientX: 100,
    clientY: 100,
    preventDefault: noop
  });
  assert.equal(sandbox.__navTest.getState().velocity, beforeVel, "Right-click mouse pointerdown must not flap");

  // 2. Back transitions across every previous screen/task
  sandbox.__navTest.setState({ state: "rogueDraft", roguePreviewMythicId: "phoenixCore" });
  sandbox.__navTest.handleBackAction();
  assert.equal(sandbox.__navTest.getState().roguePreviewMythicId, null, "Back must close combo preview modal first");
  assert.equal(sandbox.__navTest.getState().state, "rogueDraft", "Closing preview must remain in rogueDraft");

  sandbox.__navTest.setState({ state: "playing", isPaused: true });
  sandbox.__navTest.handleBackAction();
  assert.equal(sandbox.__navTest.getState().isPaused, false, "Back while paused must resume/unpause");

  sandbox.__navTest.setState({ state: "playing", isPaused: false });
  sandbox.__navTest.handleBackAction();
  assert.equal(sandbox.__navTest.getState().state, "menu", "Back from playing must return to main menu");

  sandbox.__navTest.setState({ state: "shop" });
  sandbox.__navTest.handleBackAction();
  assert.equal(sandbox.__navTest.getState().state, "menu", "Back from shop must return to main menu");

  // 3. Back from main menu opens Exit Confirm modal (via popstate too) instead of quitting
  assert.ok(typeof windowListeners.popstate === "function", "popstate listener must be registered");
  const pushesBefore = historyCalls.filter((c) => c[0] === "push").length;
  windowListeners.popstate();
  assert.equal(sandbox.__navTest.getState().showExitConfirm, true, "Back on main menu must open Exit Confirm overlay");
  const pushesAfter = historyCalls.filter((c) => c[0] === "push").length;
  assert.ok(pushesAfter > pushesBefore, "popstate must re-arm history trap");

  sandbox.__navTest.drawExitConfirmOverlay();
  sandbox.__navTest.handleBackAction();
  assert.equal(sandbox.__navTest.getState().showExitConfirm, false, "Pressing back again closes Exit Confirm overlay");
});

test("test_tall_mobile_pipes_always_reachable", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const rogueCoreCode = fs.readFileSync(path.join(ROOT_DIR, "roguelike-core.js"), "utf8");
  const noop = () => {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 969 };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: 969, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 900 }),
    addEventListener: noop
  };
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 390, innerHeight: 900, devicePixelRatio: 3,
    navigator: { userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)", maxTouchPoints: 5 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => canvas,
      querySelector: () => null,
      createElement: () => canvas,
      addEventListener: noop,
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: { style: {} }
    },
    AudioContext: function() {
      return {
        state: "suspended",
        resume: () => Promise.resolve(),
        createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        destination: {}
      };
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const patched = gameJs.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__pipeTest = {
      samplePipes: () => {
        selectedMode = "classic";
        selectedLevel = "hard";
        startGame();
        pipes = [];
        for (let i = 0; i < 40; i++) addPipe();
        return { H, groundY, birdY: bird.y, pipes: pipes.map(p => ({ gapY: p.gapY, gap: p.gap })) };
      }
    };\n`
  );
  vm.runInContext(rogueCoreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });

  const res = sandbox.__pipeTest.samplePipes();
  assert.ok(res.H > 850, `Expected tall mobile H > 850 (got ${res.H})`);
  assert.ok(
    Math.abs((res.pipes[0].gapY + res.pipes[0].gap / 2) - res.birdY) <= 120,
    "First pipe gap center must stay within 120px of bird.y"
  );

  let minGapY = Infinity;
  let maxGapY = -Infinity;
  for (let i = 0; i < res.pipes.length; i++) {
    minGapY = Math.min(minGapY, res.pipes[i].gapY);
    maxGapY = Math.max(maxGapY, res.pipes[i].gapY);
    if (i > 0) {
      const dy = Math.abs(res.pipes[i].gapY - res.pipes[i - 1].gapY);
      assert.ok(dy <= 175, `Step ${i - 1}->${i} deltaY (${dy.toFixed(1)}px) must be <= 175px`);
    }
  }
  assert.ok(maxGapY - minGapY <= 300, `Overall vertical pipe span (${(maxGapY - minGapY).toFixed(1)}px) must be <= 300px`);
});

test("test_hidden_lobby_bird_icon_unlocks_all_skins_silently", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const rogueCoreCode = fs.readFileSync(path.join(ROOT_DIR, "roguelike-core.js"), "utf8");
  const noop = () => {};
  const canvasListeners = {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 700 };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: 700, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 420, height: 700 }),
    addEventListener: (ev, fn) => { canvasListeners[ev] = fn; }
  };
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 3,
    navigator: { userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)", maxTouchPoints: 5 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => canvas,
      querySelector: () => null,
      createElement: () => canvas,
      addEventListener: noop,
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: { style: {} }
    },
    AudioContext: function() {
      return {
        state: "suspended",
        resume: () => Promise.resolve(),
        createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        destination: {}
      };
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const patched = gameJs.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__unlockTest = {
      getInfo: () => ({
        W, H, state,
        ownedCount: ownedSkins.size,
        totalCount: Object.keys(skins).length,
        unlockBanner,
        floatingCount: floatingTexts.length
      })
    };\n`
  );
  vm.runInContext(rogueCoreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });

  const before = sandbox.__unlockTest.getInfo();
  assert.equal(before.state, "menu");
  assert.ok(before.ownedCount < before.totalCount, "Should start with fewer skins than total");

  const panelX = Math.round(before.W / 2 - 210);
  const clientX = (panelX + 210) * (420 / before.W);
  const clientY = 524 * (700 / before.H);
  canvasListeners.pointerdown({
    pointerId: 1,
    pointerType: "touch",
    button: 0,
    clientX,
    clientY,
    preventDefault: noop
  });

  const after = sandbox.__unlockTest.getInfo();
  assert.equal(after.state, "menu", "Tapping lobby bird must remain silently on menu");
  assert.equal(after.ownedCount, after.totalCount, "Tapping lobby bird must unlock all skins");
  assert.equal(after.unlockBanner, null, "Hidden unlock must not show unlockBanner");
  assert.equal(after.floatingCount, 0, "Hidden unlock must not spawn floatingTexts");
});
