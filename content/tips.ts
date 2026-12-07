/** Sport-flavored "tip of the day" facts. Kid-friendly, no calories or body talk. */
const SPORT_TIPS: Record<string, string[]> = {
  Soccer: [
    "Soccer players can run 5+ miles in a game. Carbs are what keep your legs going in the second half!",
    "Halftime orange slices aren't just tradition. They give you quick energy and water at the same time.",
    "Recovery tip: a turkey sandwich and milk after practice helps your legs bounce back for tomorrow.",
  ],
  Basketball: [
    "Basketball is full of sprints and jumps. Energy foods (carbs) power every fast break.",
    "Sweat pours out in a hot gym. Sip water during every timeout.",
    "Protein after practice helps rebuild the leg muscles you use for jumping.",
  ],
  Football: [
    "Football is short bursts of power. Carbs before practice keep every play explosive.",
    "Two-a-days? Bring a recovery snack so you're refueled before the second practice.",
    "Helmets and pads make you sweat a lot. Drink water before you feel thirsty.",
  ],
  "Baseball/Softball": [
    "Long games in the sun? Pack water and a snack like a banana or crackers in your bag.",
    "Quick reactions need a fueled brain. Don't skip breakfast on game day!",
    "Doubleheader? Eat a small snack between games to keep your energy up.",
  ],
  Volleyball: [
    "Volleyball players jump a lot in a single match. Carbs keep those legs springy.",
    "Tournaments last all day. Pack small snacks to eat between matches.",
    "Color foods like oranges and berries help your body bounce back after long tournament days.",
  ],
  "Track & Field": [
    "Sprinters and distance runners both need carbs. They're the fuel your muscles burn fastest.",
    "Meet day tip: eat your big meal 2–3 hours before your first event.",
    "Long wait between events? Small snacks like pretzels or a banana keep you ready.",
  ],
  Swimming: [
    "Swimmers sweat too, even in the pool! Keep a water bottle on deck.",
    "Early morning practice? A quick snack like toast or a banana before you dive in helps a lot.",
    "Recovery after swimming: chocolate milk or yogurt helps tired shoulders repair.",
  ],
  Tennis: [
    "Tennis matches can go long. Bananas between sets are a classic quick fuel.",
    "Playing in the heat? Drink water at every changeover.",
    "Fast footwork needs fuel. Energy foods (carbs) before a match keep you quick.",
  ],
  Hockey: [
    "Hockey shifts are short sprints. Carbs help you go hard every shift.",
    "Rinks are cold, but you still sweat under your gear. Keep drinking water!",
    "After a game, protein plus carbs helps your legs recover for the next one.",
  ],
  Wrestling: [
    "Wrestling takes strength and energy. Regular meals help you stay strong all season.",
    "Protein after practice helps your muscles repair and get stronger.",
    "Color foods help your body heal bumps and bruises faster.",
  ],
  Dance: [
    "Dancers need energy for long rehearsals. Don't skip meals on practice days.",
    "Protein after rehearsal helps your muscles repair from all those jumps and turns.",
    "Keep a water bottle at the barre. Sweat counts, even when it doesn't feel like a sport!",
  ],
};

const GENERAL_TIPS = [
  "Carbs are your muscles' favorite fuel. Eat some before you play!",
  "Drink water before you feel thirsty. Thirst means you're already a little low.",
  "Protein after practice helps your muscles repair so you come back stronger.",
  "Try a new color food this week. Different colors give your body different vitamins.",
  "Breakfast is your first fuel stop. Even a banana and toast is a great start.",
];

export function tipOfTheDay(sport: string | undefined, seed: number) {
  const list = (sport && SPORT_TIPS[sport]) || GENERAL_TIPS;
  return list[Math.abs(seed) % list.length];
}
