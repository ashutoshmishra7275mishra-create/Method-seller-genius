const DEFAULT_METHODS = [
  {
    id: "m1",
    title: "Zero-Lag Node.js Web Scraping Pipeline",
    category: "Coding",
    price: 49.99,
    rating: 4.8,
    difficulty: "Medium",
    sales: 124,
    creator: {
      name: "DevGenius",
      avatar: "DG"
    },
    description: "An advanced, concurrency-limited web scraping architecture built on top of Node.js, Puppeteer, and Redis cache. Designed to bypass rate limiting, handle dynamically rendered content, and stream data directly into MongoDB without lag. Includes a boilerplate repo link.",
    steps: [
      {
        title: "Architecture Design & Environment Setup",
        text: "Before writing any code, we need to design a rate-resilient flow. The pipeline consists of a Task Queue (Redis), a Concurrency Worker (Node.js Cluster), and a Storage Layer (MongoDB). To start, let's initialize our project and install the core dependencies: puppeteer-extra, puppeteer-extra-plugin-stealth, and ioredis.",
        code: "npm init -y\nnpm install puppeteer puppeteer-extra puppeteer-extra-plugin-stealth ioredis mongodb dotenv"
      },
      {
        title: "Bypassing Bot Detection with Stealth Plugin",
        text: "Many websites use Cloudflare or Akamai bot protection. We'll configure puppeteer-extra with the stealth plugin. Additionally, we override key navigator characteristics to emulate real Chrome browsers. Let's write our scraper engine class.",
        code: "const puppeteer = require('puppeteer-extra');\nconst StealthPlugin = require('puppeteer-extra-plugin-stealth');\npuppeteer.use(StealthPlugin());\n\nasync function launchBrowser() {\n  return await puppeteer.launch({\n    headless: 'new',\n    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']\n  });\n}"
      },
      {
        title: "Implementing Concurrency Limiting & Task Queues",
        text: "To avoid overloading the target server and getting our IP banned, we create a concurrency queue in Node.js. Using a helper pool pattern, we process requests in chunks of 5 parallel workers, managing failures with back-off retries.",
        code: "class ScrapeQueue {\n  constructor(concurrency = 5) {\n    this.concurrency = concurrency;\n    this.running = 0;\n    this.queue = [];\n  }\n  \n  async add(task) {\n    this.queue.push(task);\n    this.next();\n  }\n  \n  async next() {\n    if (this.running >= this.concurrency || this.queue.length === 0) return;\n    this.running++;\n    const task = this.queue.shift();\n    try {\n      await task();\n    } catch (err) {\n      console.error('Task failed:', err);\n    } finally {\n      this.running--;\n      this.next();\n    }\n  }\n}"
      },
      {
        title: "Writing Data Streamers for MongoDB",
        text: "Instead of collecting all scraped results in memory (which causes heap overflow for large datasets), we open a continuous write stream that flushes data to MongoDB in batches of 100 entries.",
        code: "const { MongoClient } = require('mongodb');\n\nclass DataStreamer {\n  constructor(uri, dbName, collectionName) {\n    this.client = new MongoClient(uri);\n    this.dbName = dbName;\n    this.collectionName = collectionName;\n    this.buffer = [];\n  }\n  \n  async insert(data) {\n    this.buffer.push(data);\n    if (this.buffer.length >= 100) {\n      await this.flush();\n    }\n  }\n  \n  async flush() {\n    if (this.buffer.length === 0) return;\n    const db = this.client.db(this.dbName);\n    await db.collection(this.collectionName).insertMany(this.buffer);\n    this.buffer = [];\n    console.log('Successfully flushed batch of 100 to MongoDB.');\n  }\n}"
      }
    ]
  },
  {
    id: "m2",
    title: "Quant-Trading Protocol: Bollinger Band Reversals",
    category: "Finance",
    price: 99.00,
    rating: 4.9,
    difficulty: "Hard",
    sales: 88,
    creator: {
      name: "QuantWizard",
      avatar: "QW"
    },
    description: "An automated algorithmic trading strategy script written in Python for Pine Script / Backtrader. Uses adaptive Bollinger Bands coupled with Relative Strength Index (RSI) divergences to identify oversold/overbought reversal zones. Backtested with 5 years of historical BTC/USD data, yielding a 240% ROI.",
    steps: [
      {
        title: "Understanding Bollinger Band Divergences",
        text: "The core thesis is simple: when the asset price touches the outer bands (2 Standard Deviations) AND the RSI indicates an oversold (below 30) or overbought (above 70) condition, the probability of a short-term price reversal is maximized. We'll set up standard parameters: Length = 20, StdDev = 2, RSI Length = 14.",
        code: "# Formulating parameters\nlength = 20\nmult = 2.0\nrsi_length = 14\noverbought = 70\noversold = 30"
      },
      {
        title: "Backtrader Strategy Script Setup",
        text: "Let's build a Python backtesting class using Backtrader. We calculate Bollinger Bands and RSI, then write the entry and exit triggers.",
        code: "import backtrader as bt\n\nclass BBDivergenceStrategy(bt.Strategy):\n    params = (('period', 20), ('devfactor', 2.0), ('rsi_period', 14))\n    \n    def __init__(self):\n        self.lines.bb = bt.indicators.BollingerBands(self.data, period=self.p.period, devfactor=self.p.devfactor)\n        self.lines.rsi = bt.indicators.RelativeStrengthIndex(self.data, period=self.p.rsi_period)"
      },
      {
        title: "Coding Buy/Sell Entry Triggers",
        text: "We enter a long position when the price dips below the lower Bollinger Band and the RSI is below 30. Conversely, we open a short position when price exceeds the upper band and RSI climbs above 70.",
        code: "    def next(self):\n        if not self.position:\n            # Long condition\n            if self.data.close[0] < self.lines.bb.bot[0] and self.lines.rsi[0] < 30:\n                self.buy(size=1.0)\n            # Short condition\n            elif self.data.close[0] > self.lines.bb.top[0] and self.lines.rsi[0] > 70:\n                self.sell(size=1.0)\n        else:\n            # Exit condition (reversion to median)\n            if self.position.size > 0 and self.data.close[0] >= self.lines.bb.mid[0]:\n                self.close()\n            elif self.position.size < 0 and self.data.close[0] <= self.lines.bb.mid[0]:\n                self.close()"
      },
      {
        title: "Backtesting & Risk Management",
        text: "To prevent catastrophic drawdowns, we implement a strict 2.5% stop loss and a 6% take profit limit. Always run a backtest against historical CSV candles before running live.",
        code: "cerebro = bt.Cerebro()\ncerebro.addstrategy(BBDivergenceStrategy)\ncerebro.broker.setcash(100000.0)\ncerebro.broker.setcommission(commission=0.001) # 0.1%\nprint('Starting Portfolio Value: %.2f' % cerebro.broker.getvalue())\ncerebro.run()\nprint('Final Portfolio Value: %.2f' % cerebro.broker.getvalue())"
      }
    ]
  },
  {
    id: "m3",
    title: "Elden Ring Speedrun: Glitchless Any% Router",
    category: "Gaming",
    price: 14.99,
    rating: 4.6,
    difficulty: "Easy",
    sales: 310,
    creator: {
      name: "SpeedRunnerX",
      avatar: "SR"
    },
    description: "The complete, optimized, glitchless route guide for Elden Ring Any%. Covers the precise starting settings, leveling zones, weapon upgrade progression, skips that do not use glitches (like standard cliff drops), and boss strategies for Margit, Godrick, Radahn, and Elden Beast.",
    steps: [
      {
        title: "Starting Character Creation & Prep",
        text: "For the fastest run, choose the 'Samurai' class due to the Uchigatana weapon, which inflicts blood loss. Choose 'Golden Seed' as the keepsake to instantly get a flasks increase at the first Site of Grace. Immediately run past the Tree Sentinel and unlock Torrent (the mount) at the Gatefront Grace.",
        code: "Class: Samurai\nKeesake: Golden Seed\nPrimary Stats: Vigor (up to 40), Dexterity (up to 30)\nWeapon: Uchigatana (+ Bleed)"
      },
      {
        title: "The Limgrave Run & Uchigatana Upgrades",
        text: "Avoid fighting minor mobs. Ride Torrent to the Limgrave tunnels to collect Smithing Stones [1]. Kill the Sleeping Dragon in Caelid (Greyoll) using Bleed buildup from your Uchigatana. This awards 74,000 runes, letting you boost Vigor to 30 immediately. Retrieve the Dectus Medallion halves from Fort Haight and Fort Faroth.",
        code: "Locations to visit:\n1. Fort Haight (Left half of Dectus Medallion)\n2. Fort Faroth (Right half of Dectus Medallion + Kill Sleeping Dragon)\n3. Limgrave Tunnels (Smithing Stones)"
      },
      {
        title: "Altus Plateau & Volcano Manor Skips",
        text: "Activate the Grand Lift of Dectus to enter Altus Plateau. Instead of exploring, ride straight to Leyndell, Royal Capital. Take the path through the outer walls, avoiding the Draconic Tree Sentinel by utilizing poison mist or simple strike-and-retreat patterns.",
        code: "Route Map:\nAltus Plateau -> Outer Wall Phantom Tree -> Draconic Tree Sentinel -> Leyndell Capital"
      }
    ]
  },
  {
    id: "m4",
    title: "The 4-Hour Focus Formula: Hyper-Productivity",
    category: "Productivity",
    price: 19.99,
    rating: 4.7,
    difficulty: "Easy",
    sales: 195,
    creator: {
      name: "FocusHacker",
      avatar: "FH"
    },
    description: "A practical neuroscience-backed productivity blueprint designed to compress 8 hours of work into 4 hours of pure flow state. Includes custom digital environmental setups (DNS blocks, app restrictions), morning cortisol control protocols, and the famous 'Double Pomodoro' system.",
    steps: [
      {
        title: "Cortisol & Dopamine Fasting",
        text: "Do not touch your phone for the first 60 minutes after waking up. Waking up triggers a cortisol spike designed to give you natural alertness. Viewing social media floods your brain with cheap dopamine, reducing your motivation for high-focus work. Instead, drink 500ml of water and view sunlight for 10 minutes.",
        code: "Morning Routine:\n- 0-30m: Hydrate + Sunlight exposure\n- 30-60m: Mind Dump (write down tasks on paper)\n- 60m+: Start 1st Deep Work block"
      },
      {
        title: "Digital Environment Sterilization",
        text: "Block distracting websites on your router or host file level. We will use a script to block social media on your desktop during work hours.",
        code: "Windows hosts file blocker snippet:\n127.0.0.1 facebook.com\n127.0.0.1 twitter.com\n127.0.0.1 instagram.com\n127.0.0.1 reddit.com"
      },
      {
        title: "The Double Pomodoro Technique",
        text: "Standard Pomodoro (25m work, 5m break) is too short for complex tasks. Hyper-productivity uses Double Pomodoro: 50 minutes of deep focus followed by a 10-minute active break (stretching, walking, no screens). Repeat twice to complete a highly productive 4-hour cycle.",
        code: "Timer Block:\n[50m Focus] -> [10m Active Break] -> [50m Focus] -> [20m Long Break]"
      }
    ]
  }
];

