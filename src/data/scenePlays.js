// How each scene looks when it plays: background, intro, and for every line which face each
// character makes and how they move. The words and who says them still come from
// Dinuthara's sheet (content sheet - Scenes.csv). This file only controls the animation.
//
// Faces you can use:
//   knight: listening, talking, confused, curious, impressed
//   chitra: listening, talking, friendly, explaining, proud
// motion: "shake" (shakes head), "nod", "lean" (leans in, holds it for the line)
// zoom: pushes the camera in a little for that line (1.06 = 6% closer)
// cutaway: a clip from the animation that plays during the line.
//          delay = how long (ms) to stay on the characters before cutting to the clip

const A = "/assets/chapter1";

// Every face is a pair of pictures: [mouth closed, mouth open]. The game flicks between them while
// someone is talking. Listening has no open version because listeners don't talk.
export const FACES = {
    knight: {
        listening: ["listening"],
        talking: ["talking-closed", "talking"],
        confused: ["confused", "confused-open"],
        curious: ["curious", "curious-open"],
        impressed: ["impressed-closed", "impressed"],
    },
    chitra: {
        listening: ["listening"],
        talking: ["talking-closed", "talking"],
        friendly: ["friendly-closed", "friendly"],
        explaining: ["explaining-closed", "explaining"],
        proud: ["proud", "proud-open"],
    },
};

export function characterImage(who, picture) {
    return `${A}/characters/${who}-${picture}.webp`;
}

export const PORTRAITS = {
    knight: `${A}/portraits/knight.webp`,
    chitra: `${A}/portraits/chitra.webp`,
};

export const scenePlays = {
    // Scene 1: Agriculture. The knight arrives through a portal, then Chitra walks in.
    "S-G7-01": {
        background: `${A}/backgrounds/agriculture.webp`,
        sun: { x: 50, y: 43 },
        ambience: `${A}/audio/ch1-s1-ambience.m4a`,
        intro: {
            type: "arrival",
            clip: `${A}/clips/ch1-s1-title.mp4`,
            sound: `${A}/audio/ch1-s1-arrival.m4a`,
        },
        lines: [
            // 1 Narrator: Wow! Where am I? What are you doing?
            { knight: "confused" },
            // 2 Chitra: Welcome to ancient Sri Lanka! I'm helping my family grow food.
            { chitra: "friendly" },
            // 3 Narrator: Did people work in offices like today?
            { knight: "curious", chitra: "friendly" },
            // 4 Chitra: No! Most people lived in villages and depended on agriculture...
            { chitra: "explaining", motion: "shake", cutaway: { clip: `${A}/clips/ch1-s1-villages.mp4`, delay: 1500 } },
            // 5 Narrator: What types of farming did you do?
            { knight: "curious", motion: "lean" },
            // 6 Chitra: We practised chena cultivation on highlands and paddy cultivation in wetland fields.
            { chitra: "explaining", cutaway: { clip: `${A}/clips/ch1-s1-farming.mp4`, delay: 0 } },
            // 7 Narrator: That's interesting! Farming was very important in your life!
            { knight: "impressed", chitra: "friendly", motion: "nod" },
        ],
    },

    // Scene 2: Craft industries. Title card and a look at the workshop, then both are already there.
    "S-G7-02": {
        background: `${A}/backgrounds/craft.webp`,
        sun: { x: 46, y: 36 },
        // Warm flicker from the blacksmith's forge
        glows: [{ x: 34, y: 66, size: 22 }],
        ambience: `${A}/audio/ch1-s2-ambience.m4a`,
        intro: {
            type: "together",
            clip: `${A}/clips/ch1-s2-title.mp4`,
            sound: `${A}/audio/ch1-s2-intro.m4a`,
            length: 8200,
        },
        lines: [
            // 1 Narrator: What are those people making?
            { knight: "curious", chitra: "listening" },
            // 2 Chitra: They are working in different craft industries.
            { chitra: "explaining", zoom: 1.05 },
            // 3 Narrator: What kind of things do they make?
            { knight: "curious", motion: "lean" },
            // 4 Chitra: Blacksmiths make metal items, potters make clay pots, goldsmiths make jewellery, and weavers make cloth.
            { chitra: "explaining", cutaway: { clip: `${A}/clips/ch1-s2-workers.mp4`, delay: 1000 } },
            // 5 Narrator: So people had different jobs to make the things they needed?
            { knight: "impressed", chitra: "friendly" },
            // 6 Chitra: Exactly! Craftwork was an important part of our economy.
            { chitra: "proud", knight: "impressed" },
        ],
    },

    // Scene 3: Storing food. Title card and someone pouring paddy into a bin, then the knight asks about it.
    "S-G7-03": {
        background: `${A}/backgrounds/storing.webp`,
        sun: { x: 14, y: 40 },
        ambience: `${A}/audio/ch1-s3-ambience.m4a`,
        intro: {
            type: "together",
            clip: `${A}/clips/ch1-s3-title.mp4`,
            sound: `${A}/audio/ch1-s3-intro.m4a`,
            length: 11800,
        },
        lines: [
            // 1 Narrator: Why are you putting paddy into that large container?
            { knight: "curious", motion: "lean" },
            // 2 Chitra: We store paddy so that we can use it later.
            { chitra: "explaining", zoom: 1.05 },
            // 3 Narrator: What is this container called?
            { knight: "curious" },
            // 4 Chitra: It is called a Vee Bissa, a traditional paddy storage bin.
            { chitra: "explaining", cutaway: { clip: `${A}/clips/ch1-s3-veebissa.mp4`, delay: 900 } },
            // 5 Narrator: Why is storing food important?
            { knight: "curious", chitra: "friendly" },
            // 6 Chitra: It helps prevent food waste and keeps food for future use until the next harvest.
            { chitra: "proud", knight: "impressed", cutaway: { clip: `${A}/clips/ch1-s3-harvest.mp4`, delay: 0, back: true } },
        ],
    },
};
