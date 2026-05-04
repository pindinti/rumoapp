const STAGE_LABELS = {
  1: { title: "The Avoider" },
  2: { title: "The Watcher" },
  3: { title: "The Decider" },
  4: { title: "The Builder" },
};

const TOOLS = [
  { id:"lantern", icon:"🪔", name:"The Lantern",  meaning:"You don't need to see everything. Just the next step.", desc:"Reduces overwhelm. Shows what matters right now.", stage:1 },
  { id:"map",     icon:"🗺",  name:"The Map",      meaning:"See where you have been before choosing where to go.",   desc:"Visualises spending patterns and category flow.",    stage:2 },
  { id:"compass", icon:"🧭", name:"The Compass",  meaning:"One direction is better than many.",                     desc:"Helps you choose one clear focus for the week.",     stage:3 },
  { id:"vision",  icon:"🔭", name:"The Vision",   meaning:"You can't build what you can't see.",                    desc:"Goals, projections, and impact simulator.",           stage:4 },
];

const MISSIONS = {
  stage1: [
    { id:"s1_daily1",     type:"daily",     title:"Log one expense",              desc:"Record anything you spent money on today.",              xp:10, key:false },
    { id:"s1_daily2",     type:"daily",     title:"Do your daily check-in",       desc:"Take 60 seconds to note how you feel about money.",      xp:10, key:false },
    { id:"s1_recovery1",  type:"recovery",  title:"Just open the app",            desc:"No pressure. Just opening it counts.",                   xp:5,  key:false },
    { id:"s1_weekly1",    type:"weekly",    title:"Log expenses for 3 days",      desc:"Build the habit of recording consistently.",             xp:20, key:true  },
    { id:"s1_milestone1", type:"milestone", title:"Complete your first check-in", desc:"Take stock of where you are emotionally with money.",    xp:30, key:true  },
    { id:"s1_milestone2", type:"milestone", title:"Log 5 entries",                desc:"Enough data for the Map to start working.",              xp:25, key:false },
  ],
  stage2: [
    { id:"s2_daily1",     type:"daily",     title:"Review yesterday's spending",  desc:"Look at what you logged. No judgement.",                 xp:10, key:false },
    { id:"s2_daily2",     type:"daily",     title:"Log income or a saving",       desc:"Capture money coming in, not just going out.",           xp:10, key:false },
    { id:"s2_weekly1",    type:"weekly",    title:"Spot your biggest category",   desc:"Open the Map and name the category that surprised you.", xp:20, key:true  },
    { id:"s2_weekly2",    type:"weekly",    title:"5-day logging streak",         desc:"Log at least one entry per day for 5 days.",             xp:30, key:true  },
    { id:"s2_milestone1", type:"milestone", title:"Complete a weekly review",     desc:"Look at the bar chart and write one observation.",       xp:35, key:false },
  ],
  stage3: [
    { id:"s3_daily1",     type:"daily",     title:"Set a daily spending intention", desc:"Before spending, decide on one limit for today.",       xp:10, key:false },
    { id:"s3_weekly1",    type:"weekly",    title:"Choose your compass focus",    desc:"Pick one thing to improve this week using the Compass.", xp:20, key:true  },
    { id:"s3_weekly2",    type:"weekly",    title:"Compare two weeks",            desc:"Are you spending more or less than last week?",          xp:25, key:false },
    { id:"s3_milestone1", type:"milestone", title:"Make one conscious decision",  desc:"Change a spending habit based on what the Map showed.",  xp:40, key:true  },
    { id:"s3_milestone2", type:"milestone", title:"Run the impact simulator",     desc:"See what reducing one category could save in 6 months.", xp:30, key:false },
  ],
  stage4: [
    { id:"s4_daily1",     type:"daily",     title:"Check progress toward a goal", desc:"Open Vision and see how close you are.",                 xp:10, key:false },
    { id:"s4_weekly1",    type:"weekly",    title:"Add to a goal",                desc:"Put something toward a savings goal.",                   xp:20, key:true  },
    { id:"s4_milestone1", type:"milestone", title:"Create your first goal",       desc:"Define a target, amount, and deadline in Vision.",       xp:50, key:true  },
    { id:"s4_milestone2", type:"milestone", title:"30-day logging streak",        desc:"The hallmark of someone who has made peace with money.",  xp:80, key:true  },
  ],
};