const DEFAULT_CHATS = [
  {
    id: "chat_m1",
    methodId: "m1",
    sellerName: "DevGenius",
    messages: [
      { sender: "seller", text: "Hey! Thanks for buying the Zero-Lag Scraping Pipeline method. Let me know if you run into any setup issues.", time: "10:30 AM" },
      { sender: "buyer", text: "Hi! The scraping script works great, but how do I scale it to 20 concurrent pages without running out of RAM?", time: "10:32 AM" },
      { sender: "seller", text: "Ah, good question! You should disable page stylesheets, images, and fonts in Puppeteer request interception. That cuts memory usage by 60%. Check the code snippet in Step 2.", time: "10:34 AM" }
    ]
  },
  {
    id: "chat_m2",
    methodId: "m2",
    sellerName: "QuantWizard",
    messages: [
      { sender: "seller", text: "Hello trader! Ready to run the Bollinger Band Reversal script?", time: "Yesterday" },
      { sender: "buyer", text: "Yes, I am backtesting it now. Does it work better on the 1-hour or 4-hour candles?", time: "Yesterday" },
      { sender: "seller", text: "Definitely 4-hour! The 1-hour has too much market noise and fakeouts. Stick to 4-hour for swing positions.", time: "Yesterday" }
    ]
  }
];

class DB {
  static get(key, defaultVal) {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
  }

  static set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  static init() {
    if (!localStorage.getItem("msg_initialized")) {
      DB.set("methods", DEFAULT_METHODS);
      DB.set("chats", DEFAULT_CHATS);
      DB.set("purchased_ids", ["m1"]); // Default unlocked method for demo
      DB.set("seller_stats", {
        earnings: 12450.00,
        views: 28400,
        conversion: 2.1,
        monthlyRevenue: [4200, 5100, 6800, 8900, 11000, 12450]
      });
      DB.set("msg_initialized", true);
    }
  }

  static getMethods() {
    return DB.get("methods", DEFAULT_METHODS);
  }

  static addMethod(method) {
    const methods = DB.getMethods();
    methods.unshift(method); // Add to beginning
    DB.set("methods", methods);
    
    // Update stats
    const stats = DB.getSellerStats();
    stats.views += 10; // boost initial view count
    DB.set("seller_stats", stats);
  }

  static getPurchasedIds() {
    return DB.get("purchased_ids", ["m1"]);
  }

  static purchaseMethod(id) {
    const purchased = DB.getPurchasedIds();
    if (!purchased.includes(id)) {
      purchased.push(id);
      DB.set("purchased_ids", purchased);

      // Add to sales count of the method
      const methods = DB.getMethods();
      const methodIndex = methods.findIndex(m => m.id === id);
      if (methodIndex !== -1) {
        methods[methodIndex].sales++;
        DB.set("methods", methods);
        
        // Add to seller earnings
        const stats = DB.getSellerStats();
        stats.earnings += methods[methodIndex].price;
        // Add new monthly point
        stats.monthlyRevenue[stats.monthlyRevenue.length - 1] += methods[methodIndex].price;
        DB.set("seller_stats", stats);
      }

      // Add dummy chat for the new method if it doesn't already exist
      const chats = DB.getChats();
      if (!chats.some(c => c.id === `chat_${id}`)) {
        const creatorName = methodIndex !== -1 ? methods[methodIndex].creator.name : "Seller";
        chats.push({
          id: `chat_${id}`,
          methodId: id,
          sellerName: creatorName,
          messages: [
            { sender: "seller", text: `Welcome to the support chat for "${methodIndex !== -1 ? methods[methodIndex].title : 'Method'}"! Ask me anything here.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
          ]
        });
        DB.set("chats", chats);
      }
    }
  }

  static getSellerStats() {
    return DB.get("seller_stats", {
      earnings: 12450.00,
      views: 28400,
      conversion: 2.1,
      monthlyRevenue: [4200, 5100, 6800, 8900, 11000, 12450]
    });
  }

  static getChats() {
    return DB.get("chats", DEFAULT_CHATS);
  }

  static addChatMessage(chatId, text, sender = "buyer") {
    const chats = DB.getChats();
    const chatIndex = chats.findIndex(c => c.id === chatId);
    if (chatIndex !== -1) {
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      chats[chatIndex].messages.push({ sender, text, time: timeStr });
      DB.set("chats", chats);
      return chats[chatIndex];
    }
    return null;
  }
}

// Initialize database
DB.init();

export default DB;
